// Coalesce ambient changes into one paint. Sample the original curves by
// elapsed time. Pointer feedback and fast drops still run at display speed.
const streetClock=(()=>{
 const tasks=new Map()
 let timer=0,frame=0,due=Infinity,serial=0
 function arm(){
  if(frame||document.hidden)return
  let next=Infinity
  for(const job of tasks.values())next=Math.min(next,job.at)
  if(next===due)return
  clearTimeout(timer);due=next
  if(isFinite(next))timer=setTimeout(()=>{frame=requestAnimationFrame(flush)},Math.max(0,next-performance.now()-9))
 }
 function flush(){
  due=Infinity
  const now=performance.now()
  for(const [id,job] of Array.from(tasks)){
   if(job.at<=now+10&&tasks.delete(id))job.fn(now)
  }
  frame=0;arm()
 }
 document.addEventListener('visibilitychange',()=>{
  clearTimeout(timer);cancelAnimationFrame(frame);frame=0;due=Infinity;arm()
 })
 return {
  next(fn,ms=50){
   const at=(Math.floor((performance.now()+12)/ms)+1)*ms
   tasks.set(++serial,{fn,at});arm();return serial
  },
  cancel(id){if(tasks.delete(id))arm()}
 }
})()
const $=id=>document.getElementById(id),audio=document.querySelector('audio')
const beats=[["Downtown", "", "", 0, 1773.09689, "#cb705b", [[0, "Higher than the Train Tracks", 71], [175.77465, "Memento in a Matchbox", 74], [331.45032, "Fulton Voices after Midnight", 76], [494.80032, "Nobody Answers the Buzzer", 76], [645.50032, "Wurli at the Borderline", 78], [816.93032, "East Side Eclipse", 79], [987.04689, "Out of Reach of the Bells", 80], [1155.04689, "The Basement Has a Second Basement", 81], [1296.62689, "Flutes in the Crawlspace", 82], [1453.57689, "Weatherproof Alibi", 83], [1615.09689, "Whole Again by Morning", 80]]], ["Midtown", "", "", 0, 1769.71571, "#d7b362", [[0, "Bodega Dojo", 85], [169.04, "A Choir Made of Static", 86], [325.31907, "Blue Hour Vibes", 88], [454.28907, "Outpost Record Exchange", 88], [617.92544, "Two Steps with You", 89], [768.93669, "Moments between Train Stops", 90], [927.76669, "Velvet Torque", 90], [1045.10002, "The Record Store Owes Me Money", 92], [1212.05655, "Without Saying a Word", 92], [1368.21655, "Mismatched Cufflinks", 93], [1512.39655, "Evidence Room Funk", 94], [1655.37528, "Brass in the Afternoon", 94]]], ["Uptown", "", "", 0, 1795.64383, "#7bb39b", [[0, "Ode to a Vanishing Footstep", 95], [141.47367, "Sunday on 108th", 96], [271.47367, "Silk Tapers at the Back Door", 96], [411.14367, "Bodega Butterflies", 98], [528.68469, "Golden Age Parking Ticket", 100], [682.28469, "Timbs on the Dance Floor", 100], [816.05469, "Double Parked at the Function", 101], [949.08399, "Knuckles on the Service Door", 102], [1098.91399, "Uptown Hands in the Air", 104], [1228.12476, "The Wah Walks with a Limp", 106], [1372.72476, "Strings for the Getaway Driver", 108], [1514.65476, "Searching the Coat for Cash", 110], [1662.73476, "Motown after the Last Train", 110]]]]
beats.push(["Lovebirds", "", "", 0, 2319, "#a0c9af", [[0.0, "Harp at the Window", 70], [205.71427083333333, "Dust in the Sunbeam", 70], [397.71427083333333, "Paper Lantern Morning", 71], [590.1971666666667, "Rain Between Stations", 72], [780.0563333333333, "Wood and Warmth", 72], [966.723, "Small Hours Sanctuary", 68], [1165.154375, "Yesterday Moves Slowly", 74], [1345.6313125, "Blue Room Breathing", 73], [1533.2062916666666, "Above the Rooftops", 72], [1723.3432916666666, "Petals on the Turntable", 74], [1904.6045416666666, "A Place to Sit", 68], [2106.9256875, "After the Last Thought", 69]]])
// Index 3 remains the original meditation mix. Each discovery has a separate recording.
beats.push(...[["The Leak / 002", "", "", 0, 213.333333, "#9ebfaf", [[0, "Glass in the Gutter", 81]]], ["Bodega Flowers", "", "", 0, 174.545465, "#a0c9af", [[0, "Bodega Flowers", 88]]], ["Rooftop Antennas", "", "", 0, 178.604649, "#a0c9af", [[0, "Rooftop Antennas", 86]]], ["Under the Viaduct", "", "", 0, 214.736848, "#a0c9af", [[0, "Under the Viaduct", 76]]], ["Porchlight Prayer", "", "", 0, 201.481474, "#a0c9af", [[0, "Porchlight Prayer", 81]]], ["Payphone Static", "", "", 0, 203.294127, "#a0c9af", [[0, "Payphone Static", 85]]], ["Better Days Owed", "", "", 0, 204.0, "#a0c9af", [[0, "Better Days Owed", 80]]], ["Research028", "", "", 0, 189.767438, "#a0c9af", [[0, "Window Writing", 86]]], ["Platform Shoes", "", "", 0, 185.454535, "#a0c9af", [[0, "Platform Shoes", 88]]], ["Cardboard Crown", "", "", 0, 172.584263, "#a0c9af", [[0, "Cardboard Crown", 89]]], ["Copper Wire", "", "", 0, 194.157302, "#a0c9af", [[0, "Copper Wire", 89]]], ["Woodward in Winter", "", "", 0, 211.94805, "#a0c9af", [[0, "Woodward in Winter", 77]]], ["Corner Store Roses", "", "", 0, 204.0, "#a0c9af", [[0, "Corner Store Roses", 80]]], ["Last Bus Out", "", "", 0, 192.0, "#a0c9af", [[0, "Last Bus Out", 80]]], ["Lights in the Tunnel", "", "", 0, 189.767438, "#a0c9af", [[0, "Lights in the Tunnel", 86]]], ["End of Service", "", "", 0, 192.0, "#a0c9af", [[0, "End of Service", 85]]], ["Night Bus Home", "", "", 0, 189.767438, "#a0c9af", [[0, "Night Bus Home", 86]]]])
const discoveries=["corner-glass-in-the-gutter", "corner-bodega-flowers", "corner-rooftop-antennas", "corner-under-the-viaduct", "corner-porchlight-prayer", "corner-payphone-static", "corner-better-days-owed", "corner-window-writing", "corner-platform-shoes", "corner-cardboard-crown", "corner-copper-wire", "corner-woodward-in-winter", "corner-corner-store-roses", "corner-last-bus-out", "corner-lights-in-the-tunnel", "corner-end-of-service", "corner-night-bus-home"]
const trims=[1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0] 
let returnTape=null
function catchTrack(n){
 if(current===n&&!audio.paused)return
 returnTape=current<5?{id:current,pos:audio.currentTime}:null
 clearQueue()
 connectCorner()
 select(n)
 audio.play().catch(e=>{if(e.name!=='AbortError')announce('Tap play to retry')})
}
let queue=null,slot=0,code=''
const hits=[...document.querySelectorAll('.hit')]
const districtFiles=['downtown-01','midtown-01','uptown-01']
let current=0
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function chapter(){
 let list=beats[current][6],idx=0
 while(idx+1<list.length&&audio.currentTime>=list[idx+1][0])idx++
 return idx
}
let last=''
function titleNow(){
 let i=chapter(),[,title,bpm]=beats[current][6][i]
 if(last===title)return
 last=title
 if('mediaSession' in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title,artist:'Rhythm Research',album:beats[current][0]})
}
function step(dir){
 if(current>=5&&current<=11&&returnTape){
  const back=returnTape
  select(back.id)
  audio.currentTime=back.pos
 }
 let list=beats[current][6],i=chapter()+dir
 if(i<0)i=0
 if(i>=list.length)i=0
 audio.currentTime=list[i][0]+.02
 audio.play().catch(()=>{})
 updateTime()
}
function updateTime(){
 now028();
 titleNow()
}
function render(){
 const playing=!audio.paused
 hits.forEach(el=>{
  const a=el.dataset.action
  if(a==='ask')el.setAttribute('aria-label','Previous beat')
  if(a==='toggle'||beats[a]){
   const n=a==='toggle'?current:+a
   el.setAttribute('aria-label',(playing&&current===n?'Pause ':'Play ')+beats[n][0])
   el.setAttribute('aria-pressed',String(playing&&current===n))
  }
 })
 updateTime()
}
function select(n){
 current=n
 if(typeof window.applyVisitorTrim==='function')window.applyVisitorTrim()
 audio.src=n===3?'lovebirds.m4a':(n<3?districtFiles[n]:discoveries[n-4])+'.mp3'
 render()
}
function tap(a){
 if(queue && (a==='ig'||a==='ask'))return advance(a==='ig'?1:-1)
 if(a!=='toggle'&&queue){clearQueue();select(+a)}

 const title=beats[current][0]
 if(a==='ig'||a==='ask'){step(a==='ig'?1:-1);return}
 const n=a==='toggle'?current:+a
 if(current!==n)select(n)
 else if(!audio.paused){audio.pause();return}
 if(audio.error)audio.load()
 audio.play().catch(e=>{if(e.name!=='AbortError'){document.querySelector('.sr').textContent='Playback failed. Tap again to retry.'}})
}
for(const h of hits){
 const a=h.dataset.action
 
 h.onclick=()=>tap(a)
 h.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)tap(a)}}
}
audio.ontimeupdate=updateTime
audio.onloadedmetadata=render
audio.onplay=audio.onpause=()=>{render();document.querySelector('.sr').textContent=beats[current][0]+(audio.paused?' paused':' playing')}
audio.onended=()=>{if(queue)return advance(1);audio.currentTime=0;render()}
audio.onerror=render
select(0)


