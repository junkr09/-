// 한 모험의 상태만 보존한다. 구버전 저장은 첫 접근 때 빈 필드를 채운다.
const guilds25=['강철 수비대','은빛 상단','별의 결사']
const sets25=['황혼','서리','태양']
function world25(x){
 const w=x.frontier??={rep:[0,0,0],favor:{},dust:0,study:0,wins:0,boss:0,links:0,orders:0,master:{},groups:{},trade:0}
 x.armory??=[]
 return w
}
function rank25(w){return Math.min(4,Math.floor((w.wins+3*w.orders)/12))}
function prestige25(w,i,n){w.rep[i]=clamp(w.rep[i]+n,-50,100)}
function favor25(i){const w=world25(p);w.favor[i]=Math.min(10,(w.favor[i]||0)+1)}
function market25(x,r=Math.random){
 const w=world25(x),day=Math.floor(x.minutes/1440),t=x.town
 if(t.marketDay!==day){
  if(t.marketDay!=null)for(const id of ['hp','mp','bread'])t.stock[id]=Math.min(9,t.stock[id]+2)
  t.marketDay=day;t.prices={};for(const id of ['hp','mp','bread'])t.prices[id]=Math.floor(r()*3)-1
 }
 return t
}
function price25(x,id,c){
 const w=world25(x)
 return Math.max(3,c-(perk26(x,'상인 기질')?1:0)+market25(x).prices[id]+(w.rep[1]<0?1:0)-(w.rep[1]>=20||w.favor[3]>=5?1:0))
}
function outfit25(x){
 const gear=[x.equipment.wand&&x.weapon,...Object.values(x.gear||{})].filter(Boolean)
 const count=sets25.map(k=>gear.filter(g=>g.set===k).length)
 let atk=0,def=0
 for(const g of gear){atk+=g.atk25||0;def+=g.def25||0}
 for(const n of count){if(n>=2)def+=3;if(n>=3)atk+=4;if(n>=5)atk+=3}
 return {atk,def,count}
}
function markGear25(g,x,r,boss=false,set=null){
 g.set=set||sets25[Math.floor(r()*3)]
 const n=1+Math.floor((g.rank||0)/2)
 if(r()<.5)g.atk25=n;else g.def25=n
 if(boss){g.power+=2;g.boss25=true}
 g.name=(boss?'왕의 유산 · ':'')+g.set+' '+g.name
 if(!boss&&!set&&x.floor>5&&r()<.12){g.seal=true;g.bad=r()<.35}
 return g
}
function desc25(g){
 return g.seal?'봉인 장비 · 공방에서 감정':g.name+' · '+(g.atk25?'마공 +'+g.atk25:g.def25?'방어 +'+g.def25:'기본형')+(g.bad?' · 저주 해제 필요':'')
}
function build25(x,k,set,rank=2){
 return markGear25({name:ranks[rank]+' '+slots14[k],slot:k,rank,power:Math.floor((x.floor-1)/10)*2+[2,4,7,11,16][rank]+(k==='wand'?3:0),plus:0,element:k==='ring'?['어둠','얼음','불'][sets25.indexOf(set)]:''},x,Math.random,false,set)
}
function workshop25(msg=''){
 const w=world25(p),cost=w.favor[5]>=5?3:4
 const opts=[['세트 제작 · 결정 '+cost,()=>modal('세트 선택','2부위 방어 +3 / 3부위 마공 +4 / 5부위 추가 마공 +3',sets25.map((s,i)=>[s+' · 반지 속성 '+['어둠','얼음','불'][i],()=>modal(s+' 제작','희귀 장비 한 부위와 무작위 옵션',Object.entries(slots14).map(([k,v])=>[v,()=>{
  if(w.dust<cost)return workshop25()
  w.dust-=cost;const g=build25(p,k,s);p.armory.push(g);favor25(5);workshop25(desc25(g)+' 제작')
 }]).concat([['취소',workshop25]]))]).concat([['돌아가기',workshop25]])),w.dust<cost],
 ['마법 연구 '+w.study+'/3 · 결정 2 + 12G',()=>{w.dust-=2;p.gold-=12;w.study++;workshop25('모든 마법 위력 +2%')},w.study>=3||w.dust<2||p.gold<12]]
 p.armory.forEach((g,i)=>{
 if(g.seal||g.bad){const fee=g.seal?2:5;opts.push([(g.seal?'감정':'정화')+' '+fee+'G · '+(i+1)+'번 '+slots14[g.slot],()=>{p.gold-=fee;if(g.seal)g.seal=false;else g.bad=false;workshop25(desc25(g))},p.gold<fee])}
 opts.push(['분해 · '+(i+1)+'번 '+desc25(g),()=>{if(!confirm('이 장비를 분해하면 복구할 수 없어요.'))return workshop25();p.armory.splice(i,1);w.dust+=1+Math.floor((g.rank||0)/2);workshop25('분해 완료')}])
 })
 modal('장비 공방 · 결정 '+w.dust+' / '+p.gold+'G',msg+'\n보관함 장비만 분해 가능 · 대장장이 호감 5부터 제작비 할인',opts.concat([['돌아가기',hub25]]))
}
function mastery25(x,s){return Math.min(3,[5,15,30].filter(n=>(x.frontier?.master[s.id]||0)>=n).length)}
function train25(b,s){
 if(s.id==='staff'||b.night||b.travel)return
 const w=world25(b.p),n=mastery25(b.p,s)
 w.master[s.id]=(w.master[s.id]||0)+1
 if(n!==mastery25(b.p,s))b.log(s.name+' 숙련 상승 · '+['입문','숙련','정예','진화'][n+1])
}
function power25(x,s){
 if(s.id==='staff')return 1
 const job=current21(x)
 return 1+[0,.03,.06,.12][mastery25(x,s)]+(x.frontier?.study||0)*.02+(job&&job.element===elementOf(x,s)?.02*job.stage:0)+(x.world30?.research?.[s.id]||0)*.05
}
function progress25(b){
 const x=b.p,w=world25(x),units=b.units||[],boss=units.some(u=>u.phase)
 w.wins++;if(boss)w.boss++
 const q=w.order
 if(q&&x.floor>q.from&&x.floor<=q.from+5&&!q.paid&&q.i!==1)q.n=Math.min(q.goal,q.n+(q.i===0?1:+units.some(u=>u.phase||u.elite)))
 if(w.escort){w.escort.turns--;if(!w.escort.turns)w.escort=null}
}
function questGoal25(m,b){
 const row=b.points?.[m.uid]||{}
 return !!({탱커:row.엄호||row.방패,딜러:row.피해,힐러:row.회복||row.구호,궁수:m.back25,마법사:row.피해&&b.round>=2,암살자:row.처치}[m.job])
}
const goals25={탱커:'엄호 성공',딜러:'공격 적중',힐러:'치유 성공',궁수:'후열 타격',마법사:'2라운드 이상 전투에서 적중',암살자:'마무리 일격'}
function link25(b,m,v,t,s){
 const w=world25(b.p);w.links++;recall(m,v.name+"와 연계했다");recall(v,m.name+"와 연계했다")
 const jobs=[m.job,v.job]
 let title='협공'
 if(jobs.includes('힐러')){title='회복의 빛';m.hp=Math.min(m.maxHp,m.hp+4)}
 else if(jobs.includes('탱커')){title='방패 파쇄';t.defense=Math.max(0,(t.defense||0)-3)}
 else if(jobs.includes('암살자')){title='급소 연격';s.pierce=true}
 else {title='집중 사격';s.extra+=2}
 s.extra+=Math.max(2,Math.round(m.atk*.18));s.name=v.name+' 연계 · '+title
}
function status25(){
 const w=world25(p),gear=outfit25(p),job=current21(p)
 const awards=[['첫발',w.wins,1],['왕을 꺾다',w.boss,5],['호흡',w.links,10],['중개인',w.trade,5],['신용',w.orders,3]]
 modal('길드 수첩 · '+['동','은','금','백금','별'][rank25(w)]+' 등급',awards.map(([k,v,n])=>(v>=n?'◆ ':'◇ ')+k+' '+v+'/'+n).join('  ')+'\n승리 / 보스 / 연계 / 원정대 거래 / 세력 의뢰\n'+sets25.map((k,i)=>k+' '+gear.count[i]).join(' · ')+'\n장비 추가 마공 +'+gear.atk+' / 방어 +'+gear.def+'\n숙련 5·15·30회 적중 시 +3·6·12%\n'+p.skills.filter(Boolean).map(id=>{const s=technique(id);return s?s.name+' '+(w.master[id]||0)+'회 · '+['입문','숙련','정예','진화'][mastery25(p,s)]+' (총 보정 +'+Math.round((power25(p,s)-1)*100)+'%)':''}).join('\n')+'\n'+(job?job.job+' · '+job.element+' 위력 +'+2*job.stage+'%':'전직 후 같은 속성 위력 보너스')+'\n'+environment23(p.floor)+' · '+(Object.keys(edges).filter(k=>envPower23(p.floor,k)!==1).map(k=>k+' ×'+envPower23(p.floor,k)).join(' ')||'중립')+'\n'+factionInfo25(w)+'\n'+(w.escort?w.escort.group+' 지원 · '+w.escort.turns+'승 남음\n':'')+Object.entries(w.groups).map(([k,v])=>k+' '+v.floor+'층 · 교류 '+v.n+'회').join('\n'),[['돌아가기',journal]])
}
function factionInfo25(w){
 const q=w.order
 return guilds25.map((k,i)=>k+' '+w.rep[i]+(w.rep[i]>=20?' 동맹':w.rep[i]<0?' 경쟁':' 중립')).join('\n')+(q?'\n'+q.title+' '+q.n+'/'+q.goal+' · '+(q.from+5)+'층 정산'+(q.paid?' 완료':''):'')
}
function hub25(msg=''){
 const w=world25(p),t=market25(p),q=w.order,rank=rank25(w)
 const choices=[['공방 · 제작 / 분해 / 연구',workshop25],['여관 식당 · 식사 및 교류',meal25],['희귀 장비 경매',auction25]]
 if(q&&!q.paid&&p.floor===q.from+5&&q.n>=q.goal)choices.push(['의뢰 정산 +'+q.gold+'G',()=>{
  if(q.paid)return
  q.paid=true;w.orders++;p.gold+=q.gold;prestige25(w,q.i,12);prestige25(w,(q.i+1)%3,-3);hub25('평판 +12 · 경쟁 세력 -3')
 }])
 if(p.floor<100&&(!q||p.floor>=q.from+5&&(q.paid||q.n<q.goal)))['전투 3승','식량 3개 납품','정예 또는 보스 1승'].forEach((title,i)=>{
  const gold=[24,19,32][i]+Math.min(10,Math.floor(w.boss/2))+2*rank+t.tier+(w.rep[i]<0?-4:w.rep[i]>=20?4:0)
  choices.push([guilds25[i]+' · '+title+' / '+gold+'G',()=>{
   if(!confirm('다음 안전지대까지 세력 의뢰는 하나만 받을 수 있어요. 수락할까요?'))return hub25()
   w.order={from:p.floor,title,i,gold,n:0,goal:[3,3,1][i]};hub25('계약 완료')
  }])
 })
 if(q&&q.i===1&&p.floor===q.from&&q.n<3)choices.push(['식량 1개 납품',()=>{consume('bread');q.n++;hub25()},!countItem(p,'bread')])
 if(w.aidFloor!==p.floor&&w.rep[0]>=20)choices.push(['수비대 지원 · 붕대 +2',()=>{w.aidFloor=p.floor;p.med+=2;hub25()}])
 if(w.dustFloor!==p.floor&&w.rep[2]>=20)choices.push(['결사 지원 · 결정 +1',()=>{w.dustFloor=p.floor;w.dust++;hub25()}])
 modal('길드 회관 · '+p.gold+'G',msg+'\n'+factionInfo25(w)+'\n평판 20부터 붕대 / 상점 할인 / 결정 지원. 길드 승급마다 의뢰금 +2G. 동맹 +4G, 경쟁 -4G.\n시설 호감 · '+[3,5,6].map(i=>places[i]+' '+(w.favor[i]||0)).join(' / '),choices.concat([['마을로',()=>town()]]))
}
function meal25(){
 const w=world25(p),cost=(w.favor[6]>=5?2:3)+p.party.length
 modal('여관 식당','포만도 +35 · 전원 사기 +4 · 30분\n주인 호감 5부터 1G 할인',[
 ['식사 '+cost+'G',()=>{p.gold-=cost;favor25(6);tick17(p,30);for(const a of [p,...p.party]){a.satiety=Math.min(100,a.satiety+35);if(a!==p)mood(a,0,4)}hub25('함께 식사를 마쳤다.')},p.gold<cost||[p,...p.party].every(a=>a.satiety>=100)],
 ...p.party.map(m=>[m.name+'와 의견 나누기',()=>meeting25(m,meal25),m.meal25===p.floor]),['이전',hub25]])
}
function meeting25(m,next){
 const rival=p.party.filter(a=>a!==m).sort((a,b)=>(m.bonds[a.name]||0)-(m.bonds[b.name]||0))[0]
 const tired=m.hp<m.maxHp*.5||m.morale<60
 const end=msg=>{m.meal25=p.floor;recall(m,msg);note16(m.name+' · '+msg);next()}
 const opts=[[tired?'휴식 보장 · 1시간':'장비 수당 지급 · 4G',()=>{
 if(tired){tick17(p,60);m.hp=Math.min(m.maxHp,m.hp+10)}else{p.gold-=4;m.wallet+=4}
 mood(m,3,6);end(tired?'휴식을 보장받았다':'장비 수당을 받았다')},!tired&&p.gold<4]]
 if(rival)opts.push([rival.name+'와 호흡 맞추기 · 1시간',()=>{tick17(p,60);bond(m,rival,2);mood(m,1,2);end(rival.name+'와 협력하기로 했다')}])
 opts.push(['나중에',next]);speech26(m,null,m.name+'의 제안',tired?'“잠깐 쉬었다 가면 좋겠어.”':'“장비를 바꿀 돈을 모으고 있어.”',opts)
}
function auction25(){
 const t=market25(p),w=world25(p)
 const a=(w.auctions??={})[p.floor]??={gear:build25(p,pick16(Object.keys(slots14)),pick16(sets25),3),bid:24+t.tier*3,cap:30+t.tier*3+Math.floor(Math.random()*14)}
 const cost=a.bid+3
 modal('길드 경매 · '+p.gold+'G',desc25(a.gear)+' · 기본 +'+a.gear.power+'\n'+(a.sold?'경매 종료':'현재 최고가 '+a.bid+'G · 낙찰 시에만 결제'),[
 ['입찰 '+cost+'G',()=>{if(cost<=a.cap){a.bid=cost+2;return auction25()}p.gold-=cost;p.armory.push(a.gear);a.sold=true;hub25('낙찰 · 장비 보관함으로 이동')},a.sold||p.gold<cost],['이전',hub25]])
}
function group25(x,k){
 const w=world25(x),a=w.groups[k]??={floor:x.floor,n:0,time:x.minutes}
 const steps=Math.floor((x.minutes-a.time)/240)
 if(steps>0){a.floor=Math.min(100,x.floor+2,a.floor+steps);a.time+=steps*240; a.supplies=Math.min(4,(a.supplies??2)+steps)}
 return a
}
function encounter25(group,next){
 const w=world25(p),a=group25(p,group)
 a.n++;a.supplies??=2;a.floor=p.floor;a.time=p.minutes
 return [['공동 탐사 · 2전 마법 지원 / '+(a.n>1?3:6)+'G',()=>{p.gold-=a.n>1?3:6;w.escort={group,turns:2};note16(group+' 합류 · 2승까지 마법 피해 +8%');next()},!!w.escort||p.gold<(a.n>1?3:6)],
 ['물물교환 · 붕대 1 → 마나 포션',()=>{if(p.med&&addItem(p,'mp')){p.med--;a.supplies--;w.trade++}next()},!p.med||!a.supplies||!canFit(p,'mp')]]
}
// 구역별 사건 5가지. 일반 빈 방만 사용하며 같은 방에서는 한 번만 판정한다.
const scenes25=[
 '금 간 수정|석영 낙석|지하수 웅덩이|꺼진 등불|갈라진 수정교',
 '포자 안개|독덩굴|이슬 버섯|균사 터널|독나방 떼',
 '침수된 회랑|부서진 수문|정수 장치|녹슨 선착장|급류',
 '불꽃 균열|용암 비|온천|재에 묻힌 길|달아오른 쇠사슬',
 '얼음 절벽|눈사태|맑은 빙수|얼어붙은 문|눈보라',
 '황금 광맥|무너진 기둥|왕릉의 우물|잠긴 격자문|굴러오는 석구',
 '번개석|돌풍|빗물 저장소|고장 난 풍차|벼락길',
 '핏빛 광석|가시덤불|정화수|녹슨 도개교|붉은 소나기',
 '햇빛 조각|눈부신 섬광|빛의 분수|기울어진 거울|반사 광선',
 '공허 결정|중력 폭주|시간의 샘|공간 균열|뒤틀린 계단'
]
function scene25(r){
 const w=world25(p),i=Math.floor((p.floor-1)/10)
 r.roll25=true
 if(Math.random()>.42)return false
 const k=Math.floor(Math.random()*5),name=scenes25[i].split('|')[k]
 const finish=msg=>report16(name+' · '+msg,back16)
 const opts=[
 ['채집 · 포만도 4 소모 → 결정 1',()=>{hunger(p,4);w.dust++;finish('결정 +1')},p.satiety<5],
 ['붕대 1로 부상자 돕기 · 수비대 평판 +3',()=>{p.med--;prestige25(w,0,3);finish('수비대와 교류했다')},!p.med],
 ['정신 집중 · 40분 → 정신력 +8',()=>{tick17(p,40);p.mental=Math.min(100,p.mental+8);finish('정신을 가다듬었다')},p.mental>=100||!!p.statuses.overwork],
 ['복구 · 1시간 → 상단 평판 +3 / 3G',()=>{tick17(p,60);prestige25(w,1,3);p.gold+=3;finish('길을 복구했다')}],
 ['관찰 · 정신력 5 → 결사 평판 +3 / 약초 1',()=>{p.mental-=5;p.herbs++;prestige25(w,2,3);finish('약초를 찾았다')},p.mental<=5]]
 modal(name,environment23(p.floor)+' · '+p.floor+'층',[opts[k],salvage25(i,k,finish),['지나간다',back16]])
 return true
}
function seal25(r){
 const runes=['◆','●','▲','■'],a=r.code25??=Math.floor(Math.random()*4)
 const check=i=>{r.tried25=true;if(i===(a+2)%4){r.done=true;r.result='봉인 해제 · 결정 +1';world25(p).dust++}showIncident()}
 modal('함정의 봉인','◆ → ● → ▲ → ■ → ◆\n'+runes[a]+'에서 두 칸 뒤의 문양을 눌러 해제하세요. 실패하면 함정 판정을 받아요.',runes.map((v,i)=>[v,()=>check(i)]).concat([['그대로 통과',()=>check(a)]]))
}
// 구역 자원은 방마다 다른 대가로 선택한다.
function salvage25(i,k,finish){
 const prices=[['시간',20+10*i],['포만도',3+i],['골드',2+i],['정신력',3+i],['약초',1]]
 const [unit,n]=prices[k]
 const rewards=['약초 2개','붕대 1개','마나 포션','고기 2개','회복 포션','금화 6G','경보기','결정 1개','식량 1개','결정 2개']
 const blocked=[false,p.satiety<=n,p.gold<n,p.mental<=n,p.herbs<n][k]
 const item=({2:'mp',4:'hp',8:'bread'})[i]
 return [unit+' '+n+(k===0?'분':'')+' 소모 → '+rewards[i],()=>{
 if(item&&!addItem(p,item))return finish('가방이 가득 찼다.')
 if(k===0)tick17(p,n)
 else p[['','satiety','gold','mental','herbs'][k]]-=n
 if(i===0)p.herbs+=2
 if(i===1)p.med++
 if(i===3)p.meat+=2
 if(i===5)p.gold+=6
 if(i===6)p.alarm++
 if(i===7||i===9)world25(p).dust+=i===7?1:2
 finish(rewards[i]+' 획득')
 },blocked||!!item&&(!canFit(p,item))]
}
