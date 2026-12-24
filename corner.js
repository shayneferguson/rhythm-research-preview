function fit(){window.fit028()}
fit();new ResizeObserver(fit).observe($('street'))
function announce(message){
 $('program-status').textContent=message
}
function bind(id,fn){
 $(id).onclick=fn
 $(id).onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)fn()}}
}
function palette(on){
 document.body.classList.toggle('dark',on)
 document.querySelector('[name=theme-color]').content=on?'#53687b':'#eee9d9'
}
const variant=new URLSearchParams(location.search).get('time')
const hour=new Date().getHours()
palette(variant==='night'||(variant!=='day'&&(hour<6||hour>=19)))
const programs={
 '033':['Side B',[[13,0],[14,0],[15,0],[16,0]]],
 '028':['Night Bus',[[17,0],[18,0],[19,0],[20,0]]],
 'kicks':['Platform Shoes',[[12,0]]]
}
function clearQueue(){
 queue=null;code='';document.body.classList.remove('secret')
 $('side').setAttribute('aria-label','Play Side B')
}
function playSlot(){
 const [t,i]=queue[slot]
 if(t!==current||audio.error)select(t)
 audio.currentTime=beats[t][6][i][0]+.03
 audio.play().catch(e=>{if(e.name!=='AbortError')announce('Tap play to retry')})
 announce(programs[code][0]+'   ·   '+(slot+1)+' / '+queue.length)
}
function program(n){
 code=n;queue=programs[n][1];slot=0
 document.body.classList.toggle('secret',n==='033')
 playSlot()
}
function advance(dir){
 slot=Math.max(0,slot+dir)
 if(slot>=queue.length){audio.pause();clearQueue();audio.currentTime=0;announce('End of tape');return}
 playSlot()
}
audio.addEventListener('timeupdate',()=>{
 if(!queue||audio.seeking||audio.paused||audio.readyState<1)return
 const [t,i]=queue[slot],next=beats[t][6][i+1]
 if(t===current&&next&&audio.currentTime>=next[0])advance(1)
})
bind('side',()=>code==='033'?tap('toggle'):program('033'))
bind('shoes',()=>program('kicks'))
bind('flyer',()=>program('028'))
let onCall=false
// Use a single audio output on mobile. Only the music goes through the fader.
let ctx, musicGain, line, loadingCall, intercept=0
const dipped=10**(-12/20)
try {intercept=Number(sessionStorage.getItem('rr.wire.next'))||0} catch {}
function wakeMixer(){
 if(ctx && ctx.state!=='running')ctx.resume().catch(()=>{})
}
function setBed(low){
 const g=musicGain.gain,t=ctx.currentTime
 const level=g.value
 g.cancelScheduledValues(t)
 g.setValueAtTime(level,t)
 g.linearRampToValueAtTime(low?dipped:1,t+(low ? .17 : .55))
}
function cutLine(){
 loadingCall?.abort()
 loadingCall=null
 if(line){
  line.onended=null
  line.stop()
  line.disconnect()
  line=null
 }
}
function releaseLine(){
 cutLine()
 if(musicGain)setBed(false)
}
// The plastic shell, steel hook and switch move separately. Cache both sounds.
const cradleClips=new Map()
let cradleSource
function cradleSound(down){
 if(!ctx||ctx.state==='closed'||document.hidden)return
 if(!cradleClips.has(down)){
  const rate=ctx.sampleRate
  const buffer=ctx.createBuffer(1,Math.ceil(rate*(down ? .31 : .24)),rate)
  const y=buffer.getChannelData(0)
  let seed=down?817:389
  function noise(){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   return seed/2147483648-1
  }
  function hit(at,strength,pitch,body){
   const start=Math.round(at*rate)
   let lp=0
   for(let j=0;j<rate*.116&&j+start<y.length;j++){
    const t=j/rate,w=6.283185*t*pitch
    lp+=.48*(noise()-lp)
    const contact=lp*Math.exp(-t*237)*1.8
    const shell=(Math.sin(379*w)+.69*Math.sin(677*w)+.32*Math.sin(1141*w))*Math.exp(-t*91)
    const hook=(.44*Math.sin(1729*w)+.29*Math.sin(2377*w)+.13*Math.sin(3511*w))*Math.exp(-t*116)
    y[start+j]+=strength*Math.min(1,t*3500)*(contact+body*shell+hook)
   }
  }
  if(down){
   hit(.002,.047,1.25,.43)
   hit(.024,.143,.79,1.12)
   hit(.041,.089,1.13,.62)
   hit(.073,.048,1.61,.31)
   hit(.129,.023,.93,.64)
  }else{
   hit(.003,.049,.88,.86)
   hit(.046,.094,1.07,.72)
   hit(.092,.075,1.44,.36)
   hit(.108,.034,1.69,.24)
  }
  for(let j=y.length-1;j>=0;j--){
   for(const [ms,ratio] of [[.012,.15],[.031,.084],[.054,.045]]){
    const i=j-Math.round(ms*rate)
    if(i>=0)y[j]+=ratio*y[i]
   }
  }
  cradleClips.set(down,buffer)
 }
 if(cradleSource)cradleSource.stop()
 const s=ctx.createBufferSource()
 s.buffer=cradleClips.get(down)
 s.connect(ctx.destination)
 s.onended=()=>{s.disconnect();if(cradleSource===s)cradleSource=null}
 cradleSource=s
 s.start()
}

