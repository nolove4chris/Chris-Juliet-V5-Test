const courtRoom=(()=>{
 const key='cj.test.v5.cases.1',day=86400000,names=[...couple.names,'무승부']
 const root=$('#court'),floor=$('#lawFloor'),shade=$('#lawShade'),card=$('#fileCard'),guest=$('#party')
 const date=t=>cjArt.timestamp(t)+' JST'
 const active=c=>c&&['답변 대기','투표 중'].includes(c.state)
 let actor,frame,focus,timer
 function closeDue(c,now){
  if(!active(c)||now<c.end&&c.used.length<4)return false
  c.closed=Math.min(c.end,now)
  if(c.state==='답변 대기')c.state='응답 기한 만료'
  else if(c.used.length<3)c.state='투표 부족'
  else{
   const [a,b]=c.counts,n=c.used.length,m=Math.max(a,b)*100
   c.bps=m>=90*n?200:m>=75*n?150:m>=65*n?100:m>=55*n?50:0
   c.winner=c.bps?(a>b?0:1):-1
   c.state=c.bps?['Chris','Juliet'][c.winner]+' 승소':'무승부'
  }
  return true
 }
 function get(){
  const all=JSON.parse(localStorage.getItem(key)||'[]')
  if(closeDue(all[0],Date.now()))localStorage.setItem(key,JSON.stringify(all))
  return all
 }
 function adjustments(){
  let all
  try{all=get()}catch{return []}
  return all.filter(c=>c.bps).reverse().flatMap(c=>[0,1].map(token=>({token,t:c.closed,qty:token===c.winner?c.bps:-c.bps,court:true,note:c.title})))
 }
 function save(all){
  try{localStorage.setItem(key,JSON.stringify(all));refresh();return true}
  catch{error('저장하지 못했어요. 브라우저 저장 공간과 권한을 확인해 주세요.');return false}
 }
 function refresh(){
  clearTimeout(timer)
  try{
   const c=get()[0]
   $('#lawHint').textContent=active(c)?c.state+(c.state==='투표 중'?' · '+c.used.length+'/4표':' · '+names[1-c.by]):'렌 판사 또는 재판석을 탭해 보세요'
   if(active(c)&&!root.hidden)timer=setTimeout(()=>{refresh();if(!shade.hidden&&!card.querySelector('textarea'))home()},Math.max(1,c.end-Date.now()+5))
  }catch{$('#lawHint').textContent='브라우저 저장소를 허용해 주세요.'}
 }
 function verdict(c){return c.bps?names[c.winner]+c.state.slice(['Chris','Juliet'][c.winner].length):c.state}
 function open(shortcut=null){
  names.splice(0,2,...couple.names)
  actor=Number(who==='juliet');root.hidden=false;focus=$('#trial')
  $('#lawMode').textContent=names[actor]+' · V5.0 · 한 기기에서 모의 재판'
  guest.src=sprites[who+'back2'].src;guest.style.left='50%';guest.style.top='76%'
  refresh();focus.focus({preventScroll:true})
  if(shortcut)try{const c=get().find(active);if(c)show(c);else home()}
  catch{sheet('러브 법원');error('사건 기록을 열 수 없어요. 브라우저 저장소를 확인해 주세요.')}
 }
 async function back(){
  if(!shade.hidden){const proceed=keepDraft.leave(card);if(proceed!==true&&!await proceed)return;shade.hidden=true;card.replaceChildren();floor.inert=false;focus.focus({preventScroll:true});refresh();return}
  cancelAnimationFrame(frame);clearTimeout(timer);root.hidden=true;reset(false);buildings[1].focus({preventScroll:true})
 }
 function walk(id,x,y,fn){
  $(id).onclick=e=>{
   focus=e.currentTarget;cancelAnimationFrame(frame)
   let sx=parseFloat(guest.style.left),sy=parseFloat(guest.style.top),start=performance.now()
   let duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(110,Math.hypot(x-sx,2*(y-sy))*18)
   function step(t){
 villageAudio.step(15);
    let k=Math.min(1,Math.max(0,(t-start)/duration))
    guest.style.left=sx+(x-sx)*k+'%';guest.style.top=sy+(y-sy)*k+'%'
    let dir=Math.abs(x-sx)<12?'back':x>sx?'right':'left'
    guest.src=sprites[who+(k===1?'back2':dir+(1+Math.floor(k*duration/110)%4))].src
    if(k<1)frame=requestAnimationFrame(step)
    else try{fn()}catch{sheet('러브 법원');error('사건 기록을 열 수 없어요. 브라우저 저장소를 확인해 주세요.')}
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
  let line=add('div','','strip');add('strong',title,'',line).id='caseHeading'
  let x=add('button','×','',line);x.setAttribute('aria-label','닫기');x.onclick=back;x.focus({preventScroll:true})
 }
 function say(text){
  let line=add('div','','speaker'),img=add('img','','',line)
  img.src=url('judge');img.alt='렌 판사';add('div',text,'',line)
 }
 function row(...buttons){
  let line=add('div','','act')
  buttons.forEach(([label,fn,main])=>{add('button',label,main?'mainAct':'',line).onclick=fn})
 }
 function error(msg){
  let el=card.querySelector('.warning')||add('small','','warning')
  el.setAttribute('role','alert');el.textContent=msg;el.scrollIntoView({block:'nearest'})
 }
 function home(){
 villageAudio.npc(4)
  const all=get(),c=all[0]
  sheet('렌 판사 · Love Court')
  say(active(c)?c.state==='투표 중'?'두 분의 이야기가 준비됐어요. 배심원 네 분의 판단을 들어 볼까요?':names[1-c.by]+'의 답변을 기다리고 있어요.':'어서 오세요, '+names[actor]+'! 서로 다르게 기억하는 하루가 있나요? 두 분의 이야기를 차례로 들을게요.')
  if(c)add('div',c.title+' · '+verdict(c),'statement')
  add('small','한 기기에서 두 사람의 입장을 작성하고 배심원 4명이 차례로 투표해요. 외부로 전송되지 않아요.')
  row(['사건 기록',history],active(c)?['진행 중인 재판',()=>show(c),true]:['새 사건 접수',()=>form(),true])
  if(c&&!active(c))row(['최근 결과 보기',()=>show(c)])
 }
 function history(){
  sheet('사건 기록')
  const all=get()
  if(!all.length)cjArt.empty(add('div'),'ren-court','접수된 사건이 없어요. 작은 오해가 있다면 렌과 이야기해 보세요.')
  for(let c of all){add('small',date(c.created)+' · '+verdict(c)).dataset.medal=active(c)?'waiting':'';row([c.title,()=>show(c)])}
  row(['렌 판사와 대화',home,true])
 }
 function statements(c){
  add('strong',c.title)
  for(let i of [c.by,1-c.by])if(c.words[i])add('div',names[i]+'\n'+c.words[i],'statement')
 }
 function form(c){
  if(!c&&get().filter(k=>Date.now()-k.created<7*day).length>=2){sheet('접수 안내');say('최근 7일 동안 2건을 접수했어요. 다음 접수까지 잠시 기다려 주세요.');row(['사건 기록',history]);return}
  sheet(c?'답변 작성':'새 사건 접수')
  if(c)statements(c)
  add('small','가벼운 일상 이야기만 적어 주세요. 이름, 연락처, 링크, 폭력이나 협박 등 심각한 피해는 제외해 주세요.')
  let title
  if(!c){title=add('input');title.type='text';title.placeholder='사건 제목';title.maxLength=80;title.setAttribute('aria-label','사건 제목')}
  let body=add('textarea');body.rows=4;body.maxLength=500;body.placeholder=names[actor]+'의 입장 · 500자 이내';body.setAttribute('aria-label','내 입장')
  const pending=keepDraft.bind(card,'case.'+(c?.id||'new'),[title,body].filter(Boolean))
  const label=add('label'),check=add('input','','',label);check.type='checkbox'
  label.append(' 두 진술을 배심원에게 공개하고 판결에 따라 테스트 가격이 최대 ±2% 바뀌는 데 동의해요.')
  add('small',c?'동의하면 24시간 동안 투표할 수 있어요.':'동시 1건 · 최근 7일 2건 · 상대방 답변 기한 24시간')
  row(['취소',async()=>{if(await pending.leave())c?show(c):home()}],[c?'동의하고 투표 시작':'사건 접수',()=>{
   let text=body.value.trim(),name=c?c.title:title.value.trim()
   if(!text||!name||!check.checked)return error('빈칸과 동의 여부를 확인해 주세요.')
   if(/https?:|www\.|@|\d{3}[- ]?\d{3,4}[- ]?\d{4}|폭력|성폭행|스토킹|협박/i.test(name+' '+text))return error('개인정보, 링크, 심각한 피해 사건은 제외해 주세요.')
   if(c)return update(c,k=>{if(actor===k.by)return false;k.words[actor]=text;k.state='투표 중';k.end=Date.now()+day})
   const all=get(),now=Date.now()
   if(active(all[0])||all.filter(k=>now-k.created<7*day).length>=2)return home()
   const k={id:crypto.randomUUID(),title:name,created:now,by:actor,state:'답변 대기',end:now+day,words:['',''],counts:[0,0,0],used:[]}
   k.words[actor]=text;all.unshift(k);if(save(all)){villageAudio.at(13);keepDraft.clear(card);show(k)}
  },true])
 }
 function update(c,fn){
  const all=get(),k=all[0]
  if(!active(k)||k.id!==c.id||k.state!==c.state||fn(k)===false)return home()
  closeDue(k,Date.now());if(save(all)){
    if(k.used.length>c.used.length)villageAudio.at(k.used.length===4?16:15)
    else if(active(k))villageAudio.at(14)
    keepDraft.clear(card);show(k)}
 }
 function stop(c,state){
  sheet(state+' 확인');card.backStep=()=>show(c);say('이 사건을 종료할까요? 토큰 가격은 바뀌지 않아요.')
  row(['돌아가기',()=>show(c)],['종료 확정',()=>update(c,k=>{k.state=state;k.closed=Date.now()}),true])
 }
 function show(c){
  if(c.winner!==undefined)villageAudio.verdict(c)
  sheet(verdict(c))
  if(!active(c)){
   say(c.bps?names[c.winner]+'의 입장에 더 많은 표가 모였어요. 두 분이 서로에게 한마디씩 건네 보면 어떨까요?':'이번 사건은 가격 변동 없이 마무리됐어요.')
  }
  statements(c)
  if(active(c))add('small',date(c.end)+' 마감')
  if(c.state==='답변 대기'){
   if(c.by===actor){
    add('small','마을에서 '+names[1-actor]+' 캐릭터를 선택한 뒤 재판석을 탭해 답변해 주세요.')
    row(['접수 철회',()=>stop(c,'취소됨')],['마을로',()=>{back();back()},true])
   }else row(['거절',()=>stop(c,'거절로 종료')],['답변 작성',()=>form(c),true])
   return
  }
  if(c.state==='투표 중'){
   add('strong','배심원 투표 · '+c.used.length+' / 4')
   add('small','각자 2명씩 초대해 이 기기를 건네주세요. 빈 좌석을 누르면 한 표를 행사할 수 있어요. 기기에서 동일인 여부는 확인하지 않아요.')
   const seats=add('div','','seats')
   for(let i=0;i<4;i++){
    let used=c.used.includes(i),button=add('button',names[Math.floor(i/2)]+' '+(i%2+1)+'석 · '+(used?'완료':'투표'),'',seats)
    button.disabled=used;button.onclick=()=>vote(c,i)
   }
   add('small','4표 즉시 마감 · 24시간 후 3표부터 유효 · 개별 선택은 표시되지 않아요.')
   row(['재판 철회',()=>stop(c,'취소됨')],['법정으로',back,true])
   return
  }
  if(c.winner!==undefined||c.state==='투표 부족'){
   c.counts.forEach((v,i)=>{
    add('div',names[i]+' · '+v+'표')
    const bar=add('div','','bar');add('div','','',bar).style.width=100*v/(c.used.length||1)+'%'
   })
   if(c.bps)add('div',[0,1].map(i=>names[i]+(i===c.winner?' +':' −')+c.bps/100+'%').join('　'),'statement')
   add('small','전체 표 중 한쪽의 득표 비율로 계산해요. 55%부터 ±0.5%, 65%부터 ±1%, 75%부터 ±1.5%, 90%부터 ±2%예요. 보유량은 그대로예요.')
  }
  row(['사건 기록',history],['법정으로',back,true])
  if(c.bps)row(['거래소로 이동',()=>{back();back();go(0)}])
 }
 function vote(c,i){
  sheet('배심원 '+(i+1)+'번')
  statements(c)
  add('small','어느 쪽에 더 공감하나요? 한 자리당 한 번만 투표할 수 있어요.')
  row(...names.map((name,choice)=>[name,()=>{
   sheet('투표 확인')
   say('배심원 '+(i+1)+'번의 선택은 '+name+'입니다. 확정하면 바꿀 수 없어요.')
   row(['다시 선택',()=>vote(c,i)],['투표 확정',()=>update(c,k=>{
    if(k.used.includes(i))return false
    k.used.push(i);k.counts[choice]++
   }),true])
  },true]))
  row(['돌아가기',()=>show(c)])
 }
 function bench(){
 villageAudio.at(14);
  const c=get()[0]
  if(active(c))show(c);else home()
 }
 walk('#judge',47,67,home);walk('#bench',67,61,bench)
 walk('#trial',67,61,bench);walk('#past',47,67,history)
 $('#lawExit').onclick=back
 shade.onclick=e=>{if(e.target===shade&&!card.querySelector('textarea'))back()}
 window.addEventListener('storage',e=>{if(e.key===key&&!root.hidden){refresh();if(!shade.hidden&&!card.querySelector('textarea'))home()}})
 function summary(){
  names.splice(0,2,...couple.names)
  const pending=get().filter(active),c=pending[0]
  return {revision:c?[c.id,c.used.length,!!c.words[1-c.by]].join('.'):'',count:pending.length,end:c?.end,detail:!c?'진행 중인 재판 없음':c.state==='답변 대기'?names[1-c.by]+' 답변 대기':'배심원 투표 '+c.used.length+'/4'}
 }
 return {open,back,adjustments,summary}
})()
