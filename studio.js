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
  if(!lab.src||lab.error)lab.src='corner-four-track-mind.mp3'
  else lab.currentTime=0
  // Start in the tap handler, before waiting for the illustration to decode.
  lab.play().then(()=>{
   if(visit===trip&&'mediaSession' in navigator&&window.MediaMetadata)
    navigator.mediaSession.metadata=new MediaMetadata({title:'Four Track Mind',album:'The Lab',artist:'Rhythm Research'})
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
 function mountS11(){
const ink='#14191b',edge='#e2c395',grey='#766d5f',chalk='#fff2d1',black='#101517'
let svg='<svg id="s11" aria-hidden="true" viewBox="70 140 830 450" style="position:absolute;pointer-events:none;left:30.185185%;top:50.055556%;width:15.37037%;height:12.5%;overflow:visible;filter:blur(max(.13px,.029vh,.019vw))" stroke-linejoin="round" stroke-linecap="round">'
function p(d,f,s='none',w=1){svg+='<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'}
function l(d,s,w=2){p(d,'none',s,w)}
function r(x,y,w,h,f,rad=1){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" rx="'+rad+'"/>'}
function e(x,y,a,b,c){svg+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>'}
function g(t){svg+='<g transform="'+t+'">'}
function end(){svg+='</g>'}
let seed=47
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
p('M93 242L568 203 884 350 883 526 865 538 417 580 385 568 384 402Z','#252826',ink,7)
p('M96 242L412 390 411 576 384 567 384 401Z','#1a1f21')
l('M115 256L389 385 389 552',grey,4)
g('matrix(1 -.084 0 1 410 391)')
r(0,0,470,179,'#161b1d',7)
r(7,8,455,157,'#302f2b',4)
p('M9 15L452 10 452 33 92 26Z','#484339')
for(let x of [14,432]){
 r(x,14,24,149,black,6);r(x+3,17,15,136,'#252829',3)
 l('M'+(x+4)+' 147V18h13',grey,3)
}
l('M52 22H350 M102 92H350',edge,3)
for(let [x,w,y] of [[55,22,35],[103,30,35],[149,27,35],[193,54,35],[250,43,35],[310,29,35],[50,36,103],[107,40,103],[151,32,103],[199,22,103],[251,44,103],[314,30,103],[372,29,48]]){
 for(let j=0;j<w;j+=5)r(x+j,y,3,5,j%2?grey:edge)
}
for(let [x,y] of [[98,65],[147,65],[330,65],[94,135],[143,135],[192,135],[240,135],[330,135]]){
 e(x,y,17,18,black);e(x-4,y+5,14,15,'#16191a')
 l('M'+(x-16)+' '+(y+11)+'q-5 -19 11 -21',grey,3)
 l('M'+(x-6)+' '+(y+2)+'l-3 -11',chalk,3)
}
for(let x of [59,195,243,277]){r(x,48,9,31,black);r(x-2,51,8,17,edge)}
for(let x of [270,292]){r(x,119,10,22,grey);r(x+1,120,8,14,black)}
e(387,76,12,12,'#ce984c');e(387,76,9,9,black);e(387,121,7,7,black)
l('M4 156V3H461',edge,4)
for(let i=0;i<165;i++)e(rnd()*460,12+rnd()*145,rnd()*1.7,1,i%3?ink:grey)
end()
const top='matrix(1 -.078 .4 .193 98 240)'
g(top)
r(0,0,470,780,ink)
r(5,7,460,758,'#383b39')
p('M6 21L186 11 36 750 6 742Z M172 757L373 11 458 11 215 759Z','#424540')
l('M3 763V4H468M5 774H466',edge,5)
l('M7 745H460 M4 392H466',grey,3)
r(173,60,124,196,black,6);r(182,71,106,173,'#20353a')
for(let i=0;i<29;i++){
 const a=8+rnd()*26
 for(let x of [210,260])r(x-a/2,78+5*i,a,4,['#f2ae55','#a1d8db','#f0d9ad','#699994'][i%4])
}
l('M176 150H293',chalk,5)
for(let x of [27,350]){
 for(let row=0;row<3;row++)for(let col=0;col<3;col++)r(x+col*29,283+row*32,23,18,row===0?'#d6a86e':'#63969e',3)
}
const pads=['#e57458','#e7bb6a','#76abc0','#ebda95','#7cbd9d','#c695ac','#78c4bd','#918dae']
for(let bank of [11,242]){
 for(let i=0;i<8;i++){
 const x=bank+i%4*55,y=414+Math.floor(i/4)*47
 r(x-3,y-4,54,48,black,2);r(x,y,48,39,pads[i],4);l('M'+(x+4)+' '+(y+5)+'h38',chalk,4)
 if(i<4)r(x+3,384,39,12,pads[i])
 }
}
r(211,553,48,117,ink)
for(let i=0;i<9;i++)for(let x of [220,233,246])r(x,560+i*12,6,8,i<2?'#985b47':'#d4b36b')
for(let x of [162,308]){
 r(x-5,542,10,130,black)
 for(let i=0;i<9;i++)r(x+12,550+i*14,8,3,edge)
}
// MAGVEL rail and the white travel scale on the front lip
r(130,688,210,67,'#5a564b',6)
r(134,702,202,37,'#070b0e',6)
l('M134 742H338','#f1d4a6',5)
for(let x=135;x<=335;x+=20)r(x,682,4,14,x%100===35?chalk:edge)
l('M130 692V748 M340 692V748',chalk,5)
for(let x of [16,450])for(let y of [15,750])e(x,y,6,8,edge)
for(let i=0;i<440;i++){const x=rnd()*467,y=rnd()*779;e(x,y,rnd()*1.3,1+rnd()*3,i%4?ink:edge)}
end()
function knob(x,y,w=12,h=24){
 g('translate('+(98+x+.4*y)+' '+(240-x*.078+y*.193)+')')
 e(1,1,w+4,6,black)
 p('M-'+w+' 0v-'+h+'h'+2*w+'v'+h+'q-'+w+' 6 -'+2*w+' 0','#232625',black,2)
 r(-w+2,1-h,3,h-2,grey)
 e(0,-h,w,4,edge);e(1,-h+1,w-2,3,'#555348')
 l('M0 -'+(h+2)+'l1 5',chalk,2)
 end()
}
for(let x of [76,249]){
 g('translate('+(98+x+14)+' '+(246-x*.078)+')')
 r(-16,-29,32,33,black,3);r(-14,-27,28,25,'#444440',2)
 l('M-12 -26H13',edge,3);r(-10,-15,18,5,ink);end()
}
for(let i=0;i<5;i++)for(let x of [126,344])knob(x,21+i*55,11,i===4?29:23)
for(let x of [39,431])for(let y of [30,112,206])knob(x,y,13,26)
for(let x of [151,319]){
 g('translate('+(98+x+130)+' '+(303-x*.078)+')')
 r(-23,-21,46,24,black,6);r(-20,-19,40,15,'#343e42',4);l('M-18 -15h34','#86abb3',4);end()
}
for(let x of [25,404,444])knob(x,550,10,19)
// Three identical caps. Rotate the crossfader in deck space before projection.
function faderCap(x,y,quarterTurn=false){
 const at=(u,v,z)=>{const a=x+(quarterTurn?-v:u),b=y+(quarterTurn?u:v)
 return (98+a+.4*b)+' '+(240-a*.078+b*.193-z)}
 const surface=(z)=>'M'+[[-28,-12],[28,-12],[28,12],[-28,12]].map(([u,v])=>at(u,v,z)).join('L')+'Z'
 const side=(a,b)=>'M'+[at(...a,0),at(...b,0),at(...b,20),at(...a,20)].join('L')+'Z'
 p(surface(0),black,black,4)
 p(side([-28,12],[28,12]),quarterTurn?black:'#292a26',black,2)
 p(side([-28,-12],[-28,12]),'#272824',black,2)
 p(side([28,-12],[28,12]),'#202323',black,2)
 if(quarterTurn)p(side([-28,-12],[28,-12]),'#292a26',black,2)
 p(surface(20),'#837c6d',black,2)
 l('M'+at(-26,-8,20)+'L'+at(26,-8,20),edge,2)
 l('M'+at(-26,0,20)+'L'+at(26,0,20),chalk,4)
 l('M'+at(-26,10,17)+'L'+at(26,10,17),grey,2)
}
faderCap(162,594)
faderCap(308,605)
faderCap(259,720,true)
p('M120 248L401 381 423 386 285 324Z','#d8be9760')
l('M415 418L416 546M428 396L535 386M623 377L797 365',chalk,2)
l('M430 553L460 555M499 549L601 543M701 525L718 523M846 365L873 364',grey,2)
svg+='</svg>'
pic.insertAdjacentHTML('afterend',svg)

 }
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
   if(!room.querySelector('#s11'))mountS11()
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
