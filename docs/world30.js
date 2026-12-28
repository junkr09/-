// v29/v30 staged integration: separate durable world archive from the active run.
// All writes are atomic at the localStorage key level. Never clear the active run on archive failure.
const WORLD30_KEY='abyss-world30-v1',WORLD30_BACKUP='abyss-world30-backup-v1';
const chapters30=[
 ['미지의 세계','수정 동굴에서 처음 발견한 빛나는 결정. 마력은 살아 있는 것처럼 움직인다.'],
 ['잊혀진 문명','폐허의 비문에는 마력을 순환시키는 고대 장치가 기록되어 있다.'],
 ['마법의 근원','실험 기록은 장치가 스스로 공간을 확장한다는 사실을 드러낸다.'],
 ['뒤틀린 세계','시간과 공간의 이상 현상은 원정대의 활동과 함께 커진다.'],
 ['심연의 진실','고대 문명의 마력 순환 장치가 던전의 핵심이다. 선택의 시간이 다가온다.']
];
const endings30={
 '종결':'마력 순환 장치를 정지하고 모험가들의 시대를 끝냈다.',
 '계승':'고대의 지식을 지상에 전하고 새로운 마법 시대를 열었다.',
 '공존':'마력 흐름을 안정시키고 던전과 지상의 공존을 택했다.',
 '귀환':'핵심에 개입하지 않고 발견한 진실을 지상에 전했다.',
 '숨겨진 진실':'모든 단서를 모아 마력을 세계에 돌려주는 장치의 본래 목적을 밝혔다.'
};
function emptyWorld30(){return {schema:1,records:[],houses:[],memorials:[]}}
function validateWorld30(w){return w?.schema===1&&['records','houses','memorials'].every(k=>Array.isArray(w[k]))&&w.houses.length<=5&&w.memorials.length<=20&&w.records.every(r=>r&&typeof r.id==='string'&&typeof r.name==='string'&&['companions','lost','events','spells'].every(k=>Array.isArray(r[k])))&&w.houses.every(h=>h&&Array.isArray(h.residents)&&w.records.some(r=>r.id===h.runId))&&w.memorials.every(m=>m&&typeof m.key==='string'&&w.records.some(r=>r.id===m.runId))&&new Set(w.records.map(r=>r.id)).size===w.records.length}
function readWorld30(storage=localStorage){const raw=storage.getItem(WORLD30_KEY);if(!raw)return emptyWorld30();try{const w=JSON.parse(raw);if(validateWorld30(w))return w}catch{}throw Error('세계 기록이 손상되었습니다. 백업을 확인하세요.')}
function writeWorld30(w,storage=localStorage){if(!validateWorld30(w))throw Error('잘못된 세계 기록');storage.setItem(WORLD30_KEY,JSON.stringify(w));return w}
let worldSerial30=0;
function run30(x){
 x.age??=25;x.world30??={id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+(++worldSerial30),name:'이름 없는 마법사',goal:'미지의 세계를 탐험하기 위해',maxFloor:x.floor||1,chapters:[],memories:[],research:{},school:null,rivals:[],day:-1};
 const r=x.world30;r.maxFloor=Math.max(r.maxFloor||1,x.floor||1);return r
}
function milestone30(x,cleared=false){const r=run30(x);if(cleared&&x.floor%20===0){const i=x.floor/20-1;if(!r.chapters.includes(i)){r.chapters.push(i);record26(x,chapters30[i][0]+' · '+chapters30[i][1])}}return r}
function person30(m){return {name:m.name||'모험가',job:m.job||'마법사',level:m.level||1,uid:m.uid||0,art:m.uid?skin(m):null}}
function lost30(x,m){const r=run30(x),id=String(m.uid||m.name);if(!r.memories.some(a=>a.id===id))r.memories.push({...person30(m),id,floor:x.floor})}
function snapshot30(x,win,ending){const r=run30(x),spouse=(x.party||[]).find(m=>r.spouseId!=null&&m.uid===r.spouseId&&m.hp>0);return {family:win&&spouse?[{name:r.name,job:'마법사',level:x.level},person30(spouse),...(x.party||[]).filter(m=>m!==spouse&&m.hp>0&&r.retireIds?.includes(m.uid)).map(person30)]:null,id:r.id,name:r.name,goal:r.goal,level:x.level,floor:r.maxFloor,minutes:x.minutes||0,win:!!win,ending:win?ending:'원정 종료',companions:(x.party||[]).map(person30),lost:r.memories.slice(),spells:(x.skills||[]).filter(Boolean).map(k=>technique(k)?.name||k),chapters:r.chapters.slice(),events:(x.company26?.log||[]).slice().reverse(),date:new Date().toISOString()}}
function archiveRun30(w,a){if(!w.records.some(r=>r.id===a.id))w.records.push(a);return w}
function memorial30(w,runId,id,replace=null){
 const rec=w.records.find(r=>r.id===runId);if(!rec)return false;const m=id==='hero'&&!rec?.win?{name:rec.name,job:'마법사',level:rec.level,floor:rec.floor}:rec?.lost?.find(a=>a.id===id);if(!m)return false;
 const key=runId+':'+id;if(w.memorials.some(a=>a.key===key))return false;
 if(w.memorials.length>=20){const i=w.memorials.findIndex(a=>a.key===replace);if(i<0)return false;w.memorials.splice(i,1)}
 w.memorials.push({...m,key,runId,visits:0});return true
}
function settleHome30(w,runId,replace=null){const rec=w.records.find(r=>r.id===runId);if(!rec?.win||!rec.family||w.houses.some(h=>h.runId===runId))return false;
 if(w.houses.length>=5){const i=w.houses.findIndex(h=>h.runId===replace);if(i<0)return false;w.houses.splice(i,1)}
 w.houses.push({runId,name:rec.name,residents:rec.family});return true
}
function rank30(x){const w=x.frontier||{},n=(w.wins||0)+3*(w.orders||0)+3*(w.boss||0);return ['F','E','D','C','B','A','S'][[12,30,60,100,160,240].filter(v=>n>=v).length]}
function simulate30(x){const r=run30(x),day=Math.floor((x.minutes||0)/1440);if(r.day===day)return;
 const delta=Math.min(30,Math.max(1,day-r.day));r.day=day;npcLife30(x);
 if(!r.rivals.length)r.rivals=['은빛 나침반','청동 날개','새벽의 별'].map((name,i)=>({name,floor:1,wins:0,status:'탐험 중',seed:i+1}));
 for(const a of r.rivals){if(a.status==='실종'){if(a.floor<x.floor)a.floor=Math.min(99,Math.floor(x.floor/5)*5+6);continue}if(a.status==='귀환')continue;a.floor=Math.min(100,a.floor+delta*a.seed);a.wins+=delta*(a.seed+1);a.status=a.floor===100?'귀환':x.floor>=5&&(day+a.seed)%17===0?'실종':'탐험 중';if(a.status==='실종')a.floor=Math.min(99,Math.floor(x.floor/5)*5+6)}
}
function legend30(a){return (a.win?a.name+'의 전설':a.name+'의 원정 일지')+'\n\n'+a.name+'은(는) '+a.goal+' 첫 원정을 시작했다. '+a.floor+'층에 도달했으며 '+(a.companions.length?'동행한 모험가는 '+a.companions.map(m=>m.name).join(', ')+'이다.':'홀로 탐험했다.')+'\n'+(a.spells.length?'사용한 마법: '+a.spells.join(', ')+'\n':'')+(a.win?endings30[a.ending]:'이번 원정은 여기서 마무리되었다.')+'\n\n'+a.events.join('\n')}
function library30(page=0,back=surface30){try{const w=readWorld30(),all=w.records.slice().reverse(),opts=all.slice(page*6,page*6+6).map(a=>[(a.win?'전설서 · ':'연대기 · ')+a.name+' / '+a.floor+'층',()=>modal(a.name,legend30(a),[['목록',()=>library30(page,back)]])]);if(page)opts.push(['이전 페이지',()=>library30(page-1,back)]);if(all.length>(page+1)*6)opts.push(['다음 페이지',()=>library30(page+1,back)]);opts.push(['돌아가기',back]);modal('모험가 기록 도서관','전설서 '+all.filter(a=>a.win).length+'권 · 원정 연대기 '+all.length+'권\n과거 주택과 추모 기록이 바뀌어도 원정의 이야기는 보존됩니다.',opts);scenery30('library',[],all.length)}catch(e){modal('기록 보관소',e.message,[['돌아가기',back]])}}
function grave30(){try{const w=readWorld30(),opts=w.memorials.map(m=>[m.name+' · '+m.job,()=>modal(m.name,m.job+' · Lv.'+m.level+' · '+m.floor+'층\n방문 '+m.visits+'회',[['꽃 놓기',()=>{m.visits++;writeWorld30(w);grave30()}],['목록',grave30]])]);opts.push(['추모할 모험가 선택',()=>chooseMemorial30(w)],['돌아가기',surface30]);modal('공동묘지','추모 공간 '+w.memorials.length+'/20',opts);scenery30('grave',[],w.memorials.length)}catch(e){modal('공동묘지',e.message,[['돌아가기',surface30]])}}
function chooseMemorial30(w,page=0){const candidates=w.records.flatMap(r=>[...(!r.win?[{id:'hero',name:r.name}]:[]),...(r.lost||[])].map(m=>({...m,runId:r.id}))).filter(m=>!w.memorials.some(a=>a.key===m.runId+':'+m.id));const opts=candidates.slice(page*8,page*8+8).map(m=>[m.name,()=>{const add=replace=>{if(memorial30(w,m.runId,m.id,replace))writeWorld30(w);grave30()};if(w.memorials.length<20)return add(null);modal('추모 공간 관리','기존 기록은 도서관에 남습니다. 교체할 묘비를 선택하세요.',w.memorials.map(a=>[a.name,()=>add(a.key)]).concat([['취소',grave30]]))}]);if(page)opts.push(['이전',()=>chooseMemorial30(w,page-1)]);if(candidates.length>(page+1)*8)opts.push(['다음',()=>chooseMemorial30(w,page+1)]);opts.push(['돌아가기',grave30]);modal('추모 대상 선택','기록으로 남길 인물을 선택하세요.',opts)}
function houses30(){const w=readWorld30();modal('은퇴 모험가 주택','정착 주택 '+w.houses.length+'/5\n'+(w.houses.map(h=>h.name+'의 집 · '+h.residents.map(m=>m.name).join(', ')).join('\n')||'아직 정착한 원정대가 없습니다.'),w.houses.map(h=>[h.name+'의 집',()=>modal(h.name+'의 집',h.residents.map(m=>m.name+' · '+m.job).join('\n'),[['전설서 확인',()=>modal(h.name,legend30(w.records.find(a=>a.id===h.runId)),[['돌아가기',houses30]])],['돌아가기',houses30]])]).concat([['마을로',surface30]]))}
function backup30(){try{const w=readWorld30();modal('세계 기록 백업','원정 기록 '+w.records.length+'건. 이 브라우저의 별도 백업 공간에 보존합니다.',[['백업 저장',()=>{localStorage.setItem(WORLD30_BACKUP,JSON.stringify(w));backup30()}],['백업 복원',()=>{const old=JSON.parse(localStorage.getItem(WORLD30_BACKUP)||'null');if(!validateWorld30(old))return modal('백업 복원','유효한 백업이 없습니다.',[['돌아가기',backup30]]);if(confirm('현재 세계 기록을 백업으로 교체할까요?'))writeWorld30(old);backup30()}],['마을로',surface30]])}catch(e){modal('백업',e.message,[['백업 복원 시도',()=>{try{const w=JSON.parse(localStorage.getItem(WORLD30_BACKUP));if(validateWorld30(w)&&confirm('백업을 복원할까요?'))writeWorld30(w)}catch{}surface30()}],['마을로',surface30]])}}
function guild30(){simulate30(p);const r=run30(p);modal('모험가 길드','등급 '+rank30(p)+' · 명성 '+company26(p).fame+'\n'+r.rivals.map(a=>a.name+' · '+a.floor+'층 · '+a.wins+'승 · '+a.status).join('\n'),[['구조 의뢰',rescue30],['동료 모집',()=>town(1)],['의뢰 게시판',()=>town(4)],['길드 회관',()=>hub25()],['원정 기록',()=>archive26(surface30)],['마을로',surface30]]);scenery30('home',p.party.map(person30))}
const schools30=['파괴술','수호술','제어술','회복술','비전술','연계술'];
function research30(){const r=run30(p),w=world25(p);modal('마법 연구소','결정 '+w.dust+' · '+p.gold+'G\n연구 유파: '+(r.school||'미선택')+'\n주문별 개조는 기존 숙련도와 전직을 유지합니다.',[['마도서 해독 · 지팡이 각인',decipher30],['연구 유파 선택',()=>modal('마법 유파','연구 방향을 선택합니다.',schools30.map((s,i)=>[s+' · '+studyEffects30[i],()=>{r.school=s;research30()}]).concat([['돌아가기',research30]]))],['주문 개조',()=>modal('주문 개조','피해 +5% · 결정 2개와 30G · 주문당 최대 3단계',p.skills.filter(Boolean).map(id=>[(technique(id)?.name||id)+' · '+(r.research[id]||0)+'/3',()=>{if(w.dust>=2&&p.gold>=30&&(r.research[id]||0)<3){w.dust-=2;p.gold-=30;r.research[id]=(r.research[id]||0)+1}research30()},w.dust<2||p.gold<30||(r.research[id]||0)>=3]).concat([['돌아가기',research30]]))],['기존 공방 · 장비/연구',()=>workshop25()],['마을로',surface30]]);scenery30('library',[],init28(p).known.length)}
function combatSettings30(){modal('전투 편의 설정','배속 '+speed30()+'× · 전투 진행의 수치에는 영향을 주지 않습니다.',[['1×',()=>setSpeed30(1)],['1.5×',()=>setSpeed30(1.5)],['2×',()=>setSpeed30(2)],['화면 · 조작 설정',access30],['전투 연출 품질',fxMenu28],['닫기',()=>refresh()]])}
function speed30(){try{const n=Number(localStorage.getItem('abyss-speed30'));return [1,1.5,2].includes(n)?n:1}catch{return 1}}
function setSpeed30(n){try{localStorage.setItem('abyss-speed30',String(n))}catch{}refresh()}
function battleLog30(){if(!battle||animating)return;modal('전투 기록',(battle.logs||[]).slice(-50).join('\n')||'아직 기록이 없습니다.',[['닫기',()=>refresh()]])}
function tutorial30(){modal('안내자 · 첫 원정','모험가들의 시대에 온 것을 환영한다. 가방에서 지팡이를 장착하고, 지도에 연결된 방을 탐험해 보게. 전투에서는 마나와 정신력을 확인하고, 5층의 안식처에서 정비하자. 첫 원정의 목표는 스스로 정하는 거야.',[['모험 목적 정하기',()=>modal('첫 원정의 목적','목적을 선택하세요.', ['부와 명예를 얻기 위해','마법의 근원을 알아내기 위해','실종된 원정대를 찾기 위해','미지의 세계를 탐험하기 위해','새로운 삶을 시작하기 위해'].map(goal=>[goal,()=>{run30(p).goal=goal;surface30()}]))],['마을 둘러보기',surface30]]);guideArt30()}
function surface30(){
 if(!p.surface30)return town();store=-1;switchScene('town');refresh();$('floor').textContent='지상 · 모험가 마을 · v30.0';$('where').textContent='지상 마을';const root=$('townScene');root.replaceChildren();
 const el=(tag,value,cls,parent=root)=>{const n=document.createElement(tag);n.textContent=value;n.className=cls||'';parent.append(n);return n};
 el('div','등불의 마을','sectionTitle');const name=el('label','모험가 이름 ','');const nameInput=document.createElement('input');nameInput.maxLength=24;nameInput.value=run30(p).name;nameInput.setAttribute('aria-label','모험가 이름');nameInput.onchange=()=>{run30(p).name=nameInput.value.trim()||'이름 없는 마법사';nameInput.value=run30(p).name;storeRun()};name.append(nameInput);say('모험가들의 시대 · 던전 입구 앞의 마을');
 const grid=el('div','','village');grid.style.height=grid.clientWidth+'px';
 const options=[['안내자',tutorial30],['모험가 길드',guild30],['기록 도서관',()=>library30()],['잡화점',()=>town(3)],['은퇴 주택',neighborhood30],['대장간',()=>town(5)],['여관',()=>town(6)],['마법 연구소',research30],['던전 입구',leaveSurface30]];
 for(const [name,fn] of options){const b=el('button','','',grid);el('span',name,'',b);b.onclick=()=>fn()}
 const aux=el('div','','menuGrid');for(const [name,fn] of [['파티 지휘 · 동료 요청',()=>partyDesk30(surface30)],['소문과 평판',()=>rumorsPanel30(surface30)],['공동묘지',grave30],['마법 서점',()=>town(7)],['연습과 도전',training30],['세계 기록 백업',backup30],['원정대 관계 기록',relationship30]]){const b=el('button',name,'',aux);b.onclick=fn}
}
function enterSurface30(first=false,walk=false){if(first)run30(p).guide=true;if(!first){if(p.surface30||!p.atHub||p.floor<5||(!walk&&p.gold<250))return;if(!walk)p.gold-=250;p.surfaceReturn30={floor:p.floor,town:p.town,blessing:p.blessing};}const temp={...p,party:[],past:[],company26:{...p.company26,log:[]}};arrival(temp,5);p.town=temp.town;p.floor=1;p.surface30=true;p.atHub=true;room=0;rooms=[{type:'start',links:{},visited:true,seen:true,x:0,y:0}];surface30()}
function leaveSurface30(){if(!p.surface30)return;const ret=p.surfaceReturn30;delete p.surface30;delete p.surfaceReturn30;store=-1;if(ret){p.floor=ret.floor;p.town=ret.town;p.blessing=ret.blessing;p.atHub=true;town();return}p.atHub=false;p.floor=1;rooms=floorRooms(1);room=0;switchScene('map');say('첫 원정 · 1층으로 출발했다.');refresh();trail30()}
function endingChoices30(){const r=run30(p);modal('심연의 진실',chapters30[4][1]+'\n마력 순환 장치의 운명을 결정하세요.',Object.entries(endings30).map(([k,v])=>[k+' · '+v,()=>{r.ending=k;finish(true)},k==='숨겨진 진실'&&(r.clues||[]).length!==5]).concat([['아직 결정하지 않는다',()=>town(8,'','service')]]))}
function saveEnding30(win){if(drill||preview||practice30)return true;try{const a=snapshot30(p,win,run30(p).ending||'귀환'),w=readWorld30();archiveRun30(w,a);writeWorld30(w);return true}catch(e){say('세계 기록 저장 실패 · '+e.message);return false}}
// Relationship records remain abstract, based on established adult characters and reciprocal trust.
function relation30(x,m){const r=run30(x);r.relationships??={};return r.relationships[m.uid]??={stage:'동료',familiarity:0,respect:0,lastDay:-1}}
function relationEligible30(x,m){return (x.age??25)>=18&&m?.age>=18&&!!m.uid&&m.hp>0&&!m.hire&&(m.trust||0)>=85&&(m.wins||0)-(m.joinWins||0)>=10}
function relationship30(){const r=run30(p);modal('원정대 관계 기록','성인 모험가들의 관계 상태를 관리합니다. 결혼은 상호 동의와 충분한 원정 경험이 필요합니다.',p.party.filter(m=>!m.hire).map(m=>[m.name+' · '+relation30(p,m).stage,()=>relationshipMember30(m)]).concat([['돌아가기',surface30]]))}
function relationshipMember30(m){const rel=relation30(p,m),r=run30(p),day=Math.floor(p.minutes/1440),eligible=relationEligible30(p,m),opts=[];
 if(rel.stage==='결혼')opts.push(['공동 주택 · 결혼 '+(day-(r.weddingDay??day)+1)+'일째',()=>houseLife30(m)]);if(rel.stage==='동료')opts.push(['친밀 관계 기록',()=>{rel.stage='신뢰하는 사이';record26(p,m.name+'과 신뢰 관계 형성');relationshipMember30(m)},!eligible]);
 if(rel.stage==='신뢰하는 사이')opts.push(['연인 관계 등록 제안',()=>{if(!npcConsent30(m,rel))return modal('동료의 결정','현재는 동료로 지내기를 원합니다.',[['돌아가기',()=>relationshipMember30(m)]]);if(eligible&&rel.familiarity>=3&&!r.spouseId){rel.stage='연인';record26(p,m.name+'과 합의하여 관계 등록')}relationshipMember30(m)},!eligible||rel.familiarity<3||r.spouseId!=null]);
 if(rel.stage==='연인')opts.push(['혼인 등록 제안',()=>{if(!npcConsent30(m,rel))return modal('동료의 결정','지금은 혼인 등록을 원하지 않습니다.',[['돌아가기',()=>relationshipMember30(m)]]);if(eligible&&rel.familiarity>=6&&!r.spouseId){rel.stage='결혼';r.spouseId=m.uid;r.weddingDay=day;record26(p,m.name+'과 마을 광장에서 결혼식');return wedding30(m)}relationshipMember30(m)},!eligible||rel.familiarity<6||r.spouseId!=null]);
 opts.push(['함께한 원정 기록 정리 · 하루 1회',()=>{if(rel.lastDay!==day){rel.lastDay=day;rel.familiarity++;rel.respect=Math.min(100,rel.respect+5)}relationshipMember30(m)},rel.lastDay===day]);
 if(['연인','결혼'].includes(rel.stage))opts.push(['관계 종료',()=>{if(confirm('관계 기록을 종료할까요?')){if(r.spouseId===m.uid)delete r.spouseId;rel.stage='동료'}relationshipMember30(m)}]);
 if(r.spouseId&&r.spouseId!==m.uid)opts.push(['은퇴 정착 동료 명단에 '+(r.retireIds?.includes(m.uid)?'제외':'등록'),()=>{r.retireIds??=[];if(r.retireIds.includes(m.uid))r.retireIds=r.retireIds.filter(id=>id!==m.uid);else if(eligible)r.retireIds.push(m.uid);relationshipMember30(m)},!eligible]);opts.push(['목록',relationship30]);modal(m.name+' · 관계 기록','관계 '+rel.stage+' · 신뢰 '+m.trust+' · 친밀 기록 '+rel.familiarity+' · 존중 '+rel.respect,opts)
}
function chooseSettlement30(a){const w=readWorld30();if(!a.family||w.houses.some(h=>h.runId===a.id))return;function add(replace){if(settleHome30(w,a.id,replace)){writeWorld30(w);say('정착 주택 기록 저장 완료')}}if(w.houses.length<5){add(null);return}modal('정착 주택 선택','기존 정착 가족의 기록은 도서관에 영구 보존됩니다. 이주할 가족을 선택하세요.',w.houses.map(h=>[h.name+'의 집',()=>add(h.runId)]).concat([['정착 보류',()=>{}]]))}
function addEndingPanel30(win){if(drill||preview)return;const w=readWorld30(),r=run30(p),a=w.records.find(a=>a.id===r.id);if(!a)return;let b=$('archive30End');if(b)b.remove();b=document.createElement('button');b.id='archive30End';b.textContent='세계 기록 확인';b.onclick=()=>library30(0,()=>{});$('clearInfo').after(b);let h=$('house30End');if(h)h.remove();if(win&&a.family){h=document.createElement('button');h.id='house30End';h.textContent='지상 정착 등록';h.onclick=()=>chooseSettlement30(a);b.after(h)}}

