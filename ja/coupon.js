const couponRoom=(()=>{
const root=$('#boutique'),floor=$('#boutiqueFloor'),shade=$('#boutiqueShade'),card=$('#couponSheet'),guest=$('#shopper')
const names=couple.byId
let frame,focus,busy=false
function open(shortcut=null){
 root.hidden=false;focus=$('#newTicket')
 $('#boutiqueMode').textContent=names[who]+' · V5.0 · このブラウザにのみ保存'
 guest.src=sprites[who+'back2'].src;guest.style.left='50%';guest.style.top='76%'
 focus.focus({preventScroll:true})
 if(shortcut){focus=$('#myTickets');display()}
}
async function back(){
 if(busy)return
 if(!shade.hidden){const proceed=keepDraft.leave(card);if(proceed!==true&&!await proceed)return;shade.hidden=true;card.replaceChildren();floor.inert=false;focus.focus({preventScroll:true});return}
 cancelAnimationFrame(frame);root.hidden=true;reset(false);buildings[9].focus({preventScroll:true})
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
function sheet(title){
 card.backStep=null
 shade.hidden=false;floor.inert=true;card.replaceChildren();card.scrollTop=0
 const line=add('div','','strip');add('strong',title,'',line).id='couponHeading'
 const close=add('button','×','',line);close.setAttribute('aria-label','閉じる');close.onclick=back;close.focus({preventScroll:true})
}
function row(...actions){
 const line=add('div','','act')
 for(const [title,fn,main] of actions)add('button',title,main?'mainAct':'',line).onclick=fn
 return line
}
const partner=()=>who==='chris'?'juliet':'chris'
const day=(offset=0,t=Date.now())=>new Date(t+32400000+offset*86400000).toISOString().slice(0,10)
const status=c=>c.used?1:c.until<day()?2:0
const tabs=['使用可能','使用済み','期限切れ']
function transact(mode,work,done){
 if(busy)return
 busy=true
 function fail(message){
  busy=false
  const warning=card.querySelector('.error')||add('small','','error')
  warning.textContent=message||'空き容量を確認して、もう一度お試しください。'
  warning.scrollIntoView({block:'nearest'})
 }
 try{
  const req=indexedDB.open('cj-v5-love-coupons',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('tickets',{keyPath:'id',autoIncrement:true})
  let blocked=false
  req.onerror=()=>{if(!blocked)fail()}
  req.onblocked=()=>{blocked=true;fail('別のタブでクーポンを開いています。そのタブを閉じて、もう一度お試しください。')}
  req.onsuccess=()=>{
   const db=req.result
   if(blocked){db.close();return}
   let tx;try{tx=db.transaction('tickets',mode)}catch{db.close();fail();return}
   let result,error
   tx.onabort=()=>{db.close();fail(error)}
   tx.oncomplete=()=>{db.close();busy=false;done(result)}
   try{work(tx.objectStore('tickets'),v=>result=v,msg=>{error=msg;tx.abort()})}catch{tx.abort()}
  }
 }catch{fail()}
}
function talk(fromTab){
 villageAudio.npc(7)
 sheet('ココ · クーポン屋')
 const line=add('div','','speaker')
 add('img','','',line).src='img/hana.webp'
 add('div',names[partner()]+'にどんな約束を贈る？ ちょっとした約束もクーポンになるよ。','',line)
 function field(title,max,type='text'){
  const input=add(type==='memo'?'textarea':'input','','',add('label',title))
  if(type!=='memo')input.type=type
  if(max)input.maxLength=max
  return input
 }
 const name=field('クーポン名',80),detail=field('約束の内容（任意）',500,'memo'),until=field('有効期限',0,'date')
 name.placeholder='例）お願いをひとつ叶える券'
 detail.placeholder='いつ、どうやって使えるか書いてね。'
 until.min=day();until.value=day(30)
 const pending=keepDraft.bind(card,'coupon',[name,detail,until])
 const expiry=cjArt.picker(until)
 name.addEventListener('input',()=>villageAudio.at(30),{once:true})
 if(Number.isInteger(fromTab))card.backStep=async()=>{if(!busy&&await pending.leave())display(fromTab)}
 const quick=add('div','','mini')
 for(const n of [7,30,90])add('button',n+'日','',quick).onclick=()=>{until.value=day(n);expiry.paint();pending.save()}
 add('small','選んだ日の23時59分まで · 東京時間')
 const error=add('small','','error');error.role='alert'
 row(['クーポンを贈る',()=>{
  if(!name.value.trim()){error.textContent='クーポン名を入力してください。';name.focus();return}
  if(!until.value||until.value<day()||until.value.length!==10){error.textContent='今日以降の日付を選んでください。';expiry.trigger.focus();return}
  const c={from:who,to:partner(),title:name.value.trim(),memo:detail.value.trim(),until:until.value,used:null}
  transact('readwrite',store=>store.add(c),()=>{
   globalThis.cjGrowth?.action('gift');villageAudio.at(31,32)
   pending.clear();sheet('プレゼントしました');card.querySelector('.strip').classList.add('cj-ok');ticket(c)
   add('small',names[c.to]+'の棚に届けたよ。このブラウザで村に戻って、相手のキャラクターに切り替えると確認できるよ。')
   row(['の確認',back,true])
  })
 },true])
}
function ticket(c){
 const box=add('article','','ticket')
 add('small',names[c.from]+'  ♥  '+names[c.to],'',box)
 add('strong',c.title,'',box)
 if(c.memo)add('p',c.memo,'',box)
 const foot=add('footer','','',box)
 add('small',cjArt.dateText(c.until)+'まで · '+tabs[status(c)],'',foot).dataset.medal=status(c)===0?(c.until<=day(2)?'waiting':'unlocked'):''
 if(!status(c)&&c.until<=day(2))add('small',c.until===day()?'本日まで':'まもなく期限切れ','soon',foot)
 if(c.used)add('small',cjArt.timestamp(c.used)+' 使用 · 東京時間','',foot)
 return box
}
function display(tab=0,restoreFocus=false){
 sheet('届いたクーポン · '+names[who])
 transact('readonly',(store,set)=>store.getAll().onsuccess=e=>set(e.target.result.filter(c=>c.to===who).reverse()),items=>{
  const bar=row(...tabs.map((label,i)=>[label,()=>display(i,true),i===tab]))
  bar.classList.add('tabs')
  Array.from(bar.children).forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===tab))
   add('span',String(items.filter(c=>status(c)===i).length),'tab-count',b)
   if(i===tab&&restoreFocus)b.focus({preventScroll:true})
  })
  const list=items.filter(c=>status(c)===tab)
  if(!restoreFocus&&!tab&&list.length)villageAudio.received(list)
  if(!list.length){
   const empty=add('div','','empty')
   cjArt.empty(empty,'coco-coupon')
   add('div',['まだ使えるクーポンがありません。','使用済みのクーポンはありません。','期限切れのクーポンはありません。'][tab],'',empty)
   row(['ココと話す',()=>talk(tab),true])
  }
  for(const c of list){
   const box=ticket(c)
   if(!tab)add('button','クーポンを使う','mainAct',box).onclick=()=>redeem(c)
  }
 })
}
function redeem(c){
 sheet('クーポンを使いますか？');card.backStep=()=>{if(!busy)display()};ticket(c)
 add('small','一度使うと元に戻せません。')
 row(['キャンセル',()=>display()],['使う',()=>{
  transact('readwrite',(store,set,abort)=>{
   store.get(c.id).onsuccess=e=>{
    const fresh=e.target.result
    if(!fresh||fresh.to!==who||status(fresh)!==0)return abort('使用済みか、期限が切れています。')
    fresh.used=Date.now();store.put(fresh);set(fresh)
   }
  },used=>{globalThis.cjGrowth?.action('redeem',String(used.id),used.from);villageAudio.at(34);sheet('クーポンを使いました');card.querySelector('.strip').classList.add('cj-ok');ticket(used);row(['使用履歴を見る',()=>display(1),true])})
 },true])
}
walk('#hana',43,65,talk);walk('#cabinet',68,62,()=>display())
walk('#newTicket',43,65,talk);walk('#myTickets',68,62,()=>display())
$('#boutiqueExit').onclick=back
shade.onclick=e=>{if(e.target===shade&&!card.querySelector('textarea'))back()}
function usable(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('cj-v5-love-coupons',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('tickets',{keyPath:'id',autoIncrement:true})
  request.onerror=request.onblocked=()=>reject()
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('tickets','readonly')
   tx.onabort=()=>reject()
   tx.objectStore('tickets').getAll().onsuccess=e=>resolve(e.target.result.filter(c=>c.to===who&&!status(c)).map(c=>c.id))
   db.close()
  }
 })
}
return {open,back,usable}
})()
