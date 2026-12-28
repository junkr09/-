const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8');
const code=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n');
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy});
const storage=new Map();vm.runInNewContext(code+'\n('+checks.toString()+')()', {assert,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0});
function checks(){
 p=makePlayer();prepare(p);arrival(p,5,()=>.3)
 for(const v of p.town.candidates.slice(0,3))offer166(p,[v],'',()=>0)
 let [a,h,c]=p.party;a.race='인간';a.path19=null;a.stage21=1;a.job='탱커';h.job='힐러';c.job='궁수'
 for(const m of p.party){m.trust=m.morale=100;m.satiety=90;m.mp=m.maxMp=20}
 let buttons
 modal=(title,text,opts)=>{buttons=opts}
 const click=k=>{const o=buttons.find(v=>v[0].startsWith(k));assert(o&&!o[2],k);o[1]()}
 const back=()=>{}
 battle=null
 partyDesk30(back);click('진형');click('후열');click('중열');assert.equal(lane30(c),'중열')
 formation30(back);click('전열');click('호위');assert.equal(a.plan26,'호위')
 assert.equal(guard162({p,round:1,rng:()=>.8},a,20),17)
 assert.equal(lanePower30({...c,lane30:'후열'}),1.12)
 const amount=countItem(p,'mp')
 requests30(back);click(a.name);click('마나 포션 요청')
 assert.equal(countItem(p,'mp'),amount+1);assert.equal(a.mpStock30,0)
 a.trust=0;assert.equal(typeof requestResult30(p,a,'hp',null),'string');assert.equal(a.hpStock30,1);a.trust=100
 const bag=p.inventory;p.inventory=[{id:'bread',count:20}]
 assert.equal(typeof requestResult30(p,a,'hp',null),'string');assert.equal(a.hpStock30,1);p.inventory=bag
 h.wallet=20;const gold=p.gold;requestResult30(p,h,'gold',null);requestResult30(p,h,'gold',null);assert.equal(h.wallet,15);assert.equal(p.gold,gold+5)
 p.hp=50;requestResult30(p,h,'heal',null);assert(p.hp>50);assert.equal(h.mp,15)
 a.bonds[h.name]=h.bonds[a.name]=3
 for(let j=0;j<5;j++)bondWin30({p})
 assert.equal(ties30(a,h).score,4)
 h.hp=3;const hp=a.hp;const b={p,round:2,log(){}}
 assert.equal(coverFriend30(b,h,10),6);assert.equal(a.hp,hp-4);assert.equal(coverFriend30(b,h,10),10)
 relationsPanel30(back);click(a.name);click('합동 훈련');assert.equal(ties30(a,h).score,6)
 assert.equal(JSON.parse(JSON.stringify(p)).party[2].lane30,'중열')
 a.satiety=90;a.rations30=1;h.satiety=21;h.rations30=0
 hunger(p,1);assert.equal(a.rations30,0);assert(h.satiety>=60)
 resolveTurn=()=>{}
 for(const pack of [false,true]){
  p.hp=50;h.hp=h.maxHp;a.hpStock30=1
  battle=pack?new Pack(p,['green'],()=>.5):new Battle(p,()=>.5,true)
  battle.beginRound();const before=battle.round
  requests30(back);click(a.name);click('회복 포션 요청')
  assert.equal(a.hpStock30,0);assert(p.hp>50);assert(battle.round>before||battle.finished);assert(!battle.aid30)
 }
 console.log('formation, tactics, requests, trust, capacity, healing, bonds, interception, save and both battle engines OK')
}