// Field conversations: 10 regions × 10 temperaments × 10 tactical observations.
const sights30=['수정이 발소리에 맞춰 떨려.','버섯 갓 아래에 발자국이 남았어.','수문 너머에서 쇠사슬 소리가 나.','용암이 식은 자리에 길이 생겼어.','얼음 아래로 불빛이 흘러가.','왕릉의 벽화에 우리 지도와 같은 길이 있어.','천둥 사이로 종소리가 들려.','붉은 달이 뜬 뒤로 그림자 방향이 바뀌었어.','성역의 문장이 거꾸로 새겨져 있어.','이곳에선 별이 발밑에 떠 있네.']
const voices30=['잠깐, 발을 멈춰 봐.','드디어 길이 보이네!','예상과 조금 다르군.','다들 이쪽 좀 봐!','나만 알아챈 건 아니지?','뒤에 오는 사람한테도 알려 줘.','대장, 보고할 게 있어.','내가 먼저 확인했어.','이 정보는 우리끼리만 알자.','길드에 알려 주면 값이 좀 나가겠어.']
const tactics30=['다음 갈림길을 지도에 표시하자.','돌아가는 길도 그려 두자.','앞줄이 멈추면 뒷줄도 기다려 줘.','잠깐 장비를 확인하고 갈까?','등불을 낮추면 흔적이 더 잘 보여.','다음 안식처에서 다른 팀에도 물어보자.','주문을 쓸 때는 내가 주변을 살필게.','먼저 지나간 원정대의 기록을 찾아보자.','조금 전의 소리와 비교해 봐.','일지에 지금 시각을 적어 두자.']
function line30(region,trait,n){return [voices30[trait],sights30[region],tactics30[n]].join(' ')}
function conversation30(a,b,done){
 const i=Math.floor((p.floor-1)/10),n=a.line30||0;a.line30=(n+1)%10
 const words=line30(i,Math.max(0,temper.indexOf(a.trait)),n)
 speech26(a,b,'길 위의 대화',words,[['일지에 남긴다',()=>{record26(p,a.name+' · '+words,a);if(b){bond(a,b,1);speech26(b,a,'동료의 답변',(b.memo?.[0]?'지난번 일도 기억해. '+b.memo[0]+'\n':'')+tactics30[(n+3)%10],[['계속',done]])}else done()}],['계속 이동',done]])
}
const notes30=[
 '마을의 우물과 똑같은 수위 눈금이 수정에 새겨져 있다. 가장 낮은 눈금에는 ‘되돌릴 양’이라고 적혀 있다.',
 '수문 양쪽에 도시 이름이 적혀 있다. 운송 기록에서 물보다 자주 등장하는 화물은 마력이다.',
 '연구원은 마지막 실험에서 공급관과 회수관을 바꿨다. 그날 이후 도시의 등불은 낮에도 꺼지지 않았다.',
 '정찰대 일지의 두 페이지에 같은 날짜가 적혀 있다. 두 번째 기록에는 어제 없던 계단이 그려져 있다.',
 '핵심의 설계도에는 지상으로 이어지는 회수관이 있다. 다섯 눈금을 맞추면 마력이 원래 흐르던 곳으로 돌아간다.'
]
function field30(x,room){
 const r=run30(x),i=Math.floor((x.floor-1)/20)
 if(room.type!=='normal')return
 r.clues??=[]
 if(!room.monster&&!r.clues.includes(i)&&!r.rescue){r.clues.push(i);record26(x,'비문 발견 · '+notes30[i]);note16(notes30[i]);return}
 const a=r.rivals.find(a=>a.status==='실종'&&a.floor===x.floor)
 if(a&&r.rescue===a.name){a.status='구조 완료';delete r.rescue;x.gold+=50;company26(x).fame+=4;whisper30(x,'rescue',a.name+' 원정대를 구해 돌아왔다.',4);record26(x,a.name+' 구조 · 50G');note16(a.name+' 구조 완료')}
}
function fieldJournal30(){
 const r=run30(p),i=Math.floor((p.floor-1)/20)
 modal('발굴 수첩 · '+chapters30[i][0],chapters30[i][1]+'\n\n'+(r.clues||[]).map(k=>notes30[k]).join('\n\n')+'\n\n'+(r.rescue?'구조 대상 · '+r.rescue:'각 구역의 빈 일반 방에서 비문을 찾을 수 있다.'),[['돌아가기',journal]])
}
function rescue30(){
 const r=run30(p),lost=r.rivals.filter(a=>a.status==='실종')
 modal('구조 의뢰','해당 층의 빈 일반 방을 탐색하세요. 보상 50G와 명성 4.\n'+(lost.length?'한 번에 한 팀을 추적합니다.':'현재 접수된 실종 신고가 없습니다.'),lost.map(a=>[a.name+' · '+a.floor+'층',()=>{r.rescue=a.name;record26(p,a.name+' 수색 시작');guild30()}]).concat([['돌아가기',guild30]]))
}
const studyEffects30=['마법 피해 +6%','방어 +4','발현 확률 +5%p','승리 시 HP +4','주문 MP 소모 −1','속성 연계 피해 +10%']
const signature30={id:'echo30',name:'회수관의 메아리',type:'magic',element:'공간',cost:14,damage:42,chance:96,castTurns:1,mentalCost:2,area:true,range:'ranged'}
function tuneSpell30(x,s){
 if(!s||s.id==='staff'||s.tuned30)return s
 const school=x.world30?.school
 if(!school)return s
 return {...s,tuned30:true,damage:s.damage*(school==='파괴술'?1.06:1),chance:Math.min(100,s.chance+(school==='제어술'?5:0)),cost:Math.max(1,s.cost-(school==='비전술'?1:0))}
}
function decipher30(){
 const r=run30(p),w=world25(p),n=r.decoded||0,g=p.weapon
 modal('고대 마도서 · '+n+'/3','발견한 비문 하나당 한 장씩 해독할 수 있습니다. 세 장을 해독하면 공간 마법을 배웁니다.\n지팡이 각인은 현재 장비에 마법 공격력 3을 더합니다.',[
 ['한 장 해독 · 결정 1',()=>{w.dust--;r.decoded=n+1;if(n===2)learn28(p,signature30.id);decipher30()},n>=3||n>=(r.clues?.length||0)||w.dust<1],
 ['지팡이 각인 · 결정 3',()=>{w.dust-=3;g.engraved30=true;g.atk25=(g.atk25||0)+3;decipher30()},!g||!p.equipment.wand||g.engraved30||w.dust<3],
 ['돌아가기',research30]])
}
function battleSchool30(b){const x=b.p;if(x.world30?.school==='회복술'&&!b.night&&!b.travel)x.hp=Math.min(x.maxHp,x.hp+4)}
function season30(x){return ['불','물','자연','얼음'][Math.floor((x.minutes||0)/1440)%4]}
function surge30(x,s){return x.world30&&x.minutes>=1440&&elementOf(x,s)===season30(x)?1.08:1}
function retire30(r){return r.win&&r.family?.length>1}
function neighborhood30(){
 const w=readWorld30(),people=w.houses.flatMap(h=>h.residents)
 modal('은퇴 모험가 거리',people.length?'오래된 원정대가 마을에 남긴 이야기입니다.':'첫 정착 가족을 기다리는 마을입니다.',w.houses.map(h=>[h.name+'의 집',()=>homeVisit30(h,w)]).concat([['마을로',surface30]]))
 scenery30('home',people.slice(0,5))
}
function homeVisit30(h,w){
 const a=w.records.find(r=>r.id===h.runId)
 modal(h.name+'의 집',h.residents.map(m=>m.name+' · '+m.job).join('\n')+'\n\n'+(a.events.at(-1)||endings30[a.ending]),[['전설서 펼치기',()=>modal(a.name,legend30(a),[['돌아가기',()=>homeVisit30(h,w)]])],['거리로',neighborhood30]])
 scenery30('home',h.residents)
}
function scenery30(kind,people=[],count=0){
 const d=$('story16'),box=document.createElement('div'),c=document.createElement('canvas')
 box.className='scene30';c.width=192;c.height=68;box.append(c);d.querySelector('h2').after(box)
 const g=c.getContext('2d'),rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const grave=kind==='grave',books=kind==='library'
 rect(0,0,192,68,grave?'#324d48':'#342640')
 for(let i=0;i<192;i+=8)rect(i,0,7,68,grave?'#34544c':'#493046')
 for(let j=0;j<5;j++)for(let i=-16;i<192;i+=32)rect(i+(j%2)*16,39+j*6,31,5,grave?'#57715b':'#795143')
 if(books){
 for(let k=0;k<4;k++){let x=4+k*47;rect(x,3,43,38,'#281e31')
 for(let j=0;j<3;j++){rect(x,14+12*j,43,2,'#c2915b');for(let i=0;i<10;i++){let n=k*30+j*10+i;if(n>=count+12)continue;let h=6+n%5;rect(x+2+i*4,14+12*j-h,3,h,['#ad5050','#b48b4b','#568f91','#7d6b9d'][n%4]);rect(x+2+i*4,12+12*j,3,1,'#efd59c')}}}
 }else if(grave){
 for(let i=0;i<count;i++){let x=6+i%10*18,y=10+Math.floor(i/10)*24;rect(x,y+2,10,12,'#8e9c9d');rect(x+2,y,6,3,'#bfc7bc');rect(x+2,y+6,6,1,'#53586b');rect(x-2,y+14,14,2,'#344748');rect(x+10,y+11,2,2,'#fff3b0')}
 }else{
 for(let x of [15,85,155]){rect(x,6,22,26,'#201f36');rect(x+2,8,18,22,'#7096ae');rect(x+10,8,2,22,'#523c47');rect(x+2,17,18,2,'#523c47')}
 rect(63,43,66,5,'#bd8351');for(let x of [66,122])rect(x,48,4,10,'#422f37')
 }
 people.slice(0,5).forEach((m,i)=>{const img=new Image();img.src='assets/'+(Number.isInteger(m.art)?'ally'+m.art:'hero0')+'.png';img.alt=m.name;img.style.left=(50+(i-(Math.min(5,people.length)-1)/2)*18)+'%';img.style.animationDelay=(-i*.4)+'s';box.append(img)})
}
let practice30=null
function training30(){
 const highest=p.surfaceReturn30?.floor||(!p.surface30?p.floor:0)
 const opts=[]
 for(let f=5;f<=highest;f+=5)opts.push([f+'층 · '+forms[f===5?'king':f===10?'lich':'d'+f].name,()=>beginTraining30(f,false)])
 opts.push(['도전 · 동료 없이 5층 고블린 킹',()=>beginTraining30(5,true)],['마을로',surface30])
 modal('연습과 도전','통과한 보스를 다시 상대할 수 있습니다. 연습 중에는 저장하지 않으며 종료하면 입장 전 상태로 돌아옵니다.',opts)
}
function beginTraining30(f,solo){
 if(practice30||battle||!p.atHub)return
 practice30={p,rooms,room,store}
 p=JSON.parse(JSON.stringify(p));p.floor=f;p.atHub=false;p.surface30=false
 if(solo)p.party=[]
 rooms=[{type:'normal',links:{},visited:true}];room=0
 start16([f===5?'king':f===10?'lich':'d'+f],'training')
}
function exitTraining30(msg){
 if(!practice30)return
 ;({p,rooms,room,store}=practice30);practice30=null;battle=null;animating=false;menu='main';over=false
 $('battleMenu').inert=false;town();say(msg+' · 원정 상태 복원')
}
function houseLife30(m){
 const r=run30(p),day=Math.floor(p.minutes/1440)
 modal('공동 주택',m.name+' · '+(r.furniture||'작은 식탁')+'\n'+(r.weddingDay!=null&&day>r.weddingDay&&(day-r.weddingDay)%365===0?'오늘은 결혼 기념일입니다.':'함께한 원정 '+(m.wins||0)+'승'),[
 ['가구 변경',()=>{r.furniture=r.furniture==='창가 책상'?'작은 식탁':'창가 책상';houseLife30(m)}],
 ['공동 창고에 식량 보관 · '+(r.pantry||0),()=>{if(consume('bread'))r.pantry=(r.pantry||0)+1;houseLife30(m)},!countItem(p,'bread')],
 ['식량 꺼내기',()=>{if(r.pantry&&addItem(p,'bread'))r.pantry--;houseLife30(m)},!r.pantry||!canFit(p,'bread')],
 ['돌아가기',()=>relationshipMember30(m)]])
 scenery30('home',[{name:r.name},person30(m)])
}
function wedding30(m){
 modal('마을 광장의 결혼식',run30(p).name+'과 '+m.name+'의 결혼을 축하하기 위해 원정대가 모였다.',[['공동 주택',()=>houseLife30(m)],['마을로',surface30]])
 scenery30('home',[{name:run30(p).name},person30(m),...p.party.filter(a=>a!==m).map(person30)])
}
function guideArt30(){
 const img=new Image();img.src='assets/hero0.png';img.alt='흑백 안내자';img.className='guide30'
 $('story16').querySelector('h2').after(img)
}
function accessPrefs30(){try{return JSON.parse(localStorage.getItem('access30'))||{}}catch{return {}}}
function applyAccess30(){
 const prefs=accessPrefs30()
 for(const k of ['contrast','large','quiet','touch'])document.documentElement.classList.toggle(k+'30',!!prefs[k])
}
function access30(){
 const prefs=accessPrefs30()
 modal('화면 · 조작 설정','설정은 이 기기에 저장됩니다.',Object.entries({contrast:'색각 보조 · 대비와 무늬',large:'큰 글자',quiet:'흔들림 및 대기 동작 줄이기',touch:'큰 터치 버튼'}).map(([k,label])=>[label+' · '+(prefs[k]?'켜짐':'꺼짐'),()=>{prefs[k]=!prefs[k];try{localStorage.setItem('access30',JSON.stringify(prefs))}catch{}applyAccess30();access30()}]).concat([['돌아가기',combatSettings30]]))
}
function stateFx30(){
 const tags=[battle?.burn&&'화상',battle?.slow&&'둔화',p.statuses?.exhaust&&'탈진',p.statuses?.overwork&&'과로',p.casting&&'시전',p.injury].filter(Boolean).join(' · ')
 const fighter=$('fighter')
 if(fighter?.dataset&&fighter.dataset.state30!==tags){
  fighter.dataset.state30=tags
  if(tags&&battle&&typeof audio!=='undefined')chime(battle.burn?148:battle.slow?240:320,.24,.025)
 }
}
function journey30(){
 if(!p.atHub||p.surface30||practice30||battle)return
 if(!confirm('지상으로 향하는 길에 순찰대와 한 번 전투합니다. 출발할까요?'))return
 p.returnTrip30=true;p.atHub=false
 start16(p.floor>10?patrol20(p.floor):p.floor>=10?['blade','bonebow']:['knife','archer'],'travel')
}
function arrive30(){
 p.atHub=true;delete p.returnTrip30;tick17(p,240);enterSurface30(false,true)
}
function npcLife30(x){
 const team=(x.party||[]).filter(m=>m.age>=18&&!m.hire&&m.hp>0),r=run30(x)
 for(const m of team){
  if(m.uid===r.spouseId||m.partner30||['연인','결혼'].includes(r.relationships?.[m.uid]?.stage))continue
  const n=team.find(v=>v!==m&&v.uid!==r.spouseId&&!v.partner30&&!['연인','결혼'].includes(r.relationships?.[v.uid]?.stage)&&(m.bonds?.[v.name]||0)>=8&&(v.bonds?.[m.name]||0)>=8)
  if(n){m.partner30=n.uid;n.partner30=m.uid;record26(x,m.name+' · '+n.name+' 두 동료가 교제를 시작했다.')}
 }
}
function npcConsent30(m,rel){
 return !m.partner30&&m.morale>=60&&m.trust>=85&&rel.respect>=15&&(!['신중','냉정'].includes(m.trait)||rel.familiarity>=5)
}
function trail30(){
 if(p.atHub||p.floor>5||battle||over||eventOpen||chestOpen||bagOpen||!p.world30?.guide)return
 const help=['가방에서 나뭇가지 지팡이를 장착하고 연결된 방을 선택하세요. 계단에 도착하면 방 조사 버튼으로 내려갑니다.','마력 파동은 적 전체를 공격합니다. MP가 0이 되면 탈진하므로 회복할 여유를 남기세요.','고블린 궁수는 후열에 있습니다. 마법으로 조준하거나 전열부터 정리하세요.','빈 일반 방에서 야영할 수 있습니다. 원정대 수첩에서 식량과 붕대를 확인하세요.','고블린 킹을 쓰러뜨리고 계단을 조사하면 첫 안식처가 열립니다.']
 const r=run30(p);if(r.seenGuide===p.floor)return;r.seenGuide=p.floor
 modal('안내자 · '+p.floor+'층',help[p.floor-1],[['계속',()=>{}],['이후 안내 끄기',()=>{r.guide=false}]]);guideArt30()
}
// Import missing histories without changing the player's existing placement choices.
function mergeWorld30(local,remote){
 if(!validateWorld30(local)||!validateWorld30(remote))throw Error('세계 기록 형식 오류')
 const w=JSON.parse(JSON.stringify(local))
 const known=new Set(w.records.map(a=>a.id))
 for(const a of remote.records)if(!known.has(a.id)){w.records.push(a);known.add(a.id)}
 for(const h of remote.houses)if(known.has(h.runId)&&w.houses.length<5&&!w.houses.some(a=>a.runId===h.runId))w.houses.push(h)
 for(const m of remote.memorials)if(known.has(m.runId)&&w.memorials.length<20&&!w.memorials.some(a=>a.key===m.key))w.memorials.push(m)
 return w
}

