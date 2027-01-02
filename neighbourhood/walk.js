'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],audio=$('audio'),panel=$('#panel');
const places=['radio','shop','lab'],names=['RR Radio','Records','The Lab'],rooms=['Tune in','Dig through records','Step inside The Lab'];
const snippets={
 left:'<path d="M21 12H3m7-7-7 7 7 7"/>',right:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
 post:'<path d="M12 2v20M3 4h15l3 3-3 3H3zM21 13H6l-3 3 3 3h15z"/>',
 play:'<path stroke="none" fill="currentColor" d="M6 3v18l15-9Z"/>',pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 prev:'<path d="M5 5v14"/><path fill="currentColor" d="M19 5 7 12l12 7Z"/>',
 next:'<path d="M19 5v14"/><path fill="currentColor" d="m5 5 12 7-12 7Z"/>',
 grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'};
const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24">${snippets[n]}</svg>`,
 esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
 two=n=>String(n).padStart(2,'0'),wrap=(n,l)=>(n%l+l)%l;
let locationId='corner',stop=1,tape=0,slot=0,station=null,current=null,queue=[],cursor=0,started=false,drag,ignore=0,timeout,radioKey='';
const bonus={id:'margin'};
const songs=tapes.flatMap(r=>r.tracks),byId=new Map(songs.map(t=>[t.id,t]));
const img=t=>`<img alt="" src="${t===bonus?'h1':t.id}.jpg"  draggable="false">`;
function tip(text){
 clearTimeout(timeout);$('#message').textContent=text;
 timeout=setTimeout(()=>$('#message').textContent='',3000);
}
// One physical scroll surface. Artwork and hit regions use the same coordinates.
let outsideReturn='corner', savedX=0, mousePan=null
const lane=$('#lane'), corner=$('#corner'), controls=$('#controls')
function position(){
 if(corner.hidden)return
 const h=corner.clientHeight,w=corner.clientWidth
 const scale=Math.max(h,w/(w>=1000?2.115:2.12))
 lane.style.width=scale*2.115+'px'
 lane.style.height=scale+'px'
 lane.style.top=Math.min(0,(h-scale)*(w>=1000 ? .91 : .45))+'px'
 corner.scrollLeft=savedX*scale
}
function remember(){
 if(!corner.hidden&&lane.offsetHeight)savedX=corner.scrollLeft/lane.offsetHeight
}
corner.addEventListener('scroll',remember,{passive:true})
function targets(){
 const h=lane.offsetHeight,w=corner.clientWidth
 return [0,...[.165,.495,.821].map(v=>Math.max(0,Math.min(corner.scrollWidth-w,(.444+v*1.671)*h-w/2)))]
}
function navigate(n){
 const i=Math.max(0,Math.min(3,n))
 corner.scrollTo({left:targets()[i],behavior:quiet.matches?'instant':'smooth'})
}
function arrow(step){
 const xs=targets(),x=corner.scrollLeft
 const dest=step>0?xs.findIndex(v=>v>x+8):xs.findLastIndex(v=>v<x-8)
 navigate(dest<0?(step>0?3:0):dest)
}
corner.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
 e.preventDefault();corner.scrollLeft+=e.deltaY*(e.deltaMode===1?18:1)
},{passive:false})
corner.onpointerdown=e=>{
 if(e.pointerType!=='mouse'||e.button!==0)return
 mousePan={x:e.clientX,start:corner.scrollLeft,moved:false}
}
corner.onpointermove=e=>{
 if(!mousePan||e.pointerType!=='mouse')return
 const d=e.clientX-mousePan.x
 if(!mousePan.moved&&Math.abs(d)>4){mousePan.moved=true;corner.setPointerCapture(e.pointerId);corner.classList.add('panning')}
 if(mousePan.moved)corner.scrollLeft=mousePan.start-d
}
corner.onpointerup=corner.onpointercancel=()=>{mousePan=null;corner.classList.remove('panning')}
$$('#crossing [data-pan]').forEach(b=>b.onclick=()=>navigate(+b.dataset.pan))
$('#logo').onclick=()=>controls.showModal()
$('.lights').onclick=()=>$('#ambience').click()
$('.phone').onclick=()=>current?pause():$('#mid').click()
$('#seeWall').addEventListener('click',()=>controls.close(),true)
$('#track').addEventListener('click',()=>controls.close(),true)
// Entrance centres and widths measured on the approved block artwork.
const thresholds={home:[.487,.37],radio:[.246,.801],shop:[.595,.80],lab:[.678,.776]}
const inside=$('#inside')
let trip=[],sequenceId=0
function doorway(place,exit){
 const token=++sequenceId
 trip.forEach(a=>a.cancel());trip=[]
 const fx=(el,frames,opts)=>{
  const animation=el.animate(frames,{...opts,fill:'both'})
  trip.push(animation);return animation
 }
 function settle(){
  if(token!==sequenceId)return
  corner.hidden=locationId!=='corner'
  inside.hidden=locationId==='corner'
  if(inside.hidden)panel.replaceChildren()
  for(const animation of trip)animation.cancel()
  trip=[]
  corner.inert=false;inside.inert=false
  document.body.classList.remove('travelling')
 }
 if(quiet.matches||!thresholds[place]||!corner.animate){settle();return}
 const [cx,cy]=thresholds[place]
 const r=worldBounds(),w=corner.clientWidth,h=corner.clientHeight
 const x=Math.max(w*.08,Math.min(w*.92,r.left+cx*r.width))
 const y=Math.max(h*.30,Math.min(h*.84,r.top+cy*r.height))
 const ox=x+corner.scrollLeft,oy=y-lane.getBoundingClientRect().top
 const duration=exit?475:585,direction=exit?'reverse':'normal'
 const opts={duration,direction,easing:'linear'}
 document.body.classList.add('travelling')
 corner.inert=true;inside.inert=true
 lane.style.transformOrigin=ox+'px '+oy+'px'
 // Move the door toward the eye, then pass through the ink shadow.
 const lift=`translate3d(${w*.5-x}px,${h*.51-y}px,0) scale(2.45)`
 const through=fx(lane,[
  {transform:'none',easing:'cubic-bezier(.45,.02,.78,.6)'},
  {transform:lift,offset:.54},{transform:lift}
 ],opts)
 fx(corner,[{opacity:1},{opacity:1,offset:.27},{opacity:0,offset:.51},{opacity:0}],opts)
 fx(inside,[{opacity:0},{opacity:0,offset:.455},{opacity:1,offset:.73},{opacity:1}],opts)
 const holder=inside.querySelector('#labArt,#fmArt,.crateRoom,.storeArt,#bayScene')
 if(holder)fx(holder,[
  {transform:'scale(.93)'},{transform:'scale(.93)',offset:.45,easing:'cubic-bezier(.12,.65,.22,1)'},
  {transform:'scale(1)'}
 ],opts)
 inside.querySelectorAll('#labBar,#fmControls,.crateNav,.storeNav,.dividers').forEach(header=>
   fx(header,[{opacity:0},{opacity:0,offset:.69},{opacity:1,offset:.96},{opacity:1}],opts))
 through.finished.then(settle,()=>{})
}
function worldBounds(){return $('#world img').getBoundingClientRect()}
function room(name,angle=2){
 const old=locationId, out=name==='corner', fromStreet=old==='corner'
 if(document.body.classList.contains('travelling'))return
 if(fromStreet)remember()
 if(old==="shop"){fileRecord(false);shutBins(false)}
 if(old==="lab"){closeBench();stopLab()}
 if(old==="radio"){closeDJ();closeShow();stepBack(true)}
 if(name==='shop'&&old!=='shop'){storeBack=old==='lab'?'lab':'corner';view=angle;browsing=view===2}
 locationId=name
 if(out&&old==='home'&&location.hash==='#home')history.replaceState(null,'','/#block')
 if(!out)stop=name==='home'?1:places.indexOf(name)
 if(out||fromStreet){corner.hidden=false;position()}
 if(!out){
  inside.hidden=false;inside.className=name
  panel.replaceChildren()
  if(name==='home')bay.enter()
  if(name==='shop')shop()
  if(name==='radio')radio()
  if(name==='lab')lab()
 }
 window.dispatchEvent(new Event('cornerchange'))
 document.title=(out?'The Corner':name==='home'?'Bay Window':names[stop])+' · Rhythm Research'
 doorway(out?old:fromStreet?name:null,out)
}

