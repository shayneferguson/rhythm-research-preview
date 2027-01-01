// Local performance state. Only pad events and source offsets are persisted.
function chops(context,paint){
 const c=context, voices=new Set(),lights=[],history=[]
 let next=0,epoch=0,clock=0,request,dead=false
 const s={running:false,armed:false,step:-1,hit,load,stop,play,record,undo,clear,shift,dispose,lights}
 const tick=()=>15/s.bpm
 const key=()=>'rr.bench.1.'+s.track.id
 function save(){
  carryBar(s)
  try{localStorage.setItem(key(),JSON.stringify([s.offset,s.events]));s.volatile=false}catch{s.volatile=true}
 }
 function voice(p,time){
  const n=c.createBufferSource(),gain=c.createGain()
  n.buffer=s.buffer
  const length=2*tick(),at=s.offset+p*length
  gain.gain.setValueAtTime(0,time)
  gain.gain.linearRampToValueAtTime(.48,time+.003)
  gain.gain.setValueAtTime(.48,time+length-.012)
  gain.gain.linearRampToValueAtTime(0,time+length)
  n.connect(gain);gain.connect(c.destination)
  voices.add(n)
  n.onended=()=>{voices.delete(n);n.disconnect();gain.disconnect()}
  n.start(time,at,length)
  lights.push([time,p])
 }
 function pump(){
  const now=c.currentTime
  while(epoch+next*tick()<now+.08){
   const at=epoch+next*tick()
   if(at>=now-.02)for(const p of s.events[next%16])voice(p,Math.max(at,now))
   next++
  }
 }
 function begin(){
  epoch=c.currentTime;next=0;s.running=true
  pump();clock=setInterval(pump,20)
 }
 function stop(){
  s.armed=s.running=false;s.step=-1
  clearInterval(clock);lights.length=0
  for(const n of voices)n.stop()
  paint()
 }
 function remember(){
  history.push([s.offset,s.events.map(a=>a.slice())])
  if(history.length>64)history.shift()
 }
 function hit(p){
  if(!s.buffer)return
  if(s.armed&&!s.running)begin()
  const now=c.currentTime
  voice(p,now)
  if(s.armed){
   const k=Math.round((now-epoch)/tick())%16
   if(!s.events[k].includes(p)){
    remember();s.events[k].push(p);save()
   }
  }
  s.last=p;paint()
 }
 function record(){
  if(!s.buffer)return
  s.armed=!s.armed;paint()
 }
 function play(){
  if(!s.buffer)return
  if(s.running)return stop()
  begin();paint()
 }
 function clear(){if(!s.buffer)return;stop();remember();s.events=s.events.map(()=>[]);save();paint()}
 function undo(){
  if(!history.length)return
  stop();[s.offset,s.events]=history.pop();save();paint()
 }
 function shift(pos){
  if(!s.buffer)return
  stop();remember();s.offset=Math.min(s.max,Math.max(0,pos));save();paint()
 }
 async function load(track){
  request?.abort()
  const req=request=new AbortController()
  stop();history.length=0
  Object.assign(s,{track,bpm:+track.bpm||90,buffer:null,error:false,offset:0,last:null,events:Array.from({length:16},()=>[])})
  paint()
  try{
   const res=await fetch('.'+track.audio,{signal:req.signal})
   if(!res.ok)throw Error()
   const buf=await c.decodeAudioData(await res.arrayBuffer())
   if(dead||req!==request)return
   s.buffer=buf;s.max=Math.max(0,buf.duration-32*tick())
   try{
    const [o,a]=JSON.parse(localStorage.getItem(key())||'[]')
    if(Number.isFinite(o)&&o>=0&&o<=s.max&&Array.isArray(a)&&a.length===16&&a.every(r=>Array.isArray(r)&&r.length<=16&&r.every(i=>Number.isInteger(i)&&i>=0&&i<16))){
     s.offset=o;s.events=a;carryBar(s)
    }
   }catch{}
  }catch{if(req===request&&!dead)s.error=true}
  if(req===request&&!dead)paint()
 }
 function update(){
  if(dead)return
  const k=s.running?Math.floor((c.currentTime-epoch)/tick())%16:-1
  if(k!==s.step||lights.some(([t])=>t<=c.currentTime)){s.step=k;paint()}
  requestAnimationFrame(update)
 }
 function dispose(){dead=true;request?.abort();stop();s.buffer=null}
 requestAnimationFrame(update)
 return s
}

// Keep only the latest user-played bar in memory for the radio turntables.
let benchBar
function carryBar(s){
 if(!s.buffer)return
 if(!s.events.some(a=>a.length)){
  if(benchBar?.id===s.track.id)benchBar=null
  return
 }
 const rate=s.buffer.sampleRate,step=rate*15/s.bpm,size=Math.round(step*16)
 const pcm=[0,1].map(ch=>{
  const src=s.buffer.getChannelData(Math.min(ch,s.buffer.numberOfChannels-1))
  const dst=new Float32Array(size)
  s.events.forEach((notes,k)=>notes.forEach(p=>{
   const start=Math.round(rate*s.offset+p*2*step),at=Math.round(k*step)
   for(let i=0;i<2*step&&start+i<src.length;i++){
    const gain=.48*Math.min(1,i/(rate*.003),(2*step-i)/(rate*.012))
    dst[(at+i)%size]+=gain*src[start+i]
   }
  }))
  return dst
 })
 benchBar={id:s.track.id,title:s.track.title+' / Loop',tape:'Beat Bench',bpm:s.bpm,pcm}
}
