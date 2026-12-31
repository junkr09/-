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
const doc={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>mock,createElement:()=>mock}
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
assert(action(g,1,'편성',0));assert(action(g,1,'지휘',1));assert(action(g,1,'출정',0))
g.paused=false
for(let i=0;i<4;i++)tick(g)
assert.equal(g.reports.length,1)
assert(action(g,1,'편성',1))
assert(action(g,1,'출정',2))
assert.deepEqual(g.battle.ops[0].ids,[1])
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
g=world(243,3);g.humans=[1];g.paused=false
const act=(a,i,j)=>action(g,1,a,i,j)
assert(!act('예산',375))
assert(act('고용',2));assert.equal(g.roster[1][1].dept,2)
assert(!act('임명',1,3));assert(act('임명',1,2))
assert(act('분할',0,210))
assert.equal(g.forces[0].size+g.forces[2].size,480)
assert(act('전쟁',1))
for(const [id,k] of [[0,0],[2,1],[1,2]]){
 assert(act('편성',id))
 assert(act('출정',k))
 assert(!act('편성',id));assert(!act('분할',id,10))
}
assert.equal(g.battle.ops.length,3)
g=JSON.parse(JSON.stringify(g))
for(let day=0;day<6;day++)tick(g)
assert.equal(g.archive.length,3);assert.equal(g.unread.length,3)
assert.equal(g.battle.ops.length,0)
for(const v of g.archive){
 assert.equal(v.rows.reduce((x,y)=>x+y.lost,0),v.lost)
 assert(v.enemyCount>=v.theirLoss)
}
assert(act('긴급'))
const cash=g.cash[1],treasury=g.treasury
assert(!act('예산',0));assert(!act('예산',-50));assert(!act('예산',350.2))
assert(act('예산',treasury,1));assert(!g.receipts[1].ok)
assert.equal(g.treasury,treasury);assert.equal(g.cash[1],cash)
assert(act('예산',737,2));assert(g.receipts[1].ok)
assert.equal(g.cash[1],cash+737);assert.equal(g.treasury,treasury-737);assert(!act('예산',123))
console.log('Department isolation, concurrent operations, reports, requests passed')
g=world(5,3);g.humans=[1];g.cash[1]=10000
for(const i of [10,10,3])assert(act('모집',i))
assert.deepEqual(g.forces.slice(2).map(f=>f.name),['제1 기마부대','제2 기마부대','제1 궁병부대'])
assert(!act('통합',2,4))
assert(act('분할',2,40));assert.equal(g.forces[5].name,'제3 기마부대')
assert(act('전쟁',1));assert(act('편성',5));assert(act('출정',1))
assert(!act('통합',2,5));assert(act('통합',2,3))
assert.deepEqual(g.battle.ops[0].ids,[4])
g.paused=false
tick(g);tick(g);assert(g.battle.raid)
assert(act('편성',0));assert(act('출정',5))
for(let t=0;t<6;t++)tick(g)
assert.equal(g.archive[0].k,5)
assert(g.archive[0].win);assert(g.archive[0].analysis.includes('증원군'))
assert(act('후퇴'));assert(act('통합',2,4));assert.equal(g.forces[2].size,160+40-g.archive[1].lost)
let deaths=0,flanks=0,defended=0,ignored=0
for(let seed=1;seed<=100;seed++){
 g=world(seed*19873,3);g.humans=[1];g.paused=false
 assert(act('모집',10));assert(act('전쟁',1));assert(act('지휘',0))
 assert(act('편성',0));assert(act('편성',2));assert(act('출정',3))
 for(let t=0;t<8;t++)tick(g)
 const battle=g.archive.find(v=>v.k===3),raid=g.archive.find(v=>v.k===5)
 assert(raid&&battle&&battle.analysis&&raid.analysis)
 if(battle.dead){deaths++;assert.equal(g.roster[1].length,0);assert(!act('지휘',0))}
 if(battle.flank){flanks++;assert(battle.analysis.includes('기병'))}
 ignored+=+!raid.win
 for(const x of g.archive){assert.equal(x.rows.reduce((s,a)=>s+a.lost,0),x.lost);assert.equal(x.rows.reduce((s,a)=>s+a.count,0),x.before)}
 g=world(seed*19873,3);g.humans=[1];g.paused=false
 act('전쟁',1);tick(g);tick(g);act('편성',0);act('출정',5)
 for(let t=0;t<6;t++)tick(g)
 defended+=+g.archive[0].win
}
assert(flanks>0&&deaths>0&&defended>100-ignored)
console.log({deaths,flanks,defended,ignored})
Function('document','window','setInterval','assert',scripts[0][1]+scripts[1][1]+`
g=world(15,3);r=1;g.humans=[1];g.paused=false
for(const a of [['모집',10],['전쟁',1],['편성',2],['지휘',0],['출정',1]])assert(action(g,1,...a))
folder=11;generalDept=2;tab=4;view=3
for(let i=0;i<8;i++){
 tick(g)
 const text=panel()
 assert(text.includes('기마병')&&text.includes('군사 인사부'))
 if(i===2)assert(text.includes('방어 요청'))
 assert(!text.includes('undefined'))
}
render()
for(const entry of g.archive){
 const html=details4(entry)
 assert(html.includes(entry.dead?'전사':'생존')&&html.includes(entry.analysis))
}
assert(relationTone(10)!==relationTone(90))
assert(relationTone(10)!==relationTone(30))
console.log('Map, personnel tree and reports passed')
`).call(null,doc,{},noop,assert)
{
 const k=world(11);k.humans=[0];k.paused=false
 delete k.civic
 assert(action(k,0,'접견',0,2))
 assert(!action(k,0,'접견',0,2))
 for(let i=0;i<3;i++){
 assert(action(k,0,'개혁',i,i%2))
 assert(!action(k,0,'개혁',i,0))
 assert(action(k,0,'협상',i,i))
 assert(!action(k,0,'후속',i,0))
 }
 assert.equal(k.civic.pacts.length,0)
 for(let i=0;i<4;i++)tick(k)
 for(let i=0;i<3;i++){
 assert(action(k,0,'후속',i,0))
 assert(!action(k,0,'후속',i,0))
 assert(!action(k,0,'개혁',i,1))
 }
 assert(action(k,0,'발전'))
 assert.equal(k.civic.level[0],1)
 let m=world(31);m.humans=[1];m.paused=false
 assert(!action(m,0,'파견',0,0))
 assert(!action(m,1,'파견',0,1))
 assert(action(m,1,'파견',0,0))
 assert(action(m,1,'파견',2,1))
 assert(!action(m,1,'파견',1,0))
 assert(!action(m,1,'분할',0,100))
 m=JSON.parse(JSON.stringify(m))
 assert(action(m,1,'전쟁',1))
 assert(m.battle)
 assert(!action(m,1,'편성',0))
 assert(action(m,1,'복귀',0))
 assert(action(m,1,'편성',0))
 for(let i=0;i<4;i++)tick(m)
 assert(action(m,1,'후속',2,0))
 assert.equal(m.civic.duties.length,0)
}
Function('document','window','setInterval','assert',scripts[0][1]+scripts[1][1]+`
g=world(4);for(r=0;r<=1;r++){
 dept=11;tab=0
 for(mode6=0;mode6<4;mode6++){focus6=-1;render();assert(!hub().includes('undefined'))}
 mode6=0
 for(focus6=0;focus6<(r?8:6);focus6++)assert(!hub().includes('undefined'))
}
console.log('Royal initiatives, army duties, recall, save and UI passed')
`).call(null,doc,{},noop,assert)
{
 let m=world(37);m.humans=[1];m.cash[1]=10000
 const army=m.forces[0].size
 for(let cycle=0;cycle<100;cycle++){
 for(const i of [0,1]){
 const initial=m.forces[i].size
 assert(action(m,1,'분할',i,40))
 assert.equal(m.forces.length,3)
 assert.equal(m.forces[2].seq,2)
 assert.equal(m.forces[2].name,m.forces[i].name.replace('제1','제2'))
 assert.equal(m.forces[2].size+m.forces[i].size,initial)
 assert(cycle%2?action(m,1,'통합',2,i):action(m,1,'통합',i,2))
 assert.equal(m.forces[i].size,initial)
 assert.equal(m.forces.length,2)
 m=JSON.parse(JSON.stringify(m))
 }
 }
 assert(action(m,1,'모집',10,0,'청룡'))
 assert(action(m,1,'분할',2,50))
 assert(action(m,1,'분할',2,20))
 assert(action(m,1,'파견',1,4))
 assert(action(m,1,'통합',2,3))
 assert.equal(m.civic.duties[0].force,3)
 assert.equal(m.forces[3].name,'제3 기마부대')
 assert(action(m,1,'분할',2,10))
 assert.equal(m.forces[4].name,'제2 기마부대')
 assert.equal(m.forces[2].name,'제1 기마부대 · 청룡')
 assert(action(m,1,'통합',4,2))
 delete m.numbering7
 for(const f of m.forces){delete f.seq;delete f.alias}
 m.forces[3].name='제17 기마부대';m.counters[10]=17
 assert(action(m,1,'분할',2,5))
 assert.equal(m.forces[3].name,'제2 기마부대')
 assert.equal(m.forces[2].name,'제1 기마부대 · 청룡')
 assert.equal(m.civic.duties[0].name,m.forces[3].name)
 assert.equal(m.forces[4].name,'제3 기마부대')
 assert.equal(m.forces[0].size,army)
 console.log('200 split/merge cycles, numbering gaps, legacy saves and duty indices passed')
}
Function('document','window','setInterval','assert','innerWidth','localStorage','setTimeout',scripts[0][1]+scripts[1][1]+`
g=world(7);r=1;g.humans=[1];dept=11;tab=0
mockSetup()
function mockSetup(){document.getElementById('side').scrollIntoView=()=>{}}
assert(panel().includes('육군 임무')&&!panel().includes('왕도 순찰'))
browseDuty(0);assert(panel().includes('왕도 순찰')&&!panel().includes('연안 초계'))
browseDuty(1);assert(!panel().includes('왕도 순찰')&&panel().includes('연안 초계'))
jump6(0,2,true);doIt('파견',2,1);browseDuty(2);assert(panel().includes('연안 초계'))
g.paused=false;for(let i=0;i<4;i++)tick(g)
browseDuty(3);assert(panel().includes('후속 결정'))
go(4);section4(1);folder=1
assert(!panel().includes('분할 인원'))
editForce=0;assert.equal(panel().split('분할 인원').length,2)
doIt('분할',0,70);assert(!panel().includes('분할 인원'))
editForce=2;assert.equal(panel().split('분할 인원').length,2)
doIt('통합',2,0);assert(!panel().includes('제2 검병부대'))
console.log('Mission tree and single editor passed')
`).call(null,doc,{},noop,assert,390,{},noop)