// H1 stock, ink and second ink. Each jacket retains its own edition as it moves.
const inks={paper:'#ffefd0',stone:'#cbbda7',coal:'#211e1b',red:'#a3341d',amber:'#ffae38',umber:'#573a2a',wheat:'#e6c48b',clay:'#d96937'}
const editions={
 P:['paper','coal','red'], R:['red','paper','paper'], K:['coal','paper','amber'],
 A:['amber','coal','umber'], S:['stone','coal','coal'], U:['umber','paper','wheat'],
 W:['wheat','coal','red'], C:['clay','coal','coal'], B:['coal','amber','paper']
}
const swatches=['ARKPSRCUWBA','KAPURWSBKCR','RPKASURWBCA']
const colours=new Map(tapes.flatMap((t,a)=>t.tracks.map((track,i)=>[track.id,editions[swatches[a][i]].map(key=>inks[key])])))
const angles=[['window3','The window','The Corner through the shop window'],['aisle3','The bins','The shop aisle and the red wall of records'],['booth0','Listening desk','Two crates of records below the listening desk']]
let view=2,browsing=true,storeBack='corner',pair=0
const records=tapes.map(t=>t.tracks.map((track,i)=>({track,i})))
const artCache=new Map()
function sleeve(t){return `<img alt="" data-sleeve="${t.id}" draggable="false">`}
function paintCovers(){
 for(const el of $$('img[data-sleeve]:not([src])')){
  const track=byId.get(el.dataset.sleeve)
  if(track)coverArt(track).then(src=>{el.src=src})
 }
}
// Ink masks traced on the unmodified L1 illustration, relative to y=938.
// Leave the artist's wavy seams, the top folds and the paper between jackets unprinted.
const rows=[
 [
 [[35,246],[148,244],[199,246],[279,242],[378,246],[377,262],[330,255],[302,259],[215,260],[165,257],[112,260],[40,257],[29,255]],
 [[39,234],[66,232],[162,234],[201,232],[287,234],[342,231],[364,235],[369,240],[315,238],[254,240],[158,240],[115,238],[50,241],[35,240]],
 [[208,207],[240,208],[263,207],[334,210],[361,207],[362,229],[349,227],[304,229],[269,230],[246,227],[207,229]],
 [[64,186],[74,184],[126,187],[174,184],[209,186],[211,201],[202,205],[201,215],[159,216],[123,212],[77,213],[61,212]],
 [[63,167],[179,166],[230,167],[283,166],[348,171],[355,175],[320,176],[278,172],[237,173],[182,172],[108,174],[61,172]]
 ],[
 [[416,246],[435,242],[494,242],[518,238],[554,240],[593,238],[626,242],[683,240],[732,240],[736,256],[679,257],[645,254],[581,256],[523,253],[477,256],[430,254],[415,252]],
 [[574,202],[639,201],[709,203],[714,221],[685,220],[650,222],[606,221],[575,223]],
 [[421,192],[451,194],[480,191],[528,194],[567,191],[569,222],[523,222],[483,224],[443,224],[422,223]],
 [[535,138],[582,140],[608,139],[665,141],[670,167],[637,166],[596,167],[549,164],[536,161]]
 ]]
