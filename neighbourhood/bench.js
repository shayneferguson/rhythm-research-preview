let bench
function closeBench(){bench?.close();bench=null}
function openBench(){
 if(bench)return
 const tracks=albums.flatMap(a=>a.tracks.map(t=>({...t,tape:a.title})))
 if(!tracks.length){syncFM();return tip('Waiting for Crate')}
 studioAudio()
 if(!ctx)return tip('Audio unavailable')
 if(started||!audio.paused)pause()
 const stage=document.createElement('section'),art=$('#labArt')
 stage.id='benchStage';stage.tabIndex=-1;stage.ariaLabel='Beat Bench'
 stage.innerHTML='<div id="beatBox"></div>'
 art.inert=true;panel.append(stage);stage.focus({preventScroll:true})
 const box=$('#beatBox'),pads=[]
 function place(tag,x,y,w,h,cls=''){
  const el=document.createElement(tag);el.className=cls
  Object.assign(el.style,{left:x/5.6+'%',top:y/10+'%',width:w/5.6+'%',height:h/10+'%'})
  box.append(el);return el
 }
 function btn(label,x,y,w,h,fn){
  const b=place('button',x,y,w,h,'objectHit')
  b.ariaLabel=label;b.onclick=()=>{studioAudio();fn()}
  return b
 }
 const s=bench=chops(ctx,paint)
 const title=place('select',185,307,170,78)
 title.ariaLabel='Load from Crate'
 tracks.forEach((t,i)=>title.add(new Option(t.tape+' / '+t.title,i)))
 const lcd=place('strong',202,330,137,23),info=place('strong',201,352,139,22)
 info.setAttribute('role','status')
 title.onchange=()=>{studioAudio();s.load(tracks[+title.value])}
 const wave=place('canvas',175,398,176,30);wave.width=352;wave.height=60
 const g=wave.getContext('2d')
 const strip=btn('Move chop start',164,389,192,53,()=>{})
 let finger
 strip.onpointerdown=e=>{finger=e.pointerId;strip.setPointerCapture(finger)}
 strip.onpointerup=e=>{
  if(e.pointerId!==finger)return
  const r=wave.getBoundingClientRect()
  s.shift(s.max*(e.clientX-r.left)/r.width);finger=null
 }
 strip.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')s.shift(s.offset+(e.key==='ArrowLeft'?-1:1)*30/s.bpm)}
 const dial=btn('Drag to fine tune start, tap for larger pads',387,406,84,92,()=>{})
 let y,moved
 dial.onpointerdown=e=>{y=e.clientY;moved=false;dial.setPointerCapture(e.pointerId)}
 dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId)&&Math.abs(e.clientY-y)>4)moved=true}
 dial.onpointerup=e=>{if(moved)s.shift(s.offset+(y-e.clientY)*.005)}
 function zoom(){box.classList.toggle('near');dial.setAttribute('aria-pressed',box.classList.contains('near'))}
 dial.onclick=e=>{if(s.error)s.load(s.track);else if(!e.detail||!moved)zoom()}
 function back(){if(box.classList.contains('near'))zoom();else closeBench()}
 btn('Back to the room',0,0,560,310,back)
 btn('Back',0,725,560,275,back)
 const note=place('span',285,839,123,103,'note')
 note.textContent='Screen / Crate\nStrip / chop\nDial / zoom\nCables / back'
 for(let i=0;i<16;i++){
  const row=3-(i>>2),col=i%4
  const b=btn('Chop '+(i+1),[204,203,202,201][row]+col*(45.5+row*.5),484+row*47,42,42,()=>s.hit(i))
  b.classList.add('rubber')
  b.onpointerdown=e=>{e.preventDefault();studioAudio();s.hit(i)}
  b.onclick=e=>{if(!e.detail&&!e.pointerType)s.hit(i)}
  pads.push(b)
 }
 const rec=btn('Record pad loop',20,636,58,70,s.record)
 btn('Undo',79,636,61,70,s.undo)
 btn('Clear loop',140,636,54,70,s.clear)
 btn('Play loop',393,636,78,70,s.play)
 btn('Stop',472,636,58,70,s.stop)
 function label(txt,x,w){place('span',x,687,w,27,txt==='CLR'?'':'wide').textContent=txt}
 label('REC',28,56);label('UNDO',80,56);label('CLR',141,54);label('PLAY',400,72);label('STOP',470,50)
 // The same transport stays reachable in the tight view using the switches above the pads.
 const alt=[['REC',s.record],['UNDO',s.undo],['PLAY',s.play],['STOP',s.stop]]
 alt.forEach(([name,fn],i)=>{
  const b=btn(name,173+i*52,437,51,46,fn)
  b.classList.add('aux')
  const l=place('span',175+i*52,460,48,21,'aux')
  l.textContent=name
 })
 const steps=place('canvas',202,373,136,5);steps.width=320;steps.height=12
 const line=steps.getContext('2d')
 let drawn
 function paint(){
  if(!s.track)return
  const ready=!!s.buffer
  if(ready&&s.buffer!==drawn){
   drawn=s.buffer
   const data=drawn.getChannelData(0),bins=176
   s.peaks=Array.from({length:bins},(_,i)=>{
    let m=0
    for(let j=Math.floor(i*data.length/bins);j<(i+1)*data.length/bins;j+=41)m=Math.max(m,Math.abs(data[j]))
    return m
   })
  }
  g.clearRect(0,0,352,60)
  if(ready){
   g.fillStyle='#ffdfa2'
   s.peaks.forEach((v,i)=>g.fillRect(i*2,30-v*26,1.5,52*v))
   g.fillStyle='#bc3014';g.fillRect((s.offset/s.buffer.duration)*352,0,Math.max(4,352*(s.buffer.duration-s.max)/s.buffer.duration),60)
  }else drawn=null
  lcd.textContent=s.track.title
  lcd.style.fontSize=Math.min(3.35,48/s.track.title.length)+'cqw'
  const state=s.armed?(s.running?'REC':'ARM'):s.running?'PLAY':s.volatile?'TEMP':'CUE'
  info.textContent=s.error?'Tap dial to retry':!ready?'Loading':state+' '+s.bpm+' / '+s.offset.toFixed(2)+'s'
  info.style.fontSize='2.8cqw'
  rec.classList.toggle('armed',s.armed);rec.setAttribute('aria-pressed',s.armed)
  line.clearRect(0,0,320,12)
  s.events.forEach((a,i)=>{line.fillStyle=i===s.step?'#fff2b2':a.length?'#561300':'#542b0b55';line.fillRect(i*20,0,16,10)})
  for(let j=s.lights.length-1;j>=0;j--){
   const [time,p]=s.lights[j]
   if(time>ctx.currentTime)continue
   s.lights.splice(j,1)
   const pad=pads[p];clearTimeout(pad.timer);pad.classList.add('lit');pad.timer=setTimeout(()=>pad.classList.remove('lit'),120)
  }
 }
 stage.onclick=e=>{if(e.target===stage)back()}
 stage.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')back()}
 s.close=()=>{s.dispose();stage.remove();art.inert=false;$('#mpc')?.focus({preventScroll:true})}
 title.value=Math.max(0,tracks.findIndex(t=>t.id===current?.id))
 s.load(tracks[+title.value])
}
