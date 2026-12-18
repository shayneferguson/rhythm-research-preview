;(()=>{
 const room=document.getElementById('room028'), view=room.querySelector('#studioView')
 const pic=view.querySelector('img'), sign=document.getElementById('mast028')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pending, sequence=0, fade
 // Keep the street player loaded so its queue and exact playhead survive the trip.
 const lab=new Audio()
 lab.preload='none'
 lab.hidden=true
 room.append(lab)
 let visit=null
 function restore(){
  const previous=visit
  if(!previous)return
  visit=null
  lab.pause()
  if('mediaSession' in navigator)navigator.mediaSession.metadata=previous.metadata
  if(previous.running)audio.play().catch(()=>announce('Tap play to resume The Corner'))
 }
 function drop(){
  if(visit)return
  const trip=visit={running:!audio.paused&&!audio.ended,metadata:navigator.mediaSession?.metadata}
  endWire(true)
  audio.pause()
  if(!lab.src||lab.error)lab.src='lab.mp3'
  else lab.currentTime=0
  // Start in the tap handler, before waiting for the illustration to decode.
  lab.play().then(()=>{
   if(visit===trip&&'mediaSession' in navigator&&window.MediaMetadata)
    navigator.mediaSession.metadata=new MediaMetadata({title:'Backroom Lesson',album:'The Lab',artist:'Rhythm Research'})
  }).catch(()=>{
   if(visit===trip){restore();announce('The Lab track could not start. Tap the sign again to retry.')}
  })
 }
 lab.addEventListener('error',restore)
 // Peanut lives in desk coordinates on the original 900 x 600 print.
 const peanut=room.querySelector('#peanut')
 const [shadow,body,head,...paws]=peanut.firstElementChild.children
 // Each stop is a contact point on the painted desk, with a local pause and gesture.
 const route=[
  [665,416,2.2,'sniff'],[703,419,.56],[724,414,1.9,'sniff'],
  [752,412,.4],[786,416,2.3,'up'],[816,417,1.5,'sniff'],
  [838,408,2.6,'up'],[877,420,1.9,'sniff'],[858,426,.28],
  [846,434,.18],[856,450,1.75,'sniff'],[884,457,2.6,'up'],
  [849,451,.35],[833,445,1.6,'sniff'],[810,445,.25],
  [783,438,2.3,'sniff'],[794,433,.52],[740,426,.25],
  [718,425,1.25,'sniff'],[690,426,.66],[654,412,.32],
  [642,404,2.2,'up'],[609,406,1.4,'sniff'],[629,405,.25],
  [660,398,1.8,'sniff'],[675,401,.6],[706,407,2.3,'up'],
  [753,408,.4],[780,407,1.75,'sniff'],[762,411,.32],
  [727,417,1.1,'sniff']
 ]
 // Project the desk onto its shallow depth axis. Heading stays in desk space.
 const depth=.42, {sin,cos,PI,hypot,atan2}=Math
 const clamp=n=>Math.min(1,Math.max(0,n))
 const soft=n=>{const k=clamp(n);return k*k*(3-2*k)}
 const pulse=(t,a,b)=>t>a&&t<b?sin(PI*(t-a)/(b-a))**2:0
 const move=(el,s)=>el.setAttribute('transform',s)
 const [cheeks,nose,leftEar,rightEar]=head.children
 const scaleAt=y=>.67+.055*(y-398)/60
 let period=0
 const legs=route.map(([x,y,rest,action],i)=>{
  const [nx,ny]=route[(i+1)%route.length],[px,py]=route[(i+route.length-1)%route.length]
  const dx=nx-x,dy=ny-y,dist=hypot(dx,dy/depth)
  const a=atan2((y-py)/depth,x-px),b=atan2(dy/depth,dx)
  const arc=atan2(sin(b-a),cos(b-a))
  const pivot=.19+.15*Math.abs(arc),wait=rest+pivot
  const steps=Math.max(2,Math.round(dist/10))
  const duration=.12+dist/(58+9*sin(i*3.7))
  const start=period
  period+=wait+duration
  return {start,end:period,x,y,dx,dy,a,arc,rest,pivot,wait,action,steps,duration}
 })
 // Short acceleration, brisk middle, soft stop. Paw contact is measured in
 // distance travelled, so a planted foot stays still even while speed varies.
 const travel=u=>u<.18?u*u/.2988:u>.84?1-(1-u)**2/.2656:(u-.09)/.83
 function pose(t){
  const {start,x,y,dx,dy,a,arc,rest,pivot,wait,action,steps,duration}=legs.find(l=>t<l.end)
  const local=t-start, f=local/rest, v=(local-rest)/pivot
  const u=clamp((local-wait)/duration),k=travel(u)
  const run=soft(u*6)*soft((1-u)*6), stride=k*steps
  const sniff=action==='sniff'?pulse(f,.03,.94):0
  const rise=action==='up'?pulse(f,.04,.9):0
  const scan=sniff*sin(15*local)*.16+rise*sin(6*local)*.21
  const look=a+arc*soft((v+.12)/.78)+scan
  const yaw=a+arc*soft((v-.08)/.92)
  const turn=pulse(v,0,1)*Math.abs(arc)/PI
  const side=cos(yaw),away=sin(yaw),face=cos(look),toward=sin(look)
  const size=scaleAt(y+dy*k),bx=x+dx*k,by=y+dy*k
  const bob=.38*run*sin(stride*4*PI)
  const stretch=.038*run*sin(4*PI*stride-.8)
  const breath=.017*sin(2*PI*t*29/period)
  move(peanut.firstElementChild,`translate(${bx} ${by}) scale(${size})`)
  move(shadow,`scale(${.67+.31*side*side} ${1+.7*away*away})`)
  move(body,`translate(${-side*1.55} ${bob-.55*away}) scale(${.78+.22*side*side-.08*rise+stretch} ${1+rise*.23+breath-stretch*.4})`)
  // Let the muzzle sweep in front of the cheeks, then tuck behind them.
  const reach=7.25+run*.8+sniff*.9-rise*2.4
  const lift=rise*6-sniff*(1.9+.56*sin(28*local))
  const hx=side*3.6+face*(reach-3.6),hy=-8.35+bob*.5-lift+2.35*toward
  move(head,`translate(${hx} ${hy}) rotate(${face*(5+sniff*9-rise*17)})`)
  move(nose,`translate(${face*6.3} ${1.7+toward*1.6+sniff*.65*sin(25*local)}) scale(${.62+.38*face*face} 1)`)
  for(const [i,ear] of [leftEar,rightEar].entries()){
   const s=i?1:-1
   move(ear,`translate(${-2.1*face+s*(1.7+2.5*toward*toward)} ${-5.5+s*.95*face-.65*toward})`)
  }
  for(let p=0;p<4;p++){
   const fore=p<2,sign=p%2?1:-1
   const offset=(fore?0:.58)+(sign>0?.5:0)
   const cycle=stride+offset, planted=Math.floor(cycle)-offset
   const swing=clamp((cycle-Math.floor(cycle)-.55)/.45)
   const contact=planted+.27+soft(swing)
   const slip=run*(contact-stride)/steps/size
   const theta=a+arc*soft((v-(fore?0:.18)-(sign>0?.09:0))/.73)
   const along=fore?5.8:-6.1,across=sign*3.5
   const px=along*cos(theta)-across*sin(theta)+dx*slip
   const py=depth*(along*sin(theta)+across*cos(theta))+dy*slip
   const lift=1.75*run*sin(PI*swing)+turn*(1+sign*sin(v*4*PI))+(fore?rise*5:0)
   move(paws[p],`translate(${px} ${py-lift}) scale(.78 .95)`)
  }
  return u>0||v>-.15||sniff>0||rise>0
 }
 let timer,origin
 function animate(){
  clearTimeout(timer)
  if(!room.open||document.hidden)return
  if(reduced.matches){pose(0);return}
  const moving=pose(((performance.now()-origin)/1000)%period)
  timer=setTimeout(animate,moving?33:75)
 }
 function startPeanut(){origin=performance.now();animate()}
 document.addEventListener('visibilitychange',()=>{if(room.open)animate()})
 reduced.addEventListener('change',()=>{if(room.open)animate()})
 room.addEventListener('close',()=>clearTimeout(timer))
 function prepare(){
  if(!pending){
   pic.src='studio.webp?v=82'
   pending=pic.decode().catch(()=>{pending=null;throw Error('Studio unavailable')})
  }
  return pending
 }
 function frame(){
  if(!room.open)return
  // Begin at the iMac end of the panorama, with the CRATE lettering in frame.
  view.scrollLeft=Math.max(0,view.scrollWidth-view.clientWidth)
 }
 new ResizeObserver(frame).observe(view)
 function dissolve(from,to){
  fade?.cancel()
  fade=room.animate([{opacity:from},{opacity:to}],{duration:reduced.matches?0:380,easing:'ease-in-out',fill:'both'})
  return fade.finished.catch(()=>{})
 }
 async function change(){
  const id=++sequence
  if(location.hash==='#studio'){
   if(document.body.dataset.phase==='ready'&&navigator.userActivation?.hasBeenActive)drop()
   try{await prepare()}catch{
    if(id!==sequence)return
    restore()
    history.replaceState(null,'',location.pathname+location.search)
    document.getElementById('program-status').textContent='Studio unavailable. Tap the sign to try again.'
    return
   }
   if(id!==sequence)return
   if(!room.open){room.showModal();startPeanut()}
   frame()
   dissolve(0,1)
  }else{
   restore()
   if(!room.open)return
   await dissolve(1,0)
   if(id!==sequence)return
   room.close()
   fade.cancel()
   sign.focus({preventScroll:true})
  }
 }
 sign.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  drop()
  if(location.hash!=='#studio')history.pushState({studio028:true},'','#studio')
  change()
 })
 function leave(){
  if(location.hash!=='#studio')return
  restore()
  if(history.state?.studio028)history.back()
  else{history.replaceState(null,'',location.pathname+location.search);change()}
 }
 for(const target of view.querySelectorAll('#studioPrint button'))target.addEventListener('click',leave)
 room.addEventListener('cancel',e=>{e.preventDefault();leave()})
 window.addEventListener('popstate',change)
 function ready(){
  if(location.hash==='#studio')change()
  else if(!navigator.connection?.saveData)prepare().catch(()=>{})
 }
 if(document.body.dataset.phase==='ready')ready()
 else window.addEventListener('street-ready',ready,{once:true})
})()
