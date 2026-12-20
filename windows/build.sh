#!/bin/sh
# Needs: mingw-w64, nsis, nodejs, python3 with pillow and fonttools, fonts-dejavu-core. Produces build/TangutIME.exe and dist/TangutIME-Setup-1.1.exe
# The character table and the handwriting network come from ../src. After changing the strokes in ../src/core.js: node tools/mkstrokes.mjs > src/strokes.h
set -e
cd "$(dirname "$0")"; mkdir -p build dist
node tools/mklook.mjs
python3 tools/mkres.py
python3 src/mkicon.py build
x86_64-w64-mingw32-windres -c 65001 -I src src/app.rc build/app.o
x86_64-w64-mingw32-gcc -municode -mwindows -O2 -s -static -Wall -Wextra -Wno-missing-field-initializers $CFLAGS -o build/TangutIME.exe src/main.c src/engine.c build/app.o -limm32 -lshell32 -ladvapi32 -lgdi32 -luser32
makensis -V2 -INPUTCHARSET UTF8 installer/setup.nsi
