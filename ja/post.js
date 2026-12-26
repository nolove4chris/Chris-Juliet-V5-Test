const postOffice=(()=>{
 const post=$('#post'),floor=$('#postal'),visitor=$('#visitor'),shade=$('#postShade'),panel=$('#letter')
 const names=couple.byId,prefix='cj.test.v5.mail.'
 let frame,lastButton,available=true
 const other=()=>who==='chris'?'juliet':'chris'
 function inbox(){
  const result=[]
  try{
   for(let key of Object.keys(localStorage)){
    if(!key.startsWith(prefix+who+'.'))continue
    let item;try{item=JSON.parse(localStorage.getItem(key))}catch{continue}
    if(item?.from===other()&&typeof item.body==='string'&&Number.isFinite(item.sent))result.push({...item,key})
   }
   available=true
  }catch{available=false}
  return result.sort((a,b)=>b.sent-a.sent)
 }
 function refresh(){
  const n=inbox().filter(m=>!m.read).length
  if(n)buildings[3].dataset.mail=n
  else delete buildings[3].dataset.mail
  $('#box b').textContent=n||''
  $('#box').setAttribute('aria-label','ポストを開く'+(n?' · 新着 '+n+'通':''))
  $('#readMail').textContent='受信箱'+(n?' '+n:'')
  $('#postMode').textContent=names[who]+' · V5.0 · '+(available?'このブラウザ内でのみやりとりできます':'ブラウザで保存を許可してください')
  return n
 }
 function open(shortcut=null){
  post.hidden=false;lastButton=$('#writeMail')
  visitor.style.left='50%';visitor.style.top='76%';visitor.src=sprites[who+'back2'].src
  refresh();lastButton.focus({preventScroll:true})
  if(shortcut){lastButton=$('#readMail');list()}
 }
 async function back(){
  if(!shade.hidden){const proceed=keepDraft.leave(panel);if(proceed!==true&&!await proceed)return;
   shade.hidden=true;panel.replaceChildren();floor.inert=false;lastButton.focus({preventScroll:true});return
  }
  cancelAnimationFrame(frame);post.hidden=true;reset(false);buildings[3].focus({preventScroll:true})
 }
 function walk(button,x,y,action){
  button.onclick=()=>{
   cancelAnimationFrame(frame);lastButton=button
   const sx=parseFloat(visitor.style.left),sy=parseFloat(visitor.style.top),dx=x-sx,dy=y-sy
   const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(100,Math.hypot(dx,dy*2)*18)
   const dir=Math.abs(dx)>Math.abs(dy)*1.5?(dx>0?'right':'left'):(dy>0?'front':'back')
   function step(t){
 villageAudio.step(15);
    const k=Math.min(1,Math.max(0,(t-start)/duration))
    visitor.style.left=sx+k*dx+'%';visitor.style.top=sy+k*dy+'%'
    visitor.src=sprites[who+(k===1?'back2':dir+(1+Math.floor(k*duration/110)%4))].src
    if(k<1)frame=requestAnimationFrame(step);else action()
   }
   frame=requestAnimationFrame(step)
  }
 }
 function sheet(title,html){
  panel.backStep=null;delete panel.dataset.inbox
  shade.hidden=false;floor.inert=true
  panel.innerHTML='<div class="line"><strong id="letterTitle"></strong><button id="closeMail" aria-label="閉じる">×</button></div>'+html
  $('#letterTitle').textContent=title
  panel.scrollTop=0;$('#closeMail').onclick=back;$('#closeMail').focus({preventScroll:true})
 }
 function choices(a,fn,b,go){
  let div=document.createElement('div');div.className='options'
  for(let [title,action] of [[a,fn],[b,go]]){
   let button=document.createElement('button');button.textContent=title;button.onclick=action;div.append(button)
  }
  panel.append(div)
 }
 function welcome(message){
  sheet('ユイ · 郵便局員','<div class="welcome"><img src="img/yui.webp" alt="ユイ"><div></div></div>')
  $('#letter .welcome div').textContent=message
 }
 function talk(){
 villageAudio.npc(3)
  const n=refresh()
  welcome(names[who]+'、いらっしゃい！ '+(n?names[other()]+'から新しい手紙が '+n+'通届いてるよ。読んでみる？':'今日はどんな気持ちを手紙にしようか？'))
  choices('受信箱'+(n?' '+n:''),list,'手紙を書く',()=>write(talk))
 }
 function write(parent,replyKey){
 villageAudio.at(7);
  sheet(names[other()]+'へ','<form id="mailForm" novalidate><label>伝えたい気持ち<textarea maxlength="1000" required placeholder="今日、ふと君のことを思い出したよ。"></textarea></label><small id="mailStatus" role="status"></small><small>V5.0 テスト用 · 同じブラウザで相手のキャラクターに切り替えると読めます。</small><div class="options"><button type="button">受信箱</button><button type="submit">送る</button></div></form>')
  const input=$('#mailForm textarea'),status=$('#mailStatus')
  const pending=keepDraft.bind(panel,'mail',[input])
  if(typeof parent==='function')panel.backStep=async()=>{if(await pending.leave())parent()}
  input.oninput=()=>{status.classList.remove('cj-fail');status.textContent=input.value.length+' / 1,000'};input.oninput()
  $('#mailForm button').onclick=async()=>{if(await pending.leave())list()}
  $('#mailForm').onsubmit=async e=>{
   e.preventDefault()
   const body=input.value.trim()
   if(!body){status.classList.add('cj-fail');status.textContent='手紙の内容を書いてください。';input.focus();return}
   if(!await gameQuestion(panel,null,'send')||!input.isConnected)return
   try{
    localStorage.setItem(prefix+other()+'.'+crypto.randomUUID(),JSON.stringify({from:who,body,sent:Date.now(),read:false}))
   }catch{status.classList.add('cj-fail');status.textContent='保存できませんでした。ブラウザの保存設定と空き容量を確認してください。';return}
   globalThis.cjGrowth?.letter(body,replyKey);pending.clear();villageAudio.at(8,9)
   welcome(names[other()]+'のポストに届けたよ！村で '+names[other()]+' を選んで確認してね。')
   panel.querySelector('.welcome').classList.add('cj-sent')
   choices('郵便局へ',back,'村へ',()=>{back();back()})
  }
 }
 function list(){
  let rows=inbox();if(rows.some(m=>!m.read))villageAudio.at(10)
  sheet('受信箱 · '+rows.length+'通','<small>'+names[who]+'へ · 東京時間 JST</small>')
  panel.dataset.inbox="yes"
  if(!rows.length){
   let empty=document.createElement('div');empty.className='welcome'
   if(available)cjArt.empty(empty,'yui-post')
   empty.append(available?'まだ手紙は届いていません。先に書いてみよう。':'ブラウザの保存設定を確認してください。');panel.append(empty)
  }
  for(let item of rows){
   let row=document.createElement('button');row.className='mailRow'
   row.innerHTML='<img src="img/icons/mail.webp" alt=""><div><small></small></div>'
   row.querySelector('small').textContent=(item.read?'':'新着 · ')+names[item.from]+' · '+cjArt.timestamp(item.sent)
   if(!item.read)row.querySelector('small').className='fresh'
   row.querySelector('div').append(item.body)
   row.onclick=()=>read(item);panel.append(row)
  }
  choices('ユイと話す',talk,'手紙を書く',()=>write(list))
  if(!rows.length&&available)panel.lastElementChild.classList.add('empty-options')
 }
 function read(item){
 villageAudio.at(11,12);
  sheet(names[item.from]+'から','<small>'+cjArt.timestamp(item.sent)+' · JST</small><div class="page"></div>')
  $('#letter .page').textContent=item.body
  if(!item.read){
   try{localStorage.setItem(item.key,JSON.stringify({...item,read:true}));globalThis.cjGrowth?.action('open',item.key);refresh()}
   catch{$('#letter small').append(' · 既読を保存できませんでした')}
  }
  choices('一覧へ',list,'返信を書く',()=>write(()=>read(item),item.key))
 }
 walk($('#yui'),44,64,talk);walk($('#box'),62,65,list)
 walk($('#writeMail'),44,64,write);walk($('#readMail'),62,65,list)
 $('#postExit').onclick=back
 shade.onclick=e=>{if(e.target===shade)back()}
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))refresh()})
 refresh()
 function unread(){
  const count=refresh()
  if(!available)throw Error()
  return count
 }
 return {open,back,refresh,unread}
})()
