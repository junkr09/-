const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8');
const code=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n');
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy});
const storage=new Map();vm.runInNewContext(code+'\n('+checks.toString()+')()', {assert,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0});
function checks(){
 p=makePlayer();prepare(p);arrival(p,5,()=>.3)
 for(const v of p.town.candidates.slice(0,2))offer166(p,[v],'',()=>0)
 let [m,v]=p.party;let options
 modal=(title,body,actions)=>{options=actions}
 speech26=(a,b,title,text,actions)=>{options=actions}
 const choose=k=>{const a=options.find(o=>o[0].startsWith(k));assert(a&&!a[2],k);a[1]()}
 const reply=(t,s)=>mood(m,t,s)
 const ask=(a=m)=>requestResult30(p,a,'hp',null)
 battle=null
 for(const a of [m,v])Object.assign(a,{trait:'신중',trust:80,morale:100,hpStock30:8})
 assert(!m.favors30);assert(ask().msg);assert(ask().msg)
 addItem(p,'bread')
 respondFavor30(m,reply);choose('거절한다')
 assert.equal(m.trust,75);const stock=m.hpStock30
 for(let i=0;i<10;i++)assert.match(ask(),/식량/)
 assert.equal(m.hpStock30,stock);assert.equal(m.favors30.given,2);assert.equal(m.favors30.declined,1)
 assert(ask(v).msg);assert.equal(v.favors30.declined,0)
 p=JSON.parse(JSON.stringify(p));m=p.party[0];assert.match(ask(),/식량/)
 respondFavor30(m,reply);choose('식량을 나눈다');assert.equal(m.favors30.hurt,0);assert(ask().msg)
 while(consume('bread')){}
 const trust=m.trust
 respondFavor30(m,reply);choose('사정을 설명한다')
 assert.equal(m.trust,trust);assert.equal(m.favors30.hurt,0);assert.equal(m.favors30.short,1)
 m.trust=20;assert.match(ask(),/믿기/)
 const given=m.favors30.given
 requests30(()=>{});choose(m.name);choose('회복 포션 맡기기')
 assert(ask().msg);assert.equal(m.favors30.given,given);assert.match(ask(),/믿기/)
 m.trust=100;assert(ask().msg);assert(ask().msg);assert.match(ask(),/계속/)
 battle={round:7,p,pack:true,waiting:true}
 requests30(()=>{});choose(m.name);choose('회복 포션 요청')
 assert.equal(battle.round,7);assert(battle.waiting)
 p.mp=0;respondFavor30(m,reply);choose('사정을 설명한다');assert.equal(m.favors30.short,2)
 console.log('Reciprocity, refusal, recovery, resource shortage, safe returns, battle, persistence and isolation OK')
}
