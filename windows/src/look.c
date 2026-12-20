/* The lookup window: find a character by what it means, or by the components it holds and its number of strokes,
   and read what the dictionaries say about it. Part of main.c (included there). The searching is in engine.c;
   this file is the window. Unlike the panel it is an ordinary window with text boxes, so a Chinese input method
   works in it; the character found is typed into the program used before, or copied. */

#define LOOK_CLASS L"TangutIMELook"
enum { ID_LK_MEAN = 300, ID_LK_CNT, ID_LK_STK };
#define LK_SEL_MAX 8
#define LK_PCELL_W 40
#define LK_PCELL_H 50
#define LK_RCELL_W 55
#define LK_RCELL_H 74
#define LK_RCOLS 5
static HWND g_lkMean, g_lkCnt, g_lkStk;
static Hit *g_lkHit; static Cand *g_lkCand; static PalItem *g_lkPal; static RECT *g_lkPalRc;
static int g_lkN, g_lkSel = -1, g_lkNPal, g_lkParts[LK_SEL_MAX], g_lkNParts, g_lkWords, g_lkAsked;
static int g_lkSP, g_lkSR, g_lkSX, g_lkHP, g_lkHX;          /* how far the three lists are scrolled; full heights of the first and third */
static wchar_t g_lkOut[100];                               /* what is about to be typed */
static struct { RECT mean, cnt, stk, clear, chips, capP, capR, capX, pal, res, exp, status, type, copy; int lm, lc, ls; } K;

static void draw_gid(HDC dc, WORD g, int x, int y, int w, int h, int em, COLORREF col) {
    SIZE sz; UINT al;
    if (!g || !g_fontOk) { text(dc, g_fSmall, C_MUTE, x, y, w, h, L"\x25A1", DT_CENTER | DT_VCENTER | DT_SINGLELINE); return; }
    SelectObject(dc, glyph_font(em));
    GetTextExtentPointI(dc, &g, 1, &sz);
    al = SetTextAlign(dc, TA_BASELINE | TA_LEFT); SetTextColor(dc, col);
    ExtTextOutW(dc, x + (w - sz.cx) / 2, y + h / 2 + MulDiv((FONT_YMAX + FONT_YMIN) / 2, em, FONT_UPM), ETO_GLYPH_INDEX, NULL, (LPCWSTR)&g, 1, NULL);
    SetTextAlign(dc, al);
}
/* the ideographic description characters, drawn as small diagrams: the fonts of the interface mostly lack them */
static void draw_idc(HDC dc, wchar_t c, int x, int y, int sz, COLORREF col) {
    static const char *const P[12] = { "m8,1v13", "m1,8h13", "m5,1v13m10,1v13", "m1,5h13m1,10h13", "m5,5h6v6h-6z", "m5,15v-9h6v9", "m5,1v9h6v-9",
                                       "m15,5h-9v6h9", "m5,15v-9h9", "m1,5h9v9", "m5,1v9h9", "m5,5h9v9h-9z" };
    HPEN pen = CreatePen(PS_SOLID, imax(1, S(1)), col), op = SelectObject(dc, pen); HBRUSH ob = SelectObject(dc, GetStockObject(NULL_BRUSH));
    const char *p; int px = 0, py = 0, sx = 0, sy = 0, k = c - 0x2FF0, u = sz;
    #define PT(a, b) (x + (a) * u / 16), (y + (b) * u / 16)
    if (k != 11) Rectangle(dc, PT(1, 1), PT(15, 15) );
    else { MoveToEx(dc, PT(1, 1), NULL); LineTo(dc, PT(10, 1)); LineTo(dc, PT(10, 10)); LineTo(dc, PT(1, 10)); LineTo(dc, PT(1, 1)); }
    for (p = k >= 0 && k < 12 ? P[k] : ""; *p; ) {
        char op2 = *p++; int a = (int)strtol(p, (char **)&p, 10), b = 0;
        if (*p == ',') b = (int)strtol(p + 1, (char **)&p, 10);
        if (op2 == 'm') { px = a; py = b; sx = px; sy = py; MoveToEx(dc, PT(px, py), NULL); }
        else if (op2 == 'h') { px += a; LineTo(dc, PT(px, py)); }
        else if (op2 == 'v') { py += a; LineTo(dc, PT(px, py)); }
        else if (op2 == 'z') { LineTo(dc, PT(sx, sy)); }
    }
    #undef PT
    SelectObject(dc, op); SelectObject(dc, ob); DeleteObject(pen);
}
static int is_tg(uint32_t c) { return (c >= 0x17000 && c <= 0x18AFF) || (c >= 0x18D00 && c <= 0x18DFF); }
static WORD lk_gid(uint32_t cp) { int e = eng_index(cp); if (e >= 0) return ENT[e].gid; e = eng_part_index(cp); return e >= 0 ? PART[e].gid : 0; }

/* Text with Tangut in it, wrapped to `w`; returns its height. Tangut characters and components come from the font inside the
   program, `em` pixels tall; a word in letters stays whole, Chinese breaks anywhere, \n starts a new line. */
