"""Turns the web version's files into what the program carries inside it (all written to build/):
data.bin (the character table), look.bin (glosses, readings, words and components for the lookup window; run tools/mklook.mjs first),
model.bin (the handwriting network), fontinfo.h (measurements of the font).
Needs: pip install fonttools"""
import json, os, re, struct
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('build', exist_ok=True)
font = TTFont('fonts/NotoSerifTangut-Regular.ttf'); cmap = font.getBestCmap(); gs = font.getGlyphSet(); y0 = y1 = 0
en = dict(l.split('\t') for l in open('src/gloss-en.tsv', encoding='utf8').read().split('\n') if l)
rows = []
for l in open('../src/data.tsv', encoding='utf8').read().split('\n'):
    cp, num, corner, _, strokes, freq, gloss, ids, src, cj = l.split('\t'); c = int(cp, 16); g = 0
    if c in cmap:
        g = font.getGlyphID(cmap[c]); b = BoundsPen(gs); gs[cmap[c]].draw(b); y0 = min(y0, b.bounds[1]); y1 = max(y1, b.bounds[3])
    rows.append('\t'.join([cp, num, corner, strokes, freq or '0', cj, str(g), gloss, en.get(cp, '')]))
open('build/data.bin', 'wb').write(('\n'.join(rows) + '\n').encode('utf8'))
m = open('../src/model.bin', 'rb').read(); n = struct.unpack('<I', m[:4])[0]; h = json.loads(m[4:4 + n])
open('build/model.bin', 'wb').write(struct.pack('<II', len(h['layers']), len(h['codes'])) + b''.join(struct.pack('<III', l['in'], l['out'], l['size']) for l in h['layers'])
                                    + struct.pack(f"<{len(h['codes'])}I", *h['codes']) + m[4 + n:])
# the lookup window's tables (made by tools/mklook.mjs): each component also gets its glyph number
out = []; sec = ''
for l in open('build/look.txt', encoding='utf8').read().split('\n'):
    if l.startswith('#'): sec = l.split('\t')[0]
    elif sec == '#part' and l:
        cp, code, use = l.split('\t'); c = int(cp, 16); l = '\t'.join([cp, str(font.getGlyphID(cmap[c]) if c in cmap else 0), code, use])
    out.append(l)
open('build/look.bin', 'wb').write('\n'.join(out).encode('utf8'))
open('build/fontinfo.h', 'w').write(f"#define FONT_UPM {font['head'].unitsPerEm}\n#define FONT_YMIN ({int(y0)})\n#define FONT_YMAX {int(y1)}\n")
print(len(rows), 'characters,', sum(r.split('\t')[6] != '0' for r in rows), 'with a glyph;', [(l['in'], l['out'], l['size']) for l in h['layers']])