// Nine bands measured from each review master at 50 ms intervals.
;(()=>{
 const levels=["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","AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAABEAAAACEAAAABAAAAACIAAAACIAAAAEQAAAADQAAAACMAAAACMRAAACMxIAACMhIAADMxMAADNBMAACNBMAADNEIAAEREMAAEQ1MAADQ1MAADQ1MAATU1IABWQ0IABmQTUgBVRDYQA0MzQABFMyQABWMyIABmRBIABVNCIAAkNCIAA0JDMABVNSAABmNCIABmRCEABFQyEAA1QyEABWQzEABmU1EAB2Q0IABVNFIABFRGMABmNFIABmQ1EAB2JEMABVRDQABFNTQABWVCIABWNCEABmVDEABVNDIABFREIABnQzEABnUjIAB3QiIABmQTEABlMSEAB3QyEAB3RCEAB3Q0AABmMlIABWMFEAB3QVEAB3QkAAB3U0EABlNEIABVM0QABnNDQAB3QyIAB3RBIABmRBEABVNRIABmRSEAB3RBIAB3QyIABmQzEABFMzEABmMzIABmNDEABmQiMABmQhMABFRBMABmNBIABmMxEABmMxEABmMzAABVIDEABmIjAABmMzEABmMiAABmMCAABVMCEABlMRIABmIREABlIAEABlIBAABVIBAABVIQAABmIRAABmIRAABVIBAABEERAABFERAABWERAABWIRAABVIQEABEEQAABEEAAABVEAAABVEAAABVIQAABEABAABEEBAABVAAAABVEAAABVEQAABEEQEABEEAIABFEAIABEEAIABEEBQABEACQAA0AEMABUA0IABEBDQABEBDQAEzFTQAEzVDQAFEJDIAFEIzIAFEEyIAE0MzQgAnZDRAA4hVRQBIhFNAFZdERAAnczMgE1UiIQFIdUMwAZdUJAEodTQwA3ZDQgEVJSMAFHVTMQFIVTMQBIZUQAAIhFMAEodEIAE3g0MABHc1QABGd1QAAVZ1YQAFaEcAAmZ0YQA2aEYABEV1UQAGZncgAWZoYQCGVWUQCWVVUQCVVVQACVZWQAB0ZEQAB0ZUQACXVTMACXVkMACXRTIAB2NiIABlJjMACGNTIACGJEMACWM0IACEQ0MAB0REMACGREIACWQzIACXQ0IACFNFMABzU3MACEImMACURVMACUJVIACDNmEABjRlIACFRjEACVNjEACURUEACFNDEAB0JDIACWJDEACWJCAACVNCEACVI0EABlEkIACHFDIACXIzEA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"].map(data=>atob(data))
 levels.length=4
 levels.fill('',0,3)
 levels.push(...discoveries.map(()=>''))
 const pending=new Set()
 function loadBand(i){
  if(pending.has(i)||levels[i].length>2700)return
  pending.add(i)
  fetch(i===3?'meter3.bin':(i<3?districtFiles[i]:discoveries[i-4])+'.bin').then(r=>{if(!r.ok)throw Error('missing meter');return r.arrayBuffer()}).then(buf=>{
   const bytes=new Uint8Array(buf)
   let data=''
   for(let offset=0;offset<bytes.length;offset+=8192)data+=String.fromCharCode(...bytes.subarray(offset,offset+8192))
   levels[i]=data
   pending.delete(i)
   if(current===i)sync()
  }).catch(()=>pending.delete(i))
 }
 audio.addEventListener('play',()=>loadBand(current))
 audio.addEventListener('playing',()=>loadBand(current))
 window.addEventListener('street-ready',()=>loadBand(current),{once:true})
 const walk=$('Walking_figure_LED_array')
 const led=document.createElementNS(walk.namespaceURI,'path')
 led.id='crosswalk-levels'
 led.setAttribute('fill','#a0c9af')
 led.setAttribute('pointer-events','none')
 led.setAttribute('aria-hidden','true')
 walk.after(led)
 const bars=Array.from({length:9},(_,i)=>{
  let path=''
  return Array.from({length:13},(_,j)=>{
   if(j)path+='M'+(228.5+6*i)+' '+(470-4.8*j).toFixed(1)+'h4.4v3.2h-4.4Z'
   return path
  })
 })
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let frame=0,last=-1
 // Keep the pose independent of the audio playhead, including chapter seeks.
 let approach=0,held=0,affection=0,response=0,raf=0,stamp=0
 const smooth=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
 function moving(on){
  const street=$('street')
  if(street.hasAttribute('data-pair-moving')===on)return
  street.toggleAttribute('data-pair-moving',on)
  street.dispatchEvent(new Event('pair-motion'))
 }
 function movePair(now){
  raf=0
  const dt=Math.min(.065,(now-stamp)/1000)
  stamp=now
  if(reduce.matches){approach=held=affection=response=0;pair028(0,0,0,0,0);moving(false);return}
  if(document.hidden)return
  const together=current===3&&!audio.paused&&!audio.ended&&!audio.error
  if(!together||audio.readyState>=2){
   approach=Math.max(0,Math.min(3.9,approach+dt*(together?1:-1.65)))
   if(approach===3.9)held+=dt
   if(!approach)held=0
  }
  const t=approach
  const ease=(start,len)=>smooth((t-start)/len)
  const step=Math.max(0,Math.min(5,(t-.62)/.47))
  const whole=Math.floor(step),fraction=smooth(step-whole)
  const travel=6.2*(whole+fraction)
  const sway=Math.sin(step*Math.PI)
  const lean=ease(2.55,1.35)
  const stroke=x=>smooth(x/.95)-smooth((x-1.03)/1.14)
  const cycle=held%27
  if(together&&approach===3.9){
   affection=stroke(cycle)+.65*stroke(cycle-2.5)
   response=stroke(cycle-.28)+.62*stroke(cycle-2.78)
  }else{affection*=Math.exp(-dt*6);response*=Math.exp(-dt*6)}
  const rub=lean*affection,answer=lean*response;pair028(travel,lean,rub,answer,sway)
  if((together&&approach===3.9&&cycle>5.1)||(!together&&!approach)){moving(false);return}
  moving(true)
  raf=requestAnimationFrame(movePair)
 }
 function wakePair(){
  if(raf)cancelAnimationFrame(raf)
  stamp=performance.now()
  movePair(stamp)
 }
 for(const event of ['playing','pause','ended','emptied','error'])audio.addEventListener(event,wakePair)
 document.addEventListener('visibilitychange',wakePair)
 reduce.addEventListener('change',wakePair)
 function stop(){
  streetClock.cancel(frame)
  led.removeAttribute('d')
  walk.style.display=''
  last=-1
 }
 function draw(){
  if(audio.paused||audio.ended||audio.error||document.hidden||reduce.matches)return stop()
  const index=Math.floor(audio.currentTime*20);if(index*9>=levels[current].length*2)return stop()
  if(last!==index){
   last=index
   let d=''
   for(let i=0;i<9;i++){
    const k=index*9+i,byte=levels[current].charCodeAt(k>>1)
    const h=k%2?byte&15:byte>>4
    d+=bars[i][h]||''
   }
   if(led.getAttribute('d')!==d)led.setAttribute('d',d)
   walk.style.display='none'
  }
  frame=streetClock.next(draw)
 }
 function sync(){stop();if(audio.readyState>=2)draw()}
 for(const event of ['playing','seeked'])audio.addEventListener(event,sync)
 for(const event of ['pause','ended','waiting','emptied','seeking','error'])audio.addEventListener(event,stop)
 document.addEventListener('visibilitychange',sync)
 reduce.addEventListener('change',sync)
})()
