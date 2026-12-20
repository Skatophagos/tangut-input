"""Asks the web version (../src/core.js, in Node) and the Windows engine the same questions and compares the answers.
   gcc -O2 -o build/engtest test/engtest.c src/engine.c -lm ; python3 test/engine_check.py [handwriting.jsonl]"""
import json, os, random, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); random.seed(3)
T = [l.split('\t') for l in open('../src/data.tsv', encoding='utf8').read().split('\n')]
MN = dict(zip('ABCDEFGHIJKLMNOPQR', 'hspdefgyijklmwovnt')); sp = lambda s: s.split(',') if s else []
Q = set()
for t in T:
    for s in sp(t[4]):
        for keys, f in ((0, lambda x: ''.join(MN[c] for c in x)), (1, str.lower)):
            if random.random() < .5: Q.add((0, keys, f(s)))
            if len(s) > 8: Q.add((0, keys, f(s[:7] + s[-1])))
            if random.random() < .25: Q.add((0, keys, f(s[:random.randint(1, len(s))])))
            if random.random() < .12 and len(s) > 4:                     # a wrong, missing, extra, swapped or unknown stroke
                i = random.randrange(len(s) - 1); r = random.choice('ABCDEFGHIJKLMNOPQR')
                for v in (s[:i] + r + s[i + 1:], s[:i] + s[i + 1:], s[:i] + r + s[i:], s[:i] + s[i + 1] + s[i] + s[i + 2:]): Q.add((0, keys, f(v)))
                k = f(s); Q.add((0, keys, k[:i] + 'x' + k[i + 1:])); Q.add((0, keys, k[:i] + 'z' + k[i + 1:]))
    for s in sp(t[2]):
        Q.add((0, 0, s)); Q.add((0, 0, s[:4])); i = random.randrange(6)
        if random.random() < .2: Q.add((0, 0, s[:i] + '?' + s[i + 1:])); Q.add((0, 0, s[:i] + random.choice('0123456789') + s[i + 1:])); Q.add((0, 0, s[:random.randint(1, 5)]))
    for s in sp(t[1]): Q.add((0, 0, s)); Q.add((0, 0, s.lstrip('0')))
    for s in sp(t[9]): Q.add((1, 0, s)); Q.add((1, 0, s[:random.randint(1, len(s))]))
    if random.random() < .3: Q.add((0, 0, 'u' + t[0])); Q.add((0, 0, 'u' + t[0][:random.randint(1, 4)])); Q.add((0, 0, t[0])) if t[0].isdigit() else 0
Q = sorted(q for q in Q if q[2] and len(q[2]) <= 34)
if len(sys.argv) > 2: Q = random.sample(Q, int(sys.argv[2]))
ink = [json.loads(l)['strokes'] for l in open(sys.argv[1], encoding='utf8')] if len(sys.argv) > 1 and sys.argv[1] != '-' else []
# the lookup window: meanings (whole glosses, their beginnings, middles and ends, traditional forms, phrases that are not there), components and stroke counts
INFO = [l.split('\t') for l in open('../src/info.tsv', encoding='utf8').read().split('\n')]; WORDS = [l.split('\t') for l in open('../src/words.tsv', encoding='utf8').read().split('\n')]
FOLD = open('../src/fold.txt', encoding='utf8').read(); UNF = {FOLD[i + 1]: FOLD[i] for i in range(0, len(FOLD), 2)}
M = set(['月', '月亮', '我爱你', '天地人', '大白高國', 'to suck', 'the moon', 'a horse', 'ox', 'ne', 'neg', '怛', '不知道', '吸う', '龍', '《大白高国文海宝韵》', 'x', '  moon  ', '一二三四五六七八九十', '国', '皇帝陛下万岁'])
import re
for r in random.sample(INFO, 1500):
    for g in re.split(r'[；;，,、。/\s]|\d+\.', re.sub(r'[【】（）()]', ' ', r[2])) + re.split(r'[;,/|]', r[3]):
        g = g.strip()
        if not g or len(g) > 30: continue
        M.add(g); M.add(g[:random.randint(1, len(g))]); M.add(g[random.randrange(len(g)):]); M.add(''.join(UNF.get(ch, ch) for ch in g))
        if random.random() < .2: M.add(g + random.choice(['人', '大', 's', ' of'])); M.add(g.upper())
for w in random.sample(WORDS, 1200):
    for g in (w[1], w[2]):
        g = re.sub(r'[\t\n]', ' ', g).strip()
        if g and len(g) <= 40: M.add(g); M.add(g[:random.randint(1, len(g))])
    if len(w[1]) > 1 and random.random() < .3: M.add(w[1][::-1])
M = sorted(m for m in M if m.strip() and '\n' not in m)
NP = sum(1 for l in open('build/look.txt', encoding='utf8') if 0) or int(next(l for l in open('build/look.txt', encoding='utf8') if l.startswith('#part')).split('\t')[1])
ENTP = []; sec = ''
for l in open('build/look.txt', encoding='utf8').read().split('\n'):
    if l.startswith('#'): sec = l.split('\t')[0]
    elif sec == '#ent': f = l.split('\t'); ENTP.append((int(f[0] or 0), [int(x) for x in f[2].split()]))
PQ = set(); AQ = set()
for n, P in random.sample(ENTP, 700):
    if not P: continue
    k = random.sample(P, random.randint(1, min(3, len(P))))
    PQ.add((0, 0, tuple(k))); PQ.add((n, n, tuple(k))); PQ.add((max(1, n - 1), n + 2, tuple(k[:1]))); PQ.add((n, n, ()))
    AQ.add((random.randint(0, 1), 0, 0, '-', tuple(k))); AQ.add((0, n, n, '-', ())); AQ.add((0, n, n, '-', tuple(k[:1])))
