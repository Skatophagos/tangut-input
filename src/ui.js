// ===== 界面 =====
{
const CFG={"modes": ["all", "mean", "stroke", "part", "corner", "lfw", "cangjie", "uni"], "keys": "mn", "store": "tangut-ime", "han": false, "alt": false, "author": "", "so": "tangutdata（MIT）所收 WG2 N4522 笔画码，按 Unicode 笔画数校过"}; // 各版本的差别都在这里：栏目次序、默认键位、存储名
const $=id=>document.getElementById(id), out=$('out'), code=$('code');
const svg=c=>`<svg class="k" viewBox="0 0 100 100"><path d="M${STROKES[c].p.map(p=>p.join(' ')).join('L')}"/></svg>`;
const anyFold='<svg class="k" viewBox="0 0 100 100"><path d="M12 22L80 22L80 86" stroke-dasharray="2 17"/></svg>';
const MODES=[['all','综合','直接打：字母是笔画，数字是四角或夏汉编号，U 开头是码位'],['stroke','笔画','按笔顺打，例：dpgppn'],['corner','四角','例：2184，拿不准的角打 ?'],['lfw','夏汉','《夏汉字典》编号，例：2344 是 𗼇'],['cangjie','仓颉','西夏文仓颉码，例：sbz 是 𗰗（十）'],['uni','Unicode','例：17F07 或 7F07'],['mean','释义','打意思找字，汉语英语都行，例：月、皇帝、poison'],['part','部件','打部件的头几笔来筛部件，也可以直接在下面点']];
const CORNER=[['1','一 ㇇ 乚','横，包括带钩的'],['2','丨 丿','竖和撇'],['3','丶 ㇏','点和捺'],['4','乂 十 艹','两笔相交，或横上只穿一笔'],['5','扌 丰 卅','一横穿三笔，或一竖穿两三笔'],['6','卌','一横或一竖穿四笔'],['7','厂 冂','一笔转折，或两笔相接成角'],['8','丷 人','八字形和它的变形'],['9','小 灬 川','小字形和它的变形'],['0','','这个笔形前面的角已经用过']];
const CEX=[['一笔可以分给两个角','𗈕1742 𗍤1271'],['两笔凑成的两种笔形，分两个角取','𗄠7121 𗤝2441'],['前面的角用过的笔形，后面取 0','𗀯1041 𗕄9044'],['附码两位','𗠂182222 𗤥294220 𘏷884400']];
const CNO=[['𗐎','右上 7','0'],['𗾂','右上 3','0'],['𗍨','右上 4','0'],['𗎷','左上 4','2'],['𘉉','左上 7','2'],['𘍞','右上 2','1'],['𘂆','左下 7','2'],['𗥹','右上 4','2'],['𘚻','附码 00','22'],['𗪰','附码 27','20'],['𗆳','附码 21','22'],['𗺍','附码 14','24']];
const CJ=/*CJKEYS*/;
{ const M=new Map(MODES.map(m=>[m[0],m])); MODES.splice(0,9,...CFG.modes.map(k=>M.get(k))); }
const S={buf:'',mode:CFG.modes[0],scheme:'my',c:[],hi:0,pg:0,ink:[],undo:[],sel:[],n:'',res:null,pal:[],view:null};
let touch=matchMedia('(pointer:coarse)').matches, saved={};
const keyOf=l=>MY[l]; // 笔画 → 键，可在「配一套自己的 Rime」里改
let MY={}; const KEY=CFG.store;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let hasNew=false; const noGlyph=e=>!hasNew&&(e.c>=0x187F8&&e.c<=0x187FF||e.c>=0x18D09);
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify({t:out.value,m:S.mode,y:MY,r:R})); }catch(_){} };

// 选字键随打码方式而变
function pickKeys(){ const b=S.buf, tq=b&&BYCP.has(b.codePointAt(0)); if (S.mode==='part'&&!tq) return b?'':S.c.length?'123456789':'';
  if (!b) return S.ink.length?'123456789':'';
  if (tq||S.mode==='mean') return '123456789';
  if (S.mode==='cangjie') return '123456789'; if (S.mode==='uni') return ''; if (S.mode==='corner'||S.mode==='lfw') return 'abcdefghi';
  const k=kindOf(b); return k==='u'?'':k==='d'?'abcdefghi':'123456789'; }
function clean(v){ v=v.replace(/？/g,'?').replace(/[\uff01-\uff5e]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0));
  if ([...v].some(c=>BYCP.has(c.codePointAt(0)))) return [...v].filter(c=>BYCP.has(c.codePointAt(0))).join('');
  if (S.mode==='mean') return v.replace(/^\s+/,'').replace(/\s+/g,' ').slice(0,60);
  v=v.replace(/\s/g,''); if (S.mode==='all'&&HASINFO&&HAN.test(v)) return [...v].filter(c=>HAN.test(c)).join('').slice(0,24);
  if (S.mode==='part') return [...v.toLowerCase()].filter(c=>KEYMAP[S.scheme][c]&&!/[1-5]/.test(c)).join('');
  const st=()=>[...v.toLowerCase()].filter(c=>KEYMAP[S.scheme][c]).join('');
  if (S.mode==='uni') return v.toUpperCase().replace(/[^0-9A-FU+]/g,''); if (S.mode==='corner') return v.replace(/[^0-9?]/g,'').slice(0,6); if (S.mode==='lfw') return v.replace(/\D/g,'').slice(0,4);
  if (S.mode==='cangjie') return v.toLowerCase().replace(/[^a-z?]/g,'').slice(0,20);
  if (S.mode==='stroke') return /^[1-5]/.test(v)?v.replace(/[^1-5?]/g,''):st().replace(/[1-5]/g,'');
  const k=kindOf(v); return k==='u'?v.toUpperCase().replace(/[^0-9A-FU+]/g,''):k==='d'?v.replace(/[^0-9?]/g,'').slice(0,6):st().replace(/[1-5]/g,''); }

