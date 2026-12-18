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
json.dump(dict(Q=Q, ink=ink), open('build/queries.json', 'w'))
open('build/ref.mjs', 'w').write('''import fs from 'fs'; import vm from 'vm';
vm.runInThisContext(fs.readFileSync('../src/core.js','utf8')+'\\n;globalThis.X={loadData,lookup,loadNet,recognise,inkStrokes,inkLetters}'); const X=globalThis.X;
X.loadData(fs.readFileSync('../src/data.tsv','utf8')); const b=fs.readFileSync('../src/model.bin'); X.loadNet(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const {Q,ink}=JSON.parse(fs.readFileSync('build/queries.json')); const out=fs.createWriteStream('build/ref.txt');
for (const [l,k,q] of Q) out.write(X.lookup(q,l?'cangjie':'all',k?'n4':'mn').map(x=>x.e.c.toString(16)+':'+x.r.toFixed(4)+':'+x.rest.slice(0,23)+' ').join('')+'\\n');
for (const s of ink){ const g=s.filter(a=>a.length>1); out.write(X.inkLetters(X.inkStrokes(g))+' '+X.recognise(s).map(x=>x.e.c.toString(16)+':'+(-x.v).toFixed(4)+': ').join('')+'\\n'); }
out.end();''')
subprocess.run(['node', 'build/ref.mjs'], check=True)
inp = ''.join(f'L {l} {k} {q}\n' for l, k, q in Q) + ''.join(f'I {len(s)}\n' + ''.join(' '.join(f'{x!r},{y!r}' for x, y, *_ in a) + '\n' for a in s) for s in ink)
got = subprocess.run(['build/engtest'], input=inp, capture_output=True, text=True, check=True).stdout.split('\n'); ref = open('build/ref.txt').read().split('\n')
bad = [i for i in range(len(Q)) if got[i] != ref[i]]; print(len(Q), 'typed queries,', len(bad), 'differ')
for i in bad[:8]: print(Q[i], '\n  web', ref[i][:160], '\n  win', got[i][:160])
n9 = let = 0; worst = 0
for i in range(len(Q), len(Q) + len(ink)):
    a, b = ref[i].split(' '), got[i].split(' '); let += a[0] == b[0]; n9 += [x.split(':')[0] for x in a[1:10]] == [x.split(':')[0] for x in b[1:10]]
    A = {x.split(':')[0]: float(x.split(':')[1]) for x in a[1:] if x}; B = {x.split(':')[0]: float(x.split(':')[1]) for x in b[1:] if x}; worst = max([worst] + [abs(A[k] - B[k]) for k in A if k in B])
if ink: print(len(ink), 'drawings: same strokes read in', let, ', same first nine in', n9, ', largest difference in score', round(worst, 4))
sys.exit(bool(bad))
