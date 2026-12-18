#!/usr/bin/env python3
# 由三份公开数据生成 src/data.tsv 和 src/cangjie-keys.json。先把这三个文件放进 sources/：
#   tangutdata.json         https://github.com/tinbreaker/tangutdata （MIT）
#   TangutSources.txt       https://www.unicode.org/Public/18.0.0/ucd/TangutSources.txt
#   tangut-frequency.json   https://github.com/mkpoli/tangut-input 的 app/data/（MIT，解开 .gz）
# data.tsv 各列：码位、夏汉编号、四角号码、（空）、笔画码、字频、释义、结构、来源（非夏汉字）、仓颉码
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
import json,re,collections
def leaves(ids): return [x for x in ids if ord(x)>0x17000]
LIN=lambda ids: not re.search('[⿴-⿻]',ids)
def learn(code,ids,rounds=12):
    """code: {字:码}; ids: {字:结构}。返回 {部件: Counter(码)}，按票数"""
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

src={};cnt={}
for l in open('sources/TangutSources.txt',encoding='utf8'):
    if l.startswith('U+'):
        u,k,v=l.rstrip('\n').split('\t'); c=chr(int(u[2:],16))
        if k=='kTGT_MergedSrc': src[c]=v
        elif k=='kTGT_RSUnicode': cnt[c]=int(v.split('.')[1])
# 夏汉 5990-B 到 6074 的「结构」「N4522笔画码」两列错了一行，每行放着下一行的，拨回去
T=json.load(open('sources/tangutdata.json',encoding='utf8'))['characters']
blk=sorted([x for x in T if re.fullmatch(r'L(5990-B|599[1-9]|60[0-6]\d|607[0-4])',str(x['LFW']))],key=lambda x:x['LFW']); assert len(blk)==85
for i in range(84,0,-1):
    for k in ('结构','N4522笔画码'): blk[i][k]=blk[i-1][k]
for k in ('结构','N4522笔画码'): blk[0][k]=''
td=collections.defaultdict(list)
for x in T:
    if x['字'] and len(x['字'])==1: td[x['字']].append(x)
col=lambda c,k:[str(x.get(k) or '').strip() for x in td.get(c,[]) if str(x.get(k) or '').strip()]
so={c:re.sub('[^A-R]','',col(c,'N4522笔画码')[0]) for c in src if col(c,'N4522笔画码')}
ids={c:col(c,'结构')[0] for c in src if col(c,'结构')}
RULE=[('𘪲','DCKBBCCQ','DCGABBCCQ'),('𘪰','DCKBBBBA','DCGABBBBA'),('𘡛𘡃','KDDCCQ','KDCCQ')]
def repaired():
    """笔数和 Unicode 不合的字：先按部件规则改，再用其他字学出来的部件码重拼；改完笔数相合才采用"""
    out=dict(so); log=[]
    K,_=learn(so,ids)
    for c in so:
        if len(so[c])==cnt[c]: continue
        I=ids.get(c,''); s=so[c]; comp=''.join(K.get(x,'~') for x in leaves(I)) if I else '~'
        cand=[]
        for base in (s,comp):
            t=base
            for k,a,b in RULE:
                if k in I and a in t: t=t.replace(a,b)
                cand.append(t)
        cand=[t for t in cand if '~' not in t and len(t)==cnt[c]]
        if cand: out[c]=cand[0]; log.append((c,s,cand[0]))
    if '𘟱' not in out: # 唯一因错行丢了码的字
        t=''.join(K.get(x,'~') for x in '𘦞𘤧')
        if len(t)==cnt['𘟱']: out['𘟱']=t
    return out,log

out,log=repaired()
# 𗈊 𗈕 两行的笔画码互相放反了（对调后笔数都和 Unicode 相合）
a,b='𗈊','𗈕'
if len(out[a])!=cnt[a] and len(out[b])==cnt[a] and len(out[a])==cnt[b]: out[a],out[b]=out[b],out[a]
freq=json.load(open('sources/tangut-frequency.json'))['counts']
MAIN={m.group(1):c for c,v in src.items() if (m:=re.match(r'L20(?:08|12)-(\d{4})',v))}
rows=[]; cj={}
for c in sorted(src):
    L=[m.group(1)] if (m:=re.match(r'L20(?:08|12)-(\d{4})',src[c])) else []
    for v in col(c,'LFW'):
        if (m:=re.match(r'L(\d{4})',v)) and m.group(1) not in L and MAIN.get(m.group(1),c)==c: L.append(m.group(1))
    F=[]; [F.append(f) for v in col(c,'四角号码') if len(f:=re.sub(r'\D','',v))==6 and f not in F]
    G=[]; [G.append(g) for g in col(c,'释义') if g not in G]
    K=[]; [K.append(k) for v in col(c,'仓颉码') for k in v.lower().split('/') if re.fullmatch('[a-z]+',k) and k not in K]
    if K: cj[c]=max(K,key=len)
    rows.append([format(ord(c),'x'),','.join(L),','.join(F),'',out.get(c,''),str(freq.get(c,'') or ''),re.sub(r'\s+',' ','；'.join(G)),ids.get(c,''),'' if src[c].startswith('L2008') else src[c],','.join(K)])
open('src/data.tsv','w',encoding='utf8').write('\n'.join('\t'.join(r) for r in rows))
KJ,VJ=learn(cj,ids); leg=collections.defaultdict(list)
use=collections.Counter(x for c in cj if c in ids for x in set(leaves(ids[c])))
for x,k in KJ.items():
    if x!='𘠌' and len(k)==1 and use[x]>=3 and VJ[x][k]>=.9*sum(VJ[x].values()) and sum(VJ[x].values())>=.6*use[x]: leg[k].append(x)
leg={k:''.join(sorted(leg[k],key=lambda x:-use[x])[:5]) for k in 'abcdefghijklmnopqrstuvwxyz'}
json.dump(leg,open('src/cangjie-keys.json','w'),ensure_ascii=False)
n=lambda i: sum(bool(r[i]) for r in rows); print('字',len(rows),'编号',n(1),'四角',n(2),'笔画',n(4),'释义',n(6),'结构',n(7),'仓颉',n(9)); al={x for r in rows for x in r[1].split(',')}; print('缺号',[i for i in range(1,6078) if '%04d'%i not in al])
