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
#letter,#paper{background-color:#f5e5cb!important;background-image:url(${tex}),linear-gradient(109deg,#d6bf9e55,transparent 27%,#fff8de70 52%,#bc93522b 94%,#66452038)!important}
#letter{background-size:160px 160px,cover!important;background-repeat:repeat,no-repeat!important;border-block:4px solid #a24a26!important} #letter .send,#paper .front h2,#paper .brief b{color:#a44a1c}
#paper .front figure svg{filter:sepia(.35) saturate(.84) contrast(1.12)}
#paper .presscut svg,#paper .evidence svg{filter:sepia(.45) contrast(1.08)}
#letter .postmark{filter:sepia(.22) contrast(1.1)}
.dark #pigment{filter:brightness(.67) saturate(.73) !important}
.dark #evening{opacity:.52!important;mix-blend-mode:multiply}
#street .aim{touch-action:none}
`
document.head.append(paper)
let def='<defs><pattern id="papergrit" patternUnits="userSpaceOnUse" width="100" height="100"><image href="'+tex+'" width="100" height="100"/></pattern></defs>'
let sky='<g id="poles028">'+def+'<path d="M0 -650H534V1H0Z" fill="#fbeeda"/>'
for(let [x,w,col] of [[220,36,['#262c29','#635e4f','#929183','#c6b89c','#bdae91','#464a43','#232424']],[401,47,['#232422','#4d4539','#815f42','#75624b','#5d4b39','#352d23','#161f20']]]){
 for(let j=0;j<7;j++){
 let a=x+j*w/7,b=a+w/7+1
 sky+='<path fill="'+col[j]+'" d="M'+a+' 1L'+(a+2)+' -460L'+(b+1)+' -460L'+b+' 1Z"/>'
 }
 for(let i=0;i<390;i++){
 let a=x+r(w),y=-r(320)
 sky+=ink('M'+a+' '+y+'l'+(r(2)-1)+' -'+r(24),r()>.63?'#fff0c6':'#191b19',.2+r(1.6),r(.57))
 }
 for(let y of [-14,-97,-233]){
 let a=x-3
 sky+='<g transform="translate('+a+' '+y+') rotate('+(-5+r(8))+')"><path d="M0 0q12 -4 '+(w+6)+' -1l1 9q-18 -3 -'+(w+7)+' 1Z" fill="#696454" stroke="#241e19"/>'+ink('M2 2q11 -3 '+(w+2)+' -1','#ebd7aa',1)+'<circle cx="8" cy="4" r="2.5" fill="#ad9877" stroke="#221e1b"/></g>'
 }
}
sky+=ink('M463 5Q447 -64 455 -269M478 5C467 -14 441 -19 443 -67L444 -284M394 8Q391 -52 395 -460','#1f2422',2.5)
for(let i=0;i<5;i++){
 let y=-24-36*i
 sky+=ink('M-10 '+(y-r(92))+' Q230 '+(y+22)+' 440 '+(y-25)+'L550 '+(y-49),'#2c2923',.47+r(.9))
}
sky+=ink('M245 -427L233 -42L240 0M276 5L431 -202M327 2L430 -60M375 1L394 -35M405 -16q-46 39 -17 -48T400 -2','#483c2c',.62)
sky+='<rect y="-420" width="534" height="421" opacity=".18" fill="url(#papergrit)"/></g>'
$('top028').outerHTML=sky.replace('id="poles028"','id="top028"')
$('bottom028').setAttribute('y','730')
$('pigment').insertAdjacentHTML('beforeend','<rect y="730" width="534" height="600" fill="url(#papergrit)"/>')
let road=''
for(let i=0;i<1200;i++){
 const x=r(534),y=737+r(245)
 road+=ink('M'+x+' '+y+'l'+r(4)+' -'+r(1.4),r()>.48?'#fff4d8':'#211e18',.25+r(1.4),r(.59))
}
$('pigment').insertAdjacentHTML('beforeend',road)
const fig=document.querySelector('#paper figure svg')
fig.innerHTML='<image href="wash.png" width="440" height="660" y="-166"/><rect width="440" height="179" fill="url(#papergrit)"/>'
$('Postage').insertAdjacentHTML('beforeend','<svg x="82" y="9" width="56" height="53" viewBox="247 397 280 265"><image href="wash.png" width="533.33" height="800"/></svg>')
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