let common=[];
function refresh(){
  const b=S.buf, ink=S.ink.length>0, tq=b&&BYCP.has(b.codePointAt(0)), part=S.mode==='part'&&!tq, N=part?parseN(S.n):null, filt=part&&(S.sel.length>0||!!N); let m='';
  S.view=null; S.res=filt?findParts(S.sel,N?N[0]:0,N?N[1]:0):null;
  if (ink){ let lim=null; if (part?filt:b) lim=new Set((part?S.res:lookup(b,S.mode,S.scheme)).filter(x=>x.r<3&&!x.w).map(x=>x.e));
    S.c=recognise(S.ink,lim).slice(0,90).map(x=>({e:x.e,t:lim?'手写＋码':'手写',rest:''})); m=!lim?'手写识别，最像的在前':part?`手写，限定部件和笔画数：${lim.size} 字中排序`:`手写，限定编码 ${b}：${lim.size} 字中排序`; if (!S.c.length) m=part?'没有同时符合部件、笔画数和手写的字':'没有同时符合编码和手写的字，试试清掉编码'; }
  else if (part){ S.c=S.res||[]; const rd=S.c.filter(x=>!x.r).length; m=!filt?(b?'按数字选部件':'先点部件，或者填总笔画数；两样可以只用一样'):S.c.length?`${S.c.length} 字${rd&&rd<S.c.length?`，其中 ${rd} 字有字典拿它当部首（排在前面）`:''}，笔画少的在前`:'没有这样的字'; }
  else if (b){ S.c=lookup(b,S.mode,S.scheme);
    if (S.c.length&&(S.c[0].t==='逐词'||S.c[0].hit!=null)){ const w=S.c.filter(x=>x.w).length, c=S.c.length-w; m=S.c[0].t==='逐词'&&S.c.length===1?'整个词没查到。这是逐词对译，语序没有调，只能当线索':`${c} 字${w?`，${w} 个词语`:''}${S.c.length>=270?'（只列前 270 个）':''}，意思最贴的在前`; }
    else if (!S.c.length&&!tq&&(S.mode==='mean'||kindOf(b)==='m')) m=HASINFO?'没有查到这个意思，换个说法试试':'这个版本没有释义数据';
    else { const f=S.c.filter(x=>x.r>=3).length, n=S.c.length-f; m=n?`${n} 字${f?`，另有 ${f} 个近似字`:''}`:f?`没有完全对上的；${f} 个近似字（错${/^[0-9?]/.test(b)&&S.mode!=='stroke'?'一位':'一笔'}以内）`:'没有这个码'; } }
  else { S.c=common; m='常用字（按语料字频），可直接点'; }
  S.hi=0; S.pg=0; $('msg').textContent=m; if (S.mode==='part') pal(); draw(); echo(); inkRow(); }
function echo(){ const b=S.buf, st=b&&!BYCP.has(b.codePointAt(0))&&(S.mode==='stroke'||S.mode==='part'||S.mode==='all'&&kindOf(b)==='s');
  $('echo').innerHTML=!st?'':[...b].map(c=>{ const k=KEYMAP[S.scheme][c]; if (c==='?'||c==='x') return '<i>?</i>'; if (c==='z'||c==='5') return anyFold; return svg(c==='4'?'Q':SL[31-Math.clz32(k&-k)]); }).join(''); }
const PER=9;
function draw(){ const pages=Math.max(1,Math.ceil(S.c.length/PER)), it=S.c.slice(S.pg*PER,S.pg*PER+PER), pk=pickKeys();
  $('pg').textContent=S.c.length?`${S.pg+1} / ${pages}`:''; $('pp').disabled=S.pg<1; $('pn').disabled=S.pg>=pages-1;
  $('cands').innerHTML=it.map((x,i)=>{ const j=S.pg*PER+i, e=x.e, st=(x.t==='笔画'), w=x.w;
    const r=x.rest?(st?[...x.rest].slice(0,6).map(keyOf).join('')+(x.rest.length>6?'…':''):x.rest):'';
    const tag=w?(x.t==='逐词'?'逐词对译':''):x.t==='部件'?e.n+'画'+(x.r?'':' 部首'):x.t==='释义'?(x.hit&&x.hit.startsWith('音 ')?'音译':x.hit&&x.hit.startsWith('类林 ')?'类林':''):x.t==='常用'?'':x.t==='笔画'||x.t==='手写'||x.t==='反查'||x.t==='仓颉'?'':x.t==='夏汉'?'夏汉 '+(x.no||''):x.fix?'近似 '+x.fix.slice(0,4):x.t==='Unicode'?e.c.toString(16).toUpperCase():x.t;
    if (w) return `<button data-j="${j}" class="${j===S.hi?'on':''}" title="${esc(w.c+' '+w.e)}"><kbd>${pk[i]||''}</kbd><span class="tg wd w${Math.min(5,[...w.t].length)}">${w.t}</span><small>${esc(w.c||w.e)||'&nbsp;'}</small>${tag?`<small class="c">${tag}</small>`:''}</button>`;
    const hit=x.t==='释义'&&x.hit?x.hit.replace(/^(音|类林) /,''):'';
    return `<button data-j="${j}" class="${j===S.hi?'on':''}" title="${esc(e.g)}"><kbd>${pk[i]||''}</kbd><span class="tg ${noGlyph(e)?'nf':''}">${noGlyph(e)?esc(e.ids||e.c.toString(16).toUpperCase()):e.ch}</span><small>${esc(hit||gloss(e.g))||'&nbsp;'}</small>${r||tag?`<small class="c">${tag}${r&&x.t!=='Unicode'?(tag?' ':'')+'+'+r:''}</small>`:''}</button>`; }).join('')+(it.length===PER&&S.pg<pages-1?'<button class="more" data-n="1">下一页 ›</button>':'');
  card(); }