// 진형과 신뢰는 저장된 동료 객체에 유지한다.
function lane30(m){
 return m.lane30||(fronts.includes(m.job)?'전열':m.job==='힐러'?'중열':'후열')
}
function fit30(x,m){
 return m.hp>0&&!m.broken&&!m.faint30&&!x.sleepers?.includes(m.name)
}
function lanePower30(m){
 return lane30(m)==='후열'?(fronts.includes(m.job)?.85:1.12):1
}
function ties30(a,b){
 const score=Math.min(a.bonds?.[b.name]||0,b.bonds?.[a.name]||0)
 return {score,label:a.partner30&&a.partner30===b.uid?'연인':score>=6?'절친':score>=2?'친구':score<=-5?'갈등':score<0?'라이벌':'동료'}
}
function coverFriend30(b,a,n){
 if(n<=0||a.hp>n+a.maxHp*.35||b.guardRound30===b.round)return n
 const m=b.p.party.find(v=>v!==a&&fit30(b.p,v)&&v.hp>v.maxHp*.4&&lane30(v)!=='후열'&&ties30(v,a).score>=4)
 if(!m)return n
 const save=Math.min(Math.floor(n*.4),Math.floor(m.hp-1))
 if(save<1)return n
 b.guardRound30=b.round;m.hp=roundHP(m.hp-save)
 bond(a,m,1);recall(a,m.name+'이 공격을 대신 막아 줬다')
 const msg=m.name+' → '+a.name+' 엄호 · 피해 '+save+' 분담'
 b.log(msg);record26(b.p,msg,m)
 return n-save
}
function bondWin30(b){
 const x=b.p,team=x.party.filter(m=>fit30(x,m))
 for(let i=0;i<team.length;i++)for(const v of team.slice(i+1)){
  const m=team[i],old=ties30(m,v)
  if(old.score<0&&m.trait!==v.trait)continue
  const key=[m.uid,v.uid].sort().join('-'),pairs=x.pairWins30??={}
  pairs[key]=(pairs[key]||0)+1
  if(pairs[key]%5)continue
  bond(m,v,1)
  const next=ties30(m,v)
  if(next.label!==old.label)record26(x,m.name+' · '+v.name+' — '+next.label+' 사이가 됐다')
 }
}
function relationsPanel30(done){
 const options=[]
 for(const [i,m] of p.party.entries())for(const v of p.party.slice(i+1)){
  const {score,label}=ties30(m,v)
  options.push([m.name+' × '+v.name+' · '+label+' '+score,()=>{
   const back=()=>relationsPanel30(done),key=[m.uid,v.uid].sort().join('-')
   const history=[...new Set([...m.memo.filter(t=>t.includes(v.name)),...v.memo.filter(t=>t.includes(m.name))])].slice(0,3)
   const used=(p.pairTalk30||{})[key]===p.floor
   modal(m.name+' · '+v.name,[label+' · 유대 '+score+'/10 · 함께한 승리 '+(p.pairWins30?.[key]||0),...history,'유대 4 이상이면 전열·중열 동료가 위기에 처한 친구를 엄호합니다. 6부터 연계 공격 가능.'].join('\n'),[
    [(score<0?'갈등 중재':'합동 훈련')+' · 20분'+(used?' · 이번 층 완료':''),()=>{
     ;(p.pairTalk30??={})[key]=p.floor
     tick17(p,20);bond(m,v,score<0?2:1)
     const note=m.name+'와 '+v.name+(score<0?' · 서로의 이야기를 듣고 오해를 풀었다.':' · 다음 전투의 신호를 맞췄다.')
     for(const a of [m,v])mood(a,0,2,note)
     record26(p,note);report16(note,back)
    },used||!!battle||m.faint30||v.faint30],['뒤로',back]])
  }])
 }
 modal('동료 사이','둘을 선택하면 지난 사건과 관계를 볼 수 있습니다.',[...options,['뒤로',done]])
}
function partyDesk30(done){
 const back=()=>partyDesk30(done)
 modal('파티 지휘',p.party.map(m=>lane30(m)+' · '+m.name+' · '+(m.plan26||'자율')+(m.faint30?' · 기절':m.broken?' · 무기 파손':'')).join('\n')||'합류한 동료가 없습니다.',[
 ['개인 이야기 · 마음 돌보기',()=>storiesPanel30(back)],
 ['동료에게 요청',()=>requests30(back),!p.party.length],
 ['진형 · 개인 전술',()=>formation30(back),!p.party.length],
 ['전체 전술',()=>tactic26(back),!p.party.length],
 ['동료 사이',()=>relationsPanel30(back),p.party.length<2],['닫기',done]])
}
function formation30(done){
 const back=()=>formation30(done)
 modal('진형 · 개인 전술','전열 · 근접 차단, 받는 피해 −15%\n중열 · 치유량 +20%, 친구 엄호\n후열 · 원거리 피해 +12%, 근접 피해 −15%\n전투 중에는 한 라운드에 한 번 재배치할 수 있어요.',[
 ...p.party.map(m=>[lane30(m)+' · '+m.name+' / '+m.job+' · '+(m.plan26||'자율'),()=>{
  function change(key,value){
   if(!p.party.includes(m))return back()
   if(key==='plan26'&&value!=='자율'&&(m.trust<35||m.morale<25||m.trust<65&&(value==='호위'&&m.trait==='이기적'||value==='집중'&&m.trait==='겁쟁이'||value==='생존'&&m.trait==='호전적')))return report16(m.name+' · 지금은 기존 전술을 유지할게.',back)
   if(battle){
    if(battle.command30===battle.round)return back()
    battle.command30=battle.round
   }
   m[key]=value;record26(p,m.name+' · '+value);back()
  }
  modal(m.name+' · '+m.job,'현재 '+lane30(m)+' / '+(m.plan26||'자율'),[
   ...['전열','중열','후열'].map(v=>[v,()=>change('lane30',v),lane30(m)===v]),
   ...Object.entries(orders26).map(([v,t])=>[v+' · '+t,()=>change('plan26',v),(m.plan26||'자율')===v]),
   ['뒤로',back]])
 },!!battle&&battle.command30===battle.round]),['뒤로',done]])
}
function requestResult30(x,m,k,b){
 if(!x.party.includes(m)||m.faint30||!m.hp||x.sleepers?.includes(m.name))return '지금은 응답할 수 없어.'
 if(x.faint30||b&&(b.p!==x||b.finished||b.pack&&!b.waiting||x.casting||x.statuses.exhaust||x.statuses.overwork))return '지금은 요청할 수 없습니다.'
 const heldKey=({bread:'rations30',hp:'hpStock30',mp:'mpStock30'})[k]
 const refusal=m.held30?.[heldKey]>0?'':refusal30(m)
 if(refusal)return refusal
 let msg,returned=false
 if(k==='heal'){
  if(m.job!=='힐러'||m.mp<5||m.broken||x.hp>=x.maxHp||x.statuses.exhaust)return '지금은 치료할 수 없어.'
  const n=Math.min(x.maxHp-x.hp,Math.ceil((10+m.atk)*(b?penalty30(b,m,false):1)*(lane30(m)==='중열'?1.2:1)))
  m.mp-=5;x.hp=roundHP(x.hp+n);msg='치료 · HP +'+n+' / 동료 MP −5'
 }else if(k==='gold'){
  if(b||m.wallet<15||m.gaveGold30===x.floor)return '여윳돈이 없어.'
  m.wallet-=5;x.gold+=5;m.gaveGold30=x.floor;msg='골드 지원 +5G'
 }else{
  const spec={bread:['rations30','satiety',100,40,'식량'],hp:['hpStock30','hp',x.maxHp,30,'회복 포션'],mp:['mpStock30','mp',x.maxMp,15,'마나 포션']}[k]
  if(!spec)return '요청을 확인하세요.'
  const [stock,stat,max,amount,label]=spec
  if(!(m[stock]>0))return '남은 물품이 없어.'
  if(!m.held30?.[stock]&&(k==='bread'&&m.satiety<=35||k==='hp'&&m.hp<m.maxHp*.4||k==='mp'&&m.mp<m.maxMp*.3))return '지금은 나도 필요해.'
  if(b){
   const n=Math.min(amount,max-x[stat]);if(n<=0)return '이미 가득 찼습니다.'
   x[stat]=roundHP(x[stat]+n);msg=label+' 사용 · +'+n
  }else{
   if(!addItem(x,k))return '가방을 비워 주세요.'
   msg=label+' · 가방 +1'
  }
  returned=spendStock30(m,stock)
 }
 if(!returned)favorEvent30(m,'given',msg)
 recall(m,'파티장에게 '+msg);record26(x,m.name+' · '+msg)
 return {msg:m.name+' · '+msg}
}
function requests30(done){
 const back=()=>requests30(done)
 modal('동료에게 요청',battle?'수락 시 즉시 사용 · 행동 1회\n거절 시 행동을 소모하지 않습니다.':'물품은 가방에 들어갑니다. 치료는 즉시 적용됩니다.',[
 ...p.party.map(m=>[m.name+' · '+m.job+' · 신뢰 '+m.trust,()=>{
  const ask=k=>{
   const b=battle
   const result=requestResult30(p,m,k,b)
   if(typeof result==='string')return report16(m.name+' · '+result,back)
   if(b){b.aid30=result.msg;b.takeAction('aid30');menu='main';resolveTurn()}
   else report16(result.msg,back)
  }
  const options=[]
  for(const [id,label,key] of [['bread','식량','rations30'],['hp','회복 포션','hpStock30'],['mp','마나 포션','mpStock30']]){
   options.push([label+(m.held30?.[key]?' 돌려받기 · 맡긴 수량 '+m.held30[key]:' 요청 · 보유 '+(m[key]||0)),()=>ask(id),!m[key]])
   if(!battle)options.push([label+' 맡기기 · 내 가방 '+countItem(p,id),()=>{if(consume(id)){m[key]=(m[key]||0)+1;const bag=m.held30??={};bag[key]=(bag[key]||0)+1;recall(m,'보급품을 맡겼다')}back()},!countItem(p,id)])
  }
  if(m.job==='힐러')options.push(['치료 요청 · 동료 MP 5',()=>ask('heal')])
  if(!battle){
   if(m.satiety<100)options.push(['식사 챙기기 · 식량 1',()=>{if(feed(m))report16(m.name+' · 식사 고마워.',back);else back()},!countItem(p,'bread')])
   if(m.hp<m.maxHp)options.push(['상처 돌보기 · 회복 포션 1',()=>{if(treatFriend30(m))report16(m.name+' · 덕분에 살겠어.',back);else back()},!countItem(p,'hp')])
  }
  if(!battle)options.push(['골드 지원 요청 · 5G / 층당 1회',()=>ask('gold')])
  modal(m.name+' · '+m.trait,'HP '+m.hp+'/'+m.maxHp+' · MP '+m.mp+'/'+m.maxMp+' · 포만도 '+m.satiety+' · '+m.wallet+'G\n사기 '+m.morale+'\n'+favorSummary30(m),[...options,['뒤로',back]])
 },m.faint30||!m.hp||p.sleepers?.includes(m.name)]),['뒤로',done]])
}
// 기존 저장은 첫 상호작용부터 집계한다. 최근 대사 목록이 밀려도 수치는 유지한다.
function favors30(m){
 return m.favors30??={given:0,received:0,declined:0,short:0,balance:0,hurt:0,last:'',reason:''}
}
function favorEvent30(m,kind,label){
 const f=favors30(m)
 f[kind]++
 if(kind==='given'){
  f.balance=Math.min(6,f.balance+1)
  f.last='내가 도와줌 · '+label
 }else if(kind==='received'){
  f.balance=Math.max(-2,f.balance-1)
  f.hurt=Math.max(0,f.hurt-1)
  f.last='도움을 받음 · '+label
 }else if(kind==='declined'){
  f.hurt=Math.min(3,f.hurt+1);f.reason=label
  f.last='거절당함 · '+label
 }else f.last='여력이 없었음 · '+label
 recall(m,f.last)
}
function refusal30(m){
 const f=favors30(m)
 if(m.trust<30)return '아직 널 믿기 어려워. 먼저 약속을 지켜 줘.'
 if(m.morale<20)return '지금은 나도 버티기 힘들어.'
 if(f.hurt>=2||f.hurt&&f.balance>=2)return '내가 '+f.reason+' 부탁을 했을 때 거절했잖아. 이번엔 네가 먼저 도와줘.'
 const floor=({이기적:50,탐욕:45,헌신:30,충성:30})[m.trait]||35
 const load=Math.max(0,f.balance)
 if(load>=4)return '계속 내 몫을 나눠 줬어. 다음엔 네가 좀 챙겨 줘.'
 if(m.trust<floor+10*f.balance+15*f.hurt){
  if(f.hurt)return '지난번 '+f.reason+' 부탁을 거절한 게 아직 마음에 걸려.'
  if(load)return '요즘은 나만 계속 나눠 주는 것 같아.'
  return '아직 내 몫을 나눌 만큼 믿음이 쌓이지 않았어.'
 }
 return ''
}
function favorSummary30(m){
 const f=favors30(m)
 return '내가 받은 도움 '+f.given+'회 · 준 도움 '+f.received+'회 · 거절 '+f.declined+'회'+
 (f.last?'\n'+m.name+'의 기억 · '+f.last:'')+
 (f.hurt||f.balance>=2?'\n식사나 치료를 돕거나 다음 부탁을 들어주면 관계가 회복됩니다.':'')
}
function respondFavor30(a,respond){
 const label=battle?'마력 지원':'식량'
 const available=()=>battle?p.mp>5&&!p.statuses.exhaust&& !p.faint30:countItem(p,'bread')>0&&!p.faint30
 const unable=()=>{favorEvent30(a,'short',label);respond(0,0,'지금은 여유가 없구나. 다음에 부탁할게.')}
 speech26(a,null,a.name+'의 부탁',battle?'“엄호해 줘. 빈틈을 노려 볼게.”':'“남은 식량을 조금 나눠 줄 수 있어?”',[
 [battle?'마력을 나눈다 · MP 5':'식량을 나눈다',()=>{
  if(!available())return unable()
  if(battle){p.mp-=5;credit(battle,p,'강화',5);a.boost=5}
  else{if(!consume('bread'))return unable();a.satiety=Math.min(100,a.satiety+40)}
  favorEvent30(a,'received',label);respond(battle?3:4,battle?5:6,battle?'다음 공격은 맡겨 줘.':'잊지 않을게.')
 },!available()],
 [available()?'거절한다':'사정을 설명한다',()=>{
  if(!available())return unable()
  favorEvent30(a,'declined',label)
  const disappointed=favors30(a).balance>0
  respond(disappointed?-5:-3,-3,disappointed?'네 부탁은 들어줬는데… 알겠어.':'알겠어. 혼자 해볼게.')
 }],
 ['다른 방법을 함께 찾는다',()=>respond(0,0,'같이 방법을 찾아보자.')]])
}

