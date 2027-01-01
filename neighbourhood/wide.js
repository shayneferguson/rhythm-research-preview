;(()=>{
 const panel=document.querySelector('#panel')
 const wide=matchMedia('(min-aspect-ratio: 6/5)')
 const editions={day:'',dawn:'D',sunset:'S',night:'N'}
 let active,ticket=0
 function clear(el){
  if(!el)return
  el.removeAttribute('data-panorama')
  el.style.removeProperty('--wings')
 }
 async function frame(){
  const sheet=wide.matches&&!panel.closest('[hidden]')&&panel.querySelector('#labArt:not(.big,.closeup,.tuned,.seated) .stage, #fmArt:not(.atMic) .fmScene:not([hidden]), .viewScene,.deskScene,#bayScene')
  const host=sheet?.parentElement
  const name=!sheet?'':sheet.matches('.stage')?['Bench','Edit','Loft'][host.dataset.room]:
   sheet.matches('.fmScene')?['Booth','Tuner','Decks'][fmRoom]:
   sheet.matches('.viewScene')?['Window','Bins'][view]:sheet.id==='bayScene'?'Home':'Desk'
  const file=(editions[document.documentElement.dataset.print]||'')+name
  if(active?.host===host&&active?.file===file)return
  if(active?.host!==host||active?.name!==name)clear(active?.host)
  const seq=++ticket
  active=host?{host,file,name}:null
  if(!host)return
  const src='panorama/'+file+'.jpg'
  const image=new Image();image.src=src
  try{await image.decode()}catch{if(ticket===seq){clear(host);active=null}return}
  if(seq!==ticket||!host.isConnected)return
  host.style.setProperty('--wings','url("'+src+'")')
  host.dataset.panorama=file
 }
 new MutationObserver(list=>{
  if(list.some(r=>r.target===panel||r.target.matches('#inside,#labArt,#fmArt,.fmScene,html')))frame()
 }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','data-room','data-print']})
 wide.addEventListener('change',frame)
 frame()
})()
