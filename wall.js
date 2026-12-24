// The wall is a local stage. All coordinates are in the original burner proof.
// The data used in this project was obtained from mocap.cs.cmu.edu.
// The database was created with funding from NSF EIA-0196217.
;(function mountWall(){
const W=2172,H=724,ground=699
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const stage=document.createElement('div'),btn=document.createElement('button')
stage.style.cssText='position:fixed;z-index:1;pointer-events:none;display:none;mix-blend-mode:multiply'
document.body.append(stage)
function sheet(show=true,x=0,y=0,w=W,h=H){
 const c=document.createElement('canvas')
 c.width=w/2;c.height=h/2
 c.style.cssText='position:absolute;pointer-events:none;left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%'

 if(show)stage.append(c)
 const g=c.getContext('2d');g.setTransform(.5,0,0,.5,-x/2,-y/2);g.lineJoin=g.lineCap='round';return g
}
let actor,plaster,supplies,groundBag,ink,paint,base,dark,rust,mask,cover
function prepareWall(){
 plaster=sheet(true,0,496,W,228)
 supplies=sheet(true,96,544,400,176)
 groundBag=sheet(true,96,544,216,176)
 groundBag.canvas.style.zIndex="1"
 ink=sheet()
 if(!actor)actor=sheet(true,0,0,1024,824)
 stage.append(actor.canvas)
 cover=sheet(false,108,556,384,156)
}
const pigments={guide:'#66442e',tag:'#31291f',shine:'#ffffee'}
function release(g){g.canvas.width=g.canvas.height=0}
const guideOpacity=.32,paintOpacity=.45
// Match the writer's charcoal and paper wash before the group fade.
function matchDraft(){
 const rgb=[36,38,42].map((c,i)=>Math.round(lerp(c,[255,253,248][i],paperFade)))
 const tone='rgb('+rgb.join(',')+')'
 if(pigments.guide===tone)return
 pigments.guide=tone
 // Re-tint existing strokes only when lighting changes.
 ink.save()
 ink.globalCompositeOperation='source-in'
 ink.fillStyle=tone
 ink.fillRect(0,0,W,H)
 ink.restore()
}
let wash=1
let guideFixed=false
btn.style.cssText='position:absolute;inset:13% 1% 10%;min-height:44px;pointer-events:auto;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;outline-color:#815b41'
btn.hidden=true;btn.ariaLabel='Play the finished RESEARCH028 piece'
btn.onclick=()=>{if(current===11)tap('toggle');else catchTrack(11)}
stage.append(btn)
function label(){btn.setAttribute('aria-pressed',String(current===11&&!audio.paused));btn.ariaLabel=current===11&&!audio.paused?'Pause Window Writing':'Play Window Writing'}
for(const e of ['play','pause','emptied'])audio.addEventListener(e,label)
const img=new Image(),clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),lerp=(a,b,t)=>a+(b-a)*t
let seed=28
function rand(){return (seed=seed*16807%2147483647)/2147483647}
function path(g,d,c,w){
 const p=new Path2D(d)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}
}
function dot(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
// Letter contours traced in paint order. Open counters are separate passes.
const letters=[
'M40 218L196 170Q358 221 341 287Q329 340 232 362Q421 496 496 486L459 538Q367 574 288 503L181 406L177 474L31 559L124 299L58 308Z M192 293L241 302Q247 329 208 350Z',
'M323 231L470 182L442 282L386 296L373 332L465 313L436 382L369 397L354 438L513 381L478 490L302 437L341 294Z',
'M677 185L629 307L556 315Q599 251 538 276Q510 294 588 329Q781 411 522 561L472 499L521 397L555 405Q507 497 586 420Q603 400 478 338Q387 293 526 185Q570 151 622 194L646 171Z',
'M645 243L826 187L811 289L735 305L724 339L803 326L775 385L701 401L690 441L846 377L782 505L620 546L684 304L637 316Z',
'M742 582L853 168L960 113L983 343L1011 331L1033 408L1001 418L1048 469L929 533L925 435L867 449L865 506Z M879 368L897 289L915 359Z',
'M954 226L1076 168Q1219 210 1209 279Q1192 335 1101 360Q1292 515 1380 502L1303 565Q1239 599 1084 410L1097 510L1011 567L1016 304L978 310Z M1074 301Q1164 282 1077 350Z',
'M1355 184L1321 309L1273 323Q1311 215 1240 351Q1215 434 1352 374L1374 452L1329 486Q1158 452 1170 356Q1219 171 1318 198L1334 165Z',
'M1354 236L1466 173L1436 330L1483 316L1478 240L1595 162L1548 397L1594 491L1467 540L1482 384L1433 399L1452 490L1356 533L1379 386L1348 370L1375 339Z',
'M1548 393Q1534 177 1642 183Q1753 189 1723 371Q1690 537 1609 511Q1565 499 1548 393Z M1620 414Q1589 399 1639 285Q1673 244 1655 376Q1641 436 1620 414Z',
'M1706 226Q1797 130 1878 194Q1943 258 1755 418L1858 389L1923 445L1879 508Q1834 463 1674 539L1704 431Q1854 235 1770 280L1730 319Z',
'M1890 225Q1995 117 2084 203Q2148 277 2017 328Q2165 379 2083 483L1883 569L1841 517L1913 445L1855 383L1933 339Q1880 332 1890 225Z M1950 284Q1956 247 1997 257Q2011 277 1968 306Z M1931 419Q1931 391 1967 353Q2048 401 1952 429Z'
]
const shapes=letters.map(d=>new Path2D(d))
const hi=['M76 218L197 180L280 213','M359 233L456 197','M482 242Q559 137 622 210','M674 246L818 196','M866 174L951 129L953 149','M988 212L1072 178L1164 211','M1218 261Q1269 180 1310 208','M1383 229L1453 186','M1585 226Q1656 145 1700 226','M1728 216Q1832 137 1881 214','M1906 228Q2003 130 2076 214']
// Hand-traced centre lines in the supplied photograph. Each quadratic knot
// carries the marker diameter so the can and ink follow the same pressure curve.
const autograph=[
 [63,370,14, 67,361,17, 73,403,25, 88,502,22, 118,638,7],
 [5,462,8, 43,410,17, 129,365,17, 229,315,13, 137,466,23],
 [78,493,28, 88,477,52, 189,464,45, 247,461,36, 291,459,23],
 [207,260,15, 199,279,31, 198,391,26, 196,547,16, 195,608,8],
 [289,236,13, 263,296,52, 268,421,39, 276,550,34, 308,693,26, 323,770,17, 345,790,7],
 [319,526,8, 287,491,21, 299,451,24, 305,428,26, 356,434,25, 405,438,27, 402,491,29, 396,548,31, 335,503,32, 306,483,28, 300,457,17],
 [409,412,17, 430,493,39, 411,553,18],
 [383,391,20, 404,423,34, 455,503,31, 516,595,29, 531,637,22],
 [502,239,10, 533,351,34, 537,478,34, 540,548,38, 533,660,43],
 [639,470,23, 666,431,34, 621,454,36, 558,490,34, 547,536,33, 559,547,40, 676,512,31, 808,481,18, 738,574,27, 680,654,38, 614,636,34, 581,626,25, 567,592,12],
 [326,308,9, 340,286,19, 397,290,22, 461,294,31, 563,384,41, 662,466,45, 748,457,38, 855,446,30, 894,383,15]
]
function signWall(){
 for(const line of autograph){
  const pts=[]
  let p=line.slice(0,3)
  const add=([x,y,d])=>pts.push([1943+x*.238,556+(y-230)*.238,d*.238])
  add(p)
  for(let i=3;i<line.length;i+=6){
   const c=line.slice(i,i+3),q=line.slice(i+3,i+6)
   const n=Math.ceil((Math.hypot(c[0]-p[0],c[1]-p[1])+Math.hypot(q[0]-c[0],q[1]-c[1]))/6)
   for(let k=1;k<=n;k++){
    const t=k/n,u=1-t
    add(p.map((v,j)=>u*u*v+2*t*u*c[j]+t*t*q[j]))
   }
   p=q
  }
  stroke(pts,'tag',0,171,10)
 }
}
function writeMark(j,a,b){
 const steps=Math.max(1,Math.ceil((b-a)*j.length))
 ink.save()
 ink.fillStyle=pigments.tag
 ink.beginPath()
 for(let i=0;i<=steps;i++){
  const [x,y,d]=point(j,lerp(a,b,i/steps))
  ink.moveTo(x+d/2,y)
  ink.arc(x,y,d/2,0,Math.PI*2)
 }
 ink.fill()
 ink.restore()
}
// Flatten each M/L/Q/Z stroke once. Calling getPointAtLength for every
// nozzle position repeatedly walks the entire curve during the first turn.
function sample(d){
 const tokens=d.match(/[MLQZ]|-?\d+(?:\.\d+)?/g)
 let x=+tokens[1],y=+tokens[2],total=0
 const points=[[x,y,0]]
 function line(u,v){
  const dist=Math.hypot(u-x,v-y)
  if(dist>0)points.push([u,v,total+=dist])
  x=u;y=v
 }
 function quad(cx,cy,u,v){
  const dx=x-2*cx+u,dy=y-2*cy+v
  if(dx*dx+dy*dy<.01){line(u,v);return}
  const a=(x+cx)/2,b=(y+cy)/2,c=(cx+u)/2,e=(cy+v)/2
  quad(a,b,(a+c)/2,(b+e)/2)
  quad(c,e,u,v)
 }
 for(let i=3;i<tokens.length;){
  const cmd=tokens[i++]
  if(cmd==='Q')quad(+tokens[i++],+tokens[i++],+tokens[i++],+tokens[i++])
  else if(cmd==='L')line(+tokens[i++],+tokens[i++])
  else if(cmd==='Z')line(points[0][0],points[0][1])
  else throw Error('Unknown wall path command '+cmd)
 }
 if(!total)return [[x,y]]
 // Retain the original browser's sample count at the seven-unit boundary.
 const p=document.createElementNS('http://www.w3.org/2000/svg','path')
 p.setAttribute('d',d)
 const count=Math.ceil(p.getTotalLength()/7),out=[]
 for(let i=0,k=1;i<=count;i++){
  const at=total*i/count
  while(k<points.length-1&&points[k][2]<at)k++
  const a=points[k-1],b=points[k],t=(at-a[2])/(b[2]-a[2])
  out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])
 }
 return out
}
const routes=letters.map(d=>d.split(/ (?=M)/).map(sample))
const jobs=[]
let end=0,pos=0,hand=[0,420],can=0,phase='arrive'
// Each cue owns a snapshot of the kit so a skipped frame cannot duplicate a can.
const slots=[306,337,369,399,432,463],colors=[0,1,1,4,2,3],bagX=205
let floorSet=0,held=-1,carrying=true,downAt=0,riseAt=0,openAt=0
function cue(dt,x,h,opts={}){
 jobs.push({start:end,dt,pos,x,hand,h,can,phase,floorSet,held,carrying,...opts})
 end+=dt;pos=x;hand=h
}
function walk(x,next){
 x=Math.max(121,x);const dist=Math.abs(x-pos)
 if(dist<45)return
 const local=dist<286
 if(local){
  // Carry the can between nearby passes instead of returning to a neutral pose.
  const count=Math.ceil(dist/147),origin=pos,initial=hand.slice()
  const targetHand=next||[x+69,Math.min(420,hand[1]+8)]
  for(let i=1;i<=count;i++){
   const target=lerp(origin,x,i/count)
   const at=initial.map((v,k)=>lerp(v,targetHand[k],i/count))
   const span=Math.hypot(at[0]-hand[0],at[1]-hand[1])
   cue(Math.max(.60+dist/count*.0013+.075*Math.sin(end*2),span/510),target,at,{steps:2,local,arc:Math.min(32,span*.16)})
  }
 }else{
  const steps=Math.max(2,2*Math.round((dist/172+.46)/2))
  cue(.49,pos,[pos+58,399])
  // Give each footfall its own interval, with a soft gather at the wall.
  const beats=[0],pace=.656+.016*Math.sin(end)
  for(let k=0;k<steps;k++){
   const gather=(k===0?.053:0)+(k===steps-1?.095:k===steps-2?.035:0)
   beats.push(beats[k]+pace+gather+.022*Math.sin(end*.73+k*1.29)+.012*(k%2?1:-1))
  }
  cue(beats[steps],x,[x+58,399],{steps,local,beats})
 }
}
function inspect(duration,bias){
 cue(.74,pos,[pos+72,391])
 cue(duration,pos,[pos+72,391],{inspect:true,bias})
 cue(.44,pos,[pos+68,363])
}
function wait(t){cue(t,pos,[pos+68,363])}
function pick(i){held=i;can=colors[i];floorSet&=~(1<<i)}
function put(){floorSet|=1<<held;held=-1}
function unpack(){
 phase='unpack'
 cue(.36,pos,[pos+61,409])
 downAt=end
 cue(1.06,pos,[bagX,531],{swap:true})
 carrying=false;openAt=end
 cue(.52,pos,[bagX-41,573],{arc:12})
 cue(.63,pos,[bagX+51,579],{arc:9})
 // Work from the far end back to the sketch can, keeping the hand above the lip.
 for(const i of [5,4,3,2,1,0]){
  const a=bagX+18+14*Math.sin(i*2),b=slots[i]
  cue(.38+.032*i,pos,[a,585],{arc:67})
  cue(.24+(i===2?.25:0),pos,[a-6,616])
  pick(i)
  cue(.35,pos,[a+19,512+i*3],{arc:10})
  cue(.40+.033*i,pos,[b-25,557],{arc:38})
  cue(.34,pos,[b,ground-59])
  put()
  cue(.13+(i%2)*.08,pos,[b,ground-59])
 }
 cue(.47,pos,[pos+79,563],{arc:17})
 cue(.42,pos,[slots[0],ground-59])
 pick(0);riseAt=end
 cue(1.12,pos,[pos+73,299],{swap:true})
 cue(1.35,pos,[pos+73,299],{shake:5})
}
function change(slot,empty=false){
 if(empty){
  cue(.41,pos,[pos+100,292])
  cue(1.18,pos,[pos+87,291],{shake:4,empty})
  cue(.52,pos,[pos+135,243])
  cue(.57,pos,[pos+121,264])
 }
 const x=slots[held],to=slots[slot]
 walk((x+to)/2-112)
 cue(.92,pos,[x,ground-59],{swap:true})
 put()
 cue(.21,pos,[x,ground-59])
 cue(.43+Math.abs(to-x)/320,pos,[to,ground-59],{arc:88})
 pick(slot)
 cue(.86,pos,[pos+72,294],{swap:true})
 cue(1.35,pos,[pos+88,281],{shake:5})
 wait(.36)
}
function stroke(points,type,width,speed,index){
 let i=0
 while(i<points.length-1){
  let j=i+1,lo=points[i][0],high=lo
  while(j<points.length){
   lo=Math.min(lo,points[j][0]);high=Math.max(high,points[j][0])
   if(high-lo>182&&type!=='tag')break
   j++
  }
  j=Math.max(i+1,j-1)
  const pts=points.slice(i,j+1),xs=pts.map(p=>p[0]),x=(Math.min(...xs)+Math.max(...xs))/2-82
  if(Math.abs(x-pos)>94)walk(x,pts[0])
  const gap=Math.hypot(hand[0]-pts[0][0],hand[1]-pts[0][1])
  if(gap>1)cue(.16+gap/640,pos,pts[0])
  const lengths=[0]
  for(let k=1;k<pts.length;k++)lengths.push(lengths[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]))
  const length=lengths[j-i]
  cue(.08+length/speed,pos,pts.at(-1),{pts,type,width,index,length,lengths})
  i=j
 }
}
// Individual runs of the can. Start inside a bar and work out to the sketch.
// Each row is a separate trigger press, in wall coordinates.
const fills=[
[ // R: stem, cap, bowl, sweeping kick
'72 506 132 320 179 250 165 343 116 487 157 458 179 367',
'69 278 72 234 191 191 269 225 316 254 287 265 181 222 83 263',
'178 271 272 249 334 284 284 330 227 341 274 300',
'171 380 243 367 297 424 229 410 202 377',
'241 407 319 496 403 530 464 507 414 507 327 460 276 394',
'129 473 61 526 115 435'],
[ // E: right to left on the cap then work down
'459 210 347 246 356 268 438 256 356 289 332 408 372 353',
'444 344 348 376 347 421 417 444 482 405 448 459 326 433'],
[ // S: follow the two bends from the middle
'586 364 463 323 483 255 551 188 614 212 647 189 604 285 603 225 536 215 491 287 536 321 622 371',
'580 275 622 223 603 290',
'519 423 509 493 557 518 631 448 649 393 606 359 541 342',
'567 374 633 418 546 487 535 538 496 491 550 450'],
[
'663 502 699 365 707 266 682 306 650 485 723 460 815 411',
'789 447 677 498 759 486 784 438',
'757 365 691 382 718 354 778 351',
'797 264 667 292 676 257 800 214 784 246 734 252'],
[ // A: two sloping legs, then cut across
'931 151 881 177 844 306 819 453 779 538 846 489 858 358 906 218',
'862 241 908 205 927 162 950 289 962 438 947 499 1014 461 975 365 930 230',
'1004 363 833 395 861 418 1005 392 934 402'],
[
'976 254 1070 191 1189 241 1163 296 1101 332',
'1116 310 1160 256 1047 222 981 277 1093 260 1174 284',
'1057 252 1033 375 1032 532 1073 488 1056 345',
'1065 396 1110 378 1236 517 1303 534 1334 515 1250 495 1142 412',
'1211 487 1274 538 1198 497 1062 358'],
[ // C from lower lip to crown
'1343 406 1250 458 1187 399 1204 310 1258 211 1319 237',
'1330 202 1300 289 1281 230 1222 301 1211 383 1251 425 1353 430 1325 460 1251 426'],
[
'1400 504 1411 413 1390 250 1436 210 1407 308 1398 458 1434 477',
'1369 359 1528 347 1496 380 1389 378',
'1561 475 1521 371 1555 199 1509 253 1508 394 1492 503 1553 454'],
[ // 0: short curved passes on each side of the opening
'1601 458 1570 373 1599 218 1662 194 1704 267',
'1704 302 1657 229 1611 250 1581 350 1607 459 1660 482 1690 402',
'1599 412 1640 468 1691 404 1684 246 1656 267',
'1700 302 1689 409 1650 486 1613 468'],
[ // 2
'1720 280 1764 205 1844 181 1894 242 1823 345',
'1802 330 1860 250 1815 225 1730 258 1779 240 1846 262 1715 448',
'1738 461 1788 375 1838 351 1738 465 1707 503 1841 461 1886 465',
'1881 465 1854 412 1734 452 1821 440 1888 452'],
[ // 8: two loops in opposite directions and the tail
'1955 329 1902 280 1930 212 2046 181 2084 254 2045 313',
'1991 318 2059 278 2023 220 1945 237 1919 281 1976 335',
'1993 353 2067 329 2107 393 2061 472 1900 540',
'1880 513 1977 459 2076 423 2017 361 2043 421 1940 479 1886 519',
'1897 414 1935 351 1888 391 1941 462 2012 450']
]
function curve(line){
 const a=line.split(' ').map(Number)
 let d='M'+a[0]+' '+a[1]
 for(let i=2;i<a.length-2;i+=2)d+=' Q'+a[i]+' '+a[i+1]+' '+(a[i]+a[i+2])/2+' '+(a[i+1]+a[i+3])/2
 return sample(d+' L'+a.at(-2)+' '+a.at(-1))
}
function checkLine(duration){
 // Keep the same stance; release the nozzle and pull the wrist off the wall.
 const x=lerp(hand[0],pos+91,.41),y=lerp(hand[1],357,.33)
 cue(.34,pos,[x,y],{arc:11})
 cue(duration,pos,[x-8,y+9],{arc:4})
}
// Small corrections at the ends of bars, after the broad colour has settled.
const returns=[
 '475 497 397 519 347 490',
 '429 270 458 205 346 246',
 '543 531 512 487 531 427',
 '641 515 722 491 778 480 820 407',
 '771 553 849 495 854 451',
 '1023 543 1071 510 1056 430',
 '1336 186 1305 291 1280 287',
 '1570 188 1513 246 1497 300',
 '1604 476 1654 490 1692 435',
 '1867 489 1828 444 1756 482',
 '1871 513 2012 453 2071 402'
]
function fillLetter(i){
 const passes=fills[i]
 passes.forEach((line,k)=>{
  const pts=curve(line)
  stroke(pts,'silver',62+rand()*14,123+rand()*56,i)
  if(k===1&&[0,4,8,10].includes(i))checkLine(.46+rand()*.58)
  else if(k<passes.length-1)cue(.11+rand()*.18,pos,[hand[0]-2,hand[1]+4])
 })
 if([0,3,5,7,10].includes(i))checkLine(.54+rand()*.72)
 stroke(curve(returns[i]),'silver',51+rand()*9,136+rand()*24,i)
}
// Cut the inner gaps separately. Stop at sharp changes of direction, then
// come back to weight just the lower and right edges of the drop shadow.
function outline(i){
 const [body,...holes]=routes[i]
 function cut(p,w,pace){
  let a=0
  for(let n=2;n<p.length;n++){
   const last=n===p.length-1
   if(!last){
    const [x,y]=p[n],dx=x-p[n-2][0],dy=y-p[n-2][1],ex=p[n+1][0]-x,ey=p[n+1][1]-y
    if(n-a<11||(dx*ex+dy*ey)>.74*Math.hypot(dx,dy)*Math.hypot(ex,ey))continue
   }
   stroke(p.slice(a,n+1),'edge',w,pace*(.84+rand()*.29),i)
   if(!last)cue(.13+.18*rand(),pos,[hand[0]+3,hand[1]+3])
   a=n
  }
 }
 if(i%2)holes.forEach(p=>cut(p,48,105))
 const start=body.reduce((best,v,k)=>v[1]<body[best][1]?k:best,0)
 const loop=body.slice(start).concat(body.slice(1,start+1))
 cut(i%3===0?loop.reverse():loop,60,151)
 if(!(i%2))holes.forEach(p=>cut([...p].reverse(),49,108))
 checkLine(.38+rand()*.68)
 let parts=[],part=[]
 for(let n=0;n<body.length;n++){
  const [x,y]=body[n],q=body[Math.min(n+2,body.length-1)],r=body[Math.max(0,n-2)]
  if(y>385||q[1]-r[1]>(q[0]-r[0])*.85)part.push([x+6,y+21])
  else{if(part.length>=6)parts.push(part);part=[]}
 }
 if(part.length>=6)parts.push(part)
 for(const p of parts.reverse())stroke(p.reverse(),'edge',86,196+rand()*24,i)
}