// All street effects share the payphone's context. Original music never passes through FX.
function connectCorner(){
 if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
 if(!musicGain){
  const gain=ctx.createGain()
  gain.connect(ctx.destination)
  const trim=ctx.createGain()
  ctx.createMediaElementSource(audio).connect(trim).connect(gain)
  window.applyVisitorTrim=()=>{trim.gain.value=trims[current-5]??1}
  window.applyVisitorTrim()
  musicGain=gain
  ctx.addEventListener('statechange',recoverBed)
 }
 wakeMixer()
}
const soundscape=(()=>{
 const clips={"relay": [6.07, 0.51], "push": [6.655, 0.51], "tape": [7.24, 1.37], "needle": [8.685, 1.23], "water": [9.99, 1.6], "birds": [11.665, 3.13], "wind": [14.87, 5.1], "air": [20.045, 8.27], "car": [28.39, 6.67], "subway": [35.135, 8.07], "horn": [43.28, 5.77], "dog": [49.125, 3.05], "cart": [52.25, 5.48], "skate": [57.805, 7.57], "stereo": [65.45, 7.09], "dispatch": [72.615, 4.6]}
 const tour=new URLSearchParams(location.search).get('listen')==='tour'
 const url='street-audio.mp3?v=01'
 const fetchClips=()=>fetch(url).then(r=>{if(!r.ok)throw Error('Street audio unavailable');return r.arrayBuffer()})
 let preload=Promise.resolve(null);window.addEventListener('street-ready',()=>{if(!started)preload=fetchClips().catch(()=>null)},{once:true})
 const day=['car','birds','subway','car','skate','birds','car','subway']
 const night=['car','skate','dog','subway','stereo','horn','cart','dispatch']
 const sample=['skate','birds','car','subway','dog','cart','horn','dispatch','stereo','wind']
 let decoded,loading,air,background,objects,started=false,enabled=true,timer,step=0,lastLight,quietUntil=0,active=null,physical=null,scheduled=0,late=false,finished=false
 const $street=$('street')
 const playing=()=>!audio.paused&&!audio.ended
 const afterMidnight=()=>variant==='night'||(variant!=='day'&&new Date().getHours()<6)
 const blocked=()=>onCall||document.hidden
 const clock=()=>ctx.currentTime
 function fade(g,v,d=.08){
  const now=clock(),p=g.gain,value=p.value
  p.cancelScheduledValues(now)
  p.setValueAtTime(value,now)
  p.linearRampToValueAtTime(v,now+d)
 }
 function levels(){
  if(!background)return
  if(playing()&&active&&['dispatch','stereo'].includes(active.name)){end(active);active=null}
  const off=!enabled||blocked(),song=playing()
  fade(background,off?0:song? .14:1,off? .08:song? .21:1.1)
  fade(air,off?0:(afterMidnight()? .85:.38)*(song? .09:1),off? .12:1.8)
  fade(objects,document.hidden||onCall?0:song? .72:1)
 }
 function end(node){
  if(!node)return
  fade(node.vol,0,.045)
  node.source.stop(clock()+.05)
 }
 function move(name,bus,pan,level=1,to=pan){
  const [at,dur]=clips[name]
  const source=ctx.createBufferSource(),vol=ctx.createGain(),stereo=ctx.createStereoPanner?.()
  source.buffer=decoded
  source.connect(vol)
  vol.gain.value=level
  const t=clock()
  if(stereo){
   vol.connect(stereo).connect(bus)
   stereo.pan.setValueAtTime(pan,t)
   if(pan!==to){
    if(name==='birds')stereo.pan.setValueAtTime(pan,t+1.12)
    stereo.pan.linearRampToValueAtTime(to,t+(name==='birds'?1.43:dur-.25))
   }
  }else vol.connect(bus)
  const node={source,vol,name}
  source.onended=()=>{
   source.disconnect();vol.disconnect();stereo?.disconnect()
   if(active===node)active=null
   if(physical===node)physical=null
  }
  if(name==='air'){
   source.loop=true;source.loopStart=at;source.loopEnd=at+dur
   source.start(t,at)
  }else source.start(t,at,dur)
  return node
 }
 function event(name,pan=0,to=pan){
  if(!decoded||!enabled||blocked()||active||clock()<quietUntil)return false
  if(playing()&&['dispatch','stereo'].includes(name))return false
  active=move(name,background,pan,name==='relay' ? 0.126 : 1,to)
  quietUntil=clock()+clips[name][1]+.55
  return true
 }
 function scene(name){
  const pans={skate:[-.91,.92],car:[.87,-.89],stereo:[-.87,.87],cart:[.79,-.65],birds:[-.64,-.29],dog:[.44],horn:[-.35],dispatch:[-.51],wind:[.1,.62],subway:[-.35,.32]}
  return event(name,...pans[name])
 }
 function queueNext(ms){
  clearTimeout(timer)
  if(!enabled||document.hidden||!decoded)return
  timer=setTimeout(()=>{
   if((!tour||finished)&&late!==afterMidnight()){late=afterMidnight();step=0}
   levels()
   const list=tour&&!finished?sample:late?night:day
   const name=list[step%list.length]
   if(playing()&&['dispatch','stereo'].includes(name)){step++;return queueNext(19000)}
   if(!scene(name))return queueNext(1400)
   step++
   if(list===sample&&step===list.length){finished=true;step=0}
   queueNext(1000*(clips[name][1]+(list===sample&&!finished? .85:14+Math.random()*16)))
  },ms)
 }
 function hush(){
  if(!background)return
  end(active);active=null
  quietUntil=clock()+1.6
  levels()
 }
 function action(name,pan=0){
  if(!started||document.hidden||onCall)return
  const ticket=++scheduled
  hush()
  end(physical);physical=null
  const run=()=>{
   if(ticket!==scheduled||onCall||document.hidden||!decoded)return
   physical=move(name,objects,pan)
   quietUntil=clock()+clips[name][1]+.7
  }
  if(decoded)run()
  else loading?.then(run)
 }
 function intro(name){
  if(onCall||!musicGain||!audio.paused)return
  const g=musicGain.gain,t=clock()
  g.cancelScheduledValues(t);g.setValueAtTime(.001,t)
  g.setValueAtTime(.001,t+(name==='water'? .24:name==='tape'? .19:.045))
  g.linearRampToValueAtTime(1,t+(name==='water'? .67:name==='tape'? .48:.17))
 }
 function pickup(){
  quietPair()
  scheduled++;end(physical);physical=null;hush()
 }
 function prepare(){
  if(started){wakeMixer();return}
  try{
   connectCorner()
   background=ctx.createGain();air=ctx.createGain();objects=ctx.createGain()
   const ambience=ctx.createGain()
   ambience.gain.value=10**(-6/20)
   ambience.connect(ctx.destination)
   background.connect(ambience)
   air.connect(ambience)
   objects.connect(ctx.destination)
   air.gain.value=0
   started=true;late=afterMidnight()
   for(const layer of skies)layer.setAttribute('aria-pressed',String(enabled))
   levels()
   loading=preload.then(bytes=>bytes||fetchClips())
   .then(bytes=>ctx.decodeAudioData(bytes)).then(buf=>{
    decoded=buf
    move('air',air,0)
    levels();queueNext(tour?420:4600)
   }).catch(()=>{started=false;preload=Promise.resolve(null)})
  }catch{started=false}
 }
 // Tilt only the neck and head. The existing shuffle owns both perches.
 const pair=$('lovebirds'),still=matchMedia('(prefers-reduced-motion: reduce)')
 function neck(id,raised){
  const g=$(id),body=g.querySelector('[data-body]')
  const rest=body.getAttribute('d'),digits=/\d+/g,base=rest.match(digits).map(Number),pose=raised.match(digits).map(Number)
  let idle=0,greeting=0
  function draw(){
   const k=greeting+idle*(1-greeting)
   let i=0
   body.setAttribute('d',k?rest.replace(digits,()=>{const n=i++;return (base[n]+k*(pose[n]-base[n])).toFixed(2)}):rest)
  }
  const greet=k=>{greeting=k;draw()}
  greet.idle=k=>{idle=k;draw()}
  return greet
 }
 const first=neck('left028','M320 170Q323 146 341 135Q346 130 345 119Q347 108 358 109Q365 109 369 115L377 116L370 121Q365 125 369 142Q374 159 357 170Q346 177 320 170Z')
 const reply=neck('right028','M385 119L392 119Q397 111 408 115Q417 118 417 131Q416 140 420 145Q433 153 435 179L439 190L428 187Q394 188 391 161Q389 151 395 136Q397 128 392 125Z')
 let animation=0,lastVisit=-Infinity,recording,request=0,inside=false
 const notes=new Set()
 function chirpData(){
  if(!recording)recording=fetch('chirp.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).catch(()=>{recording=null;return null})
  return recording
 }
 window.addEventListener('street-ready',chirpData,{once:true})
 let buffer
 function settle(){
  cancelAnimationFrame(animation);animation=0;first(0);reply(0)
 }
 function greet(){
  if(still.matches)return
  const start=performance.now()
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)))
  function frame(now){
   const t=(now-start)/1000
   const pose=u=>ease(u/.16)-.22*ease((u-.2)/.105)+.12*ease((u-.31)/.12)-.90*ease((u-.47)/.37)
   first(pose(t));reply(.35*(ease((t-.27)/.19)-ease((t-.46)/.18))+.94*pose(t-.68))
   if(t<1.55)animation=requestAnimationFrame(frame)
   else settle()
  }
  animation=requestAnimationFrame(frame)
 }
 // Local perch offsets leave the mix's approach and embrace in control.
 ;(()=>{
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)))
  const between=(a,b)=>a+Math.random()*(b-a)
  function perch(id,sign,x,y,slope,look){
   const bird=$(id),offset=document.createElementNS(bird.namespaceURI,'g')
   bird.before(offset);offset.append(bird)
   let timer,frame,distance=0,tilt=0,nod=0
   function paint(d,a,k){
    distance=d;tilt=a;nod=k
    if(d||a)offset.setAttribute('transform','translate('+d+' '+(slope*d)+') rotate('+a+' '+x+' '+y+')')
    else offset.removeAttribute('transform')
    look(k)
   }
   function wait(delay){
    if(!still.matches&&!document.hidden)timer=setTimeout(move,delay)
   }
   function move(){
    if($street.hasAttribute('data-pair-moving')||inside||animation||blocked())return wait(1100)
    const close=current===3&&playing()
    const steps=close?0:distance?Math.round(Math.abs(distance)/6):Math.random()<.62?Math.floor(between(2,5)):0
    const from=distance,to=steps?(from?0:sign*steps*6):from
    const span=steps?steps*between(205,290):between(360,760)
    const angle=sign*(close?-1.5:between(2,5)),height=close ? .16:between(.4,.85)
    const start=performance.now()
    function tick(now){
     const t=now-start,u=Math.min(1,t/span),phase=u*steps,n=Math.floor(phase)
     const travel=steps?(n+ease(phase-n))/steps:0
     const glance= ease(t/160)-ease((t-span)/235)
     const rock=Math.sin(phase*Math.PI)
     paint(from+(to-from)*travel,angle*glance+rock*1.8,height*glance)
     if(t<span+240)frame=requestAnimationFrame(tick)
     else {paint(to,0,0);wait(between(2600,8800))}
    }
    frame=requestAnimationFrame(tick)
   }
   function reset(){
    clearTimeout(timer);cancelAnimationFrame(frame)
    const d=distance,a=tilt,k=nod,start=performance.now()
    function home(now){
     const m=1-ease((now-start)/530)
     paint(d*m,a*m,k*m)
     if(m)frame=requestAnimationFrame(home)
    }
    if(!still.matches&&!document.hidden&&(d||a||k))frame=requestAnimationFrame(home)
    else paint(0,0,0)
    wait(between(2100,5700))
   }
   window.addEventListener('street-ready',reset,{once:true})
   $street.addEventListener('pair-motion',reset)
   still.addEventListener('change',reset)
   document.addEventListener('visibilitychange',reset)
  }
  perch('left028',-1,342,178,.205,first.idle)
  perch('right028',1,413,191,.164,reply.idle)
 })()
 function quietPair(){
  request++
  for(const n of notes){fade(n.vol,0,.04);n.source.stop(clock()+.05)}
  notes.clear()
 }
 async function visit(click){
  if(blocked())return
  const now=performance.now()
  if(now-lastVisit<2300&&(!click||notes.size))return
  const ticket=++request
  if(now-lastVisit>=2300){lastVisit=now;greet()}
  try{
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
   wakeMixer()
   if(!buffer){
    const data=await chirpData()
    if(!data)return
    buffer=await ctx.decodeAudioData(data.slice(0))
   }
   if(ticket!==request||blocked()||ctx.state!=='running'||(!click&&!inside)||performance.now()-now>450)return
   const t=clock()+.085
   for(const [delay,speed,level] of [[0,.91,.17],[.68,1.012,.12]]){
    const source=ctx.createBufferSource(),vol=ctx.createGain(),note={source,vol}
    source.buffer=buffer;source.playbackRate.value=speed
    vol.gain.value=level*((playing()||click) ? .66 : 1)
    source.connect(vol);vol.connect(ctx.destination)
    notes.add(note)
    source.onended=()=>{notes.delete(note);source.disconnect();vol.disconnect()}
    source.start(t+delay)
   }
  }catch{} // A blocked audio context must never interrupt the mix.
 }
 pair.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){inside=true;visit(false)}})
 pair.addEventListener('pointerleave',()=>{inside=false})
 still.addEventListener('change',settle)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){quietPair();settle()}})

 function interact(e){
  const target=e.target.closest('#street')
  if(!target||e.target.id==='pet028'||e.target.closest('#mast028,#mail028,#news028'))return
  const hot=e.target.closest('.hit,.box')
  if(!hot){
   const sky=e.target.closest('#sky028')
   if(e.type==='click'||(sky&&['Enter',' '].includes(e.key)&&!e.repeat)){
    if(e.type==='keydown')e.preventDefault()
    const first=!started
    prepare()
    if(!first&&(e.target===target||sky)){
     enabled=!enabled;hush();queueNext(3000)
    }
    for(const layer of skies)layer.setAttribute('aria-pressed',String(enabled))
   }
   return
  }
  if(e.type==='keydown'&&(!['Enter',' '].includes(e.key)||e.repeat))return
  prepare()
  const a=hot.dataset.action
  if(hot.id==='phone')return pickup()
  if(hot.id==='side'){
   if(code!=='033'||audio.paused){action('tape',.19);intro('tape')}
   else action('push')
  }else if(hot.id==='leak'){
   if(current!==4||audio.paused||queue){action('water',-.45);intro('water')}
  }else if(hot.id==='lovebirds'){
   if(current!==3||audio.paused||queue)visit(true)
  }else if(a==='toggle'||a==='ig'||a==='ask')action('push',-.04)
  else if(['0','1','2'].includes(a)||hot.id==='shoes'||hot.id==='flyer'){
   if(!audio.paused&&current===Number(a)&&!queue)return
   action('needle');intro('needle')
  }
 }
 const skies=document.querySelectorAll('#sky028')
 for(const layer of skies){
  layer.setAttribute('role','button');layer.setAttribute('aria-label','Street ambience')
  layer.setAttribute('tabindex','0');layer.setAttribute('aria-pressed','false')
 }
 for(const ev of ['click','keydown'])document.addEventListener(ev,interact,true)
 for(const ev of ['playing','pause','ended','play','error'])audio.addEventListener(ev,levels)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){scheduled++;hush();clearTimeout(timer)}
  else{levels();queueNext(4400)}
 })
 function relay(a,b){
  const next=10*a+b,changed=lastLight!==undefined&&lastLight!==next
  lastLight=next
  if(changed&&(!tour||finished))event('relay',.12)
 }
 function wind(){if(!tour||finished)scene('wind')}
 return {action,relay,wind,levels}
})()

