// v27: regression for delayed casts, tutorial recovery, balance and v26 save snapshots.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8')
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy})
const code=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n')
vm.runInNewContext(code+'\n('+checks.toString()+')()', {assert,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:()=>null},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0})
function checks(){
 let seed=21;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function fresh(f){p=makePlayer();p.floor=f;prepare(p);return p}
 fresh(1);p.hp=60;p.mp=20;grantRewards(p,Math.random,1,1,1);assert.equal(p.hp,66);assert.equal(p.mp,26);
 p.mp=0;p.statuses.exhaust=3;grantRewards(p,Math.random,1,1,1);assert.equal(p.mp,0)
 fresh(6);p.hp=60;p.mp=20;grantRewards(p,Math.random,1,1,6);assert.equal(p.hp,60);assert.equal(p.mp,20)
 fresh(2);p.skills[1]='fire';p.hp=1000;p.maxHp=1000;p.speed=100;p.dodge=100;
 // Add a development-only spell with 2-tick casting to catch the former hard-coded fire release.
 SKILLS.push({id:'testcast27',name:'Test delayed frost',cost:5,damage:4,chance:100,castTurns:2,mentalCost:0})
 p.skills[3]='testcast27';let b=new Pack(p,['ice'],()=>.5);battle=b;b.beginRound();assert(b.takeAction('testcast27',1));assert.equal(p.casting.remaining,2);assert.equal(p.mp,45)
 const snap=JSON.parse(JSON.stringify({p,rooms:generateDungeon(Math.random,2),room:0,battle:{...b,p:undefined}}))
 p=snap.p;prepare(p);b=Object.assign(Object.create(Pack.prototype),snap.battle,{p,rng:()=>.5});battle=b;
 const hp=b.units[0].hp;assert(b.takeAction('continue'));assert.equal(p.casting.remaining,1);assert.equal(b.units[0].hp,hp)
 assert(b.takeAction('continue'));assert.equal(p.casting,null);assert(b.units[0].hp<hp);assert(b.logs.some(t=>t.includes('Test delayed frost')));assert.equal(p.mp,45)
 // v26-compatible state: existing fights retain their already serialized stats; no rescaling on load.
 fresh(95);b=new Pack(p,['d91'],()=>.5);const saved=JSON.parse(JSON.stringify({p,battle:{...b,p:undefined}}));const expected=saved.battle.units[0].hp;delete saved.p.company26;prepare(saved.p);
 const revived=Object.assign(Object.create(Pack.prototype),saved.battle,{p:saved.p,rng:()=>.5})
 assert.equal(revived.units[0].hp,expected);assert.equal(revived.p.floor,95);assert.equal(slotKey,'mage-cavern-10.1');assert(revived.p.company26)
 // The curve increases both power and HP and has no random or run-history factor.
 const curve=[11,30,50,70,95].map(f=>{const x={p:{floor:f},units:[{maxHp:100,hp:100}],power181:1};depthBalance27(x);return [x.units[0].hp,x.power181]});
 for(let i=1;i<curve.length;i++){assert(curve[i][0]>curve[i-1][0]);assert(curve[i][1]>curve[i-1][1])}
 fresh(3);p.mp=3;p.maxMp=5;b=new Pack(p,['knife'],()=>.5);b.beginRound();assert(b.takeAction('focus'));assert.equal(p.mp,5)
 console.log('v27 tutorial recovery, cast continuation, serialized fight, save key, curve, focus cap: OK')
}
