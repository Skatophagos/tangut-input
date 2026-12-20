"""Installs the program in Wine and types into stand-in programs: everything off at first, then strokes, digits,
code points, Cangjie and handwriting, the keys that must not confuse it, speed, what is remembered. See common.py."""
import random, sys
from common import *
INSTALLER = os.path.abspath(ROOT + '/dist/TangutIME-Setup-1.1.exe'); DIR = r'C:\users\root\AppData\Local\Programs\TangutIME'
quit_(); w('reg', 'delete', r'HKCU\Software\TangutIME', '/f'); subprocess.run(['pkill', '-f', APPS + '/']); time.sleep(1)
w(INSTALLER, '/S'); time.sleep(5)
check('installed', 'TangutIME.exe' in w('cmd', '/c', 'dir', DIR), True)
check('font next to it', 'NotoSerifTangut-Regular.ttf' in w('cmd', '/c', 'dir', DIR + r'\fonts'), True)
check('font put into Windows for this user', 'NotoSerifTangut-Regular.ttf' in w('reg', 'query', r'HKCU\Software\Microsoft\Windows NT\CurrentVersion\Fonts') and 'NotoSerifTangut-Regular.ttf' in w('cmd', '/c', 'dir', r'C:\users\root\AppData\Local\Microsoft\Windows\Fonts'), True)
launch('/tray')
for exe in ('winword', 'notepad', 'chrome'):
    n = exe + '.exe'; t = 'OFF' + exe[:4].upper(); start(n, t); check('off at first: ' + n, typed(t, 'hehsem 12 '), 'hehsem 12 ')
    if exe != 'winword': subprocess.run(['pkill', '-f', f'{APPS}/{n}']); time.sleep(.4)
W = 'OFFWINW'; act(W); check('no panel while off', panel(), None)
key('ctrl+alt+g'); check('panel appears when switched on', panel() is not None, True)
def go(s, *k): clear(W); typ(s); [key(x) for x in k]; return dump(W)[0]

# --- strokes, digits, code points in one
ctl('mode', 0); ctl('keys', 0)
check('hehsem + space', go('hehsem '), '𗀀'); check('pppn, 1 picks', go('pppn1'), '𗢨')
check('dpgppn, 4 picks the fourth', go('dpgppn4'), eng('dpgppn')[3])
check('x for any stroke', go('pxpn '), eng('pxpn')[0]); check('? means the same', go('p?pn '), eng('pxpn')[0]); check('z for any bent stroke', go('hzhszm '), eng('hzhszm')[0])
check('a wrong stroke still finds it', go('hehsvm '), eng('hehsvm')[0])
check('letters that are no stroke are ignored inside a code', go('hehqsbem '), '𗀀')
check('four-corner, a picks', go('218420a'), '𗼇'); check('four-corner, c picks the third', go('2184c'), eng('2184')[2]); check('four-corner with ?', go('21?420 '), eng('21?420')[0])
check('Li Fanwen number', go('2344 '), '𗼇'); check('0008', go('0008 '), next(chr(int(t[0], 16)) for t in TABLE if '0008' in t[1].split(',')))
check('a seventh digit is ignored', go('2184209 '), '𗼇')
check('code point', go('u17f07 '), '𗼇'); check('code point, letters in it', go('u1875e '), '𘝞'); check('Shift+2 after a code point', go('u17f0', 'shift+2'), eng('u17f0')[1])
check('Enter instead of space', go('pppn', 'Return'), '𗢨'); check('Shift+3 takes the third', go('dpgppn', 'shift+3'), eng('dpgppn')[2])
check('right arrow twice, then space', go('dpgppn', 'Right', 'Right', 'space'), eng('dpgppn')[2]); check('next page, then space', go('dpgppn', 'Next', 'space'), eng('dpgppn')[9]); check('= and - turn the page', go('dpgppn', 'equal', 'equal', 'minus', 'space'), eng('dpgppn')[9])
check('Backspace edits the code', go('pppnh', 'BackSpace', '1'), '𗢨'); check('Esc cancels, the next space is a space', go('pppn', 'Escape', 'space'), ' ')
check('space, Enter and full stop are plain between characters', go('pppn1 .2344 '), '𗢨 .𗼇')
check('a letter that starts no code is typed', go('a pppn1'), 'a 𗢨'); check('a capital at the start of a word too', go('', 'shift+h', 'space'), 'H ')
check('a Ctrl combination ends the code', go('hehs', 'ctrl+Home', 'p', 'p', 'p', 'n', '1'), '𗢨')
i = wid(W); clear(W); typ('hehs'); xd('mousemove', '--window', i, 300, 200, 'click', 1); time.sleep(.3); typ('pppn1'); check('so does a click in the document', dump(W)[0], '𗢨')
clear(W); w(WT + '/tedit.exe', 'msg', W, '1', '1'); typ('hehsem 2344 '); check('password box left alone', dump(W)[1], 'hehsem 2344 '); w(WT + '/tedit.exe', 'msg', W, '1', '0')
ctl('keys', 1); check('N4522 letters', go('aeabem '), '𗀀'); check('and the other set no longer works', go('cccq1'), '𗢨'); ctl('keys', 0)
xs = [t for t in TABLE if t[4]]; random.seed(5); s = random.sample(xs, 40); MN = dict(zip('ABCDEFGHIJKLMNOPQR', 'hspdefgyijklmwovnt')); codes = [''.join(MN[c] for c in t[4].split(',')[0]) for t in s]
clear(W); typ(''.join(c + ' ' for c in codes)); check('40 characters by all their strokes', dump(W)[0], ''.join(eng(c)[0] for c in codes))