function fillBin(list,side){
 return rows[side].map((row,depth)=>{
   const pts=row,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
   const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
   const mask=pts.map(([a,b])=>`${(a-x)*100/w}% ${(b-y)*100/h}%`).join(',')
   const index=wrap(pair+2*(depth+1)+side,list.length),t=list[index]
   const sample=[31,53,75,42,63][(index+depth)%5]
   return `<button class="edge" aria-label="Bring ${esc(t.title)} to the front" data-rack="${index}" data-side="${side}" style="left:${x/8.14}%;top:${(938+y)/14.54}%;width:${w/8.14}%;height:${h/14.54}%;--stock:${colours.get(t.id)[0]};--mask:polygon(${mask});--sample:${sample}%;--wash:${[.65,.51,.7,.58,.5][depth]}">${sleeve(t)}</button>`
 }).reverse().join('')
}
function shop(filed=false){
 shutBins(false)
 fileRecord(false)
 
 const [file,name,desc]=angles[view]
 if(browsing){
  const list=tapes[tape].tracks
  const group=[pair,wrap(pair+1,list.length)]
  panel.innerHTML=`<div class="crateRoom bin">
    <div class="deskScene ${filed?"filed":""}">
     <img class="deskPicture" data-portrait="booth0.jpg" draggable="false" alt="Listening desk with a turntable and headphones">
     <button class="phones" data-needle aria-label="Play or pause the turntable"></button>
     <button class="platter" data-needle aria-label="Play or pause the record"></button>
     ${fillBin(list,0)}${fillBin(list,1)}
     ${group.map((j,k)=>`<button class="sleeve slot${k}" data-cut="${j}">${sleeve(list[j])}</button>`).join('')}
    </div></div>`
 }else{
  panel.innerHTML=`<div class="storeArt"><div class="viewScene roomSurface bin"><img data-portrait="${file}.jpg" alt="${desc}" draggable="false"></div></div>`
 }
 shopObjects()
 window.refreshRoomLife?.()
 reflect()
}
function flip(n){
 if(browsing)pair=wrap(pair+n,tapes[tape].tracks.length)
 else return showAngle(view+n)
 shop(true)
}
function markRecord(playing){
 paintCovers()
 const onDeck=current&&!station&&[pair,wrap(pair+1,tapes[tape].tracks.length)].some(i=>tapes[tape].tracks[i]===current)
 for(const b of $$('[data-cut]')){
  const t=tapes[tape].tracks[+b.dataset.cut],on=!station&&current===t
  b.setAttribute('aria-pressed',String(on&&playing))
  b.setAttribute('aria-label','Take out '+t.title)
 }
 if($('#listening'))showNeedle()
 if($('.deskScene'))$('.deskScene').classList.toggle('spinning',playing&&onDeck)
}

