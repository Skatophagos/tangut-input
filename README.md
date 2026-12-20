# 西夏文输入法 · Tangut IME

![西夏文输入法：打 dpgppn 出候选字，旁边是手写格](tangut-input-card.png)

Type Tangut (西夏文) by stroke, four-corner code, Li Fanwen number, Cangjie, Unicode code point or handwriting, or find a character by its meaning or by its components and stroke count: in a web page, or in any Windows program. [English below.](#english)

| | 网页版 | Windows 版 | Rime 方案 |
|---|---|---|---|
| 在哪里打 | 网页里，打好再复制 | Word、记事本等任何程序里 | 任何程序里 |
| 打法 | 八种都有，外加字解 | 六种打法，另有一个按意思、按部件查字的窗口，也列出字解 | 笔画、四角、夏汉编号、Unicode |
| 适合 | 马上试用，Mac 和手机也行 | 在 Windows 上写文章 | 已经在用 Rime 的人 |
| 取用 | [在线打开](https://koprophagos.neocities.org/tangut-input)，或下载 [`index.html`](index.html) 离线用 | [下载安装包](https://github.com/Skatophagos/tangut-input/raw/main/windows/download/TangutIME-Setup-1.1.exe)（5 MB） | [`rime/`](rime/) |

网页版的字体、码表和手写模型都在一个文件里，不联网也能用。三种都不上传你打的字和笔迹；网页版会把上次打的字记在你自己的浏览器里，下次打开还在。

## 打法和查法

| 打法 | 例 | 说明 |
|---|---|---|
| 笔画 | `pppn` → 𗢨 | 18 种笔画各占一键：`h` 横、`s` 竖、`p` 撇、`d` 点、`n` 捺、`t` 提，折笔另有 12 键。`z` 代任意折笔，`x` 代任意一笔。打前几笔就出候选，错一笔也能找到 |
| 四角号码 | `218420` → 𗼇 | 四位起就能筛，拿不准的角打 `?`，取错一个角会列在近似字里 |
| 夏汉编号 | `2344` → 𗼇 | 李范文《夏汉字典》2008 年修订本的编号 |
| 仓颉 | `sbz` → 𗰗 | 河崎启刚的西夏文仓颉码，单独一栏 |
| Unicode | `u17f07` → 𗼇 | 粘贴一串 U+ 码会一次全部转成字 |
| 手写 | | 在米字格里写，写几笔就出候选；可以和上面的编码叠加筛选 |
| 释义 | `月` → 𗼑，`大白高国` → 𗴂𗹭𗂧𘜶，`poison` → 𗀀 | 打汉语（简体繁体都行）或英语的意思，找字和词语。整个词查不到时给一个逐词对译，语序不调，只能当线索 |
| 部件和笔画数 | 𘢌 + 12 画 | 点字里含有的部件（可以点几个），再填总笔画数，两样只用一样也行。部件太多时打它的头几笔来筛 |

笔画、四角、夏汉编号、Unicode 和释义都能在「综合」栏里直接混着打：字母是笔画，数字是四角或编号，`u` 开头是码位，汉字是意思。用字母打码时按数字选字，用数字打码时按 `a`–`i` 选字，空格选当前亮着的字。

**字解。** 点一个候选，或者点已经打出来的字，页面下方列出这个字的释义（汉、英，以及《夏汉字典》标的词性和几个义项词）、各家拟音（李范文 2008、克恰诺夫 2006、三宅 2019、西田 1966、索弗罗诺夫 1968）、音韵地位（声类、韵、《同音》《文海》《合编》里的位置和反切、同音字）、字形（结构、部首、笔画）、在各家字典里的位置，以及含这个字的词语。里面的字和部件都能点。

## Windows 版

1. 下载 [TangutIME-Setup-1.1.exe](https://github.com/Skatophagos/tangut-input/raw/main/windows/download/TangutIME-Setup-1.1.exe)，适用于 64 位的 Windows 10 和 11。安装包没有数字签名，Windows 可能会弹警告，点“更多信息”再点“仍要运行”。只装给你自己的账户，不要管理员密码。
2. 点到要打字的程序里，按 **Ctrl+Alt+G** 打开，屏幕上出现候选小窗；再按一次关闭。快捷键可以改。
3. 打字前先把中文输入法切到英文。

Windows 不带西夏文字体，没有字体的话，打出来的字在 Word 里只是方框。安装时默认会把 Noto Serif Tangut 一起装上。如果 Word 里还是方框，选中那些字，把字体改成 Noto Serif Tangut。

按键、限制和源码说明见 [`windows/README.md`](windows/README.md)。

## Rime 方案

Mac 上，或者已经在用 [Rime](https://rime.im)（Windows 小狼毫、macOS 鼠须管）的，可以装 Rime 方案：

- **现成的方案**：[`rime/`](rime/) 里的两个文件，含笔画、四角、夏汉编号和 Unicode，装法见 [`rime/安装说明.txt`](rime/安装说明.txt)。
- **自己配**：网页里的「配一套自己的 Rime」可以改键位、选取码长度，看着重码统计调，再下载成笔画方案。

## 范围

- 收 Unicode 18.0 的全部 6177 个西夏字。夏汉编号 1–6077 齐全。
- 6072 字有笔画码和四角号码，6059 字有仓颉码。其余一百来个多是后来增补的异体，可以手写或用 Unicode 打。
- U+187F8 起的最新 32 字，内嵌的字体没有字形，显示码位；电脑里装了 Tangut N4694 字体就会显示。
- 释义和拟音有 6071 字，词语 18229 条，部件 715 个（其中 649 个能按笔画筛）。释义是字典里的简短对译，不是《夏汉字典》的全文；词语的英文释义照录原表，有些很生硬。
- 《夏汉字典》一栏只有词性（5552 字）和简短的义项词（3027 字），不是字典的原文。这是从字典扫描件识别出来的：两套识别程序读出的义项词一字不差才收，读得不一致的只留词性，所以有的字只有词性，义项词也只是列出来的头几个。
- 手写识别的模型用六款西夏字体的字形变形后训练，没有用真人笔迹。用 59 份标为写对的真人手写测试，首选命中 93%，前五 100%。写得潦草或写错笔画时会差很多，草书不认。
- Windows 版在 Linux 的 Wine 里测过，还没有在真正的 Windows 和 Word 上试过。Rime 方案在 Linux 的 librime 上测过，还没有在小狼毫和鼠须管上实际装过。有问题请开 issue。

## 数据

码表以 [tangutdata](https://github.com/tinbreaker/tangutdata) 为底，改过两处：

- 夏汉 5990 到 6074 号之间，「结构」和「N4522笔画码」两列错了一行，已拨回。
- 另有约 70 字的笔画数和 Unicode 的 TangutSources.txt 对不上，按部件重拼后改正；还有约 40 字对不上而没有把握，保持原样。

释义、四家拟音、音韵地位、字典位置和词语也出自 tangutdata。李范文 2008 年的拟音和少量义项出自维基词典（CC BY-SA 4.0）。《夏汉字典》一栏（`src/gist.tsv`）的词性和义项词，是从李范文《夏汉字典》的条目里取的，只取这两样，没收例句、出处和英文释义。部件的笔画不是哪份资料给的，是从整字的笔画码和结构推出来的：715 个里推出 649 个。

tangutdata 里还有龚勋（GX）和龚煌城（GHC）两套拟音，这里**没有收**：它们出自龚勋的 [Tangut Pronunciation Database](https://github.com/semakosa/tangut-pronunciation-db)，那份数据的授权不许成批转发。

全部来源和授权见 [THIRD-PARTY.md](THIRD-PARTY.md)。

## 重新生成

`index.html` 由 `src/` 拼成，改了源码后运行 `python3 tools/build.py`。从原始数据重做码表用 `tools/build_data.py`（要先下载三个文件，脚本开头写了地址），重做释义、词语和部件的数据用 `tools/build_info.py`，重做 Rime 方案用 `tools/build_rime.py`。Windows 版在 `windows/` 里，用的是同一份码表和手写模型，编译方法见那里的 README。`node test/check.mjs` 会逐个检查每个码、每条释义、每个部件都查得到它的字。

---

## English

- **Web page:** https://koprophagos.neocities.org/tangut-input, or download [`index.html`](index.html) and open it offline. Its interface is in Chinese.
- **Windows program:** [TangutIME-Setup-1.1.exe](https://github.com/Skatophagos/tangut-input/raw/main/windows/download/TangutIME-Setup-1.1.exe) (5 MB, 64-bit Windows 10 and 11) types Tangut directly into Word, Notepad and other programs. Its interface is in English, Simplified and Traditional Chinese. Click into a program and press **Ctrl+Alt+G**. The installer is not code-signed, so Windows may show a warning: choose *More info*, then *Run anyway*. It also installs Noto Serif Tangut, because Windows has no Tangut font of its own. Details in [`windows/README.md`](windows/README.md).
- **Rime schema:** [`rime/`](rime/), for people who already use [Rime](https://rime.im) and for macOS.

Nothing you type or draw is sent anywhere. The web page remembers the last text in your own browser; the Windows program keeps nothing.

| Input | Example | |
|---|---|---|
| Strokes | `pppn` → 𗢨 | One key for each of the 18 stroke types of WG2 N4522. `z` is any bent stroke, `x` is any stroke. A few strokes are enough, and one wrong stroke is tolerated |
| Four-corner | `218420` → 𗼇 | The code of Li Fanwen's *Tangut–Chinese Dictionary*; `?` for a corner you are unsure of |
| Li Fanwen number | `2344` → 𗼇 | 2008 edition |
| Cangjie | `sbz` → 𗰗 | Kawasaki Keigo's scheme, on its own tab |
| Code point | `u17f07` → 𗼇 | Paste a list of U+ values to convert them all |
| Handwriting | | Draw in the grid; can be combined with any typed code |
| Meaning | `月` → 𗼑, `poison` → 𗀀 | Type a meaning in Chinese (simplified or traditional) or English; finds characters and words. If a phrase is not found, a word-for-word rendering is offered, in Chinese word order |
| Components and strokes | 𘢌 + 12 | Pick one or more components the character contains, give the total stroke count, or both. Typing a component's first strokes narrows the list of components |

**Character notes.** Click a candidate, or a character already typed, and the page lists its Chinese and English glosses, five reconstructions (Li Fanwen 2008, Kychanov 2006, Miyake 2019, Nishida 1966, Sofronov 1968), its place in the *Homophones*, the *Sea of Characters* and the *Combined Edition* with fanqie spellers and homophones, its structure, radicals and stroke count, its place in five dictionaries, and the words that contain it.

The page can also build a Rime schema with your own keys and code length.

The Windows program has been tested in Wine on Linux, not yet on a real Windows machine or with Word. The Rime schema has been tested with librime on Linux, not yet on Windows or macOS.

All 6,177 Tangut ideographs of Unicode 18.0 are covered. About a hundred late additions have no stroke or four-corner code and can be reached by handwriting or code point. The newest 32 have no glyph in the embedded font.

The handwriting model was trained on distorted glyphs of six Tangut fonts, not on real handwriting. On 59 real drawings marked as correct, the right character came first in 93% and within the first five in all. It does not read cursive.

**Data.** The codes, glosses, readings and words come from [tangutdata](https://github.com/tinbreaker/tangutdata); the Li Fanwen 2008 readings come from Wiktionary (CC BY-SA 4.0). The GX and GHC readings in tangutdata are left out, because the Tangut Pronunciation Database they come from does not allow bulk redistribution. Glosses are the short equivalents of the dictionaries, not their full entries. Two things were changed: the structure and stroke columns are one row off between Li Fanwen 5990 and 6074 and were moved back, and about 70 stroke codes whose length disagreed with Unicode's stroke count were corrected. Sources and licences are in [THIRD-PARTY.md](THIRD-PARTY.md).

## Licence

Code: MIT (see `LICENSE`). Data and font: see `THIRD-PARTY.md`.

Built with the help of Claude (Anthropic).
