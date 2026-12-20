#!/usr/bin/env python3
# 生成解释、词语和部件的数据：src/info.tsv、shape.tsv、parts.tsv、words.tsv、wikt.tsv、fold.txt。
# 先跑过 build_data.py（要用它生成的 src/data.tsv），再把这几个文件放进 sources/：
#   tangutdata.json       https://github.com/tinbreaker/tangutdata （MIT）
#   TangutSources.txt     https://www.unicode.org/Public/18.0.0/ucd/TangutSources.txt
#   tangut-entries.json   https://github.com/mkpoli/tangut-input 的 app/data/tangut-entries.json.gz，解开。
#                         只取其中出自维基词典的部分（CC BY-SA 4.0）：李范文 2008 拟音和中、英、日义项
#   TSCharacters.txt      https://github.com/BYVoid/OpenCC 的 data/dictionary/（Apache-2.0）
# 各文件的列：
#   info.tsv   每个字头一行：码位、夏汉编号、汉义、英义、拟音（克恰诺夫|三宅|西田|索弗罗诺夫）、声类|等|韵类|声调|韵、
#              同音组|新版同音|旧版同音、文海|反切|文海宝韵、合编|反切A|反切B、部首（夏汉字典|西夏文词典|夏俄英汉词典）、
#              编号（克恰诺夫|索弗罗诺夫|西田|韩小忙序号|夏俄英汉词典序号）、西夏文词典 册.页.字头
#   shape.tsv  每字一行：码位、笔画数、Unicode 部首、细部件
#   parts.tsv  每个部件一行：码位、笔画码（从整字的笔画码推出来的，推不出的留空）
#   words.tsv  词语、汉义、英义
#   wikt.tsv   码位、李范文 2008 拟音、英义、日义、汉义
#   fold.txt   繁体字和它的简体字，两个两个连着写
# 没有收进来的：tangutdata 里的 GX、GHC 两栏。它们出自龚勋的 Tangut Pronunciation Database，那份数据不许成批转发。
import os,json,re,collections
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
def leaves(ids): return [x for x in ids if ord(x)>0x17000]
LIN=lambda ids: not re.search('[⿴-⿻]',ids)
def learn(code,ids,rounds=12):
    """code: {字:码}; ids: {字:结构}。返回 ({部件:码}, {部件: Counter(码)})"""
    ch=[(c,code[c],leaves(ids[c])) for c in code if c in ids and LIN(ids[c]) and len(leaves(ids[c]))>1]
    first=collections.defaultdict(list); last=collections.defaultdict(list)
    for c,s,l in ch: first[l[0]].append((s,l[1])); last[l[-1]].append((s,l[-2]))
    K={}
    def lcp(v,rev=False):
        n=len(v); p=''
        while True:
            q=collections.Counter((s[::-1] if rev else s)[:len(p)+1] for s in v if len(s)>len(p)+1 and (s[::-1] if rev else s).startswith(p)).most_common(1)
            if not q or q[0][1]<.8*n: return p[::-1] if rev else p
            p=q[0][0]
    for d,rev in ((first,False),(last,True)):
        for x,v in d.items():
            if len({o for _,o in v})>=4 and x not in K: K[x]=lcp([s for s,_ in v],rev)
    for r in range(rounds):
        V=collections.defaultdict(collections.Counter)
        for c,s,l in ch:
            unk=[i for i,x in enumerate(l) if x not in K]
            if len(unk)>1: continue
            for i in (unk or range(len(l))):
                a=''.join(K[x] for x in l[:i]); b=''.join(K[x] for x in l[i+1:])
                if s.startswith(a) and s.endswith(b) and len(s)>len(a)+len(b): V[l[i]][s[len(a):len(s)-len(b)]]+=1
        N={x:v.most_common(1)[0][0] for x,v in V.items()}; N={**K,**N}
        if N==K: break
        K=N
    return K,V
TD=json.load(open('sources/tangutdata.json',encoding='utf8'))
cnt={};rad={}
for l in open('sources/TangutSources.txt',encoding='utf8'):
    if l.startswith('U+') and '\tkTGT_RSUnicode\t' in l: u,_,x=l.rstrip('\n').split('\t'); c=chr(int(u[2:],16)); cnt[c]=int(x.split('.')[1]); rad[c]=chr(0x18800+int(x.split('.')[0])-1)
D=[l.split('\t') for l in open('src/data.tsv',encoding='utf8').read().split('\n')]; chars=[chr(int(d[0],16)) for d in D]; have=set(chars)
so={chr(int(d[0],16)):d[4] for d in D if d[4]}; ids={chr(int(d[0],16)):d[7] for d in D if d[7]}
td=collections.defaultdict(list)
for x in TD['characters']:
    if x['字'] and len(x['字'])==1: td[x['字']].append(x)
