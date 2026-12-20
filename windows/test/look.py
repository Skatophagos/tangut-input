"""The lookup window: by meaning (English, Chinese, a phrase put together piece by piece), by components and stroke count,
typing the result into the program used before, copying it. The answers are checked against build/engtest, which
engine_check.py holds to the web version. See common.py."""
from common import *
INSTALLER = os.path.abspath(ROOT + '/dist/TangutIME-Setup-1.1.exe')
WORDS = [l.split('\t') for l in open(ROOT + '/../src/words.tsv', encoding='utf8').read().split('\n')]
PARTS = []; sec = ''
for l in open(ROOT + '/build/look.txt', encoding='utf8').read().split('\n'):
    if l.startswith('#'): sec = l.split('\t')[0]
    elif sec == '#part': PARTS.append(int(l.split('\t')[0], 16))
def ask(line): return subprocess.run(['build/engtest'], input=line + '\n', capture_output=True, text=True, cwd=ROOT).stdout.split()
def as_text(item):
    k, v = item.split(':')[0][0], item.rsplit(':', 1)[0][1:]
    return chr(int(v, 16)) if k == 'c' else WORDS[int(v)][0] if k == 'w' else v
def meaning(q): return ask('M ' + q)
def parts(cps, lo, hi): return ask(f'P {lo} {hi} ' + ' '.join(str(PARTS.index(c)) for c in cps))
def lk(n, v=0): out = w(WT + '/ctl.exe', 'lk', str(n), format(v, 'x')).strip(); return int(out) if out.lstrip('-').isdigit() else None
def put_in(box, text): w(WT + '/ctl.exe', 'set', str(box), '.'.join(format(u, 'x') for u in __import__('struct').unpack(f'<{len(text.encode("utf-16-le")) // 2}H', text.encode('utf-16-le')))); time.sleep(.5)
def wipe(t): w(WT + '/tedit.exe', 'msg', t, '3', '0'); time.sleep(.2)
def lookwin(): return wid('Look up a Tangut character') or wid('查西夏字')

quit_(); w('reg', 'delete', r'HKCU\Software\TangutIME', '/f'); subprocess.run(['pkill', '-f', APPS + '/']); time.sleep(1)
w(INSTALLER, '/S'); time.sleep(5); launch('/tray')
T = 'WORDT'; start('winword.exe', T); act(T)
w(WT + '/ctl.exe', 'look'); time.sleep(1.5)
check('the lookup window opens', lookwin() is not None, True)
check('nothing found before anything is asked', lk(1, 0), 0)
check('it will type into the program used before', w(WT + '/ctl.exe', 'target').strip(), 'TE|' + T)

def found(box, text, exp, name):
    put_in(box, text); n = lk(1, 0)
    check(f'{name}: as many found as the web version', n, len(exp))
    if exp: wipe(T); lk(2); time.sleep(1.2); check(f'{name}: the first one is typed into Word', dump(T)[0], as_text(exp[0]))
for q in ('moon', 'poison', 'to suck', 'Horse'): found(300, q, meaning(q), 'meaning ' + q)
for q in ('月', '皇帝', '大白高國', '毒'): found(300, q, meaning(q), 'meaning ' + q)
e = meaning('我爱你'); check('a phrase that is not there is put together', e[0][0], 'x'); found(300, '我爱你', e, 'phrase 我爱你')
found(300, 'zzzzqq', [], 'nonsense')
put_in(300, '')

part = PARTS[0]; e = parts([part], 0, 0)
lk(4); lk(0, part); n = lk(1, 0); check('one component: as many found as the web version', n, len(e))
put_in(301, '12'); e = parts([part], 12, 12); check('and 12 strokes', lk(1, 0), len(e))
wipe(T); lk(2); time.sleep(1.2); check('the first of them is typed', dump(T)[0], as_text('c' + e[0]))
put_in(301, '10-11'); check('a range of strokes', lk(1, 0), len(parts([part], 10, 11)))
put_in(301, '10-'); check('a half-written range counts as none', lk(1, 0), len(parts([part], 0, 0)))
lk(4); put_in(301, '4'); check('strokes alone', lk(1, 0), len(parts([], 4, 4)))
put_in(302, 'hs'); check('the component filter does not change what is found', lk(1, 0), len(parts([], 4, 4)))

lk(4); put_in(300, 'moon'); lk(1, 1); lk(3); time.sleep(.5)
act(T); wipe(T); key('ctrl+v'); check('copy, then paste in Word', dump(T)[0], as_text(meaning('moon')[1]))
i = lookwin(); xd('windowactivate', '--sync', i); time.sleep(.5); key('Escape'); time.sleep(.5)
check('Esc hides the lookup window', lookwin(), None)
check('the program is still running', running(), 1)
quit_(); check('and quits as before', running(), 0)
total()
