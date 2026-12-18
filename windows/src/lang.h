/* All wording, in the three interface languages. Save this file as UTF-8.
   The English column must stay free of Chinese. */
#ifndef TG_LANG_H
#define TG_LANG_H

enum { ZHS, ZHT, ENG, NLANG };          /* also the value stored in HKCU\Software\TangutIME\Lang */

enum {
    T_TITLE, T_APP, T_HK_LABEL, T_CHANGE, T_CANCEL, T_PRESS, T_PARA, T_HELP, T_NEED2, T_TAKEN, T_LOST, T_CHANGED,
    T_ONNOW, T_NONE, T_SEP, T_MODE_LABEL, T_KEYS_LABEL,
    T_MODE0, T_MODE1, T_MODE2,
    T_KEYS0, T_KEYS1, T_KEYS0S, T_KEYS1S,
    T_HELP0, T_HELP1, T_HELP2,
    T_HINT0, T_HINT1, T_HINT2, T_DRAWHELP, T_IMEON,
    T_UNDO, T_CLEAR, T_NOSIGN, T_NEAR, T_NUM, T_CORNER, T_STROKES,
    T_FONT_NO, T_FONT_OK, T_FONT_BTN, T_FONT_DONE, T_FONT_TOAST, T_FONT_FAIL, T_AUTORUN,
    T_TOAST_ON, T_TOAST_OFF, T_TIP_ON, T_TIP_OFF, T_FIRST, T_MENU_TOGGLE, T_MENU_OPEN, T_MENU_EXIT, T_STILL, T_BROKEN, T_COUNT
};

static const wchar_t *const LANG_TAB[NLANG] = { L"简体", L"繁體", L"English" };

