# Tangut Input for Windows · 西夏文输入法 Windows 版

*This folder is the Windows program only. The web page and the Rime schema are the rest of this repository: see the
[main README](../README.md). 中文说明在[下面](#中文说明)。*

Type Tangut in any Windows program, in Word as well as in Notepad or a browser. A small panel shows the candidates; the
character you choose is typed, as standard Unicode, into the program in front. The interface is in English, Simplified
Chinese and Traditional Chinese.

![The panel while drawing a character](panel-en.png)

**Download:** [TangutIME-Setup-1.1.exe](https://github.com/Skatophagos/tangut-input/raw/main/windows/download/TangutIME-Setup-1.1.exe) (5 MB, for 64-bit Windows 10 and 11)

The installer is not code-signed, so Windows may show a warning. Choose *More info*, then *Run anyway*. It installs for
your own account only and needs no administrator password.

## Use

The program starts switched off everywhere. Click into the program you want to type in and press **Ctrl+Alt+G**: the panel
appears and your typing turns into Tangut. Press it again to switch off. The shortcut can be changed in the program's window.

| Type | Get | |
|---|---|---|
| `pppn` `1` | 𗢨 | strokes, in stroke order; the panel shows which key is which. `x` is any stroke, `z` any bent one |
| `218420` `a` | 𗼇 | four-corner code; `?` for a corner you are unsure of |
| `2344` Space | 𗼇 | Li Fanwen number, four digits |
| `u17f07` Space | 𗼇 | code point |
| `sbz` Space | 𗰗 | Cangjie (Kawasaki Keigo's scheme), after choosing *Cangjie* in the panel |
| | | handwriting, after choosing *Draw*: write in the square with the mouse or a pen |

- Space or Enter takes the highlighted character; `1`–`9` pick after strokes, Cangjie and handwriting, `a`–`i` after digits.
  ← → move, ↑ ↓ or `-` `=` turn the page, Backspace corrects, Esc cancels.
- The stroke row and the candidates can be clicked. When nothing has been typed, the panel offers the commonest characters.
- The stroke keys are either mnemonic (`h s p d n t` for 横竖撇点捺提) or the letters of WG2 N4522.
- Each program keeps its own on/off setting. Browsers go back to off when the program restarts, so that passwords are left
  alone. Password boxes of ordinary Windows programs are always skipped.
- While a Chinese input method is in Chinese mode the keys are left to it, and the panel says so. Switch it to English first.
- Nothing you type or draw is stored or sent anywhere.

**Looking a character up.** *Look up by meaning or component* (a button in the program's window, and an item in the tray
icon's menu) opens a window of its own. In it you can

- type a meaning in English or Chinese, simplified or traditional, with any input method: `moon`, `poison`, `月`, `皇帝`.
  Characters and words are found; a phrase that is not there is put together word by word, in the order typed;
- click the components the character contains, one or several, and give its number of strokes (`12`, or `10-13`). The
  list of components can be narrowed by typing their first strokes in *Filter*;
- read, for the character highlighted, its glosses, five reconstructed readings, its place in the *Homophones* and the
  *Sea of Characters*, its homophones, structure and radicals, where it stands in the dictionaries, and words that use it.

Up and Down choose; Enter or a double click types the character or word into the program you used last; *Copy* copies it.

![The lookup window, searching by meaning](look-en.png)

**The font.** Windows has no Tangut font, so without one other programs show empty boxes. The installer therefore offers to
install Noto Serif Tangut for your account (the button in the program's window does the same). If Word still shows boxes,
select the text and choose Noto Serif Tangut. Removing the program leaves the font in place, because your documents may be
using it; to remove it too, use *Settings → Personalisation → Fonts*. The newest 32 characters, from U+187F8, are not in the
font: the panel shows their code points, and they can be typed.

## How it relates to the web version

The character table, the stroke tables and the handwriting network are the web version's own files (`../src`), built into the
program. `src/engine.c` is a port of `../src/core.js`. `test/engine_check.py` asks both the same questions: in the last run,
51,313 typed queries gave the same characters in the same order, 211 drawings the same first nine candidates, 11,688
meanings the same characters and words, and 1,563 searches by component and stroke count the same characters.

Not in this version: choosing your own keys and code length (the web page can build a Rime schema for that), and narrowing
handwriting with a typed code.

## Status

Version 1.1 has been tested in Wine on Linux: installing, typing in every way into other programs (including 120 characters,
about 1,500 keys, at 3 ms per key), the shortcut, the password and input-method rules, the three languages and 150 % scaling,
and the lookup window (searching by meaning in English and Chinese and by component, typing the result into another program,
copying it).
It has not yet been run on a real Windows machine or with Microsoft Word. Reports are welcome as issues.

## Building

On Ubuntu: `sudo apt install mingw-w64 nsis nodejs python3-pil python3-fonttools fonts-dejavu-core`, then `./build.sh`. The installer
appears in `dist/`.

| File | |
|---|---|
| `src/engine.c` | lookup and handwriting recognition, ported from `../src/core.js` |
| `src/strokes.h` | generated from `../src/core.js` by `tools/mkstrokes.mjs` |
| `src/main.c` | keyboard, panel, tray icon, window |
| `src/look.c` | the lookup window (included by `main.c`) |
| `src/lang.h` | all wording, in the three languages |
| `src/gloss-en.tsv` | English glosses, made from tangutdata by `tools/mkgloss.py` |
| `tools/mklook.mjs` | works out the lookup window's tables with the web version's own code |
| `tools/mkres.py` | packs the web version's table, the lookup tables and the network into the program |
| `installer/setup.nsi` | the installer |
| `download/` | the finished installer |
| `test/` | the comparison with the web version, and scripts that drive the program in Wine |

Built on [ToneKey](https://github.com/Skatophagos/chinese-tonekey) and
[Ṭupšarru](https://github.com/Skatophagos/cuneiform-input), which are modelled on Stefan Hagel’s
[MultiKey](https://www.oeaw.ac.at/kal/multikey/). Code: MIT. Data and font: see [THIRD-PARTY.md](../THIRD-PARTY.md).
Built with the help of Claude (Anthropic).

---

## 中文说明

![打 dpgppn 时的候选小窗](panel-zh.png)

装好以后，在 Word、记事本、浏览器等任何程序里都能直接打西夏文。

1. 下载 [TangutIME-Setup-1.1.exe](https://github.com/Skatophagos/tangut-input/raw/main/windows/download/TangutIME-Setup-1.1.exe)。安装包没有数字签名，Windows 可能会弹警告，点“更多信息”再点“仍要运行”。
2. 点到要打字的程序里，按 **Ctrl+Alt+G** 打开，再按一次关闭。每个程序分开记；浏览器在程序重启后会变回关的，免得打密码时被接管。
3. 中文输入法要先切到英文，不然按键会先被它拿走，小窗上也会提醒。

- **综合**：打字母是笔画（小窗里写着哪个键是哪一笔，`x` 任意一笔，`z` 任意折笔），打数字是四角号码或四位的夏汉编号，先打 `u` 是 Unicode 码位。
- **仓颉**：河崎启刚的西夏文仓颉码。
- **手写**：在格子里用鼠标或笔写，写几笔就出候选。
- **查字窗口**：主窗口里的“按意思、部件查字…”按钮，或托盘图标的右键菜单，会打开一个单独的窗口。在里面可以用汉语（简繁都行，中文输入法照常用）或英语的意思找字和词语；也可以点字里含有的部件、填总笔画数来找字，部件太多时在“筛部件”里打它的头几笔。右边列出选中那个字的释义、各家拟音、音韵地位、同音字、字形、在各家字典里的位置和词语。↑ ↓ 选字，回车或双击就打进刚才用的程序，也可以复制。

![查字窗口：按意思找“毒”](look-zh.png)

- 空格或回车选亮着的字；打笔画、仓颉和手写时按 `1`–`9` 选字，打数字时按 `a`–`i` 选字；← → 移动，↑ ↓ 或 `-` `=` 翻页，退格修改，Esc 取消。
- **字体**：Windows 不带西夏文字体，安装时默认会装上 Noto Serif Tangut。如果 Word 里还是方框，选中那些字，把字体改成 Noto Serif Tangut。卸载程序时字体会留下，因为你的文档可能还在用。

目前只在 Linux 的 Wine 里测过，还没有在真正的 Windows 和 Word 上试过。
