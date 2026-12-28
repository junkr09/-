// 원정 시간과 기록은 게임 한 판의 데이터에 포함한다.
function clock17(x){
 const t=x.minutes??480
 return (1+Math.floor(t/1440))+'일차 '+String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
function tick17(x,n){x.minutes=(x.minutes??480)+n;for(const k of Object.keys(x.frontier?.groups||{}))group25(x,k);simulate30(x)}
function night17(x){let h=Math.floor((x.minutes??480)/60)%24;return h>=20||h<6}
function history17(x,m,reason){
 record26(x,m.name+" · "+reason,m);
 ;(x.past??=[]).unshift({name:m.name,job:m.job,level:m.level,lineage:m.lineage,from:m.joinedAt||'?',to:x.floor,time:clock17(x),reason,wins:m.wins-(m.joinWins||0),team:x.team||'자유 원정대'})
}
function archive17(){
 modal('지난 동료들',p.past.map(a=>a.name+' · '+a.lineage+' '+a.job+' Lv.'+a.level+'\n'+a.team+' · '+a.from+'층 → '+a.to+'층 · '+a.wins+'승\n'+a.time+' · '+a.reason).join('\n\n')||'아직 헤어진 동료가 없어.',[['수첩으로',journal]])
}
function hub17(x){return Math.max(5,5*Math.floor((x.floor-1)/5))}
function board17(x){
 if(x.floor>=10&&x.floor<100){
 const f=x.floor+1,g=60+x.floor
 return [['승리','전투 2회 승리',2,g,'쉬움'],['all6','적 5마리 처치',5,g,'쉬움'],['rear6','후열 4마리 처치',4,g*2,'중간'],['승리5','전투 5회 승리',5,g*2,'중간'],['red','정예 '+forms['d'+f].name+' 처치',1,g*3,'어려움'],['ash','정예 '+forms['d'+(f+1)].name+' 처치',1,g*3,'어려움']]
 }
 return missions
}
function meet17(id){
 if(p.met[p.floor]||rooms[id].visited||rooms[id].type!=='normal'||rooms[id].monster||p.floor%10===0)return false
 if(p.encounters[p.floor]===undefined)p.encounters[p.floor]=Math.random()<.4
 if(!p.encounters[p.floor])return false
 
 const teams=[...originalTeams,'새벽별 탐사대'].filter(v=>v!==p.team)
 const group=pick16(teams.filter(k=>Math.abs(group25(p,k).floor-p.floor)<=2)),next=()=>visit(id,true)
 if(!group)return false
 p.met[p.floor]=true
 modal('횃불 너머의 원정대',group+'의 정찰병이 길을 묻는다. “잠깐 쉬어 갈래? 우린 계단 위치를 알고 있어.”',[
 ...encounter25(group,next),['식량 1개와 길 정보를 교환',()=>{consume('bread');rooms.find(r=>r.type==='stairs').marked=true;note16(group+'에게서 계단 위치를 들었다.');next()},!countItem(p,'bread')],
 ['함께 휴식 · 1시간',()=>{tick17(p,60);for(const m of p.party)mood(m,1,5,'다른 원정대와 쉬었다');p.mental=Math.min(100,p.mental+8);next()}],
 ['물자 거래 · 5G로 식량 1개',()=>{if(p.gold>=5&&addItem(p,'bread')){p.gold-=5;world25(p).trade++;note16(group+'와 물자를 거래했다.')}next()},p.gold<5||!canFit(p,'bread')],
 ['탐험 기록 교환',()=>{p.mental=Math.min(100,p.mental+4);const books=p.books23??=[];if(Math.random()<.25){const book=books23.find(v=>!books.includes(v));if(book){books.push(book);note16(group+'에게서 '+book+'을 얻었다.')}}next()}],
 ...p.left.filter(m=>m.hp>0&&!m.hire&&!p.party.some(v=>v.uid===m.uid)).slice(0,1).map(m=>[m.name+'와 재회 · 재합류 제안',()=>{if(p.party.length<4&&m.trust>=40){p.left=p.left.filter(v=>v!==m);p.party.push(m);m.joinedAt=p.floor;m.joinWins=m.wins;record26(p,m.name+" 재합류",m);mood(m,5,5);note16(m.name+'와 다시 합류했다.')}else note16(m.name+'와 인사를 나눴다.');next()},p.party.length>=4]),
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
 b.logs.push(p.diary[0]);const text=m.name+' · '+(heal?'마지막 치유 +15':'최후의 방벽 · 다음 피해 무효');if(b.pack){b.emit(text,0,[],'last28');Object.assign(b.events.at(-1),{kind:'last28',member:m.name,art:skin(m)})}else b.events.push({kind:'last28',member:m.name,art:skin(m),text})
}