static const wchar_t *const TR[T_COUNT][NLANG] = {
[T_TITLE]    = { L"西夏文输入法", L"西夏文輸入法", L"Tangut Input" },
[T_APP]      = { L"西夏文", L"西夏文", L"Tangut" },
[T_HK_LABEL] = { L"开关快捷键", L"開關快速鍵", L"On/off shortcut" },
[T_CHANGE]   = { L"更改", L"變更", L"Change" },
[T_CANCEL]   = { L"取消", L"取消", L"Cancel" },
[T_PRESS]    = { L"按新的组合键…", L"按新的組合鍵…", L"Press new keys…" },
[T_PARA]     = {
    L"所有程序一开始都是关的。先点到要打字的程序里，按一下快捷键就开：屏幕上出现候选小窗，打的字变成西夏文；再按一下就关。每个程序分开记；浏览器在电脑重启后会变回关的，免得打密码时被接管。开着中文输入法时，先把它切到英文。",
    L"所有程式一開始都是關的。先點到要打字的程式裡，按一下快速鍵就開：螢幕上出現候選小視窗，打的字變成西夏文；再按一下就關。每個程式分開記；瀏覽器在電腦重新開機後會變回關的，以免打密碼時被接管。開著中文輸入法時，先把它切到英文。",
    L"Every program starts switched off. Click into the program you want to type in and press the shortcut: a small candidate panel appears and what you type turns into Tangut. Press it again to switch off. Each program keeps its own setting, but browsers go back to off after a restart so that passwords are left alone. If you use a Chinese input method, switch it to English first." },
[T_HELP]     = {
    L"按下想用的组合键。字母和数字要跟 Ctrl、Alt、Shift 里的两个一起按，F1 到 F11 可以单独用。默认是 Ctrl+Alt+G。按 Esc 取消。",
    L"按下想用的組合鍵。字母和數字要跟 Ctrl、Alt、Shift 其中兩個一起按，F1 到 F11 可以單獨用。預設是 Ctrl+Alt+G。按 Esc 取消。",
    L"Press the keys you want. Letters and digits need two of Ctrl, Alt and Shift; F1 to F11 also work alone. The default is Ctrl+Alt+G. Press Esc to cancel." },
[T_NEED2]    = {
    L"这样会抢走别的程序的快捷键。字母和数字要跟 Ctrl、Alt、Shift 里的两个一起按，F1 到 F11 可以单独用。按 Esc 取消。",
    L"這樣會搶走別的程式的快速鍵。字母和數字要跟 Ctrl、Alt、Shift 其中兩個一起按，F1 到 F11 可以單獨用。按 Esc 取消。",
    L"That would block a shortcut other programs use. Letters and digits need two of Ctrl, Alt and Shift; F1 to F11 also work alone. Press Esc to cancel." },
[T_TAKEN]    = {
    L"%s 已经被别的程序占用了。换一个组合键，或者按 Esc 取消。",
    L"%s 已經被別的程式占用了。換一組按鍵，或按 Esc 取消。",
    L"%s is already used by another program. Press different keys, or Esc to cancel." },
[T_LOST]     = {
    L"快捷键 %s 被别的程序占用了，现在不起作用。点“更改”换一个就好。",
    L"快速鍵 %s 被別的程式占用了，目前沒有作用。按「變更」換一個就好。",
    L"Another program is using %s, so the shortcut does not work right now. Click Change to pick another one." },
[T_CHANGED]  = { L"快捷键改好了：%s", L"快速鍵改好了：%s", L"Shortcut is now %s" },
[T_ONNOW]    = { L"现在开着：", L"目前開著：", L"On now: " },
[T_NONE]     = { L"还没有", L"還沒有", L"none yet" },
[T_SEP]      = { L"、", L"、", L", " },
[T_MODE_LABEL] = { L"输入方式", L"輸入方式", L"Input" },
[T_KEYS_LABEL] = { L"笔画键位", L"筆畫鍵位", L"Stroke keys" },
[T_MODE0]    = { L"综合", L"綜合", L"Strokes and codes" },
[T_MODE1]    = { L"仓颉", L"倉頡", L"Cangjie" },
[T_MODE2]    = { L"手写", L"手寫", L"Draw" },
[T_KEYS0]    = { L"拼音助记 h s p d n t", L"拼音助記 h s p d n t", L"Mnemonic h s p d n t" },
[T_KEYS1]    = { L"N4522 原字母 a–r", L"N4522 原字母 a–r", L"N4522 letters a–r" },
[T_KEYS0S]   = { L"助记", L"助記", L"hspdnt" },
[T_KEYS1S]   = { L"N4522", L"N4522", L"N4522" },
[T_HELP0]    = {
    L"打字母是笔画：按笔顺打，前几笔就出候选，键位写在小窗里；x 是任意一笔，z 是任意折笔。打数字是四角号码（拿不准的角打 ?）或四位的《夏汉字典》编号。先打 u 是 Unicode 码位，例如 u17f07。空格选亮着的字，← → 移动，↑ ↓ 翻页，Esc 取消。打笔画时按数字 1–9 选字，打四角和编号时按 a–i 选字。",
    L"打字母是筆畫：按筆順打，前幾筆就出候選，鍵位寫在小視窗裡；x 是任意一筆，z 是任意折筆。打數字是四角號碼（拿不準的角打 ?）或四位的《夏漢字典》編號。先打 u 是 Unicode 碼位，例如 u17f07。空白鍵選亮著的字，← → 移動，↑ ↓ 翻頁，Esc 取消。打筆畫時按數字 1–9 選字，打四角和編號時按 a–i 選字。",
    L"Letters are strokes, typed in stroke order: a few are enough for candidates, and the panel shows which key is which; x is any stroke, z any bent one. Digits are a four-corner code (? for a corner you are unsure of) or a four-digit Li Fanwen number. A code point starts with u, as in u17f07. Space takes the highlighted character, ← → move, ↑ ↓ turn the page, Esc cancels. Pick with 1–9 after strokes, with a–i after digits." },
[T_HELP1]    = {
    L"河崎启刚的西夏文仓颉码，例如 sbz 是“十”。要先背字根，重码最少。按数字 1–9 选字，空格选亮着的字，? 代任意一码，Esc 取消。",
    L"河崎啟剛的西夏文倉頡碼，例如 sbz 是「十」。要先背字根，重碼最少。按數字 1–9 選字，空白鍵選亮著的字，? 代任意一碼，Esc 取消。",
    L"Tangut Cangjie by Kawasaki Keigo: sbz is the character for ten. The roots have to be learnt, but few characters share a code. Pick with 1–9, Space takes the highlighted character, ? stands for any letter, Esc cancels." },
[T_HELP2]    = {
    L"在小窗的格子里用鼠标或笔写，写几笔就出候选。点候选字，或按数字 1–9 选字，空格选亮着的字；退格撤销一笔，Esc 清空。写工整一些，草书不认。格子空着的时候，键盘照常打字。",
    L"在小視窗的格子裡用滑鼠或筆寫，寫幾筆就出候選。點候選字，或按數字 1–9 選字，空白鍵選亮著的字；Backspace 復原一筆，Esc 清除。寫工整一些，草書不認。格子空著的時候，鍵盤照常打字。",
    L"Write in the panel's square with the mouse or a pen; a few strokes bring up candidates. Click one, or pick with 1–9; Space takes the highlighted character, Backspace undoes a stroke, Esc clears the square. Write neatly: cursive is not recognised. While the square is empty the keyboard types as usual." },
[T_HINT0]    = { L"打笔画、四角号码、夏汉编号，或 u 加码位；下面的常用字可以直接点", L"打筆畫、四角號碼、夏漢編號，或 u 加碼位；下面的常用字可以直接點", L"Type strokes, four corners, a Li number or u + code point; or click a common character" },
[T_HINT1]    = { L"打仓颉码，例如 sbz；下面的常用字可以直接点", L"打倉頡碼，例如 sbz；下面的常用字可以直接點", L"Type a Cangjie code, such as sbz; or click a common character" },
[T_HINT2]    = { L"在格子里写字", L"在格子裡寫字", L"Write in the square" },
[T_DRAWHELP] = { L"写几笔，候选字就出现在这里", L"寫幾筆，候選字就出現在這裡", L"Candidates appear here after a few strokes" },
[T_IMEON]    = { L"中文输入法开着，先把它切到英文（一般按 Shift）", L"中文輸入法開著，先把它切到英文（一般按 Shift）", L"A Chinese input method is on: switch it to English first (usually Shift)" },
[T_UNDO]     = { L"撤一笔", L"復原", L"Undo" },
[T_CLEAR]    = { L"重写", L"重寫", L"Clear" },
[T_NOSIGN]   = { L"没有对得上的字", L"沒有對得上的字", L"No character matches" },
[T_NEAR]     = { L"近似", L"近似", L"near" },
[T_NUM]      = { L"夏汉 ", L"夏漢 ", L"Li " },
[T_CORNER]   = { L"四角 ", L"四角 ", L"Corners " },
[T_STROKES]  = { L"笔画 ", L"筆畫 ", L"Strokes " },
[T_FONT_NO]  = {
    L"Windows 不带西夏文字体，还没装的话，打出来的字在 Word 里只是方框。点右下角的按钮，就把 Noto Serif Tangut 装给你自己的账户用。装好后如果 Word 里还是方框，选中那些字，把字体改成 Noto Serif Tangut。",
    L"Windows 不帶西夏文字型，還沒裝的話，打出來的字在 Word 裡只是方框。按右下角的按鈕，就把 Noto Serif Tangut 裝給你自己的帳戶用。裝好後如果 Word 裡還是方框，選取那些字，把字型改成 Noto Serif Tangut。",
    L"Windows has no Tangut font of its own; without one, Word shows empty boxes. The button below installs Noto Serif Tangut for your own account. If Word still shows boxes afterwards, select the text and choose Noto Serif Tangut as its font." },
[T_FONT_OK]  = {
    L"西夏文字体 Noto Serif Tangut 已经装好。如果 Word 里还是方框，选中那些字，把字体改成 Noto Serif Tangut；刚装好时要先把 Word 关掉重开。",
    L"西夏文字型 Noto Serif Tangut 已經裝好。如果 Word 裡還是方框，選取那些字，把字型改成 Noto Serif Tangut；剛裝好時要先把 Word 關掉重開。",
    L"The Tangut font Noto Serif Tangut is installed. If Word shows boxes, select the text and choose Noto Serif Tangut as its font; right after installing, close Word and open it again." },
[T_FONT_BTN] = { L"安装西夏文字体", L"安裝西夏文字型", L"Install the Tangut font" },
[T_FONT_DONE]= { L"字体已装好", L"字型已裝好", L"Font installed" },
[T_FONT_TOAST] = { L"西夏文字体装好了", L"西夏文字型裝好了", L"The Tangut font is installed" },
[T_FONT_FAIL]  = { L"没能自动装好。在打开的文件夹里双击字体文件，再点“安装”", L"沒能自動裝好。在開啟的資料夾裡按兩下字型檔，再按「安裝」", L"That did not work. In the folder that opens, double-click the font and click Install" },
[T_AUTORUN]  = { L"开机自动启动", L"開機時自動啟動", L"Start with Windows" },
[T_TOAST_ON] = { L"%s　西夏文：开", L"%s　西夏文：開", L"%s: Tangut on" },
[T_TOAST_OFF]= { L"%s　西夏文：关", L"%s　西夏文：關", L"%s: Tangut off" },
[T_TIP_ON]   = { L"西夏文输入法　%s：开", L"西夏文輸入法　%s：開", L"Tangut Input – %s: on" },
[T_TIP_OFF]  = { L"西夏文输入法　%s：关", L"西夏文輸入法　%s：關", L"Tangut Input – %s: off" },
[T_FIRST]    = { L"先点到要打字的程序里，再按快捷键", L"先點到要打字的程式裡，再按快速鍵", L"Click into the program you want to type in first" },
[T_MENU_TOGGLE] = { L"在“%s”里打西夏文", L"在「%s」裡打西夏文", L"Tangut in %s" },
[T_MENU_OPEN]= { L"打开窗口", L"開啟視窗", L"Open window" },
[T_MENU_EXIT]= { L"退出", L"結束", L"Quit" },
[T_STILL]    = {
    L"我还在后台工作。点右下角的图标可以再打开，右键可以退出。",
    L"我還在背景執行。點右下角的圖示可以再開啟，按右鍵可以結束。",
    L"Tangut Input is still running. Click its icon near the clock to open it again, or right-click it to quit." },
[T_BROKEN]   = { L"程序文件不完整，请重新安装。", L"程式檔案不完整，請重新安裝。", L"The program file is incomplete. Please install it again." },
};

