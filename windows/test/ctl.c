/* test helper: ctl.exe mode <0|1|2>   ctl.exe keys <0|1>   - tells the running Tangut Input which way of typing / stroke keys to use */
#include <windows.h>
#include <stdlib.h>
#include <string.h>
int main(int n,char**v){HWND w=FindWindowA("TangutIMEMain",0);if(!w||n<3)return 1;SendMessageA(w,WM_APP+10,!strcmp(v[1],"keys"),atoi(v[2]));return 0;}
