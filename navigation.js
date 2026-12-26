// One back entry while inside the game. Never intercept Back on the plaza.
;(()=>{
 const shop=$('.lsCover')
 shop.setAttribute('role','dialog')
 shop.setAttribute('aria-modal','true')
 shop.setAttribute('aria-label',uxText[15])
 const overlays=['#shade','#postShade','#towerShade','#lawShade','#libraryShade','#boutiqueShade',
  '#gModal','#hModal','#photoBox','.lsCover','#bulletin','#room'].map(s=>$(s))
 const popup=()=>overlays.find(el=>!el.hidden)
 const native=()=>document.querySelector('dialog.cj-date[open]')||document.querySelector('dialog.cj-question[open]')||document.querySelector('dialog[open]')
 const layer=()=>native()||popup()
 const controls='button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],summary,[tabindex="0"]'
 const available=el=>el&&!el.closest('[hidden],[inert]')&&el.getClientRects().length&&!el.disabled
 const buttons=box=>Array.from(box.querySelectorAll(controls)).filter(available)
 const focus=el=>el?.focus({preventScroll:true})
 let previous=null,opener=null,trigger=null
 const suspended=[]
 document.addEventListener('click',e=>{
  if(!layer())trigger=e.target.closest('button')
 },true)
 function confine(){
  const box=popup()
  if(previous!==box){
   for(const el of suspended.splice(0))el.inert=false
   if(previous&&!box&&!native()&&available(opener))focus(opener)
   previous=box;opener=null
   if(box){
    if(trigger?.isConnected&&!box.contains(trigger)&&trigger.closest('section')===box.closest('section')&&box!==$('#bulletin'))opener=trigger
    trigger=null
    // Existing room code owns the stage and nav. Only restore siblings we disabled.
    for(let child=box;child.parentElement&&child!==document.body;child=child.parentElement){
     for(const el of child.parentElement.children){
      if(el!==child&&!el.inert&&!el.hidden&&!el.matches('dialog,script,style,link')&&
        (el.matches(controls)||el.querySelector(controls))){
       el.inert=true;suspended.push(el)
      }
     }
    }
   }
  }
  if(box&&!native()&&!box.contains(document.activeElement))focus(buttons(box)[0])
 }
 document.addEventListener('focusin',e=>{
  const box=layer()
  if(box&&!box.contains(e.target))focus(buttons(box)[0])
 },true)
 function goBack(){
  const modal=native()
  if(modal){
   if(modal.dispatchEvent(new Event('cancel',{cancelable:true}))&&modal.open)modal.close()
   return
  }
  if($('#photoReturn'))return $('#photoReturn').click()
  const card=popup()?.querySelector('[role=dialog]')
  if(card?.backStep)return card.backStep()
  if(!$('#shade').hidden&&$('#deal'))return $('#cancel').click()
  if(!$('#postShade').hidden&&$('#letter .page'))return $('#letter .options button').click()
  if(!$('#towerShade').hidden&&$('#podSheet .detail'))return $('#podSheet .act button').click()
  if(!$('#libraryShade').hidden&&$('#bookSheet textarea'))return $('#bookSheet > .act button').click()
  if(!$('#lawShade').hidden&&$('#fileCard textarea'))return $('#fileCard > .act button').click()
  return backInGame()
 }
 document.addEventListener('keydown',e=>{
  if(e.isComposing)return
  if(e.key==='Escape'&&!native()&&!$('#photoReturn')){
   e.preventDefault();e.stopPropagation()
   if(!e.repeat)goBack()
   return
  }
  if(e.key!=='Tab')return
  const box=layer()
  if(!box)return
  const list=buttons(box),first=list[0],last=list.at(-1)
  if(!list.includes(document.activeElement)||document.activeElement===(e.shiftKey?first:last)){
   e.preventDefault();focus(e.shiftKey?last:first)
  }
 },true)

 const inside=()=>!!(world.inert||active||wait||native()||popup()||$('#photoReturn'))
 const marker='cjBack74'
 let removing=false
 function sync(){
  if(removing)return
  try{
   if(inside()){
    if(!history.state?.[marker])history.pushState({...history.state,[marker]:true},'')
   }else if(history.state?.[marker]){
    removing=true
    history.back()
   }
  }catch{removing=false}
 }
 window.addEventListener('popstate',()=>{
  if(removing){removing=false;sync();return}
  if(inside()){
   if(!history.state?.[marker])goBack()
   sync()
  }else if(history.state?.[marker])sync()
 })
 const changes=new MutationObserver(()=>{confine();sync()})
 for(const el of overlays)changes.observe(el,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true})
 changes.observe(world,{attributes:true,attributeFilter:['inert']})
 changes.observe(document.body,{childList:true})
 for(const d of document.querySelectorAll('dialog'))changes.observe(d,{attributes:true,attributeFilter:['open']})
 document.addEventListener('click',()=>queueMicrotask(sync),true)
 window.addEventListener('pageshow',sync)
 confine();sync()
})()
