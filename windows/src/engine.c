/* See engine.h. Function by function the same as ../../src/core.js, including the order of equal results. */
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include "engine.h"
#include "strokes.h"

#define NS 18
enum { sA, sB, sC, sD, sE, sF, sG, sH, sI, sJ, sK, sL, sM, sN, sO, sP, sQ, sR };
#define ALL_S  ((1u << NS) - 1)
#define FOLD_S 0xFFF0u                             /* E to P */

Entry *ENT; int NENT;
static int *g_byCp; static uint32_t g_cpMin, g_cpMax;

/* ---------------- lists inside a field: "a,b,c" ---------------- */
static int item(const char **p, const char **s) {  /* next item: its start and length; -1 at the end */
    const char *q = *p; int n;
    if (!*q) return -1;
    *s = q; while (*q && *q != ',') q++;
    n = (int)(q - *s); *p = *q ? q + 1 : q;
    return n;
}
#define EACH(list, s, n) for (const char *p_ = (list), *s = NULL; s = NULL, (n = item(&p_, &s)) >= 0; )

static void tail(Cand *c, const char *s, int n) { if (n > REST_MAX - 1) n = REST_MAX - 1; if (n < 0) n = 0; memcpy(c->rest, s, n); c->rest[n] = 0; }
static Cand *add(Cand *out, int *n, int e, double r, int by) { Cand *c = &out[(*n)++]; c->e = e; c->r = r; c->by = by; c->rest[0] = c->note[0] = 0; return c; }

static int by_freq(const void *a, const void *b) {
    const Cand *x = a, *y = b;
    if (x->r != y->r) return x->r < y->r ? -1 : 1;
    if (ENT[x->e].freq != ENT[y->e].freq) return ENT[x->e].freq > ENT[y->e].freq ? -1 : 1;
    return x->e - y->e;
}
static int by_no(const void *a, const void *b) {
    const Cand *x = a, *y = b; int d;
    if (x->r != y->r) return x->r < y->r ? -1 : 1;
    d = strcmp(x->note, y->note);
    return d ? d : x->e - y->e;
}

/* ---------------- strokes ---------------- */
static uint32_t key_mask(char c, int keys) {
    const char *p;
    switch (c) {
    case 'x': case '?': return ALL_S;
    case 'z': return FOLD_S;
    case '1': return 1u << sA | 1u << sR; case '2': return 1u << sB; case '3': return 1u << sC; case '4': return 1u << sD | 1u << sQ; case '5': return FOLD_S;
    }
    if (keys == KEYS_N4522) return c >= 'a' && c <= 'r' ? 1u << (c - 'a') : 0;
    p = c ? strchr(KEY_MN, c) : NULL;
    return p ? 1u << (p - KEY_MN) : 0;
}
int eng_stroke_key(char c, int keys) { return key_mask(c, keys) != 0; }
char eng_key_of(int s, int keys) { return keys == KEYS_N4522 ? (char)('a' + s) : KEY_MN[s]; }
int eng_stroke_of(char c, int keys) { uint32_t m = key_mask(c, keys); int i; if (!m || m & (m - 1)) return -1; for (i = 0; !(m >> i & 1); i++) ; return i; }

