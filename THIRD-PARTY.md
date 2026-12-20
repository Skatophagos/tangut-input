# Third-party data and fonts

The MIT licence in `LICENSE` covers the code and the handwriting model of this repository. The data and the font below keep their own licences. `src/wikt.tsv` is CC BY-SA 4.0, and so is the copy of it inside `index.html`.

| What | Where it is used | Source | Licence |
|---|---|---|---|
| Stroke codes (after WG2 N4522), four-corner codes, Cangjie codes, character structure, glosses | `src/data.tsv`, `src/cangjie-keys.json`, `rime/`, `windows/src/gloss-en.tsv` | [tinbreaker/tangutdata](https://github.com/tinbreaker/tangutdata) | MIT |
| Glosses, the readings of Kychanov 2006, Miyake 2019, Nishida 1966 and Sofronov 1968, rhyme-book positions and fanqie, dictionary radicals and numbers, fine components, words | `src/info.tsv`, `src/shape.tsv`, `src/words.tsv` | [tinbreaker/tangutdata](https://github.com/tinbreaker/tangutdata). Its GX and GHC columns are not used | MIT |
| Part of speech and a few gloss words for each entry (no example sentences, citations or English glosses) | `src/gist.tsv` | Read from the entries of Li Fanwen 李范文, *Xia-Han zidian* 夏汉字典 (Chinese Social Sciences Press), by OCR; a gloss word is kept only where two OCR engines read it the same | None. Only parts of speech and single gloss words are taken; no sentences are copied |
| Li Fanwen 2008 readings; English, Japanese and Chinese senses | `src/wikt.tsv` | English, Chinese and Japanese [Wiktionary](https://en.wiktionary.org/wiki/Category:Tangut_language), by their contributors, as compiled in [mkpoli/tangut-input](https://github.com/mkpoli/tangut-input) (`app/data/tangut-entries.json.gz`, commit 62220c2). Each character's page is at `https://en.wiktionary.org/wiki/<character>` | CC BY-SA 4.0 |
| Code points, Li Fanwen numbers, stroke counts, radicals | `src/data.tsv`, `src/shape.tsv`, `rime/` | [Unicode 18.0 TangutSources.txt](https://www.unicode.org/Public/18.0.0/ucd/TangutSources.txt) | Unicode License V3 |
| Character frequencies | `src/data.tsv`, `rime/` | [mkpoli/tangut-input](https://github.com/mkpoli/tangut-input) | MIT |
| Traditional-to-simplified character pairs | `src/fold.txt` | [OpenCC](https://github.com/BYVoid/OpenCC), `TSCharacters.txt` | Apache-2.0 |
| Noto Serif Tangut | `src/NotoSerifTangut.woff2`, `windows/fonts/` | [notofonts/tangut](https://github.com/notofonts/tangut) | SIL OFL 1.1, see `src/OFL.txt` and `windows/fonts/OFL.txt` |
| Two handwriting samples, in the pictures | `tangut-input-card.png`, `windows/panel-en.png` | Tangut strokes, in [mkpoli/tangut-input](https://github.com/mkpoli/tangut-input) | CC BY 4.0 |

`index.html`, the Windows program (1.1) and its installer contain all of these except the handwriting samples and `rime/`. The installer puts `LICENSE` and this file next to the program.

Changes made to the tangutdata codes are listed in the README under *Data*. `src/parts.tsv` (the strokes of each component) is this repository's own: it is worked out from the stroke codes and structures in `src/data.tsv`.

The Cangjie scheme is by Kawasaki Keigo 河崎啓剛; the four-corner rules are those of Li Fanwen 李範文, *Xia-Han zidian* 夏漢字典.

## Wiktionary

`src/wikt.tsv` is taken from Wiktionary and is licensed under the Creative Commons Attribution-ShareAlike 4.0 International licence, https://creativecommons.org/licenses/by-sa/4.0/ . Authors: the contributors of the English, Chinese and Japanese Wiktionary entries for each Tangut character; the page history of each entry lists them. Changes: only the Li Fanwen 2008 reading and the senses are kept, one line per character.

## OpenCC

`src/fold.txt` is derived from `TSCharacters.txt` of Open Chinese Convert, Copyright 2010-2020 Carbo Kuo and contributors, licensed under the Apache License, Version 2.0, http://www.apache.org/licenses/LICENSE-2.0 . Only the pairs whose simplified form occurs in the glosses are kept.

## tinbreaker/tangutdata

MIT License

Copyright (c) 2025 tinbreaker

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## mkpoli/tangut-input

MIT License

Copyright (c) 2026 mkpoli

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

The files in data/ and fonts/ keep their own licences; see data/README.md and
fonts/README.md.

## Unicode data files

UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 2001–2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.

SPDX-License-Identifier: Unicode-3.0

----------------------------------------------------------------------

Additional Licenses

This section contains software notices and/or additional terms for
licensed components included within the CLDR repository.

----------------------------------------------------------------------

Unicode Technical Standard #35, Unicode Common Locale Data & Rules (CLDR)
made available in this repository is protected by copyright, and
permission must be obtained from Unicode, Inc. prior to any
reproduction, modification, or other use not permitted by the Unicode
Terms of Use <https://www.unicode.org/copyright.html>. Specifically, you
may make copies of this publication and may annotate and translate it
solely for personal or internal business purposes and not for public
distribution, provided that any such permitted copies and modifications
fully reproduce all copyright and other legal notices contained in the
original. You may not make copies of or modifications to this
publication for public distribution, or incorporate it in whole or in
part into any product or publication without the express written
permission of Unicode. Notwithstanding the foregoing, you may within
this repository provide comments and propose changes to this standard
and may make copies/forks solely for such purposes provided that you
reproduce this copyright notice and these terms of use in any such
copy/fork.
