const $=id=>document.getElementById(id),audio=document.querySelector('audio')
const beats=[
 ['Kiln Smoke','KILN','SMOKE',82,23,'#f34b38'],
 ['Sunday Coat','SUNDAY','COAT',77,25,'#ffbe32'],
 ['Brass on the Dial','BRASS ON','THE DIAL',92,21,'#51d998']
]
const hits=[...document.querySelectorAll('.hit')]
let current=0
const clock=s=>'0:'+String(Math.round(s)).padStart(2,'0')
function updateTime(){
 const progress=100*audio.currentTime/(audio.duration||beats[current][4])
 $('lamp'+current).querySelector('.progress').setAttribute('stroke-dasharray',progress+' 100')
 $('meter').textContent=clock(audio.currentTime)+' / '+clock(audio.duration||beats[current][4])
}
function render(){
 const [title,top,bottom,bpm,,color]=beats[current],playing=!audio.paused
 document.body.classList.toggle('playing',playing)
 for(let n=0;n<3;n++)$('lamp'+n).classList.toggle('active',current===n)
 $('line1').textContent=top
 $('line1').setAttribute('textLength',[95,144,152][current])
 $('line2').textContent=bottom
 $('tempo').textContent=bpm+' BPM'
 $('walk3').textContent=playing?'PAUSE':'PLAY'
 $('walk3').setAttribute('fill',color)
 if(audio.error){$('walk3').textContent='RETRY'}
 hits.forEach(el=>{
  const a=el.dataset.action
  if(a==='ask')el.setAttribute('aria-label','Ask about '+title)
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
 audio.src='cut'+(n+1)+'.mp3'
 render()
}
function tap(a){
 const title=beats[current][0]
 if(a==='ig'){window.open('https://www.instagram.com/rhythm_research/','_blank','noopener,noreferrer');return}
 if(a==='ask'){location.href='mailto:pullinplastic@gmail.com?subject='+encodeURIComponent('Rhythm Research — '+title)+'&body='+encodeURIComponent('Hi Shayne,\n\nCould I hear the full version of “'+title+'” privately?\n');return}
 const n=a==='toggle'?current:+a
 if(current!==n)select(n)
 else if(!audio.paused){audio.pause();return}
 if(audio.error)audio.load()
 audio.play().catch(e=>{if(e.name!=='AbortError'){$('walk3').textContent='RETRY';document.querySelector('.sr').textContent='Playback failed. Tap again to retry.'}})
}
for(const h of hits){
 const a=h.dataset.action
 if(a==='ig'||a==='ask')h.setAttribute('role','link')
 h.onclick=()=>tap(a)
 h.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)tap(a)}}
 const hover=on=>{let n=a==='toggle'?current:+a;if(beats[n])$('lamp'+n).classList.toggle('hover',on)}
 h.onpointerenter=e=>{if(e.pointerType==='mouse')hover(true)}
 h.onpointerleave=()=>{document.querySelectorAll('.hover').forEach(l=>l.classList.remove('hover'))}
}
audio.ontimeupdate=updateTime
audio.onloadedmetadata=render
audio.onplay=audio.onpause=()=>{render();document.querySelector('.sr').textContent=beats[current][0]+(audio.paused?' paused':' playing')}
audio.onended=()=>{audio.currentTime=0;render()}
audio.onerror=render
select(0)
