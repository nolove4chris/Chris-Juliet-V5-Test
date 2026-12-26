const towerRoom=(()=>{
const capsuleColors=[
 ['#ffd2e0','#ee799e','#ad436e'],['#d9edff','#7cb6eb','#426fa9'],
 ['#ece0ff','#b59ae6','#7755ab'],['#fff0c8','#f3ba55','#ae6929'],
 ['#cdf6e8','#63c9ae','#328575'],['#ffe1ce','#f79577','#b45741'],
 ['#ffdbef','#e48ec7','#a74a91'],['#dbe2ff','#91a2ea','#535fa4']
]
function capsulePalette(id){return capsuleColors[(parseInt(id.slice(0,8),16)>>>0)%capsuleColors.length]}
function capsulePicture(id,opened,key){
 const [light,mid,dark]=capsulePalette(id),uid='pod'+key
 const heart='<path d="M0 9C-20 -3 -7 -15 0 -7C7 -15 20 -3 0 9Z" fill="'+dark+'"/>'
 const lid=`<g><path d="M-24 0V-15A24 24 0 0 1 24 -15V0Z" fill="url(#${uid}lid)" stroke="${dark}" stroke-width="1.3"/><path d="M-16 -17Q-15 -27 -6 -31" stroke="white" opacity=".78" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-23 -5H23" stroke="white" opacity=".45" stroke-width="2"/></g>`
 const base=`<path d="M-24 0V16A24 24 0 0 0 24 16V0Z" fill="url(#${uid}base)" stroke="${dark}" stroke-width="1.3"/><path d="M-17 9V15" stroke="white" stroke-width="4" stroke-linecap="round"/>`
 return `<svg class="pod-art" viewBox="0 0 140 108" aria-hidden="true">
 <defs><linearGradient id="${uid}lid" x2="1" y2=".25"><stop stop-color="${mid}"/><stop offset=".3" stop-color="${light}"/><stop offset=".85" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <linearGradient id="${uid}base" x2="1" y2=".2"><stop stop-color="${light}"/><stop offset=".4" stop-color="#fffdf9"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
 <ellipse cx="70" cy="96" rx="40" ry="5" fill="${dark}" opacity=".12"/>
 <g fill="${mid}"><path d="M23 26l2 7 6 2-6 2-2 7-2-7-6-2 6-2zM116 48l1.6 5 5 2-5 1.5-1.6 6-2-6-5-1.5 5-2Z"/><circle cx="105" cy="24" r="2.3"/></g>
 ${opened?`<g transform="translate(96 81) rotate(54) scale(.82)">${lid}<ellipse rx="24" ry="5" fill="${dark}"/><ellipse rx="20" ry="3" fill="${light}"/></g>
 <g transform="translate(51 55)">${base}<ellipse rx="24" ry="6" fill="${dark}"/>
 <g transform="rotate(-9)"><rect x="-18" y="-33" width="36" height="36" rx="4" fill="#fffdf7" stroke="${mid}" stroke-width="1.5"/><path d="M-11 -10H11M-11 -5H6" stroke="${mid}" stroke-width="2" stroke-linecap="round"/><g transform="translate(0 -21) scale(.64)">${heart}</g></g>
 <path d="M-24 0Q0 12 24 0" fill="none" stroke="${mid}" stroke-width="3"/></g>`:`<g transform="translate(70 52) rotate(34)">${base}${lid}<rect x="-25" y="-2" width="50" height="5" rx="2.5" fill="${light}" stroke="${dark}" stroke-width="1.2"/><g transform="translate(0 17) scale(.72)">${heart}</g></g>`}
 </svg>`
}
const root=$('#tower'),floor=$('#towerFloor'),shade=$('#towerShade'),card=$('#podSheet'),guest=$('#traveller')
const prefix='cj.test.v5.capsule.',names=couple.byId
const date=t=>cjArt.timestamp(t,true)
let frame,focus,interval,view='',selected='',available=true
function items(){
 const rows=[]
 try{
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(prefix))continue
   let c;try{c=JSON.parse(localStorage.getItem(key))}catch{continue}
   if(c&&Number.isFinite(c.when)&&Number.isFinite(c.created)&&c.id===key.slice(prefix.length)&&typeof c.title==='string'&&typeof c.body==='string'&&names[c.from]&&names[c.to])rows.push(c)
  }
  available=true
 }catch{available=false}
 return rows.sort((a,b)=>b.created-a.created)
}
function hint(rows){
 const count=rows.filter(c=>Date.now()>=c.when).length
 $('#towerHint').textContent=!available?'Check browser storage permissions':rows.length?'Open '+count+' · Waiting '+(rows.length-count)+'':'Tap Mio or the big clock'
}
function open(shortcut=null){
 root.hidden=false;focus=$('#startPod')
 $('#towerMode').textContent=names[who]+' · V5.0 · Saved in this browser'
 guest.src=sprites[who+'back2'].src;guest.style.left='50%';guest.style.top='76%'
 hint(items());interval=setInterval(tick,1000);focus.focus({preventScroll:true})
 if(shortcut){focus=$('#seePods');shelf()}
}
async function back(){
 if(!shade.hidden){const proceed=keepDraft.leave(card);if(proceed!==true&&!await proceed)return;shade.hidden=true;view='';card.replaceChildren();floor.inert=false;focus.focus({preventScroll:true});return}
 cancelAnimationFrame(frame);clearInterval(interval);root.hidden=true;reset(false);buildings[2].focus({preventScroll:true})
}
function walk(id,x,y,action){
 $(id).onclick=e=>{
  focus=e.currentTarget;cancelAnimationFrame(frame)
  const sx=parseFloat(guest.style.left),sy=parseFloat(guest.style.top),start=performance.now()
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(100,Math.hypot(x-sx,2*(y-sy))*18)
  function step(t){
 villageAudio.step(15);
   let k=Math.min(1,Math.max(0,(t-start)/duration))
   guest.style.left=sx+(x-sx)*k+'%';guest.style.top=sy+(y-sy)*k+'%'
   let dir=Math.abs(x-sx)<11?'back':x>sx?'right':'left'
   guest.src=sprites[who+(k===1?'back2':dir+(1+Math.floor(k*duration/110)%4))].src
   if(k<1)frame=requestAnimationFrame(step);else action()
  }
  frame=requestAnimationFrame(step)
 }
}
function add(tag,text='',cls='',parent=card){
 const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el
}
function sheet(mode,title){
 card.backStep=null;view=mode;shade.hidden=false;floor.inert=true;card.replaceChildren();card.scrollTop=0
 const line=add('div','','strip');add('strong',title,'',line).id='podHeading'
 const close=add('button','×','',line);close.setAttribute('aria-label','Close');close.onclick=back;close.focus({preventScroll:true})
}
function row(...actions){
 const line=add('div','','act')
 for(const [title,fn,main] of actions)add('button',title,main?'mainAct':'',line).onclick=fn
 return line
}
function talk(){
 villageAudio.npc(5)
 sheet('talk','Mio · Clock Keeper')
 const line=add('div','','speaker'),img=add('img','','',line)
 img.src=url('mio');img.alt='Mio'
 add('div',names[who]+', welcome! Tuck a little of today into a capsule. It’ll open at the time you two choose.','',line)
 row(['Our capsules',shelf],['New capsule',write,true])
}
function localDate(d){
 return new Date(+d+32400000).toISOString().slice(0,16)
}
function write(){
 villageAudio.at(19);
 const parent=view
 sheet('form','New capsule')
 const other=who==='chris'?'juliet':'chris'
 const draft={title:'',body:'',when:''}
 function field(label,tag,k,type,limit){
  let box=add('label',label),el=add(tag,'','',box)
  if(type)el.type=type
  if(limit)el.maxLength=limit
  el.value=draft[k];el.oninput=()=>{draft[k]=el.value}
  return el
 }
 const title=field('Title','input','title','text',80)
 title.placeholder='Our first summer'
 const body=field('A message for the future','textarea','body',null,3000)
 body.rows=4;body.placeholder=names[other]+', here’s what I want you to know…'
 const when=field('Opens · Tokyo (JST)','input','when','datetime-local')
 let selected=null
 const pending=keepDraft.bind(card,'capsule',[title,body,when],()=>selected)
 const modes=['tomorrow','hundred','custom']
 selected=when.value?(modes.includes(pending.state)?pending.state:'custom'):null
 if(parent==='talk'||parent==='shelf')card.backStep=async()=>{if(await pending.leave())parent==='talk'?talk():shelf()}
 when.min=localDate(new Date())
 const picker=cjArt.picker(when,{commit:value=>{
  selected=value?'custom':null;if(value)villageAudio.at(21)
 }})
 const quick=row(['Tomorrow',()=>choose(1)],['100 days',()=>choose(100)],['Custom',()=>picker.trigger.click()])
 quick.classList.add('quick')
 function update(){
  picker.paint()
  Array.from(quick.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(modes[i]===selected)))
 }
 function choose(days){
 villageAudio.at(21);
  selected=days===1?'tomorrow':'hundred'
  when.value=draft.when=localDate(new Date(Date.now()+days*86400000))
  pending.save();update()
 }
 when.addEventListener('input',update)
 update()
 const details=add('details','','pod-help')
 add('summary','Storage & privacy','',details)
 add('small','Only in this browser. Avoid sensitive details.','',details)
 const err=add('small');err.setAttribute('role','alert')
 row(['Capsules',async()=>{if(await pending.leave())shelf()}],['Create capsule',()=>{
  const now=Date.now(),until=when.value?Date.parse(when.value+'+09:00'):NaN
  if(!title.value.trim()||!body.value.trim()){err.textContent='Add a title and a message.';return}
  if(!Number.isFinite(until)||until<=now){err.textContent='Pick a time in the future.';return}
  const c={id:crypto.randomUUID(),created:now,quick:false,when:until,title:title.value.trim(),body:body.value.trim(),from:who,to:other}
  try{localStorage.setItem(prefix+c.id,JSON.stringify(c))}
  catch{err.textContent='Couldn’t save. Check browser permissions and available space.';return}
  globalThis.cjGrowth?.action('capsule',c.id);pending.clear();shelf(true);villageAudio.at(20)
 },true])
}
function left(when){
 const s=Math.ceil((when-Date.now())/1000)
 if(s<=0)return 'Your capsule is ready'
 return (s>=86400?Math.floor(s/86400)+'d ': '')+(s>=3600?Math.floor(s/3600)%24+'h ':'')+(s>=60?Math.floor(s/60)%60+'m ':'')+s%60+'s to go'
}
function shelf(created=false){
 const all=items();hint(all);sheet('shelf','Our capsules · '+all.length)
 if(created===true)add('div','Your message is tucked away.','success').setAttribute('role','status')
 const actions=row(['Talk to Mio',talk],['New capsule',write,true])
 if(!available){add('small','Storage is unavailable in this browser.');return}
 if(!all.length){cjArt.empty(add('div','','message'),'mio-tower','Leave a note for your future selves.');card.append(actions);return}
 add('small','Times are shown in Tokyo time (JST). Tap an open capsule to read it.')
 const grid=add('div','','shelf')
 all.forEach((c,i)=>{
  const button=add('button','','pod',grid)
  button.style.setProperty('--tint',capsulePalette(c.id)[0])
  button.dataset.when=c.when;button.dataset.index=i;button.dataset.id=c.id
  const opened=Date.now()>=c.when
  button.innerHTML=capsulePicture(c.id,opened,i)
  button.classList.toggle('opened',opened);button.classList.toggle('newPod',c.to===who&&!c.readAt)
  add('b',c.title,'',button);add('small',names[c.from]+' → '+names[c.to],'',button)
  add('small',date(c.when),'',button)
  add('span',opened?(c.to===who&&!c.readAt?'New message ›':'Read message ›'):'Upcoming','',button)
  button.onclick=()=>detail(c.id)
 })
}
function detail(id){
 const c=items().find(row=>row.id===id)
 if(!c)return shelf()
 selected=id
 const opened=Date.now()>=c.when
 sheet(opened?'read':'wait',opened?'Open capsule':'Sealed capsule')
 add('div','','detail').innerHTML=capsulePicture(id,opened,'single')
 add('strong',c.title);add('small',names[c.from]+' → '+names[c.to]+' · '+date(c.when))
 if(opened){
  add('div',c.body,'message');villageAudio.capsule(c.to===who&&!c.readAt)
  if(c.to===who&&!c.readAt){
   try{localStorage.setItem(prefix+c.id,JSON.stringify({...c,readAt:Date.now()}));if(!c.quick&&c.when-c.created!==10000)globalThis.cjGrowth?.action('unseal',c.id)}
   catch{add('small','Couldn’t mark this as read.')}
  }
 }
 else add('div',left(c.when),'message').id='podCountdown'
 row(['Back to capsules',shelf,true])
}
function tick(){
 if(root.hidden||document.hidden)return
 const now=Date.now(),all=items()
 if(view==='shelf'){
  for(const b of card.querySelectorAll('.pod')){
   const opened=now>=Number(b.dataset.when)
   if(opened===b.classList.contains('opened'))continue
   if(opened)villageAudio.at(22)
   b.classList.toggle('opened',opened)
   b.querySelector('svg').remove()
   b.insertAdjacentHTML('afterbegin',capsulePicture(b.dataset.id,opened,b.dataset.index))
   const c=all.find(x=>x.id===b.dataset.id)
   b.classList.toggle('newPod',c?.to===who&&!c.readAt)
   b.querySelector('span').textContent=opened?(c?.to===who&&!c.readAt?'New message ›':'Read message ›'):'Upcoming'
  }
 }
 hint(all)
 if(view==='wait'||view==='read'){
  const c=all.find(x=>x.id===selected)
  if(!c)return shelf()
  if(view==='wait'&&now>=c.when){villageAudio.at(22);return shelf()}
  if(view==='read'&&now<c.when)return detail(c.id)
  if(view==='wait')$('#podCountdown').textContent=left(c.when)
 }
}
walk('#mio',43,65,talk);walk('#dial',68,60,shelf)
walk('#startPod',43,65,write);walk('#seePods',68,60,shelf)
$('#towerExit').onclick=back
shade.onclick=e=>{if(e.target===shade)back()}
document.addEventListener('visibilitychange',tick)
window.addEventListener('storage',e=>{if(!root.hidden&&(!e.key||e.key.startsWith(prefix))){if(view==='shelf')shelf();else tick()}})
function summary(){
 const received=items().filter(c=>c.to===who),now=Date.now()
 if(!available)throw Error()
 const later=received.filter(c=>c.when>now)
 return {unread:received.filter(c=>c.when<=now&&!c.readAt).length,waiting:later.length,next:later.reduce((a,c)=>Math.min(a,c.when),Infinity)}
}
return {open,back,summary}
})()
