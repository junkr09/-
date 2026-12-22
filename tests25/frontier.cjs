// 저장소 루트에서 node tests25/frontier.cjs 로 실행. 화면을 제외한 실제 게임 로직을 사용한다.
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8')
const boot=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n')
const vm=require('node:vm')
const suite='('+cases.toString()+')()'
vm.runInNewContext(boot+'\n'+suite,{require,console,...stubs()})
function stubs(){
const ctx={}
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy})
ctx.Element=class{};ctx.document=dummy;ctx.location={hash:''};ctx.localStorage={getItem:()=>null};ctx.window=dummy;ctx.Image=class{style={transform:""}};ctx.confirm=()=>true;ctx.requestAnimationFrame=()=>0
ctx.setInterval=()=>0;
return ctx}
function cases(){

const assert=require('node:assert/strict')
let seed25=12345678;Math.random=()=>((seed25=Math.imul(seed25,1664525)+1013904223>>>0)/4294967296)
function fresh(f=1){p=makePlayer();p.floor=f;prepare(p);p.gold=150;return p}
let screen25
modal=(title,body,opts)=>{screen25={title,body,opts}}
function tap(s){let a=screen25.opts.find(o=>o[0].includes(s));assert.ok(a&&!a[2],s+' '+screen25.title);a[1]()}
fresh();arrival(p,5);hub25();tap('전투 3승');p.floor=6;for(let i=0;i<3;i++)progress25({p});arrival(p,10);hub25();tap('정산');assert.equal(p.frontier.orders,1);assert(!screen25.opts.some(o=>o[0].includes('정산')))
tap('공방');p.frontier.dust=20;workshop25();for(const key of ['모자','로브','반지']){tap('세트 제작');tap('서리');tap(key);changeGear(p,0)}
assert(outfit25(p).atk>=4);assert(outfit25(p).def>=3)
tap('마법 연구');tap('돌아가기');tap('경매');while(!p.frontier.auctions[p.floor].sold)tap('입찰');assert.equal(p.armory.length,1)
tap('여관 식당');p.party=p.town.candidates.slice(0,2);prepare(p);meal25();tap('의견');tap('호흡');status25();assert(screen25.body.includes('서리 3'))
let saved=JSON.parse(JSON.stringify(p));prepare(saved);assert.deepEqual(saved.frontier,p.frontier)
for(let i=0;i<30;i++)train25({p,log(){} },technique('bolt'))
assert.equal(mastery25(p,technique('bolt')),3)
let g=markGear25({name:'test',slot:'robe',power:3},p,()=>0);p.armory=[g];changeGear(p,0);assert(p.armory.length);workshop25();tap('감정');tap('정화');tap('분해');assert.equal(p.armory.length,0)
console.log('facilities + save OK')
for(let f=1;f<=100;f++)for(let i=0;i<20;i++){
 fresh(f);rooms=generateDungeon(Math.random,f)
 let set=new Set([0]);for(const j of set)for(const k of Object.values(rooms[j].links))set.add(k)
 assert.equal(set.size,rooms.length);assert(rooms.find(v=>v.type==='stairs'))
 for(const r of rooms)if(r.foes)for(const k of r.foes)assert(forms[k])
}
console.log('2000 maps OK')
for(let f=5;f<=100;f+=5){
 fresh(f);p.maxHp=p.hp=9999;p.magicAttack=20000;p.dodge=100;p.mp=500
 const b=new Pack(p,[f===5?'king':f===10?'lich':'d'+f]);b.beginRound()
 for(let j=0;j<20&&!b.finished;j++)assert(b.takeAction('bolt',1))
 assert(b.won);assert.equal(p.frontier.boss,1);assert(p.armory[0].boss25);assert(b.round>=2)
}
console.log('20 phases OK')
fresh(6);arrival(p,5);p.party=p.town.candidates.slice(0,4);p.floor=6;p.atHub=false;prepare(p);for(const m of p.party)for(const v of p.party)bond(m,v,9)
let b25=new Pack(p,['axe','hunter']);b25.beginRound()
for(let i=0;i<25&&!b25.finished;i++)b25.takeAction(p.mp>=5?'bolt':'focus',b25.alive()[0].id)
assert(b25.finished);console.log('party OK',b25.won)
fresh(15);let rr25=Math.random
for(let i=0;i<10;i++)for(let j=0;j<5;j++){
 fresh(1+i*10);p.hp=50;p.mental=50;let k=0;Math.random=()=>k++?(j+.1)/5:0
 assert(scene25({}));assert.equal(screen25.title,scenes25[i].split('|')[j]);assert.equal(screen25.opts.length,3)
 if(!screen25.opts[1][2])screen25.opts[1][1]()
}
Math.random=rr25
fresh(5);rooms=[{type:'normal'},{type:'stairs'}];p.encounters[5]=true;assert(meet17(0));assert(!meet17(0))
assert.equal(combo22({round:3},'전기',{mark22:{element:'물',round:1}}),'감전')
for(let i=0;i<4;i++){let old=showIncident;showIncident=()=>{};let r={code25:i};seal25(r);screen25.opts[(i+2)%4][1]();assert(r.done);showIncident=old}
console.log('50 incidents / encounter limit / combo / seals OK')
let won25=[0,0,0,0,0],left25=[]
for(let i=0;i<1000;i++){
 seed25=(i+1)*99661
 fresh(95);arrival(p,95);p.party=[0,1,2,4].slice(0,i%5).map(j=>p.town.candidates.find(m=>m.job===jobs[j]))
 p.floor=100;prepare(p)
 for(const m of p.party){m.bonus=54;m.armor=35;m.hire=false}
 Object.assign(p,{level:40,hp:200,maxHp:200,mp:110,maxMp:110,magicAttack:20,speed:20,defense:20,dodge:35})
 for(const k of Object.keys(slots14)){p.armory.push(build25(p,k,'태양',3));changeGear(p,0)}
 p.frontier.study=3
 for(let j=0;j<4;j++)assert(choose19(p,j?pick16(tree21.filter(v=>v.parent===current21(p).id)).id:p.offers22[0]))
 p.atHub=false
 const s=current21(p);p.frontier.master[s.id]=30
 battle=new Pack(p,['d100']);battle.beginRound()
 for(let j=0;j<80&&!battle.finished;j++){assert(battle.takeAction(p.mp>=s.cost?s.id:p.mp>=5?'bolt':'focus',1));battle.events=[]}
 assert(battle.finished)
 if(battle.won)won25[i%5]++
 ;(left25[i%5]??=[]).push(battle.units[0].hp/battle.units[0].maxHp)
}
console.log('1000',won25,left25.map(a=>a.sort((a,b)=>a-b).slice(0,4).map(v=>Math.round(v*100)).join(',')))
fresh(5);arrival(p,5);p.party=p.town.candidates.slice(0,4)
delete p.company26;prepare(p)
const [a26,b26]=p.party
assert(a26.past26.length&&perks26[a26.perk26])
const before26=p.company26.log.length;prepare(p);assert.equal(before26,p.company26.log.length)
a26.trust=20;b26.trust=95
tactic26(()=>{});tap('생존');assert.equal(a26.plan26,'자율');assert.equal(b26.plan26,'생존')
assert(p.company26.talk.length)
p.atHub=false;p.floor=6;rooms=generateDungeon(Math.random,6);room=0
p.camp=6;p.frontier.dust=1;p.kit=1
camp16();tap('정비');assert.equal(p.kit,2);assert(campOptions26()[3][2])
talk26(a26,()=>{});tap('선물');assert.equal(p.company26.care,1)
const trial26=JSON.parse(JSON.stringify(p));prepare(trial26);assert.deepEqual(p.company26,trial26.company26)
const arr26=[{type:'normal',monster:true,foes:['axe','hunter'],links:{right:1}},{type:'normal',monster:false,links:{left:0}},{type:'normal',monster:true,foes:['guard'],elite:'chief',links:{}},{type:'normal',visited:true,defeated:true,links:{}}]
p.company26.trail=2;roam26(p,arr26,null,()=>.99);assert(arr26[1].monster&&!arr26[0].monster);assert.equal(arr26[2].elite,'chief');assert(arr26[3].defeated)
for(let f=6;f<=100;f++){
 p.floor=f;const rs=generateDungeon(Math.random,f)
 const fixed=rs.filter(r=>r.type!=='normal'||r.elite||r.gate20),old=JSON.stringify(fixed)
 for(let j=0;j<60;j++)roam26(p,rs,null)
 assert.equal(JSON.stringify(fixed),old)
 for(const v of rs)if(v.type==='normal'&&v.monster&&v.foes)assert(v.foes.length>=1&&v.foes.length<=5)
}
console.log('v26 migration, tactics, camp, memory, ecology OK')
}