// Separate charcoal pass. Cut into the counters and wrap under the feet.
const depth=[
 ['48 298 93 325 130 306','197 298 232 318 195 355 292 337 334 298','28 573 111 532 192 494 184 415 249 498 303 544 377 574 457 554'],
 ['472 284 404 307 390 339 445 330','357 446 390 402 447 397','491 482 447 506 357 468'],
 ['648 305 586 325 544 294','489 347 557 381 567 428 524 460','627 466 580 544 523 586 480 535'],
 ['633 331 675 324 636 451','813 298 751 320 746 343','787 389 716 416 694 455','626 571 712 532 805 508 847 415'],
 ['981 142 999 324','900 296 872 391 920 385 895 321','748 598 864 535 889 466 928 453','1045 474 951 548 928 493'],
 ['967 312 1021 325','1083 302 1114 320 1094 359 1193 330','1023 582 1114 525 1105 431 1188 519 1285 587 1362 538'],
 ['1338 323 1268 343 1264 299 1240 365 1286 395','1355 479 1302 502 1201 439 1182 395'],
 ['1455 200 1442 340','1575 312 1561 405 1598 478','1575 515 1472 560 1499 408 1455 423','1464 497 1364 557'],
 ['1653 403 1618 427 1612 360 1643 285 1659 321','1555 411 1597 520 1652 532 1720 422'],
 ['1717 316 1779 293 1738 391','1905 241 1855 350 1796 411','1673 557 1811 512 1885 525'],
 ['2092 204 2120 278 2047 340','1971 264 1956 305 1997 275','1938 423 1987 401 1962 375 1934 409','2106 411 2072 499 1900 584 1850 535']
]
function shade(i){
 for(const line of depth[i]){
  stroke(curve(line),'shade',77+rand()*10,140+rand()*34,i)
  cue(.15+rand()*.23,pos,[hand[0]-3,hand[1]+4])
 }
}
// Reuse the warm sketch can for the saturated red surround.
function surround(){
 phase='red';change(0)
 const runs=[
 '62 428 47 390 69 351 101 338 54 376 28 343',
 '219 452 238 511 247 484 244 546',
 '301 386 287 380',
 '295 213 362 178 433 163 471 198 418 183 334 210 304 153',
 '582 394 568 405',
 '612 554 660 581 742 555 705 575 682 602',
 '698 227 680 212',
 '985 206 1010 185',
 '1150 193 1210 189 1284 148 1344 171 1290 164 1200 219',
 '1284 369 1293 354',
 '1135 473 1162 509 1168 553',
 '1335 582 1406 609 1463 575 1525 567 1589 540 1510 564 1420 592 1444 622',
 '1649 578 1644 542','1645 394 1652 333',
 '1632 169 1587 188','1710 226 1727 210',
 '1826 546 1813 524','1892 333 1877 349',
 '1917 208 1881 194','2080 321 2103 350 2120 326'
 ]
 for(const run of runs){
  stroke(curve(run),'red',100,173+rand()*40,0)
  cue(.19+rand()*.22,pos,[hand[0]-7,hand[1]+9])
 }
}
let packAt=Infinity,closeAt=Infinity,liftAt=Infinity
function pack(){
 phase='pack'
 walk(171)
 packAt=end
 cue(1.32,pos,[bagX+9,551],{swap:true})
 // Stow the can he signed with first, then gather the five still standing.
 for(const i of [4,0,1,2,3,5]){
  if(held<0){
   const x=slots[i]
   cue(.48+i*.036,pos,[x-13,554],{arc:46})
   cue(.36,pos,[x,ground-59])
   cue(.13,pos,[x,ground-59])
   pick(i)
   cue(.34,pos,[x-12,535],{arc:8})
   cue(.43+i*.037,pos,[bagX+13,541],{arc:42})
  }
  cue(.41,pos,[bagX+15*Math.cos(i*2),610])
  held=-1
  cue(.21+(i===2?.31:0),pos,[bagX+6,605])
 }
 cue(.53,pos,[bagX+51,571])
 cue(.68,pos,[bagX-46,573],{arc:6})
 closeAt=end
 cue(.76,pos,[bagX,ground-168])
 carrying=true;liftAt=end
 cue(1.35,pos,[pos+62,399],{swap:true})
 cue(.39,pos,[pos+58,399])
}
function frameEdge(){
 // Allow the exit to clear the wider view even if the walk began in portrait.
 if(glimpse)return W*Math.max(1,(.5*frameHeight/frameWidth-.29)/.435)+360
 const rect=stage.getBoundingClientRect()
 return Math.max(W, W*(frameWidth-rect.left)/rect.width)+205
}
let fromBox,boxScale,boxAspect=1,paintEdge=Infinity
function boxCoords(portraitMatrix){
 boxAspect=portraitMatrix?portraitMatrix.d/portraitMatrix.a:1
 const rect=stage.getBoundingClientRect()
 paintEdge=portraitMatrix?(frameWidth-rect.left)*W/rect.width:Infinity
 boxScale=(portraitMatrix?portraitMatrix.a:frameHeight/800)*W/rect.width
 const center=portraitMatrix?portraitMatrix.e+266.6665*portraitMatrix.a:frameWidth*.5
 fromBox=(center-rect.left)*W/rect.width
}
function build(){
 // Reuse the portrait footsteps, including their exact timing and swing.
 if(!jobs.length){
  pos=fromBox+184*boxScale;hand=[pos+58,399]
  walk(171)
 }
 unpack()
 phase='sketch'
 routes.forEach((parts,i)=>{parts.forEach(p=>stroke(p,'guide',10,400,i));if(i===3||i===7)wait(1.6)})
 wait(2);phase='fill';walk(1100);inspect(5.4,-1);change(1)
 // Local groups let him finish nearby bars without a whole-wall zigzag.
 for(const i of [0,1,2,4,3,5,6,7,10,9,8]){
  if(i===5)change(2,true)
  fillLetter(i)
  if(i===7)inspect(5.8,1)
  if(i===2||i===10)checkLine(1.14)
 }
 phase='shadows';change(3)
 for(const i of [10,9,8,7,6,5,4,3,2,1,0]){
  shade(i)
  if(i===6)inspect(4.8,-1)
 }
 phase='outline';change(4)
 for(const i of [0,2,1,3,4,5,7,6,8,9,10]){
  outline(i)
  if(i===5)inspect(4.95,-1)
 }
 surround()
 phase='cuts';change(5)
 for(let i=0;i<=10;i++)stroke(sample(hi[i]),'shine',18,235,i)
 phase='signature';change(4);walk(1750)
 signWall()
 phase='admire';wait(1.1);walk(1465);inspect(6.6,-1)
 pack()
 phase='leave';walk(frameEdge())
}
function texture(){
 for(let i=0;i<1900;i++){
  const x=rand()*W,y=ground-195*rand()**3
  dot(plaster,x,y,rand()*3,rand()*2,'rgba(114,82,50,.12)')
 }
 for(let n=0;n<19;n++){
  const x=rand()*W,y=ground-16*rand()
  path(plaster,'M'+x+' '+y+'l43 -2 1 -17 28 1 0 16 39 1','rgba(129,90,65,.15)',2)
 }
 supplies.canvas.style.zIndex='1'
}
let painted=false,paintIndex=0
// Give input and rotation a chance to paint between pigment batches.
const yieldPaint=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0))
async function loadPigment(){
 if(painted||loading)return
 loading=true
 img.src='silver.png'
 try{await img.decode();await yieldPaint()}catch{loading=false;return}
 paint=sheet(false);base=sheet(false);dark=sheet(false)
 mask=sheet(false,0,0,256,256)
 // Use the approved raster as the pigment surface, untransformed under the stroke masks.
 paint.save()
 paint.beginPath()
 paint.moveTo(0,0);paint.lineTo(W,0);paint.lineTo(W,524);paint.lineTo(1980,548);paint.lineTo(1979,579);paint.lineTo(1845,627);paint.lineTo(0,665);paint.closePath()
 paint.clip()
 paint.drawImage(img,0,0,W,H)
 paint.restore()
 // Matte out the warm paper in the overspray. Preserve the neutral silver inside.
 await yieldPaint()
 const pix=paint.getImageData(0,0,1086,362),data=pix.data
 for(let i=0;i<data.length;i+=4){
  if(i&&!(i%131072))await yieldPaint()
  const r=data[i],g=data[i+1],b=data[i+2]
  const umber=clamp((r-g-12)/22)
  const haze=clamp((r-145)/65)
  data[i+3]*=1-umber*haze
 }
 // Keep the original overspray and drips on a separate can pass.
 await yieldPaint()
 rust=sheet(false)
 rust.drawImage(img,0,0,W,H)
 const red=rust.getImageData(0,0,1086,362),rgba=red.data
 for(let i=0;i<rgba.length;i+=4){
  if(i&&!(i%131072))await yieldPaint()
  const amount=clamp((rgba[i]-rgba[i+1]-33)/15)
  rgba[i+3]*=amount
  rgba[i]=Math.min(183,rgba[i]*1.09)
  rgba[i+1]*=.66
  rgba[i+2]*=.86
  data[i+3]*=1-amount
 }
 rust.putImageData(red,0,0)
 paint.putImageData(pix,0,0)
 // Extract deep values for the second can. Keep the grain on the silver
 // without printing the contour or the extrusion through the first coat.
 await yieldPaint()
 const coat=base.createImageData(1086,362),silver=coat.data
 for(let i=0;i<data.length;i+=4){
  if(i&&!(i%131072))await yieldPaint()
  const l=.3*data[i]+.6*data[i+1]+.1*data[i+2]
  const a=clamp((l-120)/48)
  const v=164+((i/4*16807)%31-15)*.48
  for(let k=0;k<3;k++)silver[i+k]=lerp(v+10-8*k,data[i+k],a)
  silver[i+3]=255-rgba[i+3]
  data[i+3]*=clamp((157-l)/38)
 }
 base.putImageData(coat,0,0)
 dark.putImageData(pix,0,0)
 img.removeAttribute('src')
 painted=true;loading=false
 if(visible&&!document.hidden)place()
}
function duffel(g,x,y,angle,open,c){
 g.save();g.translate(x,y);g.rotate(angle)
 // Origin at the grip. The handles fold against the soft sides after release.
 const y0=51*open
 path(g,`M-49 69 Q-34 ${y0-1} -7 ${y0} Q22 ${y0-6} 46 65`,c,8)
 path(g,`M-77 123 Q-88 116 -81 92 L-75 67 Q-72 49 -52 49
 Q-26 ${43+open*9} 3 ${46+open*13} Q49 44 65 54 Q79 66 78 90
 L83 118 Q78 136 56 134 Q23 136 -7 133 Q-65 141 -77 123Z`,c)
 path(g,`M-42 68 Q-20 ${y0-4} 0 ${y0} Q27 ${y0} 40 69`,c,7)
 g.restore()
}
function spray(g,c,k){
 g.fillStyle=c;g.fillRect(-11,9,22,50);g.fillRect(-5,1,10,8)
 path(g,'M-11 10 Q-9 5 0 5 Q10 5 11 10Z',c)
 if(g===actor)return
 g.save();g.globalAlpha=.48;g.fillStyle=['#ad704a','#e6dbbd','#48423d','#ffeac5','#7a6656'][k]
 g.fillRect(-10,14,20,8);g.restore()
}
// The washes are translucent, but the foreground props must occlude
// the writer. Cache just the solid footprints, excluding ground shadows.
let cachedKit=-1
// Both bag poses share the writer's wash. Only the cans and shadows fade separately.
function paperWash(g,x,y,w,h){
 g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=paperFade
 g.fillStyle='#fffdf8';g.fillRect(x,y,w,h);g.restore()
}
function drawKit(j,seconds){
 const opening=ease((seconds-openAt)/.74)-ease((seconds-closeAt)/.76)
 const key=j.carrying?-2:j.floorSet
 if(key===cachedKit&&(opening===1||j.carrying))return
 cachedKit=opening===1||j.carrying?key:-1
 groundBag.clearRect(0,0,W,H)
 supplies.clearRect(0,0,W,H)
 cover.clearRect(108,556,384,156)
 if(j.carrying)return
 dot(supplies,bagX,ground,98,8,'#71553829')
 // The opaque bag covers the writer. Mask only the translucent cans.
 duffel(groundBag,bagX,ground-136,0,opening,charcoal)
 paperWash(groundBag,96,544,216,176)
 for(let i=0;i<slots.length;i++)if(key&(1<<i)){
  const x=slots[i]
  dot(supplies,x,ground,19,4,'#71553840')
  cover.save();cover.translate(x,ground-59);spray(cover,"#000",colors[i]);cover.restore()
  supplies.save();supplies.translate(x,ground-59)
  spray(supplies,'#716455',colors[i]);supplies.restore()
 }
}
function point(j,t){
 if(!j.pts){
  if(j.swap&&!j.drop){
   const v=clamp(curveAt(j.h[1]>500?gait.down:gait.up,t))
   return [lerp(j.hand[0],j.h[0],ease(t)),lerp(j.hand[1],j.h[1],v)]
  }
  const arc=(j.arc||0)*Math.sin(Math.PI*t)**2
  return [lerp(j.hand[0],j.h[0],ease(t))+arc*.32,lerp(j.hand[1],j.h[1],ease(t))+arc*(j.h[1]>505?-.66:1)]
 }
 const pass=j.type==='silver'||j.type==='shade'||j.type==='edge'||j.type==='red'
 const at=j.length*(pass ? .58*t+.42*ease(t) : .17*t+.83*ease(t))
 let k=1;while(k<j.lengths.length-1&&j.lengths[k]<at)k++
 const f=(at-j.lengths[k-1])/(j.lengths[k]-j.lengths[k-1]||1)
 return j.pts[k].map((a,i)=>lerp(j.pts[k-1][i],a,f))
}
function deposit(j,a,b){
 if(!j.pts||b<=a)return
 if(j.type==='tag')return writeMark(j,a,b)
 // Restore the original underpainting beneath the silver pass.
 if(!guideFixed&&j.type!=='guide'){
  ink.save()
  ink.globalCompositeOperation='source-in'
  ink.fillStyle='#66442e'
  ink.globalAlpha=guideOpacity/paintOpacity
  ink.fillRect(0,0,W,H)
  ink.restore()
  ink.canvas.style.filter=wash>1?'brightness(.86)':'none'
  ink.canvas.style.opacity=paintOpacity*wash
  guideFixed=true
 }
 const g=pigments[j.type]?ink:mask
 let l,r,size
 if(g===mask){
  const span=(b-a)*j.length
  // Split long catch-up strokes rather than allocate a mural-sized mask.
  if(span>30){const mid=(a+b)*.5;deposit(j,a,mid);deposit(j,mid,b);return}
  const [x,y]=point(j,a),pad=j.width*.5+span+4
  l=Math.floor((x-pad)/2)*2;r=Math.floor((y-pad)/2)*2
  size=2*Math.ceil(pad+1)
  g.setTransform(.5,0,0,.5,-l/2,-r/2)
  g.clearRect(l,r,256,256)
 }
 const silver=j.type==='silver'
 g.save()
 if(silver)g.clip(shapes[j.index],'evenodd')
 g.lineWidth=j.width
 g.strokeStyle=pigments[j.type]||"#111"
 g.beginPath()
 const count=Math.ceil((b-a)*j.length/6)
 for(let n=0;n<=count;n++){
  const [x,y]=point(j,lerp(a,b,n/count))
  if(!n)g.moveTo(x,y);else g.lineTo(x,y)
 }
 g.stroke();g.restore()
 if(g===mask){
  g.save();g.globalCompositeOperation='source-in'
  g.drawImage((silver?base:j.type==='shade'?dark:j.type==='red'?rust:paint).canvas,l/2,r/2,size/2,size/2,l,r,size,size)
  g.restore()
  ink.drawImage(g.canvas,0,0,size/2,size/2,l,r,size,size)
 }
}
// Two-bone solution in the plane of the wall. Shortening models depth.
function bend(a,b,len,side){
 const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1
 const q=len*len-d*d/4,h=Math.sqrt(80+.5*(q+Math.hypot(q,210)))*side/d
 return [(a[0]+b[0])/2-y*h,(a[1]+b[1])/2+x*h]
}
let paperFade=.736,charcoal='#e6e5e3'
function cloth(a,b,r,t){
 const g=actor,d=Math.hypot(b[0]-a[0],b[1]-a[1])
 g.save();g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
 path(g,`M0 ${-r} Q${d*.28} ${-r*1.08} ${d*.69} ${-t*1.09} L${d*.73} ${-t*.94} ${d*.85} ${-t*1.07} ${d} ${-t} Q${d+12} 0 ${d} ${t} L${d*.6} ${r*.93} Q${d*.2} ${r*1.09} 0 ${r}Z`,charcoal)
 dot(g,0,0,r,r,charcoal);dot(g,d,0,t,t,charcoal)
 g.restore()
}
// Blend the weight shift across adjacent strokes. The tip still follows the exact paint path.
function weight(time){
 let a=0,b=0,n=idx
 for(let i=-6;i<=6;i++){
  const at=time+i*.045
  while(n>0&&jobs[n].start>at)n--
  while(n<jobs.length-1&&jobs[n+1].start<=at)n++
  const q=jobs[n],v=clamp((at-q.start)/q.dt),w=(7-Math.abs(i))/49
  const [x,y]=point(q,v)
  a+=(x-lerp(q.pos,q.x,ease(v))-75)*w;b+=y*w
 }
 return [a,b]
}
// A single response, during the first inspection with music playing.
// Keep the action in the inspection window; the paint timeline never skips.
let heard=false,listen=null
const audible=()=>!audio.paused&&!audio.ended&&!audio.seeking&&!audio.error&&audio.readyState>=2&&!audio.muted&&audio.volume>0
function response(j,seconds){
 const a=seconds-j.start
 if(!heard&&a>=1.03&&a<1.55&&audible()){
  const section=chapter(),[start,,bpm]=beats[current][6][section]
  const beat=60/bpm,now=audio.currentTime
  const first=start+Math.ceil((now-start+.83)/beat)*beat
  if(beat>0&&a+first-now+beat+.78<j.dt){
   heard=true
   listen={j,section,track:current,beat,first,at:a}
  }
 }
 if(listen?.j!==j)return [0,0,0]
 const q=listen,v=a-q.at,now=audio.currentTime
 if(q.out==null&&(!audible()||current!==q.track||chapter()!==q.section||now>q.first+q.beat*1.43||a>j.dt-.94))q.out=a
 const retreat=q.out==null?1:1-ease((a-q.out)/.49)
 const look=ease(v/.49)*retreat
 const torso=ease((v-.13)/.57)*retreat
 // A small anticipation, then a sharper downbeat and a slower recovery.
 const dip=z=>ease((z+.29)/.29)-ease(z/.48)-.17*(ease((z+.52)/.21)-ease((z+.31)/.19))
 const z=(now-q.first)/q.beat
 if(q.out==null)q.dip=dip(z)+.62*dip(z-1)
 return [look,torso,(q.dip||0)*look]
}
// Seams sit in the limb's frame. The cuff stays at the wrist as the elbow bends.
 const pattern={
 thigh:'M-33 0 Q-36 29 -31 67 L-29 77 -32 80 Q-26 85 -27 100 L26 100 27 91 31 89 29 84 Q37 41 34 5Z',
 leg:'M-26 -4 Q-29 10 -24 19 L-28 27 Q-26 57 -23 71 L-26 75 -23 79 -27 85 -25 90 -27 96 Q-11 101 23 97 L24 90 27 87 22 81 25 78 22 71 Q30 36 26 20 L23 15 28 11 26 -3Z',
 sleeve:'M-23 -1 Q-27 27 -24 57 L-20 72 -24 75 -20 81 -22 88 -19 103 20 102 25 88 22 83 26 77 Q22 71 24 58 Q29 26 23 0Z',
 cuff:'M-20 -4 Q-26 18 -21 40 L-18 60 -21 66 -16 75 -14 76 -15 92 Q-5 96 14 93 L15 78 20 75 18 68 22 64 20 58 Q24 29 21 17 L23 8 19 -3Z'
 }