let fmRoom=0,skew=0,selected=0,albums=[],channels=[],connected=false,syncing=false,ctx,meters=[],sweep=null
const quiet=matchMedia('(prefers-reduced-motion:reduce)')
const fmTitles=['Booth','Tuner','Decks']
const mod=(n,l)=>(n%l+l)%l
const signal=()=>station||channels[selected]
function studioAudio(){
 if(!window.AudioContext)return
 try{
  if(!ctx){
   ctx=new AudioContext()
   const source=ctx.createMediaElementSource(audio)
   source.connect(ctx.destination)
   const split=ctx.createChannelSplitter(2)
   source.connect(split)
   meters=[0,1].map(i=>{
    let m=ctx.createAnalyser();m.fftSize=1024;split.connect(m,i)
    return {m,data:new Float32Array(m.fftSize),level:0}
   })
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{}
}
function animateMeters(){
 if(!$('#fmArt'))return
 if(fmRoom===1&&!quiet.matches&&!window.streetFrozen&&!document.hidden){
  meters.forEach(({m,data,level},i)=>{
   m.getFloatTimeDomainData(data)
   let power=0
   for(const v of data)power+=v*v
   const next=Math.min(1,Math.pow(power/data.length,.32)*2.3)
   const value=level+(next-level)*(next>level?.55:.12)
   meters[i].level=value
   $('#meter'+i).style.transform='rotate('+(-45+value*90)+'deg)'
  })
 }
 requestAnimationFrame(animateMeters)
}
async function syncFM(){
 if(syncing)return
 syncing=true
 try{
  const data={clock:Date.now()/1000,albums:tapes,stations,videos:films}
  skew=data.clock-Date.now()/1000
  albums=data.albums.filter(r=>r.tracks.length)
  for(const r of albums)r.tracks=r.tracks.map(t=>{
   const old=songs.find(o=>o.id===t.id)
   const track=old?Object.assign(old,t):t
   byId.set(t.id,track);return track
  })
  channels=data.stations.filter(s=>s.enabled&&s.ids.length)
  connected=true;syncLab(data.videos)
  if(station){
   const fresh=channels.find(s=>s.id===station.id)
   if(!fresh){audio.pause();station=null;current=null;started=false;$('#deck').hidden=true}
   else{station=fresh;selected=channels.indexOf(fresh)}
  }
  if(selected>=channels.length)selected=0
  if(!station&&current&&current!==bonus&&!albums.some(a=>a.tracks.includes(current)||a.tracks.some(t=>t.id===current.id))){
   audio.pause();current=null;started=false;$('#deck').hidden=true
  }
 }catch{connected=false}
 finally{syncing=false;renderFM();drawLab()}
}
function join(i=selected){
 if(!channels.length){syncFM();return tip('Waiting for Crate')}
 studioAudio();selected=mod(i,channels.length);tune(channels[selected])
}
function transport(){
 studioAudio()
 if(current)pause();else join()
}
function albumIndex(){
 const a=albums.findIndex(a=>a.tracks.some(t=>t.id===current?.id))
 return a<0?Math.max(0,albums.findIndex(a=>a.title===signal()?.title)):a
}
function cue(delta,cycle=false){
 if(!albums.length)return
 studioAudio()
 const a=albumIndex(),list=albums[mod(a+(cycle?1:0),albums.length)].tracks
 const i=list.findIndex(t=>t.id===current?.id)
 cursor=cycle?0:mod((i<0?(delta>0?-1:0):i)+delta,list.length)
 queue=list;station=null;play(queue[cursor])
}
function changeRoom(i){
 stepBack(true)
 fmRoom=mod(i,3)

 window.refreshRoomLife?.()
 $$('.fmScene').forEach((el,j)=>el.hidden=j!==fmRoom)

 renderFM()
}
function radio(){
 panel.innerHTML=`<div id="fmArt">
 <div class="fmScene"><img data-portrait="booth3.jpg" alt="Broadcast booth looking out over The Corner"><i class="tally"></i>
 <button class="hot mic" aria-label="Step up to the microphone"></button><button class="hot board" aria-label="Console, perform a private show"></button><button class="hot cans" aria-label="Headphones, visit decks"></button></div>
 <div class="fmScene" hidden><img data-portrait="tuner1.jpg" alt="Radio receiver under the rooftop aerial">
 <div class="glass"><i></i></div><div id="pointer"></div><i id="meter0"></i><i id="meter1"></i>
 <button class="hot knob" aria-label="Tuning dial, next station"></button>
 <button class="hot switch" aria-label="Receiver power, play or pause"></button>
 <div class="presets"></div></div>
 <div class="fmScene" hidden><img data-portrait="decks0.jpg" alt="Two decks and a wall of records">
 <i class="disk sideA"></i><i class="disk sideB"></i>
 <button class="hot shelf" aria-label="Record shelf, play next tape"></button>
 <button class="hot leftLP" aria-label="Open turntables from left deck"></button>
 <button class="hot rightLP" aria-label="Open turntables from right deck"></button>
 </div></div>`
 radioObjects()
 $('.mic').onclick=stepUp
 $('.switch').onclick=transport
 prepareHost()
 $('.board').onclick=openShow;$('.cans').onclick=()=>changeRoom(2)
 $('.leftLP').onclick=$('.rightLP').onclick=openDJ
 $('.shelf').onclick=()=>cue(0,true)
 const art=$('#fmArt')
 let start
 art.onpointerdown=e=>{
  if(!e.isPrimary)return
  start={x:e.clientX,y:e.clientY,knob:e.target.matches('.knob')}
  if(start.knob){studioAudio();e.target.setPointerCapture(e.pointerId)}
 }
 art.onpointermove=e=>{
  if(!start?.knob||!channels.length)return
  const amount=(e.clientX-start.x+start.y-e.clientY)/45
  sweep=Math.max(0,Math.min(channels.length-1,selected+amount));radioTunerNeedle(sweep)
 }
 art.onpointercancel=()=>{start=null;sweep=null;renderFM()}
 art.onpointerup=e=>{
  if(!start)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  if(!start.knob&&dy>54&&dy>Math.abs(dx)){start=null;return leaveScene()}
  if(start.knob&&Math.hypot(dx,dy)>7){
   e.target.dataset.block=Date.now()
   join(Math.round(sweep??selected))
  }else if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)){
   changeRoom(fmRoom+(dx<0?1:-1))
  }
  sweep=null;start=null;renderFM()
 }
 $('.knob').onclick=e=>{if(Date.now()-Number(e.currentTarget.dataset.block||0)>350)join(selected+1)}
 changeRoom(fmRoom);requestAnimationFrame(animateMeters)
}
function radioTunerNeedle(i){
 const v=channels.length>1?i/(channels.length-1):.5
 $('.glass i').style.left=(9+82*v)+'%'
 $('#pointer').style.transform='rotate('+(-115+230*v)+'deg)'
}
function renderFM(){
 if(!$('#fmArt'))return
 const active=started||!audio.paused,s=signal(),live=station||!current
 const now=s&&sequence(s)
 const a=albums[albumIndex()]
 $('#fmArt').classList.toggle('air',active)
 if($('#hostMic'))$('#hostMic').ariaLabel=active?'Pause radio':'Play radio'
 $('.switch').ariaLabel=active?'Receiver, pause':'Receiver, play'
 const row=$('.presets')
 const key=JSON.stringify(channels.map(s=>[s.id,s.title]))
 if(row.dataset.key!==key){
  row.dataset.key=key;row.replaceChildren()
  channels.forEach((c,i)=>{
   let b=document.createElement('button');b.setAttribute('aria-label','Tune to '+c.title);b.onclick=()=>join(i);row.append(b)
  })
 }
 radioTunerNeedle(sweep??selected)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncFM()})
