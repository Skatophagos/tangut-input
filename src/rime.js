// ===== 自配键位与 Rime 方案 =====
const N4={...Object.fromEntries([...SL].map(c=>[c,c.toLowerCase()]))}, MN=Object.fromEntries([...SL].map(c=>[c,STROKES[c].key]));
const V5=Object.fromEntries([...SL].map(c=>[c,'AR'.includes(c)?'h':c==='B'?'s':c==='C'?'p':'DQ'.includes(c)?'n':'e']));
const PRE=[['拼音助记',MN],['N4522 原字母',N4],['只用五键',V5]], KS=[4,5,6,7,8,9,10,0];
const OPT=[['full','也收完整笔顺，不必记着第几笔以后跳到末笔'],['wild','x 代任意一笔，z 代任意折笔'],['glyph','打码时显示笔形，不显示字母'],['alt','也收 tangutdata 里写法不同的码'],['freq','候选按字频排；不勾就按码位排']];
const R={k:7,full:1,wild:1,glyph:1,alt:0,freq:1}; const DEF=CFG.keys==='n4'?N4:MN; MY={...DEF};
let SO=[];
const cut=(s,k)=>!k||s.length<=k+1?s:s.slice(0,k)+s.at(-1), mapped=s=>[...s].map(c=>MY[c]).join('');
function stats(k){ const C=SO.map(x=>cut(mapped(x),k)), m=new Map(); let len=0; for (const c of C){ m.set(c,(m.get(c)||0)+1); len+=c.length; } const N=C.length; let sq=0,one=0,mx=0,ten=0; for (const v of m.values()){ sq+=v*v; if (v===1) one++; if (v>mx) mx=v; if (v>=10) ten+=v; }
  return [(len/N).toFixed(2),(N/m.size).toFixed(2),(sq/N).toFixed(2),(one/N*100).toFixed(2)+'%',((N-one)/N*100).toFixed(2)+'%',((sq-N)/(N*(N-1))*100).toFixed(4)+'%',mx,(ten/N*100).toFixed(2)+'%']; }
function bad(){ return [...SL].filter(c=>!/^[a-tvwy]$/.test(MY[c]||'')); }
function applyKeys(){ KEYMAP.my={x:ALL,'?':ALL}; for (const c of SL) if (MY[c]) KEYMAP.my[MY[c]]=(KEYMAP.my[MY[c]]||0)|1<<SI[c]; KEYMAP.my.z=FOLD; Object.assign(KEYMAP.my,FIVE); S.scheme='my'; }
function drawRec(all){ const b=bad();
  if (all) $('ks').innerHTML=[...'ABCDQREGFKHIJMLPON'].map(c=>`<label title="${STROKES[c].n}">${svg(c)}<input data-c="${c}" maxlength="1" value="${esc(MY[c])}" aria-label="${STROKES[c].n}的键" autocapitalize="off" autocomplete="off" spellcheck="false"></label>`).join('');
  for (const i of $('ks').querySelectorAll('input')) i.classList.toggle('bad',b.includes(i.dataset.c));
  const n=new Set(Object.values(MY)).size; $('rm').textContent=b.length?'标红的键不能用：每种笔画填一个小写字母，u、x、z 留给码位和通配。':n<18?`现在共用 ${n} 个键；填同一个字母的笔画会合并，重码也会变多。`:'页面上方的输入框已经换成这套键位。想合并两种笔画，就给它们填同一个字母。';
  $('dl').disabled=b.length>0;
  $('st').innerHTML='<thead><tr><th>方案</th><th>平均码长</th><th>每码候选</th><th>按字候选</th><th>唯一字</th><th>重码字</th><th>同码概率</th><th>最多候选</th><th>≥10 候选</th></tr></thead><tbody>'+(b.length?'':KS.map(k=>`<tr data-n="${k}" class="${k===R.k?'on':''}"><td><label><input type="radio" name="k" value="${k}" ${k===R.k?'checked':''}>${k?k+'+1':'全码'}</label></td>${stats(k).map(v=>`<td>${v}</td>`).join('')}</tr>`).join(''))+'</tbody>';
  $('op').innerHTML=OPT.filter(([k])=>k!=='alt'||CFG.alt).map(([k,t])=>`<label><input type="checkbox" data-o="${k}" ${R[k]?'checked':''}>${t}</label>`).join(''); }
