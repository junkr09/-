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
function validateWorld30(w){return w?.schema===1&&['records','houses','memorials'].every(k=>Array.isArray(w[k]))&&w.houses.length<=5&&w.memorials.length<=20&&w.records.every(r=>r&&typeof r.id==='string'&&typeof r.name==='string')&&new Set(w.records.map(r=>r.id)).size===w.records.length}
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
 const rec=w.records.find(r=>r.id===runId),m=id==='hero'&&!rec?.win?{name:rec.name,job:'마법사',level:rec.level,floor:rec.floor}:rec?.lost?.find(a=>a.id===id);if(!m)return false;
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
 const delta=Math.min(30,Math.max(1,day-r.day));r.day=day;
 if(!r.rivals.length)r.rivals=['은빛 나침반','청동 날개','새벽의 별'].map((name,i)=>({name,floor:1,wins:0,status:'탐험 중',seed:i+1}));
 for(const a of r.rivals){if(a.status==='실종')continue;a.floor=Math.min(100,a.floor+delta*a.seed);a.wins+=delta*(a.seed+1);a.status=a.floor===100?'귀환':a.floor>10&&(day+a.seed)%17===0?'실종':'탐험 중'}
}
function legend30(a){return (a.win?a.name+'의 전설':a.name+'의 원정 일지')+'\n\n'+a.name+'은(는) '+a.goal+' 첫 원정을 시작했다. '+a.floor+'층에 도달했으며 '+(a.companions.map(m=>m.name).join(', ')||'홀로')+'와 함께한 기록이 남았다.\n'+(a.spells.length?'사용한 마법: '+a.spells.join(', ')+'\n':'')+(a.win?endings30[a.ending]:'이번 원정은 여기서 마무리되었다.')+'\n\n'+a.events.join('\n')}
function library30(page=0,back=surface30){try{const w=readWorld30(),all=w.records.slice().reverse(),opts=all.slice(page*6,page*6+6).map(a=>[(a.win?'전설서 · ':'연대기 · ')+a.name+' / '+a.floor+'층',()=>modal(a.name,legend30(a),[['목록',()=>library30(page,back)]])]);if(page)opts.push(['이전 페이지',()=>library30(page-1,back)]);if(all.length>(page+1)*6)opts.push(['다음 페이지',()=>library30(page+1,back)]);opts.push(['돌아가기',back]);modal('모험가 기록 도서관','전설서 '+all.filter(a=>a.win).length+'권 · 원정 연대기 '+all.length+'권\n과거 주택과 추모 기록이 바뀌어도 원정의 이야기는 보존됩니다.',opts)}catch(e){modal('기록 보관소',e.message,[['돌아가기',back]])}}
function grave30(){try{const w=readWorld30(),opts=w.memorials.map(m=>[m.name+' · '+m.job,()=>modal(m.name,m.job+' · Lv.'+m.level+' · '+m.floor+'층\n방문 '+m.visits+'회',[['꽃 놓기',()=>{m.visits++;writeWorld30(w);grave30()}],['목록',grave30]])]);opts.push(['추모할 모험가 선택',()=>chooseMemorial30(w)],['돌아가기',surface30]);modal('공동묘지','추모 공간 '+w.memorials.length+'/20',opts)}catch(e){modal('공동묘지',e.message,[['돌아가기',surface30]])}}
function chooseMemorial30(w,page=0){const candidates=w.records.flatMap(r=>[...(!r.win?[{id:'hero',name:r.name}]:[]),...(r.lost||[])].map(m=>({...m,runId:r.id}))).filter(m=>!w.memorials.some(a=>a.key===m.runId+':'+m.id));const opts=candidates.slice(page*8,page*8+8).map(m=>[m.name,()=>{const add=replace=>{if(memorial30(w,m.runId,m.id,replace))writeWorld30(w);grave30()};if(w.memorials.length<20)return add(null);modal('추모 공간 관리','기존 기록은 도서관에 남습니다. 교체할 묘비를 선택하세요.',w.memorials.map(a=>[a.name,()=>add(a.key)]).concat([['취소',grave30]]))}]);if(page)opts.push(['이전',()=>chooseMemorial30(w,page-1)]);if(candidates.length>(page+1)*8)opts.push(['다음',()=>chooseMemorial30(w,page+1)]);opts.push(['돌아가기',grave30]);modal('추모 대상 선택','기록으로 남길 인물을 선택하세요.',opts)}
function houses30(){const w=readWorld30();modal('은퇴 모험가 주택','정착 주택 '+w.houses.length+'/5\n'+(w.houses.map(h=>h.name+'의 집 · '+h.residents.map(m=>m.name).join(', ')).join('\n')||'아직 정착한 원정대가 없습니다.'),w.houses.map(h=>[h.name+'의 집',()=>modal(h.name+'의 집',h.residents.map(m=>m.name+' · '+m.job).join('\n'),[['전설서 확인',()=>modal(h.name,legend30(w.records.find(a=>a.id===h.runId)),[['돌아가기',houses30]])],['돌아가기',houses30]])]).concat([['마을로',surface30]]))}
function backup30(){try{const w=readWorld30();modal('세계 기록 백업','원정 기록 '+w.records.length+'건. 이 브라우저의 별도 백업 공간에 보존합니다.',[['백업 저장',()=>{localStorage.setItem(WORLD30_BACKUP,JSON.stringify(w));backup30()}],['백업 복원',()=>{const old=JSON.parse(localStorage.getItem(WORLD30_BACKUP)||'null');if(!validateWorld30(old))return modal('백업 복원','유효한 백업이 없습니다.',[['돌아가기',backup30]]);if(confirm('현재 세계 기록을 백업으로 교체할까요?'))writeWorld30(old);backup30()}],['마을로',surface30]])}catch(e){modal('백업',e.message,[['백업 복원 시도',()=>{try{const w=JSON.parse(localStorage.getItem(WORLD30_BACKUP));if(validateWorld30(w)&&confirm('백업을 복원할까요?'))writeWorld30(w)}catch{}surface30()}],['마을로',surface30]])}}
function guild30(){simulate30(p);const r=run30(p);modal('모험가 길드','등급 '+rank30(p)+' · 명성 '+company26(p).fame+'\n'+r.rivals.map(a=>a.name+' · '+a.floor+'층 · '+a.wins+'승 · '+a.status).join('\n'),[['동료 모집',()=>town(1)],['의뢰 게시판',()=>town(4)],['길드 회관',()=>hub25()],['원정 기록',()=>archive26(surface30)],['마을로',surface30]])}
const schools30=['파괴술','수호술','제어술','회복술','비전술','연계술'];
function research30(){const r=run30(p),w=world25(p);modal('마법 연구소','결정 '+w.dust+' · '+p.gold+'G\n연구 유파: '+(r.school||'미선택')+'\n주문별 개조는 기존 숙련도와 전직을 유지합니다.',[['연구 유파 선택',()=>modal('마법 유파','연구 방향을 선택합니다.',schools30.map(s=>[s,()=>{r.school=s;research30()}]).concat([['돌아가기',research30]]))],['주문 개조',()=>modal('주문 개조','피해 +5% · 결정 2개와 30G · 주문당 최대 3단계',p.skills.filter(Boolean).map(id=>[(technique(id)?.name||id)+' · '+(r.research[id]||0)+'/3',()=>{if(w.dust>=2&&p.gold>=30&&(r.research[id]||0)<3){w.dust-=2;p.gold-=30;r.research[id]=(r.research[id]||0)+1}research30()},w.dust<2||p.gold<30||(r.research[id]||0)>=3]).concat([['돌아가기',research30]]))],['기존 공방 · 장비/연구',()=>workshop25()],['마을로',surface30]])}
function combatSettings30(){modal('전투 편의 설정','배속 '+speed30()+'× · 전투 진행의 수치에는 영향을 주지 않습니다.',[['1×',()=>setSpeed30(1)],['1.5×',()=>setSpeed30(1.5)],['2×',()=>setSpeed30(2)],['전투 연출 품질',fxMenu28],['닫기',()=>refresh()]])}
function speed30(){try{const n=Number(localStorage.getItem('abyss-speed30'));return [1,1.5,2].includes(n)?n:1}catch{return 1}}
function setSpeed30(n){try{localStorage.setItem('abyss-speed30',String(n))}catch{}refresh()}
function battleLog30(){if(!battle||animating)return;modal('전투 기록',(battle.logs||[]).slice(-50).join('\n')||'아직 기록이 없습니다.',[['닫기',()=>refresh()]])}
function tutorial30(){modal('안내자 · 첫 원정','모험가들의 시대에 온 것을 환영한다. 가방에서 지팡이를 장착하고, 지도에 연결된 방을 탐험해 보게. 전투에서는 마나와 정신력을 확인하고, 5층의 안식처에서 정비하자. 첫 원정의 목표는 스스로 정하는 거야.',[['모험 목적 정하기',()=>modal('첫 원정의 목적','목적을 선택하세요.', ['부와 명예를 얻기 위해','마법의 근원을 알아내기 위해','실종된 원정대를 찾기 위해','미지의 세계를 탐험하기 위해','새로운 삶을 시작하기 위해'].map(goal=>[goal,()=>{run30(p).goal=goal;surface30()}]))],['마을 둘러보기',surface30]])}
function surface30(){
 if(!p.surface30)return town();store=-1;switchScene('town');refresh();$('floor').textContent='지상 · 모험가 마을 · 개발판';$('where').textContent='지상 마을';const root=$('townScene');root.replaceChildren();
 const el=(tag,value,cls,parent=root)=>{const n=document.createElement(tag);n.textContent=value;n.className=cls||'';parent.append(n);return n};
 el('div','등불의 마을','sectionTitle');const name=el('label','모험가 이름 ','');const nameInput=document.createElement('input');nameInput.maxLength=24;nameInput.value=run30(p).name;nameInput.setAttribute('aria-label','모험가 이름');nameInput.onchange=()=>{run30(p).name=nameInput.value.trim()||'이름 없는 마법사';nameInput.value=run30(p).name;storeRun()};name.append(nameInput);say('모험가들의 시대 · 던전 입구 앞의 마을');
 const grid=el('div','','village');grid.style.height=grid.clientWidth+'px';
 const options=[['안내자',tutorial30],['모험가 길드',guild30],['기록 도서관',()=>library30()],['잡화점',()=>town(3)],['은퇴 주택',houses30],['대장간',()=>town(5)],['여관',()=>town(6)],['마법 연구소',research30],['던전 입구',leaveSurface30]];
 for(const [name,fn] of options){const b=el('button','','',grid);el('span',name,'',b);b.onclick=()=>fn()}
 const aux=el('div','','menuGrid');for(const [name,fn] of [['공동묘지',grave30],['마법 서점',()=>town(7)],['세계 기록 백업',backup30],['원정대 관계 기록',relationship30]]){const b=el('button',name,'',aux);b.onclick=fn}
}
function enterSurface30(first=false){if(!first){if(!p.atHub||p.floor<5||p.gold<250)return;p.gold-=250;p.surfaceReturn30={floor:p.floor,town:p.town};}arrival(p,5);p.floor=1;p.surface30=true;p.atHub=true;room=0;rooms=[{type:'start',links:{},visited:true,seen:true,x:0,y:0}];surface30()}
function leaveSurface30(){if(!p.surface30)return;const ret=p.surfaceReturn30;delete p.surface30;delete p.surfaceReturn30;store=-1;if(ret){p.floor=ret.floor;p.town=ret.town;p.atHub=true;town();return}p.atHub=false;p.floor=1;rooms=floorRooms(1);room=0;switchScene('map');say('첫 원정 · 1층으로 출발했다.');refresh()}
function endingChoices30(){const r=run30(p);modal('심연의 진실',chapters30[4][1]+'\n마력 순환 장치의 운명을 결정하세요.',Object.entries(endings30).map(([k,v])=>[k+' · '+v,()=>{r.ending=k;finish(true)},k==='숨겨진 진실'&&r.chapters.length!==5]).concat([['아직 결정하지 않는다',()=>town(8,'','service')]]))}
function saveEnding30(win){if(drill||preview)return true;try{const a=snapshot30(p,win,run30(p).ending||'귀환'),w=readWorld30();archiveRun30(w,a);writeWorld30(w);return true}catch(e){say('세계 기록 저장 실패 · '+e.message);return false}}
// Relationship records remain abstract, based on established adult characters and reciprocal trust.
function relation30(x,m){const r=run30(x);r.relationships??={};return r.relationships[m.uid]??={stage:'동료',familiarity:0,respect:0,lastDay:-1}}
function relationEligible30(x,m){return (x.age??25)>=18&&m?.age>=18&&!!m.uid&&m.hp>0&&!m.hire&&(m.trust||0)>=85&&(m.wins||0)-(m.joinWins||0)>=10}
function relationship30(){const r=run30(p);modal('원정대 관계 기록','성인 모험가들의 관계 상태를 관리합니다. 결혼은 상호 동의와 충분한 원정 경험이 필요합니다.',p.party.filter(m=>!m.hire).map(m=>[m.name+' · '+relation30(p,m).stage,()=>relationshipMember30(m)]).concat([['돌아가기',surface30]]))}
function relationshipMember30(m){const rel=relation30(p,m),r=run30(p),day=Math.floor(p.minutes/1440),eligible=relationEligible30(p,m),opts=[];
 if(rel.stage==='동료')opts.push(['친밀 관계 기록',()=>{rel.stage='신뢰하는 사이';record26(p,m.name+'과 신뢰 관계 형성');relationshipMember30(m)},!eligible]);
 if(rel.stage==='신뢰하는 사이')opts.push(['연인 관계 등록 제안',()=>{if(eligible&&rel.familiarity>=3&&!r.spouseId){rel.stage='연인';record26(p,m.name+'과 합의하여 관계 등록')}relationshipMember30(m)},!eligible||rel.familiarity<3||r.spouseId!=null]);
 if(rel.stage==='연인')opts.push(['혼인 등록 제안',()=>{if(eligible&&rel.familiarity>=6&&!r.spouseId){rel.stage='결혼';r.spouseId=m.uid;record26(p,m.name+'과 혼인 등록')}relationshipMember30(m)},!eligible||rel.familiarity<6||r.spouseId!=null]);
 opts.push(['함께한 원정 기록 정리 · 하루 1회',()=>{if(rel.lastDay!==day){rel.lastDay=day;rel.familiarity++;rel.respect=Math.min(100,rel.respect+5)}relationshipMember30(m)},rel.lastDay===day]);
 if(['연인','결혼'].includes(rel.stage))opts.push(['관계 종료',()=>{if(confirm('관계 기록을 종료할까요?')){if(r.spouseId===m.uid)delete r.spouseId;rel.stage='동료'}relationshipMember30(m)}]);
 if(r.spouseId&&r.spouseId!==m.uid)opts.push(['은퇴 정착 동료 명단에 '+(r.retireIds?.includes(m.uid)?'제외':'등록'),()=>{r.retireIds??=[];if(r.retireIds.includes(m.uid))r.retireIds=r.retireIds.filter(id=>id!==m.uid);else if(eligible)r.retireIds.push(m.uid);relationshipMember30(m)},!eligible]);opts.push(['목록',relationship30]);modal(m.name+' · 관계 기록','관계 '+rel.stage+' · 신뢰 '+m.trust+' · 친밀 기록 '+rel.familiarity+' · 존중 '+rel.respect,opts)
}
function chooseSettlement30(a){const w=readWorld30();if(!a.family||w.houses.some(h=>h.runId===a.id))return;function add(replace){if(settleHome30(w,a.id,replace)){writeWorld30(w);say('정착 주택 기록 저장 완료')}}if(w.houses.length<5){add(null);return}modal('정착 주택 선택','기존 정착 가족의 기록은 도서관에 영구 보존됩니다. 이주할 가족을 선택하세요.',w.houses.map(h=>[h.name+'의 집',()=>add(h.runId)]).concat([['정착 보류',()=>{}]]))}
function addEndingPanel30(win){if(drill||preview)return;const w=readWorld30(),r=run30(p),a=w.records.find(a=>a.id===r.id);if(!a)return;let b=$('archive30End');if(b)b.remove();b=document.createElement('button');b.id='archive30End';b.textContent='세계 기록 확인';b.onclick=()=>library30(0,()=>{});$('clearInfo').after(b);let h=$('house30End');if(h)h.remove();if(win&&a.family){h=document.createElement('button');h.id='house30End';h.textContent='지상 정착 등록';h.onclick=()=>chooseSettlement30(a);b.after(h)}}
