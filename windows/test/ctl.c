/* test helper, tells the running Tangut Input what to do:
   ctl.exe mode <0|1|2>        way of typing        ctl.exe keys <0|1>      stroke keys
   ctl.exe look                opens the lookup window
   ctl.exe lk <n> <value>      in the lookup window: 0 choose the component with this code point (hex), 1 highlight the n-th found,
                               2 type it, 3 copy it, 4 start afresh; prints how many were found
   ctl.exe target              prints the class and title of the window the lookup window types into
   ctl.exe set <box> <hex.hex>  puts text (UTF-16 units in hexadecimal) into a box of the lookup window: 300 meaning, 301 strokes, 302 component filter */
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <wchar.h>
int wmain(int n, wchar_t **v) {
    HWND w = FindWindowW(L"TangutIMEMain", 0), l = FindWindowW(L"TangutIMELook", 0);
    if (!w || n < 2) return 1;
    if (!wcscmp(v[1], L"look")) { SendMessageW(w, WM_APP + 10, 2, 0); return 0; }
    if (!wcscmp(v[1], L"target")) { HWND t; wchar_t c[80] = L"", ti[200] = L""; if (!l) return 2; t = (HWND)SendMessageW(l, WM_APP + 10, 5, 0); GetClassNameW(t, c, 80); GetWindowTextW(t, ti, 200); wprintf(L"%ls|%ls\n", c, ti); return 0; }
    if (!wcscmp(v[1], L"lk") && n >= 4) { if (!l) return 2; printf("%d\n", (int)SendMessageW(l, WM_APP + 10, _wtoi(v[2]), wcstol(v[3], NULL, 16))); return 0; }
    if (!wcscmp(v[1], L"set") && n >= 3) {          /* the text as hexadecimal UTF-16 units joined by dots, so that it passes any locale */
        wchar_t t[400]; int k = 0; wchar_t *p = n >= 4 ? v[3] : L"";
        if (!l) return 2;
        while (*p && k < 399) { t[k++] = (wchar_t)wcstol(p, &p, 16); if (*p == L'.') p++; }
        t[k] = 0; SetWindowTextW(GetDlgItem(l, _wtoi(v[2])), t); return 0; }
    if (n < 3) return 1;
    SendMessageW(w, WM_APP + 10, !wcscmp(v[1], L"keys"), _wtoi(v[2]));
    return 0;
}
