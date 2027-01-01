// Invisible hit areas follow the original print. All dimensions are percentages.
function hit(host,label,rect,run){
 const b=document.createElement('button')
 b.className='objectHit'
 b.setAttribute('aria-label',label)
 const [x,y,w,h]=rect
 Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
 b.onclick=run;host.append(b);return b
}
function exitVia(host,rect,title='Window'){
 return hit(host,title+', return to the street',rect,()=>room('corner'))
}
function radioObjects(){
 const [booth,receiver,decks]=$$('.fmScene')
 for(const scene of [booth,receiver,decks])scene.classList.add('roomSurface')
 exitVia(booth,[14,14,28,46])
 exitVia(receiver,[36,17,28,33])
 exitVia(decks,[41,24,22,25])
 hit(decks,'Open DJ mixer',[31,77,36,21],openDJ)
 hit(decks,'Monitor, return to broadcast',[62,34,15,14],()=>join())
 hit(booth,'On air lamp, tune into live radio',[78,5,17,12],()=>join())
}
function labObjects(){
 const [bench,edit,loft]=$$('.labPic')
 exitVia(bench,[39,21,33,26])
 exitVia(edit,[57,21,26,29])
 exitVia(loft,[5,23,22,36])
 hit(bench,'Open sampler transport',[57,84,15,7],openBench)
 hit(bench,'Open sampler screen',[85,72,15,10],openBench)
 hit(bench,'Turntable, next beat',[42,57,28,6],()=>labStep(1))
 hit(edit,'Tape deck, previous film',[31,55,25,7],()=>changeCut(-1))
 hit(edit,'Chair, expand film',[31,74,30,21],expandMovie)
 hit(loft,'Record shelf, previous film',[63,61,23,9],()=>changeCut(-1))
 hit(loft,'Speaker, play or pause music',[88,48,12,14],beatPower)
 hit(edit,'Headphones, play or pause music',[0,74,18,12],beatPower)
}
function shopObjects(){
 if(browsing){
  const desk=$('.deskScene')
  desk.classList.add('roomSurface')
  hit(desk,'Look into the record bins',[0,75,100,9.5],openBins)
  hit(desk,'Lamp, visit the aisle',[20,29,15,12],()=>showAngle(1))
  hit(desk,'Right shelf, visit the window',[72,23,20,25],()=>showAngle(0))
  tapes.forEach((r,i)=>hit(desk,r.title+' records',[11+i*24,60,24,14],()=>{tape=i;pair=slot=0;shop(true)}))
  hit(desk,'Left jacket, previous records',[23,41,23,11],()=>flip(-1))
  hit(desk,'Right jacket, next records',[47,41,22,11],()=>flip(1))
  hit(desk,'Upper shelf, leave the shop',[13,5,74,10],()=>room(storeBack))
 }else{
  const host=$('.viewScene')
  if(view===0){
   exitVia(host,[18,13,67,50])
   hit(host,'Turntable, play or pause',[25,66,33,10],beatPower)
   hit(host,'Look into the record bins',[3,77,94,23],openBins)
   hit(host,'Upright records, visit aisle',[5,62,20,14],()=>showAngle(1))
  }else{
   hit(host,'Look into the record bins',[0,68,100,32],openBins).id='lookDown'
   hit(host,'Store lights, visit the window',[8,18,29,22],()=>showAngle(0))
   hit(host,'Left speaker, play or pause',[5,36,15,16],beatPower)
   hit(host,'Right speaker, play or pause',[62,24,24,24],beatPower)
   tapes.forEach((r,i)=>hit(host,'Wall sleeves, '+r.title,[21,40+i*6.5,36,6.5],()=>{tape=i;pair=slot=0;openBins()}))
   hit(host,'Turntable, play or pause',[23,60,36,8],beatPower)
  }
 }
}
function showAngle(i){view=wrap(i,3);browsing=view===2;shop(true)}
