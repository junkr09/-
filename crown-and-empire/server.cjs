const fs=require('node:fs'), http=require('node:http'),{randomUUID}=require('node:crypto')
const html=fs.readFileSync(__dirname+'/../docs/crown-and-empire/index.html','utf8')
const {world,tick,action,settle}=Function(html.split('<script id="engine">')[1].split('</script>')[0]+';return {world,tick,action,settle}')()
const rooms=fs.existsSync('rooms.json')?JSON.parse(fs.readFileSync('rooms.json')):{}
function save(){
 fs.writeFileSync('rooms.tmp',JSON.stringify(rooms),{mode:0o600})
 fs.renameSync('rooms.tmp','rooms.json')
}
const now=()=>Date.now()
function sync(b){
 const g=b.g
 g.humans=Object.values(b.players).filter(p=>now()-p.time<9000&&p.accepted).map(p=>p.r)
 if(!g.humans.length)g.paused=true
 if(g.join&&now()>g.join.end)g.join=null
 if(g.vote&&now()>g.vote.end)g.vote=null
 settle(g)
}
function handle(q){
 let key=q.token,room=Object.keys(rooms).find(k=>Object.hasOwn(rooms[k].players,key))
 const valid=Number.isInteger(q.r)&&q.r>=0&&q.r<7
 if(q.op==='new'&&valid){
 const [seed,d,m,t,risk]=q.args
 if(!Number.isInteger(seed)||![0,1,2,3,4].includes(d)||![0,1,2].includes(m)||![10,20,40,60].includes(t))throw Error()
 do{room=randomUUID().slice(0,6).toUpperCase()}while(rooms[room])
 key=randomUUID()
 rooms[room]={players:{[key]:{accepted:true,r:q.r,time:now()}},g:world(seed,d,m,t),clock:0}
 }
 if(q.op==="new"&&valid&&[1,2,3].includes(q.args[4]))rooms[room].g.risk=q.args[4]*2-2
 if(q.op==="join"&&valid){
 room=q.room
 const b=rooms[room]
 if(!b?.g||b.g.join||Object.values(b.players).some(p=>p.accepted&&p.r===q.r))return {error:'빈 직책 또는 방 코드를 확인해.'}
 key=randomUUID()
 b.players[key]={r:q.r,time:now()}
 b.applicant=key;b.g.join={r:q.r,yes:[],end:now()+60000}
 }
 const b=rooms[room]
 if(!b)return {error:'접속 기록 없음'}
 const g=b.g,p=b.players[key],r=p.r
 p.time=now()
 if(!p.accepted)return b.applicant===key&&g.join?{token:key,pending:true}:{error:'가입 미승인'}
 sync(b)
 if(q.op==='act'){
 if(!action(g,r,q.a,q.i,q.j,q.label))return {error:'요청 조건 또는 권한 확인 필요'}
 }
 if(q.op==='admit'&&g.join){
 if(q.yes&&!g.join.yes.includes(r))g.join.yes.push(r)
 if(g.join.yes.filter(x=>g.humans.includes(x)).length>g.humans.length/2){
 b.players[b.applicant].accepted=true;g.join=null;sync(b)
 }
 }
 if(q.op==='vote'&&!g.over&&!g.meeting){
 if(!g.vote){
 if(now()<b.cool)return {error:'재요청은 30초 뒤 가능'}
 g.vote={end:now()+10000,yes:[]};b.cool=now()+30000
 }
 g.vote.yes=g.vote.yes.filter(x=>x!==r&&g.humans.includes(x))
 if(q.yes)g.vote.yes.push(r)
 if(g.vote.yes.length>g.humans.length/2){g.paused=!g.paused;g.vote=null}
 }
 if(q.op!=='poll')save()
 return {token:key,room,r,g}
}
setInterval(()=>{
 for(const b of Object.values(rooms)){
 sync(b)
 if(!b.g.paused&&++b.clock>=b.g.seconds){tick(b.g);b.clock=0}
 }
},1000)
setInterval(save,5000).unref()
http.createServer(async(req,res)=>{
 if(req.method==='GET'){res.setHeader('Content-Type','text/html;charset=utf-8');return req.url==='/play'?res.end(html):res.writeHead(302,{Location:'/play'}).end()}
 try{
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>4096)throw Error()}
 res.end(JSON.stringify(handle(JSON.parse(body))))
 }catch{res.end('{"error":"요청 확인 필요"}')}
}).listen(Number(process.env.PORT||8080))
