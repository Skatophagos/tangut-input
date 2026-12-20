// node tools/mklook.mjs : build/look.txt, what the lookup window needs, worked out by the web version's own code (../src/core.js)
// so that both give the same answers. tools/mkres.py turns it into build/look.bin.
import fs from 'fs'; import vm from 'vm';
const at=p=>new URL(p,import.meta.url), rd=f=>fs.readFileSync(at('../../src/'+f),'utf8');
vm.runInThisContext(rd('core.js')+'\n;globalThis.X={loadData,loadInfo,mIndex,get DB(){return DB},get WORDS(){return WORDS},get PARTS(){return PARTS},get PBY(){return PBY}}');
const X=globalThis.X; X.loadData(rd('data.tsv')); X.loadInfo({info:rd('info.tsv'),shape:rd('shape.tsv'),parts:rd('parts.tsv'),words:rd('words.tsv'),wikt:rd('wikt.tsv'),fold:rd('fold.txt')});
const pi=new Map(X.PARTS.map((p,i)=>[p.ch,i])), ix=s=>[...s].filter(c=>pi.has(c)).map(c=>pi.get(c)).join(' '), cl=s=>String(s).replace(/[\t\n\r]/g,' ');
const L=[], sec=(n,a)=>{ L.push('#'+n+'\t'+a.length); for (const r of a) L.push(r.map(cl).join('\t')); };
sec('ent',X.DB.map(e=>[e.n,ix(e.rads.join('')),[...e.P].filter(c=>pi.has(c)).map(c=>pi.get(c)).sort((a,b)=>a-b).join(' '),e.ids,e.wk?e.wk.lf:'',e.wk?e.wk.zh.join('；'):'',e.wk?e.wk.en.join('; '):'',e.wk?e.wk.ja.join('；'):'']));
sec('info',X.DB.flatMap(e=>e.info.map(i=>[e.i,i.lfw,i.cn,i.en,i.rd.join('|'),i.ph.join('|'),i.ty.join('|'),i.wh.join('|'),i.hb.join('|'),i.rad.join('|'),i.no.join('|'),i.cd])));
sec('part',X.PARTS.map(p=>[p.c.toString(16),p.code,p.use]));
sec('word',X.WORDS.map(w=>[w.t,w.c,w.e,w.f,w.cs.map(e=>e.i).join(' ')]));
sec('mean',X.mIndex().map(it=>[it.k,it.x.t?-it.x.i-1:it.x.i,Math.round(it.p*100)]));
sec('fold',[[rd('fold.txt')]]);
fs.mkdirSync(at('../build/'),{recursive:true}); fs.writeFileSync(at('../build/look.txt'),L.join('\n')+'\n'); console.log(L.length,'lines');
