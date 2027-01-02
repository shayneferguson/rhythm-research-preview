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
// Use the same local solar clock as the street, with no extra day/night downloads.
const D=Math.PI/180,clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const clock=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'numeric',minute:'2-digit',hour12:true})
// Solar altitude at The Corner. UTC and longitude avoid local DST ambiguity.
function sky(now){
 const n=(now-Date.UTC(now.getUTCFullYear(),0,0))/86400000
 const b=(n-81)*2*Math.PI/365
 const eq=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b)
 const hour=(now.getUTCHours()*60+now.getUTCMinutes()+eq)/4-79.38-180
 const dec=23.44*D*Math.sin(b),lat=43.65*D
 const alt=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour*D))/D
 return alt < -5 ? 'night' : alt < 12 ? (Math.sin(hour*D)<0?'dawn':'sunset') : 'day'
}
// Installed as complete paired prints. Swap only once both images are decoded.
const prints={day:['h1.jpg','fine-line.webp']}
for(const key of ['Dawn','Sunset','Night'])prints[key.toLowerCase()]=[key+'_intersection.jpg',key+'_storefronts.jpg']

const hash=new URLSearchParams(location.search).get('light')||(location.hash.slice(1)==='golden'?'sunset':location.hash.slice(1))
const chosen=Object.hasOwn(prints,hash)?hash:hash==='rain'?'night':sky(new Date())
for(const url of prints[chosen]){
 const hint=document.createElement('link')
 hint.rel='preload';hint.as='image';hint.href=url;hint.fetchPriority='high';document.head.append(hint)
}
})()