static int flow(HDC dc, HFONT f, HFONT fl, COLORREF col, int x, int y, int w, const wchar_t *t, int em, int draw) {
    TEXTMETRICW tm; int n = lstrlenW(t), i = 0, cx = 0, lh, top = y;
    SelectObject(dc, f); GetTextMetricsW(dc, &tm); lh = imax(tm.tmHeight, em + S(2)) + S(3);
    while (i < n) {
        int j, aw; uint32_t cp = 0;
        if (t[i] == L'\n') { cx = 0; y += lh; i++; continue; }
        if (t[i] >= 0xD800 && t[i] < 0xDC00 && i + 1 < n) cp = 0x10000 + ((uint32_t)(t[i] - 0xD800) << 10) + (t[i + 1] - 0xDC00);
        if (t[i] >= 0x2FF0 && t[i] <= 0x2FFB) { j = i + 1; aw = imax(S(12), em * 2 / 3) + S(3); }
        else if (cp && is_tg(cp)) { j = i + 2; aw = em + S(1); }
        else if (cp) { j = i + 2; aw = mixed(dc, f, fl, 0, 0, t + i, 2, 0); }
        else if (t[i] == L' ') { j = i + 1; if (!cx) { i = j; continue; } aw = mixed(dc, f, fl, 0, 0, t + i, 1, 0); }
        else {
            j = i + 1;
            if (t[i] < 0x2E80) while (j < n && t[j] != L' ' && t[j] != L'\n' && t[j] < 0x2E80) j++;
            aw = mixed(dc, f, fl, 0, 0, t + i, j - i, 0);
        }
        if (cx && cx + aw > w) { cx = 0; y += lh; if (t[i] == L' ') { i = j; continue; } }
        if (draw) {
            if (t[i] >= 0x2FF0 && t[i] <= 0x2FFB) { int z = aw - S(3); draw_idc(dc, t[i], x + cx + S(1), y + (lh - z) / 2, z, C_MUTE); }
            else if (cp && is_tg(cp)) draw_gid(dc, lk_gid(cp), x + cx, y, aw, lh, em, col);
            else { SetTextColor(dc, col); mixed(dc, f, fl, x + cx, y + (lh - tm.tmHeight) / 2 + tm.tmAscent, t + i, j - i, 1); }
        }
        cx += aw; i = j;
    }
    return y + lh - top;
}

/* ---- putting text together ---- */
typedef struct { wchar_t *b; int n, cap; } WB;
static void wb_w(WB *o, const wchar_t *s) { while (*s && o->n < o->cap - 1) o->b[o->n++] = *s++; o->b[o->n] = 0; }
static void wb_u(WB *o, const char *s) { wchar_t t[700]; widen(s, t, 700); wb_w(o, t); }
static void wb_cp(WB *o, uint32_t c) { wchar_t t[3]; if (c > 0xFFFF) utf16(c, t); else { t[0] = (wchar_t)c; t[1] = 0; } wb_w(o, t); }
static void wb_f(WB *o, int id, ...) { wchar_t t[400]; va_list a; va_start(a, id); wvsprintfW(t, T(id), a); va_end(a); wb_w(o, t); }
static void wb_sep(WB *o, int at) { if (o->n > at) wb_w(o, T(T_LK_SEP)); }
/* the k-th part of a field whose parts are separated by | */
static const char *part_of(const char *s, int k, char *out, int cap) {
    int n = 0;
    while (k > 0 && *s) { if (*s == '|') k--; s++; }
    if (!k) while (*s && *s != '|' && n < cap - 1) out[n++] = *s++;
    out[n] = 0; return out;
}

/* what the highlighted result is: the text to type */
static void lk_text(int i, wchar_t *o, int cap) {
    WB b = { o, 0, cap }; const Hit *h; o[0] = 0;
    if (i < 0 || i >= g_lkN) return;
    h = &g_lkHit[i];
    if (h->w == -2) wb_u(&b, eng_composed(NULL, NULL)); else if (h->w >= 0) wb_u(&b, WRD[h->w].t); else wb_cp(&b, ENT[h->e].cp);
}

/* ---- searching ---- */
static void lk_place(void);
static void lk_refresh(int keep_palette_scroll) {
    wchar_t w[200]; char q[800], stk[40]; int lo = 0, hi = 0, i, k = 0, np;
    if (!g_look) return;
    GetWindowTextW(g_lkMean, w, 200);
    for (i = 0; w[i]; i++) if (w[i] >= 0xFF01 && w[i] <= 0xFF5E) w[i] = (wchar_t)(w[i] - 0xFEE0);       /* full-width letters and digits */
    if (!WideCharToMultiByte(CP_UTF8, 0, w, -1, q, sizeof q, NULL, NULL)) q[0] = 0;
    GetWindowTextW(g_lkCnt, w, 40);
    for (i = 0; w[i] == L' '; i++) ;
    while (w[i] >= L'0' && w[i] <= L'9' && lo < 100) lo = lo * 10 + (w[i++] - L'0');
    while (w[i] == L' ') i++;
    if (w[i] == L'-' || w[i] == 0x2013 || w[i] == L'~') { for (i++; w[i] == L' '; i++) ; while (w[i] >= L'0' && w[i] <= L'9' && hi < 100) hi = hi * 10 + (w[i++] - L'0'); } else hi = lo;
    if (hi < lo || w[i]) lo = hi = 0;
    GetWindowTextW(g_lkStk, w, 40);
    for (i = 0; w[i] && k < 38; i++) if (w[i] < 128) stk[k++] = (char)w[i];
    stk[k] = 0;
    EnterCriticalSection(&g_st);
    np = eng_parts(g_lkParts, g_lkNParts, lo, hi, g_lkCand);
    g_lkNPal = eng_palette(stk, g_keys, g_lkNParts || lo ? g_lkCand : NULL, np, g_lkParts, g_lkNParts, g_lkPal);
    for (i = 0; q[i] == ' '; i++) ;
    g_lkWords = 0; g_lkAsked = q[i] || g_lkNParts || lo;
    if (q[i]) { g_lkN = eng_meaning(q, g_lkHit, 270); for (i = 0; i < g_lkN; i++) g_lkWords += g_lkHit[i].w != -1; }
    else for (g_lkN = 0; g_lkN < np; g_lkN++) { g_lkHit[g_lkN].e = g_lkCand[g_lkN].e; g_lkHit[g_lkN].w = -1; g_lkHit[g_lkN].r = g_lkCand[g_lkN].r; g_lkHit[g_lkN].hit = NULL; }
    LeaveCriticalSection(&g_st);
    g_lkSel = g_lkN ? 0 : -1; g_lkSR = g_lkSX = 0; if (!keep_palette_scroll) g_lkSP = 0;
    lk_place(); InvalidateRect(g_look, NULL, FALSE);
}

