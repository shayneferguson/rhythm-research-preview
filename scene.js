;(()=>{
const el=id=>document.getElementById(id),street=el('street'),ns=street.namespaceURI
const g=document.createElementNS(ns,'g')
while(street.firstChild)g.append(street.firstChild)
g.style.display='none';g.setAttribute('aria-hidden','true');street.append(g)
const clips={
 birds:'M77 71H117V102H77Z',
 left:'M78 99L80 89L84 87L85 78L95 72L100 78L98 85L94 92L85 99Z',
 right:'M99 75L108 73L116 94L116 104L104 100L99 87Z',
 feet:'M461 172L483 177L499 174L526 257L522 264L464 263L459 212Z',
 boot0:'M462 216L463 207L477 199L478 180L493 179L505 202L472 224L461 223Z',
 boot1:'M473 245L483 219L495 222L499 230L517 245L520 262L504 261Z',
 tag:'M405 278L439 277L443 341L408 342Z',
 door:'M327 493L417 481L420 579L329 584Z',
 leaf:'M337 501L411 491L413 565L337 572Z',
 pre:'M275 22L306 15L353 21L368 38L369 178L350 200L275 208Z',
 cord:'M85 478L103 478L103 518L85 519Z',
 cable:'M19 60L138 92L199 96V108L120 104L17 69Z'
}
const cut=(name,id=name+'028')=>'<g id="'+id+'"><g clip-path="url(#clip'+name+')"><use href="#wash028"/></g></g>'
// Coordinates measured on a 2x detail of the original painting, starting at source pixel 490.
const glass=[
 ['M206 205Q244 184 249 172L267 146C306 153 336 192 336 232C338 274 317 304 285 302C240 297 206 250 206 205Z',271,228,'#ff4720','#ffc489',[2.15,.64,.30],.24],
 ['M212 409Q243 396 250 387L275 347C312 354 340 388 338 433C337 472 314 504 282 499C242 495 211 452 212 409Z',275,431,'#ffac1b','#ffec94',[3.45,2.31,.36],.33],
 ['M216 614L253 595Q270 563 282 549C320 558 345 596 344 635C345 675 321 706 287 702C245 699 213 657 216 614Z',280,634,'#3ac899','#c2ffcd',[.52,3.67,2.76],.34]
]
const lamp=glass.map(([d,x,y,hue,core,gain,hot],i)=>{
 const matrix=v=>v.map(k=>[.27*k,.62*k,.11*k,0,0].join(' ')).join(' ')+' 0 0 0 1 0'
 const wash='<use href="#wash028" transform="translate(-980 0) scale(3.84)"/>'
 const fx=(id,v)=>'<filter id="'+id+i+'" x="194" y="'+(y-96)+'" width="171" height="190" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="'+matrix(v)+'"/></filter>'
 return `<g transform="translate(255.208333 0) scale(.26041667)">
 <defs>
 <clipPath id="glass${i}"><path d="${d}"/></clipPath>
 ${fx('dim',[[.68,.46,.38],[.77,.66,.43],[.62,.84,.74]][i])}
 ${fx('beam',gain)}
 <radialGradient id="hot${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y+6}" r="87">
 <stop stop-color="${core}" stop-opacity="${hot}"/><stop offset=".48" stop-color="${hue}" stop-opacity=".16"/><stop offset=".82" stop-color="#170e07" stop-opacity=".18"/><stop offset="1" stop-color="#090d0f" stop-opacity=".68"/></radialGradient>
 <linearGradient id="hood${i}" gradientUnits="userSpaceOnUse" x1="248" y1="${y-54}" x2="274" y2="${y-17}">
 <stop stop-color="#100f0d" stop-opacity=".74"/><stop offset="1" stop-color="#080b0a" stop-opacity="0"/></linearGradient>
 </defs>
 ${i===0?'<path d="M269 143C316 155 344 188 342 233Q343 287 298 305" stroke="#211c17" fill="none" stroke-width="9" opacity=".78"/>':''}
 <g clip-path="url(#glass${i})">
 <g filter="url(#dim${i})">${wash}</g>
 <path d="${d}" class="restGlass" fill="#121511" opacity=".27"/>
 <g id="lens${i}" style="transition:opacity 90ms linear">
 <g filter="url(#beam${i})">${wash}</g>
 <path d="${d}" fill="url(#hot${i})"/>
 <path d="M${x-35} ${y+29}l6 -5m7 -6l3 -2m3 -2l4 -3" stroke="${core}" opacity=".5" stroke-width="3.5"/>
 </g>
 <path d="${d}" fill="url(#hood${i})" stroke="#211b16" stroke-width="4" stroke-opacity=".62"/>
 </g></g>`
}).join('')
street.insertAdjacentHTML('beforeend',`<defs>
<image id="wash028" href="wash.png" width="533.333" height="800"/>
${Object.entries(clips).map(([k,d])=>'<clipPath id="clip'+k+'"><path d="'+d+'"/></clipPath>').join('')}
<linearGradient id="sun028"><stop stop-color="#37414a" stop-opacity=".11"/><stop offset="1" stop-color="#ffdc96" stop-opacity="0"/></linearGradient>
</defs>
<g id="art028">
<g id="paint028" opacity="0"><g id="pigment">
<svg id="top028" width="533.333" viewBox="0 0 533.333 10" preserveAspectRatio="none"><use href="#wash028"/></svg>
<svg id="bottom028" width="533.333" y="729.85" viewBox="0 730 533.333 70" preserveAspectRatio="none"><use href="#wash028"/></svg>
<svg width="533.333" height="730.9"><use href="#wash028"/></svg>
<path fill="#faeddb" d="M77 71H117V102H77ZM461 201L478 197L478 179L495 179L509 201L502 217L521 244V266L469 256L473 225L460 224Z"/>
<path d="M18 62 Q77 96 143 99L144 94Q87 93 18 60Z" fill="#fbedda"/>
<path id="line028" stroke="#343531" fill="none" stroke-width="1.75" d="M16 63Q92 100 158 98"/>
<path d="M77 89L116 96" fill="none" stroke="#242529"/>
${cut('left')}${cut('right')}
<path fill="#faeddb" d="M479 151L494 151L498 197H478Z"/>
<g id="sneaks028"><g id="shoe0028"><path d="M488 149L482 188M490 149L490 189" stroke="#493f35" fill="none"/>${cut('boot0')}</g>
<g id="shoe1028"><path d="M489 149Q480 176 490 225M491 149L495 225" stroke="#33332d" fill="none"/>${cut('boot1')}</g></g>
<g transform="translate(257 490) scale(1.13) translate(-423 -302)">${cut('tag')}</g>
<g id="empty028"><path fill="#322e25" d="M88 406L99 407L98 458L86 459Z"/><path stroke="#cab78b" stroke-width="2" d="M89 409q3 8 8 0" fill="none"/></g>

<path fill="#201f19" d="${clips.door}"/>
${Array.from({length:10},(_,i)=>'<path d="M335 '+(578-i*4)+'l78 -6 -4 -4 -71 5Z" fill="'+['#b39d7d','#e0caa9','#a5977b'][i%3]+'" stroke="#4d4237"/>').join('')}
<path d="M337 537l15 -12 50 -4 7 11Z" fill="#ccbc9f"/><path d="M348 533l55 -5m-50 2l45 -4" stroke="#484238"/>
<g id="hinge028">${cut('door')} ${cut('leaf')}</g>
<path id="curl028" fill="#dfccac" stroke="#544637" stroke-width=".7"/>
<path d="M87 479Q88 519 97 509L102 482Z" fill="#272821" opacity=".82"/>
<path id="flex028" d="M90 473C82 532 101 524 100 477" stroke="#baaa8d" stroke-dasharray="1.2 .8" fill="none"/>
<g fill="none" stroke="#f9e4ad" stroke-width=".7">${[308,329].map((x,i)=>'<g transform="translate('+x+' '+(i?670:673)+') scale(1 .62)"><path id="hub'+i+'" d="M-3 0H3M0 -3V3"/></g>').join('')}</g>
<rect id="shadow028" width="534" y="610" height="200" fill="url(#sun028)"/>
</g>
<rect id="evening" x="-300" y="-500" width="1200" height="2000" fill="#10253c" opacity="0"/>
<g id="wet028" transform="translate(-4 507) scale(.78 .8)"></g>
<g id="vapor028" transform="translate(-3 -126) scale(.53)"></g>
<g id="plate028" transform="translate(355 270) rotate(4)">
<defs>
<linearGradient id="cream028" x2=".94" y2=".29"><stop stop-color="#e7c69d"/><stop offset=".28" stop-color="#f4dcb9"/><stop offset=".7" stop-color="#eed5b4"/><stop offset="1" stop-color="#e2c39f"/></linearGradient>
<linearGradient id="ochre028" x2=".9" y2=".2"><stop stop-color="#d9913b"/><stop offset=".35" stop-color="#f0c589"/><stop offset=".88" stop-color="#eab36b"/><stop offset="1" stop-color="#ce812c"/></linearGradient>
<clipPath id="frame028"><path d="M1 9Q2 1 9 1L155 0Q163 2 163 9L162 70Q161 76 154 76L7 77Q1 76 1 70Z"/></clipPath>
<clipPath id="trim028"><path d="M0 0H165V7L0 8ZM0 70H165V78H0ZM0 0H7V77H0ZM157 0H164V77H157Z"/></clipPath>
<clipPath id="goldrim028"><path d="M0 0H133V6H0ZM0 32H133V40H0ZM0 0H10V40H0ZM120 0H133V40H120Z"/></clipPath>
</defs>
<path d="M3 9L9 2L156 1Q164 2 165 10L166 69L161 77L7 81L1 75Z" fill="#373328" stroke="#211f1b"/>
<g clip-path="url(#frame028)">
<path fill="url(#cream028)" d="M0 0H165V78H0Z"/>
<g clip-path="url(#trim028)"><g transform="scale(1.13 2.02) rotate(6.5) translate(-184.8 -397.8)"><use href="#wash028"/></g></g>
<path d="M5 70L4 8L10 4L154 3L159 7L158 70L154 73L9 74Z" stroke="#443a2b" stroke-width=".85" fill="none"/>
<path d="M2 32L9 24L8 13L16 6L4 7ZM151 73L160 60L161 72Z" fill="#b16929"/>
<path d="M10 51L152 50.5" stroke="#483e31" stroke-width=".95"/>
<g stroke="#292a24" fill="none" stroke-linejoin="round" stroke-linecap="square">
<g id="a028"></g><g id="b028"></g><g id="speed028"></g><g id="time028"></g></g>
<path id="elapsed028" d="M10 51L152 50.5" fill="none" stroke="#a14920" stroke-width="1.7" pathLength="100" stroke-dasharray="0 101"/><path id="playInk" fill="#252821"/>
<path d="M10 10L14 14M146 70L153 65M154 12L158 17M7 43L11 40M15 70L32 69" stroke="#79634b" fill="none" stroke-width=".66"/>
</g>
<g transform="translate(13 85) rotate(2)">
<path d="M0 5L5 0L127 0L133 4L134 35L130 40L4 41L0 38Z" fill="#363126" stroke="#262721"/>
<path d="M1 5L5 1L127 1L131 5L131 34L128 38L2 38Z" fill="url(#ochre028)"/>
<g clip-path="url(#goldrim028)"><g transform="rotate(4) translate(-216 -333)"><use href="#wash028"/></g></g>
<path d="M4 4L128 3L129 35L5 36ZM66 4V36" stroke="#51402b" fill="none" stroke-width=".95"/>
<path d="M9 20.2L16.8 14.4L16.6 18.4L25 18.2L25.2 21.4L16.7 21.5L16.8 25.5ZM123 19.6L115.4 14.5L115.5 18.3L107 18.5L107 21.4L115.6 21.3L115.5 25.4Z" fill="#292923"/>
<g stroke="#292923" fill="none" stroke-linejoin="round" stroke-linecap="square"><g id="backInk"></g><g id="nextInk"></g></g>
</g></g>
<path d="M158 135L199 143L197 197L157 190Z" fill="#232823"/>
<g id="meter028" transform="matrix(.69 .131 -.02 .811 10 -226)"></g>
</g>
${cut('pre')}
<g id="signal028">${lamp}</g>
</g><g id="targets028"></g>`)
const tr=(id,s)=>el(id).setAttribute('transform',s)
window.fit028=()=>{
 const {width:w,height:h}=street.getBoundingClientRect()
 if(!w||!h)return
 const scale=Math.min(1.095,Math.max(1,533.333*h/w/800)),height=Math.max(800,533.333*h/w/scale),extra=height-800,top=extra*.53;tr("art028","scale(1 "+scale+")");tr("targets028","scale(1 "+scale+")")
 street.setAttribute('viewBox','0 '+(-top*scale)+' 533.333 '+(height*scale))
 if(el('top028').tagName==='svg'){el('top028').setAttribute('y',-top);el('top028').setAttribute('height',top+.25)}
 el('bottom028').setAttribute('height',70+extra-top)
}
fit028()
el('meter028').append(el('Walking_figure_LED_array'))
window.wet028=(d,r,v)=>{el('wet028').append(d,r,el('leakFlow'));el('vapor028').append(v)}
window.pose028=p=>tr('hinge028','translate(0 584) skewY(-3) translate(0 17) matrix(1 0 '+(.43*Math.sin(1.65*p))+' '+(Math.cos(p*1.65)-p*.12)+' 0 0) translate(0 -17) skewY(3) translate(0 -584)')
window.pair028=(t,l,r,a,s)=>{
 tr('right028','translate('+(-t*.133)+' '+(-t*.02-s*s*.5)+') rotate('+(-5*l-5*r)+' 107 92)')
 tr('left028','rotate('+(4*l+6*a)+' 89 91)')
}
window.motion028=(k,v,z)=>{
 if(k==='bill')tr('tag028','translate(423 279) skewX('+(-4*v)+') scale(1 '+(1-.085*v)+') translate(-423 -279)')
 if(k==='page'){tr('leaf028','rotate('+(-1.1*v)+' 338 502)');el('curl028').setAttribute('d',v<.03?'':'M412 548q-2 '+(13-8*v)+' -15 18L412 565Z')}
 if(k==='wire'){tr('sneaks028','translate(0 '+v+')');el('line028').setAttribute('d','M16 63Q92 '+(100+4*v)+' 158 98')}
 if(k.startsWith('shoe'))tr(k+'028','rotate('+v+' 489 149) rotate('+z+' 489 '+(k==='shoe0'?185:224)+')')
 if(k==='cord')el('flex028').setAttribute('d','M90 473C'+(82+v*.35)+' 532 '+(101+v*.35)+' 524 100 477')
 if(k==='reels')for(let i of [0,1])tr('hub'+i,'rotate('+v+')')
 if(k==='sun')el('shadow028').setAttribute('opacity',Math.min(1,Math.abs(v-12)/6))
}
let intro=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!location.search.includes('open='),real=2
function lamps(n){for(let i=0;i<3;i++)el('lens'+i).style.opacity=n===i?1:0}
const amber=['#f65729','#ffbe44','#5be2ad']
// The side-facing signal is foreshortened behind the left edge of the metal housing.
for(let i=0;i<3;i++){
 const color=amber[i],y=[52,105,158][i]
 el('signal028').insertAdjacentHTML('afterbegin',`<g class="visorSide" transform="translate(${[279,279.5,280][i]} ${y}) rotate(-1)">
 <defs><clipPath id="slit${i}"><path d="M-3.8 -7.8Q-1 -12 1 -10C3 -6 3 8 .3 11Q-3 12 -3.8 4Z"/></clipPath></defs>
 <path d="M4 -17L-2 -14L-6 -11L-6 13L-2 16L4 13Z" fill="#7c512b" stroke="#261f16" stroke-width=".9"/>
 <path d="M4 -15L2 -13L3 9L4 11M-5 13L-2 14L3 12" stroke="#e2994a" stroke-width=".85" fill="none"/>
 <path d="M-5 -10Q-1 -16 2 -12Q5 -6 2 10Q-1 17 -5 10Z" fill="#242321" stroke="#161713" stroke-width=".9"/>
 <g clip-path="url(#slit${i})"><path d="M-5 -12H4V13H-5Z" fill="${color}" opacity=".12"/>
 <g id="edge028${i}" style="transition:opacity 90ms"><path d="M-5 -12H4V13H-5Z" fill="${color}" opacity=".86"/>
 <path d="M-2 -7Q-3 2 -.6 8" fill="none" stroke="#fff2b1" opacity=".45" stroke-width=".9"/></g>
 ${Array.from({length:12},(_,j)=>'<path d="M-5 '+(j*1.9-10)+'l9 -2" stroke="#140e08" stroke-width=".36" opacity=".43"/>').join('')}
 </g>
 <path d="M3 -12Q0 -15 -6 -13L-12 -10L-12.6 -4L-6 -5L-.8 -8Z" fill="#302b22" stroke="#1c1b18" stroke-width=".65"/>
 <path d="M1 -12Q-5 -13 -11 -9L-12 -6L-10 -9L-3 -10Z" fill="#d28b43"/>
 <path d="M-7 -12l4 -.8 -1.5 1.5M-3 13l3 -1 -1 2M2 -5l1 -3 .5 1" fill="#f2b367" opacity=".68"/><path d="M-11 -7L-6 -9M-4 10L-3 12M2 -10L2 -7" stroke="#af946d" stroke-width=".55"/>
 </g>`)
}
window.signal028=(a,b)=>{for(let i=0;i<3;i++)el('edge028'+i).style.opacity=i===b?1:0;real=a;if(!intro)lamps(a)}
function reveal(){intro=false;lamps(real);el('paint028').style.opacity=1;el('pre028').style.opacity=0}
for(let i=0;i<3;i++)el("edge028"+i).style.opacity=i===0?1:0;const img=new Image();img.src='wash.png'
if(intro){lamps(0);setTimeout(()=>lamps(1),430);setTimeout(()=>lamps(2),810);Promise.all([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1080))]).then(reveal)}else reveal()
// Single stroke signwriter alphabet, in units of cap height 16.
const glyphs={
 A:'M0 16L3 0 6 16M1 11H5',B:'M0 16V0H3Q6 0 6 4T3 8H0M3 8Q6 8 6 12T3 16H0',
 C:'M6 4V3Q6 0 3 0T0 3V13Q0 16 3 16T6 13V12',D:'M0 16V0H2Q6 0 6 4V12Q6 16 2 16Z',
 E:'M6 0H0V16H6M0 8H5',F:'M6 0H0V16M0 8H5',G:'M6 4V3Q6 0 3 0T0 3V13Q0 16 3 16T6 13V9H4',
 H:'M0 0V16M6 0V16M0 8H6',I:'M0 0V16',J:'M5 0V13Q5 16 2 16Q0 16 0 13',
 K:'M0 0V16M6 0L0 10M2 7L6 16',L:'M0 0V16H6',M:'M0 16V0L4 12L8 0V16',N:'M0 16V0L6 16V0',
 O:'M0 3Q0 0 3 0T6 3V13Q6 16 3 16T0 13Z',P:'M0 16V0H3Q6 0 6 3V6Q6 9 3 9H0',
 Q:'M0 3Q0 0 3 0T6 3V13Q6 16 3 16T0 13ZM4 13L7 17',R:'M0 16V0H3Q6 0 6 3V6Q6 9 3 9H0M3 9L6 16',
 S:'M6 4V3Q6 0 3 0T0 3C0 8 6 8 6 13Q6 16 3 16T0 13V12',T:'M0 0H6M3 0V16',
 U:'M0 0V13Q0 16 3 16T6 13V0',V:'M0 0L3 16L6 0',W:'M0 0L2 16L5 4L8 16L10 0',X:'M0 0L6 16M6 0L0 16',
 Y:'M0 0L3 8L6 0M3 8V16',Z:'M0 0H6L0 16H6',
 1:'M1 2L4 0V16',2:'M0 4V3Q0 0 3 0T6 3Q6 6 0 14V16H6',3:'M0 2Q0 0 3 0T6 4Q6 8 3 8Q6 8 6 12T3 16T0 13',
 4:'M5 16V0L0 11H7',5:'M6 0H0V7Q6 5 6 10V13Q6 16 3 16T0 13',6:'M5 0L1 7Q0 9 0 13Q0 16 3 16T6 13V10Q6 7 2 8L1 9',
 7:'M0 0H6L1 16',8:'M3 8Q0 8 0 4T3 0T6 4T3 8Q0 8 0 12T3 16T6 12T3 8',9:'M1 16L5 9Q6 7 6 3Q6 0 3 0T0 3V6Q0 9 5 8',
 ':':'M0 5V6M0 13V14','/':'M0 16L6 0'
}
glyphs[0]=glyphs.O
function paint(id,str,cx,y,h,limit){
 const node=el(id)
 if(node.dataset.ink===str)return
 node.dataset.ink=str
 let x=0,paths=''
 for(const ch of str){
  if(ch===' '){x+=5;continue}
  paths+='<path transform="translate('+x+' '+(.16*Math.sin(x))+')" d="'+glyphs[ch]+'"/>'
  x+=({I:5,':':5,M:13,W:15}[ch]||11)
 }
 const w=Math.max(1,x-5),sx=Math.min(h/16,limit/w)
 node.setAttribute('transform','translate('+(cx-w*sx/2)+' '+y+') scale('+sx+' '+h/16+')')
 node.setAttribute('stroke-width',h<13?2.55:2.25)
 node.innerHTML=paths
}
paint('backInk','PREV',44,13,14,31)
paint('nextInk','NEXT',87,13,14,31)
window.now028=()=>{
 let [,name,bpm]=beats[current][6][chapter()],parts=name.toUpperCase().split(' '),j=1
 for(let k=1;k<parts.length;k++)if(Math.max(parts.slice(0,k).join(' ').length,parts.slice(k).join(' ').length)<Math.max(parts.slice(0,j).join(' ').length,parts.slice(j).join(' ').length))j=k
 const single=name.length<=12
 paint('a028',single?name.toUpperCase():parts.slice(0,j).join(' '),81,single?15:10,single?28:16,135)
 paint('b028',single?'':parts.slice(j).join(' '),81,31,16,135)
 paint('speed028',bpm+' BPM',37,56,10.5,43)
 paint('time028',clock(audio.currentTime)+' / '+clock(beats[current][4]),114,56,10.5,72)
 el('playInk').setAttribute('d',audio.paused?'M64 55L74 61L64 67Z':'M63 55H66.5V67H63ZM69 55H72.5V67H69Z')
 el('elapsed028').setAttribute('stroke-dasharray',(100*audio.currentTime/(audio.duration||beats[current][4]))+' 101')
}
const target=el('targets028')
function hot(id,x,y,w,h,a,label,angle=0){
 const n=document.createElementNS(ns,'rect')
 for(const [k,v] of Object.entries({id,x,y,width:w,height:h,role:'button',tabindex:0,'aria-label':label,class:'aim '+(a===null?'box':'hit'),transform:'rotate('+angle+' '+x+' '+y+')'}))n.setAttribute(k,v)
 if(a!==null)n.dataset.action=a
 target.append(n);return n
}
for(let id of ['phone','mail','news','side','shoes','flyer','lovebirds','leak'])el(id).id='prior-'+id
hot('sky028',-200,-400,940,1700,null,'Street ambience').setAttribute('class','aim')
for(let i=0;i<3;i++)hot('go'+i,270,23+i*52,102,52,i,'Play mix')
hot('stop028',122,114,110,101,'toggle','Play or pause')
hot('mast028',189,208,93,52,'toggle','Play or pause')
hot('after028',159,246,148,52,0,'After Dark',14)
hot('gold028',208,327,147,52,1,'Golden Hour',-3)
hot('open028',183,388,151,54,2,'Open Frequency',-6)
hot('lovebirds',48,48,92,65,3,'Lovebirds')
hot('shoes',454,161,79,113,null,'Sneakers under the Chandelier')
hot('flyer',222,459,83,94,null,'Call 516')
hot('phone',20,282,158,246,null,'Lift receiver')
const mailbox=document.createElementNS(ns,'path')
mailbox.id='mailbox-art'
mailbox.setAttribute('d','M115 497Q118 446 172 462L202 467Q220 477 214 508L213 600H202V641H192V600H128V639H115Z')
mailbox.setAttribute('fill','transparent')
mailbox.setAttribute('aria-hidden','true')
target.append(mailbox)
const newsbox=mailbox.cloneNode(false)
newsbox.id='newsbox-art'
newsbox.setAttribute('d','M319 403H505V671H325L319 640Z')
target.append(newsbox)
hot('side',269,650,111,70,null,'Play Side B')
hot('leak',18,514,98,179,4,'Play The Leak')
hot('plateTap',355,270,165,81,'toggle','Play or pause',4)
hot('prev028',360,352,68,55,'ask','Previous beat',6)
hot('next028',428,359,69,55,'ig','Next beat',6)
})()