function treatFriend30(a){
 if(!p.party.includes(a)||a.hp>=a.maxHp||!consume('hp'))return false
 a.hp=Math.min(a.maxHp,a.hp+30);mood(a,2,2);favorEvent30(a,'received','포션 치료');return true
}

function spendStock30(m,key){
 m[key]--
 if(!(m.held30?.[key]>0))return false
 m.held30[key]--;return true
}

// 직업 | 제목 | 단서 | 고백 | 선택 A | 답변 A | 선택 B | 답변 B | 이후 대화 A | 이후 대화 B
const tales30=`탱커|문 안쪽의 손자국|문을 닫기 전에 꼭 두 번 두드려 줘.|옛날에 후퇴문을 닫은 건 나야. 세 번째 두드리는 소리를 듣고서야 한 명이 남은 걸 알았어.|새 신호를 정하자|두 번 두드리고 전원 이름을 부르는 거야. 나부터 해 볼게.|그 사람 이야기를 듣는다|이름은 이든이야. 늘 방패 안쪽에 농담을 써 줬어.|오늘도 마지막 이름까지 다 들었어.|이 농담은 이든이 쓴 거야. 읽어 볼래?
탱커|빌린 문장|이 방패의 사자는 왼발이 없어. 내가 갈아냈거든.|난 기사가 아니야. 죽은 주인의 방패를 들고 나오니 사람들이 경례를 하더라.|방패에 새 문장을 그리자|우리 첫 야영지의 모닥불을 그리고 싶어.|문장을 지우자|쇠판 하나면 충분해. 그 뒤에 누가 서는지가 중요하니까.|불꽃 하나 더 그렸어. 새 동료 몫이야.|아무 문장도 없으니 흠집이 더 잘 보이네.
탱커|세 번째 종|저 울림이 들려? 내가 살던 마을 종하고 똑같아.|수문을 열어 아랫마을을 침수시켰어. 물을 돌리지 않으면 광산 사람들이 죽을 상황이었지.|두 마을에 편지를 쓰자|받는 사람이 화를 내더라도 끝까지 읽을게.|그날의 지도를 복원하자|물길부터 그릴게. 다음 사람은 다른 길을 찾을지도 몰라.|편지 첫 줄을 드디어 썼어. 내 이름으로.|여기 지류가 하나 더 있었네. 그때 봤다면 어땠을까.
탱커|작은 장화|가방 속 장화는 팔지 마. 한 짝뿐이라도.|딸이 처음 만든 장화야. 난 딸이 구두장이가 되는 걸 반대하고 집을 나왔어.|사과할 말을 연습하자|잘 만들었다. 그 말을 왜 한 번도 못 했을까.|다른 한 짝을 주문하자|주문서에 내 발 크기를 쓰면 금방 알아보겠지.|오늘은 변명 없이 말할 수 있을 것 같아.|돌아가는 길엔 새 장화를 신고 싶어.
딜러|무딘 칼끝|날은 갈아도 끝은 그대로 둬.|결투에서 이기려고 동생 칼에 금을 냈어. 그 뒤로 동생은 검을 잡지 않아.|사실을 고백하자|용서를 기대하지 않고 말할게.|함께 검을 고치자|먼저 망치질부터 다시 배우겠어.|편지를 접을 때 손이 덜 떨렸어.|오늘은 망치 소리가 꽤 고르지?
딜러|붉은 모래|신발에 모래가 들어가면 자꾸 관중 소리가 들려.|투기장의 연승 기록은 짜인 거였어. 내 마지막 상대만 그걸 몰랐지.|경기 기록을 바로잡자|우승패 뒷면에 진짜 순서를 새길게.|마지막 상대에게 사과하자|그 사람 이름부터 제대로 알아야겠어.|이제 승수를 세는 버릇이 없어졌어.|다시 만난다면 먼저 검을 내려놓을 거야.
딜러|절반의 악보|싸울 때 내가 박자를 세면 너무 시끄럽니?|나는 무용단 출신이야. 다친 무용수 대신 전장에 나간 뒤로 춤을 춘 적이 없어.|발동작을 가르쳐 줘|왼발부터. 그래, 벌써 합이 맞잖아.|다음 공연을 구상하자|제목은 계단이 좋겠어. 자꾸 아래로 가는 춤이야.|발을 맞추니 등 뒤를 볼 필요가 없네.|마지막 장면은 다 같이 지상으로 뛰어오르는 거야.
딜러|빈 칼집|칼집이 두 개인 이유는 나중에 말해 줄게.|한 자루는 스승의 유품이었어. 동료 약값을 치르느라 팔았지.|스승의 말을 기억하자|칼보다 사람을 먼저 세라셨지. 이제 좀 이해돼.|다시 살 계획을 세우자|어떤 상인에게 넘겼는지 수첩에 적어 뒀어.|오늘도 돌아갈 사람부터 세었어.|값을 치를 때까지 칼집은 비워 둘래.
궁수|깃 없는 화살|저기 흰 깃을 보면 알려 줘. 쏘지는 말고.|실종된 언니가 나한테만 가르쳐 준 표식이야. 흰 깃은 따라오지 말라는 뜻이야.|언니의 뜻을 존중하자|그럼 여기서 기다린다는 표식을 남길게.|안전한 귀환로를 표시하자|화살촉이 지상을 향하면 알아볼 거야.|흰 깃 옆에 내 깃도 묶었어.|길을 잃은 다른 사람도 저 화살을 보겠지.
궁수|유리 눈|멀리 있는 횃불이 두 개로 보여. 넌 몇 개야?|왼쪽 눈이 거의 안 보여. 길드 검사를 통과하려고 시력표를 외웠어.|거리 신호를 정하자|가까우면 한 번, 멀면 두 번. 부탁할게.|길드에 사실을 알리자|검사를 다시 받겠어. 이번엔 네가 같이 와 줄래?|네 신호가 내 왼쪽 눈이야.|검사표에 정찰 대신 경계 근무를 적었어.
궁수|검은 우편낭|길드 봉인에 새가 거꾸로 찍힌 거 봤어?|난 우편배달부였어. 마지막으로 받은 구조 편지를 아직 열지 못했어.|같이 편지를 읽자|구조 요청이 아니었어. 돌아왔다는 소식이야.|보낸 사람을 찾아가자|봉투에 적힌 여관이 아직 남아 있으면 좋겠다.|이젠 낭 안에 답장만 남았어.|마을 종탑 옆 여관이래. 길을 기억해 뒀어.
궁수|바람 없는 숲|나뭇잎 소리가 없는 곳은 아직도 어색해.|고향의 마지막 나무를 베어 이 활을 만들었어. 씨앗은 세 알 남았고.|숲으로 돌아가 심자|한 알씩 서로 다른 언덕에 심을게.|마을 사람들과 나누자|아이들한테 나무 이름부터 알려 줘야지.|오늘도 씨앗 주머니가 무사해.|언젠가 그늘을 빌리러 가자.
암살자|지워진 이름|내 이름을 부르면 가끔 대답이 늦지?|지금 쓰는 이름은 나 대신 죽은 친구의 것이야. 내 이름은 오래전에 버렸어.|어떻게 불리고 싶어?|지금은 이 이름이 좋아. 내가 골랐으니까.|친구 이야기를 들려줘|빵 끝부분을 좋아하던 사람이었어. 별것 다 기억나네.|네가 부르면 이제 바로 돌아볼 수 있어.|빵 끝은 남겨 줘. 오늘은 내가 먹을래.
암살자|잠긴 출구|자물쇠 안쪽을 보면 만든 사람이 보여.|이 층의 탈출문을 잠그도록 고용됐었어. 의뢰인은 길드 간부였지.|증거를 보관하자|열쇠에 새겨진 번호를 베껴 둘게.|탈출법을 남기자|세 번째 핀만 누르면 돼. 벽에 표시할게.|번호가 같은 열쇠를 하나 더 봤어.|누군가 표시를 따라 문을 열었어.
암살자|달빛 아래 장갑|오른손 장갑은 벗지 않아. 손이 시려서가 아니야.|손등에 옛 조직의 서약이 있어. 떠날 때마다 새 동료를 감시하라고 했어.|감시 기록을 보여 줘|마지막 장은 비어 있어. 그날부터 쓰지 않았거든.|조직과 작별할 말을 쓰자|마지막 보고는 내 사직서가 되겠네.|빈 장에 우리 식사 당번을 적었어.|처음으로 편지에 본명을 썼어.
암살자|종이학 백 마리|종이를 조금만 떼어 줄래? 한 마리만 더 접으면 돼.|떠나보낸 동료마다 학을 접었어. 마지막 한 마리는 내 몫으로 남겨 뒀지.|오늘은 배를 접자|그럼 네 것까지 두 척이야. 같이 띄우자.|살아 있는 사람 몫도 접자|네 학은 날개를 좀 크게 접어 줄게.|저 물길이 지상까지 이어지면 좋겠다.|이번 학은 새 동료에게 직접 건넬 거야.
힐러|꺼진 등불|내 기도 끝에 왜 아무 말도 안 하는지 궁금해?|몇 년째 신의 목소리가 들리지 않아. 그래도 상처는 여전히 아물어.|네 손을 믿어|손이 따뜻하다는 말을 처음 믿고 싶어졌어.|침묵도 같이 들어 보자|이렇게 가만히 있으니 네 숨소리가 들리네.|오늘은 주문보다 손을 먼저 내밀었어.|기도 끝에 잠깐 네 숨을 기다렸어.
힐러|두 개의 처방전|같은 약초인데 향이 다르네. 기록해 둬야지.|스승의 처방을 몰래 고쳐 환자를 살렸어. 그런데 공은 전부 스승에게 돌아갔지.|네 이름으로 기록하자|잉크가 번져도 지우지 않을 거야.|다른 치료사에게 가르치자|첫 수업은 약초 냄새 구별하기야.|내 서명이 들어간 처방전이야.|오늘은 네가 향을 맞혀 볼래?
힐러|하얀 리본|붕대에 리본을 묶는 건 오래된 버릇이야.|어릴 때 나를 살린 치료사가 그랬어. 난 얼굴도 모르면서 그 사람을 찾고 있어.|길드에 리본을 보여 주자|매듭 모양을 알아보는 사람이 있을 거야.|네가 먼저 그 전통을 잇자|다음 환자에게 묶는 법도 알려 줄게.|이 매듭을 쓰는 병원이 세 곳이래.|리본을 묶는 손이 하나 더 늘었어.
힐러|마지막 침상|잠들기 전에 늘 빈자리를 확인해.|병상 하나를 남겨 두라는 명령 때문에 문밖의 사람을 돌려보냈어. 그 자리는 밤새 비어 있었어.|새로운 원칙을 정하자|다음엔 가장 위급한 사람부터 받을 거야.|그 사람에게 편지를 쓰자|주소는 몰라. 그래도 첫 문장은 정했어.|오늘은 모두가 누울 자리를 마련했어.|첫 문장은 그날 많이 추우셨죠, 였어.
마법사|거꾸로 흐르는 잉크|이 잉크는 던전 안에서만 위로 올라가.|내가 쓴 연구 일지에 내일 날짜로 경고가 적혀 있어. 필체는 내 거야.|답장을 써 보자|오늘은 무사하다고 적을게. 그쪽도 읽을까?|빈 페이지를 봉인하자|내일을 내가 직접 확인하고 싶었어.|답장 아래에 작은 동그라미가 생겼어.|봉인이 아직 멀쩡해. 오늘은 우리가 먼저야.
마법사|일곱 번째 제자|마법학교 사진에 빈 의자가 보이지?|내 논문에서 공동 연구자의 이름을 지웠어. 그 사람은 학교에서 쫓겨났지.|정정문을 쓰자|이번엔 그 이름을 맨 앞에 적을게.|직접 사과하자|무슨 말을 듣든 중간에 끊지 않을게.|정정문에 내 잘못도 남겼어.|만나기 전에 변명부터 지우고 있어.
마법사|별을 가둔 병|이 병은 흔들지 마. 안에서 밤이 깨져.|던전 천장에 뜬 별 하나를 가져왔어. 그 뒤로 같은 자리에서 길을 잃는 사람이 늘었지.|별을 돌려보내자|마개를 여니 천장으로 날아갔어. 보여?|길잡이로 쓴 뒤 놓아주자|마지막 길 잃은 사람을 찾으면 약속을 지킬게.|어제는 그 별 아래서 길을 찾았어.|이제 병이 빛날 때마다 주변을 살펴봐.
마법사|첫 주문의 값|내 주문에 자꾸 낯선 목소리가 섞여.|마법을 배울 때 기억 하나를 내줬어. 어머니의 목소리였다는 걸 이제야 알았어.|남은 기억을 적어 두자|새벽에 물 끓이는 소리부터 기억나.|새로운 기억을 만들자|그럼 오늘 네가 한 말을 주문에 넣어도 될까?|적다 보니 부엌 창문의 색도 떠올랐어.|방금 주문에서 네 웃음소리가 들렸어.`.split('\n').map(row=>row.split('|'))

