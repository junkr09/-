const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8');
const code=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n');
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy});
const storage=new Map();vm.runInNewContext(code+'\n('+checks.toString()+')()', {assert,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0});
function checks(){
 let w=emptyWorld30();
 for(let i=0;i<7;i++){const x=makePlayer();prepare(x);x.floor=100;run30(x).name='마법사 '+i;run30(x).spouseId=1;x.party=[{name:'동료',uid:1,job:'힐러',hp:20,level:8,variant:0}];const a=snapshot30(x,true,'공존');assert(a.family.length===2);archiveRun30(w,a);archiveRun30(w,a);if(i<5)assert(settleHome30(w,a.id));else{assert(!settleHome30(w,a.id));assert(settleHome30(w,a.id,w.houses[0].runId))}}
 assert.equal(w.houses.length,5);assert.equal(w.records.length,7);
 for(let i=0;i<22;i++){const x=makePlayer();prepare(x);const a=snapshot30(x,false,'');archiveRun30(w,a);if(i<20)assert(memorial30(w,a.id,'hero'));else{assert(!memorial30(w,a.id,'hero'));assert(memorial30(w,a.id,'hero',w.memorials[0].key))}}
 assert.equal(w.memorials.length,20);assert.equal(w.records.length,29);writeWorld30(w);assert.equal(readWorld30().records.length,29);
 const x=makePlayer();prepare(x);const id=run30(x).id;x.floor=20;milestone30(x,true);milestone30(x,true);assert.equal(run30(x).chapters.length,1);assert.equal(run30(x).id,id);assert.equal(run30(x).maxFloor,20);x.minutes=1440;simulate30(x);const floor=run30(x).rivals[0].floor;simulate30(x);assert.equal(run30(x).rivals[0].floor,floor);x.minutes+=1440;simulate30(x);assert(run30(x).rivals[0].floor>floor);assert.equal(readWorld30().houses.length,5);assert.equal(slotKey,'mage-cavern-10.1');
 const s=technique('bolt'),old=power25(x,s);run30(x).research.bolt=2;assert(Math.abs(power25(x,s)-old-.1)<.00001);
 const merged=mergeWorld30(emptyWorld30(),w);assert.equal(mergeWorld30(merged,w).records.length,29);assert.equal(merged.houses.length,5);assert.equal(merged.memorials.length,20)
 const lines=new Set()
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)for(let k=0;k<10;k++)lines.add(line30(i,j,k))
 assert.equal(lines.size,1000)
 const r=run30(x)
 r.school='비전술';assert.equal(adjusted(x,s).cost,4);r.school='파괴술';assert(Math.abs(adjusted(x,adjusted(x,s)).damage-10.6)<1e-9)
 r.school='수호술';assert.equal(defense14(x),4)
 r.school='제어술';assert.equal(adjusted(x,s).chance,95)
 r.school='회복술';x.hp=50;battleSchool30({p:x});assert.equal(x.hp,54)
 p=x;for(let f=1;f<=81;f+=20){p.floor=f;field30(p,{type:'normal'})}
 assert.equal(r.clues.length,5);assert(learn28(p,'echo30'));assert(area21('echo30'))
 r.rivals[0].status='실종';r.rivals[0].floor=p.floor;r.rescue=r.rivals[0].name;field30(p,{type:'normal'});assert.equal(p.gold,50);assert.equal(r.rescue,undefined)
 const a={name:'A',uid:1,hp:30,age:24,bonds:{B:8}},b={name:'B',uid:2,hp:30,age:26,bonds:{A:8}};x.party=[a,b];npcLife30(x);assert.equal(a.partner30,2);assert.equal(b.partner30,1)
 p=makePlayer();prepare(p);arrival(p,20);p.gold=400;p.blessing=4;let oldTown=p.town
 surface30=()=>{};town=()=>{};enterSurface30();assert.equal(p.gold,150);assert.equal(p.floor,1);leaveSurface30();assert.equal(p.floor,20);assert.equal(p.blessing,4);assert.equal(p.town,oldTown)
 for(let f=5;f<=100;f+=5){const y=makePlayer();prepare(y);y.floor=f;const boss=new Pack(y,[f===5?'king':f===10?'lich':'d'+f],()=>.5);assert.equal(boss.units[0].phase,1);assert(boss.units[0].hp>0)}
 const active=p;start16=(ids,mode)=>{battle=new Pack(p,ids,()=>.5)};beginTraining30(20,true);assert.notEqual(active,p);p.gold=0;p.dead=true;storeRun();exitTraining30('done');assert.equal(active,p);assert.equal(p.gold,150);assert.equal(p.dead,false)
 console.log('1,000 distinct dialogue combinations, school effects, clues, signature spell, rescue, autonomous bonds, surface return and isolated boss practice OK')
 console.log('v30 world archive: 29 runs, deduplication, five houses, 20 memorials, replacement, reload, chapter and rival simulation, research bonus OK')
}
