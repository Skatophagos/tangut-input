#!/usr/bin/env python3
# 把 src/ 拼成单个 index.html：python3 tools/build.py
import base64,os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src'))
r=lambda p:open(p,encoding='utf8').read()
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
ui=r('ui.js').replace('/*CJKEYS*/',r('cangjie-keys.json')).replace('/*RIME*/',r('rime.js'))
D=dict(INFO='info.tsv',SHAPE='shape.tsv',PARTS='parts.tsv',WORDS='words.tsv',WIKT='wikt.tsv',FOLD='fold.txt',GIST='gist.tsv')
h=r('ui.html').replace('/*RIMEHTML*/',r('rime.html')).replace('/*FONT*/',b('NotoSerifTangut.woff2')).replace('/*DATA*/',r('data.tsv')).replace('/*NET*/',b('model.bin')).replace('/*CORE*/',r('core.js')).replace('/*UI*/',ui)
for k,f in D.items(): h=h.replace('/*'+k+'*/',r(f))
assert not re.search(r'/\*[A-Z]+\*/',h)
open('../index.html','w',encoding='utf8').write(h); print('index.html',round(len(h.encode())/1e6,2),'MB')