// One mechanical ring per deliberate hover. Never queue a ring behind autoplay restrictions.
const boothBell=(()=>{
 const booth=$('phone')
 let pending=0,serial=0,active,bytes,buffer
 function load(){
  if(!bytes)bytes=fetch('bell.mp3').then(r=>{
   if(!r.ok)throw Error('Bell unavailable')
   return r.arrayBuffer()
  }).catch(()=>{bytes=null;return null})
  return bytes
 }
 window.addEventListener('street-ready',load,{once:true})
 function stop(){
  serial++
  clearTimeout(pending)
  if(!active)return
  const {source,gain}=active,t=ctx.currentTime
  active=null
  gain.gain.setTargetAtTime(0,t,.009)
  source.stop(t+.05)
 }
 async function ring(ticket){
  if(onCall||document.hidden||ticket!==serial)return
  try{
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
   wakeMixer()
   if(!buffer){
    const data=await load()
    if(!data||ticket!==serial)return
    buffer=await ctx.decodeAudioData(data.slice(0))
   }
   if(ticket!==serial||onCall||document.hidden||ctx.state!=='running')return
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer
   gain.gain.value=audio.paused ? .41 : .29
   source.connect(gain).connect(ctx.destination)
   source.onended=()=>{
    source.disconnect();gain.disconnect()
    if(active?.source===source)active=null
   }
   active={source,gain}
   source.start()
  }catch{stop()}
 }
 booth.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||e.buttons||onCall||document.hidden)return
  stop()
  const ticket=serial
  pending=setTimeout(()=>ring(ticket),115)
 })
 for(const name of ['pointerleave','pointerdown','pointercancel'])booth.addEventListener(name,stop)
 window.addEventListener('blur',stop)
 return {stop}
})()