function personal30(x,m){
 if(m.personal30)return m.personal30
 const pool=tales30.filter(t=>t[0]===m.job)
 if(!pool.length)return null
 const seen=new Set([...(x.party||[]),...(x.left||[])].map(v=>v.personal30?.title))
 const fresh=pool.filter(t=>!seen.has(t[1])),choices=fresh.length?fresh:pool
 const seed=[...m.name+m.trait].reduce((n,c)=>(31*n+c.codePointAt(0))>>>0,m.uid||1)
 return m.personal30={title:choices[seed%choices.length][1],stage:0,at:0}
}
function readyTale30(m,s){
 return s.stage===0||s.stage===1&&m.trust>=60&&(s.wins||0)>=s.at+2||s.stage===2&&(s.wins||0)>=s.at+1
}
function sceneTale30(m,done){
 const s=personal30(p,m),t=tales30.find(a=>a[1]===s?.title)
 if(!t||!p.party.includes(m)||m.faint30||battle)return done()
 const say=(text,options)=>speech26(m,null,t[1],text,options)
 if(!readyTale30(m,s)){
  const need=s.stage===1?2:1
  return say(s.stage===1?t[2]:t[s.choice?7:5],[['돌아가기 · '+(s.stage===1&&m.trust<60?'신뢰 60 필요 ':'')+'함께 '+Math.max(0,s.at+need-(s.wins||0))+'승 더',done]])
 }
 if(!s.stage){
  s.stage=1;s.at=s.wins||0;record26(p,m.name+' · '+t[1]+' 첫 대화',m);storeRun()
  return say(t[2],[['천천히 이야기해 줘',done]])
 }
 if(s.stage===1){
  const decide=choice=>{
   if(s.stage!==1)return done()
   s.choice=choice;s.stage=2;s.at=s.wins||0
   mood(m,choice?1:3,choice?5:2)
   record26(p,m.name+' · '+t[1]+' — '+t[choice?6:4],m)
   say(t[choice?7:5],[['계속',done]])
  }
  return say(t[3],[[t[4],()=>decide(0)],[t[6],()=>decide(1)],['나중에 답한다',done]])
 }
 if(s.stage===2){
  s.stage=3;record26(p,m.name+' · '+t[1]+' 마무리',m)
  soothe30(p,m,'마음을 털어놓음');storeRun()
 }
 say(t[s.choice?9:8],[['대화 다시 읽기',()=>modal(t[1],[t[2],t[3],'나 · '+t[s.choice?6:4],t[s.choice?7:5],t[s.choice?9:8]].join('\n\n'),[['뒤로',done]])],['돌아가기',done]])
}
function whisper30(x,kind,text,points){
 const c=company26(x),list=c.rumors??=[],time=x.minutes||0
 if(list.some(a=>a.kind===kind&&time-a.time<1440))return
 list.unshift({kind,text,points,time,where:x.floor});list.length=Math.min(list.length,16)
 record26(x,'목격담 · '+text)
}
function range30(x,a){
 const age=(x.minutes||0)-a.time
 return age>=7200?3:age>=1440?2:age>=180?1:0
}
function reputation30(x){
 const sum=(company26(x).rumors||[]).reduce((v,a)=>v+([0,.5,1,0][range30(x,a)]*a.points),0)
 return clamp(Math.trunc(sum),-8,8)
}
function rumorsPanel30(done){
 const list=(company26(p).rumors||[]).filter(a=>range30(p,a)<3)
 const rows=list.map(a=>a.where+'층 · '+['목격자','여관','모험가 길드'][range30(p,a)]+'\n'+a.text)
 const source=p.party.find(m=>echo30(m,1)&&!m.faint30)
 if(source&&list.some(a=>range30(p,a)>0))rows.unshift(source.name+' · '+echo30(source,1))
 modal('길드에 도는 소문','영입 확률 보정 '+reputation30(p)+'%p · 여관 3시간 / 길드 하루 / 5일 뒤 소멸\n\n'+(rows.join('\n\n')||'아직 전해진 소식이 없습니다.'),[['돌아가기',done]])
}
function foeMemory30(b){
 return (b.units||[b.enemy]).filter(Boolean).map(u=>u.race||u.name||u.kind).filter(Boolean)
}
function fright30(x,m,b,cause){
 const enemy=foeMemory30(b)[0]
 if(!enemy||!m.hp||m.faint30||x.sleepers?.includes(m.name))return
 const old=m.fear30
 if(old?.enemy===enemy&&old.level===3)return
 const level=old?.enemy===enemy?old.level+1:1
 m.fear30={enemy,level,cause}
 record26(x,m.name+' · '+cause+' 이후 '+enemy+' 공포 '+level+'/3',m)
}
function penalty30(b,m,announce=true){
 const fear=m.fear30
 if(!fear||!foeMemory30(b).includes(fear.enemy))return 1
 if(announce&&b.round===1)b.log(m.name+' · '+fear.enemy+' 공포 · 공격·치유 −'+fear.level*5+'%')
 return 1-.05*fear.level
}
function soothe30(x,m,cause){
 const f=m.fear30
 if(!f)return
 if(!--f.level)delete m.fear30
 record26(x,m.name+' · '+cause+' · '+f.enemy+' 공포 '+(f.level?f.level+'/3':'해소'),m)
}
function aftermath30(b){
 const x=b.p
 for(const m of x.party){
  if(!fit30(x,m))continue
  if(!b.travel&&!b.night){
   const s=personal30(x,m)
   if(s)s.wins=(s.wins||0)+1
  }
  const injured=b.startHP30?.[m.uid]>m.hp&&m.hp<=.25*m.maxHp
  if(injured&&!b.loss)fright30(x,m,b,'위중한 부상')
  else if(!b.loss&&m.fear30&&foeMemory30(b).includes(m.fear30.enemy))soothe30(x,m,'같은 적에게 승리')
 }
}
function fearsPanel30(m,done){
 const f=m.fear30
 if(!f)return done()
 const msg=echo30(m,0)||['또 마주치면 잠깐 멈칫할 것 같아.','눈을 감아도 그때 소리가 들려. 다음엔 곁에 있어 줄래?','네 신호에 맞춰 움직이고 싶어. 지금은 혼자 앞장서기 어려워.'][f.level-1]
 speech26(m,null,f.enemy+' · 공포 '+f.level+'/3',msg+'\n\n계기 · '+f.cause+'\n같은 적이 있는 전투에서 공격·치유 −'+f.level*5+'%\n안정적인 승리, 여관 숙박, 위로로 완화됩니다.',[
 ['곁에서 이야기 듣기 · 20분',()=>{m.supportFloor30=p.floor;tick17(p,20);soothe30(p,m,'동료의 위로');done()},m.supportFloor30===p.floor||!!battle],['돌아가기',done]])
}
function storiesPanel30(done){
 const back=()=>storiesPanel30(done),opts=[]
 for(const m of p.party){
  const s=personal30(p,m)
  if(s){
   const hint=readyTale30(m,s)?['처음 듣기','비밀','후일담','다시 읽기'][s.stage]:[s.stage===1&&m.trust<60?'신뢰 60':'',Math.max(0,s.at+(s.stage===1?2:1)-(s.wins||0))+'승 더'].filter(Boolean).join(' · ')
   opts.push([m.name+' · '+s.title+' / '+hint,()=>sceneTale30(m,back),!!battle||m.faint30])
  }
  if(m.fear30)opts.push([m.name+' · '+m.fear30.enemy+' 공포 '+m.fear30.level+'/3',()=>fearsPanel30(m,back),m.faint30||!!battle])
 }
 modal('동료의 이야기','첫 대화 뒤 신뢰 60과 2승이 필요해요. 선택 후 한 번 더 승리하면 후일담을 들을 수 있어요.',[...opts,['소문과 평판',()=>rumorsPanel30(back)],['돌아가기',done]])
}

