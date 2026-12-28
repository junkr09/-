const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8');
const code=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n');
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy});
const storage=new Map();vm.runInNewContext(code+'\n('+checks.toString()+')()', {assert,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0});
function checks(){
 p=makePlayer();prepare(p);arrival(p,5,()=>.33);p.gold=0
 const [a,b,c,,merc]=p.town.candidates
 for(const m of [a,b,c])offer166(p,[m],'',()=>0)
 assert.equal(p.party.length,3);assert.equal(p.gold,0)
 offer166(p,[merc],'',()=>0);assert.equal(p.party.length,3)
 p.gold=merc.fee;offer166(p,[merc],'',()=>0);assert.equal(p.gold,0);assert.equal(p.party.length,4)
 p.party.pop()
 let actions
 modal=(t,d,opts)=>{actions=opts};town=()=>{};back16=()=>{}
 const choose=k=>{const o=actions.find(v=>v[0].startsWith(k));assert(o&&!o[2],k);o[1]()}
 const [first,target,last]=p.party
 first.bonds[target.name]=last.bonds[target.name]=9
 for(const result of ['유예','철회','퇴출']){
 meeting30(target);choose('신뢰');assert.equal(p.party.length,3);choose(result)
 }
 assert.equal(p.party.length,2);assert.equal(p.party[0],first);assert.equal(p.party[1],last)
 assert(contract(p,0));const q=p.quests[0];q.targetFloor=6;q.title='6층 · '+q.title
 p.floor=6;track(p,q.key);p.floor=7;assert(!expired(p,quests(p)[0]));track(p,q.key);assert.equal(q.progress,2)
 rooms=[];p.camp=p.floor;p.satiety=10;addItem(p,'bread');const n=countItem(p,'bread')
 camp16();choose('식사');assert.equal(p.satiety,50);assert.equal(countItem(p,'bread'),n-1);choose('계속')
 choose('고기');assert.equal(p.camp,7);choose('야영지를');assert(!p.camp)
 first.trust=100;first.satiety=100;const before=countItem(p,'bread');shareFood30(first);assert.equal(first.rations30,0);assert.equal(countItem(p,'bread'),before+1)
 last.rations30=1;last.satiety=30;hunger(p,2);assert(last.satiety>60);assert.equal(last.rations30,0)
 first.satiety=1;hunger(p,2);assert(first.faint30);assert(!feed(first));p.gold=100;rest(p,1,()=>.5);assert(!first.faint30)
 const fight=new Pack(p,['green'],()=>0),u=fight.units[0]
 u.hp=u.maxHp=100
 ailment30(fight,u,'불');ailment30(fight,u,'독');tickDamage30(fight,u);assert.equal(u.hp,92)
 for(let i=0;i<4;i++)tickDamage30(fight,u);assert.equal(u.hp,70)
 const original=first.hp
 first.wallet=100;first.bonus=12;first.trait='용감';shopping();assert(!first.broken)
 const injured=new Pack(p,['green'],()=>0);first.hp=1;moraleWin(injured);assert(first.injury);first.hp=original
 const solo=new Battle(p,()=>.5,true);solo.enemy.hp=1;solo.enemy.flame30=2;solo.enemyTurn();assert(solo.won)
 console.log('recruiting, council, quests, camp, sharing, hunger, rest and damage OK')
}
