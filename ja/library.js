const libraryRoom=(()=>{
const root=$('#library'),floor=$('#libraryFloor'),shade=$('#libraryShade'),card=$('#bookSheet'),guest=$('#reader')
const names=couple.byId
let frame,focus,busy=false,urls=[],database
const flags=cjArt.commentFlags()
function clean(){flags.reset();for(const u of urls)URL.revokeObjectURL(u);urls=[]}
function open(){
 root.hidden=false;focus=$('#newPage')
 $('#libraryMode').textContent=names[who]+' · V5.0 · このブラウザにのみ保存'
 guest.src=sprites[who+'back2'].src;guest.style.left='50%';guest.style.top='76%'
 focus.focus({preventScroll:true})
}
async function back(){
 if(busy)return
 if(!shade.hidden){const proceed=keepDraft.leave(card);if(proceed!==true&&!await proceed)return;shade.hidden=true;clean();card.replaceChildren();floor.inert=false;focus.focus({preventScroll:true});return}
 cancelAnimationFrame(frame);root.hidden=true;reset(false);buildings[4].focus({preventScroll:true})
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
 clean();shade.hidden=false;floor.inert=true;card.replaceChildren();card.scrollTop=0
 const line=add('div','','strip');add('strong',title,'',line).id='bookHeading'
 const close=add('button','×','',line);close.setAttribute('aria-label','閉じる');close.onclick=back;close.focus({preventScroll:true})
}
function row(...actions){
 const line=add('div','','act')
 for(const [title,fn,main] of actions)add('button',title,main?'mainAct':'',line).onclick=fn
 return line
}
function db(){
 if(!database)database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('cj.test.v5.library',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('posts',{keyPath:'id'})
  request.onsuccess=()=>{const conn=request.result;conn.onversionchange=()=>{conn.close();database=undefined};resolve(conn)}
  request.onerror=()=>reject(request.error)
 }).catch(error=>{database=undefined;throw error})
 return database
}
async function transact(post,next){
 const conn=await db()
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction('posts',post?'readwrite':'readonly'),store=tx.objectStore('posts')
  const req=post?store.get(post.id):store.getAll()
  req.onsuccess=()=>{
   if(!post)return
   if(req.result?.rev!==post.rev){reject(new Error('思い出が更新されました。本棚から開き直してください。'));tx.abort();return}
   if(next)store.put({...next,rev:(post.rev||0)+1})
   else store.delete(post.id)
  }
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
function warn(text){
 let el=card.querySelector('.error')||add('div','','error')
 el.setAttribute('role','alert');el.textContent=text;el.scrollIntoView({block:'nearest'})
}
function photo(blob,parent,alt){
 const img=add('img','','',parent)
 img.alt=alt;img.loading='lazy'
 if(blob){img.src=URL.createObjectURL(blob);urls.push(img.src)}
 else{img.src=url('icons/history');img.className='icon'}
 return img
}
async function compress(file){
 if(!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error()
 const src=URL.createObjectURL(file),img=new Image()
 try{
  img.src=src;await img.decode()
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const scale=Math.min(1,1440/Math.max(img.naturalWidth,img.naturalHeight))
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
  return await new Promise((ok,fail)=>canvas.toBlob(v=>v?ok(v):fail(Error()),'image/jpeg',.86))
 }finally{URL.revokeObjectURL(src)}
}
function talk(){
 villageAudio.npc(6)
 sheet('シオリ · 司書')
 const line=add('div','','speaker'),img=add('img','','',line)
 img.src=url('shiori');img.alt='シオリ'
 add('div',names[who]+'、ようこそ！ 今日はふたりの物語に、どんな一ページを加えましょうか？','',line)
 row(['思い出を書く',()=>edit(),true])
}
async function browse(id,focusId){
 if(!focusId)villageAudio.at(25)
 sheet('ふたりの本棚')
 const loading=add('small','本棚を開いています…');loading.dataset.medal='waiting'
 try{
  const all=await transact()
  if(!card.contains(loading))return
  const found=all.find(x=>x.id===id)
  if(found)return read(found)
  loading.remove()
  if(!all.length){
   const empty=add('div','','empty')
   cjArt.empty(empty,'shiori-library','最初の思い出を残してみませんか？')
   row(['シオリと話す',()=>{talk();card.backStep=()=>browse()},true])
  }else{
   add('small','思い出 '+all.length+'件 · 新しい順')
   for(const post of all.sort((a,b)=>b.at-a.at)){
    const btn=add('button','','page '+post.actor)
    photo(post.photo,btn,'')
    const box=add('div','','',btn)
    add('small',cjArt.dateText(post.when)+' · '+names[post.actor],'',box)
    add('strong',post.title,'',box)
    add('div',post.body,'excerpt',box)
    add('small','♥ '+post.hearts.length+'　コメント '+post.comments.length,'',box)
    const count=flags.get(who,post).size
    if(count)add('small','新着コメント '+count+'件','',box).dataset.medal='unread'
    btn.onclick=()=>{villageAudio.at(26);if(post.actor!==who)globalThis.cjGrowth?.action('read',post.id);read(post)};if(post.id===focusId)btn.focus()
   }
  }
 }catch{if(card.contains(loading))loading.dataset.medal='attention',loading.textContent='ブラウザの保存領域を開けません。保存の許可を確認してください。'}
}
async function save(post,next,anchor){
 if(busy)return
 busy=true;card.inert=true
 try{
  await transact(post,next);globalThis.cjGrowth?.book(post,next,anchor)
  if(next){if(anchor==='heart')villageAudio.pair(18);else villageAudio.at(anchor?29:28)}
  flags.saved(post,next)
  keepDraft.clear(card)
  if(!next)return await browse()
  read({...next,rev:(post.rev||0)+1},anchor)
 }catch(e){warn(e?.message?.startsWith('思い出が')?e.message:'保存できませんでした。ブラウザの保存設定と空き容量を確認してください。')}
 finally{busy=false;card.inert=false}
}
function buttons(parent,...actions){
 const box=add('div','','mini',parent)
 for(const [label,fn,style] of actions)add('button',label,style||'',box).onclick=fn
 return box
}
function read(post,anchor){
 sheet('Love History');card.backStep=()=>browse(null,post.id)
 row(['本棚へ',()=>browse()])
 add('small',cjArt.dateText(post.when)+' · '+names[post.actor]+(post.edited?' · 編集済み':''))
 add('strong',post.title)
 if(post.photo)photo(post.photo,card,post.title).className='photo'
 add('div',post.body,'story')
 if(post.actor===who)buttons(card,['思い出を編集',()=>edit(post)],['思い出を削除',()=>remove(post)])
 const liked=post.hearts.includes(who)
 const heart=()=>save(post,{...post,hearts:liked?post.hearts.filter(v=>v!==who):[...post.hearts,who]},'heart')
 const bar=buttons(card,['♥ '+post.hearts.length,heart,liked?'like':''],['コメントする',()=>comment(post),'mainAct'])
 bar.firstChild.setAttribute('aria-label',liked?'いいねを取り消す':'いいね');bar.firstChild.setAttribute('aria-pressed',String(liked))
 if(post.hearts.length)add('small',post.hearts.map(a=>names[a]).join(' · ')+' がいいねしました')
 add('strong','コメント '+post.comments.length)
 let target=anchor==='heart'?bar:null
 function render(v){
  const el=add('div','','comment'+(v.parent?' reply':''))
  if(anchor===v.id)target=el
  const meta=add('small',names[v.actor]+' · '+cjArt.timestamp(v.at,true)+' JST'+(v.edited?' · 編集済み':''),'',el)
  flags.show(post,who,card,meta,v)
  add('div',v.text,'story',el)
  let acts=[]
  if(!v.parent)acts.push(['返信',()=>comment(post,null,v)])
  if(v.actor===who)acts.push(['編集',()=>comment(post,v)],['削除',()=>remove(post,v)])
  if(acts.length)buttons(el,...acts)
 }
 for(let v of post.comments.filter(c=>!c.parent)){
  render(v);post.comments.filter(c=>c.parent===v.id).forEach(render)
 }
 if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'nearest'}))
}
function field(label,type,val,limit){
 const wrap=add('label',label),el=add(type==='area'?'textarea':'input','','',wrap)
 if(type==='area')el.rows=4;else el.type=type
 if(limit)el.maxLength=limit
 if(val)el.value=val
 return el
}
function edit(post){
 if(post&&post.actor!==who)return
 sheet(post?'思い出を編集':'思い出を書く')
 const title=field('タイトル','text',post?.title,80)
 const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10)
 const date=field('思い出の日付','date',post?.when||today)
 const body=field('ふたりの物語','area',post?.body,3000)
 const preview=add('div'),file=field(post?.photo?'写真を変更':'写真を追加','file')
 file.accept='image/jpeg,image/png,image/webp'
 let image=post?.photo||null,loading=false,photoDraft=null
 const pending=keepDraft.bind(card,'memory.'+(post?.id||'new'),[title,date,body],()=>photoDraft)
 cjArt.picker(date)
 photoDraft=pending.state||null
 if(photoDraft==='remove')image=null
 else if(typeof photoDraft==='string'&&photoDraft.startsWith('data:image/jpeg;base64,')){
  try{image=new Blob([Uint8Array.from(atob(photoDraft.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/jpeg'})}catch{}
 }
 function show(){
  preview.replaceChildren()
  if(!image)return
  photo(image,preview,'写真のプレビュー').className='photo'
  add('button','写真を外す','remove',preview).onclick=()=>{image=null;file.value='';photoDraft=post?.photo?'remove':null;pending.save();show()}
 }
 show()
 file.onchange=async()=>{
  const raw=file.files[0];if(!raw)return
  loading=true;busy=true;file.disabled=true;preview.inert=true
  try{
   const blob=await compress(raw)
   if(!card.contains(file))return
   photoDraft=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})
   image=blob;pending.save();villageAudio.at(27);show();card.querySelector('.error')?.remove()
  }catch{if(card.contains(file)){file.value='';warn('写真を開けませんでした。JPG、PNG、WebPを選んでください。')}}
  finally{file.disabled=false;preview.inert=false;loading=false;busy=false}
 }
 add('small','写真と文章はこのブラウザにだけ保存されます。')
 row(['キャンセル',async()=>{if(!loading&&await pending.leave())post?read(post):talk()}],['保存',()=>{
  if(loading)return warn('写真を読み込んでいます。')
  if(!title.value.trim()||!date.value||!body.value.trim())return warn('タイトル、日付、本文を入力してください。')
  const original=post||{id:crypto.randomUUID(),actor:who,at:Date.now(),comments:[],hearts:[]}
  save(original,{...original,title:title.value.trim(),when:date.value,body:body.value.trim(),photo:image,edited:!!post})
 },true])
}
function comment(post,v,parent){
 if(v&&v.actor!==who)return
 sheet(v?'コメントを編集':parent?'返信を書く':'コメントする')
 add('strong',post.title)
 if(parent)add('div',names[parent.actor]+' · '+parent.text,'story')
 const text=field('本文','area',v?.text,500)
 const pending=keepDraft.bind(card,'comment.'+post.id+'.'+(v?.id||'reply.'+(parent?.id||'root')),[text])
 row(['キャンセル',async()=>{if(await pending.leave())read(post,v?.id||parent?.id)}],['保存',()=>{
  if(!text.value.trim())return warn('内容を入力してください。')
  if(!v&&post.comments.length>=200)return warn('ひとつの思い出に残せるコメントと返信は合計200件までです。')
  const item=v?{...v,edited:true}:{id:crypto.randomUUID(),actor:who,at:Date.now(),parent:parent?.id||null}
  item.text=text.value.trim()
  save(post,{...post,comments:v?post.comments.map(c=>c.id===v.id?item:c):[...post.comments,item]},item.id)
 },true])
}
function remove(post,v){
 if((v||post).actor!==who)return
 sheet(v?'コメントを削除':'思い出を削除');card.backStep=()=>{if(!busy)read(post,v?.id)}
 add('div',v?v.text:post.title,'story')
 add('small',v?'コメントを削除しますか？返信は独立したコメントとして残ります。':'写真とコメントも削除されます。削除した思い出は元に戻せません。')
 row(['キャンセル',()=>read(post,v?.id)],['削除する',()=>{
  const comments=v?post.comments.filter(c=>c.id!==v.id).map(c=>c.parent===v.id?{...c,parent:null}:c):[]
  save(post,v?{...post,comments}:null)
 },true]).lastChild.className='danger'
}
walk('#shiori',44,65,talk);walk('#bookcase',68,62,()=>browse())
walk('#newPage',44,65,()=>edit());walk('#browse',68,62,()=>browse())
$('#libraryExit').onclick=back
shade.onclick=e=>{if(e.target===shade&&!card.querySelector('textarea'))back()}
return {open,back}
})()
