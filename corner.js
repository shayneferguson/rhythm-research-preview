let draft=''
function dismissOutside(panel,close){
 // Native backdrops target their dialog. Require both ends of the gesture outside.
 let outside=false
 function background(e){
  if(panel.id==='dial')return e.target===panel||e.target.classList.contains('instrument')
  if(e.target!==panel)return false
  const r=panel.getBoundingClientRect()
  return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
 }
 panel.addEventListener('pointerdown',e=>{outside=e.isPrimary&&e.button===0&&background(e)},true)
 panel.addEventListener('pointercancel',()=>{outside=false})
 panel.addEventListener('close',()=>{outside=false})
 panel.addEventListener('click',e=>{
  const dismiss=outside&&background(e)
  outside=false
  if(dismiss&&panel.open)close()
 })
}
function show(id,reply=false){
 const panel=$(id==='mail'?'letter':'paper')
 if(id==='mail') $('note').placeholder=reply?'Tell me about your project. Include a beat title or demo link if you have one.':'Send a message…'
 if(id==='mail'&&(!$('subject').value||$('subject').value===draft)){
  draft=reply?'Box 028 — Production enquiry':audio.currentSrc&&audio.currentTime>0?'Rhythm Research — '+beats[current][6][chapter()][1]:'Rhythm Research'
  $('subject').value=draft
 }
 document.body.classList.add(id)
 panel.showModal()
  soundscape.action(id==='mail'?'mailIn':'pressIn',id==='mail'?-.4:.44)
}
for(const id of ['mail','news']){
 const box=$(id)
 box.onclick=()=>show(id)
 box.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)show(id)}}
 const panel=$(id==='mail'?'letter':'paper')
 panel.onclose=()=>document.body.classList.remove(id)
  panel.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))soundscape.action(id==='mail'?'mailOut':'pressOut',id==='mail'?-.4:.44)})
 panel.querySelector('.close').onclick=()=>panel.close()
 dismissOutside(panel,()=>panel.close())
}
$('write').onclick=()=>{$('paper').close();show('mail',true)}
$('letter').querySelector('form').onsubmit=e=>{
 e.preventDefault()
 location.href='mailto:pullinplastic@gmail.com?subject='+encodeURIComponent($('subject').value)+'&body='+encodeURIComponent($('note').value)
}
function fit(){
 const {width:w,height:h}=$('street').getBoundingClientRect()
 const height=Math.max(1760,1080*h/w),width=height*w/h
 $('street').setAttribute('viewBox',[534-width/2,Math.max(-550,(1760-height)*.49),width,height].join(' '))
}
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
 for(let k of ['fill','stroke'])for(let el of document.querySelectorAll('[data-'+k+']'))el.setAttribute(k,el.dataset[k].split(' ')[+on])
 document.querySelector('[name=theme-color]').content=on?'#414846':'#eee9d9'
}
const variant=new URLSearchParams(location.search).get('time')
const hour=new Date().getHours()
palette(variant==='night'||(variant!=='day'&&(hour<6||hour>=19)))
const programs={
 '033':['Side B',[[0,7],[2,3],[1,3],[0,10]]],
 '516':['Night bus',[[1,6],[2,2],[0,4],[2,8]]],
 '808':['On the dial',[[2,0],[0,6],[1,2],[2,9]]],
 '000':['Operator',[[0,7]]],
 'kicks':['Sneakers under the Chandelier',[[2,3]]]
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
bind('flyer',()=>program('516'))
let digits=''
const dial=$('dial')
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
  ctx.createMediaElementSource(audio).connect(gain)
  musicGain=gain
 }
 wakeMixer()
}
const soundscape=(()=>{
 const clips={"pressIn": [0.075, 1.47], "pressOut": [1.62, 1.17], "mailIn": [2.865, 1.18], "mailOut": [4.12, 0.88], "paper": [5.075, 0.92], "relay": [6.07, 0.51], "push": [6.655, 0.51], "tape": [7.24, 1.37], "needle": [8.685, 1.23], "water": [9.99, 1.6], "birds": [11.665, 3.13], "wind": [14.87, 5.1], "air": [20.045, 8.27], "car": [28.39, 6.67], "subway": [35.135, 8.07], "horn": [43.28, 5.77], "dog": [49.125, 3.05], "cart": [52.25, 5.48], "skate": [57.805, 7.57], "stereo": [65.45, 7.09], "dispatch": [72.615, 4.6]}
 const tour=new URLSearchParams(location.search).get('listen')==='tour'
 const url='street-audio.mp3?v=01'
 const fetchClips=()=>fetch(url).then(r=>{if(!r.ok)throw Error('Street audio unavailable');return r.arrayBuffer()})
 let preload=fetchClips().catch(()=>null)
 const day=['car','birds','subway','car','skate','birds','car','subway']
 const night=['car','skate','dog','subway','stereo','horn','cart','dispatch']
 const sample=['skate','birds','car','subway','dog','cart','horn','dispatch','stereo','wind']
 let decoded,loading,air,background,objects,started=false,enabled=true,timer,step=0,lastLight,quietUntil=0,active=null,physical=null,scheduled=0,late=false,finished=false
 const $street=$('street')
 const playing=()=>!audio.paused&&!audio.ended
 const afterMidnight=()=>variant==='night'||(variant!=='day'&&new Date().getHours()<6)
 const blocked=()=>document.hidden||!!document.querySelector('dialog[open]')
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
  fade(objects,document.hidden||dial.open?0:song? .72:1)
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
  if(!started||document.hidden||dial.open)return
  const ticket=++scheduled
  hush()
  end(physical);physical=null
  const run=()=>{
   if(ticket!==scheduled||dial.open||document.hidden||!decoded)return
   physical=move(name,objects,pan)
   quietUntil=clock()+clips[name][1]+.7
  }
  if(decoded)run()
  else loading?.then(run)
 }
 function intro(name){
  if(!musicGain||!audio.paused)return
  const g=musicGain.gain,t=clock()
  g.cancelScheduledValues(t);g.setValueAtTime(.001,t)
  g.setValueAtTime(.001,t+(name==='water'? .24:name==='tape'? .19:.045))
  g.linearRampToValueAtTime(1,t+(name==='water'? .67:name==='tape'? .48:.17))
 }
 function pickup(){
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
 function interact(e){
  const target=e.target.closest('#street')
  if(!target)return
  const hot=e.target.closest('.hit,.box')
  if(!hot){
   const sky=e.target.closest('#Sky,#Night_Sky')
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
   if(current!==3||audio.paused||queue)action('birds',-.56)
  }else if(a==='toggle'||a==='ig'||a==='ask')action('push',-.04)
  else if(['0','1','2'].includes(a)||hot.id==='shoes'||hot.id==='flyer'){
   if(!audio.paused&&current===Number(a)&&!queue)return
   action('needle');intro('needle')
  }
 }
 const skies=document.querySelectorAll('#Sky,#Night_Sky')
 for(const layer of skies){
  layer.setAttribute('role','button');layer.setAttribute('aria-label','Street ambience')
  layer.setAttribute('tabindex','0');layer.setAttribute('aria-pressed','false')
 }
 for(const ev of ['click','keydown'])document.addEventListener(ev,interact,true)
 for(const ev of ['playing','pause','ended','play','error'])audio.addEventListener(ev,levels)
 for(const panel of document.querySelectorAll('dialog'))panel.addEventListener('close',levels)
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

// One quarter per off-hook session. The coin can exit through only one chute.
const coinChute=(()=>{
 const clips=new Map()
 let node,paidAt=Infinity,misses=0
 function render(kind){
  if(clips.has(kind))return clips.get(kind)
  const rate=ctx.sampleRate
  const buf=ctx.createBuffer(1,Math.ceil(rate*({drop:.81,box:.46,tray:.59})[kind]),rate)
  const y=buf.getChannelData(0)
  let seed=1928
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
  function noise(at,len,level,lo,hi){
   let fast=0,slow=0
   const a=1-Math.exp(-6.283*hi/rate),b=1-Math.exp(-6.283*lo/rate)
   for(let j=0;j<len*rate;j++){
    fast+=a*(rand()-fast);slow+=b*(fast-slow)
    const x=j/(len*rate)
    y[Math.round(rate*at)+j]+=level*(fast-slow)*Math.sin(Math.PI*x)*(.84+.16*Math.sin(33*x))
   }
  }
  function strike(at,v,f,ring,metal){
   const k=Math.round(at*rate)
   for(let j=0;j<rate*.21&&j+k<y.length;j++){
    const t=j/rate,w=t*2*Math.PI*f
    const edge=Math.sin(w)+.52*Math.sin(1.704*w)+.23*Math.sin(2.37*w)
    const body=Math.sin(2*Math.PI*488*t)+.65*Math.sin(2*Math.PI*817*t)
    y[k+j]+=v*Math.min(1,3500*t)*(rand()*1.4*Math.exp(-530*t)+metal*edge*Math.exp(-t/ring)+(1-metal)*body*Math.exp(-87*t))
   }
  }
  if(kind==='drop'){
   strike(.004,.029,2310,.016,.63)
   noise(.009,.138,.048,1580,7500)
   strike(.149,.059,3130,.026,.78)
   strike(.242,.049,2187,.022,.64)
   noise(.265,.087,.021,570,3450)
   strike(.368,.081,1470,.015,.26)
   strike(.406,.025,1810,.011,.48)
   strike(.546,.029,1270,.009,.36)
   noise(.559,.24,.033,480,3100)
  }else if(kind==='box'){
   strike(.002,.051,1270,.009,.22)
   noise(.035,.079,.029,620,3300)
   strike(.128,.059,1940,.012,.48)
   strike(.154,.041,2860,.015,.69)
   strike(.201,.022,2680,.011,.58)
  }else{
   noise(.003,.095,.033,820,4600)
   strike(.103,.055,1670,.022,.49)
   strike(.19,.062,2890,.034,.8)
   strike(.279,.034,3190,.026,.8)
   strike(.326,.019,2830,.018,.64)
   strike(.354,.011,2470,.01,.57)
  }
  for(let j=y.length-1;j>=0;j--){
   y[j]+=.14*(y[j-Math.round(rate*.009)]||0)+.062*(y[j-Math.round(rate*.024)]||0)
  }
  clips.set(kind,buf);return buf
 }
 function stop(){
  if(!node)return
  const t=ctx.currentTime
  node.g.gain.setTargetAtTime(0,t,.003);node.s.stop(t+.018);node=null
 }
 function play(kind,delay){
  stop()
  const s=ctx.createBufferSource(),g=ctx.createGain()
  s.buffer=render(kind)
  s.connect(g).connect(ctx.destination)
  s.onended=()=>{s.disconnect();g.disconnect();if(node?.s===s)node=null}
  const t=ctx.currentTime+delay
  node={s,g};s.start(t);return t
 }
 return {
  insert(){const t=play('drop',.219);paidAt=t+.37;return t+.73},
  wrong(){
   if(ctx&&ctx.currentTime>=paidAt&&misses++%3===0){
    paidAt=Infinity;play('tray',.155)
   }
  },
  hang(){
   const paid=ctx&&ctx.currentTime>=paidAt
   paidAt=Infinity;stop()
   return paid
  },
  collect(){if(!document.hidden)play('box',.209)},
  hide(){paidAt=Infinity;stop()}
 }
})()

async function pickUpLine(){
 const pending=loadingCall=new AbortController()
 try {
  connectCorner()
  soundscape.levels()
  const awake=ctx.resume()
  cradleSound(false)
  const squelchAt=coinChute.insert()
  setBed(true)
  const response=await fetch('wire-'+(intercept+1)+'.mp3',{signal:pending.signal})
  if(!response.ok)throw Error('Call unavailable')
  const clip=await ctx.decodeAudioData(await response.arrayBuffer())
  await awake
  if(pending.signal.aborted||!dial.open||returning)return
  const source=ctx.createBufferSource()
  source.buffer=clip
  source.connect(ctx.destination)
  source.onended=()=>{source.disconnect();if(line===source)line=null}
  line=source
  // Skip the two simulated clicks already in the intros of calls 1–5.
  source.start(Math.max(ctx.currentTime,squelchAt),.135)
  loadingCall=null
  intercept=(intercept+1)%5
  try{sessionStorage.setItem('rr.wire.next',String(intercept))}catch{}
 }catch(err){
  if(!pending.signal.aborted){
   releaseLine()
   $('call-status').textContent='Line busy. Hang up and try again.'
  }
 }
}
// Short DTMF pulse plus a quiet switch contact. Separate from the tape fader.
const keyBuffers=new Map()
let lastTone=null
function soundKey(k){
 if(!ctx||ctx.state==='closed'||returning||!dial.open)return
 const slot='123456789*0#'.indexOf(k)
 if(slot<0)return
 wakeMixer()
 if(!keyBuffers.has(k)){
  const row=[697,770,852,941][Math.floor(slot/3)],col=[1209,1336,1477][slot%3]
  const rate=ctx.sampleRate,clip=ctx.createBuffer(1,Math.ceil(.131*rate),rate)
  const samples=clip.getChannelData(0)
  for(let i=0;i<samples.length;i++){
   const t=i/rate,phase=2*Math.PI*t
   const env=Math.max(0,Math.min(1,(t-.006)/.005,(.107-t)/.012))
   const contact=u=>u<0?0:Math.exp(-225*u)*(.061*Math.sin(2*Math.PI*478*u)+.033*Math.sin(2*Math.PI*2210*u))
   samples[i]=env*(.048*Math.sin(row*phase)+.057*Math.sin(col*phase))+contact(t)+.52*contact(t-.106)
  }
  keyBuffers.set(k,clip)
 }
 const t=ctx.currentTime
 if(lastTone){
  lastTone.gain.gain.linearRampToValueAtTime(0,t+.004)
  lastTone.source.stop(t+.005)
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=keyBuffers.get(k)
 gain.gain.setValueAtTime(1,t)
 source.connect(gain).connect(ctx.destination)
 source.onended=()=>{
  source.disconnect();gain.disconnect()
  if(lastTone?.source===source)lastTone=null
 }
 lastTone={source,gain}
 source.start(t)
}

for(const ev of ['pointerdown','touchend','keydown'])document.addEventListener(ev,wakeMixer,true)
audio.addEventListener('play',wakeMixer)
window.addEventListener('pagehide',()=>{coinChute.hide();releaseLine()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){coinChute.hide();releaseLine()}
 else wakeMixer()
})
function key(k,sound=true){if(returning)return;cutLine();if(sound)soundKey(k);$('call-status').textContent='';
 if(k==='*')digits=digits.slice(0,-1)
 else if(k==='#')digits=''
 else digits+=k
 dial.classList.toggle('dialing',digits.length>0)
 $('digits').textContent=digits.padEnd(3,'–').split('').join(' ')
 if(digits.length===3){
  if(digits==='028')digits='033'
  if(programs[digits]){const number=digits;hangUp(()=>program(number))}
  else{coinChute.wrong();$('call-status').textContent='Line busy.';digits=''}
 }
}
for(let k of '123456789*0#'){
 const b=document.createElement('button');b.textContent=k;if(k==='*'||k==='#')b.setAttribute('aria-label',k==='*'?'Delete last digit':'Clear number');let sounded=false
 b.onpointerdown=e=>{
  if(e.button!==0||returning)return
  cutLine();soundKey(k);sounded=true
 }
 b.onpointercancel=()=>{sounded=false}
 b.onclick=e=>{key(k,!sounded||e.detail===0);sounded=false}
 $('keys').append(b)
}
dial.onkeydown=e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;if(/^[0-9*#]$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('*')}
let returning=false,position=0,receiverFrame=0
const reducedPhone=matchMedia('(prefers-reduced-motion:reduce)')
const handset=$('dialHandset'),hook=$('dialHook'),flex=$('flex').children
let reach=200,wideCall=false
function measureCord(){
 const box=handset.ownerSVGElement.getBoundingClientRect()
 wideCall=window.innerWidth>=768 && window.innerWidth>=dial.offsetWidth*1.92
 dial.style.translate=wideCall?'34% 0':''
 if(wideCall)reach=64
 else if(box.width)reach=150+box.left*170/box.width
}
function receiver(p){
 position=p
 $('dialTips').style.opacity=Math.max(0,1-p*5)
 const lift=1-(1-p)**3
 const pull=p*p
 const x=98-18*lift-reach*pull,y=wideCall?401-69*lift+14*pull:401-85*lift-75*pull
 handset.setAttribute('transform','translate('+(x-85)+' '+(y-401)+') rotate('+(-16*lift)+' 85 401)')
 for(const arm of [hook,$('dialTips')])arm.setAttribute('transform','translate(0 '+(-4*Math.min(1,lift*2))+')')
 // The socket is at (98,399) in handset space, just inside the lower cap.
 const angle=-16*lift*Math.PI/180
 const socketX=x+13*Math.cos(angle)+2*Math.sin(angle)
 const socketY=y+13*Math.sin(angle)-2*Math.cos(angle)
 const start='M'+socketX+' '+socketY+' C'
 const d=wideCall
  ? start+(socketX-44+42*p)+' '+(471-12*pull)+' '+(187-75*p)+' '+(467+2*pull)+' 114 401'
  : start+(socketX-44+66*p)+' '+(471-122*pull)+' '+(187-51*p)+' '+(467-18*pull)+' 114 401'
 for(const wire of flex)wire.setAttribute('d',d)
}
function moveReceiver(target,finish){
 cancelAnimationFrame(receiverFrame)
 const start=position,duration=(target?610:370)*Math.abs(target-start)
 let begin
 function step(t){
  if(begin===undefined)begin=t
  const q=duration&&!reducedPhone.matches?Math.min(1,Math.max(0,(t-begin)/duration)):1
  receiver(start+(target-start)*q*q*(3-2*q))
  if(q<1)receiverFrame=requestAnimationFrame(step)
  else if(finish)finish()
 }
 step(performance.now())
}
function hangUp(after){
 if(returning||!dial.open)return
 returning=true
 const collect=coinChute.hang()
 releaseLine()
 moveReceiver(0,()=>{
  cradleSound(true)
  if(collect)coinChute.collect()
  dial.close()
  document.body.classList.remove('offhook')
  returning=false
  if(after)after()
 })
}
// Keep the lifted receiver and cord clickable as part of the phone, even beyond the dialog bounds.
for(const shape of dial.querySelectorAll('.instrument svg :is(path,rect,circle,ellipse,polygon,text,line,polyline)')){
 shape.style.pointerEvents='visiblePainted'
}
dismissOutside(dial,()=>hangUp())
dial.addEventListener('cancel',e=>{e.preventDefault();hangUp()})
dial.addEventListener('close',()=>{
 if(dial.open)return
 releaseLine()
 cancelAnimationFrame(receiverFrame)
 returning=false;document.body.classList.remove('offhook')
})
window.addEventListener('resize',()=>{if(dial.open){measureCord();receiver(position)}})
dial.querySelector('.close').onclick=()=>hangUp()
bind('phone',()=>{
 if(dial.open)return
 key('#',false);$('call-status').textContent=''
 dial.showModal()
 pickUpLine()
 document.body.classList.add('offhook')
 measureCord();receiver(0);moveReceiver(1)
})
// Preserve focus for keyboard navigation, including on hybrid devices.
window.addEventListener('pointerdown',()=> $('street').classList.add('pointer-input'),true)
window.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey) $('street').classList.remove('pointer-input')
},true)

const previewPanel=new URLSearchParams(location.search).get('open')
if(['phone','mail','news'].includes(previewPanel)){ $('street').classList.add('pointer-input'); $(previewPanel).dispatchEvent(new MouseEvent('click')) }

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
 const base=n=>n.getAttribute('transform')||''
 const floor=$('Late_shadows'),wire=$('Lines').children
 const flyer=$('Torn_bill'),sheet=flyer.firstElementChild,flat=sheet.getAttribute('d')
 const curl=svg(flyer,'path',{fill:'#b8ad93',stroke:'#242522','stroke-width':1.2})
 const paper=$('Newspaper'),paperBase=base(paper)
 const edge=svg(paper,'path',{fill:'#c7bda4',stroke:'#393930','stroke-width':1})
 const shoes=[$('High_top_rear'),$('High_top_front')],anchors=shoes.map(base)
 const strings=Array.from($('Tied_laces').children)
 const cords=[...$('Payphone').querySelectorAll('path[d^="M98 402C50 565"]')]
 const eyes=[0,1].map(i=>$('Pigeon_'+i).lastElementChild)
 const drip=svg($('Hydrant'),'path',{fill:'#dddcc8',stroke:'#343630','stroke-width':1.25,d:'M0 0Q-1 4 -3 7C-6 14 6 14 3 7Z'})
 const ripple=svg($('Hydrant'),'ellipse',{cx:137,cy:218,fill:'none',stroke:'#dad7bf','stroke-width':1.5})
 const vapor=svg($('Night_Late_shadows').parentNode,'g',{id:'winter-air',fill:'#cfcec1'})
 const wisps=[0,1].map(()=>svg(vapor,'path',{}))
 const hubs=[49,131].map(x=>{
  const group=svg($('Side_B'),'g',{})
  const first=$('Tooth'+x+'_0')
  first.before(group)
  for(let i=0;i<6;i++)group.append($('Tooth'+x+'_'+i))
  return group
 })
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
 const lift=(t,len)=>Math.sin(Math.PI*clamp(t/len))**2
 function bill(t){
  const flutter=lift(t,2.9)*(.74+.26*Math.sin(7*t))
  const tipX=8+7*flutter,tipY=122-11*flutter
  d(sheet,flutter<.001?flat:`M0 0C6 7 57 10 74 4L75 114L70 116L65 113L61 119L49 116L42 121L29 118L21 119L14 114L${tipX} ${tipY}L${3+4*flutter} ${119-7*flutter}L1 101Z`)
  set($('billFold'),'opacity',.35*(1-clamp(flutter*8)))
  d(curl,flutter<.01?'':`M1 101Q${1+flutter*6} ${120-10*flutter} ${tipX} ${tipY}L14 114Z`)
  set(curl,'opacity',clamp(flutter*4))
 }
 function press(t){
  const page=lift(t,2.8)*(.7+.3*Math.sin(6*t))
  tr(paper,paperBase+` rotate(${-1.1*page} 8 17)`)
  d(edge,page<.01?'':`M139 126Q${139-3*page} ${149-10*page} 118 150Q${132-8*page} ${143-12*page} 139 126Z`)
  set(edge,'opacity',clamp(page*2))
 }
 function wires(t){
  const sway=lift(t,3.2)*Math.sin(2.8*t)
  d(wire[1],`M-1250 197Q-200 ${358+6*sway} 830 114Q1730 ${302+8*sway} 2400 88`)
  d(wire[2],`M-1220 261Q-210 ${371+5*sway} 825 131Q1820 ${305+10*sway} 2460 160`)
  // Local wire displacement at the knot. Each shoe and its lace share a pivot.
  tr($('Sneakers'),`translate(0 ${1.13*sway})`)
 }
 function swing(t){
  for(let i=0;i<2;i++){
   const u=Math.max(0,t-i*.13)
   const phase=u*(i?3.49:4.39)
   const wind=ease(u/.40)*Math.exp(-.50*u)*ease((5.2-u)/1.55)
   const angle=-(i?3.0:3.8)*wind*Math.sin(phase)
   const turn=i?`rotate(${angle} 953.6 153.3)`:`rotate(${angle} 937.9 152.2)`
   const lag=wind*(1.3*Math.sin(phase-.85)-angle*.35)
   const hinge=i?'954 319':'938 228'
   tr(shoes[i],turn+' '+`rotate(${lag} ${hinge}) `+anchors[i])
   if(i===1)tr($('Long_lace'),turn)
   for(const lace of strings.slice(i*2,i*2+2))tr(lace,turn)
  }
 }
 function water(t){
  const fall=clamp((t-1.5)/.33),size=ease(t/1.5)
  tr(drip,`translate(137 ${125+82*fall*fall}) scale(${size} ${size*(1+.3*fall)})`)
  set(drip,'opacity',fall===1?0:.88)
  const ring=clamp((t-1.83)/.52)
  set(ripple,'rx',3+12*ring);set(ripple,'ry',1+2*ring)
  set(ripple,'opacity',ring>0?.6*(1-ring):0)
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
 function settle(t){
  const swing=23*Math.sin(7.6*t)*Math.exp(-1.58*t)*ease((3.6-t)/.6)
  for(const c of cords)d(c,`M98 402C${50+swing} 565 ${194+swing} 555 114 401`)
 }
 function blink(t){
  eyes.forEach((eye,i)=>set(eye,'opacity',1-.98*lift(t-i*.91,.29)))
 }
 let winter=false
 function light(){
  const date=new Date(),h=date.getHours()+date.getMinutes()/60
  const dark=variant==='night'||(variant!=='day'&&(h<6||h>=19))
  if(document.body.classList.contains('dark')!==dark)palette(dark)
  winter=dark&&(date.getMonth()>=9||date.getMonth()<3)
  const shear=reduced.matches?0:1.55*Math.cos(Math.PI*clamp((h-6)/13))
  tr(floor,`matrix(1 0 ${shear} 1 ${-1480*shear} 0)`)
 }
 // A single playhead moves from the overhead wires down to the street.
 const cues=[
  [wires,3.2,.32],[swing,5.4,.45],[bill,2.9,.52],[press,2.8,.7],
  [steam,7.4,0]
 ]
 let index=0,t=-1.15,previous=performance.now(),timer,raf
 let rotation=0,turning=false,cord=-1,eyesAt=-1,breath=0
 const pairMoving=()=>$('street').hasAttribute('data-pair-moving')
 const together=()=>current===3&&!audio.paused&&!audio.ended&&!audio.error
 function tick(){
  clearTimeout(timer);cancelAnimationFrame(raf)
  const now=performance.now(),dt=Math.max(0,(now-previous)/1000);previous=now
  if(document.hidden||reduced.matches)return
  const running=code==='033'&&!audio.paused&&!audio.ended&&!audio.seeking&&audio.readyState>=3
  if(running&&turning){
   rotation=(rotation+Math.min(.1,dt)*43)%360
   hubs.forEach((hub,i)=>tr(hub,`rotate(${rotation} ${i?131:49} 53)`))
  }
  turning=running
  let wait=0
  if(pairMoving()||document.querySelector('dialog[open]')){
   wait=Infinity
  }else if(cord>=0){
   cord+=dt;settle(Math.min(cord,3.6))
   if(cord>=3.6){cord=-1;breath=.52}
  }else if(breath>0){
   breath=Math.max(0,breath-dt)
  }else if(eyesAt>=0){
   eyesAt+=dt;blink(eyesAt)
   if(eyesAt>=1.3){eyesAt=-1;breath=.65}
  }else{
   const [fn,length,pause]=cues[index]
   if(fn===swing&&t<0&&t+dt>=0)soundscape.wind()
   t+=dt
   if(t<0)wait=-t
   else{
    fn(Math.min(length,t))
    if(t>=length){
     index++
     if(index===4&&!winter)index++
     if(index===cues.length){
      index=0;t=-32-Math.random()*35
      if(together())eyesAt=0
     }else t=-pause
    }
   }
  }
  if(running||wait<.03)raf=requestAnimationFrame(tick)
  else if(Number.isFinite(wait))timer=setTimeout(tick,wait*1000)
 }
 function resume(){
  previous=performance.now();tick()
 }
 function reset(){
  light()
  if(reduced.matches){
   for(const [fn,len] of cues)fn(len)
   settle(3.6);blink(1.3);cord=eyesAt=-1;turning=false;index=0;t=-1.15
  }
  resume()
 }
 $('street').addEventListener('pair-motion',()=>{
  if(pairMoving()){blink(1.3);eyesAt=-1}
  else{breath=.48;if(together())eyesAt=0}
  resume()
 })
 for(const dialog of document.querySelectorAll('dialog')){
  dialog.addEventListener('close',()=>{
   if(dialog===dial&&!reduced.matches)cord=0
   else breath=.4
   resume()
  })
 }
 for(const name of ['playing','pause','waiting','ended','emptied','seeking','seeked','error'])audio.addEventListener(name,tick)
 document.addEventListener('visibilitychange',reset)
 reduced.addEventListener('change',reset)
 setInterval(()=>{if(!document.hidden)light()},60000)
 water(2.5);steam(7.4);reset()
 const flow=$('leakFlow'),rings=Array.from($('rings').children)
 let liquidFrame,liquidTimer,idleSince=performance.now(),flowing=false
 const pulse=atob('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')
 function liquid(){
  cancelAnimationFrame(liquidFrame);clearTimeout(liquidTimer)
  const active=current===4&&!audio.paused&&!audio.ended&&!audio.error&&!audio.seeking&&audio.readyState>=3
  if(active!==flowing){flowing=active;idleSince=performance.now()}
  const fixed=reduced.matches
  set(flow,'visibility',active?'visible':'hidden')
  set(drip,'visibility',active?'hidden':'visible')
  set(ripple,'visibility',active?'hidden':'visible')
  if(document.hidden)return
  if(active){
   const t=fixed?0:audio.currentTime,k=Math.floor(20*t),power=(pulse.charCodeAt(k)||0)/255
   const x=151+3.2*Math.sin(t*4.1)+power*2
   const curve='M137 125Q'+(x+1)+' 133 '+x+' 219'
   for(const id of ['current028','silverWater','glint'])set($(id),'d',curve)
   set($('glint'),'stroke-dashoffset',-t*132)
   tr($('spray'),'translate('+x+' 221) scale('+(0.61+.62*power)+')')
   rings.forEach((r,j)=>{
    const age=(t*88/120+j/3)%1
    const amp=(pulse.charCodeAt(Math.max(0,k-Math.round(age*13.64)))||0)/255
    set(r,'cx',x);set(r,'cy',222);set(r,'rx',3+age*(19+amp*13));set(r,'ry',1+age*6)
    set(r,'opacity',(.95-age*.91)*(.66+.34*amp))
   })
  }else{
   const t=((performance.now()-idleSince)/1000)%3.85
   water(fixed?1.3:t)
   if(!fixed&&t>2.42){liquidTimer=setTimeout(liquid,(3.86-t)*1000);return}
  }
  if(!fixed)liquidFrame=requestAnimationFrame(liquid)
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
 // The right-facing lenses are seen edge-on, tucked under each visor.
 const fronts=[0,1,2].map(i=>$('lamp'+i))
 const sides=fronts.map((lens,i)=>{
  const hood=$('Shade_'+(246+70*i))
  const face=make('g',{class:'cross-traffic',transform:'translate(552 32) rotate(-6)',style:'color:'+lens.style.color,'aria-hidden':true})
  face.append(make('ellipse',{rx:9.6,ry:25.8,fill:'#242522',stroke:'#171916','stroke-width':1.4}))
  const glass=make('g',{fill:'currentColor',class:'edge-glass'})
  glass.append(make('ellipse',{rx:7.3,ry:22.3,opacity:.46}))
  for(let y=-5;y<=5;y++)for(let x=-1;x<=1;x++){
   if(x*x*.38+y*y/28<1)glass.append(make('ellipse',{cx:x*3.7,cy:y*4,rx:1.4,ry:1.69}))
  }
  face.append(glass)
  hood.children[4].before(face)
  const reflection=make('path',{d:'M551 23L598 25L609 39Q575 30 551 35Z',class:'reflection',fill:'currentColor',style:'color:'+lens.style.color})
  hood.children[7].before(reflection)
  return hood
 })
 const rows=[
 '.........###....',
 '........#####...',
 '........#####...',
 '.........###....',
 '.......####.....',
 '.....######.....',
 '...#########....',
 '..###.###.###...',
 '..##..###..####.',
 '..##.####....##.',
 '.....####.......',
 '....######......',
 '....##..###.....',
 '...###...###....',
 '..###.....##....',
 '..##......###...',
 '.###.......###..',
 '####.......####.'
 ]
 let dots=''
 rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='#')dots+='M'+(232+3*x)+' '+(416+3*y)+'h2.45v2.45h-2.45Z'}))
 const walk=make('path',{id:'crosswalk-walk',d:dots,fill:'#fff9dc','pointer-events':'none'})
 hand.after(walk)
 const phases=[
  [5000,2,0,'walk'],[9000,2,0,'clear'],[12000,1,0,'stop'],[13250,0,0,'stop'],
  [22250,0,2,'stop'],[25250,0,1,'stop'],[26500,0,0,'stop']
 ]
 const epoch=performance.now()
 let timer
 function sync(){
  clearTimeout(timer)
  if(document.hidden)return
  const t=reduce.matches?15000:(performance.now()-epoch)%26500
  const [end,a,b,ped]=phases.find(row=>t<row[0])
  soundscape.relay(a,b)
  fronts.forEach((lamp,i)=>{
   lamp.classList.toggle('lit',a===i)
   sides[i].classList.toggle('lit',b===i)
  })
  const display=levels.hasAttribute('d')?'levels':ped
  street.dataset.crossing=display
  const vis=display==='stop'||(display==='clear'&&t%1000<550)?'visible':'hidden'
  hand.setAttribute('visibility',vis);walk.style.display=display==='walk'?'':'none'
  const next=ped==='clear'?Math.min(end-t,(t%1000<550?550:1000)-t%1000):end-t
  if(!reduce.matches)timer=setTimeout(sync,Math.ceil(next)+1)
 }
 // Rendering the meter already toggles the original hand when audio starts or stops.
 new MutationObserver(sync).observe(hand,{attributes:true,attributeFilter:['style']})
 reduce.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 sync()
})()

