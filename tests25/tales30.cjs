const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../docs',f),'utf8');
const code=[...['chapter18.js','company.js','frontier.js','expedition.js','arcana28.js','impact28.js','world30.js'].map(read),read('index.html').split('<script>')[1].split('if(drill){')[0]].join('\n');
const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k===Symbol.iterator?function*(){}:k==='length'?0:k==='complete'?false:dummy});
const storage=new Map();vm.runInNewContext(code+'\n('+checks.toString()+')()', {assert,console,Element:class{},document:dummy,location:{hash:''},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:dummy,Image:class{style={}},confirm:()=>true,requestAnimationFrame:()=>0,setInterval:()=>0});
function checks(){
 p=makePlayer();prepare(p);arrival(p,5,()=>.3);battle=null
 const seed=p.town.candidates[0];offer166(p,[seed],'',()=>0)
 const m=p.party[0],done=()=>{}
 let opts,line
 speech26=(m,b,t,text,choices)=>{opts=choices;line=text}
 storeRun=()=>{}
 assert.equal(tales30.length,24)
 assert.equal(new Set(tales30.map(t=>t[1])).size,24)
 for(const job of jobs)assert.equal(tales30.filter(t=>t[0]===job).length,4)
 const lines=new Set()
 for(const t of tales30){
  assert.equal(t.length,10)
  for(const text of [t[2],t[3],t[5],t[7],t[8],t[9],...echoes30[t[1]]])lines.add(text)
  for(const choice of [0,1]){
   m.job=t[0];m.trust=59;m.personal30={title:t[1],stage:0,at:0}
   sceneTale30(m,done);assert.equal(line,t[2]);assert(!echo30(m,0))
   const b={p,units:[{name:'테스트'}],startHP30:{}}
   aftermath30(b);aftermath30(b)
   sceneTale30(m,done);assert.equal(line,t[2])
   m.trust=60;sceneTale30(m,done);assert.equal(line,t[3]);opts[choice][1]()
   assert.equal(line,t[choice?7:5]);assert(echo30(m,0)&&echo30(m,1))
   m.personal30=JSON.parse(JSON.stringify(m.personal30))
   aftermath30(b);sceneTale30(m,done);assert.equal(line,t[choice?9:8])
   const trust=m.trust;sceneTale30(m,done);assert.equal(m.trust,trust)
  }
 }
 assert.equal(lines.size,192)
 const b={p,units:[{race:'오크'}],round:1,log(){},startHP30:{[m.uid]:m.maxHp}}
 m.hp=1;aftermath30(b);assert.equal(penalty30(b,m),.95)
 assert.equal(penalty30({...b,units:[{race:'용'}]},m),1)
 for(let i=0;i<4;i++)fright30(p,m,b,'후퇴')
 assert.equal(m.fear30.level,3);assert.equal(penalty30(b,m),.85)
 m.hp=m.maxHp;aftermath30(b);assert.equal(m.fear30.level,2)
 fearsPanel30(m,done);opts[0][1]();assert.equal(m.fear30.level,1)
 fearsPanel30(m,done);assert(opts[0][2])
 p.gold=100;rest(p,1,()=>.3);assert(!m.fear30)
 whisper30(p,'test','구조',4);whisper30(p,'test','구조',4)
 assert.equal(reputation30(p),0);assert(!reactRumor30(m,done))
 tick17(p,180);assert.equal(reputation30(p),2);assert(reactRumor30(m,done));assert(!reactRumor30(m,done))
 tick17(p,1260);assert.equal(reputation30(p),4)
 tick17(p,5760);assert.equal(reputation30(p),0)
 whisper30(p,'bad','실종',-4);tick17(p,1440);assert.equal(reputation30(p),-4)
 console.log('24 stories, 48 routes, 192 unique lines, trust gates, recall, fear, recovery and reputation OK')
}
