/* Character lookup and handwriting for the Tangut IME on Windows: a port of the web version's src/core.js.
   No Windows calls in here, so it can be built and compared with the web version on any machine (test/engine_check.py). */
#ifndef ENGINE_H
#define ENGINE_H
#include <stddef.h>
#include <stdint.h>

typedef struct {
    uint32_t cp; uint16_t gid;                    /* code point; glyph number in the font (0 = no glyph) */
    int freq;
    const char *num, *corner, *strokes, *cj;      /* lists separated by commas: Li Fanwen numbers, four-corner, N4522 stroke letters, Cangjie */
    const char *zh, *en;                          /* glosses, UTF-8 */
} Entry;

enum { BY_FREQ, BY_STROKE, BY_NEAR, BY_CORNER, BY_NUMBER, BY_CJ, BY_CODE, BY_INK, BY_PART };
enum { KEYS_MN, KEYS_N4522, NKEYS };              /* which letter is which stroke */
enum { LOOK_ALL, LOOK_CJ };

#define REST_MAX 24
typedef struct {
    int e;                                        /* index into ENT */
    double r;                                     /* rank: 0 exact, 1 longer, 3+ approximate; lower is better (handwriting: minus the score) */
    int by;
    char rest[REST_MAX];                          /* what is left to type (strokes as N4522 letters) */
    char note[8];                                 /* the number found, or the four-corner code nearly typed */
} Cand;

extern Entry *ENT; extern int NENT;

int  eng_init(char *data, size_t len, const unsigned char *model, size_t mlen);       /* `data` must end in a 0 byte, and is cut up in place; both stay in use */
int  eng_lookup(const char *typed, int look, int keys, Cand *out);                     /* out[NENT]; returns how many, best first */
int  eng_common(Cand *out, int max);                                                  /* the characters met most often in texts */
int  eng_stroke_key(char c, int keys);                                                 /* is this letter a stroke (or x, z) ? */
char eng_key_of(int stroke, int keys);                                                 /* 0..17 -> letter */
int  eng_stroke_of(char c, int keys);                                                  /* letter -> 0..17, or -1 */

typedef struct { const double *xy; int n; } Ink;                                       /* one drawn stroke: x, y, x, y ... */
#define INK_MAX 120
int  eng_ink(const Ink *s, int n, Cand *out);                                          /* out[INK_MAX] */
void eng_ink_letters(const Ink *s, int n, char *out);                                  /* what each stroke was read as, N4522 letters */

/* ---- the lookup window: by meaning, by components and stroke count, and what is known about a character ---- */
typedef struct {                                  /* one for each Entry, in the same order */
    int n;                                        /* strokes */
    const uint16_t *r, *p; int nr, np;            /* radicals in the dictionaries, and every component it holds: indices into PART */
    const char *ids, *lf, *wzh, *wen, *wja;       /* structure; Li Fanwen 2008 reading and senses, from Wiktionary */
    int info, ninfo;                              /* its dictionary entries: INFO[info .. info + ninfo) */
} Shape;
enum { I_LFW, I_ZH, I_EN, I_READ, I_PHON, I_TONGYIN, I_WENHAI, I_HEBIAN, I_RAD, I_NUM, I_CIDIAN, I_FIELDS };
typedef struct { int e; const char *f[I_FIELDS]; } Info;     /* fields as in ../src/info.tsv; parts of a field are separated by | */
typedef struct { uint32_t cp; uint16_t gid; const char *code; int n, use; } Part;   /* strokes as N4522 letters, how many, and in how many characters */
typedef struct { const char *t, *zh, *en; int f, ncs; int cs[10]; } Word;
typedef struct { int e, w; double r; const char *hit; } Hit;  /* w < 0: character e. w >= 0: WRD[w]. w == -2: made up piece by piece, see eng_composed */
typedef struct { int p, u; } PalItem;                         /* a component and the number of characters it would leave */
extern Shape *SHP; extern Info *INFO; extern int NINFO; extern Part *PART; extern int NPART; extern Word *WRD; extern int NWORD;

int  eng_look_init(char *data, size_t len);                    /* after eng_init; `data` ends in a 0 byte and stays in use */
int  eng_meaning(const char *query_utf8, Hit *out, int max);   /* characters and words, best first; at most 270 */
const char *eng_composed(int *n, const int **cs);              /* the piece-by-piece rendering of the last query, and its characters */
int  eng_parts(const int *sel, int nsel, int lo, int hi, Cand *out);   /* holding every component in sel, with lo..hi strokes (0: any); out[NENT] */
int  eng_palette(const char *typed, int keys, const Cand *res, int nres, const int *sel, int nsel, PalItem *out);   /* out[NPART] */
int  eng_index(uint32_t cp);                                   /* which Entry, or -1 */
int  eng_part_index(uint32_t cp);
#endif