// 비밀을 털어놓은 뒤에만 해당 과거와 현재 사건을 연결한다.
const echoes30={
'문 안쪽의 손자국':['아까도 문 너머에서 세 번 두드리는 소리가 났어. 나만 들은 거야?','사람들이 몇 명이나 돌아왔냐고 묻더라. 난 그 질문이 제일 중요해.'],
'빌린 문장':['이 방패 뒤에 숨고 싶은 건 오히려 나였어.','이상하지. 이젠 그 사자 문장보다 우리 파티 이름을 먼저 알아봐.'],
'세 번째 종':['한쪽을 구하면 다른 쪽을 잃을까 봐 손이 안 움직였어.','여관에서 들은 얘기에는 물에 잠긴 집처럼 빠진 부분이 있더라.'],
'작은 장화':['잠깐만. 장화 끈을 다시 매는 동안 옆에 있어 줘.','딸에게도 우리 소식이 닿을까? 내 입으로 먼저 말하고 싶은데.'],
'무딘 칼끝':['칼을 맞댈 때 금이 가는 소리가 자꾸 생각나.','동생도 누군가에게 내 이야기를 듣겠지.'],
'붉은 모래':['또 관중들이 소리를 지르는 것 같았어.','사람들이 결말만 보고 그 앞의 일은 지어내는구나. 투기장에서도 그랬어.'],
'절반의 악보':['박자를 놓쳤어. 첫걸음부터 다시 세어 줄래?','소문에 장단을 붙이면 노래 한 곡이 나오겠어.'],
'빈 칼집':['자꾸 없는 칼에 손이 가. 스승이라면 어떻게 했을까?','스승은 떠도는 이야기보다 내 옆 사람의 말을 들으라고 하셨어.'],
'깃 없는 화살':['언니도 여기서 이렇게 겁이 났을까?','소문이 흰 깃보다 빠르구나. 언니가 들을지도 몰라.'],
'유리 눈':['안 보이는 쪽에서 또 다가오는 것 같아.','길드에선 내가 백 발을 다 맞혔다던데, 정작 네 신호 얘기는 빠졌더라.'],
'검은 우편낭':['그날처럼 가방 끈을 놓을 수가 없어.','말로 세 번 건너가면 편지보다 틀린 게 많아져.'],
'바람 없는 숲':['잠깐 나뭇잎 소리를 흉내 내 줘. 고향에 있는 것처럼.','소문에도 씨앗이 있겠지. 처음 말한 사람이 누굴까?'],
'지워진 이름':['친구 이름으로 불러 줘. 이럴 때는 그게 힘이 돼.','그 이름을 사람들이 기억해 주는 건 좋지만 조금 무섭기도 해.'],
'잠긴 출구':['문이 열려 있는지 한 번 더 봐야 마음이 놓일 것 같아.','길드 간부들이 들었을까? 요즘은 누가 듣는지도 살피게 돼.'],
'달빛 아래 장갑':['장갑을 낀 손이 벌벌 떨렸어. 넌 눈치챘어?','옛 조직은 이런 소문을 모아서 보고서를 만들었어.'],
'종이학 백 마리':['학을 또 접어야 하는 줄 알았어. 다들 괜찮지?','소식이 멀리 가네. 종이학에 실어 보낼 필요도 없이.'],
'꺼진 등불':['오늘은 기도하는 동안에도 손이 떨렸어.','기적이라는 말 한마디에 다들 얼마나 애썼는지가 가려져.'],
'두 개의 처방전':['약초 이름이 하나도 생각나지 않았어. 이런 적은 처음이야.','처방전에 이름 하나 빠지는 게 얼마나 쉬운지 또 봤어.'],
'하얀 리본':['매듭이 자꾸 풀려. 한쪽을 잡아 줄 수 있어?','그 치료사도 우리 소식을 들었으면 좋겠어.'],
'마지막 침상':['이번에도 누굴 먼저 살려야 할지 골라야 하는 줄 알았어.','여관에서 들은 사람 수와 내가 치료한 사람 수가 달라.'],
'거꾸로 흐르는 잉크':['내일의 경고가 이 순간을 말한 걸까?','아직 일지에 쓰지도 않았는데 사람들이 벌써 알아.'],
'일곱 번째 제자':['겁에 질린 내 얼굴을 그 사람이 봤다면 뭐라고 했을까?','다들 우리 이름을 제대로 기억해 줬으면 좋겠어. 한 명도 빠짐없이.'],
'별을 가둔 병':['어두워질 때마다 내가 앗아간 빛이 생각나.','이 소문을 듣고 길을 나서는 사람도 있겠지. 길을 잘 밝혀 둬야겠어.'],
'첫 주문의 값':['내 목소리가 낯설게 들려. 내 이름 한 번만 불러 줘.','몇 번이나 전해진 말인데도 네 목소리가 들리는 것 같아.']
}
function echo30(m,i){
 const s=m.personal30
 return s?.stage>=2?echoes30[s.title]?.[i]||'':''
}
function reactRumor30(m,done){
 const a=company26(p).rumors?.find(e=>[1,2].includes(range30(p,e))&&!e.heard?.includes(m.uid))
 const line=echo30(m,1)
 if(!line||!a)return false
 ;(a.heard??=[]).push(m.uid)
 speech26(m,null,'길에서 들은 소문',a.text+'\n\n“'+line+'”',[['이야기를 들어준다',done]])
 return true
}
