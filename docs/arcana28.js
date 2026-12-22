// Arcana catalogue: immutable definitions, stable IDs, deterministic generation.
const elements28=[
 ['불','#ff7844',196,['불씨 화살','화염 고리','홍련창','낙화 폭풍','태양의 심판']],
 ['물','#42bafa',392,['물방울탄','물결 고리','수압창','폭우의 장막','해신의 파도']],
 ['땅','#d7a56d',110,['돌조각','암석 파동','석영창','대지의 균열','산맥의 분노']],
 ['바람','#8df4cb',523,['바람침','회오리 고리','창공창','폭풍의 장막','천공의 심판']],
 ['전기','#ffdf64',659,['전기 불꽃','전류 파동','번개창','뇌운의 장막','천뢰의 심판']],
 ['독','#b9ed65',165,['가시독침','독무 고리','맹독창','독비 폭풍','부식의 바다']],
 ['얼음','#99e7ff',784,['서리 침','빙결 고리','수정창','눈보라의 장막','빙하의 심판']],
 ['자연','#64e691',330,['잎사귀탄','뿌리 파동','덩굴창','가시 숲','세계수의 메아리']],
 ['빛','#ffe9a1',880,['빛의 침','광휘 고리','새벽창','별빛 장막','여명의 심판']],
 ['어둠','#ab83ee',130,['그림자침','암영 고리','밤의 창','흑야의 장막','심연의 일식']],
 ['혈액','#ed6a8c',147,['진홍 침','혈월 파동','핏빛창','진홍의 장막','혈월의 심판']],
 ['공간','#77abff',440,['균열탄','차원 고리','공간창','접힌 회랑','별의 균열']],
 ['시간','#e7c989',554,['초침탄','시간 고리','시계창','정지의 장막','영겁의 메아리']],
 ['공허','#d476ff',98,['허무 침','공백 파동','공허창','무의 장막','소멸의 메아리']]
];
const gates28=[5,15,30,50,80];
const spells28=elements28.flatMap(([element,color,hz,names],e)=>names.map((name,t)=>({
 id:'arc28_'+e+'_'+t,name,element,color,hz,tier:t+1,gate:gates28[t],type:'magic',range:'ranged',
 area:t===1||t===3||t===4,damage:[12,9,29,20,34][t],cost:[6,10,14,18,26][t],
 chance:[94,92,96,94,96][t],castTurns:[0,0,1,1,2][t],mentalCost:[0,0,3,3,6][t],price:[35,70,120,220,400][t]
})));
const slots28=['wand','ring','necklace','robe','hat'], slotNames28=['지팡이','반지','목걸이','로브','모자'];
const gear28=elements28.flatMap(([element],i)=>slots28.flatMap((slot,j)=>['수련','정련','심연'].map((name,k)=>({
 id:'gear28_'+i+'_'+j+'_'+k,name:element+'의 '+name+' '+slotNames28[j],slot,origin:element,element:slot==='ring'?element:'',gate:[1,30,65][k],tier:k
}))));
const potions28=[
 {id:'hp28m',name:'중급 회복 포션',heal:'hp',amount:55,gate:20,price:10},
 {id:'mp28m',name:'중급 마나 포션',heal:'mp',amount:30,gate:20,price:12},
 {id:'hp28h',name:'상급 회복 포션',heal:'hp',amount:90,gate:50,price:18},
 {id:'mp28h',name:'상급 마나 포션',heal:'mp',amount:50,gate:50,price:20},
 {id:'bread28',name:'원정 식량 꾸러미',heal:'satiety',amount:70,gate:15,price:8}
];
function init28(x){
 x.arcana28??={known:[],wins:0};x.arcana28.known??=[];x.arcana28.wins??=0;
 for(const id of x.skills||[])if(id&&!x.arcana28.known.includes(id))x.arcana28.known.push(id);
 return x.arcana28;
}
function learn28(x,id){const s=SKILLS.find(v=>v.id===id),a=init28(x);if(!s||a.known.includes(id)||s.gate&&x.floor<s.gate)return false;
 a.known.push(id);const slot=[3,4].find(i=>!x.skills[i]);if(slot!==undefined)x.skills[slot]=id;return true}
function equip28(x,id,slot){if(x.dead||!Number.isInteger(slot)||slot<1||slot>4||!init28(x).known.includes(id)||tree21.some(s=>s.id===id))return false;
 const prev=x.skills.indexOf(id);if(prev===0||prev===5)return false;if(prev>=0)x.skills[prev]=x.skills[slot];x.skills[slot]=id;return true}