const gloss=g=>g.replace(/^\d+\./,'').split(/[；;，,、]/)[0].replace(/^(【[^】]*】).*/,'$1');
const ZJ=$('zjb');
function card(){ const x=S.view?{e:S.view}:S.c[S.hi]; if (!x){ $('card').innerHTML=''; if (ZJ) ZJ.innerHTML='<p class="mut">打出或点一个字，这里列出它的释义、拟音、音韵地位、字形和词语。</p>'; return; }
  if (x.w){ const w=x.w, lf=w.cs.map(e=>e.wk&&e.wk.lf||'?').join(' ');
    $('card').innerHTML=`<p class="tg wbig">${w.t}</p><p>${esc(w.c)}</p>${w.e?`<p class="mut">${esc(w.e)}</p>`:''}${/[^? ]/.test(lf)?`<p class="mut">李范文 2008：<span class="ipa">${esc(lf)}</span></p>`:''}${w.seg?`<p class="mut">逐词对译：${w.seg.map(([s,y])=>esc(s)+' → <span class="tg">'+(y.t||y.ch)+'</span>').join('，')}。西夏语的宾语在动词前，修饰语常在后面，语序要自己调。</p>`:''}<p class="wc">${w.cs.map(e=>`<button class="tc tg" data-c="${e.c}" title="${esc(e.g)}">${e.ch}</button><small>${esc(gloss(e.g))}</small>`).join('')}</p>`;
    if (ZJ) ZJ.innerHTML='<p class="mut">这是词语。点字卡里的单字，这里列出那个字的解释。</p>'; return; }
  const e=x.e, U='U+'+e.c.toString(16).toUpperCase();
  const alt=e.S.slice(1).map(s=>[...s].map(keyOf).join('')).join('，');
  $('card').innerHTML=`<div class="top"><span class="tg big ${noGlyph(e)?'nf':''}">${noGlyph(e)?esc(e.ids||'—'):e.ch}</span><div><p class="u">${U}</p><p>${esc(e.g)||'<span style="color:var(--mut)">无释义数据</span>'}</p></div></div>
<dl><dt>夏汉</dt><dd class="m">${e.L.join('，')||'未收'}${!e.L.length&&e.src?` <span style="font-weight:400;color:var(--mut)">${esc(e.src)}</span>`:''}</dd>
<dt>四角</dt><dd class="m">${e.F.map(f=>f.slice(0,4)+' '+f.slice(4)).join('，')||(e.G.length?'':'—')}${e.G.length?` <span style="color:var(--mut)">韩 ${e.G.map(f=>f.slice(0,4)+' '+f.slice(4)).join('，')}</span>`:''}</dd>
<dt>笔画</dt><dd>${e.S[0]?`<div class="sq">${[...e.S[0]].map(c=>`<span>${svg(c)}${keyOf(c)}</span>`).join('')}</div>`:'—'}${alt?`<span style="color:var(--mut)">也可打 ${alt}</span>`:''}</dd>
${!CFG.modes.includes('cangjie')?'':`<dt>仓颉</dt><dd class="m">${e.K.join('，')||'—'}</dd>
`}<dt>部件</dt><dd>${e.ids?pcs(e.ids):'—'}</dd></dl>${ZJ&&HASINFO?`<p class="cz">${S.view?`<button class="go" data-put="${e.ch}">打这个字</button>`:''}<a href="#zj">完整解释 ↓</a></p>`:''}`;
  if (ZJ) ZJ.innerHTML=zj(e); }
