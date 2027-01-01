let seated=false
function sitDown(){
 if(!clips.length){syncFM();return tip(connected?'No videos enabled in Crate':'Waiting for Crate')}
 seated=true
 drawLab()
 const v=movie()
 if(v.error)loadCut(true)
 else if(v.paused)playMovie()
 $('#glass button').focus({preventScroll:true})
}
function standUp(force=false){
 if(expanded&&!force){expanded=false;drawLab();return}
 seated=false;expanded=false
 movie().pause();drawLab()
 $('#sofa').focus({preventScroll:true})
}
function loftScreen(){
 if(expanded)return standUp()
 if(movie().error)return loadCut(true)
 filmPower()
}
function setupSeat(){
 const seat=document.createElement('div'),v=movie()
 seat.id='seat';seat.hidden=true
 seat.innerHTML='<img src="seat.jpg" alt="View of the projector screen from the red couch"><canvas width="8" height="5" aria-hidden="true"></canvas><select aria-label="Choose a film"></select>'
 $('#glass').before(seat)
 const shelf=seat.querySelector('select')
 shelf.onchange=()=>{
  const index=clips.findIndex(t=>t.id===shelf.value)
  if(index>=0){cut=index;loadCut(true);drawLab()}
 }
 const light=seat.querySelector('canvas'),brush=light.getContext('2d')
 function reflectFrame(){
  if(!seated||expanded||quiet.matches||document.hidden||v.readyState<2)return
  brush.drawImage(v,0,0,8,5)
 }
 v.addEventListener('timeupdate',reflectFrame)
 v.addEventListener('emptied',()=>brush.clearRect(0,0,8,5))
 seatControls(seat)
}
function refreshSeat(){
 const seat=$('#seat')
 if(!seat)return
 $('#labArt').classList.toggle('seated',seated)
 seat.hidden=!seated||expanded
 if(!seated)return
 if(!clips.length){standUp(true);tip('No videos enabled in Crate');return}
 const shelf=seat.querySelector('select')
 if(shelf.options.length!==clips.length||clips.some((c,i)=>shelf.options[i].value!==c.id||shelf.options[i].text!==c.title))
  shelf.replaceChildren(...clips.map(c=>new Option(c.title,c.id)))
 shelf.value=clips[cut].id
 if(expanded)$('#glass button').ariaLabel='Return to the couch'
}
function seatControls(seat){
 const key=(id,label,x,y,w,h,run)=>{
  const b=hit(seat,label,[x/5.6,y/10,w/5.6,h/10],run)
  b.id='seat'+id
 }
 key('Back','Stand up from the couch',0,779,209,221,()=>standUp())
 key('Prev','Left speaker, previous video',64,575,166,145,()=>changeCut(-1))
 key('Next','Right speaker, next video',350,575,142,145,()=>changeCut(1))
 key('Full','Projector, fill phone screen',285,850,234,150,expandMovie)
 key('Cord','Pull cord, fill phone screen',231,574,118,144,expandMovie)
 key('Wall','Return to the Loft',0,0,560,319,()=>standUp())
}
