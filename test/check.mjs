// node test/check.mjs：每个码都要查得到它的字
import fs from 'fs'; import vm from 'vm';
const at=p=>new URL('../src/'+p,import.meta.url);
vm.runInThisContext(fs.readFileSync(at('core.js'),'utf8')+'\n;globalThis.X={loadData,lookup,get DB(){return DB}}');
const X=globalThis.X; X.loadData(fs.readFileSync(at('data.tsv'),'utf8'));
const step=+process.argv[2]||1; let bad=0;
for (const [name,mode,scheme,get] of [['笔画','stroke','n4',e=>e.S.map(s=>s.toLowerCase())],['四角','corner','n4',e=>e.F],['夏汉编号','lfw','n4',e=>e.L],['仓颉','cangjie','n4',e=>e.K],['Unicode','uni','n4',e=>[e.c.toString(16)]]]){
  let n=0,miss=0,page=0; for (let i=0;i<X.DB.length;i+=step){ const e=X.DB[i]; for (const q of get(e)){ const j=X.lookup(q,mode,scheme).findIndex(x=>x.e===e); n++; if (j<0) miss++; else if (j<9) page++; } }
  bad+=miss; console.log(name.padEnd(8),n,'个码，查不到',miss,'，在第一页',(page/n*100).toFixed(1)+'%'); }
process.exit(bad?1:0);
