"""Screenshots of the window and the panel in each language (and at another scaling), to look at.
   python3 test/shots.py <out folder> [dpi]"""
import sys
from common import *
out = sys.argv[1]; dpi = sys.argv[2] if len(sys.argv) > 2 else None; s = int(dpi) / 96 if dpi else 1
HAND = [json.loads(l) for l in open(os.environ['TP_HAND'], encoding='utf8')] if os.environ.get('TP_HAND') else []
subprocess.run(['pkill', '-f', APPS + '/']); time.sleep(.5)
if dpi: w('reg', 'add', r'HKCU\Control Panel\Desktop', '/v', 'LogPixels', '/t', 'REG_DWORD', '/d', dpi, '/f')
for lang, name in ((0, 'zhs'), (1, 'zht'), (2, 'en')):
    quit_(); w('reg', 'delete', r'HKCU\Software\TangutIME', '/f'); w('reg', 'add', r'HKCU\Software\TangutIME', '/v', 'Lang', '/t', 'REG_DWORD', '/d', str(lang), '/f')
    start('winword.exe', 'WORDT'); launch(); time.sleep(.5); tag = name + ('-' + dpi if dpi else ''); shot(f'{out}/{tag}-win.png')
    act('WORDT'); key('ctrl+alt+g'); time.sleep(1.6)
    for mode, what, keys in ((0, 'idle', ''), (0, 'strokes', 'dpgppn'), (0, 'corner', '2184'), (1, 'cj', 'sb')):
        ctl('mode', mode); act('WORDT'); typ(keys) if keys else 0; x, y, pw, ph = panel(); shot(f'{out}/{tag}-{what}.png', crop=f'{pw}x{ph}+{x}+{y}'); key('Escape')
    ctl('mode', 2); act('WORDT'); x, y, pw, ph = panel()
    if HAND:
        for st in HAND[0]['strokes']: drag(*[(int(x + (12 + 236 * a[0]) * s), int(y + (66 + 236 * a[1]) * s)) for a in st[::3] + st[-1:]])
    shot(f'{out}/{tag}-draw.png', crop=f'{pw}x{ph}+{x}+{y}'); key('Escape')
    ctl('mode', 0); subprocess.run(['pkill', '-f', APPS + '/']); time.sleep(.5)
if dpi: w('reg', 'delete', r'HKCU\Control Panel\Desktop', '/v', 'LogPixels', '/f')
quit_()
