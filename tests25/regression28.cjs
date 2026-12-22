// v28 executable catalogue, acquisition, spell execution and migration checks.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8')
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy})
const html=read('index.html'),code=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),html.split('<script>')[1].split('if(drill){')[0]].join('\n')
vm.runInNewContext(code+'\n('+checks.toString()+')()', {assert,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:()=>null},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0})
function checks(){
 Math.random=()=>.5;
 function fresh(f){p=makePlayer();p.floor=f;prepare(p);return p}
 assert(SKILLS.length>=150);assert.equal(new Set(SKILLS.map(s=>s.id)).size,SKILLS.length);
 assert.equal(gear28.length,210);assert.equal(new Set(gear28.map(g=>g.id)).size,210);
 assert.equal(new Set(spells28.map(s=>s.element)).size,14);assert.equal(spells28.length,70);
 // Old saves migrate without changing equipped skills, floor or MP.
 fresh(20);p.skills[1]='fire';p.mp=17;const saved=JSON.parse(JSON.stringify(p));delete saved.arcana28;prepare(saved);assert(saved.arcana28.known.includes('fire'));assert.equal(saved.mp,17);assert.equal(saved.floor,20);assert.equal(slotKey,'mage-cavern-10.1')
 for(const s of spells28){fresh(s.gate-1);assert.equal(learn28(p,s.id),false);p.floor=s.gate;p.atHub=true;p.gold=10000;assert(buySpell28(p,s.id));assert(!buySpell28(p,s.id));assert(p.skills.includes(s.id));assert(equip28(p,s.id,4));p.hp=p.maxHp=10000;p.maxMp=p.mp=200;p.mental=100;p.speed=100;p.dodge=100;
  const b=new Pack(p,['green','ice'],()=>.5);battle=b;b.units.forEach(u=>u.hp=u.maxHp=10000);b.beginRound();assert(b.takeAction(s.id,1));assert.equal(p.mp,200-s.cost);for(let i=0;i<s.castTurns;i++)assert(b.takeAction('continue'));assert.equal(p.casting,null);const event=b.events.find(e=>e.spellId===s.id&&e.damages);assert(event,s.id);assert.equal(event.element,s.element);assert.equal(Object.keys(event.damages).length,s.area?2:1)
 }
 for(const g of gear28){fresh(g.gate);p.atHub=true;p.gold=1000;assert(buyGear28(p,g.id));assert.equal(p.armory[0].catalog28,g.id);changeGear(p,0);assert(p.equipment[g.slot].includes(g.name))}
 for(const i of potions28){fresh(i.gate);p.inventory[0]={id:i.id,count:2};p[i.heal]=5;assert(usePotion(p,i.id));assert.equal(p[i.heal],Math.min(i.heal==='satiety'?100:p[i.heal==='hp'?'maxHp':'maxMp'],5+i.amount));p.statuses.exhaust=3;assert(!usePotion(p,i.id));assert.equal(countItem(p,i.id),1)}
 fresh(5);p.mp=20;p.regenSteps=9;explorationStep(p);assert.equal(p.mp,23);p.statuses.exhaust=3;assert.equal(manaStep28(p),0);
 fresh(5);p.arcana28.wins=7;const b={p};reward28(b);assert(p.arcana28.known.length===2);assert(b.news.includes('마법서'));
 fresh(50);p.mp=3;p.maxMp=100;assert.equal(focus28(p),8);
 console.log('v28: '+SKILLS.length+' spells / '+gear28.length+' gear / '+Object.keys(ITEMS).length+' basic items; all 70 new spells and 210 gear purchases, potions, acquisition, mana, save migration OK')
}