static float sub_cost(uint32_t m, int c) {
    int b = 2, i;
    if (m >> c & 1) return 0;
    for (i = 0; i < NS; i++) if (m >> i & 1 && SUB2[i][c] < b) b = SUB2[i][c];
    return b / 2.f;
}
#define TYPED_MAX 36
/* the strokes typed against the beginning of a code: wrong, missing, extra and swapped strokes are allowed */
static float prefix_dist(const uint32_t *t, int n, const char *s, int len, float lim) {
    float d[3][TYPED_MAX + 4], *p2 = d[0], *p = d[1], *c = d[2], *x, b = 9; int m = len < n + 2 ? len : n + 2, i, j;
    for (j = 0; j <= m; j++) p[j] = (float)j;
    for (i = 1; i <= n; i++) {
        float lo; c[0] = (float)i; lo = c[0];
        for (j = 1; j <= m; j++) {
            float v = fminf(fminf(p[j - 1] + sub_cost(t[i - 1], s[j - 1] - 'A'), p[j] + 1), c[j - 1] + 1);
            if (i > 1 && j > 1 && t[i - 1] >> (s[j - 2] - 'A') & 1 && t[i - 2] >> (s[j - 1] - 'A') & 1) v = fminf(v, p2[j - 2] + .5f);
            c[j] = v; if (v < lo) lo = v;
        }
        if (lo > lim) return 9;
        x = p2; p2 = p; p = c; c = x;
    }
    for (j = n - 2 > 1 ? n - 2 : 1; j <= m; j++) if (p[j] < b) b = p[j];
    return b;
}
static int find_strokes(const char *q, int keys, Cand *out) {
    uint32_t t[TYPED_MAX]; int n = 0, e, len, cnt = 0, first; const char *c;
    for (c = q; *c && n < TYPED_MAX; c++) { uint32_t m = key_mask(*c, keys); if (m) t[n++] = m; }
    if (!n) return 0;
    for (e = 0; e < NENT; e++) {
        double best = 9; const char *rs = NULL; int rn = 0, a = 0;
        EACH(ENT[e].strokes, s, len) {
            double r = 9; int k = 0;
            if (len >= n) {
                while (k < n && t[k] >> (s[k] - 'A') & 1) k++;
                if (k == n) r = len == n ? 0 : 1;
                else if (k == n - 1 && n >= 5 && t[n - 1] >> (s[len - 1] - 'A') & 1) r = 1.5;
                if (a) r += .1;
                if (r < best) { best = r; if (r < 1.4 && r >= 1) { rs = s + n; rn = len - n; } else rs = NULL; }
            }
            a++;
        }
        if (best < 9) { Cand *x = add(out, &cnt, e, floor(best + .5), BY_STROKE); if (rs) tail(x, rs, rn); }
    }
    qsort(out, cnt, sizeof *out, by_freq);
    if (cnt < 9 && n >= 4) {
        float lim = n >= 8 ? 1.5f : 1.f; int had = cnt, i;
        first = cnt;
        for (e = 0; e < NENT; e++) {
            float b = 9;
            for (i = 0; i < had; i++) if (out[i].e == e) break;
            if (i < had) continue;
            EACH(ENT[e].strokes, s, len) { float d = prefix_dist(t, n, s, len, lim); if (d < b) b = d; }
            if (b <= lim) add(out, &cnt, e, 3 + b, BY_NEAR);
        }
        qsort(out + first, cnt - first, sizeof *out, by_freq);
        if (cnt - first > 60) cnt = first + 60;
    }
    return cnt;
}

/* ---------------- four corners ---------------- */
static int easily_confused(char a, char b) { size_t i; for (i = 0; i < sizeof CSUB / sizeof *CSUB; i++) if (CSUB[i][0] == a && CSUB[i][1] == b) return 1; return 0; }
static int find_corner(const char *q, Cand *out) {
    int n = (int)strlen(q), e, len, i, cnt = 0;
    if (!n || n > 6) return 0;
    for (e = 0; e < NENT; e++) EACH(ENT[e].corner, f, len) {
        for (i = 0; i < n && (q[i] == '?' || q[i] == f[i]); i++) ;
        if (i < n) continue;
        tail(add(out, &cnt, e, n == 6 ? 0 : n == 4 && f[4] == '0' && f[5] == '0' ? 0 : 1, BY_CORNER), f + n, 6 - n);
        break;
    }
    qsort(out, cnt, sizeof *out, by_freq);
    if (n >= 4 && cnt < 9) {                       /* one digit off */
        int had = cnt;
        for (e = 0; e < NENT; e++) {
            double b = 9; const char *bf = NULL;
            for (i = 0; i < had; i++) if (out[i].e == e) break;
            if (i < had) continue;
            EACH(ENT[e].corner, f, len) {
                int w = 0, at = 0; double v;
                for (i = 0; i < n; i++) if (q[i] != '?' && q[i] != f[i]) { w++; at = i; }
                v = w == 1 ? easily_confused(q[at], f[at]) ? .5 : 1 : 9;
                if (v < b) { b = v; bf = f; }
            }
            if (b < 9) { Cand *x = add(out, &cnt, e, 3 + b, BY_NEAR); memcpy(x->note, bf, 4); x->note[4] = ' '; memcpy(x->note + 5, bf + 4, 2); x->note[7] = 0; }
        }
        qsort(out + had, cnt - had, sizeof *out, by_freq);
        if (cnt - had > 45) cnt = had + 45;
    }
    return cnt;
}

