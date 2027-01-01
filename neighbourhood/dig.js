'use strict'
const digMotion=()=>!quiet.matches&&!window.streetFrozen
const durationInk=n=>Math.floor(n/60)+':'+two(Math.floor(n%60))
function liftRecord(index,source){
 if($('#listening'))return
 slot=index
 const desk=$('#deepBins')||$('.deskScene'),area=document.createElement('section')
 area.id='listening';area.ariaLabel='Listening desk'
 area.innerHTML='<div id="wood"><img id="tabletop" src="listen.jpg" draggable="false" alt="Silver turntable on the listening counter"><button id="jacket"><span class="fold"><span class="front"></span><span class="notes"></span></span></button></div>'
 panel.append(area);desk.inert=true
 const j=$('#jacket')
 j.onclick=()=>{
  const back=j.classList.toggle('over')
  j.setAttribute('aria-pressed',back)
  j.ariaLabel=(back?'Show front of ':'Read liner notes for ')+tapes[tape].tracks[slot].title
  if(back)j.setAttribute('aria-description',$('#jacket .notes').innerText)
  else j.removeAttribute('aria-description')
 }
 deskControls($('#wood'))
 printJacket()
 if(source&&digMotion()){
  const a=source.getBoundingClientRect(),b=j.getBoundingClientRect()
  j.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+a.width/b.width+','+a.height/b.height+') rotate(-5deg)',transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:440,easing:'cubic-bezier(.2,.8,.2,1)'})
 }
 j.focus({preventScroll:true})
}
function printJacket(){
 const release=tapes[tape],track=release.tracks[slot],live=albums.find(a=>a.id===release.id)||release
 const j=$('#jacket'),id=['MT','UP','DT'][tape]+' '+two(slot+1)
 j.classList.remove('over');j.setAttribute('aria-pressed','false')
 j.ariaLabel='Read liner notes for '+track.title;j.removeAttribute('aria-description')
 const front=$('#jacket .front')
 front.innerHTML=sleeve(track)
 coverArt(track).then(src=>{if(front.firstElementChild?.dataset.sleeve===track.id)front.firstElementChild.src=src})
 stampDisc(track,id)
 const back=$('#jacket .notes')
 back.dataset.tape=tape
 back.innerHTML='<span class="edition"><b>'+esc(live.title)+'</b><b>'+id+'</b></span><strong>'+esc(track.title)+'</strong><span class="credits">'+esc(live.credit||'Rhythm Research')+' · '+esc(live.notes||live.kind)+'</span><span class="running">'+release.tracks.map((t,i)=>'<span class="'+(i===slot?'chosen':'')+'"><i>'+two(i+1)+'</i><b>'+esc(t.title)+'</b><time>'+durationInk(t.duration)+'</time></span>').join('')+'</span><span class="stamp">'+track.bpm+' BPM &nbsp; / &nbsp; '+durationInk(track.duration)+'</span>'
 const art=document.createElement('span')
 art.className='marginPrint'
 back.append(art)
 coverArt(track).then(src=>{art.style.backgroundImage='url('+src+')'})
 fitNotes()
 document.fonts.ready.then(()=>{if(j.isConnected)fitNotes()})
 showNeedle()
}
function fitNotes(){
 for(const el of $$('#jacket strong,#jacket .running b,#jacket .credits')){
  if(el.clientWidth&&el.scrollWidth>el.clientWidth){
   el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*(el.clientWidth-3)/el.scrollWidth*100/$('#jacket').clientWidth)+'cqw'
  }
 }
}
function nextJacket(n){
 slot=wrap(slot+n,tapes[tape].tracks.length)
 pair=slot;printJacket()
 if(digMotion())$('#jacket').animate([{transform:'translateX('+n*32+'%) rotate('+n*6+'deg)'},{transform:'none'}],{duration:280,easing:'ease-out'})
}
function fileRecord(redraw=true){
 const area=$('#listening')
 if(!area)return
 area.remove()
 const desk=$('#deepBins')||$('.deskScene')
 if(desk)desk.inert=false
 if(!redraw)return
 if(binSession)return binSession.replace(slot)
 if(![pair,wrap(pair+1,tapes[tape].tracks.length)].includes(slot)||!$('[data-cut="'+slot+'"]'))pair=slot
 shop(true)
 const b=$('[data-cut="'+slot+'"]')
 b?.focus({preventScroll:true})
 if(b&&digMotion())b.animate([{transform:'translateY(-65%) rotate(-4deg)'},{transform:'none'}],{duration:310,easing:'ease-out'})
}
function showNeedle(){
 const t=tapes[tape].tracks[slot],on=current===t&&!station&&(started||!audio.paused)
 $('#wood').classList.toggle('on',on)
 const r=$('#pitchRail');r.disabled=station!=null||current!==t;r.value=r.disabled?0:audio.currentTime*1000/t.duration
 const lp=$('#drop')
 lp.ariaLabel=(on?'Pause ':'Drop needle on ')+t.title
 lp.setAttribute('aria-pressed',on)
}
function drop(){
 const t=tapes[tape].tracks[slot]
 if(connected&&!albums.some(a=>a.tracks.some(x=>x.id===t.id)))return tip('This track is no longer in Crate.')
 pick()
}
document.addEventListener('pointerdown',e=>{
 if($('#folio[open]')||binSession&&!$('#listening'))return
 if(e.target.matches('input')||!e.isPrimary||locationId!=='shop'||e.button!==0)return
 const art=$('#wood')||$('.deskScene')||$('.viewScene')
 if(!art)return
 const r=art.getBoundingClientRect()
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,near:!!$('#wood'),records:browsing&&e.clientY>r.top+.58*r.height,cover:e.target.closest('[data-cut]')}
})
function resetDig(){
 if(drag?.cover)drag.cover.style.transform=''
 drag=null
}
document.addEventListener('pointercancel',resetDig)
document.addEventListener('pointermove',e=>{
 if(!drag?.cover||drag.id!==e.pointerId||!digMotion())return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.cover.style.transform='translateY('+Math.max(-85,Math.min(12,dy*.65-Math.abs(dx)*.2))+'px) rotate('+Math.max(-6,Math.min(6,dx*.06))+'deg)'
})
document.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {x,y,records,cover,near}=drag,dx=e.clientX-x,dy=e.clientY-y
 resetDig()
 if(locationId!=='shop')return
 if(cover&&dy< -28&&-dy>Math.abs(dx)){ignore=Date.now()+350;return liftRecord(+cover.dataset.cut,cover)}
 if(dy>54&&dy>Math.abs(dx)){ignore=Date.now()+350;return near?fileRecord():leaveScene()}
 if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)){
  ignore=Date.now()+350
  const step=dx<0?1:-1
  if(near)nextJacket(step)
  else if(records)flip(step)
  else showAngle(view+step)
 }
})
document.addEventListener('click',e=>{
 if(locationId==='shop'&&Date.now()<ignore&&e.detail){e.stopPropagation();e.preventDefault()}
},true)
function deskControls(wood){
 function control(id,label,x,y,w,h,fn){
  const b=hit(wood,label,[x/5.6,y/10,w/5.6,h/10],fn)
  b.id=id
 }
 control('drop','Play record',44,154,354,312,drop)
 control('listenPhones','Listen through headphones',72,0,399,146,drop)
 control('returnBin','Return to the crates',0,880,560,120,()=>fileRecord())
 control('nextDisc','Next sleeve',463,242,97,545,()=>nextJacket(1))
 control('prevDisc','Previous sleeve',0,495,62,366,()=>nextJacket(-1))
 const print=document.createElement('canvas')
 print.width=print.height=220;print.id='centreInk'
 wood.append(print)
 const cable=document.createElement('img')
 cable.src='listen.jpg';cable.id='lead';cable.alt='';wood.append(cable)
 const rail=document.createElement('input')
 rail.type='range';rail.id='pitchRail';rail.min=0;rail.max=1000;rail.value=0;rail.ariaLabel='Seek through record'
 rail.oninput=()=>{
  if(station||current!==tapes[tape].tracks[slot])return
  audio.currentTime=current.duration*rail.value/1000
 }
 wood.append(rail)
 hit(wood,'Headphones, save to your apartment',[4,0,45,14],()=>bay.inspect(tapes[tape].tracks[slot])).style.zIndex=6
}
function stampDisc(track,id){
 const c=$('#centreInk').getContext('2d')
 c.clearRect(0,0,220,220);c.save();c.translate(110,110)
 c.font='22px CornerInk';c.fillStyle='#2d160e';c.textAlign='center'
 const word='RHYTHM RESEARCH'
 for(let n=0;n<word.length;n++){c.save();c.rotate((n-7)*.153);c.fillText(word[n],0,-74);c.restore()}
 c.font='31px CornerInk';c.fillText(id,0,66)
 c.restore()
}
audio.addEventListener('timeupdate',()=>{
 const rail=$('#pitchRail')
 if(rail&&current===tapes[tape].tracks[slot]&&!station)rail.value=1000*audio.currentTime/current.duration
})
