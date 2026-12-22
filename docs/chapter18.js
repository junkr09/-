// 1장 전투 편성. 스프라이트 순서는 도감 시트와 같다.
const art18='green fire ice storm knife archer shield hex king axe guard hunter shaman rage chief knight blade bonebow sentinel necro ghost lich'.split(' ')
const sheet18=new Image()
sheet18.src='assets/atlas18.png?v=216'
function draw18(c,u){
 if(u.depth)return sprite20(c,u.depth)
 const index=art18.indexOf(['chief','knight'].includes(u.elite)?u.elite:u.kind)
 if(index<0)return (u.race?soldier:blob)(c,u)
 function paint(){
  const size=144 // 원본 시트는 일반 몬스터와 보스 모두 144px 정사각형
  c.width=c.height=size+8
  const col=index%5,row=Math.floor(index/5)
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false
  ctx.drawImage(sheet18,col*size,row*size,size,size,4,4,size,size)
  if(u.phase===2)c.style.filter='drop-shadow(0 0 5px #ff375a) brightness(1.18)'
 }
 if(sheet18.naturalWidth)paint()
 else sheet18.addEventListener('load',paint,{once:true})
}
function setup18(forms){
 register20(forms,drops19)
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
 if(b.units[0].depth)return tune20(b)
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
 u.pending=u.special|| (u.kind==='king'?'왕의 분쇄':'영혼 수확')
 b.emit('Ⅱ 페이즈 · '+u.name+' 행동속도 +2 '+(u.kind==='lich'?'방어 +16':'')+' · 마력 집중',u.id,[],'phase')
}
function skill18(b,u){
 if(u.depth)return move20(b,u)
 const turn=u.turn,odd=turn%2
 if(u.phase){
  const king=u.kind==='king',rage=u.phase===2
  if(u.pending&&!u.ready18){b.emit(u.name+' · 마력 집중',u.id,[],'charge');return}
  if(u.pending){u.ready18=false;
   const move=u.pending;u.pending=null;u.mp=Math.max(0,u.mp-3)
   return [move,king?14:31,!king]
  }
  if(turn%3===2&&u.mp>=3){
   u.pending=king?'왕의 분쇄':'영혼 수확'
   b.emit(u.name+' · 마력을 모은다',u.id,[],'charge');return
  }
  return king?[rage?'광폭 철퇴':'곤봉 강타',rage?9:6]:[rage?'심연의 창':'암흑탄',rage?21:15,true]
 }
 if(u.elite&&u.mp>=5&&!odd&&u.race==='오크'){
  u.mp-=5;return u.elite==='chief'?['광폭 참격',17]:['대지 분쇄',19]
 }
 if(['hunter','archer','bonebow'].includes(u.kind)){
  if(turn%3===2){b.emit(u.name+' · 자세를 가다듬는다',u.id,[],'charge');return}
  return turn%3===0?['정밀 사격',u.atk+5]:['hunter'===u.kind?'사냥 화살':'화살',u.atk]
 }
 if(u.kind==='storm'&&odd){b.emit('번개 슬라임 · 마력이 일렁인다',u.id,[],'charge');return}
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

const names20=["독버섯 현자", "포자 딱정벌레", "이빨버섯", "맹독나방", "가시늑대 우두머리", "거미 여왕 아라네", "걷는 맨드레이크", "가시 궁수", "식인란", "속 빈 고목의 심장", "집게조개", "초롱아귀", "산호게", "도마뱀 창병", "늪의 장군 크로크", "해파리 예언자", "심해의 삼지창 기사", "뱀장어 히드라", "소라고둥 사제", "침몰한 종의 레비아탄", "숯불 임프", "용암 달팽이", "잿불 사냥개", "용광로 경비병", "거인 대장장이 볼칸", "황동 포격수", "황동 자동인형", "불사조", "화산 골렘", "흑요룡 이그니스", "얼음박쥐", "눈여우", "서리늑대", "빙창병", "북극곰 기사왕", "푸른 도깨비불", "설인 파괴자", "수정뿔 사슴", "눈보라 마녀", "빙하 성채 매머드", "황금 풍뎅이", "사막 코브라", "미라", "자칼 궁수", "태양 전갈", "저주받은 항아리", "따오기 주술사", "매의 창병", "모래벌레", "여섯 팔의 황금 파라오", "구름 산양", "번개매", "번개 임프", "뇌전 수도승", "그리핀 공작", "번개 여기사", "전류뱀", "먹구름 정령", "천둥종 골렘", "폭풍왕 뇌명", "핏빛 박쥐", "유령 촛대", "망토 결투사", "붉은 눈 늑대", "늑대인간 백작", "피장미", "거울 환영", "가고일", "가면 귀족", "흡혈 대공 발레리온", "후광의 눈", "대리석 사냥개", "순례자의 혼", "향로 수호자", "눈가린 성당 거인", "떠도는 성서", "황금 날개 창병", "신탁의 예언자", "얼굴 없는 성기사", "검은 태양의 세라핌", "공허 유충", "별빛 해파리", "블랙홀 게", "별의 망령", "일식의 기사", "뒤틀린 시계", "별자리 늑대", "거울 마법사", "공허룡", "던전의 심장"]
const biomes20=['수정 동굴','독버섯 숲','가라앉은 유적','용암 주조소','얼어붙은 왕국','황금 왕릉','폭풍의 천공성','붉은 달의 성','타락한 성역','별이 잠든 심연']
const sheets20={}
function sprite20(c,n){
 const i=Math.floor((n-1)/10),k=(n-1)%10
 const img=sheets20[i]??=new Image()
 function paint(){c.width=160;c.height=144;c.getContext('2d').drawImage(img,k%5*160,Math.floor(k/5)*144,160,144,0,0,160,144)}
 if(img.naturalWidth)paint()
 else {img.addEventListener('load',paint,{once:true});if(!img.src)img.src='assets/enemies'+i+'.webp'}
}
function register20(forms,drops){
 const elements=['','독 자연 독 자연 자연 독 자연 독 자연 자연','물 전기 물 땅 물 물 물 전기 물 물','불 불 불 땅 불 불 땅 바람 땅 불','얼음 얼음 얼음 물 얼음 빛 얼음 자연 얼음 얼음','땅 독 어둠 바람 독 어둠 시간 빛 땅 빛','바람 전기 전기 전기 바람 전기 전기 바람 전기 전기','혈액 어둠 혈액 어둠 혈액 독 공간 땅 어둠 혈액','빛 땅 어둠 빛 땅 빛 빛 시간 어둠 빛','공허 전기 공간 어둠 어둠 시간 빛 공간 공허 공허']
 const arts=['','독포자 가시뿔 포식 인분폭풍 덩굴쇄도 맹독송곳니 뿌리속박 저격 개화 삼림붕괴','조개덫 유인광 집게강타 투창 늪지진 해파리독 삼지창 연쇄감전 해류 역류해일','불장난 용암분출 불꽃이빨 화염창 모루강타 포격 태엽난타 잿빛깃털 지각파열 용암숨결','초음파 얼음꼬리 서리엄니 빙창 빙벽분쇄 한기 눈사태 수정돌진 눈보라 빙하진군','황금날개 독니 저주 모래화살 태양독침 봉인술 혼령술 창투척 모래지옥 태양심판','폭풍돌진 벼락발톱 감전 뇌격권 회오리 심판창 전류사슬 폭우 천둥울림 천벌','흡혈 불길 결투 야습 월광포효 장미덩굴 반사광 석화강타 가면저주 핏빛연회','응시 돌진 곡소리 향화 대성당붕괴 금서 날개창 종말예언 참회 검은일식','공허침 성운폭발 중력집게 별똥별 일식참 시간역행 별빛송곳니 거울파동 소멸숨결 심연맥동']
 names20.forEach((name,j)=>{
  const depth=j+11,i=Math.floor(j/10)+1,k=j%10,element=elements[i].split(' ')[k],rear=[1,3,5,7,8].includes(k)
  const hp=Math.round((65+depth*1.15)*(rear?.76:1))
  forms['d'+depth]={depth,name,race:biomes20[i],hp,element,row:rear?'rear':'front',speed:Math.floor(depth/7)+(rear?3:1),defense:Math.floor(depth/6)+(rear?3:8),special:arts[i].split(' ')[k],color:['','#a1ed57','#49dede','#ff6732','#98eeff','#ffca5d','#b67aff','#ed4966','#ffdf97','#dc78ff'][i]}
  drops['d'+depth]=[name,name+'의 결정',['ring','hat','robe','necklace','wand'][k%5],element]
 })
}
function patrol20(f){const a=10*Math.floor((f-1)/10);return ['d'+(a+1),'d'+(a+2)]}
function rooms20(a,f,r){
 const pool=a.filter(v=>v.type==='normal'),start=f-(f-1)%10
 const deck=[1,2,3,4,6,7,8,9].map(n=>'d'+(start+n-1))
 for(const v of pool)v.monster=false
 const total=Math.min(pool.length,5+Math.floor(r()*4))
 for(let i=0;i<total;i++){
  const v=pool.splice(Math.floor(r()*pool.length),1)[0]
  v.monster=true
  const primary=f%5===0?'d'+(f-1):'d'+f
  v.foes=[primary,deck[Math.floor(r()*deck.length)]]
  if(f%5===1&&i<2){v.elite=i?'ash':'red';v.foes=i?['d'+(f+1),'d'+f]:['d'+f,'d'+(f+1)]}
  else if(i%2===0)v.foes[1]=deck[(f-start)%4*2+1]
  if(f>20&&i>1&&r()<.24)v.foes.push(deck[Math.floor(r()*deck.length)])
  if(!v.elite)v.foes.sort((a,b)=>forms[a].row.localeCompare(forms[b].row))
 }
 if(f%5===0)Object.assign(a.find(x=>x.type==='stairs'),{gate20:true,monster:true,foes:['d'+f]})
 return a
}
function road20(f,r){
 const a=road18(r),deck=[1,2,3,4,6,7,8,9].map(n=>'d'+(f-10+n))
 for(const v of a)if(v.monster){
  if(v.foes[0]==='lich'){v.foes=['d'+f];v.gate20=true}
  else v.foes=[0,1].map(()=>deck.splice(Math.floor(r()*deck.length),1)[0])
 }
 return a
}
function tune20(b){
 const f=b.p.floor
 b.base=55+f*4;b.gold=12+Math.floor(f/3)
 for(const u of b.units){
  const boss=u.depth%5===0
  u.hp=u.maxHp=boss?Math.round((345+f*8)*(f%10?.68:1)/2)*2:Math.round(forms[u.kind].hp*(u.elite?1.44:1))
  if(u.elite){u.name='★'+forms[u.kind].name;u.element=forms[u.kind].element;u.mp=12;b.base+=45;b.gold+=12}
  if(boss){Object.assign(u,{phase:1,mp:36});b.ambush=null;b.gold*=5;b.base*=3}
 }
 b.intro=biomes20[Math.floor((f-1)/10)]+' · '+b.units.map(u=>u.name).join(' / ')+(b.units[0].phase?' · HP 50%에서 Ⅱ 페이즈':'')
}
function move20(b,u){
 const rage=u.phase===2,spell=u.row==='rear',power=Math.round((9+.18*b.p.floor)*(u.phase?1.38:u.elite?1.16:1))
 if(u.pending){
  if(!u.ready18){b.emit(u.name+' · '+u.pending+' 준비',u.id,[],'charge');return}
  u.pending=null;u.ready18=false;u.mp=Math.max(0,u.mp-3)
  return [u.special,Math.round(power*(rage?1.95:1.65)),spell]
 }
 if((u.phase||u.elite)&&u.turn%(rage?2:3)===1&&u.mp>=3){
  u.pending=u.special;b.emit(u.name+' · 마력을 모은다',u.id,[],'charge');return
 }
 if(!u.phase&&!u.elite&&u.turn%2===0)return [u.special,Math.round(power*1.34),spell]
 return [rage?'광폭 연격':spell?u.element+'탄':'강타',Math.round(power*(rage?1.22:1)),spell]
}

// 한 전투에 한 번 정해지는 난이도. 승패 기록은 사용하지 않는다.
const heartHP20=[1050,2580,4900,8550,12500]
function strike20(stage,actor,e,target){
 const u=e.units[e.id-1]
 if(!u||!actor)return
 const charge=e.fx==='charge'
 if(!charge&&!target&&!e.targets.length)return
 const size=stage.getBoundingClientRect(),r=(charge?actor:target||document.getElementById('mage')).getBoundingClientRect()
 const color=u.color||'#ffe4af'
 const x=r.left+r.width*.5-size.left,y=r.top+r.height*.56-size.top
 const slash=!charge&&u.row!=='rear'&&u.race
 const heavy=u.phase||['axe','guard','rage','shield','sentinel'].includes(u.kind)
 const count=charge?10:slash?heavy?3:1:7
 for(let i=0;i<count;i++){
  const a=2*Math.PI*i/count,el=document.createElement('i')
  el.style.cssText='position:absolute;pointer-events:none;z-index:14;left:'+x+'px;top:'+y+'px;background:white;box-shadow:0 0 7px 3px '+color+';width:'+(slash?'14%':'5px')+';height:'+(slash?'3px':'5px')
  stage.append(el)
  const pos=d=>'translate(-50%,-50%) translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px)'
  const frames=slash?[{transform:'translate(-50%,-50%) rotate('+(i%2?50:-50)+'deg) scaleX(.1)'},{transform:'translate(-50%,-50%) rotate('+(i%2?50:-50)+'deg)',opacity:0}]:[{transform:pos(charge?42:0)},{transform:pos(charge?0:32),opacity:0}]
  const anim=el.animate(frames,{duration:charge?720:320,delay:charge?0:target?410:slash?375+i*70:885})
  anim.onfinish=anim.oncancel=()=>el.remove()
 }
}

// Fixed, floor-based difficulty curve; independent of run history and win rate.
function depthBalance27(b){
 const f=b.p.floor;
 if(f===100&&b.units.some(u=>u.depth===100))return;
 const d=Math.max(0,(f-10)/90);
 const late=Math.max(0,(f-65)/35);
 const hp=(1+.6*d+5.3*d*d)*(1-.21*late), power=(1+.35*d+1.8*d*d)*(1-.21*late);
 b.power181=(b.power181||1)*power;
 for(const u of b.units){const step=u.phase?2:1;u.maxHp=u.hp=Math.max(step,Math.round(u.maxHp*hp/step)*step)}
}
