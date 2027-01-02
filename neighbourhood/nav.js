if(typeof document==='undefined'){self.onmessage=renderPrint}else{
;(()=>{
 const names='bay booth3 bench2 aisle3 window3 booth0 tuner1 decks0 edit2 loft2 host console dj mpc crt seat listen bins needle tape chair receiver crate wall'.split(' ')
 const boards={'#beatBox':13,'#needleTable':18,'#tapeTable':19,'#chairTable':20,'.console-radio':21,'.console-box':22,'#ledgeView':23}
 const originals=new WeakMap(),jobs=new WeakMap(),items=Object.keys(boards).join(',')+',#panel img'
 const root=document.documentElement
 const landscape=matchMedia('(orientation:landscape)')
 const keyFor=el=>{
  if(el.tagName==='IMG')return names.indexOf((el.dataset.portrait||el.getAttribute('src')||'').replace(/\.jpg$/,''))
  return boards[Object.keys(boards).find(sel=>el.matches(sel))]
 }
 async function apply(el){
  if(el.dataset.portrait&&landscape.matches)return
  let item=originals.get(el)
  if(!item){
   const i=keyFor(el)
   if(!(i>=0))return
   item={i,prop:el.tagName==='IMG'?null:i===18?'--deckArt':i===21||i===22?'--illustration':'background-image'}
   originals.set(el,item)
  }
  const {i,prop}=item
  const edition={dawn:'D',sunset:'S',night:'N'}[root.dataset.print]||''
  const file=edition?edition+String(i).padStart(2,'0')+'.jpg':names[i]+'.jpg'
  if(jobs.get(el)===file)return
  jobs.set(el,file)
  if(!edition&&!el.dataset.indoor&&!el.dataset.portrait){el.dataset.indoor='day';return}
  try{
   if(edition||!prop){
    const image=new Image();image.src=file;await image.decode()
   }
   if(!el.isConnected||jobs.get(el)!==file)return
   if(el.dataset.portrait&&landscape.matches){jobs.delete(el);return}
   el.dispatchEvent(new Event('newroomprint',{bubbles:true}))
   if(prop){
    if(edition)el.style.setProperty(prop,'url("'+file+'")')
    else el.style.removeProperty(prop)
   }else el.src=file
   el.dataset.indoor=root.dataset.print
  }catch{jobs.delete(el)}
 }
 function refresh(){
  if(landscape.matches){
   for(const el of document.querySelectorAll('#panel img[data-portrait]')){
    if(el.hasAttribute('src'))el.removeAttribute('src')
    jobs.delete(el)
   }
  }
  if(!root.dataset.print)return
  for(const el of document.querySelectorAll(items))if(!el.closest('[hidden],dialog:not([open])')&&(el.offsetWidth||el.dataset.portrait))apply(el)
 }
 let tick
 function schedule(){if(!tick)tick=requestAnimationFrame(()=>{tick=0;refresh()})}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','inert']})
 landscape.addEventListener('change',refresh)
 addEventListener('printchange',refresh)
 addEventListener('cornerchange',schedule)
 addEventListener('resize',schedule)
 schedule()
})()

// Links into this private study. The root still opens on the street.
addEventListener('load',()=>{
 const destinations={home:['home',0],window:['shop',0],booth:['radio',0],tuner:['radio',1],decks:['radio',2],bins:['shop',1],records:['shop',2],bench:['lab',0],edit:['lab',1],loft:['lab',2]}
 const dest=Object.hasOwn(destinations,location.hash.slice(1))&&destinations[location.hash.slice(1)]
 if(!dest||locationId!=='corner')return
 if(dest[0]==='radio')fmRoom=dest[1]
 if(dest[0]==='lab')labRoom=dest[1]
 if(dest[0]==="home"){corner.scrollLeft=targets()[2];remember()}
 room(dest[0],dest[1])
},{once:true})
;(()=>{
 const wide=matchMedia('(min-width: 1px)')
 if(!window.Worker||!window.createImageBitmap||!window.OffscreenCanvas||navigator.connection?.saveData)return
 const still='#world>img:first-child,#crossing>img:first-child,.labPic>img,.fmScene>img,.deskPicture,.viewScene>img,#bayScene>img,#djTable>img,#oakArt,#tabletop,#lead,#tvSet>img,#seat>img,#machine>img,#hostPOV>img'
 const dynamic='#cFront,#cUnder,#rrSleeves img,#nSleeve img,#stack img,#jacket .front img,#recordRail img,.deskScene .sleeve img'
 // Keep original source coordinates for the canvas faders, jog wheels and meters.
 const content='#consolePrint>img,#djTable>img,'+dynamic
 const backgrounds='#needleTable,#nDisc i,#tapeTable,#tShell,#chairTable,#consoleTable,#ledgeView,#beatBox'
 const selector=[still,content,backgrounds].join(',')

 const originals=new WeakMap(),cache=new Map(),failed=new WeakSet()
 let busy=false,timer,worker,expire
 function schedule(){clearTimeout(timer);timer=setTimeout(next,160)}
 async function render(img,width,height,ink){
  clearTimeout(expire)
  const bitmap=await createImageBitmap(img)
  return new Promise((resolve,reject)=>{
   worker??=new Worker('nav.js?v=ink4')
   const timeout=setTimeout(()=>reject(Error('Render timeout')),15000)
   worker.onmessage=e=>{clearTimeout(timeout);resolve(e.data)}
   worker.onerror=e=>{clearTimeout(timeout);reject(e)}
   worker.postMessage({bitmap,width,height,ink},[bitmap])
  })
 }
 function stop(){worker?.terminate();worker=null}
 function reset(el){
  const item=originals.get(el)
  if(!item)return
  if(item.objectURL)URL.revokeObjectURL(item.objectURL)
  if(el.dataset.printScale){
   if(item.prop){if(item.previous)el.style.setProperty(item.prop,item.previous);else el.style.removeProperty(item.prop)}
   else el.src=item.src
   delete el.dataset.printScale
  }
  originals.delete(el);failed.delete(el)
 }
 function source(el){
  if(originals.has(el))return originals.get(el)
  let item
  if(el.tagName==='IMG'){
   if(!el.complete||!el.naturalWidth)return
   item={src:el.src,w:el.naturalWidth,h:el.naturalHeight,prop:el.matches(content)?'content':null}
  }else{
   const url=getComputedStyle(el).backgroundImage.match(/^url\("(.+)"\)$/)
   if(!url)return
   const prop=el.id==='needleTable'?'--deckArt':el.id==='consoleTable'?'--illustration':'background-image'
   item={src:url[1],prop,previous:el.style.getPropertyValue(prop)}
  }
  originals.set(el,item)
  return item
 }
 async function next(){
  if(busy||!wide.matches||document.hidden)return
  const list=[...document.querySelectorAll(selector)].reverse()
  list.sort((a,b)=>Number(a.matches(dynamic))-Number(b.matches(dynamic)))
  for(const el of list){
   if(innerWidth<1000&&!el.matches('#world>img:first-child'))continue
   if(failed.has(el)||!el.offsetWidth||!el.offsetHeight||el.closest('[hidden],[inert],dialog:not([open])'))continue
   const item=source(el)
   if(!item)continue
   if(!item.w){
    busy=true
    try{
     const raw=new Image();raw.src=item.src;await raw.decode()
     item.w=raw.naturalWidth;item.h=raw.naturalHeight
    }catch{failed.add(el)}
    finally{busy=false;schedule()}
    return
   }
   const {src,w,h,prop}=item
   const zoom=el.matches('#world>img:first-child')?1.15:el.closest('#jacket.over')?2.35:1
   const demand=Math.max(el.offsetWidth/w,el.offsetHeight/h)*devicePixelRatio*zoom
   const limit=el.matches('#beatBox,#djTable>img,#consolePrint>img,#oakArt')?3.5:3
   // The seated POV crops a tall image down to the projected area.
   const loft=el.matches('#seat>img')&&!item.limited
   const ink=el.matches('#world>img:first-child')&&src.includes('/fine-line.webp')
   const bounds=ink&&el.getBoundingClientRect()
   const cap=innerWidth<1000?4096:5760
   const px=ink&&Math.min(cap,Math.round(bounds.width*devicePixelRatio))
   const py=ink&&Math.round(bounds.height*px/bounds.width)
   const ratio=ink?px/w:Math.min(loft?4:limit,4096/w,(loft?5900:5100)/h,Math.sqrt((loft?19000000:15000000)/(w*h)),Math.ceil(demand*4)/4)
   if(ink && el.dataset.printScale && ratio<=1){reset(el);continue}
   if(ink ? ratio<=1||el.dataset.printScale===String(ratio) : ratio<=Number(el.dataset.printScale||1))continue
   busy=true
   try{
    const key=src+'@'+ratio
    let url=cache.get(key)
    if(!url){
     const raw=new Image();raw.src=src;await raw.decode()
     if(!el.isConnected||!wide.matches||originals.get(el)!==item)return
     url=await render(raw,px||Math.round(w*ratio),py||Math.round(h*ratio),ink)
     if(ink&&url)url=URL.createObjectURL(url)
     if(!url)throw Error('Original retained')
     if(!ink)cache.set(key,url)
     if(cache.size>4)cache.delete(cache.keys().next().value)
    }
    const ready=new Image();ready.src=url
    try{await ready.decode()}catch(error){if(ink)URL.revokeObjectURL(url);throw error}
    if(ink){
     if(!el.isConnected||originals.get(el)!==item){URL.revokeObjectURL(url);return}
     if(item.objectURL)URL.revokeObjectURL(item.objectURL)
     item.objectURL=url
    }
    if(wide.matches&&el.isConnected&&originals.get(el)===item){
     if(prop)el.style.setProperty(prop,'url("'+url+'")')
     else el.src=url
     el.dataset.printScale=ratio
    }
   }catch(e){stop();if(loft&&ratio>3)item.limited=true;else failed.add(el)}
   finally{busy=false;expire=setTimeout(stop,5000);schedule()}
   return
  }
 }
 function watch(){
  if(!wide.matches)return
  wide.addEventListener('change',()=>{
   if(wide.matches)return schedule()
   cache.clear()
   for(const img of document.querySelectorAll(selector)){
    reset(img)
   }
  })
  for(const el of document.querySelectorAll('#crossing>img:first-child,#world>img:first-child')){
   el.addEventListener('newprint',()=>{const u=originals.get(el)?.objectURL;if(u)URL.revokeObjectURL(u);originals.delete(el);failed.delete(el);delete el.dataset.printScale})
  }
  document.addEventListener('newroomprint',e=>{
   const el=e.target,it=originals.get(el)
   if(it?.prop)el.style.removeProperty(it.prop)
   originals.delete(el);failed.delete(el);delete el.dataset.printScale
   schedule()
  })
  addEventListener('printchange',schedule)
  const observer=new MutationObserver(changes=>{
   let changed=false
   for(const m of changes){
    if(m.attributeName==='src'){
     if(!m.target.matches(dynamic))continue
     reset(m.target)
    }else if(m.attributeName==='class'&&!m.target.matches('#fmArt,#beatBox,#labArt,#jacket,#consoleTable'))continue
    else if(m.type==='childList'&&![...m.addedNodes].some(n=>n.nodeType===1))continue
    changed=true
   }
   if(changed)schedule()
  })
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','inert','class','src']})
  document.addEventListener('load',e=>{if(e.target.matches?.(selector))schedule()},true)
  document.addEventListener('transitionend',e=>{if(e.target.matches('#beatBox,#jacket'))schedule()},true)
  document.addEventListener('visibilitychange',schedule)
  addEventListener('resize',schedule)
  schedule()
  wide.removeEventListener('change',watch)
 }
 watch();if(!wide.matches)wide.addEventListener('change',watch)
})()
}
// Reconstruct at display resolution using bounded cubic interpolation.
// Preserve the original pigment colours. Take fine texture from the same print.
async function renderPrint({data:{bitmap,width,height,ink}}){
 try{
 const w=bitmap.width,h=bitmap.height
 const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(bitmap,0,0);bitmap.close()
 const src=ctx.getImageData(0,0,w,h).data
 function axis(n,m){
  const offsets=new Int32Array(m*4),weights=new Float32Array(m*4)
  for(let i=0;i<m;i++){
   const f=(i+.5)*n/m-.5,p=Math.floor(f),t=f-p,u=1-t
   for(let j=0;j<4;j++)offsets[4*i+j]=Math.max(0,Math.min(n-1,p+j-1))
   weights.set([-.5*t*u*u,1-2.5*t*t+1.5*t*t*t,1-2.5*u*u+1.5*u*u*u,-.5*u*t*t],4*i)
  }
  return [offsets,weights]
 }
 const [x,a]=axis(w,width),[y,b]=axis(h,height)
 const lum=new Float32Array(w*h),detail=new Float32Array(w*h)
 for(let i=0;i<lum.length;i++)lum[i]=.25*src[i*4]+.625*src[i*4+1]+.125*src[i*4+2]
 for(let i=w+1;i<lum.length-w-1;i++){
  if(i%w===0||i%w===w-1)continue
  const delta=lum[i]-(lum[i-1]+lum[i+1]+lum[i-w]+lum[i+w])*.25
  detail[i]=ink?Math.max(-14,Math.min(14,delta*.56)):Math.max(-10,Math.min(10,delta*.4))
 }
 canvas.width=width;canvas.height=height
 const frame=ctx.createImageData(width,height),out=frame.data
 const rows=Array.from({length:4},()=>new Float32Array(width*3))
 let last=-1
 for(let r=0;r<height;r++){
  const v=4*r
  for(;last<y[v+3];){
   const line=rows[++last%4]
   for(let i=0;i<width;i++){
    const u=i*4,p=last*w,k=p+x[u],l=p+x[u+1],m=p+x[u+2],n=p+x[u+3]
    const edge=detail[l]*a[u+1]+detail[m]*a[u+2]
    for(let c=0;c<3;c++)line[3*i+c]=src[4*k+c]*a[u]+src[4*l+c]*a[u+1]+src[4*m+c]*a[u+2]+src[4*n+c]*a[u+3]+edge
   }
  }
  const A=rows[y[v]%4],B=rows[y[v+1]%4],C=rows[y[v+2]%4],D=rows[y[v+3]%4]
  for(let i=0;i<width;i++){
   const j=i*3,q=(r*width+i)*4,t=i*4
   const p=4*(y[v+1]*w+x[t+1]),s=4*(y[v+2]*w+x[t+1]),e=(x[t+2]-x[t+1])*4
   for(let c=0;c<3;c++){
    const z=j+c,L=src[p+c],R=src[p+c+e],T=src[s+c],U=src[s+c+e]
    const fine=A[z]*b[v]+B[z]*b[v+1]+C[z]*b[v+2]+D[z]*b[v+3]
    out[q+c]=Math.max(Math.min(L,R,T,U)-5,Math.min(Math.max(L,R,T,U)+5,fine))
   }
   out[q+3]=255
  }
 }
 ctx.putImageData(frame,0,0)
 if(ink){self.postMessage(await canvas.convertToBlob({type:'image/png'}));return}
 const blob=await canvas.convertToBlob({type:'image/jpeg',quality:.97})
 const reader=new FileReader();reader.onload=()=>self.postMessage(reader.result);reader.onerror=()=>self.postMessage(null);reader.readAsDataURL(blob)
 }catch(e){self.postMessage(null)}
}
;if(typeof document!=='undefined')(()=>{
 // Bounds follow the painted objects on the original 1050 x 613 proof.
 const fronts=[
 ['radio','Step up to the radio microphone',59,412,226,521,0,()=>stepUp()],
 ['shop','Flip through the sidewalk crates',354,493,595,565,1,()=>openBins()],
 ['lab','Open the sampler behind the shutter',759,385,881,553,0,()=>openBench()]
 ]
 const block=$('#world')
 for(const [place,title,x,y,r,b,angle,open] of fronts){
  const target=document.createElement('button')
  target.type='button';target.className='streetObject';target.ariaLabel=title
  target.dataset.front=place
  Object.assign(target.style,{position:'absolute',left:x/10.5+'%',top:y*.953/6.13+'%',width:(r-x)/10.5+'%',height:(b-y)*.953/6.13+'%',pointerEvents:'auto',cursor:'pointer',background:'none',border:0,padding:0})
  target.onclick=()=>{
   if(locationId!=='corner'||trip.length||Date.now()<ignore)return
   if(place==='radio')fmRoom=angle
   if(place==='lab')labRoom=angle
   const door=thresholds[place]
   thresholds[place]=[(x+r)/2100,(y+b)*.953/1226]
   try{room(place,angle)}finally{thresholds[place]=door}
   const currentTrip=sequenceId
   function enter(){
    if(currentTrip!==sequenceId||locationId!==place)return
    if(trip.length)return requestAnimationFrame(enter)
    open()
   }
   requestAnimationFrame(enter)
  }
  block.append(target)
 }
 addEventListener('load',()=>{
  const index=['','radio','shop','lab'].indexOf(new URLSearchParams(location.search).get('street'))
  if(index>0&&locationId==='corner'){corner.scrollLeft=targets()[index];remember()}
 })
})()
