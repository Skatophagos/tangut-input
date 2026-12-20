/* Answers queries on standard input with the program's own lookup, one line each (see engine_check.py).
   L <look> <keys> <typed>   ->  code:rank:rest ...
   I <n> then n lines "x,y x,y ..."  ->  letters, then code:score ...
   M <meaning>               ->  c<code> | w<word number> | x<made-up text>, each with :rank
   P <lo> <hi> <component numbers>          ->  code:rank ...
   A <keys> <lo> <hi> <typed or -> <component numbers>   ->  component code:count ... */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../src/engine.h"
static char *slurp(const char *p, size_t *n) { FILE *f = fopen(p, "rb"); char *d; fseek(f, 0, SEEK_END); *n = ftell(f); rewind(f); d = malloc(*n + 1); if (fread(d, 1, *n, f) != *n) exit(1); d[*n] = 0; fclose(f); return d; }
int main(void) {
    size_t a, b, l; char *d = slurp("build/data.bin", &a), *m = slurp("build/model.bin", &b), *lk = slurp("build/look.bin", &l), line[200000]; Cand *c; int i, n;
    static Hit h[300]; PalItem *pal;
    if (!eng_init(d, a, (unsigned char *)m, b) || !eng_look_init(lk, l)) return 1;
    pal = malloc(sizeof *pal * (NPART + 1));
    c = malloc(sizeof *c * NENT * 3);
    while (fgets(line, sizeof line, stdin)) {
        line[strcspn(line, "\n")] = 0;
        if (*line == 'M') { n = eng_meaning(line + 2, h, 300);
            for (i = 0; i < n; i++) { if (h[i].w == -2) printf("x%s:%.4f ", eng_composed(NULL, NULL), h[i].r); else if (h[i].w >= 0) printf("w%d:%.4f ", h[i].w, h[i].r); else printf("c%x:%.4f ", ENT[h[i].e].cp, h[i].r); }
            putchar('\n'); continue; }
        if (*line == 'P' || *line == 'A') { int sel[16], ns = 0, lo, hi, keys = 0; char typed[64] = "", *p = line + 2, *t;
            if (*line == 'A') { keys = (int)strtol(p, &p, 10); }
            lo = (int)strtol(p, &p, 10); hi = (int)strtol(p, &p, 10);
            if (*line == 'A') { while (*p == ' ') p++; t = typed; while (*p && *p != ' ' && t - typed < 60) *t++ = *p++; *t = 0; if (!strcmp(typed, "-")) typed[0] = 0; }
            for (;;) { while (*p == ' ') p++; if (!*p) break; sel[ns++] = (int)strtol(p, &p, 10); }
            n = eng_parts(sel, ns, lo, hi, c);
            if (*line == 'P') { for (i = 0; i < n; i++) printf("%x:%.4f ", ENT[c[i].e].cp, c[i].r); }
            else { int k = eng_palette(typed, keys, ns || lo ? c : NULL, n, sel, ns, pal); for (i = 0; i < k; i++) printf("%x:%d ", PART[pal[i].p].cp, pal[i].u); }
            putchar('\n'); continue; }
        if (*line == 'L') { n = eng_lookup(line + 6, line[2] - '0', line[4] - '0', c); }
        else {
            static double xy[60][4000]; Ink s[60]; char let[64]; int k = atoi(line + 2);
            for (i = 0; i < k; i++) { char *p, *t; s[i].n = 0; s[i].xy = xy[i]; if (!fgets(line, sizeof line, stdin)) return 1;
                for (t = strtok(line, " \n"); t; t = strtok(NULL, " \n")) { xy[i][2 * s[i].n] = strtod(t, &p); xy[i][2 * s[i].n + 1] = strtod(p + 1, NULL); s[i].n++; } }
            n = eng_ink(s, k, c); eng_ink_letters(s, k, let); printf("%s ", let);
        }
        for (i = 0; i < n; i++) printf("%x:%.4f:%s ", ENT[c[i].e].cp, c[i].r, c[i].rest);
        putchar('\n');
    }
    return 0;
}
