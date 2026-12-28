const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
;(async()=>{
const html=fs.readFileSync(process.argv[2]||'docs/index.html','utf8')
for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script[1])
for(const native of [false,true]){
 const btn={setAttribute(k,v){this[k]=v}},classes=new Set()
 const root={classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)}}
 const document={documentElement:root,body:{},addEventListener(){},exitFullscreen(){this.fullscreenElement=null}}
 if(native)root.requestFullscreen=()=>document.fullscreenElement=root
 const window={scrollY:12,scrollTo(x,y){this.scrollY=y}}
 vm.runInNewContext(html.slice(html.indexOf('const root22='),html.indexOf('function boot()',html.indexOf('const root22=')))+';setup22()',{document,window,$:()=>btn})
 await btn.onclick();assert.equal(document.body.scrollTop,12)
 assert.equal(!!document.fullscreenElement,native)
 document.body.scrollTop=486
 assert.equal(btn['aria-pressed'],'true')
 await btn.onclick();assert.equal(btn['aria-pressed'],'false');assert.equal(window.scrollY,486);assert(!document.fullscreenElement)
}
console.log('fullscreen toggle OK')
})()
