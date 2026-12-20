// node test/check.mjs [隔几个字查一个]：每个码、每条释义、每个部件都要查得到它的字
import fs from 'fs'; import vm from 'vm';
const at=p=>new URL('../src/'+p,import.meta.url);
vm.runInThisContext(fs.readFileSync(at('core.js'),'utf8')+'\n;globalThis.X={loadData,loadInfo,lookup,findMeaning,findParts,palette,cnItems,enItems,get DB(){return DB},get WORDS(){return WORDS},get PARTS(){return PARTS}}');
const X=globalThis.X, rd=f=>fs.readFileSync(at(f),'utf8'); X.loadData(rd('data.tsv'));
X.loadInfo({info:rd('info.tsv'),shape:rd('shape.tsv'),parts:rd('parts.tsv'),words:rd('words.tsv'),wikt:rd('wikt.tsv'),fold:rd('fold.txt')});
const step=+process.argv[2]||1; let bad=0;
for (const [name,mode,scheme,get] of [['笔画','stroke','n4',e=>e.S.map(s=>s.toLowerCase())],['四角','corner','n4',e=>e.F],['夏汉编号','lfw','n4',e=>e.L],['仓颉','cangjie','n4',e=>e.K],['Unicode','uni','n4',e=>[e.c.toString(16)]]]){
  let n=0,miss=0,page=0; for (let i=0;i<X.DB.length;i+=step){ const e=X.DB[i]; for (const q of get(e)){ const j=X.lookup(q,mode,scheme).findIndex(x=>x.e===e); n++; if (j<0) miss++; else if (j<9) page++; } }
  bad+=miss; console.log(name.padEnd(8),n,'个码，查不到',miss,'，在第一页',(page/n*100).toFixed(1)+'%'); }
// 释义：字的每条汉义、英义，词语的汉义，都要查得到；繁体简体查出来一样
{ let n=0,miss=0,top=0; for (let i=0;i<X.DB.length;i+=step){ const e=X.DB[i]; for (const f of e.info) for (const q of [...X.cnItems(f.cn),...X.enItems(f.en)]){ if (!/[a-z\u4e00-\u9fff]/i.test(q)||q.length<2&&!/[\u4e00-\u9fff]/.test(q)) continue; const R=X.findMeaning(q), j=R.findIndex(x=>!x.w&&x.e===e); n++; if (j<0&&R.length<270) miss++; else if (j>=0&&j<27) top++; } }
  bad+=miss; console.log('释义'.padEnd(8),n,'条，查不到',miss,'，在前三页',(top/n*100).toFixed(1)+'%'); }
{ let n=0,miss=0; for (let i=0;i<X.WORDS.length;i+=step*3){ const w=X.WORDS[i], q=X.cnItems(w.c).join(''); if (!q) continue; n++; const R=X.findMeaning(q); if (!R.some(x=>x.w===w)&&R.length<270) miss++; }
  bad+=miss; console.log('词语'.padEnd(8),n,'条，查不到',miss); }
{ const same=(a,b)=>JSON.stringify(X.findMeaning(a).map(x=>x.w?x.w.t:x.e.ch))===JSON.stringify(X.findMeaning(b).map(x=>x.w?x.w.t:x.e.ch)), ok=same('大白高国','大白高國')&&same('龙','龍')&&same('马','馬')&&X.findMeaning('大白高国').length>0;
  if (!ok) bad++; console.log('简繁'.padEnd(8),ok?'查出来一样':'不一样'); }
// 部件：字的每个部件加上它的笔画数，都要筛得出这个字；全体部件都选上也一样
{ let n=0,miss=0; for (let i=0;i<X.DB.length;i+=step){ const e=X.DB[i]; if (!e.P.size) continue; for (const sel of [...[...e.P].map(p=>[p]),[...e.P]]){ n++; if (!X.findParts(sel,e.n,e.n).some(x=>x.e===e)) miss++; } }
  bad+=miss; console.log('部件'.padEnd(8),n,'次，筛不出',miss); const P=X.palette('','mn',null,[]), c=P.filter(x=>x.p.n).length; console.log('部件表'.padEnd(7),P.length,'个，',c,'个有笔画，可以打笔画筛'); }
process.exit(bad?1:0);