/* ---- where everything goes ---- */
static void lk_place(void) {
    RECT c; HDC dc; int x, i, y, col, last = -1, pw, rw, top, bot;
    if (!g_look) return;
    GetClientRect(g_look, &c); dc = GetDC(g_look);
    K.lm = text_w(dc, g_fBold, T(T_LK_MEAN)); K.lc = text_w(dc, g_fBold, T(T_LK_CNT)); K.ls = text_w(dc, g_fBold, T(T_LK_STK));
    x = S(16) + K.lm + S(8); SetRect(&K.mean, x, S(14), x + S(230), S(14 + 28));
    x = K.mean.right + S(18) + K.lc + S(8); SetRect(&K.cnt, x, S(14), x + S(74), S(14 + 28));
    x = K.cnt.right + S(18) + K.ls + S(8); SetRect(&K.stk, x, S(14), x + S(90), S(14 + 28));
    i = text_w(dc, g_fBody, T(T_LK_CLEAR)) + S(28); SetRect(&K.clear, imax(K.stk.right + S(14), c.right - S(16) - i), S(13), 0, S(13 + 30)); K.clear.right = K.clear.left + i;
    ReleaseDC(g_look, dc);
    MoveWindow(g_lkMean, K.mean.left, K.mean.top, RW(K.mean), RH(K.mean), TRUE); MoveWindow(g_lkCnt, K.cnt.left, K.cnt.top, RW(K.cnt), RH(K.cnt), TRUE); MoveWindow(g_lkStk, K.stk.left, K.stk.top, RW(K.stk), RH(K.stk), TRUE);
    SetRect(&K.chips, S(16), S(52), c.right - S(16), S(52 + 36));
    top = S(118); bot = imax(top + S(120), c.bottom - S(58));
    pw = S(LK_PCELL_W * 6 + 12); rw = S(LK_RCELL_W * LK_RCOLS + 2);
    SetRect(&K.pal, S(16), top, S(16) + pw, bot); SetRect(&K.res, K.pal.right + S(12), top, K.pal.right + S(12) + rw, bot); SetRect(&K.exp, K.res.right + S(12), top, imax(K.res.right + S(12 + 200), c.right - S(16)), bot);
    SetRect(&K.capP, K.pal.left, S(94), K.pal.right, top); SetRect(&K.capR, K.res.left, S(94), K.res.right, top); SetRect(&K.capX, K.exp.left, S(94), K.exp.right, top);
    SetRect(&K.copy, c.right - S(16 + 96), bot + S(12), c.right - S(16), bot + S(12 + 32));
    SetRect(&K.type, K.copy.left - S(10 + 220), K.copy.top, K.copy.left - S(10), K.copy.bottom);
    SetRect(&K.status, S(16), K.copy.top, K.type.left - S(10), K.copy.bottom);
    /* the components, in rows under a heading for each number of strokes; positions are within the list */
    for (i = 0, y = 0, col = 0; i < g_lkNPal; i++) {
        int n = PART[g_lkPal[i].p].n;
        if (n != last) { if (col) y += S(LK_PCELL_H); y += S(22); col = 0; last = n; }
        else if (col == 6) { col = 0; y += S(LK_PCELL_H); }
        SetRect(&g_lkPalRc[i], S(6) + col * S(LK_PCELL_W), y, S(6) + (col + 1) * S(LK_PCELL_W), y + S(LK_PCELL_H)); col++;
    }
    g_lkHP = g_lkNPal ? y + S(LK_PCELL_H) + S(6) : 0;
    g_lkSP = imax(0, imin(g_lkSP, g_lkHP - RH(K.pal))); g_lkSR = imax(0, imin(g_lkSR, (g_lkN + LK_RCOLS - 1) / LK_RCOLS * S(LK_RCELL_H) + S(2) - RH(K.res)));
}
static void lk_res_rect(int i, RECT *r) {
    int x = K.res.left + S(1) + i % LK_RCOLS * S(LK_RCELL_W), y = K.res.top + S(1) + i / LK_RCOLS * S(LK_RCELL_H) - g_lkSR;
    SetRect(r, x, y, x + S(LK_RCELL_W), y + S(LK_RCELL_H));
}
static void lk_show_sel(void) {
    RECT r; if (g_lkSel < 0) return;
    lk_res_rect(g_lkSel, &r);
    if (r.top < K.res.top) g_lkSR -= K.res.top - r.top; else if (r.bottom > K.res.bottom) g_lkSR += r.bottom - K.res.bottom;
    g_lkSX = 0;
}

/* ---- what is known about a character ---- */
static void lk_label(HDC dc, int x, int *y, int w, int id, int draw) { if (draw) text(dc, g_fSmall, C_ACC, x, *y + S(8), w, S(18), T(id), DT_SINGLELINE | DT_VCENTER); *y += S(8 + 19); }
static void lk_para(HDC dc, int x, int *y, int w, const wchar_t *t, int em, int draw) { if (t[0]) *y += flow(dc, g_fBody, g_fBodyL, C_INK, x, *y, w, t, em, draw); }
static const wchar_t *const TYN[2][9] = { { L"重唇音", L"轻唇音", L"舌头音", L"舌上音", L"牙音", L"齿头音", L"正齿音", L"喉音", L"来日音" }, { L"重脣音", L"輕脣音", L"舌頭音", L"舌上音", L"牙音", L"齒頭音", L"正齒音", L"喉音", L"來日音" } };
static const wchar_t *const ROMAN[9] = { L"I", L"II", L"III", L"IV", L"V", L"VI", L"VII", L"VIII", L"IX" };
static int roman(const char *s) { wchar_t t[8]; widen(s, t, 8); return t[0] >= 0x2160 && t[0] <= 0x2168 ? t[0] - 0x2160 : -1; }   /* Ⅰ..Ⅸ -> 0..8 */

