#!/usr/bin/env python3
# 由 src/data.tsv 生成 rime/ 里的方案：python3 tools/build_rime.py
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
R=[[int(p[0],16),p[1],p[2],'',p[4],int(p[5] or 0),p[6],p[7],p[8]] for p in (l.split('\t') for l in open('src/data.tsv',encoding='utf8').read().split('\n'))]
K=dict(A='h',B='s',C='p',D='d',Q='n',R='t',E='e',F='f',G='g',H='y',I='i',J='j',K='k',L='l',M='m',N='w',O='o',P='v')
rows=[];seen=set()
def add(c,code,w):
    if (c,code) in seen: return
    seen.add((c,code)); rows.append(f'{chr(c)}\t{code}\t{w}')
for c,L,F,G,S,f,g,ids,src in R:
    w=f+1
    for i,s in enumerate(x for x in S.split(',') if x):
        k=''.join(K[x] for x in s); ww=max(1,w if i==0 else w//2); add(c,k,ww)
        if len(k)>8: add(c,k[:7]+k[-1],ww)
    for x in L.split(','):
        if x: add(c,x,100000)
    for x in F.split(','):
        if x: add(c,x,w)
    for x in G.split(','):
        if x: add(c,x,max(1,w//2))
    add(c,'u%x'%c,w)
open('rime/tangut_ime.dict.yaml','w',encoding='utf8',newline='\n').write('''# Rime dictionary
# encoding: utf-8
#
# 西夏文综合输入：笔画、四角号码、《夏汉字典》编号、Unicode 码位共用一张码表
# 笔顺、四角：tinbreaker/tangutdata（MIT），笔画码源自 WG2 N4522，按 Unicode 笔画数校过
# 编号与码位：Unicode 18.0 TangutSources.txt    字频：mkpoli/tangut-input（MIT）
#
# 笔画键：h横 s竖 p撇 d点 n捺 t提 e横折 f横折弯钩 g横撇 y横折折撇 i横折折折折撇
#         j横折折折钩 k横折横 l撇折 m竖弯钩 w横撇点提 o撇点提 v撇点
#         z 代任意折笔，x 代任意一笔（一个码里用一次）

---
name: tangut_ime
version: "2026.12.17"
sort: by_weight
use_preset_vocabulary: false
...

'''+'\n'.join(rows)+'\n')
open('rime/tangut_ime.schema.yaml','w',encoding='utf8',newline='\n').write('''# Rime schema
# encoding: utf-8

schema:
  schema_id: tangut_ime
  name: 西夏文综合
  version: "2026.12.17"
  description: |
    字母打笔画：h横 s竖 p撇 d点 n捺 t提，折笔各有其键，或打 z；x 代任意一笔，一个码里用一次。例：pppn
    数字打四角号码（六位）或《夏汉字典》编号（四位）。例：218420、2344
    u 开头打 Unicode 码位。例：u17f07
    笔画码用数字键选字；数字码、u 码用空格、上下键、Ctrl+数字或小键盘选字。

switches:
  - name: ascii_mode
    reset: 0
    states: [ 西夏, 西文 ]

engine:
  processors:
    - ascii_composer
    - recognizer
    - key_binder
    - speller
    - selector
    - navigator
    - express_editor
  segmentors:
    - ascii_segmentor
    - matcher
    - abc_segmentor
    - fallback_segmentor
  translators:
    - table_translator
    - table_translator@number
    - table_translator@codepoint
  filters:
    - uniquifier

speller:
  alphabet: zyxwvutsrqponmlkjihgfedcba
  max_code_length: 30
  algebra:
    - derive/^([hspdntefgyijklmwov]{0})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{1})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{2})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{3})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{4})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{5})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{6})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{7})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{8})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{9})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{10})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/^([hspdntefgyijklmwov]{11})[efgyijklmwov]([hspdntefgyijklmwov]*)$/$1z$2/
    - derive/[efgyijklmwov]/z/
    - derive/^([hspdntefgyijklmwovz]{0})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{1})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{2})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{3})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{4})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{5})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{6})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{7})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{8})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{9})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{10})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/
    - derive/^([hspdntefgyijklmwovz]{11})[hspdntefgyijklmwov]([hspdntefgyijklmwovz]*)$/$1x$2/

translator:
  dictionary: tangut_ime
  enable_completion: true
  enable_sentence: false
  enable_encoder: false
  enable_user_dict: false

number:
  tag: number
  dictionary: tangut_ime
  enable_completion: true
  enable_sentence: false
  enable_user_dict: false

codepoint:
  tag: codepoint
  dictionary: tangut_ime
  enable_completion: true
  enable_sentence: false
  enable_user_dict: false

recognizer:
  patterns:
    number: "^[0-9]{1,6}$"
    codepoint: "^u[0-9a-f]{0,5}$"

key_binder:
  bindings:
    - { when: has_menu, accept: minus, send: Page_Up }
    - { when: has_menu, accept: equal, send: Page_Down }

menu:
  page_size: 9
''')
print(len(rows))