function rekey(all){ if (!bad().length){ const old=S.buf; applyKeys(); keys(); if (old) setBuf(''); else refresh(); } drawRec(all); save(); }
$('ps').innerHTML=PRE.map(([t],i)=>`<button data-i="${i}">${t}</button>`).join('');
$('ps').onclick=e=>{ const b=e.target.closest('button'); if (b){ MY={...PRE[b.dataset.i][1]}; rekey(1); } };
$('ks').addEventListener('input',e=>{ MY[e.target.dataset.c]=e.target.value.toLowerCase(); e.target.value=e.target.value.toLowerCase(); rekey(); });
$('ks').addEventListener('focusin',e=>e.target.select?.());
$('st').addEventListener('click',e=>{ const t=e.target.closest('tr[data-n]'); if (t){ R.k=+t.dataset.n; drawRec(); save(); } });
$('op').addEventListener('change',e=>{ R[e.target.dataset.o]=e.target.checked?1:0; save(); });
// ---- 生成 Rime ----
const CJKS={A:'㇐',B:'㇑',C:'㇒',D:'㇔',Q:'㇏',R:'㇀',E:'㇕',F:'㇈',G:'㇇',H:'㇋',I:'Ⓘ',J:'㇡',K:'Ⓚ',L:'㇜',M:'㇟',N:'Ⓝ',O:'Ⓞ',P:'㇛'};
function makeRime(){ const rows=[], seen=new Set(), k=R.k, nm=k?`${k}+1`:'全码', ver=new Date().toISOString().slice(0,10).replace(/-/g,'.');
  const add=(e,c,w)=>{ const t=e.ch+'\t'+c; if (!seen.has(t)){ seen.add(t); rows.push([e,c,w]); } };
  for (const e of DB) (R.alt?e.S:e.S.slice(0,1)).forEach((s,i)=>{ const m=mapped(s), w=R.freq?Math.max(1,(e.f+1)>>(i?1:0)):1; add(e,cut(m,k),w); if (R.full) add(e,m,w); });
  const used=[...new Set(Object.values(MY))].sort().join(''), inv={}; for (const c of SL) (inv[MY[c]]??=[]).push(c);
  const folds=[...new Set([...'EFGHIJKLMNOP'].map(c=>MY[c]))].filter(x=>inv[x].every(c=>FOLD>>SI[c]&1)).join(''), U=`[${used}]`, A=`[${used}z]`;
  const alg=R.wild?['  algebra:',...(folds?[...Array.from({length:R.full?12:(k||11)+1},(_,i)=>`    - derive/^(${U}{${i}})[${folds}](${U}*)$/$1z$2/`),`    - derive/[${folds}]/z/`]:[]),...Array.from({length:R.full?12:(k||11)+1},(_,i)=>`    - derive/^(${A}{${i}})${U}(${A}*)$/$1x$2/`)]:[];
  const pre=R.glyph?['  preedit_format:',`    - xlit/${used}${R.wild?'xz':''}/${[...used].map(c=>CJKS[inv[c][0]]).join('')}${R.wild?'？折':''}/`]:[];
  const legend=[...used].map(c=>c+' '+inv[c].map(x=>STROKES[x].n).join('、')).join('；')+(R.wild?'；x 任意一笔；z 任意折笔':'');
  const dict=`# Rime dictionary
# encoding: utf-8
#
# 西夏文笔顺输入 ${nm}，共 ${new Set(rows.map(r=>r[0])).size} 字
# 笔顺：${CFG.so}${R.alt?'，另收 tangutdata（MIT）的异码':''}
${R.freq?'# 字频：mkpoli/tangut-input（MIT）\n':''}# 键位：${legend}

---
name: tangut_so
version: "${ver}"
sort: ${R.freq?'by_weight':'original'}
use_preset_vocabulary: false
...

`+rows.map(([e,c,w])=>e.ch+'\t'+c+(R.freq?'\t'+w:'')).join('\n')+'\n';
  const schema=`# Rime schema
# encoding: utf-8

schema:
  schema_id: tangut_so
  name: 西夏文笔顺 ${nm}
  version: "${ver}"
${CFG.author?`  author:\n    - ${CFG.author}\n`:''}  description: |
    ${k?`前 ${k} 笔加末笔；不超过 ${k+1} 笔的字打全部笔画。`:'按完整笔顺打。'}
    ${legend}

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
  filters:
    - uniquifier

speller:
  alphabet: zyxwvutsrqponmlkjihgfedcba
  max_code_length: 30
${alg.join('\n')}${alg.length?'\n':''}
translator:
  dictionary: tangut_so
  enable_completion: true
  enable_sentence: false
  enable_encoder: false
  enable_user_dict: false
${pre.join('\n')}${pre.length?'\n':''}
key_binder:
  bindings:
    - { when: has_menu, accept: minus, send: Page_Up }
    - { when: has_menu, accept: equal, send: Page_Down }

menu:
  page_size: 9
`;
  const note=`西夏文笔顺输入（Rime）${nm}

1. 把 tangut_so.schema.yaml 和 tangut_so.dict.yaml 放进 Rime 的用户文件夹。
2. 在 default.custom.yaml 里加一行 - schema: tangut_so ，例如：
   patch:
     schema_list/+:
       - schema: tangut_so
3. 重新部署，按 F4 或 Ctrl+\` 选「西夏文笔顺 ${nm}」。

键位：${legend}
方案号是 tangut_so。如果你原来的方案也叫这个名字，先把两个文件里的 tangut_so 改成别的，免得覆盖。
候选框显示不出西夏字时，把候选字体设成装好的西夏文字体，例如 Tangut N4694。
`;
  return {'tangut_so.schema.yaml':schema,'tangut_so.dict.yaml':dict,'说明.txt':note.replace(/\n/g,'\r\n')}; }