static int lk_about(HDC dc, int x, int y0, int w, int draw) {
    static wchar_t buf[6000]; WB b = { buf, 0, 6000 }; char a[200], c[200]; wchar_t t[80]; int y = y0, i, k, at;
    const Hit *h; const Shape *s; const Info *in; int e, eng = g_lang == ENG;
    if (g_lkSel < 0 || g_lkSel >= g_lkN) { if (draw) { SetTextColor(dc, C_MUTE); para(dc, g_fBody, g_fBodyL, x, y + S(6), w, T(g_lkAsked ? T_LK_NONE : T_LK_START), 1); } return 0; }
    h = &g_lkHit[g_lkSel]; e = h->e;
    if (h->w != -1) {                                              /* a word, or a phrase put together piece by piece */
        const int *cs; int n; const char *txt, *zh = "", *en = "";
        if (h->w == -2) txt = eng_composed(&n, &cs); else { const Word *wd = &WRD[h->w]; txt = wd->t; n = wd->ncs; cs = wd->cs; zh = wd->zh; en = wd->en; }
        buf[0] = 0; b.n = 0; wb_u(&b, txt); y += S(4); y += flow(dc, g_fBody, g_fBodyL, C_INK, x, y, w, buf, S(38), draw);
        if (h->w == -2) { if (draw) SetTextColor(dc, C_MUTE); y += S(6) + para(dc, g_fBody, g_fBodyL, x, y + S(6), w, T(T_LK_COMPOSED), draw); }
        else { lk_label(dc, x, &y, w, T_LK_GLOSS, draw); b.n = 0; buf[0] = 0; if (!eng && zh[0]) { wb_u(&b, zh); wb_w(&b, L"\n"); } wb_u(&b, en); lk_para(dc, x, &y, w, buf, S(20), draw); }
        lk_label(dc, x, &y, w, T_LK_EACH, draw);
        for (i = 0, b.n = 0, buf[0] = 0; i < n; i++) { wb_cp(&b, ENT[cs[i]].cp); wb_w(&b, L"  "); wb_u(&b, gloss(cs[i])); wb_w(&b, L"\n"); }
        lk_para(dc, x, &y, w, buf, S(22), draw);
        return y - y0;
    }
    s = &SHP[e]; in = s->ninfo ? &INFO[s->info] : NULL;
    /* the character, large, with its numbers beside it */
    if (draw) {
        draw_char(dc, e, x, y + S(4), S(76), S(76), S(64), C_INK);
        wsprintfW(t, L"U+%X", ENT[e].cp); text(dc, g_fKeyB, C_INK, x + S(88), y + S(10), w - S(88), S(24), t, DT_SINGLELINE | DT_VCENTER);
        b.n = 0; buf[0] = 0;
        if (ENT[e].num[0]) { wchar_t nm[40]; widen(ENT[e].num, nm, 40); wb_f(&b, T_LK_LFW, nm); }
        if (s->n) { wb_sep(&b, 0); wb_f(&b, T_LK_STROKES_N, s->n); }
        SetTextColor(dc, C_MUTE); para(dc, g_fBody, g_fBodyL, x + S(88), y + S(38), w - S(88), buf, 1);
    }
    y += S(86);
    /* meanings */
    lk_label(dc, x, &y, w, T_LK_GLOSS, draw); b.n = 0; buf[0] = 0;
    if (!eng) { for (i = 0; i < s->ninfo; i++) if (in[i].f[I_ZH][0]) { wb_sep(&b, 0); wb_u(&b, in[i].f[I_ZH]); } if (!s->ninfo) wb_u(&b, ENT[e].zh); if (s->wzh[0]) { wb_sep(&b, 0); wb_u(&b, s->wzh); } if (b.n) wb_w(&b, L"\n"); }
    at = b.n; for (i = 0; i < s->ninfo; i++) if (in[i].f[I_EN][0]) { wb_sep(&b, at); wb_u(&b, in[i].f[I_EN]); }
    if (!s->ninfo) wb_u(&b, ENT[e].en);
    if (s->wen[0]) { wb_sep(&b, at); wb_u(&b, s->wen); }
    if (!b.n) wb_w(&b, T(T_LK_NODATA));
    lk_para(dc, x, &y, w, buf, S(20), draw);
    /* readings */
    b.n = 0; buf[0] = 0;
    if (s->lf[0]) { wb_w(&b, T(T_LK_R0)); wb_w(&b, L" "); wb_u(&b, s->lf); }
    if (in) for (k = 0; k < 4; k++) if (part_of(in->f[I_READ], k, a, sizeof a)[0]) { wb_sep(&b, 0); wb_w(&b, T(T_LK_R1 + k)); wb_w(&b, L" "); wb_u(&b, a); }
    if (b.n) { lk_label(dc, x, &y, w, T_LK_READ, draw); lk_para(dc, x, &y, w, buf, S(20), draw); }
    /* its place in the rhyme books */
    if (in) {
        int ty, tone, rn, rc, grp;
        b.n = 0; buf[0] = 0;
        ty = roman(part_of(in->f[I_PHON], 0, a, sizeof a)); tone = atoi(part_of(in->f[I_PHON], 3, a, sizeof a)); rn = atoi(part_of(in->f[I_PHON], 4, a, sizeof a)); rc = atoi(part_of(in->f[I_PHON], 2, a, sizeof a)); grp = atoi(part_of(in->f[I_TONGYIN], 0, a, sizeof a));
        if (ty >= 0) { if (eng) wb_f(&b, T_LK_PH_INIT, ROMAN[ty]); else { wchar_t r2[2] = { (wchar_t)(0x2160 + ty), 0 }; wb_w(&b, r2); wb_w(&b, L" "); wb_w(&b, TYN[g_lang == ZHT][ty]); } }
        if (rn && (tone == 1 || tone == 2)) { wb_sep(&b, 0); wb_f(&b, T_LK_PH_RHYME, T(tone == 1 ? T_LK_TONE1 : T_LK_TONE2), rn, rc); }
        if (grp) { wb_sep(&b, 0); wb_f(&b, T_LK_PH_TY, grp); }
        part_of(in->f[I_WENHAI], 0, a, sizeof a); part_of(in->f[I_WENHAI], 1, c, sizeof c);
        if (a[0] || c[0]) {
            wchar_t ww[60]; widen(a, ww, 60); wb_sep(&b, 0); wb_f(&b, T_LK_PH_WH, ww);
            if (c[0]) { wb_w(&b, T(T_LK_FANQIE)); wb_u(&b, c); }
        }
        if (b.n) { lk_label(dc, x, &y, w, T_LK_PHON, draw); lk_para(dc, x, &y, w, buf, S(22), draw); }
        /* homophones: the same class and the same group in the Homophones */
        if (ty >= 0 && grp) {
            char key[40], k2[40]; int cnt = 0;
            part_of(in->f[I_PHON], 0, key, sizeof key);
            for (i = 0, b.n = 0, buf[0] = 0; i < NINFO && cnt < 40; i++) if (INFO[i].e != e && atoi(part_of(INFO[i].f[I_TONGYIN], 0, a, sizeof a)) == grp && !strcmp(part_of(INFO[i].f[I_PHON], 0, k2, sizeof k2), key)) { wb_cp(&b, ENT[INFO[i].e].cp); cnt++; }
            if (cnt) { lk_label(dc, x, &y, w, T_LK_HOMO, draw); lk_para(dc, x, &y, w, buf, S(24), draw); }
        }
    }
    /* shape */
    lk_label(dc, x, &y, w, T_LK_SHAPE, draw); b.n = 0; buf[0] = 0;
    wb_u(&b, s->ids);
    if (s->nr) { wb_sep(&b, 0); wb_w(&b, T(T_LK_RAD)); for (i = 0; i < s->nr; i++) wb_cp(&b, PART[s->r[i]].cp); }
    if (ENT[e].corner[0]) { wchar_t cc[40]; first_of(ENT[e].corner, cc, 40); wb_sep(&b, 0); wb_w(&b, T(T_LK_CORNER)); wb_w(&b, cc); }
    lk_para(dc, x, &y, w, buf, S(22), draw);
    /* where it stands in the dictionaries */
    if (in) {
        wchar_t v1[30], v2[30]; int v, p2;
        b.n = 0; buf[0] = 0;
        { char *q2; v = (int)strtol(in->f[I_CIDIAN], &q2, 10); p2 = *q2 == '.' ? (int)strtol(q2 + 1, NULL, 10) : 0; }
        if (v && p2) { wsprintfW(v1, L"%d", v); wsprintfW(v2, L"%d", p2); wb_f(&b, T_LK_HXM, v1, v2); }
        if (part_of(in->f[I_NUM], 0, a, sizeof a)[0]) { wb_sep(&b, 0); wb_w(&b, T(T_LK_KY)); wb_u(&b, a); }
        if (part_of(in->f[I_NUM], 1, a, sizeof a)[0]) { wb_sep(&b, 0); wb_w(&b, T(T_LK_SO)); wb_u(&b, a); }
        if (part_of(in->f[I_NUM], 2, a, sizeof a)[0]) { wb_sep(&b, 0); wb_w(&b, T(T_LK_NI)); wb_u(&b, a); }
        if (b.n) { lk_label(dc, x, &y, w, T_LK_DICT, draw); lk_para(dc, x, &y, w, buf, S(20), draw); }
    }
    /* words with it */
    for (i = 0, k = 0, b.n = 0, buf[0] = 0; i < NWORD && k < 14; i++) {
        int j; for (j = 0; j < WRD[i].ncs && WRD[i].cs[j] != e; j++) ;
        if (j == WRD[i].ncs) continue;
        wb_u(&b, WRD[i].t); wb_w(&b, L"  "); wb_u(&b, eng ? WRD[i].en : WRD[i].zh); wb_w(&b, L"\n"); k++;
    }
    if (k) { lk_label(dc, x, &y, w, T_LK_WORDS, draw); lk_para(dc, x, &y, w, buf, S(22), draw); }
    return y - y0 + S(8);
}

