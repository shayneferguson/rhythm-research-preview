;(()=>{
const doc=document.documentElement
const box=document.getElementById('arrival')
let ready=false,checking=false
const mounted=new Promise(ok=>addEventListener('DOMContentLoaded',ok,{once:true}))
function painted(){
 return new Promise(ok=>{
  const start=performance.now()
  function tick(){
   if(document.getElementById('corner')?.hidden||document.querySelector('#performance')?.dataset.prepared==='yes'||performance.now()-start>2400)ok()
   else requestAnimationFrame(tick)
  }
  tick()
 })
}
const retry=()=>{if(!ready){box.querySelector('small').textContent='STILL CONNECTING';box.querySelector('a').hidden=false}}
const timeout=setTimeout(retry,14000)
async function reveal(){
 if(checking||ready||!doc.dataset.print)return
 checking=true
 try{
  const pair=['#crossing>img','#world>img'].map(s=>document.querySelector(s))
  await Promise.all(pair.map(el=>el.decode()))
  if(!pair.every(el=>el.naturalWidth))throw Error()
  await mounted;await painted()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   ready=true;clearTimeout(timeout);box.classList.add('ready')
   box.setAttribute('aria-hidden','true')
   document.querySelector('main').inert=false
   dispatchEvent(new Event('streetready'))
   setTimeout(()=>box.remove(),300)
  }))
 }catch{checking=false;if(doc.dataset.print)setTimeout(reveal,500)}
}
addEventListener('printchange',reveal)
addEventListener('DOMContentLoaded',()=>{if(!ready)document.querySelector('main').inert=true;reveal()})
box.querySelector('a').href=location.href
// Preload only the daylight pair used by hours.js.
for(const url of ['h1.jpg','fine-line.webp']){
 const hint=document.createElement('link')
 hint.rel='preload';hint.as='image';hint.href=url;hint.fetchPriority='high';document.head.append(hint)
}
})()
