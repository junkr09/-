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
 console.log('v30 world archive: 29 runs, deduplication, five houses, 20 memorials, replacement, reload, chapter and rival simulation, research bonus OK')
}
