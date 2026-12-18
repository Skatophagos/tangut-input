"""Installing over a running copy, and removing."""
from common import *
INSTALLER = os.path.abspath(ROOT + '/dist/TangutIME-Setup-1.0.exe'); DIR = r'C:\users\root\AppData\Local\Programs\TangutIME'
quit_(); w('reg', 'delete', r'HKCU\Software\TangutIME', '/f'); subprocess.run(['pkill', '-f', APPS + '/']); time.sleep(1)
w(INSTALLER, '/S'); time.sleep(4); launch('/tray'); check('running after the first install', running(), 1)
start('winword.exe', 'WORDT'); act('WORDT'); key('ctrl+alt+g'); king = '𗀀'; check('types', typed('WORDT', 'hehsem '), king)
w(INSTALLER, '/S'); time.sleep(5); check('the installer closes the running copy', running(), 0)
launch('/tray'); check('after installing again Word is still on', typed('WORDT', 'hehsem '), king)
unreg = w('reg', 'query', r'HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\TangutIME')
check('listed under installed programs', 'DisplayName' in unreg and 'UninstallString' in unreg, True)
w(DIR + r'\Uninstall.exe', '/S'); time.sleep(5)
check('removing closes it', running(), 0)
check('and leaves no files', 'TangutIME.exe' in w('cmd', '/c', 'dir', DIR) or 'fonts' in w('cmd', '/c', 'dir', DIR), False)
check('the font stays in Windows', 'NotoSerifTangut-Regular.ttf' in w('cmd', '/c', 'dir', r'C:\\users\\root\\AppData\\Local\\Microsoft\\Windows\\Fonts'), True)
check('nor settings', 'TangutIME' in w('reg', 'query', r'HKCU\Software\TangutIME') or 'TangutIME' in w('reg', 'query', r'HKCU\Software\Microsoft\Windows\CurrentVersion\Run'), False)
check('typing is plain again', typed('WORDT', 'hehsem '), 'hehsem ')
subprocess.run(['pkill', '-f', APPS + '/']); total()
