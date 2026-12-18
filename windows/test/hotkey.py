"""Choosing a shortcut: refused, allowed, remembered. English interface, window at its default place."""
from common import *
quit_(); w('reg', 'delete', r'HKCU\Software\TangutIME', '/f'); w('reg', 'add', r'HKCU\Software\TangutIME', '/v', 'Lang', '/t', 'REG_DWORD', '/d', '2', '/f')
subprocess.run(['pkill', '-f', APPS + '/']); time.sleep(1)
start('winword.exe', 'WORDT'); launch(); king = '𗀀'
def main(): return next(i for i in xd('search', '--onlyvisible', '--name', '^Tangut Input$').split())
def change():
    i = main(); xd('windowactivate', '--sync', i); time.sleep(.4)
    g = dict(l.split('=') for l in xd('getwindowgeometry', '--shell', i).split()); click(int(g['X']) + 316, int(g['Y']) + 63); return i
check('off at first', typed('WORDT', 'hehsem '), 'hehsem ')
key('ctrl+alt+g'); check('the default shortcut switches on', typed('WORDT', 'hehsem '), king); key('ctrl+alt+g'); check('and off', typed('WORDT', 'hehsem '), 'hehsem ')
i = change(); shot(WT + '/h1.png', i)
key('ctrl+c'); check('Ctrl+C is refused', reg('Hotkey'), None)
key('k'); check('a single letter is refused', reg('Hotkey'), None)
key('ctrl+alt+k'); check('Ctrl+Alt+K is taken', reg('Hotkey'), (3 << 16) | ord('K')); shot(WT + '/h2.png', i)
act('WORDT'); key('ctrl+alt+g'); check('the old shortcut no longer works', typed('WORDT', 'hehsem '), 'hehsem ')
key('ctrl+alt+k'); check('the new one does', typed('WORDT', 'hehsem '), king)
quit_(); launch('/tray'); check('and is remembered after a restart', (typed('WORDT', 'hehsem '), reg('Hotkey')), (king, (3 << 16) | ord('K')))
quit_(); check('quits cleanly', running(), 0)
w('reg', 'delete', r'HKCU\Software\TangutIME', '/v', 'Hotkey', '/f'); subprocess.run(['pkill', '-f', APPS + '/']); total()
