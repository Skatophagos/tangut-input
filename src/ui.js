// ===== 界面 =====
{
const CFG={"modes": ["all", "stroke", "corner", "lfw", "cangjie", "uni"], "keys": "mn", "store": "tangut-ime", "han": false, "alt": false, "author": "", "so": "tangutdata（MIT）所收 WG2 N4522 笔画码，按 Unicode 笔画数校过"}; // 各版本的差别都在这里：栏目次序、默认键位、存储名
const $=id=>document.getElementById(id), out=$('out'), code=$('code');
const svg=c=>`<svg class="k" viewBox="0 0 100 100"><path d="M${STROKES[c].p.map(p=>p.join(' ')).join('L')}"/></svg>`;
const anyFold='<svg class="k" viewBox="0 0 100 100"><path d="M12 22L80 22L80 86" stroke-dasharray="2 17"/></svg>';
const MODES=[['all','综合','直接打：字母是笔画，数字是四角或夏汉编号，U 开头是码位'],['stroke','笔画','按笔顺打，例：dpgppn'],['corner','四角','例：2184，拿不准的角打 ?'],['lfw','夏汉','《夏汉字典》编号，例：2344 是 𗼇'],['cangjie','仓颉','西夏文仓颉码，例：sbz 是 𗰗（十）'],['uni','Unicode','例：17F07 或 7F07']];
const CORNER=[['1','一 ㇇ 乚','横，包括带钩的'],['2','丨 丿','竖和撇'],['3','丶 ㇏','点和捺'],['4','乂 十 艹','两笔相交，或横上只穿一笔'],['5','扌 丰 卅','一横穿三笔，或一竖穿两三笔'],['6','卌','一横或一竖穿四笔'],['7','厂 冂','一笔转折，或两笔相接成角'],['8','丷 人','八字形和它的变形'],['9','小 灬 川','小字形和它的变形'],['0','','这个笔形前面的角已经用过']];
const CEX=[['一笔可以分给两个角','𗈕1742 𗍤1271'],['两笔凑成的两种笔形，分两个角取','𗄠7121 𗤝2441'],['前面的角用过的笔形，后面取 0','𗀯1041 𗕄9044'],['附码两位','𗠂182222 𗤥294220 𘏷884400']];
const CNO=[['𗐎','右上 7','0'],['𗾂','右上 3','0'],['𗍨','右上 4','0'],['𗎷','左上 4','2'],['𘉉','左上 7','2'],['𘍞','右上 2','1'],['𘂆','左下 7','2'],['𗥹','右上 4','2'],['𘚻','附码 00','22'],['𗪰','附码 27','20'],['𗆳','附码 21','22'],['𗺍','附码 14','24']];
const CJ=/*CJKEYS*/;
{ const M=new Map(MODES.map(m=>[m[0],m])); MODES.splice(0,9,...CFG.modes.map(k=>M.get(k))); }
const S={buf:'',mode:CFG.modes[0],scheme:'my',c:[],hi:0,pg:0,ink:[],undo:[]};
let touch=matchMedia('(pointer:coarse)').matches, saved={};
const keyOf=l=>MY[l]; // 笔画 → 键，可在「配一套自己的 Rime」里改
let MY={}; const KEY=CFG.store;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let hasNew=false; const noGlyph=e=>!hasNew&&(e.c>=0x187F8&&e.c<=0x187FF||e.c>=0x18D09);
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify({t:out.value,m:S.mode,y:MY,r:R})); }catch(_){} };

// 选字键随打码方式而变
function pickKeys(){ const b=S.buf; if (!b) return S.ink.length?'123456789':'';
  if (BYCP.has(b.codePointAt(0))) return '123456789';
  if (S.mode==='cangjie') return '123456789'; if (S.mode==='uni') return ''; if (S.mode==='corner'||S.mode==='lfw') return 'abcdefghi';
  const k=kindOf(b); return k==='u'?'':k==='d'?'abcdefghi':'123456789'; }
