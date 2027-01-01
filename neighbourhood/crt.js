let tuned=false
function openTV(){
 if(!clips.length){syncFM();return tip(connected?'No videos enabled in Crate':'Waiting for Crate')}
 tuned=true
 $('#labArt').classList.add('tuned')
 drawLab()
 if(movie().error)loadCut(true)
 else if(movie().paused)playMovie()
 $('#glass button').focus({preventScroll:true})
}
function closeTV(){
 if(expanded){expanded=false;drawLab();return}
 tuned=false;movie().pause()
 $('#labArt').classList.remove('tuned')
 drawLab()
 $('#glass button').focus({preventScroll:true})
}
function setupTV(){
 const stage=$('#labArt .stage'),glass=$('#glass')
 const tv=document.createElement('div')
 tv.id='tvSet';tv.hidden=true
 tv.innerHTML='<img src="crt.jpg" alt="Edit Suite CRT and tape deck"><select aria-label="Choose a film"></select><span id="tapeName"></span><span id="counter" role="status"></span>'
 stage.insertBefore(tv,glass)
 const menu=tv.querySelector('select')
 menu.onchange=()=>{
  const index=clips.findIndex(t=>t.id===menu.value)
  if(index>=0){cut=index;loadCut(true);drawLab()}
 }
 const v=movie()
 for(const event of ['timeupdate','loadedmetadata','waiting','playing','error','seeking','seeked'])v.addEventListener(event,refreshTV)
 controlsTV(tv)
}
function refreshTV(){
 const tv=$('#tvSet')
 if(!tv)return
 tv.hidden=!tuned||expanded
 if(!tuned)return
 if(!clips.length){expanded=false;closeTV();tip('No videos enabled in Crate');return}
 const v=movie(),clip=clips[cut],menu=tv.querySelector('select')
 if(menu.options.length!==clips.length||clips.some((c,i)=>menu.options[i].value!==c.id||menu.options[i].text!==c.title)){
  menu.replaceChildren(...clips.map(c=>new Option(c.title,c.id)))
 }
 menu.value=clip.id
 const tape=$('#tapeName')
 tape.textContent=clip.title
 tape.style.fontSize=Math.min(2.8,63/clip.title.length)+'cqw'
 const time=Math.floor(v.currentTime||0)
 const status=v.error?'Retry':v.ended?'End':v.paused?'Pause':v.readyState<3?'Loading':'Play'
 const readout=status+' '+Math.floor(time/60)+':'+String(time%60).padStart(2,'0')
 if($('#counter').textContent!==readout)$('#counter').textContent=readout
 if(expanded)$('#glass button').ariaLabel='Return to TV'
}
function controlsTV(tv){
 const key=(id,label,x,y,w,h,fn)=>{
  const b=hit(tv,label,[x/5.6,y/10,w/5.6,h/10],fn)
  b.id='tv'+id
 }
 key('Back','Back to the Edit Suite',0,0,560,294,closeTV)
 key('Prev','Previous video',86,652,113,106,()=>changeCut(-1))
 key('Next','Next video',201,652,179,106,()=>changeCut(1))
 key('Full','Fill phone screen',381,652,117,106,expandMovie)
 key('Power','Turn off TV and return',88,576,115,72,closeTV)
 const rail=document.createElement('input')
 rail.type='range';rail.min=0;rail.max=1000;rail.value=0;rail.ariaLabel='Seek video'
 const v=movie()
 rail.oninput=()=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*rail.value/1000}
 v.addEventListener('timeupdate',()=>{if(Number.isFinite(v.duration)&&v.duration)rail.value=1000*v.currentTime/v.duration})
 v.addEventListener('emptied',()=>rail.value=0)
 tv.append(rail)
}
