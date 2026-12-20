engine_check.py  the program's lookup and handwriting against the web version's (no Windows needed)
typing.py        installs the program and types into other programs: every way of typing, speed, what is kept
hotkey.py        choosing a shortcut
ime.py           giving way to a Chinese input method (needs a build with -DTP_TEST_IME as $TP_WT/apps/TangutIMETest.exe)
install.py       installing over a running copy, removing
shots.py         screenshots in the three languages, optionally at another scaling
look.py          the lookup window: by meaning and by component, typing the result into another program, copying it

The last six run the program in Wine under Xvfb; common.py says what they expect in $TP_WT (a wrapper `w` that runs its
arguments in the test WINEPREFIX with a clean environment, tedit.exe, quit.exe, ctl.exe, apps/; the head of ctl.c lists what ctl.exe can tell the program). Window manager: openbox
without key bindings (otherwise it swallows the shortcuts). One at a time: they share the screen. Handwriting is tested with
drawings from mkpoli/tangut-input (Tangut strokes, CC BY 4.0), one JSON object a line, named by $TP_HAND.
