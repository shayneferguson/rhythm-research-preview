;(()=>{
const doc=document.documentElement
const clock=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'numeric',minute:'2-digit',hour12:true})
// Installed as complete paired prints. Swap only once both images are decoded.
const prints={day:['h1.jpg','fine-line.webp']}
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
const mode='day',rainModes={auto:'Auto',clear:'Dry',rain:'Rain'}
let water=location.hash==='#rain'?'rain':'auto'
const picker=document.createElement('section')
picker.id='hours'
function group(kind,list){return '<div role="group" aria-label="'+kind+'">'+Object.entries(list).map(([k,v])=>'<button data-sky="'+k+'">'+v+'</button>').join('')+'</div>'}
picker.innerHTML='<p>Toronto <time></time></p>' + '<p>Street rain</p>'+group('Street rain',rainModes)
$('#controls').append(picker)
picker.onclick=e=>{
 const k=e.target.dataset.sky
 if(!k)return
 if(!Object.hasOwn(rainModes,k))return
 water=k
 update()
}
function update(){
 const now=new Date()
 setPrint(mode)
 // One short shower in occasional three-hour windows, shared by visitors.
 const t=+now/60000,slot=Math.floor(t/180),seed=Math.sin(slot*18.372)*3749.1
 const wet=water==='auto'?+(seed-Math.floor(seed)<.34&&t%180>54&&t%180<77):+(water==='rain')
 doc.style.setProperty('--wet',wet)
 doc.dataset.clock=mode
 picker.querySelector('time').textContent=clock.format(now)
 for(const b of picker.querySelectorAll('button'))b.setAttribute('aria-pressed',String([mode,water].includes(b.dataset.sky)))
 window.localLight={night:0,gold:0,wet}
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
 if(location.hash==='#rain'){water='rain';update()}
})
requestAnimationFrame(()=>requestAnimationFrame(()=>doc.classList.add('skyReady')))
addEventListener('pageshow',update);setInterval(update,60000);update()
})()