for t in ['h', 's', 'hs', 'pp', 'x', 'z', 'hz', 'xx', 'dp', 'hsh', 'e', 'pn', 'a', 'ab', 'q']:
    for keys in (0, 1): AQ.add((keys, 0, 0, t, ())); AQ.add((keys, 12, 12, t, ())); AQ.add((keys, 0, 0, t, (3,)))
PQ.add((4, 4, ())); PQ.add((22, 30, ())); PQ.add((0, 0, (0, 1, 2))); AQ.add((0, 0, 0, '-', ()))
PQ = sorted(PQ); AQ = sorted(AQ)
json.dump(dict(Q=Q, ink=ink, M=M, PQ=PQ, AQ=AQ), open('build/queries.json', 'w'))
open('build/ref.mjs', 'w').write('''import fs from 'fs'; import vm from 'vm';
vm.runInThisContext(fs.readFileSync('../src/core.js','utf8')+'\\n;globalThis.X={loadData,loadInfo,lookup,loadNet,recognise,inkStrokes,inkLetters,findMeaning,findParts,palette,get PARTS(){return PARTS}}'); const X=globalThis.X, rd=f=>fs.readFileSync('../src/'+f,'utf8');
X.loadData(fs.readFileSync('../src/data.tsv','utf8')); X.loadInfo({info:rd('info.tsv'),shape:rd('shape.tsv'),parts:rd('parts.tsv'),words:rd('words.tsv'),wikt:rd('wikt.tsv'),fold:rd('fold.txt')}); const b=fs.readFileSync('../src/model.bin'); X.loadNet(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const {Q,ink,M,PQ,AQ}=JSON.parse(fs.readFileSync('build/queries.json')); const out=fs.createWriteStream('build/ref.txt'), PT=X.PARTS;
for (const [l,k,q] of Q) out.write(X.lookup(q,l?'cangjie':'all',k?'n4':'mn').map(x=>x.e.c.toString(16)+':'+x.r.toFixed(4)+':'+x.rest.slice(0,23)+' ').join('')+'\\n');
for (const s of ink){ const g=s.filter(a=>a.length>1); out.write(X.inkLetters(X.inkStrokes(g))+' '+X.recognise(s).map(x=>x.e.c.toString(16)+':'+(-x.v).toFixed(4)+': ').join('')+'\\n'); }
for (const m of M) out.write(X.findMeaning(m).map(x=>(x.t==='逐词'?'x'+x.w.t:x.w?'w'+x.w.i:'c'+x.e.c.toString(16))+':'+x.r.toFixed(4)+' ').join('')+'\\n');
for (const [lo,hi,sel] of PQ) out.write(X.findParts(sel.map(i=>PT[i].ch),lo,hi).map(x=>x.e.c.toString(16)+':'+x.r.toFixed(4)+' ').join('')+'\\n');
for (const [k,lo,hi,t,sel] of AQ){ const S=sel.map(i=>PT[i].ch), res=S.length||lo?X.findParts(S,lo,hi):null; out.write(X.palette(t==='-'?'':t,k?'n4':'mn',res,S).map(x=>x.p.c.toString(16)+':'+x.u+' ').join('')+'\\n'); }
out.end();''')
subprocess.run(['node', 'build/ref.mjs'], check=True)
inp2 = ''.join(f'M {m}\n' for m in M) + ''.join(f'P {lo} {hi} {" ".join(map(str, sel))}\n' for lo, hi, sel in PQ) + ''.join(f'A {k} {lo} {hi} {t} {" ".join(map(str, sel))}\n' for k, lo, hi, t, sel in AQ)
inp = ''.join(f'L {l} {k} {q}\n' for l, k, q in Q) + ''.join(f'I {len(s)}\n' + ''.join(' '.join(f'{x!r},{y!r}' for x, y, *_ in a) + '\n' for a in s) for s in ink)
got = subprocess.run(['build/engtest'], input=inp + inp2, capture_output=True, text=True, check=True).stdout.split('\n'); ref = open('build/ref.txt').read().split('\n')
bad = [i for i in range(len(Q)) if got[i] != ref[i]]; print(len(Q), 'typed queries,', len(bad), 'differ')
for i in bad[:8]: print(Q[i], '\n  web', ref[i][:160], '\n  win', got[i][:160])
n9 = let = 0; worst = 0
for i in range(len(Q), len(Q) + len(ink)):
    a, b = ref[i].split(' '), got[i].split(' '); let += a[0] == b[0]; n9 += [x.split(':')[0] for x in a[1:10]] == [x.split(':')[0] for x in b[1:10]]
    A = {x.split(':')[0]: float(x.split(':')[1]) for x in a[1:] if x}; B = {x.split(':')[0]: float(x.split(':')[1]) for x in b[1:] if x}; worst = max([worst] + [abs(A[k] - B[k]) for k in A if k in B])
if ink: print(len(ink), 'drawings: same strokes read in', let, ', same first nine in', n9, ', largest difference in score', round(worst, 4))
o = len(Q) + len(ink); bad2 = 0
for name, items in (('meanings', M), ('component and stroke-count searches', PQ), ('component lists', AQ)):
    d = [i for i in range(len(items)) if got[o + i] != ref[o + i]]; bad2 += len(d); print(len(items), name + ',', len(d), 'differ', '; answers:', sum(bool(ref[o + i]) for i in range(len(items))))
    for i in d[:6]: print(' ', repr(items[i]), '\n  web', ref[o + i][:150], '\n  win', got[o + i][:150])
    o += len(items)
sys.exit(bool(bad) or bool(bad2))