/* ---- painting ---- */
static void lk_frame(HDC dc, const RECT *r) { fill(dc, r->left, r->top, RW(*r), RH(*r), RGB(255, 255, 255)); frame(dc, r->left - 1, r->top - 1, RW(*r) + 2, RH(*r) + 2, 1, C_EDGE); }
static void lk_thumb(HDC dc, const RECT *r, int scroll, int full) {
    int h = RH(*r), th; if (full <= h) return;
    th = imax(S(24), h * h / full); fill(dc, r->right - S(4), r->top + (int)((double)scroll * (h - th) / (full - h)), S(3), th, C_EDGE);
}
static void lk_paint(HDC dc, RECT cr) {
    const UINT ONE = DT_SINGLELINE | DT_VCENTER; wchar_t t[300], nm[64]; int i, x, last = -1, rows = (g_lkN + LK_RCOLS - 1) / LK_RCOLS;
    fill(dc, 0, 0, cr.right, cr.bottom, RGB(255, 255, 255)); SetBkMode(dc, TRANSPARENT);
    text(dc, g_fBold, C_INK, K.mean.left - S(8) - K.lm, K.mean.top, K.lm, RH(K.mean), T(T_LK_MEAN), ONE);
    text(dc, g_fBold, C_INK, K.cnt.left - S(8) - K.lc, K.cnt.top, K.lc, RH(K.cnt), T(T_LK_CNT), ONE);
    text(dc, g_fBold, C_INK, K.stk.left - S(8) - K.ls, K.stk.top, K.ls, RH(K.stk), T(T_LK_STK), ONE);
    button(dc, &K.clear, T(T_LK_CLEAR), 1);
    /* the components chosen */
    x = K.chips.left + text_w(dc, g_fBold, T(T_LK_HAS)) + S(8);
    text(dc, g_fBold, C_INK, K.chips.left, K.chips.top, x, RH(K.chips), T(T_LK_HAS), ONE);
    if (!g_lkNParts) text(dc, g_fBody, C_MUTE, x, K.chips.top, K.chips.right - x, RH(K.chips), T(T_LK_HINT), ONE | DT_END_ELLIPSIS);
    for (i = 0; i < g_lkNParts; i++) { fill(dc, x + i * S(42), K.chips.top, S(36), S(36), C_ACC); draw_gid(dc, PART[g_lkParts[i]].gid, x + i * S(42), K.chips.top, S(36), S(36), S(26), RGB(255, 255, 255)); }
    text(dc, g_fSmall, C_MUTE, K.capP.left, K.capP.top, RW(K.capP), RH(K.capP), T(T_LK_PARTS), ONE);
    if (!g_lkAsked) lstrcpyW(t, T(T_LK_FOUND)); else if (g_lkWords) wsprintfW(t, T(T_LK_COUNT2), g_lkN - g_lkWords, g_lkWords); else wsprintfW(t, T(T_LK_COUNT), g_lkN);
    text(dc, g_fSmall, C_MUTE, K.capR.left, K.capR.top, RW(K.capR), RH(K.capR), t, ONE);
    text(dc, g_fSmall, C_MUTE, K.capX.left, K.capX.top, RW(K.capX), RH(K.capX), T(T_LK_ABOUT), ONE);
    /* components to choose from */
    lk_frame(dc, &K.pal); IntersectClipRect(dc, K.pal.left, K.pal.top, K.pal.right, K.pal.bottom);
    for (i = 0; i < g_lkNPal; i++) {
        const Part *p = &PART[g_lkPal[i].p]; RECT r = g_lkPalRc[i]; OffsetRect(&r, K.pal.left, K.pal.top - g_lkSP);
        if (p->n != last) { last = p->n; if (r.top - S(22) < K.pal.bottom && r.top > K.pal.top) { if (p->n == 1 && g_lang == ENG) lstrcpyW(t, L"1 stroke"); else if (p->n) wsprintfW(t, T(T_LK_STROKES_N), p->n); else lstrcpyW(t, T(T_LK_UNKNOWN)); text(dc, g_fSmall, C_MUTE, K.pal.left + S(8), r.top - S(22), RW(K.pal), S(22), t, ONE); } }
        if (r.bottom < K.pal.top || r.top > K.pal.bottom) continue;
        fill(dc, r.left + S(2), r.top + S(2), RW(r) - S(4), RH(r) - S(4), C_TINT);
        draw_gid(dc, p->gid, r.left, r.top + S(3), RW(r), S(30), S(26), C_INK);
        wsprintfW(t, L"%d", g_lkPal[i].u); text(dc, g_fSmall, C_MUTE, r.left, r.top + S(32), RW(r), S(14), t, ONE | DT_CENTER);
    }
    lk_thumb(dc, &K.pal, g_lkSP, g_lkHP); SelectClipRgn(dc, NULL);
    /* what was found */
    lk_frame(dc, &K.res); IntersectClipRect(dc, K.res.left, K.res.top, K.res.right, K.res.bottom);
    for (i = 0; i < g_lkN; i++) {
        const Hit *h = &g_lkHit[i]; RECT r; int sel = i == g_lkSel; COLORREF ink = sel ? RGB(255, 255, 255) : C_INK;
        lk_res_rect(i, &r);
        if (r.bottom < K.res.top || r.top > K.res.bottom) continue;
        if (sel) fill(dc, r.left, r.top, RW(r), RH(r), C_ACC); else frame(dc, r.left, r.top, RW(r) + 1, RH(r) + 1, 1, C_LINE);
        if (h->w == -1) { draw_char(dc, h->e, r.left, r.top + S(4), RW(r), S(46), S(36), ink); widen(gloss(h->e), t, 300); }
        else {
            const int *cs; int n, k, per, rws, em;
            if (h->w == -2) eng_composed(&n, &cs); else { n = WRD[h->w].ncs; cs = WRD[h->w].cs; }
            if (n > 6) n = 6;
            rws = n <= 3 ? 1 : 2; per = (n + rws - 1) / rws; em = imin(S(LK_RCELL_W - 3) / per, S(46) / rws); em = imin(em, S(30));
            for (k = 0; k < n; k++) draw_char(dc, cs[k], r.left + (RW(r) - per * em) / 2 + k % per * em, r.top + S(4) + (S(46) - rws * em) / 2 + k / per * em, em, em, em - 1, ink);
            if (h->w == -2) lstrcpynW(t, T(T_LK_PIECES), 300); else widen(g_lang == ENG ? WRD[h->w].en : WRD[h->w].zh[0] ? WRD[h->w].zh : WRD[h->w].en, t, 300);
        }
        fit_text(dc, g_fSmall, g_fSmallL, sel ? ink : C_MUTE, r.left + S(3), r.top + S(52), RW(r) - S(6), S(16), t, 1);
    }
    lk_thumb(dc, &K.res, g_lkSR, rows * S(LK_RCELL_H) + S(2)); SelectClipRgn(dc, NULL);
    /* about the one highlighted */
    lk_frame(dc, &K.exp); IntersectClipRect(dc, K.exp.left, K.exp.top, K.exp.right, K.exp.bottom);
    g_lkHX = lk_about(dc, K.exp.left + S(12), K.exp.top + S(4) - g_lkSX, RW(K.exp) - S(24), 1) + S(8);
    lk_thumb(dc, &K.exp, g_lkSX, g_lkHX); SelectClipRgn(dc, NULL);
    /* typing it */
    { wchar_t exe[MAX_PATH] = L""; if (g_lkTarget && IsWindow(g_lkTarget)) exe_of(g_lkTarget, exe);
      if (exe[0]) { nice_name(exe, nm, 64); wsprintfW(t, T(T_LK_TYPE), nm); } else lstrcpyW(t, T(T_LK_TYPE0)); }
    button(dc, &K.type, t, g_lkSel >= 0); button(dc, &K.copy, T(T_LK_COPY), g_lkSel >= 0);
    text(dc, g_fSmall, C_MUTE, K.status.left, K.status.top, RW(K.status), RH(K.status), T(T_LK_TIP), DT_WORDBREAK);
}