setInterval(()=>{if(!current)renderFM()},2000)

let labRoom=0,zoomed=false,expanded=false,bank=0,cut=0,clips=[],movieID='',labResume=false
const banks=()=>albums.flatMap(a=>Array.from({length:Math.ceil(a.tracks.length/11)},(_,i)=>({name:a.title+(a.tracks.length>11?' '+(i+1):''),tracks:a.tracks.slice(i*11,i*11+11)})))
const bankNow=()=>banks()[bank]
const movie=()=>$('#projection')
function stopLab(){
 if(seated)standUp(true)
 if(tuned){expanded=false;closeTV()}
 const v=movie()
 if(v){v.pause();v.removeAttribute('src');v.load()}
 expanded=zoomed=false;labResume=false
}
function syncLab(list){
 const id=clips[cut]?.id
 clips=list.filter(c=>c.enabled)
 cut=Math.max(0,clips.findIndex(c=>c.id===id))
 if(!bankNow())bank=0
 if(movie()&&id!==clips[cut]?.id)loadCut(false)
 drawLab()
}
function screenFilm(start=false){
 const id=labRoom===2?'burn':'trapped'
 cut=Math.max(0,clips.findIndex(c=>c.id===id))
 loadCut(start)
}
function loadCut(start){
 const v=movie(),clip=clips[cut]
 if(!v)return
 if(!clip){v.pause();v.removeAttribute('src');v.removeAttribute('poster');v.load();return}
 const path='video/'+clip.id
 movieID=clip.id
 v.poster=path+'.jpg';v.src=path+'.mp4';v.muted=!clip.sound
 if(start)playMovie()
}
function playMovie(){
 const v=movie()
 if(!v||!clips[cut])return
 if(clips[cut].sound&&!audio.paused)pause()
 v.play().catch(e=>{if(e.name!=='AbortError')tip('Tap the screen to retry')})
}
function filmPower(){
 if(movie().paused)playMovie()
 else movie().pause()
}
function changeCut(step){
 if(!clips.length)return
 cut=mod(cut+step,clips.length);loadCut(true);drawLab()
}
function audition(i){
 const list=bankNow()?.tracks
 if(!list?.[i])return
 studioAudio()
 if(!station&&current?.id===list[i].id)return pause()
 station=null;queue=list;cursor=i;play(list[i])
}
function nextBank(step){
 if(!banks().length)return
 bank=mod(bank+step,banks().length)
 drawLab()
}
function labStep(step){
 if(labRoom)return changeCut(step)
 const n=bankNow()?.tracks.findIndex(t=>t.id===current?.id)
 if(n==null)return
 audition(mod(Math.max(0,n)+step,bankNow().tracks.length))
}
function beatPower(){
 if(current&&(!$('#labArt')?.classList.contains('bench')||bankNow()?.tracks.some(t=>t.id===current.id)))transport();else audition(0)
}
function labView(i){
 if(seated)standUp(true)
 if(tuned){expanded=false;closeTV()}
 const old=labRoom
 labRoom=mod(i,3);expanded=zoomed=false
 const v=movie()
 if(!labRoom&&old){labResume=!v.paused;v.pause()}
 if(labRoom&&labRoom!==old){screenFilm(!v.paused||labResume);labResume=false}
 drawLab()
}
function expandMovie(){
 if(labRoom===1&&!tuned)return openTV()
 expanded=!expanded
 if(expanded&&movie().paused)playMovie()
 drawLab()
}
function drawLab(){
 if(!$('#labArt'))return
 const v=movie(),clip=clips[cut],a=bankNow(),beat=labRoom===0
 const active=beat?(started||!audio.paused)&&(zoomed||a?.tracks.some(t=>t.id===current?.id)):!v.paused
 const selected=a?.tracks.findIndex(t=>t.id===current?.id)
 $('#labArt').classList.toggle('bench',beat&&!zoomed)
 $('#labArt').dataset.room=labRoom
 window.refreshRoomLife?.()
 $('#labArt').classList.toggle('big',expanded)
 $('#labArt').classList.toggle('closeup',zoomed)
 $$('.labPic').forEach((el,j)=>el.hidden=expanded||zoomed||j!==labRoom)
 $('#machine').hidden=!zoomed
 $('#glass').hidden=beat||(!clip&&labRoom!==1)
 $('#glass').classList.toggle('litScreen',Boolean(clip && v.poster)||expanded||!v.paused||v.currentTime>0)
 $('#glass button').ariaLabel=labRoom===1&&!tuned?'Watch TV':(v.paused?'Play ':'Pause ')+(clip?.title||'film')
 refreshTV()
 refreshSeat()
 $$('.pad').forEach((el,j)=>{
  if(j<11){
   el.disabled=!a?.tracks[j];el.ariaLabel=a?.tracks[j]?.title||'Empty pad'
   el.setAttribute('aria-pressed',beat&&active&&!station&&selected===j)
  }
 })

}
function lab(){
 panel.innerHTML=`<div id="labArt">
 <div class="stage">
 <div class="labPic"><img data-portrait="bench2.jpg" alt="The Lab sampler overlooking The Corner"><button id="mpc" aria-label="Open sampler pads"></button><button id="bins" aria-label="Browse records"></button><button id="speakers" aria-label="Play or pause beat"></button></div>
 <div class="labPic" hidden><img data-portrait="edit2.jpg" alt="CRT editing suite"><button id="vhs" aria-label="Play next videotape"></button><button id="camera" aria-label="Watch in loft"></button></div>
 <div class="labPic" hidden><img data-portrait="loft2.jpg" alt="Screening loft"><button id="sofa" aria-label="Sit on the couch and watch films"></button><button id="projector" aria-label="Project next video"></button></div>
 <div id="glass" hidden><video id="projection" playsinline preload="metadata"></video><button aria-label="Play or pause video"></button></div>
 </div>
 <div id="machine" hidden><img loading="lazy" src="bench2.jpg" alt=""><div id="keys"></div></div>
 </div>
 `
 labObjects()
 const v=movie()
 v.onplay=v.onpause=v.onended=drawLab
 v.onerror=()=>{if(v.hasAttribute('src'))tip('Video unavailable. Tap to retry.')}
 setupTV()
 setupSeat()
 $('#glass button').onclick=()=>labRoom===2?loftScreen():!tuned?openTV():expanded?expandMovie():movie().error?loadCut(true):filmPower()
 $('#mpc').onclick=openBench
 $('#bins').onclick=()=>{room('shop')}
 $('#speakers').onclick=beatPower
 $('#vhs').onclick=()=>changeCut(1);$('#projector').onclick=sitDown
 $('#camera').onclick=()=>labView(2)
 $('#sofa').onclick=sitDown
 let finger
 const art=$('#labArt')
 art.onpointerdown=e=>{if(e.target.matches('input,select')){finger=null;return}if(e.isPrimary)finger=[e.clientX,e.clientY]}
 art.onpointercancel=()=>finger=null
 art.onpointerup=e=>{
  if(!finger)return
  const x=e.clientX-finger[0],y=e.clientY-finger[1];finger=null
  if(y>54&&Math.abs(x)<y){art.blockUntil=Date.now()+350;return leaveScene()}
  if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)){
   art.blockUntil=Date.now()+350
   if(expanded||tuned||seated)changeCut(x<0?1:-1)
   else if(zoomed)nextBank(x<0?1:-1)
   else labView(labRoom+(x<0?1:-1))
  }
 }
 art.addEventListener('click',e=>{if(Date.now()<art.blockUntil)e.stopPropagation()},true)
 if(labRoom)screenFilm();drawLab()
}