for(const key in pattern)pattern[key]=new Path2D(pattern[key])
function garment(a,b,kind,side){
 const g=actor,L=Math.hypot(b[0]-a[0],b[1]-a[1])
 g.save();g.translate(...a);g.rotate(Math.atan2(a[0]-b[0],b[1]-a[1]));g.scale(side,L/100)
 g.fillStyle=charcoal;g.fill(pattern[kind])
 g.restore()
 const radius={thigh:33,leg:26,sleeve:23,cuff:20}[kind]
 dot(g,...a,radius,radius,charcoal)
}
// CMU Graphics Lab motion capture database, mocap.cs.cmu.edu.
// 07_01 and 07_02, six heel-to-heel steps at 120 Hz. Median marker
// trajectories, scaled to this figure's stride, boots and loaded hand.
// Separate swing and support halves join across the foot exchange.
const gait={
 travel:[0,0,0,.004,.019,.066,.143,.235,.341,.461,.566,.672,.775,.872,.948,.989,1],
 roll:[.26,.36,.51,.70,.89,.98,.92,.81,.65,.46,.28,.10,-.07,-.22,-.33,-.34,-.27,-.13,-.035,0,0,0,0,0,0,.01,.018,.03,.05,.075,.11,.17],
 lift:[0,0,0,1,3,7,10,10,8,6,4,4,3,2,1,0,0],
 hip:[-6,-6.5,-6,-5,-4,-2,1,4,6,7,6,4,2,0,-2.5,-4.8],
 knee:[-136,-137,-128,-103,-61,-11,35,78,114,155,180,194,199,200,197,202,214,217,224,213,191,163,132,96,53,17,-12,-37,-59,-85,-109,-126],
 wrist:[300,285,265,243,222,202,176,144,102,58,8,-41,-77,-115,-151,-181,-207,-228,-234,-233,-215,-180,-127,-65,8,73,133,188,238,278,298,305],
 elbow:[121,109,91,81,68,57,45,29,9,-13,-32,-51,-70,-86,-102,-113,-119,-124,-132,-129,-118,-99,-74,-47,-12,19,48,75,100,120,132,133],
 // 02_06 first pickup, normalized fingertip descent and return.
 down:[0,.075,.226,.397,.597,.77,.878,.947,.985,1],
 up:[0,.045,.14,.286,.48,.665,.834,.94,1]
}
function curveAt(values,time,loop=false){
 const count=values.length,u=loop?time*16:clamp(time)*(count-1)
 const i=Math.floor(u),t=u-i
 const read=k=>values[loop?((k%count)+count)%count:Math.min(count-1,Math.max(0,k))]
 const a=read(i-1),b=read(i),c=read(i+1),d=read(i+2)
 return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
}
function stepPhase(j,t){
 if(!j.beats)return (j.steps||0)*t
 const a=j.beats,n=j.steps,time=t*j.dt
 let i=0
 while(i<n-1&&a[i+1]<time)i++
 const span=a[i+1]-a[i],u=clamp((time-a[i])/span)
 const left=i?2*span/(a[i+1]-a[i-1]):1
 const right=i+1<n?2*span/(a[i+2]-a[i]):1
 return i+ease(u)+u*(1-u)*((1-u)*left-u*right)
}
let offset=0
function figure(j,t,seconds){
 const g=actor
 if(visible)drawKit(j,seconds)
 g.clearRect(offset,0,W,H+100)
 // Keep the kit and stroke clock live,
 // but skip body drawing while the whole stride is beyond the edge.
 if(glimpse&&Math.min(j.pos,j.x)>paintEdge+520)return
 const [look,torso,nod]=j.inspect?response(j,seconds):[0,0,0]
 const N=j.steps||0,dir=j.inspect||j.x<j.pos?-1:1,travel=Math.abs(j.x-j.pos)
 const pi=Math.PI,local=N&&j.local
 // A little more time over one supporting leg; ease the last step into the stop.
 const f=stepPhase(j,t)
 const breath=Math.sin(seconds*1.85+.27*Math.sin(seconds*1.12))
 const turn=N&&!local?ease(f/.83)*ease((N-f)/.87):0
 const kneel=!visible?0:ease((seconds-downAt)/1.33)-ease((seconds-riseAt)/1.02)+ease((seconds-packAt)/1.32)-ease((seconds-liftAt)/1.35)
 const glance=N&&!local?ease(f/.61)*ease((N-f)/1.04):look+.87*kneel
 // Fixed contact locations, with easing limited to departure and arrival.
 function progress(v){
  if(!N)return 0
  const d=Math.min(v,N-v),r=.44
  const a=d<r?d*d/(2*r):d-r/2
  return (v>N/2?1:0)+(v>N/2?-a:a)/(N-r)
 }
 const feet=[[-1],[1]].map(([side])=>({side,x:j.pos+side*44,y:ground,lift:0,pitch:0}))
 let x=j.pos,shift=0,depth=0,scan=0,bob=0
 if(local){
  // Load the trailing leg, open the stance, then collect the trailing shoe.
  const lead=ease((t-.09)/.425),follow=ease((t-.53)/.436)
  const step=dir*travel
  for(const foot of feet){
   const u=foot.side===dir?lead:follow
   foot.x+=step*u
   foot.lift=Math.sin(pi*u)*Math.min(10,travel*.09)
   foot.pitch=-foot.side*.095*Math.sin(2*pi*u)
  }
  x+=step*ease((t-.09)/.79)
  shift=dir*(-9*Math.sin(pi*clamp(t/.39))**2+9*Math.sin(pi*clamp((t-.44)/.56))**2)
  bob=-(4+travel*.058)*Math.sin(pi*t)**2
 }else if(N){
  x=lerp(j.pos,j.x,progress(f))
  for(const foot of feet){
   const first=foot.side===-dir?0:1
   for(let n=first;n<N;n+=2){
    if(f<n-.42)break
    const v=f-n
    const land=n+2>=N?j.x+foot.side*44:lerp(j.pos,j.x,progress(n+1.5))
    const drive=clamp(Math.abs(land-foot.x)/255)
    // Roll about the planted toe, then around the heel on landing.
    const roll=curveAt(gait.roll,v,true)
    foot.pitch=dir*clamp(travel/(N*165))*roll*ease(f/.23)*ease((N-f)/.24)*ease((v+.42)/.33)
    foot.lift=drive*Math.max(0,curveAt(gait.lift,v))
    foot.x=lerp(foot.x,land,clamp(curveAt(gait.travel,v)))
   }
  }
  bob=1.12*turn*curveAt(gait.hip,f,true)
 }else if(j.inspect){
  // The ground plane slopes toward the viewer. Each retreat and return has
  // its own contact times. The painter scans the wall while standing back.
  const a=seconds-j.start,remain=j.dt-a
  const excursion=(s)=>ease((a-s)/.47)-ease((.47+s-remain)/.47)
  const bias=j.bias
  for(const foot of feet){
   const first=foot.side===bias
   const u=excursion(first ? .16 : .77)
   foot.y+=u*(first?41:32)
   foot.x+=bias*u*(first?92:75)
   foot.lift=Math.sin(pi*u)*18
   foot.pitch=foot.side*.10*Math.sin(pi*u)
  }
  depth=(feet[0].y+feet[1].y-2*ground)/73
  x+=bias*84*(ease((a-.27)/.88)-ease((1.15-remain)/.88))
  shift=21*(feet[0].lift-feet[1].lift)/18
  scan=depth*Math.sin((t-.3)*pi*2)*(1-look)
  shift-=torso*13
  bob=-(feet[0].lift+feet[1].lift)*.28
 }
 // Slide only the transparent actor canvas beyond the mural. The feet
 // and body stay in wall coordinates, including on ultrawide screens.
 const nextOffset=Math.floor((x-340)/320)*320
 if(nextOffset!==offset){
  offset=nextOffset
  g.setTransform(.5,0,0,.5,-offset*.5,0)

 }
 // Reproject the same stride from the edge of the box to the bag position.
 const arriving=j.phase==='arrive'
 const correction=arriving&&visible?(fromBox+184*boxScale-jobs[0].pos)*(1-ease(j.steps?t:0)):0
 const left=(offset+correction)/W*100+'%'
 if(g.canvas.style.left!==left)g.canvas.style.left=left
 g.save()
 if(arriving){
  // Right edge of the illustrated news box, in the 800-unit street view.
  const edge=(dx,dy)=>[fromBox-correction+dx*boxScale,ground+(dy-628.8)*boxScale*boxAspect]
  g.beginPath()
  for(const pt of [[224,460],[225,485],[226,506],[227,523],[229,566],[233,636],[235,663],[800,663],[800,260],[222,260]])g.lineTo(...edge(...pt))
  g.closePath();g.clip()
  const depth=ease(t),scale=.72+.28*depth
  g.translate(x,ground-6*boxScale*(1-depth));g.scale(scale,scale);g.translate(-x,-ground)
 }
 const [dx,level]=weight(seconds+.058)
 const [future,aim]=weight(seconds+.18)
 const relaxed=(1-turn)*(1-depth)
 const balance=relaxed*(Math.tanh((future+10)/67)*10+5*Math.sin(seconds*1.12))
 const rhythm=pi*(f-.045)
 const swing=dir*curveAt(gait.elbow,f,true)/133*turn
 const trail=dir*(curveAt(gait.wrist,f-.045,true)-34)/270*turn
 const counter=dir*(curveAt(gait.wrist,f+1,true)-34)/270*turn
 let [hx,hy]=point(j,t)
 const squat=lerp(ease((level-376)/318)*relaxed,1.05,kneel)
 const fold=lerp(level>290?ease((weight(seconds+.146)[1]-369)/320)*relaxed:0,1.06,kneel)
 const reach=ease((270-level)/145)
 const lean=Math.max(-51,Math.min(70,dx*.39))*(1-turn)
 // Pelvis carries the step; ribs follow and the head leads the shoulders.
 const profile=turn+torso*.64
 const load=turn*Math.cos(2*rhythm-.48)
 // Carry the weight through one shoulder. Let the bag follow the hand
 // and settle the whole gesture before he bends to unpack.
 const groove=turn*clamp(travel/(Math.max(1,N)*145))
 const rollBack=groove*Math.cos(rhythm-.65)
 const settle=groove*Math.cos(2*rhythm-.82)
 const slump=turn*(1+.08*breath)+.48*torso
 const restSide=(1-turn)*(6*Math.sin(.78*seconds)+3*breath+7*depth)
 const hip=[x+kneel*(17+13*Math.tanh((dx-80)/110))+shift+lean*.17-25*squat+balance-dir*(turn*6-5*groove+3*settle)+restSide,420+38*kneel+117*squat-9*reach-bob+depth*21]
 const sx=hip[0]+lean*.88+66*fold+dir*(25*slump-9*groove+6*rollBack+3.5*load)+shift*.18+scan*8-torso*6-nod*2-balance*.48-restSide*1.25
 const sy=hip[1]-154+44*fold+2*breath-depth*6+nod*3+turn*2*Math.sin(rhythm-.8)+slump*7+2*load+4*rollBack+1.8*settle
 const slope=restSide*.48+reach*6+swing*4+7*rollBack+3*(1-turn)
 if((N&&!local)||j.inspect){
  const u=turn
  hx=lerp(x+(j.inspect?72:58)+shift*.8,sx-dir*4,u)-trail*(84+4*Math.sin(seconds*2))
  hy=lerp(j.inspect?391:399,sy+157,u)-turn*21*Math.cos(rhythm-.34)**2+depth*33
 }
 if(j.carrying&&turn){
  hx=lerp(hx,sx+62-35*Math.cos(rhythm-.43),turn)
  hy=lerp(hy,sy+155+5*Math.sin(rhythm-.5)-6*Math.cos(rhythm-.43)**2,turn)
 }
 hx-=torso*12;hy+=torso*21+nod*2
 if(j.shake)hy+=Math.sin(t*pi*2*j.shake)*24*Math.sin(pi*t)**2
 dot(g,x,ground+2+depth*36,115,6,'#5f453912')
 for(const p of feet){
  const side=p.side,angle=p.pitch
  const toe=lerp(side,dir,turn)
  const left=33-16*toe,right=33+16*toe
  const pivot=angle>0?right:-left
  const fx=p.x+kneel*(side<0?-52:66)+pivot*(1-Math.cos(angle))+22*Math.sin(angle)
  const fy=p.y-p.lift-pivot*Math.sin(angle)-22*Math.cos(angle)
  const seat=[hip[0]+side*(28-28*turn+6*Math.cos(rhythm)*turn),hip[1]+side*(turn*3*Math.sin(rhythm)+balance*.21)]
  const foot=[fx,fy]
  const knee=bend(seat,foot,132+6*depth,lerp(-side*(.21+.50*squat),-dir,turn))
  const stride=turn*clamp(travel/(Math.max(1,N)*166))
  const marker=curveAt(gait.knee,f+(side===dir?1:0),true)
  knee[0]=lerp(knee[0]+squat*31,x+dir*marker*.258,.86*stride)
  knee[0]=lerp(knee[0],x+(side<0?-47:111),kneel)
  knee[1]=lerp(knee[1],side<0?ground-26:ground-103,kneel)
  garment(seat,knee,'thigh',side);garment(knee,foot,'leg',side)
  g.save();g.translate(fx,fy);g.rotate(angle)
  path(g,`M-19 -10 L19 -10 Q21 3 ${right-8} 5 Q${right+2} 6 ${right} 15 L${right+1} 19 Q${right-2} 23 7 22 L-5 20 -10 22 ${-left} 22 ${-left-1} 16 ${-left+1} 14 Q${-left} 6 -19 -10Z`,charcoal)
  g.restore()
 }
 // The wrist trails the upper arm. The empty hand has a longer arc than the can.
 const rest=breath*5+balance*.4
 const free=[lerp(sx-68+torso*13+rest,sx-dir*2,turn)-counter*(101-5*Math.cos(seconds*1.7)),sy+176-68*squat+4*breath-turn*(5+22*Math.cos(rhythm-.34)**2)-groove*(11+10*Math.cos(rhythm-.3))]
 const farShoulder=[sx-39*(1-turn)+swing*4+dir*turn*4,sy+18+3*turn+balance*.11+slope*.56]
 const farElbow=[lerp(sx-70+torso*14+rest,sx-dir*28,turn)-dir*turn*curveAt(gait.elbow,f+1,true)*.34,sy+94-30*squat-turn*12*Math.cos(rhythm)**2]
 garment(farShoulder,farElbow,'sleeve',-1);garment(farElbow,free,'cuff',-1)
 dot(g,free[0],free[1]+9,10,16,charcoal)
 // Shape the back and chest separately in the frame of the spine.
 // The shoulder blades round behind the neck, the waist draws in above the seat.
 g.save()
 g.translate(sx,sy)
 g.rotate(Math.atan2(sx-hip[0],hip[1]-sy))
 g.scale(1.09-.27*turn-.18*torso+.025*swing,Math.hypot(sx-hip[0],hip[1]-sy)/158)
 const round=dir*profile*(2+.7*breath)+lean*.055
 const backL=dir>0?profile:0,backR=dir<0?profile:0
 const lumbar=dir*profile*4-balance*.21
 const nape=dir*profile*18
 path(g,`M${nape-14} ${-18-7*backL}
 C${-29+16*backL} ${-12+slope+4*backL} ${-55+9*backL} ${-5+slope+20*backL} ${-57-round} ${32+21*backL}
 C${-64-round} ${66+5*backL} ${-53+lumbar} 92 ${-57+lumbar} 109
 L-60 119 -57 124 Q-64 142 -61 153 L-65 ${169+swing*3} Q-39 175 -18 173
 L-15 176 Q14 173 42 174 L46 171 65 172 60 157 64 153 Q61 137 58 130
 L61 126 57 115
 C${54+lumbar} 92 ${64-round} ${66+5*backR} ${57-round} ${32+21*backR}
 C${55-9*backR} ${-5-slope+20*backR} ${29-16*backR} ${-12-slope+4*backR} ${nape+14} ${-18-7*backR}Z`,charcoal)
 g.restore()
 // Let the neck angle change slightly later than the rib cage.
 const neckX=sx+dir*(glance*26+slump*5)+scan*9-look*4-nod*5+relaxed*8*Math.tanh(future/65)
 const neckY=sy-43+nod*6-look*3+turn*2*Math.sin(2*rhythm+.4)+slump*4-2*rollBack-2*settle
 cloth([sx+dir*profile*5,sy+1],[neckX-dir*glance*6,neckY+12],19,15)
 // Folded hood nested inside the denim collar. Keep it low across the back.
 g.save();g.translate(sx,sy);g.scale(dir,1)
 const hood=glance
 path(g,`M${-42-4*hood} 21 Q${-40+8*hood} -5 ${-28+8*hood} -15
 L${-29+9*hood} -19 Q-20 -27 -10 -25 L10 -18 25 -13 32 -5 36 11 2 29Z`,charcoal)
 g.restore()
 g.save();g.translate(neckX,neckY-8)
 const v=glance
 g.rotate(kneel*(.26-.09*Math.tanh(dx/95))+((aim-310)*.00053+.029*breath)*(1-v)+dir*(.205-.085*groove+.035*Math.sin(rhythm-.4)+.038*settle)*v+scan*.12+look*.15-nod*.235)
 g.scale(dir,1)
 // Temple, bridge, nose, broken moustache edge and the rounded beard.
 path(g,`M-19 39 Q-14 28 -23 14 Q-32 6 -32 -14 L32 -19
 L${32+2*v} -9 Q${33+v} -6 ${31+v} -3 L${30+v} 0
 L${28+15*v} ${6+4*v} Q${29+15*v} ${9+4*v} ${27+10*v} ${10+4*v}
 L${27+9*v} ${13+2*v} L${24+14*v} ${15+4*v} L${24+9*v} ${16+3*v}
 L${23+12*v} ${19+5*v} L${22+10*v} ${19+5*v}
 Q${21+13*v} ${24+11*v} ${15+8*v} ${24+14*v}
 L${14+7*v} ${23+16*v} Q${10+6*v} ${23+17*v} 5 ${26+5*v}
 L12 40Z`,charcoal)
 if(v>.01){
  g.save();g.translate(29,-5);g.scale(v,1)
  path(g,'M0 -2 L12 -2 12 1 11 2 Q11 9 7 9 L-2 8Z',charcoal)
  g.restore()
 }
 // Soft crown with a double fold at the back and a turned-up knit band.
 path(g,`M-37 -5 Q-40 -6 -38 -11 L-37 -19 -34 -21
 Q-43 -23 -37 -29 L-39 -32 Q-32 -47 -23 -52
 Q-15 -60 -5 -60 L1 -59 Q18 -58 29 -41
 Q35 -31 35 -24 L37 -21 Q40 -14 37 -10
 Q10 -12 -12 -8Z`,charcoal)
 g.restore()
 const arm=[sx+40*(1-turn)-10*torso-swing*4+dir*turn*4,sy+17+4*turn-reach*5-balance*.11-slope*.54],wrist=[hx-5,hy+30]
 const ex=wrist[0]-arm[0],ey=wrist[1]-arm[1]
 const flex=105**2-(ex*ex+ey*ey)*.25,slack=Math.sqrt((flex+Math.hypot(flex,970))*.5)
 const elbow=[lerp(Math.max(sx+30-torso*11,arm[0]+ex*.48+slack*(.71-.002*ex)),sx-dir*(j.carrying?1:21)-swing*(j.carrying?23:46),turn),lerp(arm[1]+ey*.48+slack*(.57+.001*ex),sy+91-9*Math.cos(rhythm)**2,turn)]
 // Fold the elbow down while reaching into the open duffel.
 elbow[0]=lerp(elbow[0],arm[0]+ex*.56+slack*.34,kneel)
 elbow[1]=lerp(elbow[1],arm[1]+ey*.56+slack*.75,kneel)
 // Blend the trapezius down to the top tangent of each sleeve.
 // Follow both sockets in world space even when the rib cage leans.
 for(const [side,[ax,ay]] of [[-1,farShoulder],[1,arm]]){
  const nx=lerp(sx,neckX-dir*glance*6,.68)+side*13,ny=sy-23
  const span=side*(ax-nx)
  if(span<=0)continue
  const h=ay-23,drop=Math.min(10,span*.38)
  path(g,`M${nx} ${ny} C${nx+side*drop*.42} ${ny+drop} ${ax-side*span*.34} ${h} ${ax} ${h} L${ax} ${ay+9} L${sx} ${sy+32} L${sx} ${sy-14}Z`,charcoal)
 }
 garment(arm,elbow,'sleeve',1);garment(elbow,wrist,'cuff',1)
 // Roll the can at the wrist into the direction of each sweep.
 let tilt=0
 if(j.type==='tag'||j.type==='silver'||j.type==='shade'||j.type==='edge'||j.type==='red'){
  const a=point(j,clamp(t-.07)),b=point(j,clamp(t+.07))
  tilt=Math.sin(Math.PI*t)*(.21*Math.tanh((b[0]-a[0])/20)-.1*Math.tanh((b[1]-a[1])/25))
 }
 if(j.carrying)duffel(g,hx,hy+32,turn*(.145*Math.cos(rhythm-.91)+.025),0,charcoal)
 g.save();g.translate(hx,hy);g.rotate(j.shake?Math.sin(t*pi*j.shake*2)*.32*Math.sin(pi*t):j.carrying?0:(.08+swing*.28+tilt)*clamp((630-hy)/95))
 if(j.held>=0)spray(g,charcoal,j.can)
 dot(g,-6,32,15,14,charcoal)
 g.restore()
 if(visible)paperWash(g,offset-1024,-800,3072,2400)
 if(!j.carrying&&x<820){
  g.globalCompositeOperation='destination-out'
  g.drawImage(cover.canvas,108,556,384,156)
 }
 g.restore()
}
let glimpse=false,visible=false,ready=false,elapsed=0,idx=0,previous=0,last=0,handle=0,done=false
// One clock across portrait, landscape and app switches. No offscreen painting.
const awayKey='rr.wall.away.72'
let leaving=false,epoch=0,loading=false,portraitEnd=0
function suspend(save=true){
 cancelAnimationFrame(handle);handle=last=0
 if(save&&epoch&&!leaving)try{sessionStorage.setItem(awayKey,String(epoch))}catch{}
}
function resume(){
 if(document.hidden||!epoch)return
 try{sessionStorage.removeItem(awayKey)}catch{}
 place()
}
function timeNow(){return Math.max(elapsed,(Date.now()-epoch)/1000)}
function portrait(){
 if(!jobs.length||done||reduce.matches||elapsed>=portraitEnd){
  stage.style.display='none'
  if(!ready&&actor){release(actor);actor.canvas.remove();actor=null;offset=0}
  return
 }
 const j=jobs[elapsed<jobs[0].dt?0:1]
 const t=clamp((elapsed-j.start)/j.dt)
 figure(j,t,elapsed)
 handle=requestAnimationFrame(run)
}
function fitPortrait(){
 // Register the clipped edge to the actual painted box, including the
 // taller phone crop and Safari's changing toolbar height.
 const m=document.getElementById('art028').getScreenCTM()
 if(!m)return
 if(!ready&&!jobs.length){
  pos=-900;hand=[pos+58,399];walk(171)
 }
 if(!jobs.length)return
 const start=jobs[0].pos,walkIn=jobs[1]
 portraitEnd=walkIn.start+walkIn.dt
 if(elapsed>=portraitEnd||reduce.matches)return
 if(!actor)actor=sheet(true,0,0,1024,824)
 const unit=m.a*.178
 boxScale=m.a/unit;boxAspect=m.d/m.a
 fromBox=start-184*boxScale
 const left=m.e+266.6665*m.a-fromBox*unit
 stage.style.width=W*unit+'px';stage.style.height=H*unit+'px'
 stage.style.left=left+'px'
 stage.style.top=m.f+634*m.d-ground*unit+'px'
}
function discard(phase){
 if(phase==='fill')release(base)
 if(phase==='shadows')release(dark)
 if(phase==='outline')release(paint)
 if(phase==='red'){release(rust);release(mask)}
}
function advance(time){
 // The sketch uses ink alone. Wait for the texture only at the first
 // coloured stroke, without blocking the figure or rewinding the clock.
 const deadline=performance.now()+6
 while(paintIndex<jobs.length){
  const j=jobs[paintIndex],t=clamp((time-j.start)/j.dt)
  if(!painted&&j.type&&j.type!=='guide')break
  deposit(j,previous,t)
  if(t<1){previous=t;break}
  if(jobs[paintIndex+1]?.phase!==j.phase)discard(j.phase)
  previous=0;paintIndex++
  // Bound replay after time away. Keep the writer on the real clock.
  if(paintIndex<jobs.length&&performance.now()>=deadline)break
 }
 while(idx<jobs.length){
  const j=jobs[idx],t=clamp((time-j.start)/j.dt)
  if(t<1){
   figure(j,t,time);if(stage.dataset.phase!==j.phase)stage.dataset.phase=j.phase
   if(painted&&paintIndex>=idx&&(j.phase==='admire'||j.phase==='pack'||j.phase==='leave'))btn.hidden=false
   return
  }
  idx++
 }
 drawKit(jobs.at(-1),end)
 if(!painted||paintIndex<jobs.length){actor.clearRect(offset,0,W,H+100);return}
 release(actor);release(cover);jobs.length=0;stage.dataset.phase='done';btn.hidden=false;done=true
}
function run(now){
 handle=0
 if(document.hidden||done||!epoch)return
 if(last&&now-last<(glimpse?31:15)){handle=requestAnimationFrame(run);return}
 last=now
 elapsed=timeNow()
 if(!visible){portrait();return}
 if(!ready)return
 advance(reduce.matches?end+1:elapsed)
 if(!done&&(idx<jobs.length||painted))handle=requestAnimationFrame(run)
}
const streetFrame=document.getElementById('street')
let frameWidth=0,frameHeight=0,settleTimer=0
function syncFrame(){
 if(!epoch||document.hidden)return
 const rect=streetFrame.getBoundingClientRect()
 if(rect.width!==frameWidth||rect.height!==frameHeight)place()
}
function turn(){
 syncFrame()
 clearTimeout(settleTimer)
 settleTimer=setTimeout(syncFrame,450)
}
function place(){
 if(!epoch)return
 cancelAnimationFrame(handle);last=handle=0
 if(document.hidden)return
 const {width:w,height:h}=streetFrame.getBoundingClientRect()
 frameWidth=w;frameHeight=h
 const room=w*.5-.32*h
 // Portrait always looks at the same narrow strip beside the news box.
 glimpse=w<=h
 // Reproject the existing wall onto the current street without switching layouts.
 if(glimpse)window.fit028()
 visible=glimpse||room>=Math.max(180,h*.245)
 elapsed=timeNow()
 const dusk=document.body.classList.contains('dark')
 charcoal='#24262a'
 // Fade the finished drawing as a single layer, preserving opaque joints.
 // Fade the wall, writer and kit together so the paint stays behind the figure.
 // Ease into a fainter wash on wide displays. Preserve the portrait entrance.
 const distance=clamp((w-900)/420)
 const depth=lerp(dusk?.46:.51,dusk?.29:.355,distance)
 stage.style.opacity=visible?String(depth):(dusk?'.34':'.259')
 const fade=dusk?.628:.736
 if(fade!==paperFade)cachedKit=-1
 paperFade=fade
 stage.style.mixBlendMode=dusk&&!visible?'normal':'multiply'
 stage.style.display='block'
 btn.style.top=glimpse?'-6px':'13%'
 btn.style.bottom=glimpse?'auto':'10%'
 if(!visible){
  stage.style.clipPath='none'
  stage.style.visibility=''
  if(done){stage.style.display='none';return}
  if(ready)for(const g of [ink,plaster,supplies,groundBag])g.canvas.style.display='none'
  fitPortrait()
  run(performance.now());return
 }
 // Keep the mural close to the news box as the screen widens.
 const m=document.getElementById('art028').getScreenCTM()
 const width=glimpse?320*m.a:Math.min(.58*h,room*.91)*.75
 stage.style.width=width+'px';stage.style.height=width/3+'px'
 // Occlude the whole scene at the box edge, even after the entrance.
 const inset=width*.048
 stage.style.left=(glimpse?m.e+499.667*m.a-inset:w/2+233*h/800-inset)+'px'
 const edge=[[222,260],[224,460],[225,485],[226,506],[227,523],[229,566],[233,636],[235,663]]
 const profile=edge.map(([x,y])=>(inset+(x-233)*(glimpse?m.a:h/800))+'px '+(width*ground/W+(y-628.8)*(glimpse?m.d:h/800))+'px')
 stage.style.clipPath='polygon('+profile.join(',')+',100vw 150%,100vw -100vh)'
 stage.style.top=((glimpse?m.f+m.d*628.8:h*.786)-width*ground/W)+'px'
 boxCoords(glimpse?m:null)
 if(!ready){
  prepareWall();texture();build()
  stage.dataset.duration=end.toFixed(2)
  ready=true
 }
 if(!painted)loadPigment()
 stage.style.visibility=''
 for(const g of [ink,plaster,supplies,groundBag])g.canvas.style.display=''
 wash=dusk?1.86:1
 if(!guideFixed)matchDraft()
 ink.canvas.style.filter=guideFixed&&dusk?'brightness(.86)':'none'
 ink.canvas.style.opacity=guideFixed?paintOpacity*wash:1
 supplies.canvas.style.opacity=dusk?'.48':'.25'
 run(performance.now())
}
new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']})
// The street can settle after the window resize, especially with mobile toolbars.
new ResizeObserver(syncFrame).observe(streetFrame)
window.addEventListener('resize',syncFrame)
window.visualViewport?.addEventListener('resize',syncFrame)
matchMedia('(orientation: landscape)').addEventListener('change',turn)
window.addEventListener('orientationchange',turn)
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
window.addEventListener('pagehide',()=>{leaving=true;suspend(false)})
window.addEventListener('pageshow',()=>{leaving=false;resume()})
reduce.addEventListener('change',place)
function begin(){
 epoch=Date.now()+(innerHeight>innerWidth?1600:0)
 try{
  const anchor=Number(sessionStorage.getItem(awayKey))
  if(anchor>0&&anchor<=Date.now()+1600)epoch=anchor
 }catch{}
 resume()
}
if(document.body.dataset.phase==='ready')begin()
else window.addEventListener('street-ready',begin,{once:true})
})()
