const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/../docs/crown-and-empire/index.html','utf8')
const scripts=[...source.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
const {world,tick,action,roles}=Function(scripts[0][1]+';return {world,tick,action,roles}')()
for(const d of [0,2,4]){
 let alive=0,total=0
 for(let seed=1;seed<=12;seed++){
 const g=world(seed,d)
 g.paused=false
 for(let day=0;day<36000&&!g.over;day++)tick(g)
 alive+=+!g.over;total+=g.treasury
 assert(g.land.every(p=>p.stock.every(x=>x>=0)))
 }
 console.log('difficulty',d,'survivors',alive,'reserve',total/12)
}
let g=world(9)
g.humans=[0,2,4]
assert(!action(g,4,'예산',500))
assert(!action(g,0,'건설',0,0))
assert(action(g,4,'건설',0,0))
g.paused=false
for(let i=0;i<30;i++)tick(g)
assert.equal(g.land[0].build[0],2)
assert(action(g,4,'예산',500))
assert(action(g,2,'승인'))
assert(!action(g,0,'폐회'))
assert(action(g,0,'승인'))
assert(action(g,0,'폐회'))
g=world(77);g.paused=false
g.nations[1].relation=100
action(g,3,'합병',1)
assert(g.won)
tick(g);assert.equal(g.day,1)
g=world(77);g.paused=false;g.tax=35
for(let i=0;i<3600;i++)tick(g)
assert(g.over)
const noop=()=>{},ctx=new Proxy({},{get:()=>noop})
const mock={value:0,getContext:()=>ctx}
const doc={getElementById:()=>mock,createElement:()=>mock}
Function('document','window','setInterval',scripts[0][1]+scripts[1][1]+`
g=world(1)
for(r=0;r<7;r++)for(tab=0;tab<4;tab++)render()
`).call(null,doc,{onkeydown:null},noop)
