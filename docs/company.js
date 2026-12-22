// v26 원정 중의 선택, 대화, 전술을 기존 플레이어 저장에 함께 보존한다.
const perks26={
 탐험가:'새 일반 방에서 12%로 약초 발견',학구열:'전투 경험치 +15%', '상인 기질':'잡화점 소모품 1G 할인 (최저 3G)',
 낙천적:'승리 시 일행 사기 +1',신중함:'함정 발동 확률 10%p 감소','지도 제작자':'정찰 시 한 구역 추가 표시',지휘관:'연계 확률 25% → 35%'
}
const orders26={
 자율:'평소 성격과 직업에 따라 행동',
 집중:'시전 중인 적과 체력이 적은 적부터 공격',
 생존:'치유 우선 · 공격력 10% 감소, 동료가 받는 피해 15% 감소',
 절약:'힐러는 체력 40% 미만에서만 마나 사용',
 호위:'전열이 주인공을 향한 원거리 공격을 대신 받음'
}
function company26(x){
 return x.company26??={fame:0,care:0,order:'자율',log:[],talk:[],field:[],trail:0}
}
function perk26(x,k){return x.party?.some(a=>a.hp>0&&a.perk26===k&&!x.sleepers?.includes(a.name))}
function record26(x,msg,m=null){
 const c=company26(x),text=x.floor+'층 · '+clock17(x)+'  '+msg
 c.log.unshift(text);c.log.length=Math.min(c.log.length,300)
 if(m){const a=m.past26??=[];a.unshift(text);a.length=Math.min(20,a.length);recall(m,x.floor+'층에서 '+msg)}
}
function init26(x,m){
 m.perk26??=Object.keys(perks26)[[...m.name+m.job+m.trait].reduce((a,k)=>a*31%10007+k.charCodeAt(0),0)%7]
 if(!m.past26)record26(x,m.name+' · '+(m.joinedAt||x.floor)+'층부터 동행',m)
}
function renown26(x){const c=company26(x);return clamp(Math.floor(c.fame/4)+c.care,-20,20)}
function win26(b,boss){
 if(b.night||b.travel)return
 const x=b.p,c=company26(x)
 if(boss||b.units?.some(u=>u.elite))c.fame+=boss?3:1
 if(boss){
  const title=(b.units.find(u=>u.phase||u.kind==='warden')?.name||'수문장')+' 격파'
  record26(x,title+' · '+(x.party.map(m=>m.name).join(', ')||'단독'))
  for(const m of x.party)if(!m.first26){m.first26=title;record26(x,m.name+'의 첫 보스전 승리 · '+title,m);mood(m,2,2)}
 }
 if(perk26(x,'낙천적'))for(const m of x.party)mood(m,0,1)
}
function archive26(done=journal,kind='log',page=0){
 const c=company26(p),items=c[kind],a=page*8
 const opts=[['주요 사건',()=>archive26(done)],['대화 기록',()=>archive26(done,'talk')],['던전 소식',()=>archive26(done,'field')]]
 if(a>0)opts.push(['최근 기록',()=>archive26(done,kind,page-1)])
 if(items.length>a+8)opts.push(['이전 기록',()=>archive26(done,kind,page+1)])
 modal('원정 연대기 · '+p.floor+'층','명성 '+c.fame+' / 동료 대우 '+c.care+' · 영입 보정 '+renown26(p)+'%p\n'+(items.slice(a,a+8).join('\n\n')||'아직 기록이 없습니다.'),opts.concat([['돌아가기',done]]))
}
// 같은 직업도 실제 도트, 이름과 합류 번호로 구분한다.
const portraits26=['탱커','딜러','마법사','힐러','암살자','궁수']
function card26(m,role){
 const i=portraits26.indexOf(m.job),stage=m.stage21||0
 const el=document.createElement('article'),art=document.createElement('div'),sprite=new Image(),name=document.createElement('strong'),detail=document.createElement('small')
 el.className='person26 stage'+stage+(role==='대화 상대'?' quiet26':'')
 const match=m.sex==='남여남여남여'[i]&&m.race===(i===3?'엘프':'인간')
 art.className='art26'+(match?'':' alternate26')
 art.style.backgroundPosition=(i%3)*50+'% '+(i>=3?100:0)+'%'
 sprite.src='assets/ally'+skin(m)+'.png';sprite.alt=m.name;tint(sprite,m)
 if(stage)art.append(regalia26(i,stage));art.append(sprite);el.append(art)
 name.textContent=m.name+' · '+title21(m)
 detail.textContent=role+'  /  '+m.lineage+'  Lv.'+m.level+'   #'+(m.uid||'–')+'\n'+(stage?'✦'.repeat(stage)+' '+stage+'차 · ':'')+m.trait+' · '+(m.perk26||m.job)
 const info=document.createElement('div');info.append(name,detail);el.append(info)
 return el
}
function speech26(a,b,title,text,choices){
 const w=company26(p)
 w.talk.unshift(p.floor+'층 · '+clock17(p)+'\n'+a.name+' ('+a.job+')'+(b?' → '+b.name:'')+'  '+text);w.talk.length=Math.min(w.talk.length,100)
 modal(title,text,choices.map(([label,fn,off])=>[label,()=>{if(label!=='계속')recall(a,'내게 “'+label+'”라고 답했다');fn()},off]))
 const d=$('story16'),line=d.querySelector('p')
 line.before(card26(a,'말하는 중'))
 if(b)line.after(card26(b,'대화 상대'))
}
function talk26(m,done){
 const prev=m.past26?.[0]||m.memo[0]||'처음 만난 날'
 speech26(m,null,'모닥불 곁의 대화','“'+prev+'… 기억나? 내 목표는 '+m.dream+'이야.”',[
 ['끝까지 듣는다 · 20분',()=>{tick17(p,20);mood(m,3,5);m.revealed=true;record26(p,m.name+'의 목표를 들어줬다',m);done()}],
 ['장비를 위한 5G를 선물한다',()=>{p.gold-=5;m.wallet+=5;mood(m,4,4);record26(p,m.name+'에게 장비 구입비를 선물했다',m);company26(p).care++;done()},p.gold<5],
 ['조용히 곁에 앉는다',()=>{mood(m,1,2);done()}]])
}
function tactic26(done=journal){
 const c=company26(p)
 modal('전술 회의 · '+c.order,'주인공만 직접 조작합니다. 동료는 성격과 신뢰에 따라 자율 행동할 수 있어요.\n'+p.party.map(m=>m.name+' · '+(m.plan26||'자율')).join('\n'),Object.entries(orders26).map(([key,desc])=>[key+' · '+desc,()=>{
 c.order=key
 const refused=[]
 for(const m of p.party){
  const no=key!=='자율'&&(m.trust<35||m.morale<25||m.trust<65&&(key==='호위'&&m.trait==='이기적'||key==='집중'&&m.trait==='겁쟁이'||key==='생존'&&m.trait==='호전적'))
  m.plan26=no?'자율':key
  if(no)refused.push(m)
 }
 const msg=key+' 방침'+(refused.length?' · 자율 행동 '+refused.map(m=>m.name).join(', '):' · 합의')
 record26(p,msg)
 if(refused.length)speech26(refused[0],null,'다른 의견','“난 내 판단대로 움직일게.”\n'+msg,[['알겠다',done]])
 else report16(msg,done)
 }]).concat([['돌아가기',done]]))
}
function task26(label,action){
 p.task26=p.floor;tick17(p,40);action();record26(p,'야영 · '+label);camp16()
}
function campOptions26(){
 const used=p.task26===p.floor,damaged=p.party.find(m=>m.broken)
 return [
 ['전술 회의',()=>tactic26(camp16),!p.party.length],
 ['동료와 대화',()=>modal('누구와 이야기할까?','한 층에 한 번',p.party.map(m=>[m.name+' · '+m.job,()=>{p.spoke=p.floor;talk26(m,camp16)}]).concat([['이전',camp16]])),!p.party.length||p.spoke===p.floor],
 ['정비 · 결정 1 / '+(damaged?damaged.name+'의 무기 수리':'야영 도구 내구도 +1'),()=>task26('장비 정비',()=>{p.frontier.dust--;if(damaged)damaged.broken=false;else p.kit++}),used||!p.frontier.dust||!damaged&&p.kit>=p.kitMax],
 ['연구 · 정신력 5 / 마법 숙련 +2',()=>modal('주문 연구','정비·연구·정찰 중 하나만 가능합니다.',p.skills.filter(Boolean).map(k=>[technique(k).name,()=>task26('주문 연구',()=>{p.mental-=5;const a=p.frontier.master;a[k]=(a[k]||0)+2})]).concat([['취소',camp16]])),used||p.mental<=5],
 ['정찰 · 미방문 방 표시',()=>task26('정찰',()=>{for(const r of rooms.filter(r=>!r.hidden&&!r.visited&&!r.marked).slice(0,perk26(p,'지도 제작자')?3:2))r.marked=true}),used||!rooms.some(r=>!r.hidden&&!r.visited&&!r.marked)]]
}
// 이동한 적은 미방문 일반 방에서만 재편성된다. 퀘스트 대상과 보스 방은 고정한다.
function roam26(x,rs,here,rng=Math.random){
 const c=company26(x)
 if(x.floor<6||x.floor%10===0||++c.trail%3)return
 const pool=rs.filter(v=>v!==here&&v.type==='normal'&&!v.visited&&!v.defeated&&!v.hidden&&!v.elite&&!v.gate20)
 const groups=pool.filter(v=>v.monster&&v.foes?.length&&!v.foes.some(k=>['king','lich','warden'].includes(k)||forms[k]?.depth%5===0))
 const pick=a=>a[Math.floor(rng()*a.length)]
 const a=pick(groups);if(!a)return
 const near=Object.values(a.links).map(j=>rs[j]).filter(v=>pool.includes(v))
 const empty=pick(near.filter(v=>!v.monster)),other=pick(near.filter(v=>groups.includes(v)))
 const sort=v=>v.foes.sort((k,j)=>(forms[k]?.row==='rear')-(forms[j]?.row==='rear'))
 const roll=rng()
 let msg
 if(roll<.22&&a.foes.length>1&&Object.values(x.frontier?.groups||{}).some(g=>g.floor===x.floor&&g.n)){
  a.foes.pop();msg='다른 원정대가 순찰대를 습격해 한 마리를 쓰러뜨렸다.'
 }else if(other&&roll<.58&&a.foes.length>1&&other.foes.length<3){
  other.foes.push(a.foes.pop());sort(other);msg='두 무리 사이에서 일부 몬스터가 합류했다.'
 }else if(other&&roll<.78&&other.foes.length>1){
  other.foes.pop();msg='영역 다툼으로 한 마리가 사라졌다.'
 }else if(empty){
  const split=a.foes.length===3&&rs.filter(v=>v.monster||v.defeated||v.type==='bandit').length<10
  empty.foes=split?[a.foes.pop()]:a.foes;empty.monster=true
  if(!split){delete a.foes;a.monster=false}
  msg=split?'무리에서 한 마리가 떨어져 나왔다.':'발소리가 옆방으로 옮겨 갔다.'
 }else return
 c.field.unshift(x.floor+'층 · '+clock17(x)+'  '+msg);c.field.length=Math.min(c.field.length,40)
 if(x===p)note16(msg)
}
function outing26(r){
 if(perk26(p,'탐험가')&&r.type==='normal'&&Math.random()<.12){p.herbs++;note16('탐험가가 약초를 발견했다.')}
 roam26(p,rooms,r)
}
function ending26(win){
 record26(p,win?'심연 정복':'원정 종료')
 const c=company26(p)
 const info=$('clearInfo');info.textContent+=' · '+p.frontier.wins+'승 · 명성 '+c.fame
 let b=$('end26')
 if(!b){b=document.createElement('button');b.id='end26';info.after(b)}
 b.textContent='원정 연대기 보기';b.onclick=()=>archive26(()=>{})
}
// 초상 하단의 직업별 견장, 사슬과 보석. 전직 후에도 얼굴과 도트는 유지한다.
function regalia26(index,tier){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 120 120')
 svg.style.cssText='position:absolute;inset:0;width:100%;pointer-events:none'
 const metal=['','#cdb68d','#cce3ff','#e1ccff','#ffe3a3'][tier],gem=['#518def','#fd6665','#ae83fc','#49dba2','#c685df','#a6cf76'][index]
 const path=(d,c,s=metal,w=1)=>{const a=document.createElementNS(ns,'path');for(const [k,v] of Object.entries({d,fill:c,stroke:s,'stroke-width':w}))a.setAttribute(k,v);svg.append(a)}
 path('M0 91 L13 98 25 94 33 105 67 120 H0Z','#171829')
 path('M0 96 L14 104 25 98 26 108 51 120 H0Z',gem)
 if(tier>=2)path('M22 102 Q53 121 88 101 M22 106 Q50 127 87 105','none',metal,1.4)
 if(tier>=3)path('M0 95 L2 65 12 86 8 83 20 98 41 91 31 101 42 100 21 110Z',metal,'#392341')
 if(tier>=4)path('M0 0 H30 L16 4 5 15 0 52Z M120 0H94L109 4 116 12 120 42Z',metal)
 path('M13 103 L22 92 31 103 22 115Z','#262033',metal,2)
 path('M17 103 L22 96 27 103 22 110Z',gem)
 path('M20 103 L22 99 23 103Z','#fff','#fff')
 return svg
}
function gallery26(i=0,t=0){
 const job=portraits26[i]
 const opts=[['이전 직업',()=>gallery26((i+5)%6,t)],['다음 직업',()=>gallery26((i+1)%6,t)],['전직 단계 변경',()=>gallery26(i,(t+1)%5)],['닫기',back16]]
 modal('직업 초상화 · '+job,(t?t+'차':'기본')+' · 동료의 실제 모습은 함께 표시되는 전투 도트로 확인하세요.',opts)
 const d=$('story16'),a=document.createElement('div')
 a.className='art26 gallery26';a.style.backgroundPosition=i%3*50+'% '+(i>=3?100:0)+'%'
 if(t)a.append(regalia26(i,t))
 d.querySelector('p').before(a)
}
