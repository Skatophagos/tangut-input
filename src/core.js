// ===== 西夏文输入法 · 核心（不依赖页面） =====
// 18 种笔画：字母沿用 N4522；key 为助记键；p 为图形；a 为走向（度，y 向下）
const STROKES = {
  A:{n:'横',key:'h',p:[[5,52],[95,46]],a:[0]},
  B:{n:'竖',key:'s',p:[[50,4],[50,96]],a:[90]},
  C:{n:'撇',key:'p',p:[[72,5],[58,52],[22,95]],a:[120]},
  D:{n:'点',key:'d',p:[[36,32],[62,66]],a:[52]},
  Q:{n:'捺',key:'n',p:[[18,8],[46,60],[88,92]],a:[48]},
  R:{n:'提',key:'t',p:[[14,72],[86,34]],a:[-30]},
  E:{n:'横折',key:'e',p:[[8,16],[78,16],[74,94]],a:[0,95]},
  F:{n:'横折弯钩',key:'f',p:[[4,12],[54,12],[52,86],[94,88],[92,62]],a:[0,92,0,-85]},
  G:{n:'横撇',key:'g',p:[[8,14],[84,14],[18,94]],a:[0,128]},
  H:{n:'横折折撇',key:'y',p:[[14,10],[70,10],[38,42],[80,42],[14,95]],a:[0,132,0,132]},
  I:{n:'横折折折折撇',key:'i',p:[[18,6],[66,6],[40,30],[72,30],[40,56],[80,56],[14,96]],a:[0,130,0,130,0,130]},
  J:{n:'横折折折钩',key:'j',p:[[18,8],[72,8],[34,44],[82,44],[70,92],[54,80]],a:[0,132,0,108,225]},
  K:{n:'横折横',key:'k',p:[[16,18],[76,18],[12,76],[94,76]],a:[0,140,0]},
  L:{n:'撇折',key:'l',p:[[44,8],[14,58],[92,54]],a:[120,0]},
  M:{n:'竖弯钩',key:'m',p:[[24,5],[24,84],[90,86],[88,58]],a:[90,0,-85]},
  N:{n:'横撇点提',key:'w',p:[[10,10],[66,10],[16,54],[42,90],[92,52]],a:[0,138,55,-40]},
  O:{n:'撇点提',key:'o',p:[[58,5],[14,46],[40,90],[92,48]],a:[132,60,-42]},
  P:{n:'撇点',key:'v',p:[[74,5],[22,48],[80,94]],a:[130,50]}
};
const SL = 'ABCDEFGHIJKLMNOPQR', SI = {}; [...SL].forEach((c,i)=>SI[c]=i);
const FOLD = [...'EFGHIJKLMNOP'].reduce((m,c)=>m|1<<SI[c],0), ALL = (1<<18)-1;
const mask = s => [...s].reduce((m,c)=>m|1<<SI[c],0);
const KEYMAP = {mn:{z:FOLD,x:ALL,'?':ALL}, n4:{z:FOLD,x:ALL,'?':ALL}}; // x（或 ?）= 任意一笔
for (const c of SL){ KEYMAP.mn[STROKES[c].key]=1<<SI[c]; KEYMAP.n4[c.toLowerCase()]=1<<SI[c]; }
const FIVE = {1:mask('AR'),2:mask('B'),3:mask('C'),4:mask('DQ'),5:FOLD}; // 国标五类
for (const k in KEYMAP) Object.assign(KEYMAP[k], FIVE);

// 容错：常混的笔画换一下只算半步
const SUB = new Float32Array(18*18).fill(1);
for (let i=0;i<18;i++) SUB[i*19]=0;
for (const g of ['AR','DQ','CD','BC','EFG','FM','HIJ','HG','KH','OPN','LO','BM','CG'])
  for (const a of g) for (const b of g) if (a!==b) SUB[SI[a]*18+SI[b]]=.5;
function subCost(m, c){ // 打的键(mask) 对 码(c)
  if (m>>c&1) return 0; let b=1; for (let i=0;i<18;i++) if (m>>i&1 && SUB[i*18+c]<b) b=SUB[i*18+c]; return b;
}