# --- mouse: the stroke row and the common characters
clear(W); x, y, pw, ph = panel(); cell = (pw - 24) / 20
for n in (2, 2, 2, 4): click(int(x + 12 + cell * n + cell / 2), y + 86)
key('1'); check('clicking p p p n in the stroke row', dump(W)[0], '𗢨')
top = sorted(TABLE, key=lambda t: (-int(t[5] or 0), int(t[0], 16)))[:9]; cw = (pw - 24 - 50) // 9
clear(W); click(x + 12 + cw * 2 + 20, y + 150); check('clicking the third common character', dump(W)[0], chr(int(top[2][0], 16)))

# --- Cangjie
ctl('mode', 1); check('sbz is ten', go('sbz '), '𗰗'); check('digits pick', go('sb3'), eng('sb', 1)[2]); check('digits alone are plain', go('12 '), '12 ')

# --- handwriting
ctl('mode', 2); act(W); clear(W); x, y, pw, ph = panel()
def write(strokes): [drag(*[(int(x + 12 + 236 * a[0]), int(y + 66 + 236 * a[1])) for a in st[::2] + st[-1:]]) for st in strokes]
if os.environ.get('TP_HAND'):
    H = [json.loads(l) for l in open(os.environ['TP_HAND'], encoding='utf8')]; H = [h for h in H if h.get('label') in ('good', 'answer')][:12]; ok1 = ok9 = 0
    for h in H:
        clear(W); write(h['strokes']); key('space'); g = dump(W)[0]; ok1 += g == h['char']
    print(f'   handwriting: first candidate right in {ok1} of {len(H)} drawings'); check('most drawings come out right', ok1 >= len(H) * .6, True)
    clear(W); write(H[0]['strokes']); shot(WT + '/draw.png'); key('2'); a = dump(W)[0]; check('2 picks another one', len(a) == 1 and a != H[0]['char'], True)
clear(W); write([[[.1, .5], [.9, .5]]]); key('BackSpace'); typ('k'); check('Backspace takes back the only stroke; keys are plain again', dump(W)[0], 'k')
i = wid(W); clear(W); write([[[.1, .5], [.9, .5]]]); xd('mousemove', '--window', i, 300, 200, 'click', 1); time.sleep(.3); key('space'); check('strokes survive a click in the document', len(dump(W)[0]) == 1 and dump(W)[0] != ' ', True)

# --- off again
ctl('mode', 0); act(W); key('ctrl+alt+g'); check('panel goes when switched off', panel(), None); check('and typing is plain again', typed(W, 'hehsem '), 'hehsem '); key('ctrl+alt+g')

# --- speed
random.seed(7)
for delay in (30, 10, 3):
    q = [random.choice(codes) for _ in range(120)]; clear(W); typ(''.join(c + ' ' for c in q), delay); t1 = time.time(); exp = ''.join(eng(c)[0] for c in q)
    while time.time() - t1 < 60 and len(dump(W)[0]) < 120: time.sleep(.5)
    check(f'120 characters in a row, {delay} ms per key ({sum(map(len, q)) + 120} keys, all there {time.time() - t1:.0f} s after the last)', dump(W)[0], exp)

# --- browsers forget, the others remember; the settings are kept
start('chrome.exe', 'CHROMET'); act('CHROMET'); key('ctrl+alt+g'); check('a browser can be switched on', typed('CHROMET', 'hehsem '), '𗀀')
ctl('mode', 1); ctl('keys', 1)
quit_(); launch('/tray'); time.sleep(1)
check('after a restart the browser is off again', typed('CHROMET', 'hehsem '), 'hehsem '); check('Word is still on, in the way of typing chosen before', typed(W, 'sbz '), '𗰗')
check('settings kept', (reg('Mode'), reg('StrokeKeys')), (1, 1))
ctl('mode', 0); ctl('keys', 0)
subprocess.run(['pkill', '-f', APPS + '/']); total()
