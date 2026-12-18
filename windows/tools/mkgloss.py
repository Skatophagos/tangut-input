#!/usr/bin/env python3
"""src/gloss-en.tsv (code point, English gloss) from tangutdata's 英文释义.
   Put tangutdata.json in ../sources/ first, as for ../tools/build_data.py."""
import json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
G = {}
for e in json.load(open('../sources/tangutdata.json', encoding='utf8'))['characters']:
    c, g = e.get('字') or '', str(e.get('英文释义') or '')
    g = re.sub('[\u2e80-\u9fff\uf900-\ufaff\U00020000-\U0003ffff【】]+', '', g).strip(' ./;') or (g and 'phonetic')    # Chinese characters only: the sound it transcribes
    g = ' '.join(g.replace('.', ' ').split()).replace(' ,', ',')                          # the source writes be.able.to
    if len(c) == 1 and ord(c) >= 0x17000 and g: G.setdefault(ord(c), []).append(g)
open('src/gloss-en.tsv', 'w', encoding='utf8').write('\n'.join(f'{c:x}\t{"; ".join(dict.fromkeys(G[c]))}' for c in sorted(G)) + '\n')
print(len(G), 'glosses')
