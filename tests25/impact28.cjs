// Deterministic animation lifecycle smoke test using a minimal Canvas/WAAPI stand-in.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../docs/impact28.js'),'utf8');
const calls={draw:0,sound:0,pause:0,resume:0,remove:0};
let now=0,mode='normal';
const context=new Proxy({},{get:()=>()=>calls.draw++});
const anim={playState:'running',pause(){this.playState='paused';calls.pause++},play(){this.playState='running';calls.resume++}};
function el(){return {getBoundingClientRect:()=>({left:20,top:20,width:70,height:80}),append(){},remove(){calls.remove++},getContext:()=>context,querySelector:()=>null,animate:()=>anim,getAnimations:()=>[anim]}}
const document={documentElement:{dataset:{}},createElement:el,body:el()};
const sandbox={assert,calls,el,anim,document,console,window:{matchMedia:()=>({matches:false})},localStorage:{getItem:()=>mode,setItem:(_,m)=>mode=m},refresh(){},chime(){calls.sound++},pause:async()=>{},setTimeout,clearTimeout,requestAnimationFrame:f=>setImmediate(()=>f(now+=100)),cancelAnimationFrame:clearImmediate,elements28:[['불','#f80',196],['물','#0cf',392]],p:{equipment:{wand:true}}};
vm.runInNewContext(source+'\n(async()=>{const stage=el(),actor=el(),target=el();for(const phase of ["charge","shot","impact"])await effect28(stage,actor,[target],"불",phase,{crit:true});assert(calls.draw>0);assert(calls.sound>0);assert.equal(calls.pause,1);assert.equal(calls.resume,1);for(const elName of ["자연","땅","얼음","독","전기"])await effect28(stage,actor,[target],elName,"shot");assert.equal(calls.remove,8);setFx28("off");await effect28(stage,actor,[target],"물","shot");assert.equal(calls.remove,8);await cinematic28("의지","HP 회복");assert.equal(calls.remove,9);console.log("v28 FX lifecycle: canvas cleanup, audio dispatch, hit stop/resume, minimal mode, cinematic cleanup OK")})().catch(e=>{console.error(e);throw e})',sandbox);
