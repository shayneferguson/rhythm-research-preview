const narrow=matchMedia('(max-aspect-ratio: 4/5)')
const pieces=['Post_box','East_Village','controls','Press_box','mail','news']
const poses=['translate(16 939) scale(.72)','translate(-12 27.1) scale(1.015)','translate(-12 27.1) scale(1.015)','translate(570 998) scale(.67)','translate(16 939) scale(.72) translate(-167 -770)','translate(570 998) scale(.67) translate(-852 -821)']
const wide=pieces.map(id=>$(id).getAttribute('transform')||'')
function fit(){
 $('street').setAttribute('viewBox',narrow.matches?'0 10 780 1370':'0 0 1280 1410')
 pieces.forEach((id,i)=>$(id).setAttribute('transform',narrow.matches?poses[i]:wide[i]))
}
fit();narrow.addEventListener('change',fit)
let draft=''
function show(id){
 const panel=$(id==='mail'?'letter':'paper')
 if(id==='mail'&&(!$('subject').value||$('subject').value===draft)){
  draft=audio.currentSrc&&audio.currentTime>0?'Rhythm Research — '+beats[current][6][chapter()][1]:'Rhythm Research'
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
$('write').onclick=()=>{$('paper').close();show('mail')}
$('letter').querySelector('form').onsubmit=e=>{
 e.preventDefault()
 location.href='mailto:pullinplastic@gmail.com?subject='+encodeURIComponent($('subject').value)+'&body='+encodeURIComponent($('note').value)
}
