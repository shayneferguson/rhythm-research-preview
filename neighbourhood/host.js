const hostMap={mic:[39,35,21,20],back:[0,12,34,51],board:[9,71,82,26]}
function prepareHost(){
 const stage=$('#fmArt')
 const pov=document.createElement('section')
 pov.className='roomSurface';pov.id='hostPOV';pov.inert=true
 pov.ariaLabel='Standing at the microphone'
 pov.dataset.air='host'
 const print=new Image()
 print.alt='Facing the studio glass over the mixing board, with the microphone at speaking height'
 print.src='host.jpg';print.draggable=false
 pov.append(print)
 const light=document.createElement('i');light.className='hostLamp';pov.append(light)
 stage.append(pov)
 const mic=hit(pov,'Play radio',hostMap.mic,transport)
 mic.id='hostMic'
 hit(pov,'Step back into the booth',hostMap.back,()=>stepBack())
 if(hostMap.board)hit(pov,'Open the mixing desk',hostMap.board,openShow)
 print.onerror=()=>{if(stage.classList.contains('atMic')){stepBack(true);tip('The microphone view could not load.')}}
}
function stepUp(){
 const stage=$('#fmArt'),pov=$('#hostPOV')
 if(!stage||fmRoom!==0||stage.classList.contains('atMic'))return
 const image=pov.firstElementChild
 if(!image.naturalWidth){
  if(image.complete)return tip('The microphone view could not load.')
  image.addEventListener('load',()=>{if(stage.isConnected&&locationId==='radio'&&fmRoom===0)stepUp()},{once:true})
  return
 }
 $('.fmScene').inert=true
 pov.inert=false
 stage.classList.add('atMic')
 $('#hostMic').focus({preventScroll:true})
}
function stepBack(instant=false){
 const stage=$('#fmArt.atMic')
 if(!stage)return
 if(instant)stage.classList.add('skipMove')
 stage.classList.remove('atMic')
 $('#hostPOV').inert=true
 $('.fmScene').inert=false
 if(instant){void stage.offsetWidth;stage.classList.remove('skipMove')}
 else $('.mic').focus({preventScroll:true})
}