/* ---------------- Li Fanwen number, code point, Cangjie ---------------- */
static int find_number(const char *q, Cand *out) { /* exact, as in the combined search */
    char pad[5] = "0000"; int n = (int)strlen(q), e, len, cnt = 0;
    if (!n || n > 4) return 0;
    memcpy(pad + 4 - n, q, n);
    for (e = 0; e < NENT; e++) EACH(ENT[e].num, s, len) if (len == 4 && !memcmp(s, pad, 4)) strcpy(add(out, &cnt, e, 0, BY_NUMBER)->note, pad);
    qsort(out, cnt, sizeof *out, by_no);
    return cnt;
}
static int find_code(const char *typed, Cand *out) {
    char q[16], alt[18], h[8]; int n = 0, e, i, cnt = 0, L; const char *p = typed;
    if (*p == 'u' || *p == 'U') { p++; if (*p == '+') p++; }
    for (; *p && n < 15; p++) { char c = *p >= 'a' && *p <= 'f' ? (char)(*p - 32) : *p; if ((c >= '0' && c <= '9') || (c >= 'A' && c <= 'F')) q[n++] = c; }
    q[n] = 0;
    for (i = 0; q[i] == '0'; i++) ;
    if (i && q[i] == '1') { memmove(q, q + i, n - i + 1); n -= i; }
    if (!n) return 0;
    alt[0] = '1'; strcpy(alt + 1, q); L = q[0] == '7' || q[0] == '8';
    for (e = 0; e < NENT; e++) {
        uint32_t c = ENT[e].cp; for (i = 4; i >= 0; i--, c >>= 4) h[i] = "0123456789ABCDEF"[c & 15];
        h[5] = 0;
        if (!strncmp(h, q, n)) tail(add(out, &cnt, e, 0, BY_CODE), h + n, 5 - n);
        else if (L && !strncmp(h, alt, n + 1)) tail(add(out, &cnt, e, 0, BY_CODE), h + n + 1, 4 - n);
    }
    return cnt;
}
static int find_cangjie(const char *q, Cand *out) {
    int n = (int)strlen(q), e, len, i, cnt = 0;
    if (!n) return 0;
    for (e = 0; e < NENT; e++) {
        int r = 9, rn = 0; const char *rs = NULL;
        EACH(ENT[e].cj, k, len) {
            int v;
            if (len < n) continue;
            for (i = 0; i < n && (q[i] == '?' || q[i] == k[i]); i++) ;
            v = i < n ? 9 : len == n ? 0 : 1;
            if (v < r) { r = v; rs = k + n; rn = len - n; }
        }
        if (r < 9) tail(add(out, &cnt, e, r, BY_CJ), rs, rn);
    }
    qsort(out, cnt, sizeof *out, by_freq);
    return cnt;
}

static int uniq(Cand *c, int n) {                  /* the first time a character turns up counts */
    static unsigned char *seen; int i, k = 0;
    if (!seen) seen = malloc(NENT);
    if (!seen) return n;
    memset(seen, 0, NENT);
    for (i = 0; i < n; i++) if (!seen[c[i].e]) { seen[c[i].e] = 1; if (k != i) c[k] = c[i]; k++; }
    return k;
}
int eng_lookup(const char *typed, int look, int keys, Cand *out) {
    if (!*typed) return 0;
    if (look == LOOK_CJ) return find_cangjie(typed, out);
    if (*typed == 'u' || *typed == 'U') return find_code(typed, out);
    if ((*typed >= '0' && *typed <= '9') || *typed == '?') {
        int n = strchr(typed, '?') ? 0 : find_number(typed, out);
        if (strlen(typed) == 5 && typed[0] == '1' && (typed[1] == '7' || typed[1] == '8') && !strchr(typed, '?')) n += find_code(typed, out + n);
        n += find_corner(typed, out + n);          /* out holds more than NENT (see main.c), so the parts fit before doubles go */
        return uniq(out, n);
    }
    return find_strokes(typed, keys, out);
}