async function pickUpLine(){
 const pending=loadingCall=new AbortController()
 try {
  connectCorner()
  soundscape.levels()
  const awake=ctx.resume()
  cradleSound(false)
  const squelchAt=ctx.currentTime+.16
  setBed(true)
  const response=await fetch('wire-'+(intercept+1)+'.mp3',{signal:pending.signal})
  if(!response.ok)throw Error('Call unavailable')
  const clip=await ctx.decodeAudioData(await response.arrayBuffer())
  await awake
  if(pending.signal.aborted||!onCall)return
  const source=ctx.createBufferSource()
  source.buffer=clip
  source.connect(ctx.destination)
  source.onended=()=>{source.disconnect();if(line===source){line=null;endWire()}}
  line=source
  // Skip the two simulated clicks already in the intros of calls 1–5.
  source.start(Math.max(ctx.currentTime,squelchAt),.135)
  loadingCall=null
  intercept=(intercept+1)%5
  try{sessionStorage.setItem('rr.wire.next',String(intercept))}catch{}
 }catch(err){
  if(!pending.signal.aborted){
   endWire(true);announce('Wiretap unavailable. Tap the phone to retry.')
  }
 }
}

function wireState(active){
 onCall=active
 $('phone').setAttribute('aria-pressed',String(active))
 $('phone').setAttribute('aria-label',active?'Hang up':'Listen to a wiretap')
}
function endWire(quiet=false){
 if(!onCall)return
 wireState(false)
 releaseLine()
 if(!quiet&&ctx&&!document.hidden){
  cradleSound(true)
 }
 soundscape.levels()
}
wireState(false)
bind('phone',()=>{
 boothBell.stop()
 if(onCall)return endWire()
 wireState(true)
 pickUpLine()
})
for(const ev of ['pointerdown','touchend','keydown'])document.addEventListener(ev,wakeMixer,true)
// Treat the tapes and Lab as long-form playback. Leave FX on their usual lifecycle.
function activeDeck(){
 return (location.hash==='#studio' && document.querySelector('#room028 audio')) || audio
}
function requestPlayback(){
 try{
  const session=navigator.audioSession
  if(session && session.type!=='playback')session.type='playback'
 }catch{}
}
let lastRecovery=-Infinity
function recoverBed(){
 if(!ctx || audio.paused || audio.ended || ctx.state==='closed')return
 requestPlayback()
 if(ctx.state==='suspended' && performance.now()-lastRecovery>1000){
  lastRecovery=performance.now()
  wakeMixer()
 }
}
function syncDeck(event){
 const deck=event.target
 if(deck!==audio && !deck.matches?.('#room028 audio'))return
 const running=!deck.paused&&!deck.ended
 if(!running && deck!==activeDeck())return
 if(running){
  requestPlayback()
  if(deck===audio)wakeMixer()
 }
 try{
  if(navigator.mediaSession)navigator.mediaSession.playbackState=running?'playing':'paused'
 }catch{}
}
for(const name of ['play','playing','pause','ended'])document.addEventListener(name,syncDeck,true)
if(navigator.mediaSession){
 for(const [name,handle] of Object.entries({
  play:()=>{
   const deck=activeDeck()
   if(!deck.src)return
   requestPlayback()
   if(deck===audio)wakeMixer()
   deck.play().catch(()=>{})
  },
  pause:()=>activeDeck().pause()
 })){
  try{navigator.mediaSession.setActionHandler(name,handle)}catch{}
 }
}
window.addEventListener('pageshow',recoverBed)
document.addEventListener('visibilitychange',recoverBed)
window.addEventListener('pagehide',()=>{boothBell.stop();endWire(true)})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){boothBell.stop();endWire(true)}
 else wakeMixer()
})
// Preserve focus for keyboard navigation, including on hybrid devices.
window.addEventListener('pointerdown',()=> $('street').classList.add('pointer-input'),true)
window.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey) $('street').classList.remove('pointer-input')
},true)

