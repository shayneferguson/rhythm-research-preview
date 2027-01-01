// Keep the ink, moving details and touch targets on the same sheet.
;(()=>{
 const panel=document.querySelector('#panel')
 const wide=matchMedia('(min-width: 960px) and (min-aspect-ratio: 6/5)')
 const saved=new WeakMap()
 let current,drag,block=0
 function frame(){
  const surface=wide.matches && panel.querySelector('#labArt:not(.big,.closeup,.tuned,.seated) .stage, #fmArt:not(.atMic) .fmScene:not([hidden]), .viewScene,.deskScene,#bayScene')
  if(current && current.surface!==surface)current.surface.removeAttribute('data-wide')
  current=null
  if(!surface)return
  const holder=surface.parentElement
  const key=surface.classList.contains('stage')?'lab'+holder.dataset.room:
   surface.classList.contains('fmScene')?'radio'+fmRoom:
   surface.classList.contains('viewScene')?'shop'+view:surface.id==='bayScene'?'home':'desk'
  const defaults={lab0:.755,lab1:.51,lab2:.525,radio0:.575,radio1:.69,radio2:.80,shop0:.715,shop1:.50,desk:.565,home:.67}
  const positions=saved.get(surface)||{}
  saved.set(surface,positions)
  surface.setAttribute('data-wide','')
  current={surface,holder,key,positions}
  move(positions[key]??defaults[key]??.5)
 }
 function move(center){
  const {surface,holder,key,positions}=current
  const h=surface.offsetHeight
  if(!h)return
  const half=holder.clientHeight/(2*h)
  positions[key]=Math.min(1-half,Math.max(half,center))
  surface.style.setProperty('--look',(50-100*positions[key])+'%')
 }
 function pan(px){
  const {surface,key,positions}=current
  move(positions[key]+px/surface.offsetHeight)
 }
 function live(){
  return current&&!panel.closest('[hidden],[inert]')&&!current.surface.closest('[inert]')&&!document.querySelector('dialog[open]')
 }
 const onSheet=e=>live()&&current.surface.contains(e.target)
 panel.addEventListener('wheel',e=>{
  if(!onSheet(e)||e.ctrlKey||!e.deltaY)return
  e.preventDefault()
  pan(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1))
 },{passive:false})
 panel.addEventListener('pointerdown',e=>{
  block=0
  drag=onSheet(e)&&!e.target.closest('.knob,[data-cut],input,select')&&e.isPrimary&&!e.button?{id:e.pointerId,x:e.clientX,y:e.clientY,s:current.surface}:null
 },true)
 panel.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||drag.s!==current?.surface)return
  const dy=drag.y-e.clientY
  if(!drag.active){
   if(Math.abs(dy)<7)return
   if(Math.abs(dy)<Math.abs(drag.x-e.clientX)){drag=null;return}
   drag.active=true
   if(locationId==='shop')resetDig()
   panel.setPointerCapture(e.pointerId)
  }
  pan(dy)
  drag.y=e.clientY
  e.stopPropagation()
 },true)
 panel.addEventListener('pointercancel',()=>drag=null,true)
 panel.addEventListener('pointerup',e=>{
  if(drag?.active){block=performance.now()+350;e.stopPropagation()}
  drag=null
 },true)
 panel.addEventListener('click',e=>{
  if(e.detail&&performance.now()<block){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 document.addEventListener('keydown',e=>{
  if(!live()||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,textarea,select,[role=slider]'))return
  const amount={ArrowUp:-.14,ArrowDown:.14,PageUp:-.8,PageDown:.8}[e.key]
  if(amount){e.preventDefault();pan(amount*current.holder.clientHeight)}
 })
 panel.addEventListener('focusin',e=>{
  if(!onSheet(e)||!e.target.matches(':focus-visible'))return
  const rect=e.target.getBoundingClientRect()
  if(rect.bottom<30||rect.top>innerHeight-30)pan((rect.top+rect.bottom-innerHeight)/2)
 })
 new MutationObserver(list=>{
  if(list.some(r=>r.target===panel||r.target.matches('#labArt,#fmArt,.fmScene')))frame()
 }).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','data-room']})
 new ResizeObserver(frame).observe(panel)
 wide.addEventListener('change',frame)
 frame()
})()
