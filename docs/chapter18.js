// 1장 전투 편성. 스프라이트 순서는 도감 시트와 같다.
const art18='green fire ice storm knife archer shield hex king axe guard hunter shaman rage chief knight blade bonebow sentinel necro ghost lich'.split(' ')
const sheet18=new Image()
sheet18.src='assets/atlas18.png'
function draw18(c,u){
 const index=art18.indexOf(['chief','knight'].includes(u.elite)?u.elite:u.kind)
 if(index<0)return (u.race?soldier:blob)(c,u)
 function paint(){
  const size=index===8||index===21?144:index===0?96:72
  c.width=c.height=size
  const d=(144-size)/2
  c.getContext('2d').drawImage(sheet18,index%5*144+d,Math.floor(index/5)*144+d,size,size,0,0,size,size)
  if(u.phase===2)c.style.filter='drop-shadow(0 0 5px #ff375a) brightness(1.18)'
 }
 if(sheet18.naturalWidth)paint()
 else sheet18.addEventListener('load',paint,{once:true})
}
function setup18(forms){
 for(const [kind,race,name,hp,speed,defense,element,row='front'] of [
 ['shield','고블린','방패병',24,0,12,'땅'],['hex','고블린','주술사',17,1,0,'독','rear'],
 ['king','고블린','고블린 킹',68,1,5,'땅'],['rage','오크','광전사',68,3,7,'불'],
 ['sentinel','스켈레톤','흑기사',86,1,19,'어둠'],['necro','언데드','흑마법사',48,2,4,'어둠','rear'],
 ['ghost','언데드','망령',46,4,2,'어둠','rear'],['lich','언데드','리치',450,3,13,'어둠','rear']
 ])forms[kind]={race,name,hp,speed,defense,element,row,color:'#ffdb95'}
}
const decks18={
 2:[['fire','ice'],['storm','fire'],['ice','storm']],
 3:[['knife'],['knife','archer']],
 4:[['shield','archer'],['knife','hex'],['shield','hex']],
 5:[['shield','hex'],['knife','archer'],['knife','knife','archer']],
 6:[['axe','hunter'],['guard','shaman']],
 7:[['rage','hunter'],['rage','shaman'],['guard','hunter']],
 8:[['blade','bonebow'],['blade','blade','bonebow']],
 9:[['sentinel','necro'],['sentinel','ghost'],['blade','ghost','necro']]
}
function rooms18(a,rng,f){
 const normal=a.filter(r=>r.type==='normal')
 const cap=[0,4,4,5,5,5,7,7,8,8][f],min=f===6?6:2
 const pool=normal.filter(r=>r.monster)
 for(const r of normal)if(pool.length<min&&!r.monster)pool.push(r)
 for(const r of normal)r.monster=false
 for(let i=0;pool.length&&i<cap;i++){
  const r=pool.splice(Math.floor(rng()*pool.length),1)[0],deck=decks18[f]
  r.monster=true
  if(f>1)r.foes=deck[f===6?i%2:i<2?i:Math.floor(rng()*deck.length)].slice()
  if(f===6&&(i===2||i===3))r.elite=i===2?'chief':'knight'
 }
 if(f===5)Object.assign(a.find(r=>r.type==='stairs'),{monster:true,foes:['king']})
 return a
}
function road18(rng){
 const pool=['green','fire','ice','storm','knife','archer','shield','hex','axe','guard','hunter','shaman','rage','blade','bonebow','sentinel','ghost','necro']
 const pick=()=>pool.splice(Math.floor(rng()*pool.length),1)[0]
 return ['start','normal','normal','chest','normal','normal','stairs'].map((type,i)=>({
  type,x:i,y:0,seen:!i,visited:!i,links:{...i&&{left:i-1},...i<6&&{right:i+1}},
  monster:type==='normal',foes:i===5?['lich']:type==='normal'?[pick(),pick()]:null,chest:i===3?{opened:false}:null
 }))
}
function tune18(b){
 const f=b.p.floor
 for(const u of b.units){
  if(['king','lich'].includes(u.kind)){
   const king=u.kind==='king'
   Object.assign(u,{phase:1,mp:king?12:30,hp:king?68:440,maxHp:king?68:440})
   b.intro=u.name+' 등장 · HP 절반에서 2페이즈 돌입'
   b.gold=king?36:105;b.base=king?75:210;b.ambush=null
  }else if(f>=7&&f<=10){
   const factor=f===10?1.23:f===7?1.12:1
   u.hp=u.maxHp=Math.round((u.kind==='blade'?58:u.kind==='bonebow'?41:u.maxHp)*factor)
  }
 }
 if(f===10&&!b.units[0].phase){b.gold=15;b.base=46;b.intro='망자의 길 · '+b.units.map(u=>u.name).join(' / ')}
}
function phase18(b,u){
 if(u.phase!==1||u.hp>u.maxHp/2)return
 u.phase=2;if(u.kind==='lich')u.defense+=16;u.ready18=false;u.turn=0;u.speed+=2;u.skip=null
 u.pending=u.kind==='king'?'왕의 분쇄':'영혼 수확'
 b.emit('Ⅱ 페이즈 · '+u.name+' 행동속도 +2 '+(u.kind==='lich'?'방어 +16':'')+' · 다음 행동에 '+u.pending,u.id,[],'phase')
}
function skill18(b,u){
 const turn=u.turn,odd=turn%2
 if(u.phase){
  const king=u.kind==='king',rage=u.phase===2
  if(u.pending&&!u.ready18){b.emit(u.name+' · '+u.pending+' 준비',u.id,[],'charge');return}
  if(u.pending){u.ready18=false;
   const move=u.pending;u.pending=null;u.mp=Math.max(0,u.mp-3)
   return [move,king?14:31,!king]
  }
  if(turn%3===2&&u.mp>=3){
   u.pending=king?'왕의 분쇄':'영혼 수확'
   b.emit(u.name+' · 다음 행동에 '+u.pending+'!',u.id,[],'charge');return
  }
  return king?[rage?'광폭 철퇴':'곤봉 강타',rage?9:6]:[rage?'심연의 창':'암흑탄',rage?21:15,true]
 }
 if(u.elite&&u.mp>=5&&!odd&&u.race==='오크'){
  u.mp-=5;return u.elite==='chief'?['광폭 참격',17]:['대지 분쇄',19]
 }
 if(['hunter','archer','bonebow'].includes(u.kind)){
  if(turn%3===2){b.emit(u.name+' 조준 · 다음 행동에 정밀 사격',u.id,[],'charge');return}
  return turn%3===0?['정밀 사격',u.atk+5]:['hunter'===u.kind?'사냥 화살':'화살',u.atk]
 }
 if(u.kind==='storm'&&odd){b.emit('번개 슬라임 · 다음 행동에 낙뢰',u.id,[],'charge');return}
 return ({
 green:['몸통박치기',5],storm:['낙뢰',9,true],ice:odd?['서리',3,true]:['몸통박치기',4],
 fire:odd?['불씨',3,true]:['몸통박치기',4],knife:odd?['단검 찌르기',4]:['급소 베기',6],
 shield:['방패 밀치기',5],hex:['쇠약 주술',4,true],axe:odd?['도끼 베기',10]:['가로 쪼개기',13],
 guard:['방패 강타',9],shaman:odd?['독안개',8,true]:['맹독 주술',12,true],
 rage:u.hp<=u.maxHp/2?['피의 격노',19]:['쌍도끼',12],
 blade:odd?['장검 베기',10]:['내려찍기',13],sentinel:['흑철 강타',15],
 necro:['생명 흡수',11,true],ghost:['정신 침식',9,true],warden:['수정 강타',13]
 })[u.kind]||['타격',8]
}
