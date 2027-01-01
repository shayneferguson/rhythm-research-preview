let dj
function closeDJ(){dj?.dispose();dj=null}
function openDJ(e){
 if(dj)return
 if(!albums.length){syncFM();return tip('Waiting for Crate')}
 studioAudio()
 if(!ctx?.createScriptProcessor)return tip('This browser cannot run the turntables.')
 const origin=e?.currentTarget||$('.leftLP')
 const library=albums.slice().sort((a,b)=>Number(b.title==='Midtown')-Number(a.title==='Midtown'))
 const tracks=library.flatMap(tape=>tape.tracks.map(t=>({...t,tape:tape.title})))
 if(benchBar)tracks.push(benchBar)
 if(started||!audio.paused)pause()
 const session=dj=spinEngine(ctx),{sides,rate}=dj
 const art=$('#fmArt'),stage=document.createElement('section')
 art.inert=true
 stage.id='djStage';stage.ariaLabel='DJ rehearsal';stage.tabIndex=-1
 stage.innerHTML='<div id="djTable"><img src="dj.jpg" alt="Two black turntables and a silver battle mixer"><canvas width="814" height="1454" aria-hidden="true"></canvas></div>'
 panel.append(stage);stage.focus({preventScroll:true})
 const table=$('#djTable'),face=table.querySelector('img'),canvas=table.querySelector('canvas')
 const g=canvas.getContext('2d'),sx=814/560,sy=1454/1000
 g.scale(sx,sy)
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
 const rect=([x,y,w,h])=>[x/5.6,y/10,w/5.6,h/10]
 function button(id,label,box,fn){
  const b=hit(table,label,rect(box),fn)
  b.id='dj'+id;return b
 }
 function place(el,[x,y,w,h]){
  Object.assign(el.style,{left:x/5.6+'%',top:y/10+'%',width:w/5.6+'%',height:h/10+'%'})
  table.append(el);return el
 }
 function ink(box,cls){const el=document.createElement('span');el.className=cls;return place(el,box)}
 const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 let anim,closed=false
 session.dispose=()=>{
  closed=true;cancelAnimationFrame(anim);session.stop()
  stage.remove();art.inert=false;origin.focus({preventScroll:true})
 }
 function load(d,index){
  d.request?.abort()
  const req=d.request=new AbortController()
  Object.assign(d,{index,track:tracks[index],pcm:null,position:0,goal:0,tempo:1,held:false,playing:false,velocity:0,gain:0,error:false,pending:false})
  d.menu.value=index
  d.title.textContent=d.track.title
  d.title.style.fontSize=Math.min(4.15,98/d.track.title.length)+'cqw'
  d.loop=!!d.track.pcm
  if(d.loop){d.pcm=d.track.pcm;return}
  fetch('.'+d.track.audio,{signal:req.signal}).then(r=>{
   if(!r.ok)throw Error()
   return r.arrayBuffer()
  }).then(data=>req.signal.aborted?null:ctx.decodeAudioData(data)).then(b=>{
   if(req.signal.aborted||closed)return
   d.pcm=[b.getChannelData(0),b.getChannelData(b.numberOfChannels>1?1:0)]
   d.playing=d.pending;d.pending=false
  }).catch(()=>{if(!req.signal.aborted){d.error=true;d.pending=false}})
 }
 function toggle(d){
  studioAudio()
  if(d.error)load(d,d.index)
  if(!d.pcm){d.pending=!d.pending;return}
  if(d.position>=d.pcm[0].length-2)d.position=0
  d.playing=!d.playing
 }
 function cueDeck(d){d.position=d.goal=d.gain=d.velocity=0;d.playing=d.pending=false}
 function touch(b,down,move,up){
  let pid=null
  b.onpointerdown=e=>{
   if(pid!==null||e.button!==0)return
   e.preventDefault();studioAudio();pid=e.pointerId;b.setPointerCapture(pid);down(e)
  }
  b.onpointermove=e=>{if(pid===e.pointerId)move(e)}
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
   if(pid!==e.pointerId)return
   pid=null;up(e)
  }
 }
 function slider(id,label,box,vertical,read,write){
  const b=button(id,label,box,null)
  b.setAttribute('role','slider');b.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
  b.setAttribute('aria-valuemin',0);b.setAttribute('aria-valuemax',100)
  const update=n=>{write(clamp(n));b.setAttribute('aria-valuenow',Math.round(read()*100))}
  function move(e){
   const r=b.getBoundingClientRect()
   update(vertical?(r.bottom-e.clientY)/r.height:(e.clientX-r.left)/r.width)
  }
  touch(b,move,move,()=>{})
  b.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){e.preventDefault();update(read()+(['ArrowUp','ArrowRight'].includes(e.key)?.05:-.05))}
   if(e.key==='Home')update(0)
   if(e.key==='End')update(1)
  }
  b.ondblclick=()=>update(vertical?.91:.5)
  update(read())
 }
 function vinyl(d,x){
  const b=button('Vinyl'+d.name,'Deck '+d.name+', tap to play or pause, drag to scratch',[x-95,420,190,190],null)
  b.classList.add('vinyl')
  let cx,cy,radius,start,previous,gesture,pressed
  function point(e){return {x:e.clientX-cx,y:e.clientY-cy}}
  touch(b,e=>{
   const r=b.getBoundingClientRect()
   radius=r.width/2;cx=r.left+radius;cy=r.top+r.height/2
   pressed=e.timeStamp;previous=start=point(e);gesture=false
   d.goal=d.position;d.held=!!d.pcm;d.velocity=0
  },e=>{
   const p=point(e)
   if(!gesture&&Math.hypot(p.x-start.x,p.y-start.y)<3)return
   gesture=true
   if(!d.pcm)return
   const dx=p.x-previous.x,dy=p.y-previous.y
   const rr=Math.hypot(previous.x,previous.y)
   // One full revolution at 33 1/3 rpm is 1.8 seconds. Allow straight strokes through the spindle too.
   const angle=Math.atan2(previous.x*p.y-previous.y*p.x,previous.x*p.x+previous.y*p.y)
   const linear=(Math.abs(dx)>Math.abs(dy)?dx:dy)/radius*1.6
   const delta=rr<radius*.38||Math.abs(angle)>1.3||Math.abs(angle)<Math.hypot(dx,dy)/radius*.28?linear:angle
   d.goal=clamp(d.goal+delta*rate*1.8/(2*Math.PI),0,d.pcm[0].length-1)
   previous=p
  },e=>{
   if(d.held&&gesture)d.position=d.goal
   d.held=false;d.velocity=0
   if(!gesture&&e.type==='pointerup'&&e.timeStamp-pressed<330)toggle(d)
  })
  b.onclick=e=>{if(e.detail===0&&!e.pointerType)toggle(d)}
  d.vinyl=b
 }
 for(const [i,d] of sides.entries()){
  const x=i?462:89,left=i?274:34
  d.x=x
  vinyl(d,x)
  button('Start'+d.name,'Start or stop '+d.name,[i?502:142,587,58,49],()=>toggle(d))
  button('Cue'+d.name,'Return '+d.name+' to start',[i?354:0,347,78,72],()=>cueDeck(d))
  const menu=document.createElement('select')
  menu.ariaLabel='Load Crate beat on '+d.name
  tracks.forEach((t,n)=>menu.add(new Option(t.tape+' / '+t.title,n)))
  d.menu=place(menu,[left,646,214,80]);menu.onchange=()=>load(d,+menu.value)
  d.header=ink([left,653,213,24],'heading')
  d.title=ink([left+4,679,206,53],'cut')
  d.info=ink([left,736,213,24],'info')
  d.progress=ink([left+12,773,189,3],'groove')
  const strip=button('Seek'+d.name,'Seek on '+d.name,[left,763,211,39],null)
  function seek(e){
   if(!d.pcm)return
   const r=strip.getBoundingClientRect()
   d.position=d.goal=clamp((e.clientX-r.left-r.width*.055)/(r.width*.89))*(d.pcm[0].length-1)
  }
  touch(strip,seek,seek,()=>{})
  strip.onkeydown=e=>{if(d.pcm&&e.key.startsWith('Arrow'))d.position=clamp(d.position+(e.key==='ArrowRight'?5:-5)*rate,0,d.pcm[0].length-1)}
  button('Sync'+d.name,'Match tempo of '+d.name+' to the other record',[left,726,214,37],()=>{
   const o=sides[1-i]
   if(o.track.bpm&&d.track.bpm)d.tempo=d.tempo===1?clamp(o.track.bpm*o.tempo/d.track.bpm,.65,1.55):1
  })
  slider('Level'+d.name,'Level '+d.name,[i?276:215,497,58,83],true,()=>d.level,v=>d.level=v)
  load(d,i%tracks.length)
 }
 slider('Blend','Crossfader',[202,581,141,57],false,()=>session.mix,v=>session.mix=v)
 const exit=button('Exit','Return to the decks room',[0,0,560,345],closeDJ)
 let startY
 stage.addEventListener('pointerdown',e=>{if(e.target===exit||e.target===table||e.target===stage)startY=e.clientY})
 stage.addEventListener('pointerup',e=>{if(startY!=null&&e.clientY-startY>48)closeDJ();startY=null})
 stage.onpointercancel=()=>startY=null
 stage.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')closeDJ()}
 function crop(x,y,w,h,tx,ty,tw=w,th=h){g.drawImage(face,x*sx,y*sy,w*sx,h*sy,tx,ty,tw,th)}
 function stamp(el,text){if(el.textContent!==text)el.textContent=text}
 let lastUI=0
 function draw(now){
  if(closed)return
  anim=requestAnimationFrame(draw)
  if(!face.naturalWidth||now-lastUI<25)return
  lastUI=now
  g.clearRect(0,0,560,1000)
  for(const [i,d] of sides.entries()){
   const sec=(d.held?d.goal:d.position)/rate
   g.save();g.translate(d.x,515);g.beginPath();g.arc(0,0,39,0,Math.PI*2);g.clip()
   if(!window.streetFrozen||d.held)g.rotate(sec*Math.PI*2/1.8)
   crop(d.x-41,474,82,82,-41,-41);g.restore()
   if(d.lastPlaying!==d.playing)d.vinyl.setAttribute('aria-pressed',d.lastPlaying=d.playing)
   stamp(d.header,d.name+'  /  '+(d.error?'Retry':!d.pcm?'Loading':d.held?'Hold':d.playing?'Playing':'Cued'))
   stamp(d.info,fmt(sec)+'  /  '+(d.track.bpm?+(d.track.bpm*d.tempo).toFixed(1):'–')+' BPM')
   d.info.classList.toggle('matched',d.tempo!==1)
   d.progress.style.setProperty('--progress',d.pcm?100*sec*rate/d.pcm[0].length+'%':'0%')
   const cx=i?296:251,cy=i?555:568
   crop(cx-10,i?563:545,20,12,cx-10,cy-6)
   crop(cx-9,cy-5,18,10,cx-9,537+28*(1-d.level))
  }
  crop(272,595,10,18,259,595)
  crop(259,595,10,18,257+25*session.mix,595)
 }
 anim=requestAnimationFrame(draw)
}
