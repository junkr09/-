const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const cwd=fs.mkdtempSync(require('node:os').tmpdir()+'/crown-')
const child=spawn(process.execPath,[__dirname+'/server.cjs'],{cwd,env:{...process.env,PORT:18932}})
async function api(op,args={}){
 const res=await fetch('http://127.0.0.1:18932/api',{method:'POST',body:JSON.stringify({op,...args})})
 return res.json()
}
async function test(){
 await new Promise(resolve=>setTimeout(resolve,400))
 const first=await api('new',{r:0,args:[42,2,1,10]})
 const players=[first.token]
 for(let r=1;r<7;r++){
 const join=await api('join',{room:first.room,r})
 assert(join.pending)
 for(let j=0;j<=Math.floor(r/2);j++)await api('admit',{token:players[j],yes:true})
 const response=await api('poll',{token:join.token})
 assert.equal(response.r,r)
 players.push(join.token)
 }
 for(let i=0;i<4;i++){
 const v=await api('vote',{token:players[i],yes:true})
 assert.equal(v.g.paused,i<3)
 }
 const result=await api('act',{token:players[2],a:'세율',i:17})
 assert.equal(result.g.tax,17)
 assert((await api('act',{token:players[0],a:'세율',i:19})).error)
 for(const token of players)assert.equal((await api('poll',{token})).g.tax,17)
 console.log('7 seats, majority votes, role isolation and sync passed')
}
test().finally(()=>child.kill())
