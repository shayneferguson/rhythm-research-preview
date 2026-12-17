;(()=>{
 const room=document.getElementById('room028'), view=room.querySelector('#studioView')
 const pic=view.querySelector('img'), mac=view.querySelector('button'), sign=document.getElementById('mast028')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pending, sequence=0, fade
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
   try{await prepare()}catch{
    if(id!==sequence)return
    history.replaceState(null,'',location.pathname+location.search)
    document.getElementById('program-status').textContent='Studio unavailable. Tap the sign to try again.'
    return
   }
   if(id!==sequence)return
   if(!room.open)room.showModal()
   frame()
   dissolve(0,1)
  }else if(room.open){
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
  if(location.hash!=='#studio')history.pushState({studio028:true},'','#studio')
  change()
 })
 function leave(){
  if(location.hash!=='#studio')return
  if(history.state?.studio028)history.back()
  else{history.replaceState(null,'',location.pathname+location.search);change()}
 }
 mac.addEventListener('click',leave)
 room.addEventListener('cancel',e=>{e.preventDefault();leave()})
 window.addEventListener('popstate',change)
 function ready(){
  if(location.hash==='#studio')change()
  else if(!navigator.connection?.saveData)prepare().catch(()=>{})
 }
 if(document.body.dataset.phase==='ready')ready()
 else window.addEventListener('street-ready',ready,{once:true})
})()
