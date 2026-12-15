let draft=''
function show(id,reply=false){
 const panel=$(id==='mail'?'letter':'paper')
 if(id==='mail') $('note').placeholder=reply?'Tell me about your project. Include a beat title or demo link if you have one.':'Send a message…'
 if(id==='mail'&&(!$('subject').value||$('subject').value===draft)){
  draft=reply?'Box 028 — Production enquiry':audio.currentSrc&&audio.currentTime>0?'Rhythm Research — '+beats[current][6][chapter()][1]:'Rhythm Research'
  $('subject').value=draft
 }
 document.body.classList.add(id)
 panel.showModal()
}
for(const id of ['mail','news']){
 const box=$(id)
 box.onclick=()=>show(id)
 box.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)show(id)}}
 const panel=$(id==='mail'?'letter':'paper')
 panel.onclose=()=>document.body.classList.remove(id)
 panel.querySelector('.close').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}}
}
$('write').onclick=()=>{$('paper').close();show('mail',true)}
$('letter').querySelector('form').onsubmit=e=>{
 e.preventDefault()
 location.href='mailto:pullinplastic@gmail.com?subject='+encodeURIComponent($('subject').value)+'&body='+encodeURIComponent($('note').value)
}
function fit(){
 const {width:w,height:h}=$('street').getBoundingClientRect()
 const height=Math.max(1760,1080*h/w),width=height*w/h
 $('street').setAttribute('viewBox',[534-width/2,Math.max(-550,(1760-height)*.49),width,height].join(' '))
}
fit();new ResizeObserver(fit).observe($('street'))
let tid
function flash(t){
 $('flash').textContent=t;$('flash').classList.add('on');clearTimeout(tid)
 tid=setTimeout(()=>$('flash').classList.remove('on'),2400)
}
function bind(id,fn){
 $(id).onclick=fn
 $(id).onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)fn()}}
}
function palette(on){
 document.body.classList.toggle('dark',on)
 for(let k of ['fill','stroke'])for(let el of document.querySelectorAll('[data-'+k+']'))el.setAttribute(k,el.dataset[k].split(' ')[+on])
 document.querySelector('[name=theme-color]').content=on?'#414846':'#eee9d9'
}
const variant=new URLSearchParams(location.search).get('time')
const hour=new Date().getHours()
palette(variant==='night'||(variant!=='day'&&(hour<6||hour>=19)))
const programs={
 '033':['Side B',[[0,7],[2,3],[1,3],[0,10]]],
 '516':['Night bus',[[1,6],[2,2],[0,4],[2,8]]],
 '808':['On the dial',[[2,0],[0,6],[1,2],[2,9]]],
 '000':['Operator',[[0,7]]],
 'kicks':['Sneakers under the Chandelier',[[2,3]]]
}
function clearQueue(){
 queue=null;code='';document.body.classList.remove('secret')
 $('side').setAttribute('aria-label','Play Side B')
}
function playSlot(){
 const [t,i]=queue[slot]
 if(t!==current||audio.error)select(t)
 audio.currentTime=beats[t][6][i][0]+.03
 audio.play().catch(e=>{if(e.name!=='AbortError')flash('Tap play to retry')})
 flash(programs[code][0]+'   ·   '+(slot+1)+' / '+queue.length)
}
function program(n){
 code=n;queue=programs[n][1];slot=0
 document.body.classList.toggle('secret',n==='033')
 playSlot()
}
function advance(dir){
 slot=Math.max(0,slot+dir)
 if(slot>=queue.length){audio.pause();clearQueue();audio.currentTime=0;flash('End of tape');return}
 playSlot()
}
audio.addEventListener('timeupdate',()=>{
 if(!queue||audio.seeking||audio.paused||audio.readyState<1)return
 const [t,i]=queue[slot],next=beats[t][6][i+1]
 if(t===current&&next&&audio.currentTime>=next[0])advance(1)
})
bind('side',()=>code==='033'?tap('toggle'):program('033'))
bind('shoes',()=>program('kicks'))
bind('flyer',()=>program('516'))
let digits=''
const dial=$('dial')
function key(k){$('hint').textContent='';
 if(k==='*')digits=digits.slice(0,-1)
 else if(k==='#')digits=''
 else digits+=k
 dial.classList.toggle('dialing',digits.length>0)
 $('digits').textContent=digits.padEnd(3,'–').split('').join(' ')
 if(digits.length===3){
  if(digits==='028')digits='033'
  if(programs[digits]){dial.close();program(digits)}
  else{$('hint').textContent='Busy. Try 028, 516, 808 or 000.';digits=''}
 }
}
for(let k of '123456789*0#'){
 const b=document.createElement('button');b.textContent=k;if(k==='*'||k==='#')b.setAttribute('aria-label',k==='*'?'Delete last digit':'Clear number');b.onclick=()=>key(k);$('keys').append(b)
}
dial.onkeydown=e=>{if(/^[0-9*#]$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('*')}
dial.querySelector('button').onclick=()=>dial.close()
bind('phone',()=>{key('#');$('hint').textContent='';dial.showModal()})

// Preserve focus for keyboard navigation, including on hybrid devices.
window.addEventListener('pointerdown',()=> $('street').classList.add('pointer-input'),true)
window.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey) $('street').classList.remove('pointer-input')
},true)

const previewPanel=new URLSearchParams(location.search).get('open')
if(['phone','mail','news'].includes(previewPanel)){ $('street').classList.add('pointer-input'); $(previewPanel).dispatchEvent(new MouseEvent('click')) }