;(()=>{
 const paper=$('paper'),pages=$('pages'),leaves=[...pages.children],nav=paper.querySelector('nav')
 const sections=['East Village','Track listings','Classifieds','Lost & Found']
 let page=0,tape=0,start=null
 function turn(i){
  if(i<0||i>3)return
  if(paper.open&&page!==i)soundscape.action('paper',.4)
  pages.style.setProperty('--turn',i>page?'14px':'-14px')
  for(const [j,leaf] of leaves.entries()){
   leaf.hidden=j!==i;leaf.classList.toggle('arrive',j===i&&page!==i)
   const btn=nav.querySelector('[data-turn="'+j+'"]')
   if(i===j)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')
  }
  page=i;pages.scrollTop=0
  $('section-name').textContent=sections[i];$('folio').textContent='Page 0'+(i+1)
  nav.firstElementChild.disabled=i===0;nav.lastElementChild.disabled=i===3
  if(i===1)mark()
 }
 paper.querySelectorAll('[data-turn]').forEach(btn=>btn.onclick=()=>turn(+btn.dataset.turn))
 paper.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>turn(page+Number(btn.dataset.step)))
 paper.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(page+(e.key==='ArrowLeft'?-1:1))}
 })
 pages.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 pages.addEventListener('touchcancel',()=>start=null)
 pages.addEventListener('touchend',e=>{
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>53&&Math.abs(dx)>Math.abs(dy)*1.65){e.preventDefault();turn(page+(dx<0?1:-1))}
  start=null
 },{passive:false})
 const tabs=paper.querySelector('.tapes')
 beats.slice(0,3).forEach(([name],i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>index(i);tabs.append(b)
 })
 function mark(){
  const j=tape===current?chapter():-1
  const key=[tape,j,audio.paused].join();if(mark.key===key)return;mark.key=key
  Array.from($('tracks').children).forEach((b,i)=>{
   const playing=i===j&&!audio.paused
   if(playing)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')
   b.firstChild.textContent=playing?'Ⅱ':String(i+1).padStart(2,'0')
   b.setAttribute('aria-label',(playing?'Pause ':'Play ')+beats[tape][6][i][1])
  })
 }
 function index(i){
  pages.scrollTop=0; $("tracks").scrollTop=0; tape=i
  Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  const list=beats[i][6]
  $('tape-length').textContent=clock(beats[i][4])
  $('tracks').replaceChildren()
  list.forEach(([at,name],j)=>{
   const b=document.createElement('button')
   b.innerHTML='<b></b><span></span><small></small>'
   b.children[1].textContent=name;b.lastChild.textContent=clock(at)
   b.onclick=()=>{
    if(queue)clearQueue()
    if(i!==current||audio.error)select(i)
    else if(chapter()===j&&!audio.paused){audio.pause();mark();return}
    soundscape.action('needle')
    if(chapter()!==j||audio.currentTime===0)audio.currentTime=at+.03
    audio.play().catch(e=>{if(e.name!=='AbortError')$('tape-length').textContent='Tap to retry'})
    updateTime();mark()
   }
   $('tracks').append(b)
  })
  mark.key=null;mark()
 }
 for(const name of ['timeupdate','pause','play'])audio.addEventListener(name,()=>{if(paper.open&&page===1)mark()})
 $('look').onclick=()=>paper.close()
 function first(){index(current<3?current:0);turn(0)}
 paper.addEventListener('close',first)
 first()
})()
;(()=>{
 const tracks=$('tracks')
 new ResizeObserver(()=>{
  const h=tracks.clientHeight
  if(h)tracks.style.setProperty('--track-row',(h/Math.max(1,Math.floor(h/44)))+'px')
 }).observe(tracks)
})()
