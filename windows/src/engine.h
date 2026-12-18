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

enum { BY_FREQ, BY_STROKE, BY_NEAR, BY_CORNER, BY_NUMBER, BY_CJ, BY_CODE, BY_INK };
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
#endif
