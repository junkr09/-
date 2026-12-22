// Deterministic continuous expedition benchmark, real combat, dungeon and progression functions.
// node tests25/expedition.cjs [runs] [seed] [--trace]
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8')
const boot=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n')
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy})
const options={runs:+process.argv[2]||1000,seed:+process.argv[3]||20261223,trace:process.argv.includes('--trace'),offset:+process.env.RUN_OFFSET||0}
vm.runInNewContext(boot+'\n('+benchmark.toString()+')(options)',{options,require,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:()=>null},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0})
function benchmark({runs,seed,trace,offset}){
 const assert=require('node:assert/strict')
 let n;const random=()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};Math.random=random
 const reach=Array(101).fill(0),cleared=Array(101).fill(0),causes={},stats=[]
 function gear(){for(let i=0;i<p.armory.length;i++){const g=p.armory[i];if(g.seal||g.bad)continue;const old=g.slot==='wand'?p.weapon:p.gear?.[g.slot];if(!old||g.power+(g.atk25||0)+(g.def25||0)>old.power+(old.plus||0)*2+(old.atk25||0)+(old.def25||0))changeGear(p,i)}}
 function supplies(){while(p.hp<=p.maxHp-30&&usePotion(p,'hp')){}while(p.mp<=p.maxMp-15&&usePotion(p,'mp')){}if(p.satiety<=60)usePotion(p,'bread');for(const m of p.party)if(m.satiety<=40&&countItem(p,'bread')>1)feed(m);if(p.injury&&p.med){p.med--;p.injury=null}}
 function fight(b){battle=b;b.beginRound();let turns=0;while(!b.finished&&turns++<1000){
  const foes=b.pack?b.alive():[b.enemy];let action,id;
  if(p.casting)action='continue';
  else if(p.hp<p.maxHp*.53&&['hp28h','hp28m','hp'].some(k=>countItem(p,k)))action=['hp28h','hp28m','hp'].find(k=>countItem(p,k));
  else if(p.mp<=p.maxMp-15&&p.mp<15&&['mp28h','mp28m','mp'].some(k=>countItem(p,k)))action=['mp28h','mp28m','mp'].find(k=>countItem(p,k));
  else{
   const choices=[];for(const k of [...p.skills.filter(Boolean),...(b.pack&&p.floor>=3&&p.equipment.wand?['staff']:[])]){
    const s=adjusted(p,technique(k));if(!s||s.cost>p.mp)continue;
    for(const u of foes){if(b.pack&&!b.canHit(u.id,s))continue;
      let hit=area21(k)?foes.filter(v=>b.canHit(v.id,s)):[u];
      const dmg=hit.reduce((a,v)=>a+Math.min(v.hp,spellPower(b,s,v)),0)*s.chance/100/(1+(s.castTurns||0));
      choices.push({k,id:u.id,score:dmg*(1+(u.hp<=dmg&&!area21(k)?.24:0))/(1+s.cost/(p.mp>25?40:16))})
    }
   }
   choices.sort((a,b)=>b.score-a.score);action=choices[0]?.k||'focus';id=choices[0]?.id;
  }
  if(!b.takeAction(action,id)){if(!b.takeAction('focus'))throw Error('No legal action '+JSON.stringify({floor:p.floor,action,mp:p.mp,casting:p.casting}))}
  b.events=[]
 }
 if(!b.finished){throw Error('Combat timeout '+JSON.stringify({floor:p.floor,hp:p.hp,mp:p.mp,party:p.party.map(m=>[m.job,m.hp,m.atk,m.broken]),foes:b.units,logs:b.logs.slice(-8)}))}
 if(turns>250)console.error('Long battle',p.floor,turns,b.won);if(b.won){if(b.pending)assert(pay(b,shares(b).plan));gear()}battle=null;return b.won
 }
 function hub(){arrival(p,p.floor);prepare(p);shopping();for(const k of Object.keys(p.scrap19))sell19(p,k);for(const q of quests(p))collect(p,q)
  rest(p,0);if(p.gold>=13&&(p.hp<p.maxHp||p.mp<p.maxMp||p.satiety<90||p.mental<90||p.party.some(m=>m.hp<m.maxHp||m.mp<m.maxMp)))rest(p,2);
  // Real guild acceptance and fees; use an existing team if empty.
  if(!p.party.length){const teams=p.town.teams.slice().sort((a,b)=>b.length-a.length);for(const team of teams){offer166(p,team,p.town.teamNames[p.town.teams.indexOf(team)],random);if(p.party.length)break}}
  for(const m of p.town.candidates.slice().sort((a,b)=>Number(b.job==='힐러')-Number(a.job==='힐러')||Number(b.job==='탱커')-Number(a.job==='탱커')))if(!m.hire&&p.party.length<4)offer166(p,[m],'',random);
  const cur=current21(p);const available=cur?tree21.filter(s=>s.parent===cur.id):tree21.filter(s=>offers22(p).includes(s.id));if(available.length){const s=available.sort((a,b)=>Number(b.area)-Number(a.area)||b.damage-a.damage)[0];choose19(p,s.id)}
  for(const m of p.party){if(m.trust>=50)m.plan26=m.job==='탱커'?'생존':'집중'}
  // Same shop prices/stock and material costs as the game.
  if(p.gold>=4&&p.kit<p.kitMax){p.gold-=4;p.kit=p.kitMax}
  for(const [k,price,max] of [['bread',4,8],['mp',6,8],['hp',5,6]])while(countItem(p,k)<max&&p.town.stock[k]>0&&p.gold>=price25(p,k,price)+10&&canFit(p,k)){p.gold-=price25(p,k,price);p.town.stock[k]--;addItem(p,k)}
  // v28 purchases use real gate, stock and price rules; reserve funds for survival.
  for(const item of potions28.filter(s=>s.gate<=p.floor&&s.heal==='mp'))if(p.gold>item.price+50&&countItem(p,item.id)<2&&canFit(p,item.id)){p.gold-=item.price;addItem(p,item.id)}
  const books=stock28(p).filter(s=>s.gate<=p.floor&&s.castTurns===0);if(p.gold>200&&books.length){const s=books[0];if(buySpell28(p,s.id)){const slot=[3,4].find(i=>!p.skills[i])||4;equip28(p,s.id,slot)}}
  if(p.floor>=30&&p.gold>250){const g=gear28.find(g=>g.slot==='robe'&&g.origin==='땅'&&g.tier===(p.floor>=65?2:1));if(g&&!p.gear?.robe?.catalog28&&buyGear28(p,g.id))gear()}
  const tier=p.town.tier,price=tier===1?21:48,power=tier===1?5:8+tier*2;
  if(p.gold>=price+15&&power>(p.weapon?.power||0)){p.gold-=price;p.weapon={name:tier===1?'구리 별지팡이':'청금석 지팡이',power,plus:0};p.equipment.wand=p.weapon.name}
  for(const g of p.armory){if(g.seal&&p.gold>=2){p.gold-=2;g.seal=false}if(g.bad&&p.gold>=5){p.gold-=5;g.bad=false}}gear()
  for(let i=0;i<3;i++)contract(p,i)
  p.atHub=false;
 }
 function visitRoom(id){const r=rooms[id],first=!r.visited;p.lastRoom=room;room=id;tick17(p,20);hunger(p,first?2:.5);if(!p.satiety&&first){p.hp-=Math.ceil(p.maxHp*.03);p.mental=Math.max(1,p.mental-2)}if(p.injury==='출혈')p.hp--;if(p.hp<=0){p.dead=true;return 'travel'}r.visited=r.seen=true;if(first)outing26(r);explorationStep(p);supplies();
  if(r.type==='trap'&&!r.done)trigger(p,r,random);
  if(r.type==='chest'&&!r.chest.opened){openChest(p,r.chest,random);takeChestPotion(p,r.chest);learnFire(p,r.chest)}
  if(r.type==='spring'&&!r.done){if(!p.statuses.exhaust)p.mp=Math.min(p.maxMp,p.mp+15);r.done=true}
  if(r.type==='relic'&&!r.done){p.gold+=3;addItem(p,'hp');r.done=true}
  if(r.type==='bandit'&&!r.done){if(p.gold>=r.squad.toll){p.gold-=r.squad.toll;r.done=true}else{if(!fight(new Battle(p,random,true,r.squad)))return 'bandit';r.done=true}}
  if(p.dead)return 'trap';
  if(r.monster&&!r.defeated){if(!fight(r.foes?new Pack(p,r.foes,random,r.elite):new Battle(p,random,true)))return r.foes?.join('/')||'green';r.defeated=true;supplies()}
  // One camp per floor, choose stew if needed or short rest, including real night battle risk.
  if(p.kit&&p.floor!==p.campTest&&r.type==='normal'&&p.satiety<55&&p.meat>=2){p.kit--;p.campTest=p.floor;p.meat-=2;tick17(p,60);for(const a of [p,...p.party]){a.satiety=Math.min(100,a.satiety+50);if(a!==p||!p.statuses.exhaust)a.hp=Math.min(a.maxHp,a.hp+15)}if(random()<.05){const b=new Pack(p,p.floor>10?patrol20(p.floor):p.floor<=2?['green']:p.floor<=5?['knife','archer']:p.floor<=7?['axe','hunter']:['blade','bonebow'],random,null,true);b.ambush='monster';if(!fight(b))return 'camp'}}
  return null
 }
 function expedition(i){n=(seed+Math.imul(i+1,0x9e3779b9))|0;p=makePlayer();prepare(p);p.inventory[3].count=4;room=0;let last=0;
  for(let f=1;f<=100;f++){p.floor=f;reach[f]++;if(f===2)p.skills[2]='nova';rooms=generateDungeon(random,f);room=0;let wins=0,exit=-1;
   const visited=new Set([0]);let failure=null;
   function dfs(at){const order=Object.values(rooms[at].links).filter(j=>!visited.has(j)&&!rooms[j].hidden);for(const j of order){if(visited.has(j))continue;visited.add(j);const before=p.frontier.wins;failure=visitRoom(j);if(failure)return;wins+=p.frontier.wins-before;if(rooms[j].type==='stairs')exit=j;if(exit>=0&&wins>=(f<=5?3:4)&&f%10!==0)return;dfs(j);if(failure||exit>=0&&wins>=(f<=5?3:4)&&f%10!==0)return;failure=visitRoom(at);if(failure)return}}
   dfs(0);if(failure){causes[failure]=(causes[failure]||0)+1;return f}
   // Return through connected visited rooms to the discovered exit.
   assert(exit>=0);const parents=new Map([[room,-1]]);for(const k of parents.keys()){if(k===exit)break;for(const j of Object.values(rooms[k].links))if(visited.has(j)&&!parents.has(j))parents.set(j,k)}
   const route=[];for(let k=exit;k!==room;k=parents.get(k)){assert(parents.has(k));route.unshift(k)}for(const j of route){failure=visitRoom(j);if(failure){causes[failure]=(causes[failure]||0)+1;return f}}
   cleared[f]++;hunger(p,5);if(f%5===0&&f<100)hub();last=f;
   if(trace&&i===0)console.log(f,p.level,p.hp,p.mp,p.satiety,p.gold,p.party.map(m=>m.job+':'+m.level+':'+m.hp).join(','))
  }return 101
 }
 for(let i=0;i<runs;i++){stats.push(expedition(i+offset))}
 console.log(JSON.stringify({runs,seed,offset,reach:Object.fromEntries([1,2,3,4,5,6,10,20,30,40,50,60,70,80,90,95,100].map(f=>[f,reach[f]])),clear100:cleared[100],causes:Object.entries(causes).sort((a,b)=>b[1]-a[1]).slice(0,12)}))
}
