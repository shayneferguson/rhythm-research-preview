;(()=>{
const el=id=>document.getElementById(id),street=el('street'),ns=street.namespaceURI
const clips={
 tag:'M409.79 280.21L417.09 279.79L425.00 279.58L430.62 281.15L438.43 284.48L436.98 289.17L437.91 300.62L438.86 304.79L438.86 310.21L440.73 324.58L442.61 332.50L441.77 332.81L438.64 331.35L438.23 327.50L436.57 330.10L433.02 324.48L431.36 329.90L430.11 330.83L428.86 328.23L427.91 334.90L426.57 338.23L425.73 327.71L423.96 323.44L422.82 327.08L422.29 333.54L421.14 324.17L419.38 321.46L417.39 324.79L415.11 325.00L414.16 328.33L412.39 328.65L410.62 333.65L412.50 323.33L412.61 312.71L411.88 299.90L410.52 287.71Z',
}
const cut=(name,id=name+'028')=>{
 if(!clips[name])throw new Error("Missing artwork mask: "+name)
 return '<g id="'+id+'"><g clip-path="url(#clip'+name+')"><image data-paint="" width="533.333" height="800"/></g></g>'
}
// Coordinates measured on a 2x detail of the original painting, starting at source pixel 490.
const glass=[
 ['M206 205Q244 184 249 172L267 146C306 153 336 192 336 232C338 274 317 304 285 302C240 297 206 250 206 205Z',271,228,'#ff4720','#ffc489',[2.15,.64,.30],.24],
 ['M212 409Q243 396 250 387L275 347C312 354 340 388 338 433C337 472 314 504 282 499C242 495 211 452 212 409Z',275,431,'#ffac1b','#ffec94',[3.45,2.31,.36],.33],
 ['M216 614L253 595Q270 563 282 549C320 558 345 596 344 635C345 675 321 706 287 702C245 699 213 657 216 614Z',280,634,'#3ac899','#c2ffcd',[.52,3.67,2.76],.34]
]
const lamp=glass.map(([d,x,y,hue,core,gain,hot],i)=>{
 const matrix=v=>v.map(k=>[.27*k,.62*k,.11*k,0,0].join(' ')).join(' ')+' 0 0 0 1 0'
 const wash='<image data-paint="" width="533.333" height="800" transform="translate(-980 0) scale(3.84)"/>'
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

${Object.entries(clips).map(([k,d])=>'<clipPath id="clip'+k+'"><path d="'+d+'"/></clipPath>').join('')}
<linearGradient id="sun028"><stop stop-color="#37414a" stop-opacity="0"/><stop offset=".16" stop-color="#37414a" stop-opacity=".08"/><stop offset="1" stop-color="#ffdc96" stop-opacity="0"/></linearGradient>
</defs>
<g id="art028">
<g id="paint028" opacity="1"><g id="pigment">
<defs>
 <linearGradient id="mergeX">
  <stop stop-color="white" stop-opacity="0"/><stop offset=".034" stop-color="white"/>
  <stop offset=".975" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="mergeY" x2="0" y2="1">
  <stop stop-color="white"/><stop offset=".974" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
 </linearGradient>
 <mask id="bleedX" maskUnits="userSpaceOnUse" x="0" y="0" width="534" height="800">
  <rect width="533.333" height="730" fill="url(#mergeX)"/>
 </mask>
 <mask id="bleedY" maskUnits="userSpaceOnUse" x="0" y="0" width="534" height="800">
  <path fill="url(#mergeY)" d="M0 0H534V655L495 666L431 678L320 696L195 703H0Z"/>
 </mask>
 <linearGradient id="horizonBlend" x2="0" y2="1"><stop stop-color="#fbeedb"/><stop offset=".85" stop-color="#fbeedb"/><stop offset="1" stop-color="#fbeedb" stop-opacity="0"/></linearGradient>
</defs>
<g id="panorama028">
 <image id="spread028" x="-1533.333" y="500" width="3600" height="300" preserveAspectRatio="none"/>
 <rect x="-2500" width="5500" height="625" fill="url(#horizonBlend)"/>
 <rect x="-2500" width="5500" height="600" fill="url(#papergrit)" opacity=".57"/>
</g>
<g id="centerFade"><g id="centerInk">
<g id="top028"></g>
<svg id="bottom028" width="533.333" y="729.85" viewBox="0 730 533.333 70" preserveAspectRatio="none"><image data-paint="" width="533.333" height="800"/></svg>
<svg width="533.333" height="730.9"><image id="wash028" data-paint="" width="533.333" height="800"/></svg>
</g></g>
<!-- Clean paper between the silhouettes, in coordinates of the corner painting. -->
<defs>
 <linearGradient id="distancePaper" x2="0" y2="1">
  <stop stop-color="#fbeedb" stop-opacity="0"/><stop offset=".42" stop-color="#fbeedb"/><stop offset=".964" stop-color="#fbeedb"/><stop offset="1" stop-color="#fbeedb" stop-opacity="0"/>
 </linearGradient>
 <path id="skyGaps" fill-rule="evenodd" d="
 M-40 -40L106 -140L280 -178L320 -180L257 -109L231 -7L256 18L294 22L319 28L318 36L275 71L251 136L166 148L134 160L132 175L96 201L72 226L53 266L60 303L68 303L67 327L71 332L54 564L57 580L61 583L50 719L44 739L38 754L42 771L51 773L47 814H-40Z
 M81 579L106 579L102 641L86 659L76 673Z
 M261 329L307 305L304 384L264 382Z
 M340 249L395 208L384 253L386 284L391 289L394 341L398 352L396 364L358 369L348 386L348 420L357 446L412 444L418 460L417 558L411 542L392 513L369 503L321 495L315 490L321 431L325 369L329 307Z
 M530 456L553 436L623 423L641 409L652 384L687 382L693 430L660 449L655 463L614 481L609 527L608 652L603 747L613 766L630 778L630 813L601 813L583 782L566 772L551 718L541 663L535 573L539 547L530 491Z
 M862 293L1070 274L1070 813L958 813L953 739L948 634L943 538L943 492L908 474L901 455L881 439L867 419L861 386Z
 M249 773L286 774L285 812L248 812Z
 M330 777L389 766L390 789L377 811L330 811Z
 M210 632L224 624L221 699L211 688Z
 M215 771L222 766L222 810L215 809Z"/>
</defs>
<g id="quietSky" pointer-events="none" aria-hidden="true" transform="scale(.52083333) translate(0 390)">
 <path fill="url(#distancePaper)" d="M-4300 443H-18V819H-4300ZM1040 443H5400V819H1040Z"/>
 <use href="#skyGaps" fill="#fbeedb"/>
 <use href="#skyGaps" fill="url(#papergrit)" opacity=".56"/>
</g>
<g id="wideFinish" fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">
 <defs>
  <linearGradient id="westLead" gradientUnits="userSpaceOnUse" x1="-610" x2="222" y1="0" y2="0">
   <stop stop-color="#474337" stop-opacity=".39"/><stop offset=".46" stop-color="#403d34" stop-opacity=".56"/><stop offset=".74" stop-color="#393833" stop-opacity=".72"/><stop offset=".92" stop-color="#252927" stop-opacity=".85"/><stop offset="1" stop-color="#292b28" stop-opacity=".56"/>
  </linearGradient>
  <linearGradient id="eastLead" gradientUnits="userSpaceOnUse" x1="490" x2="1110" y1="0" y2="0">
   <stop stop-color="#282925" stop-opacity=".56"/><stop offset=".09" stop-color="#252824" stop-opacity=".84"/><stop offset=".36" stop-color="#34352e" stop-opacity=".72"/><stop offset=".71" stop-color="#424238" stop-opacity=".53"/><stop offset="1" stop-color="#4a463c" stop-opacity=".4"/>
  </linearGradient>
 </defs>
 <g opacity=".86" stroke="url(#westLead)">
  <!-- Follow both edges of the painted bird wire into the top crop. -->
  <path stroke-width="1.51" d="M-120 -33Q-58 22 3 56.9L19.2 65.3"/>
  <path stroke-width=".64" opacity=".78" d="M-109 -29Q-46 32 4 55.3L15 61Q41 62 58 64.7"/>
  <path stroke-width=".73" opacity=".67" d="M-70 -18L11 14.2Q38 25 62 40"/>
  <!-- The three lower spans converge at the pole clamp. -->
  <path stroke-width="1.19" d="M-1410 -318C-1010 -93 -617 56 -297 109.4Q-211 124.5 -114 133.1L-106 133.6Q-34 139.3 13 138.3C82 138.1 148 119.2 217.8 100.6"/>
  <path stroke-width=".78" opacity=".87" d="M-1170 -116Q-561 66 -115 133.1Q-54 142.5 -9 144.3C50 146 120 126.4 162 115.5Q195 106 217.8 100.6"/>
  <path stroke-width=".93" opacity=".78" d="M-745 -118C-483 27 -207 159 -80 145.2Q-22 139.7 14 138.3"/>
 </g>
 <g opacity=".88" stroke="url(#eastLead)">
  <path stroke-width=".69" opacity=".69" d="M513.6 51.8Q526 48.8 531 43.4L556 22.6Q580 3 608 -25"/>
  <path stroke-width="1.39" d="M506 100.4L514.2 97Q568 69 612 47.3Q672 17 725 -24"/>
  <path stroke-width=".69" opacity=".83" d="M514.2 97Q550 81 582 62.3L612 47.3"/>
  <!-- The splice immediately above the lace loop carries two separate lines. -->
  <path stroke-width=".92" d="M488.6 135.8Q513 131 531.1 122.4C672 97 879 43 1155 -68"/>
  <path stroke-width="1.18" d="M510.5 132.8Q521 131 531 129.5L539 130.7C685 152 1002 66 1510 -119"/>
  <path stroke-width=".96" d="M490.4 146.1Q515 138.7 531 129.5Q554 146.8 597.7 147.9C724 152 1042 55 1399 -75"/>
  <path stroke-width=".87" opacity=".85" d="M506 150.2Q521 149.3 531 146.3Q562 147.1 597.7 147.9C799 147 1120 74 1640 -109"/>
 </g>
 <g stroke="#36352f" opacity=".66" stroke-width=".92">
  <path d="M-115 133.1l3-1 4 3 2-2 -5-2 -1 4 5 .3 1-1.8M-111 131.5l-.5 4.3M-298 109.2l2-1.2 3 2.6 -4 .4 -1-1.8"/>
  <path d="M527.4 130.4l2-2.7 4 .4 1.1 3 -4.4.5 -2.7-1.2 5.4-1.3M531 129.5l.4 3.4M595 147.8l1-1.7 4 .6 -1 2.3 -4-.1Z"/>
 </g>
</g>
<g id="postShadows028" fill="#121716">
 <path opacity=".64" d="M398 349L438.3 351L438.4 362Q432 360 425 360.5L414 360L411 360.5L402 361L398 362Z"/>
 <path opacity=".68" d="M398 351L438.3 353L438.3 358Q417 356 398 358Z"/>
 <path opacity=".6" d="M397.4 393L438.7 397L439 413Q432 410 426 409L420 408.7L416 408L402 408.5L397 410Z"/>
 <path opacity=".7" d="M397.4 395L438.7 399L438.8 407Q419 403 397.2 404Z"/>
</g>
<g id="tail028" transform="scale(.52083333) translate(840 820) scale(.166666667)" pointer-events="none">
 <defs>
  <linearGradient id="tailFade" gradientUnits="userSpaceOnUse" x1="0" y1="278" x2="0" y2="354"><stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient>
  <mask id="tailBlend" maskUnits="userSpaceOnUse" x="35" y="260" width="365" height="270"><path fill="url(#tailFade)" d="M35 260H400V530H35Z"/></mask>
  <linearGradient id="fur028" x1="0" y1=".8" x2=".84" y2=".1"><stop stop-color="#111619"/><stop offset=".56" stop-color="#202424"/><stop offset="1" stop-color="#191c1d"/></linearGradient>
 </defs>
 <g mask="url(#tailBlend)">
 <path d="M265 291L356 325L316 401L280 451L254 471L204 468L178 445L175 390L212 358Z" fill="#bc6d31"/>
 <path d="M185 386L207 366L236 359L201 377L188 418L207 456L193 451L182 435ZM276 358L306 340L295 387L296 365ZM212 429L248 410L234 434Z" fill="#e1984a" opacity=".52"/>
 <path d="M256 296L352 334M296 406L301 392L314 378" fill="none" stroke="#3c2c21" stroke-width="8"/>
 <g fill="none" stroke-linecap="round">
  <path id="tailShade" stroke="#32271e" stroke-width="91" opacity=".26"/>
  <path id="tailFur" stroke="#171a1a" stroke-width="92"/>
  <path id="tailSweep" stroke="#484946" stroke-width="33" opacity=".54"/>
  <path id="tailGlints" stroke="#8b8270" stroke-width="6" opacity=".44" stroke-dasharray="11 27 26 25"/>
  <path id="tailInk" stroke="#0a1011" stroke-width="8" opacity=".6" stroke-dasharray="44 13 57 22"/>
 </g>
 </g>
</g>
<g transform="scale(.52083333) translate(620 776) scale(.285714286)" pointer-events="none">
 <!-- Feather into the shoulder and haunch. Pivot at the resting rib line. -->
 <defs>
  <linearGradient id="ribWidth" gradientUnits="userSpaceOnUse" x1="435" x2="815" y1="0" y2="0">
   <stop stop-color="white" stop-opacity="0"/><stop offset=".32" stop-color="white"/><stop offset=".62" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
  </linearGradient>
  <mask id="ribMask" maskUnits="userSpaceOnUse" x="435" y="8" width="380" height="148">
   <path fill="url(#ribWidth)" d="M435 80L470 63L503 42L520 44Q610 -2 684 12Q748 18 815 64V153H435Z"/>
  </mask>
 </defs>
 <g mask="url(#ribMask)">
  <g transform="translate(0 153)">
   <g id="catBreath"><image data-paint="" x="-2170" y="-2869" width="3584" height="5376"/></g>
  </g>
 </g>
 <defs>
  <clipPath id="headCut"><path d="M211 -24H437L462 77Q431 95 418 139L391 152L375 168Q349 182 309 182L285 188L235 197L208 177Z"/></clipPath>
  <clipPath id="pawCut"><path d="M150 257Q146 227 176 220L224 216L244 205Q261 191 273 197L325 213L251 248L218 261Q193 284 173 279Q151 276 150 257Z"/></clipPath>
 </defs>
 <g id="reach028" visibility="hidden">
  <path id="forearm028" fill="#15191a"/>
  <g id="paw028" clip-path="url(#pawCut)">
   <image data-paint="" x="-2170" y="-2716" width="3584" height="5376"/>
  </g>
 </g>
 <g id="nod028">
  <g id="head028" clip-path="url(#headCut)" visibility="hidden">
   <image data-paint="" x="-2170" y="-2716" width="3584" height="5376"/>
  </g>
  <path id="groom028" fill="#a46d59"/>
 <g id="earLift" visibility="hidden">
  <path d="M249 23H316L319 61Q289 67 273 106L251 97Z" fill="#faeddb"/>
  <clipPath id="earEdge"><path d="M275 106Q253 62 259 34Q262 19 315 65L308 80L289 92Z"/></clipPath>
  <g id="earTurn" clip-path="url(#earEdge)"><image data-paint="" x="-2170" y="-2716" width="3584" height="5376"/></g>
 </g>
 <g id="catLids" fill="#191b19" opacity="0">
  <path d="M297 118Q310 118 326 125L325 137L298 134ZM354 119Q370 107 390 106L386 120L357 132Z"/>
  <path d="M298 124Q311 131 325 129M356 125Q375 124 388 111" stroke="#0d0f0e" stroke-width="3.5" fill="none"/>
 </g>
</g></g>
<g transform="translate(0 44.27083) scale(.26041667)">
<path fill="#fbedda" d="M198 126Q260 139 304 155L322 136L346 122L347 111L365 111L382 119L389 117L405 117L426 135L444 184L488 186L504 198L502 210L447 215L445 228L425 229L413 209L342 195L320 211L299 206L290 181Q246 159 192 137Z"/>
<path id="birdWire" d="M185 130Q350 193 518 203" fill="none" stroke="#252622" stroke-width="4.9" stroke-linecap="round"/>
<path d="M183 128Q335 184 521 205M185 134Q363 197 519 205" stroke="#161815" stroke-width="1.4" fill="none" opacity=".85"/>
<path d="M197 132Q281 162 304 165M356 182L400 191M446 196L493 201" fill="none" stroke="#a09073" stroke-width="1.4"/>
<path d="M474 199L501 198L524 201L519 205L505 203Z" fill="#282823"/><g opacity=".81" fill="#333532" stroke="#333532"><g id="left028">
<path d="M326 171L308 200L307 203L311 204L324 188L315 205L319 206L338 174Z" stroke-width="1.2"/>
<path d="M339 170L337 178L333 179M349 171L351 180L354 182" stroke-width="2.3" fill="none"/>
<path d="M320 170Q323 146 341 135Q348 130 349 122Q353 111 364 115Q370 116 373 124L380 127L372 129Q366 131 369 142Q374 159 357 170Q346 177 320 170Z" data-body="" stroke-width="1.55"/>
</g>
<g id="right028">
<path d="M418 183L429 224L433 223L431 207L437 222L441 220L429 183Z" stroke-width="1.2"/>
<path d="M408 182L405 190L402 190M417 186L416 193L421 194" fill="none" stroke-width="2.3"/>
<path d="M381 130L389 127Q395 117 406 122Q412 125 413 137Q413 143 420 145Q433 153 435 179L439 190L428 187Q394 188 391 161Q389 151 393 140Q393 134 388 132Z" data-body="" stroke-width="1.55"/>
</g></g></g>
<defs>
 <linearGradient id="paperEdge" x1="0" x2="0" y1="153" y2="273" gradientUnits="userSpaceOnUse">
  <stop stop-color="white" stop-opacity="0"/><stop offset=".075" stop-color="white"/>
  <stop offset=".91" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
 </linearGradient>
 <clipPath id="lowShoeEdge"><path d="M479 220L491 221L502 221L511 236L526 252V265H470V235Z"/></clipPath>
 <mask id="shoeMotion" maskUnits="userSpaceOnUse" x="451" y="153" width="81" height="121">
  <path d="M488 153H495L509 191L531 252V273H466L452 223Q451 207 465 194L480 177Z" fill="url(#paperEdge)"/>
 </mask>
</defs>
<g id="sneaks028" mask="url(#shoeMotion)" visibility="hidden">
 <g id="originalHighTops"><image data-paint="" width="533.333" height="800"/>
 <g clip-path="url(#lowShoeEdge)"><image id="lowShoe" data-paint="" width="533.333" height="800"/></g></g>
</g>
<g transform="translate(257 490) scale(1.13) translate(-423 -302)"><g id="tag028">
${cut('tag','flyerPaper')}
<g transform="translate(394.79167 267.70833) scale(.10416667)">
<defs>
<linearGradient id="flyerStock" x1="0" x2="1" y1="0" y2=".13">
<stop stop-color="#f5d9b2"/><stop offset=".23" stop-color="#ffe7c2"/><stop offset=".57" stop-color="#f9deb9"/><stop offset=".87" stop-color="#f5d7ac"/><stop offset="1" stop-color="#eac89d"/>
</linearGradient>
</defs>
<path fill="url(#flyerStock)" d="M179 160Q222 155 254 156L282 153 326 162 366 172 391 189 395 294 387 316 371 324 340 322 307 315 273 310 246 316 198 311 181 286 176 207Z"/>
<path d="M216 158L213 218L221 264L219 322M360 167L350 194L356 278L360 333" fill="none" stroke="#b0885f" stroke-width="3" opacity=".47"/>
<g fill="#282923" stroke="#25221e" stroke-width="2" stroke-linejoin="round" fill-rule="evenodd">
<path d="M218 165Q249 163 250 201L253 265Q253 300 224 304Q192 307 190 273L187 199Q185 169 218 165ZM219 185Q207 185 208 202L211 269Q212 285 223 283Q233 282 232 265L230 203Q230 184 219 185Z"/>
<path d="M263 209L262 197Q262 164 291 167Q321 168 321 204Q322 222 310 241L286 281L322 283L323 305L265 301L265 282L295 231Q304 216 301 199Q299 188 291 187Q281 186 282 202L282 210Z"/>
<path d="M358 179C387 184 389 223 375 246C395 264 391 326 362 319C328 314 327 261 341 241C326 221 329 175 358 179ZM358 198C347 195 348 232 359 234C370 236 368 201 358 198ZM359 255C347 252 349 296 362 299C374 301 371 257 359 255Z"/>
</g>
<path d="M184 218l16 -4m44 56l8 -2m23 -70l9 3m17 57l13 -4m29 -46l8 -4m14 84l11 -3" stroke="#f8dfb0" opacity=".34" stroke-width="3"/>
<path d="M181 233l8 -5 -2 9ZM257 280l4 3 -6 4ZM372 171l6 2 -2 4ZM212 312l10 -2 -8 6Z" fill="#85603d" opacity=".62"/>
<path d="M179 160Q279 139 391 189L392 313Q308 301 188 303Z" fill="url(#papergrit)" opacity=".88"/>
</g></g>
</g>

<g fill="none" stroke="#f9e4ad" stroke-width=".7">${[308,329].map((x,i)=>'<g transform="translate('+x+' '+(i?670:673)+') scale(1 .62)"><path id="hub'+i+'" d="M-3 0H3M0 -3V3"/></g>').join('')}</g>
<rect id="shadow028" width="534" y="633" height="177" fill="url(#sun028)"/>
</g>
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
<g clip-path="url(#trim028)"><g transform="scale(1.13 2.02) rotate(6.5) translate(-184.8 -397.8)"><image data-paint="" width="533.333" height="800"/></g></g>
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
<g clip-path="url(#goldrim028)"><g transform="rotate(4) translate(-216 -333)"><image data-paint="" width="533.333" height="800"/></g></g>
<path d="M4 4L128 3L129 35L5 36ZM66 4V36" stroke="#51402b" fill="none" stroke-width=".95"/>
<path d="M9 20.2L16.8 14.4L16.6 18.4L25 18.2L25.2 21.4L16.7 21.5L16.8 25.5ZM123 19.6L115.4 14.5L115.5 18.3L107 18.5L107 21.4L115.6 21.3L115.5 25.4Z" fill="#292923"/>
<g stroke="#292923" fill="none" stroke-linejoin="round" stroke-linecap="square"><g id="backInk"></g><g id="nextInk"></g></g>
</g></g>
<path d="M158 135L199 143L197 197L157 190Z" fill="#232823"/>
<defs>
<linearGradient id="blueHour" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="800" color-interpolation="sRGB">
 <stop stop-color="#425d80"/><stop offset=".24" stop-color="#57759b"/>
 <stop offset=".52" stop-color="#8496ab"/><stop offset=".71" stop-color="#b6acae"/>
 <stop offset=".8" stop-color="#d7bba8"/><stop offset=".85" stop-color="#a9a0a2"/>
 <stop offset="1" stop-color="#6c7e97"/>
</linearGradient>
<linearGradient id="dripGlass" x1=".12" y1=".08" x2=".82" y2=".89">
 <stop stop-color="#c6dbd6" stop-opacity=".3"/><stop offset=".54" stop-color="#fff9df"/>
 <stop offset="1" stop-color="#a5bcb7" stop-opacity=".56"/>
</linearGradient>
</defs>
<!-- Printed on the sloping LP label, beneath the evening wash. -->
<g id="press028" transform="matrix(1 -.13 -.24 1.05 384.08 542.7)" aria-hidden="true" pointer-events="none">
 <circle r="8.05" fill="#e0c096" opacity=".74"/>
 <g opacity=".76" stroke="#302b24" stroke-width="1.32" fill="none">
  <rect x="-5.4" y="-5.4" width="10.8" height="10.8" rx="3.1"/>
  <circle r="2.55"/>
  <circle cx="3.02" cy="-3.02" r=".81" fill="#302b24" stroke="none"/>
 </g>
</g>
<rect id="evening" x="-300" y="-500" width="1200" height="2000" fill="url(#blueHour)" opacity="0" pointer-events="none"/>
<g id="boothLight" transform="translate(0 239.58333) scale(.260416667)" pointer-events="none" aria-hidden="true">
 <defs>
  <radialGradient id="opal028" cx=".51" cy=".52" r=".55">
   <stop stop-color="#fffae2"/><stop offset=".58" stop-color="#ffe5ac"/><stop offset="1" stop-color="#edbe7b" stop-opacity=".68"/>
  </radialGradient>
  <radialGradient id="bounce028">
   <stop stop-color="#ffd590" stop-opacity=".36"/><stop offset=".48" stop-color="#f8c984" stop-opacity=".17"/><stop offset="1" stop-color="#ffcd83" stop-opacity="0"/>
  </radialGradient>
 </defs>
 <g id="lampOutput">
  <path d="M295 324L650 450L518 517L502 773L275 767Z" fill="url(#bounce028)" opacity=".52"/>
  <ellipse cx="439" cy="400" rx="136" ry="55" transform="rotate(18 439 400)" fill="url(#bounce028)"/>
  <path d="M362 394L404 365L518 405L470 432Z" fill="url(#opal028)" opacity=".84"/>
  <path d="M388 390L404 380L487 409L470 418Z" fill="#fffcdd" opacity=".4"/>
  <path d="M345 519L452 550L449 553L340 522Z" fill="#ffe1a4" opacity=".36"/>
 </g>
</g>
<g id="meter028" transform="matrix(.69 .131 -.02 .811 10 -226)"></g>
</g>

<g id="signal028">${lamp}</g>
</g><g id="targets028"></g>`)
const tr=(id,s)=>el(id).setAttribute('transform',s)
window.fit028=()=>{
 const {width:w,height:h}=street.getBoundingClientRect()
 if(!w||!h)return
 if(street.dataset.wallReturn==='yes'&&w<=h){
  // A wider crop after visiting the wall. Both art and targets share the same transform.
  const width=710,scale=Math.min(1.075,width*h/w/800),height=width*h/w/scale
  const top=Math.min(415,Math.max(0,(height-800)*.67))
  street.classList.add('wide028')
  const sky=el('top028')
  if(!el('returnSky')){
   el('centerFade').insertAdjacentHTML('beforebegin','<g id="returnSky"><rect x="-8" width="740" y="-600" height="601" fill="#fbeeda"/></g><svg id="returnRoad" x="-12" width="744" y="731" viewBox="-12 731 744 69" preserveAspectRatio="none"><use href="#spread028"/></svg>')
   for(const path of sky.querySelectorAll(':scope > path[stroke],:scope > path:not(:first-of-type),:scope > rect')){
    const copy=path.cloneNode(false),d=copy.getAttribute('d')
    if(d?.includes('L550 '))copy.setAttribute('d',d+'l190 -41.45')
    if(!d)copy.setAttribute('width',740)
    el('returnSky').append(copy)
   }
   const road=el('returnRoad')
   road.insertAdjacentHTML('afterend','<g id="roadInk"><rect y="731" width="740" height="720" fill="url(#papergrit)"/></g>')
   const grain=el('roadInk')
   for(const path of el('panorama028').querySelectorAll('path')){
    if(!path.id)path.id='grain028-'+grain.childElementCount
    for(const dy of [169,338,507])grain.insertAdjacentHTML('beforeend','<use href="#'+path.id+'" y="'+dy+'"/>')
   }
   const style=document.createElement('style')
   style.textContent='#returnSky,#returnRoad,#roadInk{display:none}#street[data-wall-return=yes] :is(#returnSky,#returnRoad,#roadInk){display:block}'
   document.head.append(style)
  }
  el('returnRoad').setAttribute('height',Math.max(69,height-top-731+1))
  tr('art028','scale(1 '+scale+')');tr('targets028','scale(1 '+scale+')')
  street.setAttribute('viewBox','0 '+(-top*scale)+' '+width+' '+height*scale)
  return
 }
 const span=(800*w/h-533.333)/2
 street.classList.toggle('wide028',span>0)
 const reach=Math.max(667,span+2)
 el('evening').setAttribute('x',-reach)
 el('evening').setAttribute('width',reach*2+535)
 const scale=Math.min(1.095,Math.max(1,533.333*h/w/800)),height=Math.max(800,533.333*h/w/scale),extra=height-800,top=extra*.53;tr("art028","scale(1 "+scale+")");tr("targets028","scale(1 "+scale+")")
 street.setAttribute('viewBox','0 '+(-top*scale)+' 533.333 '+(height*scale))
 el('bottom028').setAttribute('height',70+extra-top)
}
fit028()
el('meter028').append(el('Walking_figure_LED_array'))
window.wet028=(d,r,v)=>{el('wet028').append(d,r);el('vapor028').append(v)}
window.pair028=(t,l,r,a,s)=>{
 const dx=4-t*.50
 tr('right028','translate('+dx+' '+(dx*.164-s*s*.9)+') rotate('+(-4.5*l-4*r)+' 413 191)')
 tr('left028','translate(-4 -.82) rotate('+(3.8*l+4*a)+' 342 178)')
}
window.motion028=(k,v,z)=>{
 if(k==='bill')tr('tag028','translate(423 279) skewX('+(-4*v)+') scale(1 '+(1-.085*v)+') translate(-423 -279)')
 if(k==='wire')el('birdWire').setAttribute('d','M185 130Q350 '+(193+2*v)+' 518 203')
 if(k==='shoe0'){
  const angle=v
  el('sneaks028').setAttribute('visibility',Math.abs(angle)+Math.abs(z||0)<.01?'hidden':'visible')
  tr('originalHighTops','rotate('+angle+' 490 146)')
  tr('lowShoe','rotate('+(z||0)+' 496 221)')
 }
 if(k==='reels')for(let i of [0,1])tr('hub'+i,'rotate('+v+')')
 if(k==='sun')el('shadow028').setAttribute('opacity',Math.min(1,Math.abs(v-12)/6))
}
function lamps(n){for(let i=0;i<3;i++)el('lens'+i).style.opacity=n===i?['var(--red-light)','var(--amber-light)','var(--green-light)'][i]:0}
const amber=['#f65729','#ffbe44','#5be2ad']
// The side-facing signal is foreshortened behind the left edge of the metal housing.
for(let i=0;i<3;i++){
 const color=amber[i],y=[52,105,158][i]
 el('signal028').insertAdjacentHTML('afterbegin',`<g class="visorSide" transform="translate(${[279,279.5,280][i]} ${y}) rotate(-1)">
 <defs><clipPath id="slit${i}"><path d="M-3.8 -7.8Q-1 -12 1 -10C3 -6 3 8 .3 11Q-3 12 -3.8 4Z"/></clipPath></defs>
 <path d="M4 -17L-2 -14L-6 -11L-6 13L-2 16L4 13Z" fill="var(--shell,#7c512b)" stroke="var(--seam,#261f16)" stroke-width=".9"/>
 <path d="M4 -15L2 -13L3 9L4 11M-5 13L-2 14L3 12" stroke="var(--rim,#b07d42)" stroke-width=".85" fill="none"/>
 <path d="M-5 -10Q-1 -16 2 -12Q5 -6 2 10Q-1 17 -5 10Z" fill="var(--socket,#242321)" stroke="#161713" stroke-width=".9"/>
 <g clip-path="url(#slit${i})"><path d="M-5 -12H4V13H-5Z" fill="var(--bulb${i},${color})" opacity=".12"/>
 <g id="edge028${i}" style="transition:opacity 90ms"><path d="M-5 -12H4V13H-5Z" fill="var(--bulb${i},${color})" opacity=".86"/>
 <path d="M-2 -7Q-3 2 -.6 8" fill="none" stroke="var(--glint,#fff2b1)" opacity=".45" stroke-width=".9"/></g>
 ${Array.from({length:12},(_,j)=>'<path d="M-5 '+(j*1.9-10)+'l9 -2" stroke="#140e08" stroke-width=".36" opacity=".43"/>').join('')}
 </g>
 <path d="M3 -12Q0 -15 -6 -13L-12 -10L-12.6 -4L-6 -5L-.8 -8Z" fill="var(--lip,#302b22)" stroke="#1c1b18" stroke-width=".65"/>
 <path d="M1 -12Q-5 -13 -11 -9L-12 -6L-10 -9L-3 -10Z" fill="var(--wear,#ae793d)"/>
 <path d="M-7 -12l4 -.8 -1.5 1.5M-3 13l3 -1 -1 2M2 -5l1 -3 .5 1" fill="var(--chip,#c79a62)" opacity=".48"/><path d="M-11 -7L-6 -9M-4 10L-3 12M2 -10L2 -7" stroke="var(--hairline,#816d54)" stroke-width=".55"/>
 </g>`)
}
window.signal028=(a,b)=>{for(let i=0;i<3;i++)el('edge028'+i).style.opacity=i===b?'var(--side-light)':0;lamps(a)}
// Use the same decoded resource in each painted layer. WebKit can leave SVG
// use instances empty when a source image's href is populated after cloning.
window.imageReady=(async()=>{
 const layers=[...street.querySelectorAll('image[data-paint]')]
 if(!layers.length)throw Error('No street layers')
 const mount=async (url,images=layers)=>{
  const decoded=new Image()
  decoded.src=url
  await decoded.decode()
  if(!decoded.naturalWidth)throw Error('Blank artwork')
  await Promise.all(images.map(layer=>new Promise((resolve,reject)=>{
   layer.onload=resolve
   layer.onerror=()=>reject(Error('Failed to draw street'))
   layer.setAttribute('href',url)
  })))
 }
 await Promise.all([
  mount('corner.webp').catch(()=>mount('wash.png')),
  mount('street-floor.webp',[el('spread028')])
 ])
})()
window.imageReady.catch(()=>{})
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
glyphs[0]=glyphs.O;
// Sign faces share the hand-drawn alphabet of the original player.
{
 const signs = [
  ['UPTOWN','matrix(1 .276 -.066 1 86 74)',204,46,145,30,'#ebd5b8',['#333534','#393934','#333430','#343631']],
  ['MIDTOWN','matrix(1 -.047 .025 1 172 206)',186,47,151,33,'#2c2c26',['#eac18a','#f1cf9d','#f0c78f','#e8b16b']],
  ['DOWNTOWN','matrix(1 -.105 .04 1 142 328)',213,44,177,31,'#2a2925',['#edd4b0','#e7c9a5','#edd2b0','#efd5b2']]
 ]
 let seed=281
 const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 const enamel=signs.map(([name,m,w,h,width,height,ink,colors],i)=>{
  const id='enamel'+i
  const stops=colors.map((c,j)=>'<stop offset="'+j/3+'" stop-color="'+c+'"/>').join('')
  const wear=['#382b20','#915221','#fff5da','#5a3c29','#f8e6c9'].map((color,j)=>{
   let d=''
   for(let k=0;k<100;k++){
    const x=(rand()*w).toFixed(1),y=(rand()*h).toFixed(1),r=(.16+rand()**5*1.59).toFixed(1)
    d+='M'+x+' '+y+'l'+r+' -.3 .3 '+r+'h-'+r+'Z'
   }
   return '<path fill="'+color+'" opacity="'+[.30,.39,.32,.22,.24][j]+'" d="'+d+'"/>'
  }).join('')
  let x=0
  const letters=Array.from(name,c=>{
   const p='<path transform="translate('+x+' '+(rand()*.35-.18)+')" d="'+glyphs[c]+'"/>'
   x+=({M:13.6,W:15.6,I:5.6}[c]||11.6)
   return p
  }).join('')
  const face=[
   'M0 2L13 1 25 2 36 0 104 0 111 4 119 2 129 1 193 1 202 3 203 36 199 44 123 45 114 43 110 46 28 46 2 44Z',
   'M1 1L35 0 60 1 68 3 74 1 117 2 163 0 185 1 184 40 178 44 132 46 44 45 30 44 3 47 0 36Z',
   'M1 1L58 0 70 2 136 0 180 1 211 1 213 16 211 41 175 43 135 42 71 44 62 42 4 43 0 37Z'
  ][i]
  return '<g transform="'+m+'"><defs><linearGradient id="'+id+'">'+stops+'</linearGradient></defs>'+
   '<path fill="url(#'+id+')" d="'+face+'"/>'+
   '<g transform="translate('+((w-width)/2)+' '+((h-height)/2)+') scale('+width/(x-5.6)+' '+height/16+')" fill="none" stroke="'+ink+'" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="square">'+letters+'</g>'+
   wear+'<path d="M12 6l8 -1m-8 31 12 -2m118 -30 17 1m-5 34 7 -1m-111 -22 6 -3" fill="none" stroke="#655137" stroke-width=".65" opacity=".4"/></g>'
 }).join('')
 el('wash028').insertAdjacentHTML('afterend','<g id="districts" aria-hidden="true" transform="scale(.52083333) translate(260 440)">'+enamel+'</g>')
}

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
hot('sky028',-200,-400,940,1700,null,'Street ambience').setAttribute('class','aim')
for(let i=0;i<3;i++)hot('go'+i,270,23+i*52,102,52,i,'Play mix')
hot('stop028',122,114,110,101,'toggle','Play or pause')
hot('after028',159,246,148,52,2,'Uptown',14)
const profile=document.createElementNS(ns,'a')
profile.id='mast028'
profile.setAttribute('href','#studio')
profile.setAttribute('aria-label','Enter The Other Side — Rhythm Research studio')
profile.setAttribute('aria-haspopup','dialog')
profile.setAttribute('class','aim')
const mastFace=document.createElementNS(ns,'path')
mastFace.setAttribute('d','M195 226L289 199L295 202L296 246L199 268L195 264Z')
profile.append(mastFace)
target.append(profile)
hot('gold028',208,327,147,52,1,'Midtown',-3)
hot('open028',183,388,151,54,0,'Downtown',-6)
hot('lovebirds',48,48,92,65,3,'Lovebirds')
hot('shoes',454,161,79,113,null,'Platform Shoes')
hot('flyer',222,459,83,94,null,'028 flyer — Play Night Bus')
hot('phone',20,282,158,246,null,'Lift receiver')
const mailbox=document.createElementNS(ns,'path')
mailbox.id='mailbox-art'
mailbox.setAttribute('d','M115 497Q118 446 172 462L202 467Q220 477 214 508L213 600H202V641H192V600H128V639H115Z')
mailbox.setAttribute('fill','transparent')
mailbox.setAttribute('aria-hidden','true')
const mailLink=document.createElementNS(ns,'a')
mailLink.id='mail028'
mailLink.setAttribute('href','mailto:rhythmresearch028@gmail.com')
mailLink.setAttribute('aria-label','Email Rhythm Research')
mailLink.setAttribute('class','aim')
mailLink.append(mailbox)
target.append(mailLink)
const newsbox=mailbox.cloneNode(false)
newsbox.id='newsbox-art'
newsbox.setAttribute('d','M320 455L420 426L491 459L498 634L432 657L322 643Z')
const pressLink=document.createElementNS(ns,'a')
pressLink.setAttribute('class','aim')
pressLink.setAttribute('href','https://www.instagram.com/rhythm_research/')
pressLink.setAttribute('target','_blank')
pressLink.setAttribute('rel','noopener noreferrer')
pressLink.id='news028'
pressLink.setAttribute('aria-label','Rhythm Research Times — visit Instagram (opens in a new tab)')
pressLink.append(newsbox)
target.append(pressLink)
const catTarget=document.createElementNS(ns,'path')
for(const [key,value] of Object.entries({id:'pet028',class:'aim',tabindex:0,role:'button','aria-label':'Pet the cat and hear it purr',d:'M333 451Q331 433 354 428L354 405L390 401L418 408Q453 409 466 429Q481 438 469 472L459 475L451 468L449 451L420 444L369 454Z'}))catTarget.setAttribute(key,value)
target.append(catTarget)
hot('side',269,650,111,70,null,'Play Side B')
hot('leak',18,514,98,179,4,'Play The Leak')
hot('plateTap',355,270,165,81,'toggle','Play or pause',4)
hot('prev028',360,352,68,55,'ask','Previous beat',6)
hot('next028',428,359,69,55,'ig','Next beat',6)
})()