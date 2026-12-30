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
g=world(77,0);g.paused=false
g.nations[1].relation=100
action(g,3,'합병',1)
assert(g.won)
tick(g);assert.equal(g.day,1)
g=world(77);g.paused=false;g.auto[2]=false;g.tax=35
for(let i=0;i<3600;i++)tick(g)
assert(g.over)
const noop=()=>{},ctx=new Proxy({},{get:()=>noop})
const mock={style:{},value:0,getContext:()=>ctx}
const doc={querySelectorAll:()=>[],getElementById:()=>mock,createElement:()=>mock}
Function('document','window','setInterval',scripts[0][1]+scripts[1][1]+`
g=world(1)
for(r=0;r<7;r++){
 for(tab=0;tab<5;tab++)render()
 tab=0
 for(dept=-1;dept<=10;dept++){const html=hub();if(!html||html.includes('undefined'))throw Error(r+' '+dept)}
 dept=-1
}
for(let seed=0;seed<35;seed++){
 g=world(78341*seed)
 const {grid,points}=geometry(g)
 if(g.nations.length<52||g.nations.length>68||g.land.length!==1||new Set(g.nations.map(n=>n.name)).size!==g.nations.length||g.nations.filter(n=>n.type===2).length!==1)throw Error('world')
 if(points.some(([x,y],i)=>grid[y*W+x]!==i))throw Error('capital '+seed)
}
console.log('All offices, departments, 35 maps passed')
`).call(null,doc,{onkeydown:null},noop)
g=world(72,3);g.humans=[1];g.cash[1]=10000
assert(action(g,1,'고용'));assert(action(g,1,'고용'));assert.equal(g.roster[1].length,3)
assert(action(g,1,'모집',10));assert(action(g,1,'전쟁',1));assert(!action(g,1,'출정',2))
assert(action(g,1,'지휘',1));assert(action(g,1,'출정',0))
g.paused=false
for(let i=0;i<4;i++)tick(g)
assert.equal(g.reports.length,1)
assert(action(g,1,'편성',1))
assert(action(g,1,'출정',2))
assert.deepEqual(g.battle.op.ids,[1])
g=world(1);g.humans=[0]
assert(action(g,0,'처리',3));assert(!action(g,0,'처리',0));assert(action(g,0,'이행'))
assert(action(g,0,'정책',1));assert(!action(g,0,'정책',1))
assert.equal(g.land.length,1)
assert(!action(g,0,'소환',1))
g.day=180;g.nations[9].relation=100;g.treasury=10000
assert(action(g,0,'합병',9));assert.equal(g.land.length,2);assert.equal(g.land[1].id,9)
assert(action(g,0,'소환',1));assert(!action(g,0,'소환',1))
assert(action(g,0,'작위',1))
assert(!action(g,0,'합병',1))
console.log('King and general checks passed')
