(()=>{
 const variant='C'
 const art=document.querySelector('#crossing>img')
 const lettering=document.createElement('img')
 lettering.alt='';lettering.className='lettering'
 lettering.src='sign'+variant+'.svg'
 art.after(lettering)
 const b=document.createElement('button')
 b.className='recordSign';b.ariaLabel='Find Records'
 b.onclick=()=>document.querySelector('#crossing [data-pan="2"]').click()
 lettering.after(b)
})()