const CT=Uint32Array.from({length:256},(_,n)=>{ for (let i=0;i<8;i++) n=n&1?n>>>1^0xEDB88320:n>>>1; return n>>>0; }), crc=u=>{ let c=~0; for (const b of u) c=CT[(c^b)&255]^c>>>8; return ~c>>>0; };
function zip(files){ const E=new TextEncoder(), P=[], D=[]; let o=0; const d=new Date(), dt=(d.getFullYear()-1980<<25|d.getMonth()+1<<21|d.getDate()<<16|d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1)>>>0;
  const H=(sz,f)=>{ const b=new ArrayBuffer(sz), v=new DataView(b); let p=0; for (const [n,x] of f){ n===4?v.setUint32(p,x,true):v.setUint16(p,x,true); p+=n; } return new Uint8Array(b); };
  for (const [n,t] of Object.entries(files)){ const N=E.encode(n), B=E.encode(t), c=crc(B), m=[[2,20],[2,0x800],[2,0],[4,dt],[4,c],[4,B.length],[4,B.length],[2,N.length],[2,0]];
    P.push(H(30,[[4,0x04034b50],...m]),N,B); D.push(H(46,[[4,0x02014b50],[2,20],...m,[2,0],[2,0],[2,0],[4,0],[4,o]]),N); o+=30+N.length+B.length; }
  const s=D.reduce((a,x)=>a+x.length,0), n=D.length/2; return new Blob([...P,...D,H(22,[[4,0x06054b50],[2,0],[2,0],[2,n],[2,n],[4,s],[4,o],[2,0]])],{type:'application/zip'}); }
function give(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),9000); }
$('dl').onclick=()=>give(zip(makeRime()),`西夏文笔顺_${R.k?R.k+'加1':'全码'}.zip`);
function rimeStart(d){ SO=DB.filter(e=>e.S[0]).map(e=>e.S[0]); if (d.y&&Object.keys(d.y).length===18) MY={...d.y}; if (d.r) for (const k in R) if (k in d.r) R[k]=d.r[k]; if (bad().length) MY={...DEF}; applyKeys(); drawRec(1); }
