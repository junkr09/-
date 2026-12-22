;(()=>{
const d=document.createElement('dialog'),cfg=window.mageConfig||{}
d.id='net'
d.innerHTML=`<style>#tools{flex-wrap:wrap;gap:4px}#net{color:#eee9fa;background:#17192e;border:1px solid #8278ab;border-radius:16px;width:min(94vw,440px);max-height:85dvh;padding:18px;line-height:1.55}#net::backdrop{background:#040619cf}#net input,#net textarea,#net select{box-sizing:border-box;background:#0e1022;color:white;font-size:16px;padding:10px;border:1px solid #504d74;border-radius:8px;width:100%;margin:4px 0}#net button{margin:3px 0;min-height:43px}#net output{display:block;color:#ffda93;white-space:pre-wrap;overflow-wrap:anywhere;position:sticky;bottom:0;background:#17192e}#net h3{color:#bdd5ff;margin:12px 0 5px}#net [hidden]{display:none}</style>
<button id="nclose" style="float:right">닫기</button><h3>✦ 모험가 수첩</h3>
<p id="nstate"></p>
<details open><summary>의견 보내기</summary>
<select id="ncat"><option>버그 신고</option><option>밸런스</option><option>기능 제안</option><option>디자인</option><option>플레이 후기</option></select>
<textarea rows="3" id="nmsg" maxlength="600" placeholder="개인정보 없이 상황을 알려줘."></textarea>
<small id="nctx"></small><br><button id="ncopy">내용 복사</button> <button id="nsend" disabled>개발자에게 전송</button></details>
<section hidden id="nguest"><h3>선택 사항 · 계정 연결</h3>
<input id="nmail" type="email" placeholder="이메일" autocomplete="email"><input id="npw" type="password" placeholder="비밀번호 8자 이상" autocomplete="current-password">
<button id="nlogin">로그인</button> <button id="njoin">회원가입</button></section>
<section hidden id="naccount"><h3>클라우드 · 수동 동기화</h3>이 기기의 자동 저장과 별개야. 공용 기기에서는 로그아웃해도 로컬 기록이 남아.<br>
<label><input type="checkbox" style="width:auto" id="nworld"> 전설서와 세계 기록도 함께 저장</label><br><button id="nup">현재 모험 저장</button> <button id="ndown">불러오기</button> <button id="nout">로그아웃</button>
<h3>친구 랭킹 · 자율 등록</h3>닉네임과 도달 층이 다른 회원에게 공개돼.
<input maxlength="12" id="nnick" placeholder="닉네임"><button id="npost">기록 등록</button> <button id="nlist">상위 20명</button> <button id="ndel">내 기록 삭제</button><ol id="nranks"></ol></section><output id="nstatus"></output>`
document.body.append(d)
const el=id=>d.querySelector('#n'+id),tell=s=>el('status').textContent=s
let db,user,busy=false
function bind(id,fn){el(id).onclick=async()=>{
 if(busy)return
 busy=true;tell('처리 중…')
 try{await fn()}catch(e){console.warn(e.code||'network');tell(e.tip||'처리 실패 · 연결, 이메일 인증 및 입력 내용을 확인해 줘.')}
 finally{busy=false}
}}
const stop=tip=>{throw {tip}}
async function run(query){let {data,error}=await query;if(error)throw error;return data}
function account(u){
 user=u;el('account').hidden=!u;el('guest').hidden=!db||!!u;el('send').disabled=!db
 el('state').textContent=u?'계정 연결됨':db?'게스트 · 이 기기에 자동 저장':'게스트 · 서버 설정 전이야. 의견을 복사해서 공유해 줘.'
 el('ranks').replaceChildren();el('nick').value=''
}
async function open(){
 if(busy)return
 d.showModal();tell('');account(user)
 el('ctx').textContent='v21.0 · '+(p?.floor||1)+'층 · '+(drill||preview?'연습':battle?'전투':'탐험')
 if(!cfg.url||!cfg.key)return
 busy=true
 try{
 if(!db){
 if(!window.CloudAPI)await new Promise((yes,no)=>{let s=document.createElement('script');s.src='api.js';s.onload=yes;s.onerror=no;document.head.append(s)})
 db=CloudAPI.createClient(cfg.url,cfg.key,{auth:{detectSessionInUrl:false}})
 }
 account((await run(db.auth.getSession())).session?.user)
 }catch{tell('서버 설정 또는 연결을 확인해 줘.')}finally{busy=false}
}
for(let node of [$('tools'),$('home').querySelector('article')]){
 let b=document.createElement('button');b.textContent='온라인 · 의견';b.onclick=open;node.append(b)
}
el('close').onclick=()=>d.close()
d.onkeydown=e=>e.stopPropagation()
const note=()=>({category:el('cat').value,message:el('msg').value.trim()||stop('의견을 입력해 줘.'),context:el('ctx').textContent})
bind('copy',async()=>{const text=Object.values(note()).join('\n');try{await navigator.clipboard.writeText(text);tell('복사 완료')}catch{tell(text)}})
bind('send',async()=>{await run(db.from('mage_notes').insert(note()));el('msg').value='';tell('전송 완료')})
for(let [id,method] of [['join','signUp'],['login','signInWithPassword']])bind(id,async()=>{
 let email=el('mail').value.trim(),password=el('pw').value
 if(!email||password.length<8)stop('이메일과 비밀번호 8자 이상을 입력해 줘.')
 let data=await run(db.auth[method]({email,password}))
 el('pw').value='';account(data.session?.user);tell(user?'연결 완료 · 로컬 진행 유지':'메일 인증 후 로그인해 줘.')
})
bind('out',async()=>{await run(db.auth.signOut({scope:'local'}));account(null);tell('로그아웃 완료')})
function parse(s){
 let a=JSON.parse(s)
 if(!a?.p||a.p.dead||!Array.isArray(a.rooms)||!a.rooms[a.room])stop('유효한 모험 기록이 없어.')
 return a.p
}
function local(){
 if(drill||preview||animating||transitioning||chestAnimating||over||battle)stop('일반 탐험 지도에서 이용해 줘.')
 if(!suspended)storeRun()
 let s=localStorage.getItem(slotKey);parse(s);return s
}
const slot=()=>db.from('mage_saves')
bind('up',async()=>{
 let payload=local(),old=await run(slot().select('revision,stamp').maybeSingle())
 if(old&&!confirm(new Date(old.stamp).toLocaleString()+' 서버 기록을 현재 모험으로 교체할까?'))return tell('취소됨')
 if(el('world').checked){
  const save=JSON.parse(payload);save.archive30=readWorld30();payload=JSON.stringify(save)
  if(new Blob([payload]).size>2000000)stop('세계 기록 포함 시 서버 용량을 넘습니다. 체크를 해제하고 현재 모험만 저장하세요.')
 }
 let row={payload,revision:crypto.randomUUID(),stamp:new Date().toISOString()}
 await run((old?slot().update(row).eq('revision',old.revision):slot().insert(row)).select('revision').single())
 tell('서버 저장 완료')
})
bind('down',async()=>{
 if(drill||preview||battle||animating||transitioning||chestAnimating)stop('일반 탐험 지도에서 이용해 줘.')
 let a=await run(slot().select('payload,stamp').maybeSingle())
 if(!a)stop('서버에 저장된 모험이 없어.')
 let hero=parse(a.payload)
 if(!confirm(new Date(a.stamp).toLocaleString()+' · '+hero.floor+'층 Lv.'+hero.level+' 기록으로 이 기기의 모험을 교체할까?'))return tell('취소됨')
 const save=JSON.parse(a.payload),remote=save.archive30;delete save.archive30
 if(remote&&confirm('전설서와 세계 기록도 병합할까요? 기존 마을의 주택과 묘비를 우선합니다.'))writeWorld30(mergeWorld30(readWorld30(),remote))
 localStorage.setItem(slotKey,JSON.stringify(save));suspended=true;location.reload()
})
async function list(){
 let rows=await run(db.rpc('mage_top'))
 el('ranks').replaceChildren(...rows.map(r=>{let li=document.createElement('li');li.textContent=r.nickname+' · '+r.depth+'층';return li}))
 tell(rows.length?'공개 기록':'등록된 기록이 없어.')
}
bind('list',list)
bind('post',async()=>{
 let depth=parse(local()).floor||1,nickname=el('nick').value.trim()||stop('닉네임을 입력해 줘.')
 await run(db.from('mage_scores').upsert({owner:user.id,nickname,depth}));await list()
})
bind('del',async()=>{if(confirm('공개 기록을 삭제할까?')){await run(db.from('mage_scores').delete().eq('owner',user.id));await list()}else tell('취소됨')})
})()
