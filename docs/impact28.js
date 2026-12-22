// Presentation only; no random gameplay draws or state changes.
let fxMode28='normal';
function fxSetting28(){try{fxMode28=localStorage.getItem('abyss-fx28')||'normal'}catch{}if(!['normal','low','off'].includes(fxMode28))fxMode28='normal';document.documentElement.dataset.fx28=fxMode28;return fxMode28}
function reduced28(){return fxMode28!=='normal'||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
function fxMenu28(){modal('전투 연출 설정','표준: 마법진·투사체·타격 정지·미세 진동 / 간소: 파티클 감소·진동 없음 / 최소: 숫자와 전투 기록 중심',[['표준',()=>setFx28('normal')],['간소 · 모바일 권장',()=>setFx28('low')],['최소',()=>setFx28('off')]])}
function setFx28(mode){fxMode28=mode;document.documentElement.dataset.fx28=mode;try{localStorage.setItem('abyss-fx28',mode)}catch{}refresh()}
function palette28(element){const e=elements28.find(x=>x[0]===element);return e?[e[1],e[2]]:['#9ce8ff',470]}
function fxSound28(element,phase){const [,hz]=palette28(element);if(phase==='charge'){chime(hz,.35,.025);chime(hz*1.5,.3,.018,.12)}else if(phase==='shot'){chime(hz*1.25,.22,.025);chime(hz*.75,.25,.02,.08)}else{chime(Math.max(70,hz*.4),.18,.035);chime(hz*2,.16,.012,.025)}}
function actorMotion28(el,phase){if(!el?.animate||fxMode28==='off')return;const k=phase==='dodge'?[{transform:'none'},{transform:'translateX(-8px) skewX(-7deg)',opacity:.7},{transform:'none',opacity:1}]:phase==='victory'?[{transform:'none'},{transform:'translateY(-9px)'},{transform:'none'}]:phase==='charge'?[{transform:'none'},{transform:'translateY(-4px) scale(.96,1.04)'},{transform:'none'}]:phase==='shot'?[{transform:'none'},{transform:'translateX(-4px)'},{transform:'translateX(6px) scale(1.05,.95)'},{transform:'none'}]:[{filter:'brightness(1)'},{filter:'brightness(2.2)',transform:'translateX(3px)'},{filter:'none',transform:'none'}];el.animate(k,{duration:phase==='charge'?450:320})}
async function effect28(stage,source,targets,element,phase,opts={}){
 const valid=targets.filter(Boolean);if(!stage||!source)return;
 if(phase==='shot'&&opts.melee&&valid[0]&&fxMode28!=='off'&&source.animate){const a=source.getBoundingClientRect(),b=valid[0].getBoundingClientRect(),dx=(b.left+b.width/2-a.left-a.width/2)*.8,dy=(b.top+b.height/2-a.top-a.height/2)*.8;const duration=440/(typeof speed30==='function'?speed30():1);source.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)',offset:.45},{transform:'translate('+dx+'px,'+dy+'px)',offset:.6},{transform:'translate(0,0)'}],{duration});await pause(440);return}
 
 fxSound28(element,phase);actorMotion28(source.querySelector?.('canvas,img')||source,phase==='impact'?'hit':phase);
 if(fxMode28==='off'){await pause(phase==='charge'?260:phase==='impact'?130:200);return}
 const bounds=stage.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
 const canvas=document.createElement('canvas');canvas.className='fx28';canvas.width=320;canvas.height=180;stage.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return}
 const pt=(el)=>{const r=el.getBoundingClientRect();return [(r.left+r.width*.5-bounds.left)*320/bounds.width,(r.top+r.height*.58-bounds.top)*180/bounds.height]};
 const [sx,sy]=pt(source),points=valid.length?valid.map(pt):[[sx,sy]], [ink]=palette28(element);
 const low=reduced28(),count=low?9:26,ms=(low?{charge:380,shot:430,impact:300}[phase]:{charge:650,shot:560,impact:430}[phase])/(typeof speed30==='function'?speed30():1);
 const index=elements28.findIndex(e=>e[0]===element),mode=index%5,vertices=3+(Math.max(0,index)%7);
 function ring(x,y,r,t){ctx.save();ctx.translate(x,y);ctx.scale(1,.52);ctx.rotate(t);ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.beginPath();for(let i=0;i<vertices;i++){const a=i*Math.PI*2/vertices,px=Math.cos(a)*r*.8,py=Math.sin(a)*r*.8;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.stroke();ctx.restore()}
 function pixel(x,y,n){ctx.fillRect(Math.round(x),Math.round(y),n,n)}
 try{await new Promise(resolve=>{let start,handle,ended=false;const finish=()=>{if(ended)return;ended=true;clearTimeout(timer);if(handle)cancelAnimationFrame(handle);resolve()};const timer=setTimeout(finish,ms+250);
 function frame(now){if(ended)return;start??=now;const t=Math.min(1,(now-start)/ms);ctx.clearRect(0,0,320,180);ctx.fillStyle=ink;ctx.strokeStyle=ink;
 if(phase==='charge'){ring(sx,sy+12,12+10*t,t*4);ring(sx,sy,6+14*t,-t*3)}
 for(const [tx,ty] of points){const x=phase==='charge'?sx:phase==='shot'?sx+(tx-sx)*t:tx,y=phase==='charge'?sy:phase==='shot'?sy+(ty-sy)*t- (opts.melee?0:8*Math.sin(t*Math.PI)):ty;
 if(phase==='shot'){if(opts.melee){ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(tx-13,ty+11);ctx.lineTo(tx+13,ty-11);ctx.stroke()}else{ctx.globalAlpha=.35;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-(tx-sx)*.17,y-(ty-sy)*.17);ctx.lineTo(x,y);ctx.stroke();ctx.globalAlpha=1;pixel(x-3,y-3,7);ctx.fillStyle='#fff5df';pixel(x-1,y-1,3);ctx.fillStyle=ink}}
 if(phase==='impact'){ctx.globalAlpha=1-t;ring(x,y,5+t*(opts.crit?31:22),t*3);if(mode===4){ctx.beginPath();ctx.moveTo(x-11,y-15);ctx.lineTo(x+13,y+12);ctx.stroke()}}
 for(let i=0;i<count;i++){const a=i*2.399+t*(mode+1),d=phase==='impact'?t*(12+i%9*2):phase==='charge'?(1-t)*18+4:7+i%5;ctx.globalAlpha=phase==='impact'?1-t:.7;ctx.fillStyle=i%4?ink:'#fff7d0';const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*(mode===2?.6:1);if(index===4){ctx.fillRect(px,py,1,4)}else if(index===6){pixel(px,py,2);pixel(px-2,py+1,1);pixel(px+3,py+1,1)}else if(index===0){ctx.fillRect(px,py-i%4,2,3+i%3)}else if(index===13){ctx.strokeRect(px,py,2+i%3,2+i%3)}else pixel(px,py,i%3+1)}
 ctx.globalAlpha=1;ctx.fillStyle=ink}
 if(t>=1)finish();else handle=requestAnimationFrame(frame)}handle=requestAnimationFrame(frame)})}finally{canvas.remove()}
 if(phase==='impact'){for(const el of valid)actorMotion28(el.querySelector?.('canvas,img')||el,'hit');if(!low&&opts.crit&&stage.animate)stage.animate([{transform:'translateX(0)'},{transform:'translateX(2px)'},{transform:'translateX(-2px)'},{transform:'none'}],120);const frozen=valid.flatMap(el=>el.getAnimations?.({subtree:true})||[]).filter(a=>a.playState==='running');for(const a of frozen)a.pause();try{await pause(low?45:opts.crit?120:75)}finally{for(const a of frozen)if(a.playState==='paused')a.play()}}
}
async function cinematic28(name,subtitle,companion=false,art=null){const panel=document.createElement('div');panel.className='cinema28'+(reduced28()?' calm28':'');const a=document.createElement('div');a.className='seal28';a.textContent='✧';const h=document.createElement('h2');h.textContent=name;const t=document.createElement('p');t.textContent=subtitle;const sprite=document.createElement('img');sprite.className='cinemaSprite28';sprite.src='assets/'+(companion&&Number.isInteger(art)?'ally'+art:'hero'+(p.equipment.wand?1:0))+'.png';sprite.alt='';panel.append(a,sprite,h,t);document.body.append(panel);fxSound28(companion?'빛':'공허','charge');try{await pause(fxMode28==='off'?450:reduced28()?1250:2400)}finally{panel.remove()}}