int eng_common(Cand *out, int max) {
    static Cand *all; int i, n = 0;
    if (!all) { if (!(all = malloc(sizeof *all * NENT))) return 0; for (i = 0; i < NENT; i++) add(all, &n, i, 0, BY_FREQ); qsort(all, NENT, sizeof *all, by_freq); }
    if (max > NENT) max = NENT;
    memcpy(out, all, sizeof *out * max);
    return max;
}

/* ---------------- handwriting ---------------- */
#define HN 40
#define AREA (HN * HN)
typedef struct { int in, out, size; float *w, *b; } Layer;
static Layer g_net[6]; static int g_nnet, g_ncode; static int *g_codes;

static void raster(const Ink *s, int ns, float *o) {
    double x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, w, h, m, S = HN - 5, sx, sy, ox, oy; int i, j, k, c, x, y; static float T[4 * AREA];
    for (i = 0; i < ns; i++) for (j = 0; j < s[i].n; j++) { double X = s[i].xy[2 * j], Y = s[i].xy[2 * j + 1]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    w = x1 - x0; h = y1 - y0; m = fmax(fmax(w, h), 1e-6); sx = S / fmax(w, .55 * m); sy = S / fmax(h, .55 * m); ox = 2 + (S - w * sx) / 2; oy = 2 + (S - h * sy) / 2;
    memset(T, 0, sizeof T);
    for (i = 0; i < ns; i++) for (j = 0; j + 1 < s[i].n; j++) {
        const double *p = s[i].xy + 2 * j; double ax = (p[0] - x0) * sx + ox, ay = (p[1] - y0) * sy + oy, dx = (p[2] - p[0]) * sx, dy = (p[3] - p[1]) * sy, L = hypot(dx, dy), a, f, d; int q, k2, t;
        if (L < 1e-4) continue;
        a = atan2(dy, dx) / M_PI * 4; while (a < 0) a += 4; while (a >= 4) a -= 4;
        k = (int)a; f = a - k; k2 = (k + 1) & 3; q = (int)(L / .5) + 1; d = L / q;
        for (t = 0; t < q; t++) {
            double tt = (t + .5) / q, X = ax + dx * tt, Y = ay + dy * tt, u, v; int xi = (int)X, yi = (int)Y, id, z; double wt[4]; static const int off[4] = { 0, 1, HN, HN + 1 };
            u = X - xi; v = Y - yi;
            if (xi < 0 || yi < 0 || xi > HN - 2 || yi > HN - 2) continue;
            id = yi * HN + xi; wt[0] = (1 - u) * (1 - v) * d; wt[1] = u * (1 - v) * d; wt[2] = (1 - u) * v * d; wt[3] = u * v * d;
            for (z = 0; z < 4; z++) { float *A = &T[k * AREA + id + off[z]], *B = &T[k2 * AREA + id + off[z]]; *A = (float)(*A + wt[z] * (1 - f)); *B = (float)(*B + wt[z] * f); }
        }
    }
    for (c = 0; c < 4; c++) for (y = 0; y < HN; y++) for (x = 0; x < HN; x++) {
        double v = 0;
        for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) { int X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= HN || Y >= HN) continue; v += (i ? 1 : 2) * (j ? 1 : 2) * (double)T[c * AREA + Y * HN + X]; }
        v /= 8; o[c * AREA + y * HN + x] = v > 1 ? 1.f : (float)v;
    }
}
static void conv(const float *x, const Layer *l, int N, float *o) {
    int P = N + 2, A = P * P, c, y, X, k, i; static float p[80 * 42 * 42];
    memset(p, 0, sizeof(float) * l->in * A); memset(o, 0, sizeof(float) * l->out * N * N);
    for (c = 0; c < l->in; c++) for (y = 0; y < N; y++) memcpy(p + c * A + (y + 1) * P + 1, x + c * N * N + y * N, N * sizeof(float));
    for (k = 0; k < l->out; k++) {
        float *O = o + k * N * N, z = l->b[k];
        for (c = 0; c < l->in; c++) { const float *W = l->w + (k * l->in + c) * 9;
            for (y = 0; y < N; y++) { const float *q = p + c * A + y * P, *q1 = q + P, *q2 = q1 + P; float *r = O + y * N;
                for (X = 0; X < N; X++) r[X] += W[0] * q[X] + W[1] * q[X + 1] + W[2] * q[X + 2] + W[3] * q1[X] + W[4] * q1[X + 1] + W[5] * q1[X + 2] + W[6] * q2[X] + W[7] * q2[X + 1] + W[8] * q2[X + 2]; } }
        for (i = 0; i < N * N; i++) { float v = O[i] + z; O[i] = v > 0 ? v : 0; }
    }
}
static void pool(const float *x, int C, int N, float *o) {
    int M = N / 2, c, y, X;
    for (c = 0; c < C; c++) for (y = 0; y < M; y++) for (X = 0; X < M; X++) { const float *i = x + c * N * N + 2 * y * N + 2 * X; o[c * M * M + y * M + X] = fmaxf(fmaxf(i[0], i[1]), fmaxf(i[N], i[N + 1])); }
}
static void dense(const float *x, const Layer *l, int relu, float *o) {
    int k, i;
    for (k = 0; k < l->out; k++) { float v = l->b[k]; const float *w = l->w + k * l->in; for (i = 0; i < l->in; i++) v += w[i] * x[i]; o[k] = relu && v < 0 ? 0 : v; }
}
static float *net_scores(const Ink *s, int n) {    /* log-probability of each code */
    static float a[48 * AREA], b[48 * AREA], *out; int i; float m = -1e9f; double z = 0;
    if (!out) out = malloc(sizeof(float) * g_ncode);
    if (!out) return NULL;
    raster(s, n, a);
    conv(a, &g_net[0], 40, b); pool(b, g_net[0].out, 40, a);
    conv(a, &g_net[1], 20, b); pool(b, g_net[1].out, 20, a);
    conv(a, &g_net[2], 10, b); pool(b, g_net[2].out, 10, a);
    conv(a, &g_net[3], 5, b); dense(b, &g_net[4], 1, a); dense(a, &g_net[5], 0, out);
    for (i = 0; i < g_ncode; i++) if (out[i] > m) m = out[i];
    for (i = 0; i < g_ncode; i++) z += exp((double)out[i] - m);
    z = m + log(z);
    for (i = 0; i < g_ncode; i++) out[i] = (float)(out[i] - z);
    return out;
}

