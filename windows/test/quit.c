#include <windows.h>
int main(){HWND w=FindWindowA("TangutIMEMain",0);if(w)SendMessageA(w,WM_APP+9,0,0);return w!=0;}
