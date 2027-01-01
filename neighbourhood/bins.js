'use strict'
let binSession=null
const binMemory=[0,0,0]
function shutBins(redraw=true){
 if(!binSession)return
 binSession.dispose()
 binSession=null
 if(redraw&&browsing)shop(true)
}
function openBins(e){
 if(binSession||$('#listening'))return
 const origin=e?.currentTarget||document.activeElement,roomArt=panel.firstElementChild
 const stage=document.createElement('section')
 stage.id='deepBins';stage.ariaLabel='Flip through records'
 stage.innerHTML='<div id="oak"><img id="oakArt" alt="Looking down into the shop’s record bin" src="bins.jpg" draggable="false"><div id="stack"></div></div>'
 roomArt.inert=true;panel.append(stage)
 const wood=$('#oak'),stack=$('#stack')
 let covers=[],pos=pair,raf=0,hold=null,block=0,animating=false
 const index=()=>wrap(Math.round(pos),covers.length)
 const list=()=>tapes[tape].tracks
 function build(){
  const batch=list()
  const focused=stack.contains(document.activeElement)
  stack.replaceChildren()
  covers=batch.map((track,i)=>{
   const b=document.createElement('button')
   b.className='lpLeaf';b.ariaLabel='Take out '+track.title
   b.innerHTML=sleeve(track)
   coverArt(track).then(src=>b.firstChild.src=src)
   b.onclick=e=>{
    if(hold||animating||e.detail&&performance.now()<block)return
    if(index()!==i)return go(pos+wrap(i-index(),batch.length))
    liftRecord(i,b)
   }
   stack.append(b);return b
  })
  for(const [i,el] of $$('#oak .divider').entries())el.setAttribute('aria-pressed',i===tape)
  layout()
  if(focused)covers[index()].focus({preventScroll:true})
 }
 function layout(){
  const n=covers.length
  covers.forEach((b,i)=>{
   const dist=wrap(i-pos+1,n)-1,depth=Math.max(0,dist),fold=Math.max(0,-dist)
   b.tabIndex=index()===i?0:-1
   b.style.visibility=depth>8?'hidden':'visible'
   b.style.zIndex=20-Math.floor(dist)
   positionLeaf(b,i,depth,fold)
  })
 }
 function rest(){
  pair=binMemory[tape]=index()
  animating=false;pos=pair;layout()
  if(stack.contains(document.activeElement))covers[pair].focus({preventScroll:true})
 }
 function go(to){
  cancelAnimationFrame(raf)
  const from=pos,dest=Math.round(to)
  if(!digMotion()||Math.abs(dest-from)<.005){pos=dest;return rest()}
  const start=performance.now()
  animating=true
  function tick(now){
   const u=Math.min(1,Math.max(0,(now-start)/260))
   pos=from+(dest-from)*(1-(1-u)**3)
   if(u<1){layout();raf=requestAnimationFrame(tick)}else rest()
  }
  raf=requestAnimationFrame(tick)
 }
 function bank(i){
  if(i===tape)return
  cancelAnimationFrame(raf);binMemory[tape]=index()
  tape=wrap(i,tapes.length);pos=pair=binMemory[tape];animating=false
  build()
  if(digMotion())stack.animate([{translate:'0 2%'},{translate:'0 0'}],{duration:180})
 }
 binControls(wood,bank)
 stack.onpointerdown=e=>{
  if(hold||e.button!==0)return
  cancelAnimationFrame(raf);animating=false
  hold={id:e.pointerId,x:e.clientX,y:e.clientY,pos,travel:Math.max(68,stack.clientHeight*.43),target:e.target.closest('button')||stack}
  hold.target.setPointerCapture(e.pointerId)
 }
 stack.onpointermove=e=>{
  if(hold?.id!==e.pointerId)return
  const dx=e.clientX-hold.x,dy=e.clientY-hold.y
  if(!hold.axis&&Math.hypot(dx,dy)>6)hold.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
  if(hold.axis!=='y')return
  pos=hold.pos+dy/hold.travel;layout()
 }
 stack.onpointerup=stack.onpointercancel=stack.onlostpointercapture=e=>{
  if(hold?.id!==e.pointerId)return
  const h=hold;hold=null
  if(e.type!=='pointerup'){block=performance.now()+350;return go(h.pos)}
  if(!h.axis)return go(pos)
  block=performance.now()+320
  const dx=e.clientX-h.x,dy=e.clientY-h.y
  if(h.axis==='x'&&Math.abs(dx)>40)return bank(tape+(dx<0?1:-1))
  const diff=dy/h.travel
  go(h.axis==='y'&&Math.abs(diff)>.22?Math.round(h.pos)+Math.sign(diff)*Math.max(1,Math.round(Math.abs(diff))):h.pos)
 }
 binSession={
  replace(i){pos=pair=binMemory[tape]=i;layout();covers[i].focus({preventScroll:true})},
  dispose(){cancelAnimationFrame(raf);binMemory[tape]=pair=index();stage.remove();roomArt.inert=false;origin?.focus({preventScroll:true})},
  key(e){
   if(e.key==='Escape')return shutBins()
   if(['ArrowLeft','ArrowRight'].includes(e.key))bank(tape+(e.key==='ArrowRight'?1:-1))
   if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();go(Math.round(pos)+(e.key==='ArrowDown'?1:-1))}
  }
 }
 build();covers[index()].focus({preventScroll:true})
}
function positionLeaf(b,i,d,f){
 const angle=52+38*f
 const tilt=[-.9,.25,-.55,-.12,.42][i%5]
 b.style.transform='translateY('+(-d*1.52+f*5)+'%) scale('+(1-d*.009)+') perspective(450cqw) rotateX(-'+angle+'deg) rotateZ('+tilt+'deg)'
 
}
function binControls(wood,bank){
 hit(wood,'Return to the aisle',[0,85,100,15],shutBins).id='binsBack'
 hit(wood,'Look up',[0,0,100,34],shutBins)
 tapes.forEach((t,i)=>{
  const label=hit(wood,t.title,[49+i*2.2,39.25+i*3.88,31+i,i===2?5.8:3.88],()=>bank(i))
  label.classList.add('divider')
  label.textContent=t.title
 })
}