/* Programs whose everyday name differs from their file name. Anything else: file name, capitalised. */
static const wchar_t *const NICE[][1 + NLANG] = {
    { L"winword.exe",  L"Word", L"Word", L"Word" },
    { L"powerpnt.exe", L"PowerPoint", L"PowerPoint", L"PowerPoint" },
    { L"onenote.exe",  L"OneNote", L"OneNote", L"OneNote" },
    { L"olk.exe",      L"Outlook", L"Outlook", L"Outlook" },
    { L"wordpad.exe",  L"写字板", L"WordPad", L"WordPad" },
    { L"notepad.exe",  L"记事本", L"記事本", L"Notepad" },
    { L"explorer.exe", L"文件资源管理器", L"檔案總管", L"File Explorer" },
    { L"applicationframehost.exe", L"应用商店程序", L"市集應用程式", L"Store app" },
    { L"soffice.bin",  L"LibreOffice", L"LibreOffice", L"LibreOffice" },
    { L"wps.exe",      L"WPS", L"WPS", L"WPS" },
    { L"msedge.exe",   L"Edge", L"Edge", L"Edge" },
    { L"weixin.exe",   L"微信", L"微信", L"WeChat" },
    { L"wechat.exe",   L"微信", L"微信", L"WeChat" },
    { L"qq.exe",       L"QQ", L"QQ", L"QQ" },
    { 0, 0, 0, 0 } };

#endif