function move(d){ const n=S.c.length; if (!n) return; S.view=null; S.hi=Math.max(0,Math.min(n-1,S.hi+d)); S.pg=Math.floor(S.hi/PER); draw(); }
function page(d){ const n=Math.ceil(S.c.length/PER); S.view=null; S.pg=Math.max(0,Math.min(n-1,S.pg+d)); S.hi=S.pg*PER; draw(); }
function snap(){ S.undo.push([out.value,out.selectionStart]); if (S.undo.length>200) S.undo.shift(); }
function put(t){ snap(); out.setRangeText(t,out.selectionStart,out.selectionEnd,'end'); out.scrollTop=out.scrollHeight; save(); }
function commit(j){ const x=S.c[j]; if (!x) return; put(x.w?x.w.t:x.e.ch); S.ink=[]; paint(); clearPart(); setBuf(''); if (!x.w&&HASINFO) view(x.e); focus(); }
function setBuf(v){ S.buf=v; if (code.value!==v) code.value=v; refresh(); }
const focus=()=>{ if (!touch) code.focus({preventScroll:true}); };
function bksp(){ const a=out.selectionStart,b=out.selectionEnd; if (a===b&&!a) return; snap(); const p=a===b?a-([...out.value.slice(0,a)].pop().length):a; out.setRangeText('',p,b,'end'); save(); }

code.addEventListener('input',e=>{ if (e.isComposing) return; take(code.value); });
code.addEventListener('compositionstart',()=>{ if (S.mode!=='mean') $('msg').textContent=S.mode==='all'&&HASINFO?'中文输入法开着：打出的汉字会按意思查；要打笔画请先切到英文键盘':'中文输入法开着，请先切到英文键盘再打码'; });
code.addEventListener('compositionend',()=>setTimeout(()=>take(code.value)));
function take(v){ const p=S.buf, tq=p&&BYCP.has(p.codePointAt(0)), part=S.mode==='part'&&!tq, eng=!tq&&S.mode==='mean'&&/[a-z]/i.test(p);
  if (v.length===p.length+1&&v.startsWith(p)){ const ch=v.slice(-1).toLowerCase(), act=p||S.ink.length||part&&S.c.length;
    if (ch===' '||ch==='　'){ if (eng) return setBuf(clean(v)); if (part&&p){ code.value=p; return; } if (act) commit(S.hi); else { put('　'); setBuf(''); } return; }
    if (part&&p&&/[1-9]/.test(ch)){ const it=S.pal[+ch-1]; code.value=p; if (it) addChip(it.p.ch); return; }
    if (act){ const k=pickKeys().indexOf(ch); if (k>=0&&S.c[S.pg*PER+k]) return commit(S.pg*PER+k); if ((ch==='-'||ch==='=')&&!eng){ code.value=p; return page(ch==='='?1:-1); } } }
  setBuf(clean(v)); }