function clean(v){ v=v.replace(/？/g,'?').replace(/[\uff01-\uff5e]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/\s/g,'');
  if ([...v].some(c=>BYCP.has(c.codePointAt(0)))) return [...v].filter(c=>BYCP.has(c.codePointAt(0))).join('');
  const st=()=>[...v.toLowerCase()].filter(c=>KEYMAP[S.scheme][c]).join('');
  if (S.mode==='uni') return v.toUpperCase().replace(/[^0-9A-FU+]/g,''); if (S.mode==='corner') return v.replace(/[^0-9?]/g,'').slice(0,6); if (S.mode==='lfw') return v.replace(/\D/g,'').slice(0,4);
  if (S.mode==='cangjie') return v.toLowerCase().replace(/[^a-z?]/g,'').slice(0,20);
  if (S.mode==='stroke') return /^[1-5]/.test(v)?v.replace(/[^1-5?]/g,''):st().replace(/[1-5]/g,'');
  const k=kindOf(v); return k==='u'?v.toUpperCase().replace(/[^0-9A-FU+]/g,''):k==='d'?v.replace(/[^0-9?]/g,'').slice(0,6):st().replace(/[1-5]/g,''); }

let common=[];
function refresh(){
  const b=S.buf, ink=S.ink.length>0; let m='';
  if (ink){ let lim=null; if (b) lim=new Set(lookup(b,S.mode,S.scheme).filter(x=>x.r<3).map(x=>x.e));
    S.c=recognise(S.ink,lim).slice(0,90).map(x=>({e:x.e,t:b?'手写＋码':'手写',rest:''})); m=b?`手写，限定编码 ${b}：${lim.size} 字中排序`:'手写识别，最像的在前'; if (!S.c.length) m='没有同时符合编码和手写的字，试试清掉编码'; }
  else if (b){ S.c=lookup(b,S.mode,S.scheme); const f=S.c.filter(x=>x.r>=3).length, n=S.c.length-f; m=n?`${n} 字${f?`，另有 ${f} 个近似字`:''}`:f?`没有完全对上的；${f} 个近似字（错${/^[0-9?]/.test(b)&&S.mode!=='stroke'?'一位':'一笔'}以内）`:'没有这个码'; }
  else { S.c=common; m='常用字（按语料字频），可直接点'; }
  S.hi=0; S.pg=0; $('msg').textContent=m; draw(); echo(); inkRow(); }
function echo(){ const b=S.buf, st=b&&!BYCP.has(b.codePointAt(0))&&(S.mode==='stroke'||S.mode==='all'&&kindOf(b)==='s');
  $('echo').innerHTML=!st?'':[...b].map(c=>{ const k=KEYMAP[S.scheme][c]; if (c==='?'||c==='x') return '<i>?</i>'; if (c==='z'||c==='5') return anyFold; return svg(c==='4'?'Q':SL[31-Math.clz32(k&-k)]); }).join(''); }
const PER=9;
function draw(){ const pages=Math.max(1,Math.ceil(S.c.length/PER)), it=S.c.slice(S.pg*PER,S.pg*PER+PER), pk=pickKeys();
  $('pg').textContent=S.c.length?`${S.pg+1} / ${pages}`:''; $('pp').disabled=S.pg<1; $('pn').disabled=S.pg>=pages-1;
  $('cands').innerHTML=it.map((x,i)=>{ const j=S.pg*PER+i, e=x.e, st=(x.t==='笔画');
    const r=x.rest?(st?[...x.rest].slice(0,6).map(keyOf).join('')+(x.rest.length>6?'…':''):x.rest):'';
    const tag=x.t==='常用'?'':x.t==='笔画'||x.t==='手写'||x.t==='反查'||x.t==='仓颉'?'':x.t==='夏汉'?'夏汉 '+(x.no||''):x.fix?'近似 '+x.fix.slice(0,4):x.t==='Unicode'?e.c.toString(16).toUpperCase():x.t;
    return `<button data-j="${j}" class="${j===S.hi?'on':''}" title="${esc(e.g)}"><kbd>${pk[i]||''}</kbd><span class="tg ${noGlyph(e)?'nf':''}">${noGlyph(e)?esc(e.ids||e.c.toString(16).toUpperCase()):e.ch}</span><small>${esc(gloss(e.g))||'&nbsp;'}</small>${r||tag?`<small class="c">${tag}${r&&x.t!=='Unicode'?(tag?' ':'')+'+'+r:''}</small>`:''}</button>`; }).join('')+(it.length===PER&&S.pg<pages-1?'<button class="more" data-n="1">下一页 ›</button>':'');
  card(); }