/* one drawn stroke -> how unlike each of the 18 strokes it is */
static void stroke_costs(const Ink *s, double size, float *out) {
    enum { K = 24 }; double L = 0, T[K], q[K + 1][2], rel; int i, j = 0, k, c, n = s->n; double *acc = malloc(sizeof(double) * n);
    for (c = 0; c < NS; c++) out[c] = 1.2f;
    if (!acc) return;
    acc[0] = 0;
    for (i = 1; i < n; i++) acc[i] = L += hypot(s->xy[2 * i] - s->xy[2 * i - 2], s->xy[2 * i + 1] - s->xy[2 * i - 1]);
    for (k = 0; k <= K; k++) {
        double t = L * k / K, d, u; const double *p;
        while (j < n - 2 && acc[j + 1] < t) j++;
        d = acc[j + 1] - acc[j]; u = (t - acc[j]) / (d ? d : 1); p = s->xy + 2 * j;
        q[k][0] = p[0] + (p[2] - p[0]) * u; q[k][1] = p[1] + (p[3] - p[1]) * u;
    }
    free(acc);
    for (k = 0; k < K; k++) { const double *a = q[k - (k > 1 && k < K - 2)], *b = q[k + 1]; T[k] = atan2(b[1] - a[1], b[0] - a[0]) * 180 / M_PI; }
    rel = L / size;
    for (c = 0; c < NS; c++) {
        float p[16], r[16]; int N = NSTATE[c]; double v;
#define EM(k, i) ({ double d_ = fmod(fabs(T[k] - STATE[c][i].a), 360); if (d_ > 180) d_ = 360 - d_; d_ /= 40; fmin(d_ * d_, 5); })
        for (i = 0; i < N; i++) p[i] = 1e9f;
        p[0] = (float)EM(0, 0);
        for (k = 1; k < K; k++) {
            for (i = 0; i < N; i++) r[i] = (float)(fmin(STATE[c][i].stay ? p[i] : 1e9, i ? p[i - 1] : 1e9) + EM(k, i));
            memcpy(p, r, sizeof(float) * N);
        }
        v = p[N - 1]; if (ALTSTATE[c] >= 0) v = fmin(v, p[ALTSTATE[c]] + 1.);
        out[c] = (float)(v / K + BIAS[c]);
    }
    if (rel > .36) out[sD] = (float)(out[sD] + (rel - .36) * 3);
    if (rel < .28) out[sQ] = (float)(out[sQ] + (.28 - rel) * 3);
}
static double box_size(const Ink *s, int n) {
    double a = 1e9, b = 1e9, c = -1e9, d = -1e9; int i, j;
    for (i = 0; i < n; i++) for (j = 0; j < s[i].n; j++) { double x = s[i].xy[2 * j], y = s[i].xy[2 * j + 1]; a = fmin(a, x); b = fmin(b, y); c = fmax(c, x); d = fmax(d, y); }
    return fmax(fmax(c - a, d - b), 1e-6);
}
#define INK_STROKES 60
static double seq_cost(float C[][NS], int n, const char *s, int m) {
    float a[64], b[64], *p = a, *c = b, *t; int i, j;
    if (m > 60) m = 60;
    for (j = 0; j <= m; j++) p[j] = (float)j;
    for (i = 1; i <= n; i++) { c[0] = (float)i; for (j = 1; j <= m; j++) c[j] = (float)fmin(fmin(p[j - 1] + fmin(1.2, C[i - 1][s[j - 1] - 'A']), p[j] + 1.), c[j - 1] + 1.); t = p; p = c; c = t; }
    return p[m] / (double)(n > m ? n : m);
}
static const float *g_sc;
static int by_score(const void *a, const void *b) { int x = *(const int *)a, y = *(const int *)b; return g_sc[x] != g_sc[y] ? g_sc[x] > g_sc[y] ? -1 : 1 : x - y; }
static int by_rank(const void *a, const void *b) { const Cand *x = a, *y = b; return x->r != y->r ? x->r < y->r ? -1 : 1 : strcmp(x->note, y->note); }

