/* Answers queries on standard input with the program's own lookup, one line each (see engine_check.py).
   L <look> <keys> <typed>   ->  code:rank:rest ...
   I <n> then n lines "x,y x,y ..."  ->  letters, then code:score ... */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../src/engine.h"
static char *slurp(const char *p, size_t *n) { FILE *f = fopen(p, "rb"); char *d; fseek(f, 0, SEEK_END); *n = ftell(f); rewind(f); d = malloc(*n + 1); if (fread(d, 1, *n, f) != *n) exit(1); d[*n] = 0; fclose(f); return d; }
int main(void) {
    size_t a, b; char *d = slurp("build/data.bin", &a), *m = slurp("build/model.bin", &b), line[200000]; Cand *c; int i, n;
    if (!eng_init(d, a, (unsigned char *)m, b)) return 1;
    c = malloc(sizeof *c * NENT * 3);
    while (fgets(line, sizeof line, stdin)) {
        line[strcspn(line, "\n")] = 0;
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
