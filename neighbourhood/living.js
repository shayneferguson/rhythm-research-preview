;(function(){
const amb=$('#ambience'),still=$('#still'),signalButton=$('.lights')
const files=['city','paper','booth','reel','night','rain']
// Street spill, sleeves, equipment, reel motor, window low-pass (Hz).
const mixes={
 home:[.28,0,.015,0,1250],corner:[.72,0,0,0,16500],
 desk:[.16,.77,.046,0,1400],window:[.44,.27,.026,0,3650],aisle:[.24,.6,.08,0,1750],
 booth:[.23,0,.21,0,1540],tuner:[.11,0,.32,.041,950],decks:[.23,.39,.12,.08,1800],
 bench:[.29,.18,.13,0,2260],edit:[.16,0,.09,.24,1380],loft:[.24,0,.035,.17,2000]
}
let wanted=false,ready,filter,duck,voices=[],currentRoom='corner',selectedHost,raf=0
function scene(){
 switch(locationId){
 case 'home':return ['home',null]
 case 'radio':return [['booth','tuner','decks'][fmRoom],$$('.fmScene')[fmRoom]]
 case 'shop':return browsing?['desk',$('.deskScene')]:[['window','aisle','desk'][view],$('.viewScene')]
 case 'lab':return [['bench','edit','loft'][labRoom],$$('.labPic')[labRoom]]
 default:return ['corner',null]
 }
}
function soundState(){
 const film=movie()
 const projecting=!!film&&!film.paused&&!film.ended
 document.body.classList.toggle('projecting',projecting)
 document.body.classList.toggle('musicOn',!audio.paused)
 document.body.classList.toggle('hasAir',wanted)
 amb.setAttribute('aria-pressed',wanted)
 signalButton.setAttribute('aria-pressed',wanted)
 amb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(wanted?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M22 9L16 15')+'"/></svg>Sound'
 if(!voices.length)return
 const t=ctx.currentTime,m=mixes[currentRoom].slice(),playing=!audio.paused||projecting
 const {night=0,wet=0}=window.localLight||{}
 m[4]*=1-.22*night
 m[6]=wet*(currentRoom==='corner'?.42:m[0]*.62)
 m[5]=night*m[0]*.9
 m[0]*=(1-night)*(1-.36*wet)
 const volume=!wanted||document.hidden?0:playing?.13:1
 duck.gain.setTargetAtTime(volume,t,volume<duck.gain.value?.045:.37)
 filter.frequency.setTargetAtTime(m[4],t,.19)
 voices.forEach(({gain},i)=>{
  const level=i===3&&projecting?m[i]*1.4:m[i>3?i+1:i]
  gain.gain.setTargetAtTime(level,t,.27)
 })
}
async function setup(){
 const buffers=await Promise.all(files.map(async file=>{
  const r=await fetch(file+'.mp3')
  if(!r.ok)throw Error(file)
  return ctx.decodeAudioData(await r.arrayBuffer())
 }))
 duck=ctx.createGain();duck.gain.value=0;duck.connect(ctx.destination)
 filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=-2;filter.connect(duck)
 voices=buffers.map((buffer,i)=>{
  const gain=ctx.createGain();gain.gain.value=0;gain.connect(i>0&&i<4?duck:filter)
  const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true
  src.playbackRate.value=[1,.973,1.018,.946,1,.99][i]
  src.connect(gain);src.start(0,[0,1.2,4.8,9.2,0,2.1][i])
  return {gain,src}
 })
}
amb.onclick=async()=>{
 wanted=!wanted;soundState()
 if(!wanted)return
 try{
  studioAudio();await ctx.resume()
  if(!ready)ready=setup()
  await ready;soundState()
 }catch{ready=null;wanted=false;soundState();tip('Tap Sound to reconnect.')}
}
function motion(frozen){
 window.streetFrozen=frozen
 document.body.classList.toggle('stillLife',frozen)
 still.innerHTML=icon(frozen?'play':'pause')+(frozen?'Move':'Still')
 still.setAttribute('aria-label',frozen?'Resume neighbourhood motion':'Pause neighbourhood motion')
 window.dispatchEvent(new Event('streetmotion'));soundState()
}
still.onclick=()=>motion(!window.streetFrozen)
quiet.addEventListener('change',()=>motion(quiet.matches))
for(const event of ['play','pause','ended','emptied'])document.addEventListener(event,e=>{
 if(e.target===audio||e.target===movie())soundState()
},true)
function sync(){
 const [name,host]=scene()
 if(host!==selectedHost||name!==currentRoom){
  selectedHost=host;currentRoom=name
  document.body.dataset.acoustic=name
  if(host&&!host.dataset.air){
   host.dataset.air=name
   const layer=document.createElement('div')
   layer.className='weather';layer.setAttribute('aria-hidden','true')
   layer.innerHTML='<i class="shade"></i><i class="lamp"></i><i class="reflection"></i>'
   host.append(layer)
  }
  soundState()
 }
}
window.refreshRoomLife=sync
addEventListener('lightchange',soundState)
addEventListener('cornerchange',sync)
document.addEventListener('visibilitychange',()=>{
 document.body.classList.toggle('away',document.hidden)
 soundState()
})
window.addEventListener('pageshow',soundState)
document.addEventListener('pointerdown',()=>{
 if(wanted&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})
},{passive:true})
motion(quiet.matches);sync()
})()
