;(()=>{
const doc=document.documentElement,D=Math.PI/180,clamp=x=>Math.min(1,Math.max(0,x))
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
const art=[$('#crossing>img'),$('#world>img')]
let requested='',revision=0
async function setPrint(name){
 if(requested===name)return
 requested=name
 const ticket=++revision
 if(doc.dataset.print===name)return
 const images=prints[name].map(src=>{const img=new Image();img.src=src;return img})
 try{await Promise.all(images.map(img=>img.decode()))}
 catch{
  if(ticket!==revision)return
  requested=''
  if(!doc.dataset.print&&name!=='day')return setPrint('day')
  return
 }
 if(ticket!==revision)return
 for(const [i,el] of art.entries()){
  el.dispatchEvent(new Event('newprint'))
  el.src=images[i].src
 }
 doc.style.setProperty('--pavement','url("'+prints[name][1]+'")')
 doc.dataset.print=name
 window.dispatchEvent(new Event('printchange'))
}
const names={live:'Live',dawn:'Dawn',day:'Day',sunset:'Sunset',night:'Night'},rainModes={auto:'Auto',clear:'Dry',rain:'Rain'}
const hash=new URLSearchParams(location.search).get('light')||(location.hash.slice(1)==='golden'?'sunset':location.hash.slice(1))
let mode=Object.hasOwn(names,hash)?hash:hash==='rain'?'night':'live',water=hash==='rain'?'rain':mode==='live'?'auto':'clear'
const picker=document.createElement('section')
picker.id='hours'
function group(kind,list){return '<div role="group" aria-label="'+kind+'">'+Object.entries(list).map(([k,v])=>'<button data-sky="'+k+'">'+v+'</button>').join('')+'</div>'}
picker.innerHTML='<p>Toronto <time></time></p>'+group('Light',names)+'<p>Street rain</p>'+group('Street rain',rainModes)
$('#controls').append(picker)
picker.onclick=e=>{
 const k=e.target.dataset.sky
 if(!k)return
 if(Object.hasOwn(names,k))mode=k
 else water=k
 update()
}
function update(){
 const now=new Date()
 const name=mode==='live'?sky(now):mode
 const night=+(name==='night'),gold=+(name==='sunset'||name==='dawn')
 setPrint(name)
 // One short shower in occasional three-hour windows, shared by visitors.
 const t=+now/60000,slot=Math.floor(t/180),seed=Math.sin(slot*18.372)*3749.1
 const wet=water==='auto'?+(seed-Math.floor(seed)<.34&&t%180>54&&t%180<77):+(water==='rain')
 doc.style.setProperty('--wet',wet)
 doc.dataset.clock=mode
 picker.querySelector('time').textContent=clock.format(now)
 for(const b of picker.querySelectorAll('button'))b.setAttribute('aria-pressed',String([mode,water].includes(b.dataset.sky)))
 window.localLight={night,gold,wet}
 window.dispatchEvent(new Event('lightchange'));runRain()
}
let seed=1763
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const rain=document.createElement('canvas')
rain.id='rain';rain.setAttribute('aria-hidden','true')
$('main').append(rain)
const pen=rain.getContext('2d')
function size(){rain.width=innerWidth;rain.height=innerHeight}
size();addEventListener('resize',size)
let frame=0,last=0
const drops=Array.from({length:115},()=>[random(),random(),random()])
function fall(ts){
 frame=requestAnimationFrame(fall)
 if(ts-last<32)return
 last=ts
 const {width:w,height:h}=rain
 pen.clearRect(0,0,w,h)
 for(const [a,b,c] of drops){
  const speed=.28+.34*c
  const y=(a*h+ts*speed)%(h+16)-8,x=(b*w-ts*speed*.115)%(w+12)
  const X=x<0?x+w+12:x,l=5+11*c
  pen.strokeStyle='rgba(225,230,236,'+(.12+.25*c)+')'
  pen.beginPath();pen.moveTo(X,y);pen.lineTo(X-l*.115,y+l);pen.stroke()
 }
}
function runRain(){
 cancelAnimationFrame(frame)
 pen.clearRect(0,0,rain.width,rain.height)
 if(window.localLight?.wet&&locationId==='corner'&&!quiet.matches&&!window.streetFrozen&&!document.hidden)frame=requestAnimationFrame(fall)
}
for(const event of ['streetmotion','cornerchange'])addEventListener(event,runRain)
document.addEventListener('visibilitychange',update)
addEventListener('hashchange',()=>{
 const preset=(location.hash.slice(1)==='golden'?'sunset':location.hash.slice(1))||'live'
 if(!Object.hasOwn(names,preset)&&preset!=='rain')return
 mode=preset==='rain'?'night':preset
 water=preset==='rain'?'rain':preset==='live'?'auto':'clear'
 update()
})
requestAnimationFrame(()=>requestAnimationFrame(()=>doc.classList.add('skyReady')))
addEventListener('pageshow',update);setInterval(update,60000);update()
})()