const gloss=g=>g.replace(/^\d+\./,'').split(/[；;，,、]/)[0].replace(/^(【[^】]*】).*/,'$1');
function card(){ const x=S.c[S.hi]; if (!x){ $('card').innerHTML=''; return; } const e=x.e, U='U+'+e.c.toString(16).toUpperCase();
  const alt=e.S.slice(1).map(s=>[...s].map(keyOf).join('')).join('，');
  $('card').innerHTML=`<div class="top"><span class="tg big ${noGlyph(e)?'nf':''}">${noGlyph(e)?esc(e.ids||'—'):e.ch}</span><div><p class="u">${U}</p><p>${esc(e.g)||'<span style="color:var(--mut)">无释义数据</span>'}</p></div></div>
<dl><dt>夏汉</dt><dd class="m">${e.L.join('，')||'未收'}${!e.L.length&&e.src?` <span style="font-weight:400;color:var(--mut)">${esc(e.src)}</span>`:''}</dd>
<dt>四角</dt><dd class="m">${e.F.map(f=>f.slice(0,4)+' '+f.slice(4)).join('，')||(e.G.length?'':'—')}${e.G.length?` <span style="color:var(--mut)">韩 ${e.G.map(f=>f.slice(0,4)+' '+f.slice(4)).join('，')}</span>`:''}</dd>
<dt>笔画</dt><dd>${e.S[0]?`<div class="sq">${[...e.S[0]].map(c=>`<span>${svg(c)}${keyOf(c)}</span>`).join('')}</div>`:'—'}${alt?`<span style="color:var(--mut)">也可打 ${alt}</span>`:''}</dd>
${!CFG.modes.includes('cangjie')?'':`<dt>仓颉</dt><dd class="m">${e.K.join('，')||'—'}</dd>
`}<dt>部件</dt><dd class="tg" style="font-size:20px">${esc(e.ids)||'—'}</dd></dl>`; }
function move(d){ const n=S.c.length; if (!n) return; S.hi=Math.max(0,Math.min(n-1,S.hi+d)); S.pg=Math.floor(S.hi/PER); draw(); }
function page(d){ const n=Math.ceil(S.c.length/PER); S.pg=Math.max(0,Math.min(n-1,S.pg+d)); S.hi=S.pg*PER; draw(); }
function snap(){ S.undo.push([out.value,out.selectionStart]); if (S.undo.length>200) S.undo.shift(); }
function put(t){ snap(); out.setRangeText(t,out.selectionStart,out.selectionEnd,'end'); out.scrollTop=out.scrollHeight; save(); }
function commit(j){ const x=S.c[j]; if (!x) return; put(x.e.ch); S.ink=[]; paint(); setBuf(''); focus(); }
function setBuf(v){ S.buf=v; if (code.value!==v) code.value=v; refresh(); }
const focus=()=>{ if (!touch) code.focus({preventScroll:true}); };
function bksp(){ const a=out.selectionStart,b=out.selectionEnd; if (a===b&&!a) return; snap(); const p=a===b?a-([...out.value.slice(0,a)].pop().length):a; out.setRangeText('',p,b,'end'); save(); }

code.addEventListener('input',e=>{ if (e.isComposing) return; take(code.value); });
code.addEventListener('compositionstart',()=>{ $('msg').textContent='中文输入法开着，请先切到英文键盘再打码'; });
code.addEventListener('compositionend',()=>setTimeout(()=>take(code.value)));
function take(v){ const p=S.buf;
  if (v.length===p.length+1&&v.startsWith(p)){ const ch=v.slice(-1).toLowerCase(), act=p||S.ink.length;
    if (ch===' '||ch==='　'){ if (act) commit(S.hi); else { put('　'); setBuf(''); } return; }
    if (act){ const k=pickKeys().indexOf(ch); if (k>=0&&S.c[S.pg*PER+k]) return commit(S.pg*PER+k); if (ch==='-'||ch==='='){ code.value=p; return page(ch==='='?1:-1); } } }
  setBuf(clean(v)); }