let DB = [], BYCP = new Map();
function loadData(txt){
  DB = txt.trim().split('\n').map((l,i)=>{
    const [cp,L,F,G,S,f,g,ids,src,K] = l.split('\t'); const c=parseInt(cp,16);
    const sp=s=>s?s.split(','):[];
    const e={i,c,ch:String.fromCodePoint(c),L:sp(L),F:sp(F),G:sp(G),S:sp(S),K:sp(K),f:+f||0,g:g||'',ids:ids||'',src:src||''};
    e.s=e.S.map(s=>Uint8Array.from(s,x=>SI[x])); return e;
  });
  BYCP = new Map(DB.map(e=>[e.c,e]));
}
const byFreq=(a,b)=>a.r-b.r||b.e.f-a.e.f||a.e.c-b.e.c;

// ---- 笔画 ----
function findStrokes(buf, scheme){
  const km=KEYMAP[scheme], t=[...buf.toLowerCase().replace(/？/g,'?')].map(c=>km[c]).filter(x=>x), n=t.length, out=[];
  if (!n) return out;
  for (const e of DB){ let best=9, rest='';
    for (let a=0;a<e.s.length;a++){ const s=e.s[a], m=s.length; if (m<n) continue;
      let k=0; while (k<n && t[k]>>s[k]&1) k++;
      let r=9; if (k===n) r=m===n?0:1; else if (k===n-1 && n>=5 && t[n-1]>>s[m-1]&1) r=1.5;
      if (a) r+=.1;
      if (r<best){ best=r; rest=r<1.4&&r>=1?[...e.S[a].slice(n)].join(''):''; }
    }
    if (best<9) out.push({e,r:Math.round(best),t:'笔画',rest});
  }
  out.sort(byFreq);
  if (out.length<9 && n>=4){ // 容错
    const lim=n>=8?1.5:1, have=new Set(out.map(x=>x.e)), fz=[];
    for (const e of DB){ if (have.has(e)) continue; let b=9;
      for (const s of e.s){ const d=prefixDist(t,s,lim); if (d<b) b=d; }
      if (b<=lim) fz.push({e,r:3+b,t:'近似',rest:''});
    }
    fz.sort(byFreq); out.push(...fz.slice(0,60));
  }
  return out;
}
const _d=[new Float32Array(40),new Float32Array(40),new Float32Array(40)];
function prefixDist(t,s,lim){ // 打的笔画 对 码的任一前缀；允许错、漏、多、相邻颠倒
  const n=t.length, m=Math.min(s.length,n+2); let p2=_d[0],p=_d[1],c=_d[2];
  for (let j=0;j<=m;j++) p[j]=j;
  for (let i=1;i<=n;i++){ c[0]=i; let lo=c[0];
    for (let j=1;j<=m;j++){
      let v=Math.min(p[j-1]+subCost(t[i-1],s[j-1]), p[j]+1, c[j-1]+1);
      if (i>1&&j>1&&t[i-1]>>s[j-2]&1&&t[i-2]>>s[j-1]&1) v=Math.min(v,p2[j-2]+.5);
      c[j]=v; if (v<lo) lo=v;
    }
    if (lo>lim) return 9; const x=p2; p2=p; p=c; c=x;
  }
  let b=9; for (let j=Math.max(1,n-2);j<=m;j++) if (p[j]<b) b=p[j];
  return b + (s.length<n?.0:0);
}
// ---- 四角 ----
// 容易取错的对子（据《夏汉字典》附则的正误表），差这样一角只算半步
const CSUB=new Set(['07','03','04','02','24','27','28','48','12'].flatMap(p=>[p,p[1]+p[0]]));
function findCorner(buf){
  const q=buf.replace(/？/g,'?').replace(/[^0-9?]/g,''), n=q.length, out=[]; if (!n||n>6) return out;
  const hit=f=>{ for (let i=0;i<n;i++) if (q[i]!=='?'&&q[i]!==f[i]) return false; return true; };
  for (const e of DB){ let f=e.F.find(hit), r=0;
    if (!f){ f=e.G.find(hit); r=.5; }
    if (f) out.push({e,r:(n===6?0:n===4&&f.slice(4)==='00'?0:1)+r, t:r?'四角·韩':'四角', rest:f.slice(n)});
  }
  out.sort(byFreq);
  if (n>=4&&out.length<9){ const have=new Set(out.map(x=>x.e)), fz=[]; // 错一位
    for (const e of DB){ if (have.has(e)) continue; let b=9, bf='';
      for (const f of e.F.concat(e.G)){ let w=0, p=''; for (let i=0;i<n;i++) if (q[i]!=='?'&&q[i]!==f[i]){ w++; p=q[i]+f[i]; }
        const v=w===1?(CSUB.has(p)?.5:1):9; if (v<b){ b=v; bf=f; } }
      if (b<9) fz.push({e,r:3+b,t:'近似',rest:'',fix:bf.slice(0,4)+' '+bf.slice(4)}); }
    fz.sort(byFreq); out.push(...fz.slice(0,45)); }
  return out;
}
// ---- 夏汉字典 ----
function findLFW(buf, exactOnly){
  const q=buf.replace(/\D/g,''); if (!q||q.length>4) return [];
  const pad=q.padStart(4,'0'), out=[];
  for (const e of DB) for (const n of e.L)
    if (n===pad) out.push({e,r:0,t:'夏汉',rest:'',no:n}); else if (!exactOnly&&n.startsWith(q)) out.push({e,r:1,t:'夏汉',rest:n.slice(q.length),no:n});
  return out.sort((a,b)=>a.r-b.r||a.no.localeCompare(b.no));
}
// ---- 仓颉（河崎启刚方案）----
function findCangjie(buf){
  const q=buf.toLowerCase().replace(/？/g,'?').replace(/[^a-z?]/g,''), n=q.length, out=[]; if (!n) return out;
  for (const e of DB){ let r=9, rest='';
    for (const k of e.K){ if (k.length<n) continue; let i=0; while (i<n&&(q[i]==='?'||q[i]===k[i])) i++; const v=i<n?9:k.length===n?0:1; if (v<r){ r=v; rest=k.slice(n); } }
    if (r<9) out.push({e,r,t:'仓颉',rest}); }
  return out.sort(byFreq);
}
// ---- Unicode ----
function findUni(buf){
  let q=buf.toUpperCase().replace(/^(U\+?|0X|\\U|&#X)/,'').replace(/[^0-9A-F]/g,'').replace(/^0+(?=1)/,''); if (!q) return [];
  const alt=/^[78]/.test(q)?'1'+q:null, out=[];
  for (const e of DB){ const h=e.c.toString(16).toUpperCase();
    if (h.startsWith(q)) out.push({e,r:0,t:'Unicode',rest:h.slice(q.length)}); else if (alt&&h.startsWith(alt)) out.push({e,r:0,t:'Unicode',rest:h.slice(alt.length)}); }
  return out;
}
const kindOf = b => !b?'':HAN.test(b)?'m':/^[uU]/.test(b)?'u':/^[0-9?？]/.test(b)?'d':'s';
function uniq(l){ const s=new Set(); return l.filter(x=>!s.has(x.e)&&s.add(x.e)); }
// 总入口：mode = all|stroke|corner|lfw|cangjie|uni|mean|part（part 的候选由 findParts 出，这里只管反查）
function lookup(buf, mode, scheme){
  const tg=[...buf].filter(c=>BYCP.has(c.codePointAt(0)));
  if (tg.length) return uniq(tg.map(c=>({e:BYCP.get(c.codePointAt(0)),r:0,t:'反查',rest:''})));
  if (mode==='mean') return findMeaning(buf);
  if (mode==='part') return [];
  if (mode==='uni') return findUni(buf);
  if (mode==='corner') return findCorner(buf);
  if (mode==='cangjie') return findCangjie(buf);
  if (mode==='lfw') return uniq(findLFW(buf));
  if (mode==='stroke') return findStrokes(buf,scheme);
  const k=kindOf(buf);
  if (k==='m') return findMeaning(buf);
  if (k==='u') return findUni(buf);
  if (k==='d'){ const q=buf.replace(/[^0-9?？]/g,''); return uniq([...findLFW(q.includes('?')?'':q,true), ...(/^1[78]\d{3}$/.test(q)?findUni(q):[]), ...findCorner(q)]); }
  return findStrokes(buf,scheme);
}

// ===== 释义、词语、部件 =====
const HAN=/[\u2e80-\u2fdf\u3005-\u3007\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}]/u;
const isComp=c=>c>=0x18800&&c<=0x18AFF||c>=0x18D80&&c<=0x18DFF;
let XHT=null, LFWBY=new Map(), WORDS=[], WBY=new Map(), PARTS=[], PBY=new Map(), TYG=new Map(), S2T=new Map(), MIDX=null, MEX=null, HASINFO=false;
const SC='ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘʀꜱᴛᴜᴠᴡʏᴢ', SCA='abcdefghijklmnoprstuvwyz';
function fold(s){ let o=''; for (const ch of s.toLowerCase()){ const i=SC.indexOf(ch); o+=i>=0?SCA[i]:S2T.get(ch)||ch; } return o; }
// d：{info,shape,parts,words,wikt,fold,extra}，都是文本，缺哪样就少哪样功能
function loadInfo(d){
  const L=t=>t?t.split('\n').filter(x=>x).map(l=>l.split('\t')):[], sp=(s,n)=>{ const a=(s||'').split('|'); while (a.length<n) a.push(''); return a; };
  LFWBY=new Map(); for (const e of DB) for (const n of e.L){ if (!LFWBY.has(n)) LFWBY.set(n,[]); LFWBY.get(n).push(e); }
  for (const e of DB){ e.info=[]; e.n=e.s[0]?e.s[0].length:0; e.rad=''; e.pr=''; e.wk=null; e.ll=null; e.tb=null; }
  for (const [cp,n,rad,pr] of L(d.shape)){ const e=BYCP.get(parseInt(cp,16)); if (!e) continue; if (+n) e.n=+n; e.rad=rad||''; e.pr=pr||''; }
  for (const r of L(d.info)){ const e=BYCP.get(parseInt(r[0],16)); if (!e) continue;
    e.info.push({lfw:r[1]||'',cn:r[2]||'',en:r[3]||'',rd:sp(r[4],4),ph:sp(r[5],5),ty:sp(r[6],3),wh:sp(r[7],3),hb:sp(r[8],3),rad:sp(r[9],3),no:sp(r[10],5),cd:r[11]||'',gx:'',ghc:''}); }
  for (const r of L(d.wikt)){ const e=BYCP.get(parseInt(r[0],16)), s=x=>x?x.split(' | '):[]; if (e) e.wk={lf:r[1]||'',en:s(r[2]),ja:s(r[3]),zh:s(r[4])}; }
  for (const r of L(d.extra)){ const e=BYCP.get(parseInt(r[0],16)); if (!e) continue; const i=e.info.find(x=>x.lfw===r[1]); if (i){ i.gx=r[2]||''; i.ghc=r[3]||''; }
    if (r[4]) e.ll=r[4].split(',').map(x=>{ const k=x.lastIndexOf(':'); return [x.slice(0,k),+x.slice(k+1)]; }); if (r[5]) e.tb=r[5].split(',').map(x=>x.split(':')); }
  for (const r of L(d.gist)){ for (const e of LFWBY.get(r[0])||[]){ const i=e.info.find(x=>x.lfw===r[0]); if (i){ i.pos=r[1]||''; i.gs=r[2]||''; } } }
  for (const r of L(d.xhg)){ for (const e of LFWBY.get(r[0])||[]){ const i=e.info.find(x=>x.lfw===r[0]); if (i){ i.xg=r[1]||''; i.xp=r[2]||''; } } }
  S2T=new Map(); const F=[...(d.fold||'')]; for (let i=0;i+1<F.length;i+=2) S2T.set(F[i],F[i+1]);
  PARTS=[]; PBY=new Map(); TYG=new Map();
  for (const e of DB){ e.P=new Set(); for (const ch of e.ids+e.pr) if (ch.codePointAt(0)>=0x17000) e.P.add(ch);
    e.rads=[...new Set([e.rad,...e.info.flatMap(i=>i.rad)].filter(Boolean))];
    for (const i of e.info) if (i.ph[0]&&/^\d+$/.test(i.ty[0])&&+i.ty[0]){ const k=i.ph[0]+'-'+i.ty[0]; if (!TYG.has(k)) TYG.set(k,[]); if (!TYG.get(k).includes(e)) TYG.get(k).push(e); } }
  for (const [cp,code] of L(d.parts)){ const c=parseInt(cp,16), p={c,ch:String.fromCodePoint(c),code:code||'',s:Uint8Array.from(code||'',x=>SI[x]),n:(code||'').length,use:0}; PARTS.push(p); PBY.set(p.ch,p); }
  for (const e of DB) for (const ch of e.P){ let p=PBY.get(ch); if (!p){ const c=ch.codePointAt(0); p={c,ch,code:'',s:new Uint8Array(0),n:0,use:0}; PARTS.push(p); PBY.set(ch,p); } p.use++; }
  WORDS=[]; WBY=new Map();
  for (const [t,c,en] of L(d.words)){ const cs=[...t].map(ch=>BYCP.get(ch.codePointAt(0))); if (cs.some(x=>!x)) continue; const w={t,c:c||'',e:en||'',cs,i:WORDS.length,f:Math.min(...cs.map(x=>x.f))}; WORDS.push(w);
    for (const e of new Set(cs)){ if (!WBY.has(e)) WBY.set(e,[]); WBY.get(e).push(w); } }
  MIDX=MEX=null; HASINFO=DB.some(e=>e.info.length>0);
}
// ---- 按意思找 ----
const cnItems=g=>g.replace(/【[^】]*】/g,' ').replace(/[（(][^）)]*[）)]/g,' ').replace(/[【】《》]/g,' ').split(/[；;，,、。：:\/\s]|\d+\./).filter(Boolean);
const enItems=g=>g.split(/[;,\/|]/).map(s=>s.replace(/\[[^\]]*\]|\([^)]*\)|[₀-₉"“”]/g,' ').trim().replace(/^(to|a|an|the) /i,'').trim()).filter(Boolean);
function mIndex(){ if (MIDX) return MIDX; const A=[]; MEX=new Map();
  const add=(k,x,p,o)=>{ k=fold(k).replace(/\s+/g,' ').trim(); if (HAN.test(k)) k=k.replace(/[\s?]/g,''); if (!k) return; A.push({k,x,p,o}); const b=MEX.get(k); if (!b||p<b.p||p===b.p&&x.f>b.x.f) MEX.set(k,{x,p}); };
  for (const e of DB){
    for (const i of e.info){ for (const s of cnItems(i.cn)) add(s,e,0,s); for (const m of i.cn.matchAll(/【([^】]*)】/g)) add(m[1],e,.6,'音 '+m[1]); for (const s of enItems(i.en)) add(s,e,0,s); }
    if (!e.info.length) for (const s of cnItems(e.g)) add(s,e,0,s);
    if (e.wk){ for (const s of enItems(e.wk.en.join('|'))) add(s,e,.1,s); for (const s of e.wk.ja) add(s,e,.1,s); for (const s of cnItems(e.wk.zh.join('；'))) add(s,e,.1,s); }
    if (e.ll) for (const [h,n] of e.ll) add(h,e,n>=3?.05:.3,'类林 '+h);
    for (const i of e.info){ if (i.xg) for (const s of cnItems(i.xg.replace(/[①-⑳]/g,'；'))) add(s,e,.02,'夏汉 '+s); else if (i.gs) for (const s of cnItems(i.gs)) add(s,e,.03,'夏汉 '+s); } }
  // 《夏汉字典》识别出来的全文：等它从文件里载进来以后再加，排在释义后面
  if (XHT) for (const [n,t] of XHT){ for (const e of LFWBY.get(n)||[]) for (const p of t){ const k=p.replace(/[\u{17000}-\u{18AFF}\ue000]/gu,' ').replace(/\s+/g,' ').trim(); if (HAN.test(k)) add(k,e,.6,'夏汉原文：'+k); } }
  for (const w of WORDS){ const c=cnItems(w.c), all=c.join('');
    if (all) add(all,w,.2,w.c); if (c.length>1) for (const s of c) add(s,w,.3,w.c);
    const en=w.e.replace(/\([^)]*\)|["“”]/g,' ').trim(); if (en){ add(en,w,.2,w.e); const E=enItems(w.e); if (E.length>1||E[0]&&fold(E[0])!==fold(en)) for (const s of E) add(s,w,.3,w.e); } }
  return MIDX=A; }
const mKey=x=>x.t?0x200000+x.i:x.c;
function findMeaning(buf){
  let q=fold(buf.replace(/？/g,'?')).replace(/\s+/g,' ').trim(); if (!q) return [];
  const han=HAN.test(q); if (han) q=q.replace(/[\s?《》]/g,''); else { q=q.replace(/^(to|a|an|the) /,''); if (q.length<2) return []; }
  const best=new Map(), az=c=>c>='a'&&c<='z';
  for (const it of mIndex()){ let r; if (it.k===q) r=0; else { const i=it.k.indexOf(q); if (i<0) continue;
      if (han) r=i===0||i+q.length===it.k.length?1:2;
      else { const a=i===0||!az(it.k[i-1]), b=i+q.length===it.k.length||!az(it.k[i+q.length]); r=a&&b?1:a?1.5:q.length>=3?2:9; if (r>2) continue; } }
    r+=it.p; const o=best.get(it.x); if (!o||r<o.r) best.set(it.x,{r,o:it.o}); }
  // 原文里查到的，只给出查到的那一段前后
  const cut=o=>{ if (!o.startsWith('夏汉原文：')) return o; const t=o.slice(5), i=fold(t).replace(/\s/g,'').indexOf(q), T=t.replace(/\s/g,''); return i<0?'夏汉原文：'+T.slice(0,24):'夏汉原文：'+(i>10?'…':'')+T.slice(Math.max(0,i-10),i+q.length+12)+(i+q.length+12<T.length?'…':''); };
  for (const v of best.values()) v.o=cut(v.o);
  const out=[]; for (const [x,{r,o}] of best) out.push(x.t?{w:x,e:x.cs[0],r,t:'词',rest:'',hit:o}:{e:x,r,t:'释义',rest:'',hit:o});
  out.sort((a,b)=>a.r-b.r||(a.w?1:0)-(b.w?1:0)||(b.w||b.e).f-(a.w||a.e).f||mKey(a.w||a.e)-mKey(b.w||b.e));
  if (han&&[...q].length>1&&!(out[0]&&out[0].r<1)){ const g=compose(q); if (g) out.unshift(g); }
  return out.slice(0,270); }
// 整个词查不到时，从左到右按最长的词逐段对译；语序不调
function compose(q){ mIndex(); const Q=[...q], seg=[]; let i=0;
  while (i<Q.length){ let n=Math.min(4,Q.length-i), hit=null; for (;n>0;n--){ hit=MEX.get(Q.slice(i,i+n).join('')); if (hit) break; } if (!hit) return null; seg.push([Q.slice(i,i+n).join(''),hit.x]); i+=n; }
  if (seg.length<2) return null; const cs=seg.flatMap(([,x])=>x.t?x.cs:[x]);
  return {w:{t:cs.map(e=>e.ch).join(''),c:seg.map(([s])=>s).join('·'),e:'',cs,i:-1,f:0,seg},e:cs[0],r:.9,t:'逐词',rest:'',hit:'逐词对译'}; }
// ---- 部件和笔画数 ----
function findParts(sel,lo,hi){ const out=[]; if (!sel.length&&!lo) return out;
  for (const e of DB){ if (lo&&(e.n<lo||e.n>hi)) continue; if (!sel.every(s=>e.P.has(s))) continue;
    out.push({e,r:sel.length&&e.rads.some(x=>sel.includes(x))?0:1,t:'部件',rest:''}); }
  return out.sort((a,b)=>a.r-b.r||a.e.n-b.e.n||b.e.f-a.e.f||a.e.c-b.e.c); }
// 可选的部件：res 是当前筛出的字（没有就算全部）；buf 是部件的头几笔
function palette(buf,scheme,res,sel){ const km=KEYMAP[scheme], t=[...buf.toLowerCase()].map(c=>km[c]).filter(Boolean), n=t.length; let cnt=null;
  if (res){ cnt=new Map(); for (const x of res) for (const p of x.e.P) cnt.set(p,(cnt.get(p)||0)+1); }
  const out=[]; for (const p of PARTS){ const u=cnt?cnt.get(p.ch)||0:p.use; if (!u||sel&&sel.includes(p.ch)) continue;
    if (n){ if (p.s.length<n) continue; let k=0; while (k<n&&t[k]>>p.s[k]&1) k++; if (k<n) continue; } out.push({p,u}); }
  return out.sort((a,b)=>(a.p.n||99)-(b.p.n||99)||b.u-a.u||a.p.c-b.p.c); }

// ===== 手写 =====
const HN=40; let NET=null;
function raster(strokes){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for (const s of strokes) for (const [x,y] of s){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  const w=x1-x0,h=y1-y0,m=Math.max(w,h,1e-6),S=HN-5,sx=S/Math.max(w,.55*m),sy=S/Math.max(h,.55*m),ox=2+(S-w*sx)/2,oy=2+(S-h*sy)/2;
  const A=HN*HN,T=new Float32Array(4*A),o=new Float32Array(4*A);
  for (const s of strokes) for (let i=0;i+1<s.length;i++){
    const ax=(s[i][0]-x0)*sx+ox, ay=(s[i][1]-y0)*sy+oy, dx=(s[i+1][0]-s[i][0])*sx, dy=(s[i+1][1]-s[i][1])*sy, L=Math.hypot(dx,dy); if (L<1e-4) continue;
    let a=Math.atan2(dy,dx)/Math.PI*4; while(a<0)a+=4; while(a>=4)a-=4; const k=a|0,f=a-k,k2=(k+1)&3,q=(L/.5|0)+1,d=L/q;
    for (let j=0;j<q;j++){ const t=(j+.5)/q,x=ax+dx*t,y=ay+dy*t,X=x|0,Y=y|0,u=x-X,v=y-Y; if(X<0||Y<0||X>HN-2||Y>HN-2)continue;
      const id=Y*HN+X, put=(i,w)=>{T[k*A+i]+=w*(1-f);T[k2*A+i]+=w*f;};
      put(id,(1-u)*(1-v)*d);put(id+1,u*(1-v)*d);put(id+HN,(1-u)*v*d);put(id+HN+1,u*v*d); }
  }
  for (let c=0;c<4;c++) for (let y=0;y<HN;y++) for (let x=0;x<HN;x++){ let v=0;
    for (let j=-1;j<=1;j++) for (let i=-1;i<=1;i++){ const X=x+i,Y=y+j; if(X<0||Y<0||X>=HN||Y>=HN)continue; v+=(i?1:2)*(j?1:2)*T[c*A+Y*HN+X]; }
    v/=8; o[c*A+y*HN+x]=v>1?1:v; }
  return o;
}
function loadNet(buf){ // ArrayBuffer：u32 头长 + JSON + 数据
  const n=new DataView(buf).getUint32(0,true), h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))); let o=4+n; const L=[];
  for (const l of h.layers){ const sc=new Float32Array(buf.slice(o,o+4*l.out)); o+=4*l.out; const b=new Float32Array(buf.slice(o,o+4*l.out)); o+=4*l.out;
    const k=l.size/l.out, q=new Int8Array(buf,o,l.size); o+=l.size; const w=new Float32Array(l.size);
    for (let i=0;i<l.out;i++) for (let j=0;j<k;j++) w[i*k+j]=q[i*k+j]*sc[i]; L.push({...l,w,b}); }
  NET={L,codes:h.codes};
}
function conv(x,l,N){ const P=N+2,A=P*P,ic=l.in,p=new Float32Array(ic*A),o=new Float32Array(l.out*N*N);
  for (let c=0;c<ic;c++) for (let y=0;y<N;y++) p.set(x.subarray(c*N*N+y*N,c*N*N+y*N+N),c*A+(y+1)*P+1);
  for (let k=0;k<l.out;k++){ const bo=k*N*N;
    for (let c=0;c<ic;c++){ const W=(k*ic+c)*9,a=l.w[W],b=l.w[W+1],d=l.w[W+2],e=l.w[W+3],f=l.w[W+4],g=l.w[W+5],h=l.w[W+6],i=l.w[W+7],j=l.w[W+8];
      for (let y=0;y<N;y++){ let q=c*A+y*P,r=bo+y*N; for (let X=0;X<N;X++,q++,r++)
        o[r]+=a*p[q]+b*p[q+1]+d*p[q+2]+e*p[q+P]+f*p[q+P+1]+g*p[q+P+2]+h*p[q+2*P]+i*p[q+2*P+1]+j*p[q+2*P+2]; } }
    const z=l.b[k]; for (let i=bo;i<bo+N*N;i++){ const v=o[i]+z; o[i]=v>0?v:0; } }
  return o; }
function pool(x,C,N){ const M=N>>1,o=new Float32Array(C*M*M); for (let c=0;c<C;c++) for (let y=0;y<M;y++) for (let X=0;X<M;X++){ const i=c*N*N+2*y*N+2*X; o[c*M*M+y*M+X]=Math.max(x[i],x[i+1],x[i+N],x[i+N+1]); } return o; }
function dense(x,l,relu){ const o=new Float32Array(l.out); for (let k=0;k<l.out;k++){ let v=l.b[k]; const b=k*l.in; for (let i=0;i<l.in;i++) v+=l.w[b+i]*x[i]; o[k]=relu&&v<0?0:v; } return o; }
function netScores(strokes){ const [c1,c2,c3,c4,f1,f2]=NET.L; let x=raster(strokes);
  x=pool(conv(x,c1,40),c1.out,40); x=pool(conv(x,c2,20),c2.out,20); x=pool(conv(x,c3,10),c3.out,10); x=conv(x,c4,5);
  const o=dense(dense(x,f1,true),f2,false); let m=-1e9; for (const v of o) if(v>m)m=v; let s=0; for (const v of o) s+=Math.exp(v-m); const z=m+Math.log(s);
  for (let i=0;i<o.length;i++) o[i]-=z; return o; }
// 单笔 → 18 类代价：每段走向至少占 3/24 长（钩只要 1/24，也可省）
const STATES=[...SL].map(c=>{ const st=STROKES[c], S=[], hk='JFM'.includes(c); st.a.forEach((a,i)=>{ const h=hk&&i===st.a.length-1, m=h?1:st.a.length>4?2:3; if (h) S.alt=S.length-1; for (let k=0;k<m;k++) S.push({a,stay:k===m-1}); }); return S; });
const BIAS=[...SL].map(c=>({A:0,B:0,C:0,Q:.02,D:.02,E:.06,G:.09,M:.12,O:.12,F:.14,J:.14,K:.14,H:.16,N:.22,L:.16,I:.24,P:.16,R:.12})[c]);
function strokeCosts(s,size){
  let L=0; const acc=[0]; for (let i=1;i<s.length;i++) acc.push(L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]));
  const K=24,q=[]; let j=0; for (let k=0;k<=K;k++){ const t=L*k/K; while(j<acc.length-2&&acc[j+1]<t)j++; const u=(t-acc[j])/((acc[j+1]-acc[j])||1); q.push([s[j][0]+(s[j+1][0]-s[j][0])*u,s[j][1]+(s[j+1][1]-s[j][1])*u]); }
  const T=[]; for (let k=0;k<K;k++){ const a=q[Math.max(0,k-(k>1&&k<K-2?1:0))], b=q[k+1]; T.push(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI); }
  const rel=L/size, out=new Float32Array(18);
  for (let c=0;c<18;c++){ const S=STATES[c], n=S.length; let p=new Float32Array(n).fill(1e9);
    const em=(k,i)=>{ let d=Math.abs(T[k]-S[i].a)%360; if(d>180)d=360-d; d/=40; return Math.min(d*d,5); };
    p[0]=em(0,0); for (let k=1;k<K;k++){ const r=new Float32Array(n).fill(1e9); for (let i=0;i<n;i++) r[i]=Math.min(S[i].stay?p[i]:1e9,i?p[i-1]:1e9)+em(k,i); p=r; }
    let v=p[n-1]; if (S.alt!=null) v=Math.min(v,p[S.alt]+1); out[c]=v/K+BIAS[c];
  }
  out[SI.D]+=rel>.36?(rel-.36)*3:0; out[SI.Q]+=rel<.28?(.28-rel)*3:0; return out;
}
const bboxSize=ss=>{ let a=1e9,b=1e9,c=-1e9,d=-1e9; for (const s of ss) for (const [x,y] of s){ a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);} return Math.max(c-a,d-b,1e-6); };
function inkStrokes(ss){ const z=bboxSize(ss); return ss.map(s=>strokeCosts(s,z)); }
const inkLetters=C=>C.map(c=>{ let b=0; for (let i=1;i<18;i++) if (c[i]<c[b]) b=i; return SL[b]; }).join('');
function seqCost(C,s){ // 写出的笔画序列 对 码
  const n=C.length,m=s.length; let p=new Float32Array(m+1),c=new Float32Array(m+1); for (let j=0;j<=m;j++)p[j]=j;
  for (let i=1;i<=n;i++){ c[0]=i; const w=C[i-1]; for (let j=1;j<=m;j++) c[j]=Math.min(p[j-1]+Math.min(1.2,w[s[j-1]]),p[j]+1,c[j-1]+1); [p,c]=[c,p]; }
  return p[m]/Math.max(n,m); }
let LAM=4;
function recognise(strokes, limit){ // → [{e,v}] 降序；limit: Set<entry>|null
  const ss=strokes.filter(s=>s.length>1); if (!ss.length||!NET) return [];
  const o=netScores(ss), C=inkStrokes(ss); let r=NET.codes.map((c,i)=>({e:BYCP.get(c),v:o[i]}));
  if (limit) r=r.filter(x=>limit.has(x.e)); r.sort((a,b)=>b.v-a.v); r=r.slice(0,120);
  for (const x of r){ let b=1.2; for (const s of x.e.s) b=Math.min(b,seqCost(C,s)); x.v-=LAM*b; }
  return r.sort((a,b)=>b.v-a.v); }