;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const svg=(parent,tag,attrs)=>{
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries({...attrs,'aria-hidden':true,'pointer-events':'none'}))n.setAttribute(k,v)
  parent.append(n);return n
 }
 const set=(n,k,v)=>{if(n.getAttribute(k)!==String(v))n.setAttribute(k,v)}
 const tr=(n,x)=>set(n,'transform',x)
 const d=(n,x)=>set(n,'d',x)
 const drip=svg($('wet028'),'path',{fill:'url(#dripGlass)',stroke:'none',d:'M0 0Q-1 4 -3 7C-6 14 6 14 3 7Z'})
 const ripple=svg($('wet028'),'ellipse',{cx:137,cy:218,fill:'none',stroke:'#dad7bf','stroke-width':1.5})
 const vapor=svg($('vapor028'),'g',{id:'winter-air',fill:'#cfcec1'})
 const wisps=[0,1].map(()=>svg(vapor,'path',{}))
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
 const lift=(t,len)=>Math.sin(Math.PI*clamp(t/len))**2
 function bill(t){
  const flutter=lift(t,2.9)*(.74+.26*Math.sin(7*t))
  motion028("bill",flutter)
 }
 function wires(t){
  const sway=lift(t,3.2)*Math.sin(2.8*t)
  motion028("wire",sway)
 }
 // The wind and the pointer share one pivot, with a smaller delayed turn at the eyelet.
 let breeze=0,arc=0,twist=0,shoeFrame=0
 function drawShoes(){
  const room=1-Math.abs(breeze)/8
  motion028('shoe0',breeze+room*arc,twist)
 }
 function swing(t){
  breeze=-2.508*ease(t/.40)*Math.exp(-.50*t)*ease((5.2-t)/1.55)*Math.sin(4.39*t)
  drawShoes()
 }
 function restShoes(){
  cancelAnimationFrame(shoeFrame)
  shoeFrame=arc=twist=0
  drawShoes()
 }
 function nudge(){
  if(shoeFrame||document.hidden||reduced.matches)return
  const start=performance.now()
  function drift(now){
   const t=(now-start)/1000
   if(t>=5.6||document.hidden||reduced.matches)return restShoes()
   const u=t-.08*(1-Math.exp(-t/.08))
   const fade=ease((5.6-t)/1.15)
   arc=6.35*Math.exp(-.79*u)*Math.sin(4.02*u)*fade
   const v=Math.max(0,u-.15)
   twist=2.65*ease(v/.16)*Math.exp(-.94*v)*Math.sin(4.55*v)*fade
   drawShoes()
   shoeFrame=requestAnimationFrame(drift)
  }
  shoeFrame=requestAnimationFrame(drift)
 }
 $('shoes').addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')nudge()})
 $('shoes').addEventListener('click',nudge)
 $('shoes').addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))nudge()})
 reduced.addEventListener('change',restShoes)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)restShoes()})
 // Same 7.6 second, two-breath cycle and CSS ease-in-out curve.
 const ribs=$('catBreath')
 let chestFrame=0,origin=0
 function breathe(){
  streetClock.cancel(chestFrame)
  if(reduced.matches){ribs.removeAttribute('transform');return}
  const pct=((performance.now()-origin)%7600)/76
  const [a,b,start,end]=pct<18?[0,18,0,.069]:pct<46?[18,46,.069,0]:pct<65?[46,65,0,.059]:[65,94,.059,0]
  const x=clamp((pct-a)/(b-a))
  let u=x
  for(let i=0;i<4;i++)u-=(u*(1.26+u*(-.78+.52*u))-x)/(1.26+u*(-1.56+1.56*u))
  const y=start+(end-start)*u*u*(3-2*u)
  tr(ribs,'scale(1 '+(1+y).toFixed(4)+')')
  chestFrame=streetClock.next(breathe,100)
 }
 window.addEventListener('street-ready',()=>{
  origin=performance.now()+720
  setTimeout(breathe,720)
  reduced.addEventListener('change',breathe)
 },{once:true})
 function water(t){
  const fall=clamp((t-1.5)/.33),size=ease(t/1.5)
  tr(drip,`translate(137 ${125+82*fall*fall}) scale(${size} ${size*(1+.3*fall)})`)
  set(drip,'opacity',fall===1?0:.58)
  const ring=clamp((t-1.83)/.52)
  set(ripple,'rx',3+12*ring);set(ripple,'ry',1+2*ring)
  set(ripple,'opacity',ring>0?.36*(1-ring):0)
 }
 function steam(t){
  wisps.forEach((w,i)=>{
   const u=clamp((t-i*1.37)/5.8)
   const x=133+31*i, y=1680-50*ease((u-.56)/.44)
   const h=28+104*ease(u/.91)
   const b=12*Math.sin(u*5.8+i),tip=8+25*u
   d(w,`M${x} ${y} C${x+b} ${y-h*.25} ${x+28+b} ${y-h*.36} ${x+12} ${y-h*.6} Q${x-5-b} ${y-h*.81} ${x+tip} ${y-h} Q${x+5-b} ${y-h*.81} ${x+20} ${y-h*.62} C${x+39+b} ${y-h*.36} ${x+b+3} ${y-h*.16} ${x} ${y}Z`)
   set(w,'opacity',.19*lift(u,1))
  })
 }
 let winter=false
 function light(){
  const date=new Date(),h=date.getHours()+date.getMinutes()/60
  const dark=variant==='night'||(variant!=='day'&&(h<6||h>=19))
  if(document.body.classList.contains('dark')!==dark)palette(dark)
  set(boothLight,"opacity",dark ? .88 : .49)
  winter=dark&&(date.getMonth()>=9||date.getMonth()<3)
  motion028("sun",h)
 }
 // A single playhead moves from the overhead wires down to the street.
 // The bend builds toward the tip while the root stays on the box.
 // One purr voice, with a short release even when the pointer crosses out and back.
 const pet=$('pet028')
 let hovering=false,held=false,expiry,voice,volume,decodedPet,release,gesture=0
 let responseFrame,elapsed=4,lastPet=0,restTime=0
 function answer(now){
  if(reduced.matches||document.hidden)return
  elapsed+=Math.min(.05,Math.max(0,(now-lastPet)/1000))
  lastPet=now
  tail(restTime)
  if(elapsed<3.6)responseFrame=requestAnimationFrame(answer)
 }
 function respond(){
  if(reduced.matches||elapsed<3.6)return
  elapsed=0;lastPet=performance.now()
  responseFrame=requestAnimationFrame(answer)
 }
 function petLevel(){
  if(!volume)return
  const t=ctx.currentTime,g=volume.gain,v=g.value
  g.cancelScheduledValues(t);g.setValueAtTime(v,t)
  g.linearRampToValueAtTime(audio.paused?.48:.29,t+.34)
 }
 function stopPet(){
  gesture++
  if(!voice)return
  const t=ctx.currentTime,g=volume.gain,v=g.value
  g.cancelScheduledValues(t);g.setValueAtTime(v,t)
  g.linearRampToValueAtTime(0,t+.42)
  const old=voice
  clearTimeout(release)
  release=setTimeout(()=>{if(old===voice){voice.stop();voice.disconnect();volume.disconnect();voice=volume=null}},480)
 }
 async function purr(){
  if(onCall||document.hidden)return
  const token=++gesture
  clearTimeout(release)
  try{
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
   wakeMixer()
   if(voice){petLevel();return}
   if(!decodedPet)decodedPet=fetch('purr.mp3').then(r=>{if(!r.ok)throw Error('Purr unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b))
   const sound=await decodedPet
   if(token!==gesture||document.hidden||onCall)return
   voice=ctx.createBufferSource();volume=ctx.createGain()
   voice.buffer=sound;voice.loop=true;volume.gain.value=0
   voice.connect(volume);volume.connect(ctx.destination)
   voice.start();petLevel()
  }catch{decodedPet=null}
 }
 function leavePet(){
  hovering=held=false;clearTimeout(expiry);stopPet()
 }
 pet.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||hovering||onCall)return
  hovering=true;respond();purr()
 })
 pet.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')leavePet()})
 bind('pet028',()=>{
  if(onCall)return
  respond();purr()
  if(!hovering){
   held=true;clearTimeout(expiry)
   expiry=setTimeout(leavePet,5500)
  }
 })
 document.addEventListener('pointerdown',e=>{if(e.target!==pet&&(held||hovering))leavePet()},true)
 for(const ev of ['play','pause','ended'])audio.addEventListener(ev,()=>{if(held||hovering)petLevel()})
 window.addEventListener('blur',leavePet)
 window.addEventListener('pagehide',leavePet)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leavePet()})
 reduced.addEventListener('change',()=>{cancelAnimationFrame(responseFrame);elapsed=4;tail(0)})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(responseFrame);elapsed=4;tail(restTime)}})
 function tail(t){
  restTime=t
  const greet=u=>pulse(u,.04,.69,1.61)-.30*pulse(u,1.21,1.85,2.56)+.105*pulse(u,2.06,2.58,3.32)

  // The turn starts higher up the tail and reaches the tip a moment later.
  const wave=u=>pulse(u,0,.49,1.08)-.22*pulse(u,.68,1.2,1.94)+.045*pulse(u,1.48,1.91,2.44)
  // Three articulated arcs, each with a delayed response, keep the tail length constant.
  const pts=[[316,277]]
  for(let j=0;j<12;j++){
   const u=j/11,reply=greet(elapsed-u*.19)
   const a=(14+41*u+(1+18*u*u)*wave(t-u*.17)*(1-Math.abs(reply))+(5+37*u)*reply)*Math.PI/180
   const [x,y]=pts[j]
   pts.push([x-14*Math.sin(a),y+14*Math.cos(a)])
  }
  const line=(offset,start,end)=>pts.slice(start,end).map(([x,y],i)=>{
   const [a,b]=pts[start+i+1]||pts[start+i-1]
   const z=(start+i===12?-1:1)*offset/14
   return (i?'L':'M')+(x+z*(b-y))+' '+(y-z*(a-x))
  }).join('')
  const shape=line(0,0,13)
  d($('tailFur'),shape);d($('tailShade'),shape)
  tr($('tailShade'),'translate(2 '+(37+5*wave(t)+5*greet(elapsed))+')')
  d($('tailSweep'),line(-13,0,12))
  d($('tailGlints'),line(-22,1,13))
  d($('tailInk'),line(26,0,12))
 }
 function pulse(t,a,b,c){return ease((t-a)/(b-a))*ease((c-t)/(c-b))}
 tail(0)
 function cat(t){
  tail(t-3.04)
  const reach=ease((t-.64)/1.06)*ease((2.93-t)/.82)
  const toes=ease((t-.83)/.8)*ease((2.88-t)/.7)
  const dx=-40*reach-9*toes,dy=-dx*.285
  set($('reach028'),'visibility',reach>0?'visible':'hidden');set($('reach028'),'opacity',ease(reach/.23))
  tr($('paw028'),'translate('+dx+' '+dy+') rotate('+(-4*toes)+' 186 249)')
  d($('forearm028'),'M'+(175+dx)+' '+(228+dy)+' Q207 217 263 209L267 242Q230 249 '+(184+dx)+' '+(272+dy)+'Z')
  const lean=ease((t-5.95)/.94)*ease((9.14-t)/1.05)
  const lick=pulse(t,6.89,7.15,7.46)+pulse(t,7.58,7.82,8.12)
  const dip=pulse(t,6.76,7.1,7.48)+pulse(t,7.48,7.79,8.2)
  set($('head028'),'visibility',lean>0?'visible':'hidden')
  tr($('nod028'),'translate('+(-6*lean)+' '+(-9*lean+2*dip)+') rotate('+(-10*lean-3*dip)+' 408 143)')
  d($('groom028'),lick>.01?'M331 169Q340 171 349 168Q345 '+(172+15*lick)+' '+(331-6*lick)+' '+(171+13*lick)+'Q325 177 331 169Z':'')
  const blink=Math.max(ease(t/.22)*ease((.84-t)/.47),ease((t-6.28)/.5)*ease((8.85-t)/.63))
  set($('catLids'),'opacity',ease(blink/.58))
  tr($('catLids'),'translate(0 '+(-9*(1-blink))+')')
  const u=t-5.38
  const flick= -15*ease(u/.12)*ease((.41-u)/.29)+2.3*ease((u-.33)/.11)*ease((.65-u)/.21)
  set($('earLift'),'visibility',Math.abs(flick)>.05?'visible':'hidden')
  tr($('earTurn'),'rotate('+flick+' 295 83)')
 }
 // A worn ballast briefly loses output. Keep the housing, sign and paper still.
 const boothLight=$('boothLight')
 let lampTimer,fluctuation,lampReady=false
 function scheduleLamp(first=false){
  clearTimeout(lampTimer)
  if(!lampReady||document.hidden||reduced.matches)return
  const delay=first ? 1700+Math.random()*750 : 11200+Math.random()*14200
  lampTimer=setTimeout(dipLamp,delay)
 }
 function dipLamp(){
  if(document.hidden||reduced.matches)return
  if(pairMoving()||shoeFrame||elapsed<3.6){
   lampTimer=setTimeout(dipLamp,1100+Math.random()*700)
   return
  }
  const dip=.23+Math.random()*.15
  const echo=Math.random()<.43 ? dip*.37 : .032
  const points=[[0,1],[.1,1-dip],[.18,1-dip*.87],[.4,.97],[.61,.985],[.7,1-echo],[1,1]]
  fluctuation=$('lampOutput').animate(points.map(([offset,opacity])=>({offset,opacity,easing:'ease-in-out'})),{duration:440+Math.random()*180})
  scheduleLamp()
 }
 function resetLamp(){
  fluctuation?.cancel()
  scheduleLamp(true)
 }
 window.addEventListener('street-ready',()=>{lampReady=true;resetLamp()},{once:true})
 document.addEventListener('visibilitychange',resetLamp)
 reduced.addEventListener('change',resetLamp)
 const cues=[
  [cat,9.45,.85],
  [wires,3.2,.32],[swing,5.4,.45],[bill,2.9,4.02],
  [steam,7.4,0]
 ]
 let fastCue=0,index=0,t=-1.15,previous=performance.now(),timer,raf
 let rotation=0,turning=false,breath=0
 const pairMoving=()=>$('street').hasAttribute('data-pair-moving')
 function tick(){
  clearTimeout(timer);streetClock.cancel(raf);cancelAnimationFrame(fastCue)
  const now=performance.now(),dt=Math.max(0,(now-previous)/1000);previous=now
  if(document.hidden||reduced.matches)return
  const running=code==='033'&&!audio.paused&&!audio.ended&&!audio.seeking&&audio.readyState>=3
  if(running&&turning){
   rotation=(rotation+Math.min(.1,dt)*43)%360
   motion028("reels",rotation)
  }
  turning=running
  let wait=0
  if(pairMoving()){
   wait=Infinity
  }else if(breath>0){
   breath=Math.max(0,breath-dt)
  }else{
   const [fn,length,pause]=cues[index]
   if(fn===swing&&t<0&&t+dt>=0)soundscape.wind()
   t+=fn===cat&&t>=0?Math.min(dt,.085):dt
   if(t<0)wait=-t
   else{
    fn(Math.min(length,t))
    if(t>=length){
     index++
     if(cues[index]?.[0]===steam&&!winter)index++
     if(index===cues.length){
      index=0;t=-(winter?32:35.32)-Math.random()*35
     }else t=-pause
    }
   }
  }
  if(!wait&&index===0&&t>5.3&&t<6.05)fastCue=requestAnimationFrame(tick)
  else if(running||wait<.03)raf=streetClock.next(tick)
  else if(Number.isFinite(wait))timer=setTimeout(tick,wait*1000)
 }
 function resume(){
  previous=performance.now();tick()
 }
 function reset(){
  light()
  if(reduced.matches){
   for(const [fn,len] of cues)fn(len)
   turning=false;index=0;t=-1.15
  }
  resume()
 }
 $('street').addEventListener('pair-motion',()=>{
  if(!pairMoving())breath=.48
  resume()
 })
 for(const name of ['playing','pause','waiting','ended','emptied','seeking','seeked','error'])audio.addEventListener(name,tick)
 document.addEventListener('visibilitychange',reset)
 reduced.addEventListener('change',reset)
 setInterval(()=>{if(!document.hidden)light()},60000)
 wet028(drip,ripple,vapor);water(2.5);steam(7.4);window.addEventListener('street-ready',reset,{once:true})
 // Keep the fall and ripple unchanged. Only shorten the rest between drops.
 let liquidFrame,liquidTimer,cycleStart=performance.now(),period=3850
 let fastDrop=0
 function liquid(){
  streetClock.cancel(liquidFrame);cancelAnimationFrame(fastDrop);clearTimeout(liquidTimer)
  if(document.hidden)return
  if(reduced.matches){water(1.3);return}
  const active=current===4&&!audio.paused&&!audio.ended&&!audio.error&&!audio.seeking&&audio.readyState>=3
  const now=performance.now(),next=active?3200:3850,rest=2350
  let elapsed=(now-cycleStart)%period
  if(period!==next&&elapsed>rest)elapsed=rest+(elapsed-rest)*(next-rest)/(period-rest)
  period=next
  cycleStart=now-elapsed
  water(elapsed/1000)
  if(elapsed>=rest)liquidTimer=setTimeout(liquid,period-elapsed+1)
  else if(elapsed>=1470&&elapsed<1830)fastDrop=requestAnimationFrame(liquid)
  else liquidFrame=streetClock.next(liquid,elapsed<1380?100:50)
 }
 for(const ev of ['playing','canplay','pause','ended','error','seeking','seeked','waiting','emptied','loadstart'])audio.addEventListener(ev,liquid)
 document.addEventListener('visibilitychange',liquid)
 reduced.addEventListener('change',liquid)
 liquid()

})()

