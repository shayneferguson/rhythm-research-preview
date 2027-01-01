let showSession
function closeShow(){showSession?.dispose();showSession=null}
function openShow(){
 if(showSession)return
 if(!albums.length){syncFM();return tip('Waiting for Crate')}
 studioAudio()
 if(!ctx)return tip('Audio is unavailable in this browser')
 if(started||!audio.paused)pause()
 const library=albums.slice().sort((a,b)=>Number(b.title==='Midtown')-Number(a.title==='Midtown'))
 const tracks=library.flatMap(r=>r.tracks.map(t=>({...t,tape:r.title})))
 let depth=.76,output=.83,auto=true,duck=false,closed=false,clock=0,timer,frame,stamp=ctx.currentTime
 const master=ctx.createGain(),meter=ctx.createAnalyser()
 meter.fftSize=512
 const samples=new Float32Array(meter.fftSize)
 master.connect(meter).connect(ctx.destination)
 const bus=[0,1].map(i=>{
  const gain=ctx.createGain()
  gain.connect(master)
  return {gain,level:.77,index:i%tracks.length,offset:0}
 })
 function levels(){
  const sum=bus.reduce((s,d)=>s+(d.source?d.level:0),0)
  master.gain.setTargetAtTime(output*(duck?1-depth:1)/Math.max(1,sum),ctx.currentTime,.04)
  for(const d of bus)d.gain.gain.setTargetAtTime(d.level,ctx.currentTime,.025)
 }
 function position(d){return d.offset+(d.source?ctx.currentTime-d.start:0)}
 function halt(d){
  d.pending=false
  if(d.source){d.offset=position(d);d.source.onended=null;d.source.stop();d.source.disconnect();d.source=null}
  levels()
 }
 function load(d,index){
  halt(d);d.offset=0;d.index=mod(index,tracks.length);d.buffer=null;d.error=false
  d.request?.abort()
  const req=d.request=new AbortController()
  fetch('.'+tracks[d.index].audio,{signal:req.signal}).then(r=>{
   if(!r.ok)throw Error()
   return r.arrayBuffer()
  }).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
   if(req.signal.aborted)return
   d.buffer=buffer
   if(d.pending)start(d)
  }).catch(()=>{if(!req.signal.aborted){d.error=true;d.pending=false}})
 }
 function start(d){
  if(closed||d.source)return
  if(d.error)load(d,d.index)
  if(!d.buffer){d.pending=true;return}
  d.pending=false
  const s=d.source=ctx.createBufferSource()
  s.buffer=d.buffer;s.connect(d.gain);d.start=ctx.currentTime
  s.onended=()=>{
   if(closed||s!==d.source)return
   const other=bus.find(x=>x!==d)
   halt(d);d.offset=0
   if(auto){
    if(!other.source)start(other)
    load(d,other.index+1)
   }
  }
  if(d.offset>=d.buffer.duration)d.offset=0
  s.start(0,d.offset);levels()
 }
 function toggle(d){studioAudio();if(d.source||d.pending)halt(d);else start(d)}
 function setLevel(d,n){d.level=Math.max(0,Math.min(1,n));levels()}
 function change(d,n){load(d,d.index+n)}
 function talk(on){duck=on;levels()}
 for(const d of bus)load(d,d.index)
 const art=$('#fmArt')
 const origin=art.classList.contains('atMic')?$('#hostPOV [aria-label^="Open the mixing"]'):$('.board')
 art.inert=true
 const stage=document.createElement('section')
 stage.id='showStage';stage.ariaLabel='Private radio rehearsal'
 panel.append(stage)
 showSession={bus,dispose(){
  closed=true;cancelAnimationFrame(frame);clearInterval(timer)
  for(const d of bus){d.request.abort();halt(d);d.buffer=null}
  master.disconnect();meter.disconnect();stage.remove();art.inert=false
  origin?.focus({preventScroll:true})
 }}
 const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 const render=mount()
 function tick(){
  if(closed)return
  const live=bus.some(d=>d.source)
  if(live)clock+=ctx.currentTime-stamp
  stamp=ctx.currentTime
  meter.getFloatTimeDomainData(samples)
  render(live,Math.max(...samples))
 }
 timer=setInterval(tick,90);tick()
 function mount(){
  const surface=document.createElement('div')
  surface.id='consolePrint'
  stage.append(surface)
  let touch
  stage.onpointerdown=e=>{
   if(e.target.closest('button,select,[role=slider]'))return
   touch=e.clientY
  }
  stage.onpointercancel=()=>touch=null
  stage.onpointerup=e=>{
   if(touch!=null&&e.clientY-touch>55)closeShow()
   touch=null
  }
  stage.tabIndex=-1;stage.focus({preventScroll:true});stage.onkeydown=e=>{
   e.stopPropagation()
   if(e.key==='Escape')closeShow()
  }
  function key(name,label,rect,fn){
   const b=hit(surface,label,rect,fn)
   b.id='rr'+name
   return b
  }
  function slider(name,label,rect,get,set){
   const b=key(name,label,rect,null)
   b.setAttribute('role','slider')
   b.setAttribute('aria-orientation','vertical')
   b.setAttribute('aria-valuemin',0)
   b.setAttribute('aria-valuemax',100)
   const update=n=>{
    set(Math.min(1,Math.max(0,n)))
    b.setAttribute('aria-valuenow',Math.round(100*get()))
    b.style.setProperty('--gain',get())
   }
   function move(e){
    const r=b.getBoundingClientRect()
    update((r.bottom-e.clientY)/r.height)
   }
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(e)}
   b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))move(e)}
   b.onkeydown=e=>{
    if(e.key.startsWith('Arrow')){e.preventDefault();update(get()+(['ArrowUp','ArrowRight'].includes(e.key)?.05:-.05))}
   }
   update(get())
   return b
  }
  function list(d,i,rect){
   const s=document.createElement('select')
   s.ariaLabel='Cue beat on '+(i?'B':'A')
   for(const [j,t] of tracks.entries()){
    const o=new Option(t.tape+' / '+t.title,j)
    s.add(o)
   }
   s.value=d.index
   s.onchange=()=>load(d,Number(s.value))
   surface.append(s)
   const [x,y,w,h]=rect
   Object.assign(s.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
   return s
  }
  const face=document.createElement('img')
  face.src='console.jpg';face.alt='Overhead view of the RR Radio mixing board'
  surface.prepend(face)
  const text=(name,str,x,y,w)=>{
   const el=document.createElement('span')
   el.className=name;el.textContent=str
   Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%'})
   surface.append(el);return el
  }
  const x=[17,38.5,56,79.5]
  const buttons=[],knobs=[],labels=[],names=[],sub=[],menus=[],lamps=[]
  const actions=['A','B','Talk','Auto']
  const clockFace=text('stationID','',15,85.5,70)
  const caption=text('caption','',12,96.9,76)
  const exit=key('Exit','Back to the studio',[0,0,100,32],closeShow)
  exit.onpointerdown=e=>{touch=e.clientY}
  for(let i=0;i<4;i++){
   const mid=x[i],d=bus[i]
   if(d){
    const left=i?51:3
    names.push(text('song','',left,89.6,46))
    sub.push(text('counter','',left,94.25,46))
    menus.push(list(d,i,[left-1,89,48,11]))
   }
   const label=actions[i]
   const b=key(label,['Play or pause A','Play or pause B','Talk break, lower music','Automatic handoff'][i],[mid-8,56.9,16,6.3],()=>{
    if(d)toggle(d)
    else if(i===2)talk(!duck)
    else auto=!auto
    tick()
   })
   buttons.push(b)
   labels.push(text('legend',label,mid-8,82.15,16))
   lamps.push(text('bulb','',[17.1,40.6,54.8,81.35][i]-1.4,58.4,2.8))
   const knob=key('Dial'+i,d?'Next beat '+label:i===2?'Reset talk level':'Reset master volume',[mid-8,43.2,16,13.6],()=>{
    if(d)change(d,1)
    else sliders[i].reset()
    tick()
   })
   knobs.push(knob)
   if(d){
    let pos
    knob.onpointerdown=e=>{pos=e.clientX;knob.setPointerCapture(e.pointerId)}
    knob.onpointerup=e=>{
     if(Math.abs(e.clientX-pos)>14){
      change(d,e.clientX<pos?-1:1)
      knob.block=Date.now()+350
     }
    }
    knob.addEventListener('click',e=>{if(Date.now()<knob.block)e.stopImmediatePropagation()},true)
   }
  }
  const sliders=x.map((mid,i)=>{
   const d=bus[i],get=()=>d?d.level:i===2?depth:output
   const b=slider(i,['A volume','B volume','Talk reduction','Master volume'][i],[[4,63.2,22.8,18.5],[26.8,63.2,22.9,18.5],[49.7,63.2,18,18.5],[68,63.2,22,18.5]][i],get,n=>{
    if(d)setLevel(d,n)
    else{if(i===2)depth=n;else output=n;levels()}
   })
   b.reset=()=>{if(i===2)depth=.76;else output=.83;levels();b.setAttribute('aria-valuenow',Math.round(100*get()))}
   const value=text('mark','',mid-8,53.5,16)
   return {b,get,value}
  })
  // Sample each moving part directly from the Midjourney print.
  const canvas=document.createElement('canvas')
  canvas.width=814;canvas.height=1454;surface.append(canvas)
  const g=canvas.getContext('2d')
  const X=814/504,Y=1454/900
  g.scale(X,Y)
  const caps=[
   // Original cap centre, shaft head, linked bank, cap top
   [44,55,0,681],[79,90,0,681],[113,124,0,680],
   [158,161,1,681],[196,198,1,680],[232,234,1,681],
   [269,268,2,680],[303,301,2,681],
   [382,375,3,680],[418,410,3,679]
  ]
  function patch(x,y,w,h,tx,ty,tw=w,th=h){
   g.drawImage(face,x*X,y*Y,w*X,h*Y,tx,ty,tw,th)
  }
  let last=''
  function paint(){
   if(!face.naturalWidth)return
   const state=sliders.map(s=>s.get()).join(',')
   if(state===last)return
   last=state;g.clearRect(0,0,504,900)
   // Continue the original painted rails to the lower stop with the same perspective.
   // Leave the unpopulated socket between the banks intact.
   for(const [left,right] of [[33,327],[370,439]]){
    patch(left,736,right-left,20,left,710,right-left,20)
    for(let y=580;y<710;y+=2){
     const sy=580+(y-580)*.68
     const scale=(1+.0005*(sy-568))/(1+.0005*(y-568))
     const u=225+(left-225)*scale
     patch(u,sy,(right-left)*scale,1.75,left,y,right-left,2.5)
    }
   }
   for(const [cx,head,bank,cy] of caps){
    const amount=sliders[bank].get()
    const y=cy-amount*(cy-577)
    const x=cx+(head-cx)*amount*.94
    g.save()
    g.translate(x,y);g.scale(1-.09*amount,1-.09*amount)
    g.beginPath()
    g.moveTo(-9,0);g.lineTo(8,-1);g.lineTo(19,6);g.lineTo(20,43)
    g.lineTo(14,48);g.lineTo(-7,46);g.lineTo(-10,41);g.closePath();g.clip()
    patch(cx-11,cy-2,33,52,-11,-2)
    g.restore()
   }
  }
  face.onload=paint
  const pen=document.createElement('canvas').getContext('2d')
  function writeTitle(el,title){
   if(el.dataset.title===title)return
   el.dataset.title=title
   pen.font='400 100px CornerInk'
   const words=title.split(' ')
   const width=line=>pen.measureText(line).width/100
   let lines=[title],widest=width(title)
   for(let n=1;n<words.length;n++){
    const pair=[words.slice(0,n).join(' '),words.slice(n).join(' ')]
    const size=Math.max(...pair.map(width))
    if(size<widest){lines=pair;widest=size}
   }
   const size=Math.min(4.65,44/widest)
   el.style.fontSize=size+'cqw'
   el.textContent=lines.join('\n')
  }
  document.fonts.load('400 20px CornerInk').then(()=>names.forEach(el=>delete el.dataset.title))
  let hintUntil=0,peak=0
  stage.addEventListener('pointerdown',e=>{
   hintUntil=e.target.matches('[role=slider]')?Date.now()+1800:0
  },true)
  return (live,level)=>{
   peak=Math.max(level,peak*.75)
   paint()
   clockFace.textContent='RR RADIO   /   '+(live?'ON AIR':'STANDBY')+'   '+fmt(clock)
   caption.textContent=Date.now()<hintUntil?sliders.map((s,i)=>['A','B','TALK','OUT'][i]+' '+Math.round(100*s.get())).join('  '):duck?'TALK BREAK   /   MUSIC LOW':auto?'AUTO   /   NEXT BEAT CUED':'MANUAL   /   MIX BY HAND'
   for(let i=0;i<4;i++){
    const d=bus[i],on=d?!!d.source:i===2?duck:auto
    buttons[i].setAttribute('aria-pressed',on)
    labels[i].textContent=d?(i?'B':'A')+(on?' II':' ►'):actions[i]
    labels[i].classList.toggle('lit',on)
    lamps[i].style.opacity=on?i<2?.45+peak*.55:1:0
    if(!d)continue
    const track=tracks[d.index]
    const title=track.title
    writeTitle(names[i],(i?'B  /  ':'A  /  ')+title)
    sub[i].textContent=d.error?'RETRY PLAY':!d.buffer?'LOADING':(on?'−'+fmt(Math.max(0,d.buffer.duration-position(d))):track.tape)+' · '+Math.round(track.bpm||0)
    if(+menus[i].value!==d.index)menus[i].value=d.index
   }
  }
 }
}