code.addEventListener('paste',e=>{ const t=(e.clipboardData||{getData:()=>''}).getData('text'), m=[...t.matchAll(/(?:U\+|\\[ux]\{?|&#x|0x)?(1[78][0-9A-F]{3})(?![0-9A-F])/gi)].map(x=>BYCP.get(parseInt(x[1],16))).filter(Boolean);
  if (m.length>1){ e.preventDefault(); put(m.map(x=>x.ch).join('')); $('msg').textContent=`已把 ${m.length} 个码位转成字`; } });
code.addEventListener('keydown',e=>{ if (e.isComposing||e.ctrlKey||e.metaKey||e.altKey) return; const act=S.buf||S.ink.length, k=e.key;
  if (k==='Enter'){ e.preventDefault(); act?commit(S.hi):put('\n'); }
  else if (k==='Backspace'&&!code.value){ e.preventDefault(); if (S.ink.length){ S.ink.pop(); paint(); refresh(); } else bksp(); }
  else if (k==='Escape'){ if (S.buf) setBuf(''); else { S.ink=[]; paint(); refresh(); } }
  else if (k==='ArrowDown'||k==='ArrowUp'){ e.preventDefault(); move(k==='ArrowDown'?1:-1); }
  else if (k==='PageDown'||k==='PageUp'){ e.preventDefault(); page(k==='PageDown'?1:-1); } });
addEventListener('keydown',e=>{ if (e.target===document.body&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey) code.focus(); });
addEventListener('pointerdown',e=>{ touch=e.pointerType==='touch'; },true);

$('cands').addEventListener('click',e=>{ const b=e.target.closest('button'); if (b) b.dataset.n?page(1):commit(+b.dataset.j); });
$('cands').addEventListener('pointerover',e=>{ const b=e.target.closest('button'); if (b&&b.dataset.j&&e.pointerType==='mouse'&&+b.dataset.j!==S.hi){ S.hi=+b.dataset.j; for (const x of $('cands').children) x.classList.toggle('on',x===b); card(); } });
$('pp').onclick=()=>{page(-1);focus();}; $('pn').onclick=()=>{page(1);focus();};
$('back').onclick=()=>{bksp();focus();}; $('clr').onclick=()=>{ if (out.value){ snap(); out.value=''; save(); } focus(); };
$('undo').onclick=()=>{ const u=S.undo.pop(); if (u){ out.value=u[0]; out.setSelectionRange(u[1],u[1]); save(); } focus(); };
out.addEventListener('input',save);
function copy(t,b){ const ok=()=>{ const o=b.textContent; b.textContent='已复制'; setTimeout(()=>b.textContent=o,1200); }, old=()=>{ const a=document.createElement('textarea'); a.value=t; document.body.append(a); a.select(); try{ document.execCommand('copy')&&ok(); }catch(_){} a.remove(); };
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok,old); else old(); }
$('copy').onclick=e=>copy(out.value,e.currentTarget);
$('copyu').onclick=e=>copy([...out.value].map(c=>c.codePointAt(0)>0xffff?'U+'+c.codePointAt(0).toString(16).toUpperCase():c).join(' '),e.currentTarget);

function keys(){ const K=$('keys'), T=$('kt'), m=S.mode; $('sch').hidden=!(m==='all'||m==='stroke'); const mn=[...SL].every(c=>MY[c]===STROKES[c].key);
  if (m==='all'||m==='stroke'){ T.textContent='笔画键'; K.className='';
    const o=mn?'ABCDQREGFKHIJMLPON':SL;
    K.innerHTML=[...o].map(c=>`<button data-k="${keyOf(c)}">${svg(c)}<span><b>${keyOf(c)}</b><small>${STROKES[c].n}</small></span></button>`).join('')+`<button data-k="z">${anyFold}<span><b>z</b><small>任意折笔</small></span></button><button data-k="x"><svg class="k" viewBox="0 0 100 100"><path d="M30 32C32 8 72 10 70 34C69 52 50 50 50 68M50 88L50 89"/></svg><span><b>x</b><small>任意一笔</small></span></button>`;
    $('tip').textContent='不用打完：打前几笔就会出候选；也可以「前若干笔＋末笔」（五笔以上）。分不清哪种折就打 z，这一笔完全没把握就打 x（? 也行）。错一笔、少一笔或前后颠倒，会列在近似字里。'+(m==='stroke'?'在这一栏还可以只用数字：1 横提、2 竖、3 撇、4 点捺、5 折。':'')+(mn?'横竖撇点捺提用拼音首字母，折笔大多沿用 N4522 的字母。':''); }
  else if (m==='corner'){ T.textContent='四角取形'; K.className='num'; K.innerHTML=CORNER.map(([d,g,t])=>`<button data-k="${d}"><b>${d}</b><small>${g?`<em>${g}</em>`:''}${t}</small></button>`).join('')+'<button data-k="?"><b>?</b><small>这个角拿不准</small></button>';
    $('tip').textContent='顺序：左上、右上、左下、右下，再加两位附角。一笔可以分给两个角；附码取底部两角旁边还剩的笔形，只剩一个就后面补 0，没有就是 00。打四位就够筛，拿不准的角用 ? 代替。取错一个角也不要紧，四位起会把差一位的字列在近似字里。'+''; }
  else if (m==='cangjie'){ T.textContent='仓颉字根'; K.className='cj'; K.innerHTML=Object.entries(CJ).map(([k,g])=>`<button data-k="${k}"><b>${k}</b>${g?`<span class="tg">${g}</span>`:'<small>见字根总图</small>'}</button>`).join('')+'<button data-k="?"><b>?</b><small>任意一码</small></button>';
    $('tip').innerHTML='河崎启刚的方案：先把字拆成字首和字身，再按字根取码，最多打五键，也可以打不截短的全码。重码最少，但要背字根，适合天天打字的人。这里列的是码表里单键对应的部件，不是完整的字根表；字根总图见 <a href="https://github.com/Hulenkius/rime_tangutcjkk">rime_tangutcjkk</a>，练习可以去<a href="https://vistudium.top/tangut/">这里</a>。'; }
  else { T.textContent=m==='lfw'?'编号':'码位'; K.className='num s'; K.innerHTML=[...(m==='lfw'?'1234567890':'0123456789ABCDEF')].map(d=>`<button data-k="${d}"><b>${d}</b></button>`).join('');
    $('tip').textContent=m==='lfw'?'李范文《夏汉字典》2008 年修订本编号，前面的 0 可省。另收 2012 年简明本新增的 6075–6077。':'U+ 可省，开头的 1 也可省。把一串 U+ 码粘贴进编码框，会一次全部转成字。'; }
  $('ex').hidden=m!=='corner';
  code.placeholder=m==='stroke'?'按笔顺打，例：'+[...'DCGCCQ'].map(keyOf).join(''):MODES.find(x=>x[0]===m)[2]; code.inputMode=m==='corner'||m==='lfw'?'numeric':'text'; }
$('keys').addEventListener('click',e=>{ const b=e.target.closest('button'); if (!b) return; let v=S.buf; if (v&&BYCP.has(v.codePointAt(0))) v=''; if (S.mode==='all'&&kindOf(v)!=='s') v=''; setBuf(clean(v+b.dataset.k)); focus(); });
$('sch').onclick=()=>$('rec').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
function setMode(m){ S.mode=m; $('modes').innerHTML=MODES.map(([k,n])=>`<button role="tab" aria-selected="${k===m}" data-m="${k}">${n}</button>`).join(''); keys(); setBuf(clean(S.buf)); save(); }
$('modes').addEventListener('click',e=>{ const b=e.target.closest('button'); if (b){ setMode(b.dataset.m); focus(); } });

// 手写格
const pad=$('pad'), cx=pad.getContext('2d'); let W=0, cur=null;
function paint(){ const d=devicePixelRatio||1; W=pad.clientWidth; if (!W) return; if (pad.width!==Math.round(W*d)){ pad.width=pad.height=Math.round(W*d); } cx.setTransform(d,0,0,d,0,0); cx.clearRect(0,0,W,W);
  const g=getComputedStyle(pad), st=getComputedStyle(document.documentElement); cx.strokeStyle=gridCol(); cx.lineWidth=2; cx.setLineDash([]); cx.strokeRect(1,1,W-2,W-2); cx.lineWidth=1; cx.setLineDash([6,6]); cx.beginPath(); cx.moveTo(W/2,0);cx.lineTo(W/2,W);cx.moveTo(0,W/2);cx.lineTo(W,W/2);cx.moveTo(0,0);cx.lineTo(W,W);cx.moveTo(W,0);cx.lineTo(0,W);cx.stroke(); cx.setLineDash([]);
  cx.strokeStyle=g.color; cx.lineCap=cx.lineJoin='round'; cx.lineWidth=Math.max(5,W*.022);
  for (const s of cur?[...S.ink,cur]:S.ink){ cx.beginPath(); cx.moveTo(s[0][0]*W,s[0][1]*W); if (s.length<2) cx.lineTo(s[0][0]*W+.1,s[0][1]*W); for (let i=1;i<s.length-1;i++) cx.quadraticCurveTo(s[i][0]*W,s[i][1]*W,(s[i][0]+s[i+1][0])/2*W,(s[i][1]+s[i+1][1])/2*W); if (s.length>1){ const q=s[s.length-1]; cx.lineTo(q[0]*W,q[1]*W); } cx.stroke(); }
  if (!S.ink.length&&!cur){ cx.fillStyle=getComputedStyle($('msg')).color; cx.font='15px "PingFang SC","Microsoft YaHei",sans-serif'; cx.textAlign='center'; cx.fillText('在这里手写，写几笔就出候选',W/2,W-16); } }
const probe=document.createElement('i'); probe.style.cssText='position:absolute;visibility:hidden;color:var(--grid)'; document.body.append(probe); const gridCol=()=>getComputedStyle(probe).color;
const at=e=>{ const r=pad.getBoundingClientRect(); return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]; };
pad.addEventListener('pointerdown',e=>{ if (e.button) return; e.preventDefault(); try{pad.setPointerCapture(e.pointerId);}catch(_){} cur=[at(e)]; paint(); });
pad.addEventListener('pointermove',e=>{ if (!cur) return; for (const q of (e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){ const p=at(q), l=cur[cur.length-1]; if (Math.hypot(p[0]-l[0],p[1]-l[1])>.004) cur.push(p); } paint(); });
const up=()=>{ if (!cur) return; if (cur.length<2) cur.push([cur[0][0]+.02,cur[0][1]+.025]); S.ink.push(cur); cur=null; paint(); clearTimeout(up.t); up.t=setTimeout(()=>{ refresh(); focus(); },30); };
pad.addEventListener('pointerup',up); pad.addEventListener('pointercancel',()=>{cur=null;paint();});
$('pu').onclick=()=>{ S.ink.pop(); paint(); refresh(); focus(); }; $('pc').onclick=()=>{ S.ink=[]; paint(); refresh(); focus(); };
function inkRow(){ const n=S.ink.length; if (!n){ $('ink').innerHTML=''; return; } const L=inkLetters(inkStrokes(S.ink.filter(s=>s.length>1)));
  $('ink').innerHTML=[...L].map(svg).join('')+`<button>当笔画码查</button>`; $('ink').lastChild.onclick=()=>{ S.ink=[]; paint(); if (S.mode!=='all'&&S.mode!=='stroke') setMode('stroke'); setBuf([...L].map(keyOf).join('')); focus(); }; }
const padRO=new ResizeObserver(paint); padRO.observe(pad);
const themeMO=new MutationObserver(paint); themeMO.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']}); matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paint);

// 四角例字
$('ex').innerHTML='<summary>例字和容易取错的地方</summary><div><table><tbody>'+CEX.map(([t,l])=>`<tr><th>${t}</th><td>${l.split(' ').map(x=>{ const [c]=x, d=x.slice(c.length); return `<button data-q="${c}"><span class="tg">${c}</span>${d.slice(0,4)}${d[4]?' '+d.slice(4):''}</button>`; }).join('')}</td></tr>`).join('')+'</tbody></table><ul>'+CNO.map(([c,a,b])=>`<li><button data-q="${c}"><span class="tg">${c}</span></button><span>${a}<br>不是 ${b}</span></li>`).join('')+'</ul><p>规则、例字和正误都出自李范文《夏汉字典》的「四角号码检字法」，这里只选了一部分。全文影印见史金波《Tangut Language and Manuscripts》（Brill 2020）第 158–159 页。</p></div>';
$('ex').addEventListener('click',e=>{ const b=e.target.closest('button'); if (!b) return; const q=b.dataset.q; setBuf(BYCP.get(q.codePointAt(0)).F[0]||''); $('modes').scrollIntoView({block:'nearest'}); focus(); });

/*RIME*/

// 启动
loadData($('d-data').textContent); common=[...DB].sort((a,b)=>b.f-a.f).slice(0,180).map(e=>({e,r:0,t:'常用',rest:''}));
try{ saved=JSON.parse(localStorage.getItem(KEY))||{}; }catch(_){}
const start=d=>{ d={...saved,...(d||{})}; if (typeof d.t==='string'&&!out.value) out.value=d.t; out.setSelectionRange(out.value.length,out.value.length); rimeStart(d);  setMode(MODES.some(x=>x[0]===d.m)?d.m:MODES[0][0]); if (d.b) setBuf(clean(d.b)); if (Array.isArray(d.k)&&d.k.length){ S.ink=d.k; paint(); refresh(); } if (!touch) code.focus({preventScroll:true}); };
const b64=$('d-net').textContent.trim(), bin=atob(b64), u8=new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i); loadNet(u8.buffer);
start();
document.fonts?.load('20px TgNew','\u{187F8}').then(r=>{ if (r.length){ hasNew=true; draw(); } }).catch(()=>{});
}