/* ---- typing and copying ---- */
static void lk_type(void) {
    if (g_lkSel < 0) return;
    lk_text(g_lkSel, g_lkOut, ARRAYSIZE(g_lkOut));
    if (!g_lkTarget || !IsWindow(g_lkTarget)) { toast(T(T_LK_NOTARGET)); return; }
    if (IsIconic(g_lkTarget)) ShowWindow(g_lkTarget, SW_RESTORE);
    SetForegroundWindow(g_lkTarget); SetTimer(g_look, 1, 160, NULL);          /* typed when that window has come to the front */
}
static void lk_send(void) {
    static INPUT in[220]; int n = 0, i;
    if (GetForegroundWindow() != g_lkTarget) { toast(T(T_LK_NOTARGET)); return; }
    for (i = 0; g_lkOut[i] && n < 216; i++) put(in, &n, 0, g_lkOut[i], KEYEVENTF_UNICODE);
    SendInput(n, in, sizeof in[0]);
}
static void lk_copy(void) {
    wchar_t t[100]; HGLOBAL g; size_t bytes;
    if (g_lkSel < 0) return;
    lk_text(g_lkSel, t, 100); bytes = (lstrlenW(t) + 1) * sizeof(wchar_t);
    if (!OpenClipboard(g_look)) return;
    EmptyClipboard(); g = GlobalAlloc(GMEM_MOVEABLE, bytes);
    if (g) { memcpy(GlobalLock(g), t, bytes); GlobalUnlock(g); if (!SetClipboardData(CF_UNICODETEXT, g)) GlobalFree(g); else toast(T(T_LK_COPIED)); }
    CloseClipboard();
}
static void lk_clear(void) { g_lkNParts = 0; SetWindowTextW(g_lkCnt, L""); SetWindowTextW(g_lkStk, L""); SetWindowTextW(g_lkMean, L""); lk_refresh(0); SetFocus(g_lkMean); }
static void lk_add_part(int p) {
    int i; for (i = 0; i < g_lkNParts; i++) if (g_lkParts[i] == p) return;
    if (g_lkNParts == LK_SEL_MAX || p < 0 || p >= NPART) return;
    g_lkParts[g_lkNParts++] = p;
    if (GetWindowTextLengthW(g_lkStk)) SetWindowTextW(g_lkStk, L""); else lk_refresh(0);      /* emptying the box searches again */
}
static void lk_move(int d) {
    if (g_lkN < 1) return;
    g_lkSel = imax(0, imin(g_lkN - 1, g_lkSel + d)); lk_show_sel(); InvalidateRect(g_look, NULL, FALSE);
}

