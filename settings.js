const openSettings=(()=>{
 const t=settingsText,icons=['profile','language','time','graphics','photo','help']
 const asset=n=>'img/settings/'+n+'.webp'
 const dialog=document.createElement('dialog')
 dialog.id='settingsBook'
 dialog.setAttribute('aria-labelledby','bookTitle')
 dialog.innerHTML='<div class="binding"><strong id="bookTitle"></strong><button class="bookBack"></button><button class="bookClose"></button><div class="bookBody"></div></div>'
 document.body.append(dialog)
 const body=dialog.querySelector('.bookBody'),back=dialog.querySelector('.bookBack'),close=dialog.querySelector('.bookClose')
 const image=name=>{const im=new Image();im.src=asset(name);im.alt='';return im}
 back.classList.add('cj-back');close.classList.add('cj-close')
 back.setAttribute('aria-label',t[8]);close.setAttribute('aria-label',t[7])
 const opts=['lamps','river','fireflies']
 const pref=k=>'cj.v5.settings.'+k
 function effect(k,on){document.documentElement.classList.toggle('hide-'+k,!on)}
 for(const k of opts)try{effect(k,localStorage.getItem(pref(k))!=='off')}catch{}
 const cover=new Image();cover.src=asset('detail-diary')
 let page=0
 function el(type,text,parent=body){
  const e=document.createElement(type);e.textContent=text;parent.append(e);return e
 }
 function row(label,fn,checked){
  const b=el('button','');b.className='diaryRow'
  el('span',label,b)
  if(checked!==undefined)b.setAttribute('aria-pressed',checked)
  if(checked!==false)b.append(image(checked?'confirm':'next'))
  b.onclick=fn
  return b
 }
 function show(n,focus=0){
  page=n;dialog.classList.toggle('detail',!!n);back.hidden=!n
  dialog.querySelector('strong').textContent=n===7?villageAudio.title:t[n]
  body.replaceChildren();body.scrollTop=0
  if(!n)icons.forEach((name,i)=>{
   const b=el('button','');b.className='jewelTile';b.append(image(name));el('span',t[i+1],b)
   b.onclick=()=>show(i+1)
  })
  if(!n){
   const b=el('button','');b.className='jewelTile soundTile';b.innerHTML=villageAudio.icon;el('span',villageAudio.title,b)
   b.onclick=()=>show(7)
  }
  if(n===7)villageAudio.panel(body)
  if(n===1)couple.editor(body)
  if(n===2){
   el('h3',t[25])
   for(const [code,label] of Object.entries({ko:'\ud55c\uad6d\uc5b4',ja:'日本語',en:'English'})){
    const b=row(label,()=>{if(code===document.documentElement.lang)show(0,1);else switchSettingsLanguage(code)},code===document.documentElement.lang)
    b.lang=code
   }
  }
  if(n===3){
   el('small',t[26])
   document.querySelectorAll('#skyMenu .skyChoices button').forEach((button,i)=>{
    const b=row(button.querySelector('strong').textContent,()=>{button.click();show(3,i)},button.getAttribute('aria-pressed')==='true')
    b.prepend(button.querySelector('.sample').cloneNode(true))
    el('small',button.querySelector('small').textContent,b.querySelector('span'))
   })
  }
  if(n===4)opts.forEach((k,i)=>{
   const on=!document.documentElement.classList.contains('hide-'+k)
   const b=row(t[10+i],()=>{effect(k,!on);try{localStorage.setItem(pref(k),on?'off':'on')}catch{}show(4,i)},on)
   el('small',t[on?13:14],b.querySelector('span'))
  })
  if(n===5){
   const im=image('photo');im.className='bookCamera';body.append(im)
   el('p',t[16]);row(t[15],()=>{
    dialog.close();document.body.classList.add('plazaPhoto')
    const screen=document.createElement('button');screen.id='photoReturn';screen.setAttribute('aria-label',t[27]);document.body.append(screen)
    screen.focus({preventScroll:true})
    screen.onclick=()=>{screen.remove();document.body.classList.remove('plazaPhoto');world.querySelector('.skyButton').focus({preventScroll:true})}
    screen.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')screen.click()}
   })
  }
  if(n===6)row(hanaTour.title,()=>{dialog.close();hanaTour.start()})
  if(n===6)row(welcome.replay,()=>{dialog.close();welcome.start(true)})
  if(n===6)for(let i=17;i<25;i+=2){
   const item=el('details',''),summary=el('summary',t[i],item);summary.append(image('next'));el('p',t[i+1],item)
  }
  const target=body.querySelectorAll('button,summary')[focus]
  if(dialog.open&&target)target.focus({preventScroll:true})
 }
 async function leavePage(exit){
  const form=body.querySelector('#profileForm')
  if(form?.hasChanges()){
   const result=await gameQuestion(form,editCopy[0],'profile')
   if(!result||!form.isConnected)return
   if(result===true){
    form.requestSubmit()
    if(form.hasChanges())return
   }
  }
  if(exit)dialog.close()
  else show(0,page-1)
 }
 back.onclick=()=>leavePage(false)
 close.onclick=()=>leavePage(true)
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.oncancel=e=>{if(page){e.preventDefault();back.click()}}
 dialog.onclick=e=>{if(e.target===dialog)leavePage(true)}
 return ()=>{if(active||wait)reset(false);show(0);dialog.showModal()}
})()