;(()=>{
 const street=$('street'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const hand=$('Walking_figure_LED_array'),levels=$('crosswalk-levels')
 const ns=street.namespaceURI
 const make=(tag,attr)=>{
  const n=document.createElementNS(ns,tag)
  for(const [k,v] of Object.entries(attr))n.setAttribute(k,v)
  return n
 }
 // Side-on walk. The near hand carries the radio by its handle.
 const cap=['..####','.######','.##########','.######','..######','..#####','..####']
 const jacket=['...####','..######','.#######','.#######','#######','#######','######','######','#####','#####','####']
 const radio=[
  '.....#####.....',
  '.....#...#.....',
  '###############',
  '##...#####...##',
  '#.....#.#.....#',
  '#..#..###..#..#',
  '#.....#.#.....#',
  '##...#####...##',
  '###############'
 ]
 function pose(rise,k1,a1,heel1,k2,a2,heel2){
  const cells=new Set()
  function row(bits,x,y){
   for(let i=0;i<bits.length;i++)if(bits[i]==='#')cells.add(y*32+x+i)
  }
  function limb(x,y,u,v){
   const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
   for(let j=0;j<=n;j++){
    const a=Math.round(x+(u-x)*j/n),b=Math.round(y+(v-y)*j/n)
    row('###',a-1,b);row('###',a-1,b+1)
   }
  }
  function leg(x,[k,y],[a,b],heel){
   limb(x,17-rise,k,y);limb(k,y,a,b)
   if(heel==='toe'){
    row('###',a-1,b);row('####',a,b+1);row('###',a+2,b+2)
   }else{
    row('#####',a-1,b+1);row('######',a-1,b+2)
   }
  }
  leg(11,k1,a1,heel1);leg(13,k2,a2,heel2)
  cap.forEach((r,y)=>row(r,13,y+1-rise))
  jacket.forEach((r,y)=>row(r,9,y+7-rise))
  limb(14,9-rise,16,12-rise)
  row('####',16,12-rise)

  return cells
 }
 function frame(cells,arm,up){
  cells=new Set(cells)
  for(const [x,y] of arm)for(let dx=-1;dx<=1;dx++)cells.add(y*32+x+dx)
  // The cabinet is in front of the swinging arm and leading thigh.
  radio.forEach((r,j)=>{
   const y=j+12-up
   if(j<2)return
   for(let x=0;x<r.length;x++){
    const k=y*32+11+x
    if(r[x]==='#')cells.add(k)
    else cells.delete(k)
   }
  })
  for(const x of [16,20])cells.add((13-up)*32+x)
  let d=''
  for(const p of cells)d+='M'+(227+(p%32)*2)+' '+(415+(p>>5)*2)+'h1.75v1.75h-1.75Z'
  return d
 }
 const gait=[
  pose(0,[7,22],[2,24],'toe',[18,21],[22,25]),
  pose(0,[9,22],[4,24],'toe',[17,21],[20,25]),
  pose(0,[10,22],[6,23],'toe',[16,22],[18,25]),
  pose(1,[13,21],[9,23],'toe',[15,22],[16,25]),
  pose(1,[12,21],[14,25],null,[16,21],[12,23],'toe'),
  pose(1,[11,21],[11,25],null,[18,20],[15,23],'toe'),
  pose(1,[10,21],[8,25],null,[18,20],[18,24]),
  pose(0,[9,22],[5,25],'toe',[18,21],[20,25])
 ]
 const steps=Array.from({length:16},(_,i)=>{
  const swing=Math.cos(i*Math.PI/8)
  const up=i%8>=3&&i%8<=6?1:0
  const arm=[]
  for(let j=0;j<=9;j++){
   const x=j<5?12-(1+4*swing)*j/5:11-4*swing+(.42-1.08*swing)*(j-5)
   arm.push([Math.round(x),8+j-up])
  }
  return frame(gait[i%8],arm,up)
 })
 const idle=steps[0]
 const walk=make('path',{id:'crosswalk-walk',d:idle,fill:'#64e5ae','pointer-events':'none','aria-hidden':'true'})
 hand.after(walk)
 let previousPose=idle,grooveFrame=0
 function groove(){
  grooveFrame=0
  const moving=!reduce.matches&&!document.hidden&&!audio.paused&&!audio.ended&&!audio.seeking&&audio.readyState>=2&&street.dataset.crossing==='walk'
  let path=idle
  if(moving){
   const [offset,,bpm]=beats[current][6][chapter()]
   const beat=Math.max(0,audio.currentTime-offset)*(bpm||80)/60
   path=steps[Math.floor((beat%2)*8)]
   grooveFrame=requestAnimationFrame(groove)
  }
  if(previousPose!==path){walk.setAttribute('d',path);previousPose=path}
 }
 function refreshPose(){
  cancelAnimationFrame(grooveFrame)
  groove()
 }
 for(const event of ['playing','pause','seeking','seeked','ended','emptied'])audio.addEventListener(event,refreshPose)
 const phases=[
  [5000,2,0,'walk'],[9000,2,0,'clear'],[12000,1,0,'stop'],[13250,0,0,'stop'],
  [22250,0,2,'stop'],[25250,0,1,'stop'],[26500,0,0,'stop']
 ]
 let epoch=0;window.runCrossing=()=>{epoch=performance.now();sync()}
 let timer
 function sync(){
  clearTimeout(timer)
  if(!epoch||document.hidden){cancelAnimationFrame(grooveFrame);return}
  const t=reduce.matches?15000:(performance.now()-epoch)%26500
  const [end,a,b,ped]=phases.find(row=>t<row[0])
  signal028(a,b);soundscape.relay(a,b)
  const display=ped!=='walk'&&levels.hasAttribute('d')?'levels':ped
  levels.style.display=display==='levels'?'':'none'
  street.dataset.crossing=display
  refreshPose()
  // Both crossing figures use the same clock. The stride continues through each dark interval.
  const phase=t%1000,lit=phase<550
  hand.setAttribute('visibility',display==='stop'||(display==='clear'&&lit)?'visible':'hidden')
  walk.style.display=display==='walk'&&lit?'':'none'
  const flashing=display==='walk'||display==='clear'
  const next=flashing?Math.min(end-t,(lit?550:1000)-phase):end-t
  if(!reduce.matches)timer=setTimeout(sync,Math.ceil(next)+1)
 }
 // Rendering the meter already toggles the original hand when audio starts or stops.
 new MutationObserver(sync).observe(hand,{attributes:true,attributeFilter:['style']})
 reduce.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 sync()
})()