static int usable(const Ink *in, int n, Ink *s) { int i, k = 0; for (i = 0; i < n && k < INK_STROKES; i++) if (in[i].n > 1) s[k++] = in[i]; return k; }
int eng_ink(const Ink *in, int nin, Cand *out) {
    Ink s[INK_STROKES]; static float C[INK_STROKES][NS]; static int *ord; int n = usable(in, nin, s), i, k = 0, len; double z;
    if (!n || !g_nnet || !(g_sc = net_scores(s, n))) return 0;
    if (!ord && !(ord = malloc(sizeof(int) * g_ncode))) return 0;
    z = box_size(s, n); for (i = 0; i < n; i++) stroke_costs(&s[i], z, C[i]);
    for (i = 0; i < g_ncode; i++) ord[i] = i;
    qsort(ord, g_ncode, sizeof(int), by_score);
    for (i = 0; i < g_ncode && k < INK_MAX; i++) {
        int e = g_codes[ord[i]]; double b = 1.2; Cand *c;
        if (e < 0) continue;
        EACH(ENT[e].strokes, t, len) b = fmin(b, seq_cost(C, n, t, len));
        c = add(out, &k, e, -(g_sc[ord[i]] - 4 * b), BY_INK);
        c->note[0] = (char)('!' + i / 64); c->note[1] = (char)('!' + i % 64); c->note[2] = 0;   /* keeps equal scores in order */
    }
    qsort(out, k, sizeof *out, by_rank);
    for (i = 0; i < k; i++) out[i].note[0] = 0;
    return k;
}
void eng_ink_letters(const Ink *in, int nin, char *out) {
    Ink s[INK_STROKES]; int n = usable(in, nin, s), i, c, b; double z = box_size(s, n); float C[NS];
    for (i = 0; i < n; i++) { stroke_costs(&s[i], z, C); for (b = 0, c = 1; c < NS; c++) if (C[c] < C[b]) b = c; out[i] = (char)('A' + b); }
    out[n] = 0;
}

