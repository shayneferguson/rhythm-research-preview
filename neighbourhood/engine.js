// Shared stereo render clock. Local Wi-Fi HTTP has no secure-context AudioWorklet.
function spinEngine(context){
 const rate=context.sampleRate
 const sides=['A','B'].map(name=>({name,playing:false,held:false,level:.91,tempo:1,position:0,goal:0,gain:0,velocity:0,peak:0,index:0}))
 const desk={sides,mix:.5,rate}
 function render(left,right){
  const frames=left.length
  left.fill(0);right.fill(0)
  for(let side=0;side<2;side++){
   const d=sides[side]
   if(!d.pcm)continue
   const [l,r]=d.pcm
   const end=l.length-1
   const f=side?Math.sin(desk.mix*Math.PI/2):Math.cos(desk.mix*Math.PI/2)
   const amp=f*d.level*.71
   let x=d.position,peak=0,g=d.gain,v=d.velocity
   // Chase the hand in sample space. A negative distance reads actual PCM in reverse.
   const speed=d.held?Math.max(-7,Math.min(7,(d.goal-x)/Math.max(frames,rate*.02))):d.playing?d.tempo:0
   const target=Math.abs(speed)<.001?0:amp
   const ramp=Math.min(frames,Math.round(rate*.002))
   const dg=(target-g)/ramp,dv=(speed-v)/ramp
   for(let i=0;i<frames;i++){
    if(i<ramp){g+=dg;v+=dv}
    if(d.loop&&!d.held&&x>=l.length)x%=l.length
    if(x<0||(!d.loop&&x>=end)){
     x=Math.max(0,Math.min(end,x))
     if(x===end&&v>=0&&!d.held){d.playing=false;g=v=0;break}
    }
    const j=Math.min(end,x|0),frac=x-j,next=j===end?(d.loop?0:end):j+1
    const a=(l[j]+(l[next]-l[j])*frac)*g,b=(r[j]+(r[next]-r[j])*frac)*g
    left[i]+=a;right[i]+=b
    peak=Math.max(peak,Math.abs(a),Math.abs(b))
    x+=v
   }
   d.position=d.loop&&!d.held?Math.max(0,x)%l.length:Math.min(end,Math.max(0,x));d.velocity=v;d.gain=g;d.peak=peak
  }
  for(let i=0;i<frames;i++){
   left[i]=Math.max(-1,Math.min(1,left[i]));right[i]=Math.max(-1,Math.min(1,right[i]))
  }
 }
 const node=context.createScriptProcessor(512,0,2)
 node.onaudioprocess=({outputBuffer:b})=>render(b.getChannelData(0),b.getChannelData(1))
 node.connect(context.destination)
 desk.stop=()=>{node.onaudioprocess=null;node.disconnect();for(const d of sides){d.request?.abort();d.pcm=null}}
 return desk
}