function reflect(){
 window.bay?.state();drawLab();
 renderFM();
 const playing=started||!audio.paused;markRecord(playing);
 const onTape=!station&&tapes[0].tracks.includes(current)
 $('#mid').innerHTML=icon(onTape&&playing?'pause':'play')+'Midtown';
 $('#unlock').innerHTML=icon(current===bonus&&playing?'pause':'play')+'Rhymes in the Margin';
 $('#play').innerHTML=icon(playing?'pause':'play');
 $('#play').setAttribute('aria-label',playing?'Pause':'Play');
 if($('#listen')){
  const active=playing&&!station&&tapes[tape].tracks[slot]===current;
  $('#listen').innerHTML=icon(active?'pause':'play');
  $('#listen').setAttribute('aria-label',active?'Pause selected record':'Play selected record');
 }
 $$('[data-station]').forEach((b,i)=>{const active=station===stations[i]&&playing;
  b.setAttribute('aria-pressed',active);b.querySelector('.stationIcon').innerHTML=icon(active?'pause':'play')});
}
function play(t,offset=0){
 if(ctx?.state==="suspended")ctx.resume();
 if(!t)return;
 current=t;window.bay?.count(t,offset);started=true;audio.src='.'+t.audio;
 if(offset>0)audio.currentTime=offset;
 audio.play().catch(e=>{if(e.name!=='AbortError'&&current===t){started=false;reflect();tip('Tap play to try again.')}});
 $('#deck').hidden=false;
 $('#track').innerHTML=(t===bonus?img(t):sleeve(t))+`<span><b>${esc(t.title)}</b><small>${station?'RR Radio · '+esc(station.title):t===bonus?'The Wall':esc(tapes.find(r=>r.tracks.includes(t))?.title||'The Decks')}</small></span>`;
 $('#prev').hidden=$('#next').hidden=$('#seek').hidden=!!station;
 reflect();
}
function pick(){
 const list=tapes[tape].tracks;
 if(!station&&current===list[slot])return pause();
 queue=list;cursor=slot;station=null;play(list[slot]);
}
function skip(n){
 const inspectingOther=$('#listening')&&tapes[tape].tracks[slot]!==current
 cursor=wrap(cursor+n,queue.length);play(queue[cursor]);
 if(!inspectingOther&&locationId==='shop'&&tapes[tape].tracks===queue){slot=cursor;if($("#listening")){pair=slot;printJacket()}else if(!binSession&&browsing&&![pair,wrap(pair+1,queue.length)].includes(slot)){pair=slot;shop()}else markRecord(true)}
}
function sequence(s){
 const now=Date.now()/1000+skew;
 const show=s.shows.find(x=>x.start<=now&&now<x.start+x.duration);
 const ts=(show||s).ids.map(id=>byId.get(id)).filter(Boolean);
 const duration=ts.reduce((n,t)=>n+t.duration,0);
 let offset=wrap(now-(show?show.start:s.epoch),duration);
 for(const t of ts){if(offset<t.duration)return {t,offset,key:[s.id,show?.start,t.id,Math.floor(now-offset+.5)].join('/'),show};offset-=t.duration}
}
function tune(s){
 const x=sequence(s);if(!x)return tip('Station unavailable.');
 station=s;radioKey=x.key;play(x.t,x.offset);
}
function pause(){
 if(!audio.paused||started){started=false;audio.pause();reflect()}
 else if(station)tune(station);
 else if(current)play(current,audio.ended?0:audio.currentTime);
}
audio.onplaying=()=>{started=false;reflect()};
audio.onpause=reflect;
audio.onerror=()=>{started=false;reflect();tip('Could not load this track. Please try again.')};
audio.onended=()=>station?tune(station):skip(1);
audio.ontimeupdate=()=>{if(current&&!station){$('#seek').value=1000*audio.currentTime/current.duration;$('#seek').style.setProperty('--time',$('#seek').value/10+'%')}};
$('#seek').oninput=e=>{if(current&&!station)audio.currentTime=current.duration*e.target.value/1000};
setInterval(()=>{if(station&&!audio.paused&&!started&&sequence(station)?.key!==radioKey)tune(station)},1500);
const actions={play:pause,prev:()=>skip(-1),next:()=>skip(1),close:()=>document.querySelector('dialog[open]')?.close()};
$('#track').onclick=()=>{
 if(current===bonus)return room('corner');if(station||!songs.includes(current))return room('radio');
 tape=tapes.findIndex(r=>r.tracks.includes(current));slot=tapes[tape].tracks.indexOf(current);if(locationId!=='shop')room('shop');pair=slot;browsing=true;shop();
};
document.onclick=e=>{
 const b=e.target.closest('button');if(!b||Date.now()<ignore)return;
 const d=b.dataset;
 if('dig' in d||'return' in d){browsing='dig' in d;if(!browsing)view=1;return shop()}
 if(d.rack!==undefined){pair=wrap(+d.rack-Number(d.side),tapes[tape].tracks.length);shop(true);return}
 if(d.pair)return flip(+d.pair)
 if('needle' in d){
  const list=tapes[tape].tracks
  if(!station&&[list[pair],list[wrap(pair+1,list.length)]].includes(current))return pause()
  slot=pair;return pick()
 }
 if(d.view)return flip(+d.view)
 if(d.cut!==undefined)return liftRecord(+d.cut,b)
 if(d.pan)return;
 if(d.place)return room(d.place);
 if(d.stop!==undefined)return navigate(+d.stop);
 if(d.do)return actions[d.do]();
 
 
 if(d.station!==undefined){const s=stations[+d.station];return station===s?pause():tune(s)}
};
document.onkeydown=e=>{
 if($('dialog[open]')||e.target.matches('input'))return;
 if($('#listening')){
  if(e.key==='Escape')fileRecord()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')nextJacket(e.key==='ArrowRight'?1:-1)
  return
 }
 if(binSession)return binSession.key(e)
 if(seated&&e.key==='Escape')return standUp()
 if(tuned&&e.key==='Escape')return closeTV()
 if((tuned||seated)&&e.target.matches('select'))return
 if(e.key==='Escape'){if(locationId==='shop')return leaveScene();if(locationId==='lab'&&(expanded||zoomed)){expanded=zoomed=false;return drawLab()}if(locationId==='shop'&&browsing){browsing=false;return shop()}if(locationId==='corner')return navigate(0);return room(outsideReturn)}
 if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
 const step=e.key==='ArrowRight'?1:-1;
 if(tuned||seated)changeCut(step);else if(locationId==='lab')labView(labRoom+step);else if(locationId==='radio')changeRoom(fmRoom+step);else if(locationId==='corner')arrow(step);
 else if(locationId==='shop')flip(step);
};
function leaveScene(){
 if(binSession)return shutBins()
 if(seated)return standUp()
 if(tuned)return closeTV()
 if($('#fmArt.atMic'))return stepBack()
 ignore=Date.now()+400
 if(locationId==='lab'&&(expanded||zoomed)){expanded=zoomed=false;drawLab();return}
 room(locationId==='shop'?storeBack:outsideReturn)
}
$('#prev').innerHTML=icon('prev');$('#next').innerHTML=icon('next');

new ResizeObserver(()=>position()).observe(corner);
$('#mid').onclick=()=>{if(!station&&tapes[0].tracks.includes(current))return pause();tape=slot=0;pick()};
room('corner');reflect();syncFM();
;(()=>{
 if(location.hash!=='#block')return
 function start(){
  if(document.getElementById('arrival'))return
  observer.disconnect()
  if(locationId==='corner'){corner.scrollLeft=targets()[2];remember()}
 }
 const observer=new MutationObserver(start)
 observer.observe(document.body,{childList:true,subtree:true})
 start()
})()

// Decode likely room art before the user reaches a door.
