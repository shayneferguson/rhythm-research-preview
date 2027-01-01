;(()=>{
 const panel=document.querySelector('#panel')
 const wide=matchMedia('(min-aspect-ratio: 6/5)')
 const editions={day:'',dawn:'D',sunset:'S',night:'N'}
 let active,ticket=0
 function clear(el){
  if(!el)return
  el.removeAttribute('data-panorama')
  el.removeAttribute('data-print-wait')
  el.removeAttribute('data-print-error')
  el.removeAttribute('data-first')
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
  const current=()=>ticket===seq&&host.isConnected&&wide.matches
  if(!host.dataset.panorama&&!host.dataset.first)host.setAttribute('data-print-wait','')
  let complete=false
  async function display(src,full){
   const image=new Image()
   image.fetchPriority=full?'auto':'high'
   image.src=src
   try{await image.decode()}catch{return false}
   if(!current()||complete)return true
   complete=full
   host.style.setProperty('--wings','url("'+src+'")')
   host.removeAttribute('data-print-wait')
   if(full){
    host.dataset.panorama=file
    host.removeAttribute('data-first')
   }else host.dataset.first=file
   return true
  }
  // Both prints have identical framing. A cached full print always wins.
  const fast=display('panorama/first/'+file+'.webp',false)
  const full='panorama/'+file+'.jpg'
  if(await display(full,true)||!current())return
  await new Promise(resolve=>setTimeout(resolve,650))
  if(!current()||await display(full,true)||await fast||!current())return
  // Only fall back to the original if both landscape resources failed.
  clear(host)
  host.setAttribute('data-print-error','')
 }
 new MutationObserver(list=>{
  if(list.some(r=>r.target===panel||r.target.matches('#inside,#labArt,#fmArt,.fmScene,html')))frame()
 }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','data-room','data-print']})
 wide.addEventListener('change',frame)
 frame()
})()
