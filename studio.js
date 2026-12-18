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
   if(!room.open)room.showModal()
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
