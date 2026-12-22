// 원정 시간과 기록은 게임 한 판의 데이터에 포함한다.
function clock17(x){
 const t=x.minutes??480
 return (1+Math.floor(t/1440))+'일차 '+String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
function tick17(x,n){x.minutes=(x.minutes??480)+n}
function night17(x){let h=Math.floor((x.minutes??480)/60)%24;return h>=20||h<6}
function history17(x,m,reason){
 (x.past??=[]).unshift({name:m.name,job:m.job,level:m.level,lineage:m.lineage,from:m.joinedAt||'?',to:x.floor,time:clock17(x),reason,wins:m.wins-(m.joinWins||0),team:x.team||'자유 원정대'})
}
function archive17(){
 modal('지난 동료들',p.past.map(a=>a.name+' · '+a.lineage+' '+a.job+' Lv.'+a.level+'\n'+a.team+' · '+a.from+'층 → '+a.to+'층 · '+a.wins+'승\n'+a.time+' · '+a.reason).join('\n\n')||'아직 헤어진 동료가 없어.',[['수첩으로',journal]])
}
function hub17(x){return x.floor>10?10:5}
function board17(x){
 return x.floor===10?[
 ['knife','단검 고블린 1명',1,55,'쉬움'],['blade','장검병 1명',1,55,'쉬움'],
 ['rear6','후열 사수 4명',4,95,'중간'],['all6','몬스터 10명',10,105,'중간'],
 ['red','붉은 송곳니 라칸 처치',1,160,'어려움'],['ash','잿빛 기사 모르트 처치',1,175,'어려움']
 ]:missions
}
function limit17(a,f,rng){
 if(f===11){
  let group=a.filter(r=>r.type==='normal').slice(0,5)
  group.forEach((r,i)=>{r.monster=true;r.foes=i%2?['blade','bonebow']:['knife','archer'];if(i<2)r.elite=i?'ash':'red'})
 }
 let pool=a.filter(r=>r.monster&&!r.elite),excess=a.filter(r=>r.monster||r.type==='bandit').length-10
 while(excess-->0){let r=pool.splice(Math.floor(rng()*pool.length),1)[0];r.monster=false;delete r.foes}
 return a
}
function meet17(id){
 if(p.met[p.floor]||rooms[id].visited||rooms[id].type!=='normal'||rooms[id].monster||p.floor===10)return false
 if(p.encounters[p.floor]===undefined)p.encounters[p.floor]=Math.random()<.4
 if(!p.encounters[p.floor])return false
 p.met[p.floor]=true
 const group=pick16([...originalTeams,'새벽별 탐사대'].filter(v=>v!==p.team)),next=()=>visit(id,true)
 modal('횃불 너머의 원정대',group+'의 정찰병이 길을 묻는다. “잠깐 쉬어 갈래? 우린 계단 위치를 알고 있어.”',[
 ['식량 1개와 길 정보를 교환',()=>{consume('bread');rooms.find(r=>r.type==='stairs').marked=true;note16(group+'에게서 계단 위치를 들었다.');next()},!countItem(p,'bread')],
 ['함께 휴식 · 1시간',()=>{tick17(p,60);for(const m of p.party)mood(m,1,5,'다른 원정대와 쉬었다');p.mental=Math.min(100,p.mental+8);next()}],
 ['인사만 하고 이동',next]])
 return true
}
function last17(b,m,why){
 if(m.lastUsed||m.trust<70||b.rng()>.35)return
 m.lastUsed=true
 const heal=m.job==='힐러'
 if(heal)b.p.hp=Math.min(b.p.maxHp,b.p.hp+15)
 else b.p.lastWard=1
 b.news=(b.news||'')+' '+m.name+'의 마지막 행동'
 note16(m.name+' · '+(heal?'마지막 치유 +15':'최후의 방벽 · 다음 피해 무효'))
 b.logs.push(p.diary[0])
}
