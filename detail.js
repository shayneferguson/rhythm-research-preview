;(()=>{
const $=id=>document.getElementById(id)
let seed=2345
function r(n=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296*n}
function ink(d,c='#292821',w=.67,o=.9){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>'}
const grit=document.createElement('canvas')
grit.width=grit.height=280
const ctx=grit.getContext('2d')
for(let i=0;i<44000;i++){
 const x=r(280),y=r(280)
 ctx.fillStyle=r()>.35?'rgba(39,27,16,'+r(.058)+')':'rgba(255,253,240,'+r(.14)+')'
 ctx.fillRect(x,y,1+r(1),r(1.8))
}
let tex=grit.toDataURL()
let paper=document.createElement('style')
paper.textContent=`
#street .aim{touch-action:none}
`
document.head.append(paper)
let def='<defs><pattern id="papergrit" patternUnits="userSpaceOnUse" width="100" height="100"><image href="'+tex+'" width="100" height="100"/></pattern></defs>'
let sky='<g id="poles028">'+def+'<path d="M0 -650H534V1H0Z" fill="#fbeeda"/>'
// Match the source at y=0. No backing stripes, artificial rim or collar at the join.
for(const [x,w,depth] of [[219,38,28],[408,34,23]]){
 for(const [y,h,reverse] of [[-97,98.6,true],[-234,137,false],[-460,226,true]]){
  const flip=reverse?'translate(0 '+depth+') scale(1 -1)':''
  sky+='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+x+' 0 '+w+' '+depth+'" preserveAspectRatio="none" overflow="hidden"><image width="533.333" height="800" transform="'+flip+'"/></svg>'
 }
 // Keep the original seed sequence for the rest of the scene.
 for(let i=0;i<390;i++){
  let a=x+r(w),y=-r(440)
  const mark=ink('M'+a+' '+y+'l'+(r(2)-1)+' -'+r(24),r()>.63?'#fff0c6':'#191b19',.2+r(1.6),r(.57))
  if(y < -45)sky+=mark
 }
 r()
 for(let y of [-100,-237]){
  let a=x-3
  sky+='<g transform="translate('+a+' '+y+') rotate('+(-5+r(8))+')"><path d="M0 0q12 -4 '+(w+6)+' -1l1 9q-18 -3 -'+(w+7)+' 1Z" fill="#696454" stroke="#241e19"/>'+ink('M2 2q11 -3 '+(w+2)+' -1','#ebd7aa',1)+'<circle cx="8" cy="4" r="2.5" fill="#ad9877" stroke="#221e1b"/></g>'
 }
}
sky+=ink('M452 1Q442 -64 455 -460M482 1C465 -13 441 -18 443 -67L444 -460M392 1Q391 -52 395 -460','#30312b',1.6,.8)
sky+=ink('M400 1L406 -26L409 -110M400 0Q404 -3 410 -2','#272923',.85,.72)
for(let i=0;i<5;i++){
 let y=-24-36*i
 sky+=ink('M-10 '+(y-r(92))+' Q230 '+(y+22)+' 440 '+(y-25)+'L550 '+(y-49),'#2c2923',.47+r(.9))
}
sky+=ink('M280 1Q308 -56 412 -184M336 1L415 -59M379 1L394 -35M413 -16q-52 39 -25 -48T400 -2','#483c2c',.62,.68)
sky+='<rect y="-420" width="534" height="421" opacity=".18" fill="url(#papergrit)"/></g>'
$('top028').outerHTML=sky.replace('id="poles028"','id="top028"')
// WebKit can leave a <use> blank if the source loads after it was cloned.
// Register the pole faces with the same decoded painting before the reveal.
window.imageReady=window.imageReady.then(()=>Promise.all(
 [...$('top028').querySelectorAll('svg > image')].map(layer=>new Promise((resolve,reject)=>{
  layer.onload=resolve
  layer.onerror=()=>reject(Error('Failed to draw pole'))
  layer.setAttribute('href',$('wash028').getAttribute('href'))
 }))
))
window.imageReady.catch(()=>{})
$('bottom028').setAttribute('y','730')
$('pigment').insertAdjacentHTML('beforeend','<g id="portraitRoad"><rect y="730" width="534" height="600" fill="url(#papergrit)"/></g>')
 // Keep the ink specks at the illustration's scale as the viewport widens.
 const flecks=[[],[],[],[]]
 let grainSeed=2028
 function randomInk(){grainSeed=(Math.imul(1664525,grainSeed)+1013904223)>>>0;return grainSeed/4294967296}
 for(let j=0;j<5600;j++){
  const x=Math.floor(randomInk()*3000)-1240,y=Math.floor(randomInk()*170)+631
  const dx=1+(randomInk()**3)*(y>700?6:3),dy=.18+randomInk()*.77
  flecks[j%4].push('M'+x+' '+y+'l'+dx.toFixed(1)+' '+((randomInk()-.5)*1.7).toFixed(1)+' -'+(dx*.72).toFixed(1)+' '+dy.toFixed(1)+'Z')
 }
 $('panorama028').insertAdjacentHTML('beforeend',flecks.map((a,j)=>'<path fill="'+(j%2?'#201c14':'#fff4de')+'" opacity="'+(j<2?.29:.15)+'" d="'+a.join('')+'"/>').join(''))

let road=''
for(let i=0;i<1200;i++){
 const x=r(534),y=737+r(245)
 road+=ink('M'+x+' '+y+'l'+r(4)+' -'+r(1.4),r()>.48?'#fff4d8':'#211e18',.25+r(1.4),r(.59))
}
$('portraitRoad').insertAdjacentHTML('beforeend',road)
function scars(x,y,w,h,N){
 let marks=''
 for(let i=0;i<N;i++){
 const t=r(),u=r(),k=i%4,a=x+(k<2?t:k===2?u*u*.072:1-u*u*.072)*w,b=y+(k>1?t:k===0?u*u*.1:1-u*u*.1)*h
 const q=r(1.6)+.13
 marks+='<path d="M'+a+' '+b+'l'+q+' '+(-q*.52)+' '+r(1.5)+' '+r(.9)+' -'+q*.84+' '+r(1)+'Z" fill="'+['#fff4d9','#8f4824','#231f18','#151916'][i%3+(i%7===1?1:0)]+'" opacity="'+(.25+r(.56))+'"/>'
 }
 return marks
}
$('plate028').insertAdjacentHTML('beforeend',scars(4,5,154,67,190)+scars(14,88,129,34,78)+'<rect width="163" height="76" fill="url(#papergrit)"/><rect x="13" y="87" width="131" height="37" fill="url(#papergrit)"/>' )
})()