v=lambda e,k:'' if (x:=e.get(k)) in (None,'') else re.sub(r'\s+',' ',str(x).replace('\xa0',' ')).strip()
q=lambda s:'' if re.fullmatch(r'[?？]*',s) else s
num=lambda s:str(int(float(s))) if re.fullmatch(r'\d+(\.0)?',s) else q(s)
def en(g):
    g=re.sub('[\u2e80-\u9fff\uf900-\ufaff\U00020000-\U0003ffff【】]+','',g).strip(' ./;') or (g and 'phonetic')
    return ' '.join(g.replace('.',' ').split()).replace(' ,',',')
rows=[]
for c in sorted(td):
    if c not in have: continue
    for e in sorted(td[c],key=lambda e:v(e,'LFW')):
        cd=v(e,'西夏文詞典'); m=re.fullmatch(r'第(\d+)冊 第(\d+)頁 第(\d+)個字頭',cd)
        rows.append([format(ord(c),'x'), re.sub('^L','',v(e,'LFW')), v(e,'释义'), en(v(e,'英文释义')),
          '|'.join(q(v(e,k)) for k in ('Kychanov2006','Miyake2019','Nishida1966','Sofronov1968')),
          '|'.join(q(v(e,k)) for k in ('TYA','等','韵类','声调','小韵')),
          '|'.join(q(v(e,k)) for k in ('TYB','新版同音','旧版同音')),
          q(v(e,'文海'))+'|'+v(e,'文海 反切上字')+v(e,'文海 反切下字')+'|'+q(v(e,'文海寶韻')),
          q(v(e,'合編'))+'|'+v(e,'合編 反切A上字')+v(e,'合編 反切A下字')+'|'+v(e,'合編 反切B上字')+v(e,'合編 反切A下字.1'),
          '|'.join(v(e,k) for k in ('夏漢字典部首','西夏文詞典部首','夏俄英漢詞典部首')),
          '|'.join([q(v(e,'Kychanov 2006')),q(v(e,'Sofronov 1968')),q(v(e,'西田 1966')),num(v(e,'韓小忙序號')),num(v(e,'夏俄英漢詞典序號'))]),
          '.'.join(m.groups()) if m else cd])
rows=[[re.sub(r'\|+$','',x) for x in r] for r in rows]
W=lambda f,t:open('src/'+f,'w',encoding='utf8').write(t)
W('info.tsv','\n'.join('\t'.join(r) for r in rows))
col=lambda c,k:[v(x,k) for x in td.get(c,[]) if v(x,k)]
prim={c:''.join(dict.fromkeys(''.join(col(c,'部件')))) for c in chars}
W('shape.tsv','\n'.join(f'{ord(c):x}\t{cnt.get(c,"")}\t{rad.get(c,"")}\t{prim[c]}' for c in sorted(chars)))
K,V=learn(so,ids); use=collections.Counter(x for c in chars for x in set(leaves(ids.get(c,''))+list(prim[c]))); P=[]
for x in sorted(use):
    k=K.get(x,''); n=sum(V[x].values()) if x in V else 0
    if k and x in V and V[x][k]<.6*n: k=''
    P.append((x,k))
W('parts.tsv','\n'.join(f'{ord(x):x}\t{k}' for x,k in P))
WD=[];seen=set()
for w in TD['words']:
    t=v(w,'word'); c=v(w,'explanationCN'); e=re.sub(r'\s*<[^>]*>\s*',' ',v(w,'explanationEN')).strip()
    if not t or not all(ch in have for ch in t) or (t,c) in seen or not (c or e): continue
    seen.add((t,c)); WD.append((t,c,e))
W('words.tsv','\n'.join('\t'.join(w) for w in WD))
WK=[]
for r in json.load(open('sources/tangut-entries.json',encoding='utf8'))['rows']:
    if r[0] not in have: continue
    o=[format(ord(r[0]),'x'),r[7][0],' | '.join(r[4]),' | '.join(r[5]),' | '.join(r[9])]
    if any(o[1:]): WK.append(o)
W('wikt.tsv','\n'.join('\t'.join(o) for o in WK))
TS={}
for l in open('sources/TSCharacters.txt',encoding='utf8'):
    if l.startswith('#') or '\t' not in l: continue
    a,b=l.rstrip('\n').split('\t'); b=b.split(' ')[0]
    if len(a)==1 and len(b)==1 and a!=b: TS[a]=b
txt=''.join(r[2] for r in rows)+''.join(w[1] for w in WD)+''.join(o[4] for o in WK); seen=set(''.join(TS.get(ch,ch) for ch in txt))
W('fold.txt',''.join(a+b for a,b in sorted(TS.items()) if b in seen))
print('字头',len(rows),'部件',len(P),'有笔画码的',sum(bool(k) for _,k in P),'词语',len(WD),'维基词典',len(WK),'繁简',sum(b in seen for b in TS.values()))