code.addEventListener('paste',e=>{ const t=(e.clipboardData||{getData:()=>''}).getData('text'), m=[...t.matchAll(/(?:U\+|\\[ux]\{?|&#x|0x)?(1[78][0-9A-F]{3})(?![0-9A-F])/gi)].map(x=>BYCP.get(parseInt(x[1],16))).filter(Boolean);
  if (m.length>1){ e.preventDefault(); put(m.map(x=>x.ch).join('')); $('msg').textContent=`已把 ${m.length} 个码位转成字`; } });
code.addEventListener('keydown',e=>{ if (e.isComposing||e.ctrlKey||e.metaKey||e.altKey) return; const part=S.mode==='part', pf=part&&(S.sel.length||S.n), act=part?S.c.length&&!(S.buf&&!BYCP.has(S.buf.codePointAt(0))):S.buf||S.ink.length, k=e.key;
  if (k==='Enter'){ e.preventDefault(); if (act) commit(S.hi); else if (part&&S.buf){ if (S.pal[0]) addChip(S.pal[0].p.ch); } else put('\n'); }
  else if (k==='Backspace'&&!code.value){ e.preventDefault(); if (S.ink.length){ S.ink.pop(); paint(); refresh(); } else if (part&&S.sel.length){ S.sel.pop(); refresh(); } else bksp(); }
  else if (k==='Escape'){ if (S.buf) setBuf(''); else if (S.ink.length){ S.ink=[]; paint(); refresh(); } else if (pf){ clearPart(); refresh(); } }
  else if (k==='ArrowDown'||k==='ArrowUp'){ e.preventDefault(); move(k==='ArrowDown'?1:-1); }
  else if (k==='PageDown'||k==='PageUp'){ e.preventDefault(); page(k==='PageDown'?1:-1); } });
addEventListener('keydown',e=>{ if (e.target===document.body&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey) code.focus(); });
addEventListener('pointerdown',e=>{ touch=e.pointerType==='touch'; },true);

$('cands').addEventListener('click',e=>{ const b=e.target.closest('button'); if (b) b.dataset.n?page(1):commit(+b.dataset.j); });
$('cands').addEventListener('pointerover',e=>{ const b=e.target.closest('button'); if (b&&b.dataset.j&&e.pointerType==='mouse'&&(+b.dataset.j!==S.hi||S.view)){ S.hi=+b.dataset.j; S.view=null; for (const x of $('cands').children) x.classList.toggle('on',x===b); card(); } });
$('pp').onclick=()=>{page(-1);focus();}; $('pn').onclick=()=>{page(1);focus();};
$('back').onclick=()=>{bksp();focus();}; $('clr').onclick=()=>{ if (out.value){ snap(); out.value=''; save(); } focus(); };
$('undo').onclick=()=>{ const u=S.undo.pop(); if (u){ out.value=u[0]; out.setSelectionRange(u[1],u[1]); save(); } focus(); };
out.addEventListener('input',save);
function copy(t,b){ const ok=()=>{ const o=b.textContent; b.textContent='已复制'; setTimeout(()=>b.textContent=o,1200); }, old=()=>{ const a=document.createElement('textarea'); a.value=t; document.body.append(a); a.select(); try{ document.execCommand('copy')&&ok(); }catch(_){} a.remove(); };
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok,old); else old(); }
$('copy').onclick=e=>copy(out.value,e.currentTarget);
$('copyu').onclick=e=>copy([...out.value].map(c=>c.codePointAt(0)>0xffff?'U+'+c.codePointAt(0).toString(16).toUpperCase():c).join(' '),e.currentTarget);

function keys(){ const K=$('keys'), T=$('kt'), m=S.mode; $('sch').hidden=!(m==='all'||m==='stroke'||m==='part'); const mn=[...SL].every(c=>MY[c]===STROKES[c].key);
  if (m==='all'||m==='stroke'||m==='part'){ T.textContent=m==='part'?'部件（点一下选中，可以选几个）':'笔画键'; K.className='';
    const o=mn?'ABCDQREGFKHIJMLPON':SL;
    K.innerHTML=[...o].map(c=>`<button data-k="${keyOf(c)}">${svg(c)}<span><b>${keyOf(c)}</b><small>${STROKES[c].n}</small></span></button>`).join('')+`<button data-k="z">${anyFold}<span><b>z</b><small>任意折笔</small></span></button><button data-k="x"><svg class="k" viewBox="0 0 100 100"><path d="M30 32C32 8 72 10 70 34C69 52 50 50 50 68M50 88L50 89"/></svg><span><b>x</b><small>任意一笔</small></span></button>`;
    $('tip').textContent='不用打完：打前几笔就会出候选；也可以「前若干笔＋末笔」（五笔以上）。分不清哪种折就打 z，这一笔完全没把握就打 x（? 也行）。错一笔、少一笔或前后颠倒，会列在近似字里。'+(m==='stroke'?'在这一栏还可以只用数字：1 横提、2 竖、3 撇、4 点捺、5 折。':'')+(mn?'横竖撇点捺提用拼音首字母，折笔大多沿用 N4522 的字母。':'');
    if (m==='part') $('tip').textContent='部件和总笔画数，两样只用一样也行。部件下面的数字是用到它的字数。有字典拿所选部件当部首的字排在前面。字卡和字解里的部件也能点，直接找含有它的字。手写可以和部件、笔画数叠加。'; }
  else if (m==='corner'){ T.textContent='四角取形'; K.className='num'; K.innerHTML=CORNER.map(([d,g,t])=>`<button data-k="${d}"><b>${d}</b><small>${g?`<em>${g}</em>`:''}${t}</small></button>`).join('')+'<button data-k="?"><b>?</b><small>这个角拿不准</small></button>';
    $('tip').textContent='顺序：左上、右上、左下、右下，再加两位附角。一笔可以分给两个角；附码取底部两角旁边还剩的笔形，只剩一个就后面补 0，没有就是 00。打四位就够筛，拿不准的角用 ? 代替。取错一个角也不要紧，四位起会把差一位的字列在近似字里。'+''; }
  else if (m==='mean'){ T.textContent='按意思找'; K.className='mq'; K.innerHTML=['天','地','人','日','月','水','火','佛','皇帝','牦牛','大白高国','不','moon','horse'].map(q=>`<button data-q="${q}">${q}</button>`).join('');
    $('tip').textContent='打汉语（简体繁体都行）或英语的意思，字和词语都会出来，选中词语就整个打进去。【】里的音译字也查得到，比如打「怛」。整个词查不到时，会给一个逐词对译：语序没有调，只能当线索。英语查询里空格就是空格，用回车或数字选字。在「综合」栏里直接打汉字，也是按意思查。'; }
  else if (m==='cangjie'){ T.textContent='仓颉字根'; K.className='cj'; K.innerHTML=Object.entries(CJ).map(([k,g])=>`<button data-k="${k}"><b>${k}</b>${g?`<span class="tg">${g}</span>`:'<small>见字根总图</small>'}</button>`).join('')+'<button data-k="?"><b>?</b><small>任意一码</small></button>';
    $('tip').innerHTML='河崎启刚的方案：先把字拆成字首和字身，再按字根取码，最多打五键，也可以打不截短的全码。重码最少，但要背字根，适合天天打字的人。这里列的是码表里单键对应的部件，不是完整的字根表；字根总图见 <a href="https://github.com/Hulenkius/rime_tangutcjkk">rime_tangutcjkk</a>，练习可以去<a href="https://vistudium.top/tangut/">这里</a>。'; }
  else { T.textContent=m==='lfw'?'编号':'码位'; K.className='num s'; K.innerHTML=[...(m==='lfw'?'1234567890':'0123456789ABCDEF')].map(d=>`<button data-k="${d}"><b>${d}</b></button>`).join('');
    $('tip').textContent=m==='lfw'?'李范文《夏汉字典》2008 年修订本编号，前面的 0 可省。另收 2012 年简明本新增的 6075–6077。':'U+ 可省，开头的 1 也可省。把一串 U+ 码粘贴进编码框，会一次全部转成字。'; }
  $('ex').hidden=m!=='corner'; if ($('pt')){ $('pt').hidden=$('pf').hidden=m!=='part'; }
  code.placeholder=m==='stroke'?'按笔顺打，例：'+[...'DCGCCQ'].map(keyOf).join(''):MODES.find(x=>x[0]===m)[2]; code.inputMode=m==='corner'||m==='lfw'?'numeric':'text'; }
$('keys').addEventListener('click',e=>{ const b=e.target.closest('button'); if (!b) return; if (b.dataset.q!=null){ setBuf(b.dataset.q); focus(); return; } let v=S.buf; if (v&&BYCP.has(v.codePointAt(0))) v=''; if (S.mode==='all'&&kindOf(v)!=='s') v=''; setBuf(clean(v+b.dataset.k)); focus(); });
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
// ===== 部件和笔画数 =====
const parseN=s=>{ const m=/^\s*(\d{1,2})\s*(?:[-–~～到至]\s*(\d{1,2}))?\s*$/.exec(s||''); if (!m) return null; const a=+m[1], b=m[2]?+m[2]:a; return a&&b>=a?[a,b]:null; };
function pal(){ const b=S.buf&&!BYCP.has(S.buf.codePointAt(0))?S.buf:''; S.pal=palette(b,S.scheme,S.res,S.sel);
  $('chips').innerHTML=S.sel.map(c=>`<button data-x="${c}" title="去掉这个部件"><span class="tg">${c}</span> ×</button>`).join('')||'<i>还没选</i>';
  let h='', last=-1; S.pal.forEach((x,i)=>{ if (x.p.n!==last){ h+=(last>=0?'</div>':'')+`<h4>${x.p.n?x.p.n+' 画':'笔数不详'}</h4><div>`; last=x.p.n; }
    h+=`<button data-p="${x.p.ch}" title="${x.u} 字">${b&&i<9?`<kbd>${i+1}</kbd>`:''}<span class="tg">${x.p.ch}</span><small>${x.u}</small></button>`; });
  $('pal').innerHTML=h?h+'</div>':'<p>没有符合的部件。'+(b?'少打几笔试试。':'')+'</p>'; if (b) $('pal').scrollTop=0; }
function addChip(c){ if (!S.sel.includes(c)) S.sel.push(c); if (S.buf) setBuf(''); else refresh(); }
function clearPart(){ S.sel=[]; S.n=''; if ($('pcnt')) $('pcnt').value=''; }
function toPart(c){ if (S.mode!=='part'){ clearPart(); S.buf=''; code.value=''; setMode('part'); } S.ink=[]; paint(); addChip(c); $('modes').scrollIntoView({block:'nearest'}); focus(); }
if ($('pt')){
  $('pal').addEventListener('click',e=>{ const b=e.target.closest('button'); if (b){ addChip(b.dataset.p); focus(); } });
  $('chips').addEventListener('click',e=>{ const b=e.target.closest('button'); if (b){ S.sel=S.sel.filter(x=>x!==b.dataset.x); refresh(); focus(); } });
  $('pcnt').addEventListener('input',e=>{ S.n=e.target.value; e.target.classList.toggle('bad',!!S.n.trim()&&!parseN(S.n)); refresh(); });
  $('pcnt').addEventListener('keydown',e=>{ if (e.key==='Enter'){ e.preventDefault(); code.focus(); } });
  $('pclr').onclick=()=>{ clearPart(); setBuf(''); refresh(); focus(); }; }

// ===== 字解 =====
const TYN={'Ⅰ':'重唇音','Ⅱ':'轻唇音','Ⅲ':'舌头音','Ⅳ':'舌上音','Ⅴ':'牙音','Ⅵ':'齿头音','Ⅶ':'正齿音','Ⅷ':'喉音','Ⅸ':'来日音'}, DENG={I:'一',II:'二',III:'三',IV:'四'}, TONE={1:'平声',2:'上声'};
const tcs=s=>[...s].map(c=>{ const e=BYCP.get(c.codePointAt(0)); return e?`<button class="tc tg" data-c="${e.c}" title="${esc(e.g)}">${c}</button>`:esc(c); }).join('');
const IDC={'⿰':'M8 1.5v13','⿱':'M1.5 8h13','⿲':'M5.8 1.5v13M10.2 1.5v13','⿳':'M1.5 5.8h13M1.5 10.2h13','⿴':'M5 5h6v6h-6z','⿵':'M5 14.5v-9h6v9','⿶':'M5 1.5v9h6v-9','⿷':'M14.5 5h-9v6h9','⿸':'M5 14.5v-9.5h9.5','⿹':'M1.5 5h9.5v9.5','⿺':'M5 1.5v9.5h9.5'};
const pcs=s=>[...s].map(c=>PBY.has(c)?`<button class="pc tg" data-p="${c}" title="找含有这个部件的字">${c}</button>`:c==='⿻'?'<svg class="idc" viewBox="0 0 16 16" aria-label="⿻"><path d="M1.5 1.5h9v9h-9zM5.5 5.5h9v9h-9z"/></svg>':IDC[c]?`<svg class="idc" viewBox="0 0 16 16" aria-label="${c}"><path d="M1.5 1.5h13v13h-13z${IDC[c]}"/></svg>`:esc(c)).join('');
function zj(e){ const U='U+'+e.c.toString(16).toUpperCase(), row=(k,v)=>v?`<dt>${k}</dt><dd>${v}</dd>`:'', many=e.info.length>1, sub=i=>many?`<p class="sub">《夏汉字典》${esc(i.lfw)} 号</p>`:'';
  let h=`<div class="zh"><span class="tg big ${noGlyph(e)?'nf':''}">${noGlyph(e)?esc(e.ids||'—'):e.ch}</span><div><p class="u">${U}</p><p>${e.L.length?'《夏汉字典》'+e.L.join('、')+' 号':'《夏汉字典》未收'+(e.src?'（'+esc(e.src)+'）':'')}${e.n?'　'+e.n+' 画':''}${e.rad?'　部首 '+pcs(e.rad):''}</p><p class="zb"><button class="go" data-put="${e.ch}">打这个字</button><a href="https://en.wiktionary.org/wiki/${encodeURIComponent(e.ch)}" target="_blank" rel="noopener">维基词典</a></p></div></div>`;
  // 释义
  let g=''; for (const i of e.info) g+=sub(i)+(i.cn?`<p><b>汉</b>${esc(i.cn)}</p>`:'')+(i.en?`<p><b>英</b>${esc(i.en)}</p>`:'')
    +(i.xg?`<p><b>夏汉</b>${esc(i.xg)}</p>`:i.pos||i.gs?`<p><b>夏汉</b>${esc([i.pos,i.gs].filter(Boolean).join('：'))}</p>`:'');
  if (!e.info.length&&e.g) g+=`<p><b>汉</b>${esc(e.g)}</p>`;
  if (e.wk&&(e.wk.en.length||e.wk.ja.length||e.wk.zh.length)) g+=`<p class="sub">维基词典</p>`+(e.wk.zh.length?`<p><b>汉</b>${esc(e.wk.zh.join('；'))}</p>`:'')+(e.wk.en.length?`<p><b>英</b>${esc(e.wk.en.join(' | '))}</p>`:'')+(e.wk.ja.length?`<p><b>日</b>${esc(e.wk.ja.join('；'))}</p>`:'');
  if (e.ll) g+=`<p class="sub">《类林》里对译的汉字（次数）</p><p>${e.ll.map(([c,n])=>esc(c)+'<small> '+n+'</small>').join('　')}</p>`;
  h+=`<div class="zc"><h3>释义</h3>${g||'<p class="mut">没有释义数据</p>'}</div>`;
  // 读音
  let r=''; const v=x=>x?`<span class="ipa">${esc(x)}</span>`:'', lf=e.wk&&e.wk.lf?row('李范文 2008',v(e.wk.lf)):''; if (lf&&!e.info.length) r+=`<dl>${lf}</dl>`;
  for (const i of e.info){ r+=sub(i)+'<dl>'+(i===e.info[0]?lf:'')+row('龚勋',v(i.gx))+row('龚煌城',v(i.ghc))+row('克恰诺夫 2006',v(i.rd[0]))+row('三宅 2019',v(i.rd[1]))+row('西田 1966',v(i.rd[2]))+row('索弗罗诺夫 1968',v(i.rd[3]))+'</dl>'; }
  if (e.tb) r+=`<dl>${row('藏文注音',e.tb.map(([t,w])=>`${esc(t)} <span class="ipa">${esc(w)}</span>`).join('，'))}</dl>`;
  h+=`<div class="zc"><h3>拟音</h3>${r.replace(/<dl><\/dl>/g,'')||'<p class="mut">没有拟音数据</p>'}</div>`;
  // 音韵
  let y=''; for (const i of e.info){ const [ty,dg,rc,tn,rn]=i.ph, same=ty&&+i.ty[0]?(TYG.get(ty+'-'+i.ty[0])||[]).filter(x=>x!==e):[];
    y+=sub(i)+'<dl>'+row('声类',ty?`${ty} ${TYN[ty]||''}`:'')+row('韵',rn&&TONE[tn]?`${TONE[tn]}第 ${+rn} 韵${rc?`（韵类 ${+rc}${DENG[dg]?'，'+DENG[dg]+'等':''}）`:''}`:rc?`韵类 ${+rc}`:'')
      +row('《同音》',[+i.ty[0]?`第 ${+i.ty[0]} 组`:'',i.ty[1]?'新版 '+esc(i.ty[1]):'',i.ty[2]?'旧版 '+esc(i.ty[2]):''].filter(Boolean).join('，'))
      +row('《文海》',[i.wh[0]?esc(i.wh[0]):'',i.wh[1]?'反切 '+tcs(i.wh[1]):''].filter(Boolean).join('　'))+row('《文海宝韵》',esc(i.wh[2]))
      +row('《合编》',[i.hb[0]?esc(i.hb[0]):'',i.hb[1]?'反切 '+tcs(i.hb[1]):'',i.hb[2]?'又 '+tcs(i.hb[2]):''].filter(Boolean).join('　'))
      +row('同音字',same.length?same.slice(0,36).map(x=>tcs(x.ch)).join('')+(same.length>36?` 等 ${same.length} 字`:''):'')+'</dl>'; }
  h+=`<div class="zc"><h3>音韵地位</h3>${y.replace(/<dl><\/dl>/g,'')||'<p class="mut">没有数据</p>'}</div>`;
  // 字形
  const R=new Map(), ra=(c,s)=>{ if (c){ if (!R.has(c)) R.set(c,[]); if (!R.get(c).includes(s)) R.get(c).push(s); } }; ra(e.rad,'Unicode'); for (const i of e.info){ ra(i.rad[0],'夏汉字典'); ra(i.rad[1],'西夏文词典'); ra(i.rad[2],'夏俄英汉词典'); }
  h+=`<div class="zc"><h3>字形</h3><dl>${row('结构',e.ids?pcs(e.ids):'')}${row('细部件',e.pr?pcs(e.pr):'')}${row('部首',[...R].map(([c,s])=>'<span class="rr">'+pcs(c)+'<small>'+s.join('、')+'</small></span>').join(''))}${row('笔画',e.n?e.n+' 画'+(e.S[0]?'　<span class="m">'+[...e.S[0]].map(keyOf).join('')+'</span>':''):'')}${row('四角',e.F.map(f=>f.slice(0,4)+' '+f.slice(4)).join('，'))}${!CFG.modes.includes('cangjie')?'':row('仓颉',e.K.join('，'))}</dl></div>`;
  // 出处
  let n=''; for (const i of e.info){ const cd=/^(\d+)\.(\d+)\.(\d+)$/.exec(i.cd);
    n+='<dl>'+row('李范文《夏汉字典》',i.lfw?esc(i.lfw)+' 号':'')+row('韩小忙《西夏文词典》',[cd?`第 ${cd[1]} 册第 ${cd[2]} 页第 ${cd[3]} 个字头`:esc(i.cd),i.no[3]?'序号 '+esc(i.no[3]):''].filter(Boolean).join('，'))+row('克恰诺夫 2006',[i.no[0],i.no[4]?'词典序号 '+i.no[4]:''].filter(Boolean).map(esc).join('，'))+row('索弗罗诺夫 1968',esc(i.no[1]))+row('西田龙雄 1966',esc(i.no[2]))+'</dl>'; }
  if (n.replace(/<dl><\/dl>/g,'')) h+=`<div class="zc"><h3>各家字典里的位置</h3>${n.replace(/<dl><\/dl>/g,'')}</div>`;
  // 词语
  const W=(WBY.get(e)||[]).slice().sort((a,b)=>(a.t.startsWith(e.ch)?0:1)-(b.t.startsWith(e.ch)?0:1)||[...a.t].length-[...b.t].length||b.f-a.f||a.i-b.i);
  if (W.length){ const li=w=>`<li><button data-put="${w.t}" title="打进输入框"><span class="tg">${w.t}</span><span>${esc(w.c)}<small> ${esc(w.e)}</small></span></button></li>`;
    h+=`<div class="zc" id="zjw"><h3>含这个字的词语（${W.length}）</h3><ul>${W.slice(0,24).map(li).join('')}</ul>${W.length>24?`<details><summary>其余 ${W.length-24} 个</summary><ul>${W.slice(24,400).map(li).join('')}</ul></details>`:''}</div>`; }
  return h; }
function view(e){ S.view=e; card(); }
function onRef(ev){ const b=ev.target.closest('button'); if (!b) return false;
  if (b.dataset.c){ view(BYCP.get(+b.dataset.c)); return true; } if (b.dataset.p){ toPart(b.dataset.p); return true; } if (b.dataset.put){ put(b.dataset.put); focus(); return true; } return false; }
if ($('zjb')) $('zjb').addEventListener('click',onRef);
$('card').addEventListener('click',onRef);
const outPick=()=>{ if (!HASINFO) return; const v=out.value, a=out.selectionStart, b=out.selectionEnd; let c=a!==b?v.codePointAt(a):a>=2?v.codePointAt(a-2):undefined; if (!BYCP.has(c)) c=v.codePointAt(a); const e=BYCP.get(c); if (e&&e!==S.view) view(e); };
out.addEventListener('click',outPick); out.addEventListener('keyup',e=>{ if (/^Arrow|Home|End/.test(e.key)) outPick(); });


// 启动
const txt=id=>{ const x=$(id); return x?x.textContent:''; };
loadData($('d-data').textContent); loadInfo({info:txt('d-info'),shape:txt('d-shape'),parts:txt('d-parts'),words:txt('d-words'),wikt:txt('d-wikt'),fold:txt('d-fold'),extra:txt('d-extra'),xhg:txt('d-xhg'),gist:txt('d-gist')});
 common=[...DB].sort((a,b)=>b.f-a.f).slice(0,180).map(e=>({e,r:0,t:'常用',rest:''}));
try{ saved=JSON.parse(localStorage.getItem(KEY))||{}; }catch(_){}
const start=d=>{ d={...saved,...(d||{})}; if (typeof d.t==='string'&&!out.value) out.value=d.t; out.setSelectionRange(out.value.length,out.value.length); rimeStart(d);  setMode(MODES.some(x=>x[0]===d.m)?d.m:MODES[0][0]); if (d.b) setBuf(clean(d.b)); if (Array.isArray(d.k)&&d.k.length){ S.ink=d.k; paint(); refresh(); } if (!touch) code.focus({preventScroll:true}); };
const b64=$('d-net').textContent.trim(), bin=atob(b64), u8=new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i); loadNet(u8.buffer);
start();
document.fonts?.load('20px TgNew','\u{187F8}').then(r=>{ if (r.length){ hasNew=true; draw(); } }).catch(()=>{});
}