static void lk_fonts(void) { if (!g_look) return; SendMessageW(g_lkMean, WM_SETFONT, (WPARAM)g_fBody, TRUE); SendMessageW(g_lkCnt, WM_SETFONT, (WPARAM)g_fBody, TRUE); SendMessageW(g_lkStk, WM_SETFONT, (WPARAM)g_fBody, TRUE); }
static void lk_lang(void) { if (!g_look) return; SetWindowTextW(g_look, T(T_LK_TITLE)); lk_fonts(); lk_place(); InvalidateRect(g_look, NULL, FALSE); }

static LRESULT CALLBACK look_proc(HWND w, UINT m, WPARAM wp, LPARAM lp) {
    switch (m) {
    case WM_ERASEBKGND: return 1;
    case WM_PAINT: {
        PAINTSTRUCT ps; RECT r; HDC dc = BeginPaint(w, &ps), mem; HBITMAP bm, old;
        GetClientRect(w, &r); mem = CreateCompatibleDC(dc); bm = CreateCompatibleBitmap(dc, r.right, r.bottom); old = SelectObject(mem, bm);
        lk_paint(mem, r); BitBlt(dc, 0, 0, r.right, r.bottom, mem, 0, 0, SRCCOPY);
        SelectObject(mem, old); DeleteObject(bm); DeleteDC(mem); EndPaint(w, &ps); return 0; }
    case WM_SIZE: if (wp != SIZE_MINIMIZED) { lk_place(); InvalidateRect(w, NULL, FALSE); } return 0;
    case WM_GETMINMAXINFO: { MINMAXINFO *i = (MINMAXINFO *)lp; i->ptMinTrackSize.x = S(880); i->ptMinTrackSize.y = S(420); return 0; }
    case WM_COMMAND:
        if (HIWORD(wp) == EN_CHANGE) { lk_refresh(LOWORD(wp) != ID_LK_STK); return 0; }
        if (LOWORD(wp) == IDOK) { lk_type(); return 0; }
        if (LOWORD(wp) == IDCANCEL) { ShowWindow(w, SW_HIDE); return 0; }
        break;
    case WM_TIMER: if (wp == 1) { KillTimer(w, 1); lk_send(); } return 0;
    case WM_LBUTTONDOWN: case WM_LBUTTONDBLCLK: {
        int x = GET_X_LPARAM(lp), y = GET_Y_LPARAM(lp), i; RECT r;
        if (in(&K.clear, x, y)) { lk_clear(); return 0; }
        if (in(&K.type, x, y)) { lk_type(); return 0; }
        if (in(&K.copy, x, y)) { lk_copy(); return 0; }
        if (in(&K.chips, x, y) && g_lkNParts) {
            HDC dc = GetDC(w); int x0 = K.chips.left + text_w(dc, g_fBold, T(T_LK_HAS)) + S(8); ReleaseDC(w, dc);
            i = x >= x0 ? (x - x0) / S(42) : -1;
            if (i >= 0 && i < g_lkNParts) { memmove(g_lkParts + i, g_lkParts + i + 1, sizeof(int) * (g_lkNParts - i - 1)); g_lkNParts--; lk_refresh(0); }
            return 0; }
        if (in(&K.pal, x, y)) {
            for (i = 0; i < g_lkNPal; i++) { r = g_lkPalRc[i]; OffsetRect(&r, K.pal.left, K.pal.top - g_lkSP); if (in(&r, x, y)) { lk_add_part(g_lkPal[i].p); break; } }
            return 0; }
        if (in(&K.res, x, y)) {
            for (i = 0; i < g_lkN; i++) { lk_res_rect(i, &r); if (in(&r, x, y)) { g_lkSel = i; g_lkSX = 0; InvalidateRect(w, NULL, FALSE); if (m == WM_LBUTTONDBLCLK) lk_type(); break; } }
            return 0; }
        return 0; }
    case WM_MOUSEWHEEL: {
        POINT p = { GET_X_LPARAM(lp), GET_Y_LPARAM(lp) }; int d = -GET_WHEEL_DELTA_WPARAM(wp) * S(74) / WHEEL_DELTA, rows = (g_lkN + LK_RCOLS - 1) / LK_RCOLS;
        ScreenToClient(w, &p);
        if (in(&K.pal, p.x, p.y)) g_lkSP = imax(0, imin(g_lkSP + d, g_lkHP - RH(K.pal)));
        else if (in(&K.exp, p.x, p.y)) g_lkSX = imax(0, imin(g_lkSX + d, g_lkHX - RH(K.exp)));
        else g_lkSR = imax(0, imin(g_lkSR + d, rows * S(LK_RCELL_H) + S(2) - RH(K.res)));
        InvalidateRect(w, NULL, FALSE); return 0; }
    case WM_TP_SET:                                                /* for the tests: 0 choose component (code point), 1 highlight the n-th found, 2 type it, 3 copy it, 4 start afresh, 5 which window it types into */
        if (wp == 0) lk_add_part(eng_part_index((uint32_t)lp)); else if (wp == 1) { g_lkSel = (int)lp < g_lkN ? (int)lp : -1; lk_show_sel(); InvalidateRect(w, NULL, FALSE); }
        else if (wp == 2) lk_type(); else if (wp == 3) lk_copy(); else if (wp == 4) lk_clear();
        else if (wp == 5) return (LRESULT)g_lkTarget;
        return g_lkN;
    case WM_CLOSE: ShowWindow(w, SW_HIDE); return 0;
    }
    return DefWindowProcW(w, m, wp, lp);
}
/* Up, Down, Page Up and Page Down move along what was found, whichever box the cursor is in. */
static int look_key(const MSG *m) {
    if (!g_look || m->message != WM_KEYDOWN || (m->hwnd != g_look && !IsChild(g_look, m->hwnd))) return 0;
    switch (m->wParam) {
    case VK_DOWN: lk_move(1); return 1;
    case VK_UP: lk_move(-1); return 1;
    case VK_NEXT: lk_move(LK_RCOLS); return 1;
    case VK_PRIOR: lk_move(-LK_RCOLS); return 1;
    }
    return 0;
}
static HWND lk_edit(int id) {
    return CreateWindowExW(WS_EX_CLIENTEDGE, L"EDIT", L"", WS_CHILD | WS_VISIBLE | WS_TABSTOP | ES_AUTOHSCROLL, 0, 0, 10, 10, g_look, (HMENU)(INT_PTR)id, g_inst, NULL);
}
static void look_show(void) {
    if (!SHP) { toast(T(T_BROKEN)); return; }
    if (!g_look) {
        RECT r = { 0, 0, S(930), S(640) }, wa; int ww, hh;
        g_lkHit = malloc(sizeof *g_lkHit * (NENT + 1)); g_lkCand = malloc(sizeof *g_lkCand * (NENT + 1)); g_lkPal = malloc(sizeof *g_lkPal * (NPART + 1)); g_lkPalRc = malloc(sizeof *g_lkPalRc * (NPART + 1));
        if (!g_lkHit || !g_lkCand || !g_lkPal || !g_lkPalRc) return;
        AdjustWindowRectEx(&r, WS_OVERLAPPEDWINDOW, FALSE, 0); SystemParametersInfoW(SPI_GETWORKAREA, 0, &wa, 0);
        ww = imin(r.right - r.left, wa.right - wa.left); hh = imin(r.bottom - r.top, wa.bottom - wa.top);
        g_look = CreateWindowExW(WS_EX_CONTROLPARENT | WS_EX_TOPMOST, LOOK_CLASS, T(T_LK_TITLE), WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN,
                                 wa.left + (wa.right - wa.left - ww) / 2, wa.top + (wa.bottom - wa.top - hh) / 2, ww, hh, NULL, NULL, g_inst, NULL);
        if (!g_look) return;
        g_lkMean = lk_edit(ID_LK_MEAN); g_lkCnt = lk_edit(ID_LK_CNT); g_lkStk = lk_edit(ID_LK_STK);
        ImmAssociateContext(g_lkCnt, NULL); ImmAssociateContext(g_lkStk, NULL);       /* digits and stroke letters: no input method wanted */
        lk_fonts(); lk_refresh(0);
    }
    ShowWindow(g_look, IsIconic(g_look) ? SW_RESTORE : SW_SHOW); SetForegroundWindow(g_look); SetFocus(g_lkMean);
}
