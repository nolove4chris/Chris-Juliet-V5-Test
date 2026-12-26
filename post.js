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
  $('#box').setAttribute('aria-label','우편함 열기'+(n?' · 새 편지 '+n+'통':''))
  $('#readMail').textContent='받은 편지'+(n?' '+n:'')
  $('#postMode').textContent=names[who]+' · V5.0 · '+(available?'이 브라우저에서만 주고받아요':'브라우저 저장소를 허용해 주세요')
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
  panel.innerHTML='<div class="line"><strong id="letterTitle"></strong><button id="closeMail" aria-label="닫기">×</button></div>'+html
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
  sheet('유이 · 우체국 직원','<div class="welcome"><img src="img/yui.webp" alt="유이"><div></div></div>')
  $('#letter .welcome div').textContent=message
 }
 function talk(){
 villageAudio.npc(3)
  const n=refresh()
  welcome(names[who]+', 어서 와요! '+(n?names[other()]+'에게서 새 편지 '+n+'통이 왔어요. 열어 볼까요?':'오늘은 어떤 마음을 편지에 담아 볼까요?'))
  choices('받은 편지'+(n?' '+n:''),list,'편지 쓰기',()=>write(talk))
 }
 function write(parent,replyKey){
 villageAudio.at(7);
  sheet('To. '+names[other()],'<form id="mailForm" novalidate><label>전하고 싶은 마음<textarea maxlength="1000" required placeholder="오늘 문득 네 생각이 났어."></textarea></label><small id="mailStatus" role="status"></small><small>V5.0 테스트용 · 같은 브라우저에서 캐릭터를 바꾸면 읽을 수 있어요.</small><div class="options"><button type="button">받은 편지</button><button type="submit">보내기</button></div></form>')
  const input=$('#mailForm textarea'),status=$('#mailStatus')
  const pending=keepDraft.bind(panel,'mail',[input])
  if(typeof parent==='function')panel.backStep=async()=>{if(await pending.leave())parent()}
  input.oninput=()=>{status.classList.remove('cj-fail');status.textContent=input.value.length+' / 1,000'};input.oninput()
  $('#mailForm button').onclick=async()=>{if(await pending.leave())list()}
  $('#mailForm').onsubmit=async e=>{
   e.preventDefault()
   const body=input.value.trim()
   if(!body){status.classList.add('cj-fail');status.textContent='편지 내용을 적어 주세요.';input.focus();return}
   if(!await gameQuestion(panel,null,'send')||!input.isConnected)return
   try{
    localStorage.setItem(prefix+other()+'.'+crypto.randomUUID(),JSON.stringify({from:who,body,sent:Date.now(),read:false}))
   }catch{status.classList.add('cj-fail');status.textContent='저장하지 못했어요. 브라우저 저장 권한과 공간을 확인해 주세요.';return}
   globalThis.cjGrowth?.letter(body,replyKey);pending.clear();villageAudio.at(8,9)
   welcome(names[other()]+'의 우편함에 편지를 넣었어요! 마을에서 '+names[other()]+' 캐릭터를 선택해 확인해 보세요.')
   panel.querySelector('.welcome').classList.add('cj-sent')
   choices('우체국으로',back,'마을로',()=>{back();back()})
  }
 }
 function list(){
  let rows=inbox();if(rows.some(m=>!m.read))villageAudio.at(10)
  sheet('받은 편지 · '+rows.length+'통','<small>To. '+names[who]+' · 도쿄 시간 JST</small>')
  panel.dataset.inbox="yes"
  if(!rows.length){
   let empty=document.createElement('div');empty.className='welcome'
   if(available)cjArt.empty(empty,'yui-post')
   empty.append(available?'아직 편지가 없어요. 먼저 안부를 전해 볼까요?':'브라우저 저장소를 확인해 주세요.');panel.append(empty)
  }
  for(let item of rows){
   let row=document.createElement('button');row.className='mailRow'
   row.innerHTML='<img src="img/icons/mail.webp" alt=""><div><small></small></div>'
   row.querySelector('small').textContent=(item.read?'':'새 편지 · ')+names[item.from]+' · '+cjArt.timestamp(item.sent)
   if(!item.read)row.querySelector('small').className='fresh'
   row.querySelector('div').append(item.body)
   row.onclick=()=>read(item);panel.append(row)
  }
  choices('유이와 대화',talk,'편지 쓰기',()=>write(list))
  if(!rows.length&&available)panel.lastElementChild.classList.add('empty-options')
 }
 function read(item){
 villageAudio.at(11,12);
  sheet('From. '+names[item.from],'<small>'+cjArt.timestamp(item.sent)+' · JST</small><div class="page"></div>')
  $('#letter .page').textContent=item.body
  if(!item.read){
   try{localStorage.setItem(item.key,JSON.stringify({...item,read:true}));globalThis.cjGrowth?.action('open',item.key);refresh()}
   catch{$('#letter small').append(' · 읽음 표시 저장 실패')}
  }
  choices('목록으로',list,'답장 쓰기',()=>write(()=>read(item),item.key))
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