function reward28(b){
 const x=b.p,a=init28(x);a.wins++;
 // Every 8 victories, grant one eligible unlearned spell. No additional RNG consumption.
 if(a.wins%8===0){const pool=spells28.filter(s=>s.gate<=x.floor&&!a.known.includes(s.id));if(pool.length){const highest=Math.max(...pool.map(s=>s.gate));const list=pool.filter(s=>s.gate===highest);const s=list[(a.wins*7+x.floor+x.level)%list.length];if(learn28(x,s.id))b.news=(b.news||'')+' · 마법서 습득: '+s.name}}
}
function stock28(x){const a=init28(x);return spells28.filter(s=>s.gate<=x.floor&&!a.known.includes(s.id)).sort((a,b)=>b.gate-a.gate||a.id.localeCompare(b.id)).filter((s,i)=>i%2===0).slice(0,7)}
function buySpell28(x,id){const s=spells28.find(s=>s.id===id);if(!x.atHub||!s||x.gold<s.price||!learn28(x,id))return false;x.gold-=s.price;return true}
function lootName28(x,g){const tier=x.floor>=65?2:x.floor>=30?1:0;const origin=elements28.some(e=>e[0]===g.origin)?g.origin:'자연';const def=gear28.find(v=>v.origin===origin&&v.slot===g.slot&&v.tier===tier);if(def){g.catalog28=def.id;g.name=ranks[g.rank]+' '+def.name+(g.element?' ['+g.element+']':'')}return g}
function manaStep28(x){if(x.dead||x.statuses.exhaust||x.statuses.overwork||x.casting||x.satiety<=20)return 0;const n=Math.min(x.maxMp-x.mp,x.floor<=5?3:1);x.mp+=n;return n}
function focus28(x){return Math.min(x.maxMp-x.mp,Math.max(5,Math.floor(x.maxMp*.08)))}
function spellbook28(){const a=init28(p);modal('마법서 · 습득 '+a.known.length+'종','장착 6칸 · 기초 마력탄 및 전직 전용칸 유지. 탐험 중 교체 가능.',a.known.filter(id=>id!=='bolt'&&!tree21.some(s=>s.id===id)).map(id=>{const s=technique(id);return s?[s.name+' · '+(p.skills.includes(id)?'장착 중':'보유'),()=>modal(s.name,'MP '+s.cost+' · 피해 '+s.damage+' · '+(area21(id)?'광역':'단일')+' · 시전 '+(s.castTurns||0)+'턴',[1,2,3,4].map(i=>['슬롯 '+(i+1)+' · '+(technique(p.skills[i])?.name||'비어 있음'),()=>{equip28(p,id,i);refresh();spellbook28()}]).concat([['취소',spellbook28]]))]:null}).filter(Boolean).concat([['닫기',()=>{refresh()}]]))}
function gearPrice28(g){return [24,80,150][g.tier]}
function buyGear28(x,id){const def=gear28.find(g=>g.id===id);if(!x.atHub||!def||x.floor<def.gate||x.gold<gearPrice28(def))return false;
 const rank=[0,1,2][def.tier],g={...def,rank,power:Math.floor((x.floor-1)/10)*2+[2,4,7][rank]+(def.slot==='wand'?3:0),plus:0};
 delete g.gate;delete g.tier;g.catalog28=id;x.gold-=gearPrice28(def);(x.armory??=[]).push(g);return true}
function gearShop28(){modal('원소 장비 주문 제작','속성별 5부위 · 수련(1층), 정련(30층), 심연(65층). 구매 후 가방에서 착용.',elements28.map(([e])=>[e,()=>modal(e+' 장비', '골드 '+p.gold+'G',gear28.filter(g=>g.origin===e&&g.gate<=p.floor).map(g=>[g.name+' · '+gearPrice28(g)+'G',()=>{buyGear28(p,g.id);refresh();gearShop28()},p.gold<gearPrice28(g)]).concat([['속성 선택',gearShop28]]))]).concat([['대장간으로',()=>town(5,'','service')]]))}
function spellShop28(){modal('원소 마법서 목록','속성을 선택하면 현재 깊이에서 배울 수 있는 주문과 가격을 확인할 수 있어요.',elements28.map(([e])=>[e,()=>modal(e+' 계열','골드 '+p.gold+'G',spells28.filter(s=>s.element===e).map(s=>[s.name+' · '+s.gate+'층 · '+s.price+'G'+(init28(p).known.includes(s.id)?' · 습득함':''),()=>{buySpell28(p,s.id);refresh();spellShop28()},p.floor<s.gate||p.gold<s.price||init28(p).known.includes(s.id)]).concat([['속성 목록',spellShop28]]))]).concat([['서점으로',()=>town(7,'','service')]]))}