/* ---------------- reading the tables ---------------- */
static uint32_t le32(const unsigned char *p) { return p[0] | p[1] << 8 | p[2] << 16 | (uint32_t)p[3] << 24; }
int eng_init(char *d, size_t len, const unsigned char *m, size_t mlen) {
    size_t i; int n = 0, f, k, c; char *p = d; const unsigned char *q;
    for (i = 0; i < len; i++) if (d[i] == '\n') n++;
    ENT = calloc(n + 1, sizeof *ENT); if (!ENT) return 0;
    while (p < d + len && NENT < n) {
        char *v[9] = { 0 }; Entry *e = &ENT[NENT];
        for (f = 0; f < 9; f++) { v[f] = p; while (*p != '\t' && *p != '\n' && *p) p++; if (*p == '\n' || !*p) { if (*p) *p++ = 0; f++; break; } *p++ = 0; }
        if (f < 9) return 0;
        e->cp = (uint32_t)strtoul(v[0], NULL, 16); e->num = v[1]; e->corner = v[2]; e->strokes = v[3]; e->freq = atoi(v[4]); e->cj = v[5]; e->gid = (uint16_t)atoi(v[6]); e->zh = v[7]; e->en = v[8];
        NENT++;
    }
    if (!NENT) return 0;
    g_cpMin = ENT[0].cp; g_cpMax = ENT[NENT - 1].cp;
    g_byCp = malloc(sizeof(int) * (g_cpMax - g_cpMin + 1)); if (!g_byCp) return 0;
    for (i = 0; i <= g_cpMax - g_cpMin; i++) g_byCp[i] = -1;
    for (k = 0; k < NENT; k++) g_byCp[ENT[k].cp - g_cpMin] = k;

    if (mlen < 8) return 0;
    k = (int)le32(m); g_ncode = (int)le32(m + 4); q = m + 8;
    if (k != 6 || mlen < (size_t)8 + 12 * k + 4 * g_ncode) return 0;
    for (f = 0; f < k; f++, q += 12) { g_net[f].in = (int)le32(q); g_net[f].out = (int)le32(q + 4); g_net[f].size = (int)le32(q + 8); }
    g_codes = malloc(sizeof(int) * g_ncode); if (!g_codes) return 0;
    for (i = 0; i < (size_t)g_ncode; i++, q += 4) { uint32_t cp = le32(q); g_codes[i] = cp >= g_cpMin && cp <= g_cpMax ? g_byCp[cp - g_cpMin] : -1; }
    for (f = 0; f < k; f++) {
        Layer *l = &g_net[f]; int per = l->size / l->out, j; const unsigned char *sc = q, *b = q + 4 * (size_t)l->out; const signed char *w = (const signed char *)(b + 4 * (size_t)l->out);
        if (q + 8 * (size_t)l->out + l->size > m + mlen) return 0;
        l->w = malloc(sizeof(float) * l->size); l->b = malloc(sizeof(float) * l->out); if (!l->w || !l->b) return 0;
        memcpy(l->b, b, 4 * (size_t)l->out);
        for (c = 0; c < l->out; c++) { float s; memcpy(&s, sc + 4 * (size_t)c, 4); for (j = 0; j < per; j++) l->w[c * per + j] = w[c * per + j] * s; }
        q += 8 * (size_t)l->out + l->size;
    }
    g_nnet = k;
    return NENT;
}
