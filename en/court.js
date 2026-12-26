const courtRoom=(()=>{
 const key='cj.test.v5.cases.1',day=86400000,names=[...couple.names,'Tie']
 const root=$('#court'),floor=$('#lawFloor'),shade=$('#lawShade'),card=$('#fileCard'),guest=$('#party')
 const date=t=>cjArt.timestamp(t)+' JST'
 const active=c=>c&&['Awaiting reply','Voting open'].includes(c.state)
 let actor,frame,focus,timer
 function closeDue(c,now){
  if(!active(c)||now<c.end&&c.used.length<4)return false
  c.closed=Math.min(c.end,now)
  if(c.state==='Awaiting reply')c.state='Reply expired'
  else if(c.used.length<3)c.state='Too few votes'
  else{
   const [a,b]=c.counts,n=c.used.length,m=Math.max(a,b)*100
   c.bps=m>=90*n?200:m>=75*n?150:m>=65*n?100:m>=55*n?50:0
   c.winner=c.bps?(a>b?0:1):-1
   c.state=c.bps?['Chris','Juliet'][c.winner]+' wins':'Tie'
  }
  return true
 }
 const states={"답변 대기": "Awaiting reply", "투표 중": "Voting open", "응답 기한 만료": "Reply expired", "투표 부족": "Too few votes", "무승부": "Tie", "취소됨": "Withdrawn", "거절로 종료": "Declined", "Chris 승소": "Chris wins", "Juliet 승소": "Juliet wins"}
 const canonical=Object.fromEntries(Object.entries(states).map(([k,v])=>[v,k]))
 const encode=all=>JSON.stringify(all.map(c=>({...c,state:canonical[c.state]||c.state})))
 function get(){
  const all=JSON.parse(localStorage.getItem(key)||'[]').map(c=>({...c,state:states[c.state]||c.state}))
  if(closeDue(all[0],Date.now()))localStorage.setItem(key,encode(all))
  return all
 }
 function adjustments(){
  let all
  try{all=get()}catch{return []}
  return all.filter(c=>c.bps).reverse().flatMap(c=>[0,1].map(token=>({token,t:c.closed,qty:token===c.winner?c.bps:-c.bps,court:true,note:c.title})))
 }
 function save(all){
  try{localStorage.setItem(key,encode(all));refresh();return true}
  catch{error('Couldn’t save. Check your browser’s storage space and permissions.');return false}
 }
 function refresh(){
  clearTimeout(timer)
  try{
   const c=get()[0]
   $('#lawHint').textContent=active(c)?c.state+(c.state==='Voting open'?' · '+c.used.length+'/4 votes':' · '+names[1-c.by]):'Tap Judge Ren or the bench'
   if(active(c)&&!root.hidden)timer=setTimeout(()=>{refresh();if(!shade.hidden&&!card.querySelector('textarea'))home()},Math.max(1,c.end-Date.now()+5))
  }catch{$('#lawHint').textContent='Please allow browser storage.'}
 }
 function verdict(c){return c.bps?names[c.winner]+c.state.slice(['Chris','Juliet'][c.winner].length):c.state}
 function open(shortcut=null){
  names.splice(0,2,...couple.names)
  actor=Number(who==='juliet');root.hidden=false;focus=$('#trial')
  $('#lawMode').textContent=names[actor]+' · V5.0 · Mock trial on this device'
  guest.src=sprites[who+'back2'].src;guest.style.left='50%';guest.style.top='76%'
  refresh();focus.focus({preventScroll:true})
  if(shortcut)try{const c=get().find(active);if(c)show(c);else home()}
  catch{sheet('Love Court');error('Can’t open case files. Check your browser storage settings.')}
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
    else try{fn()}catch{sheet('Love Court');error('Can’t open case files. Check your browser storage settings.')}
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
  let x=add('button','×','',line);x.setAttribute('aria-label','Close');x.onclick=back;x.focus({preventScroll:true})
 }
 function say(text){
  let line=add('div','','speaker'),img=add('img','','',line)
  img.src=url('judge');img.alt='Judge Ren';add('div',text,'',line)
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
  sheet('Judge Ren · Love Court')
  say(active(c)?c.state==='Voting open'?'We’ve heard both sides. Shall we ask our four jurors what they think?':names[1-c.by]+' hasn’t replied yet.':'Welcome, '+names[actor]+'! Remember the same day a little differently? I’ll hear you both out, one at a time.')
  if(c)add('div',c.title+' · '+verdict(c),'statement')
  add('small','Enter both sides on this device, then pass it to four jurors to vote in turn. Nothing is sent elsewhere.')
  row(['Case files',history],active(c)?['Current case',()=>show(c),true]:['File a case',()=>form(),true])
  if(c&&!active(c))row(['Latest ruling',()=>show(c)])
 }
 function history(){
  sheet('Case files')
  const all=get()
  if(!all.length)cjArt.empty(add('div'),'ren-court','No cases yet. Ren can help you talk things through.')
  for(let c of all){add('small',date(c.created)+' · '+verdict(c)).dataset.medal=active(c)?'waiting':'';row([c.title,()=>show(c)])}
  row(['Talk to Judge Ren',home,true])
 }
 function statements(c){
  add('strong',c.title)
  for(let i of [c.by,1-c.by])if(c.words[i])add('div',names[i]+'\n'+c.words[i],'statement')
 }
 function form(c){
  if(!c&&get().filter(k=>Date.now()-k.created<7*day).length>=2){sheet('Filing limit');say('You’ve filed two cases in the past seven days. Please wait before filing another.');row(['Case files',history]);return}
  sheet(c?'Write a reply':'File a case')
  if(c)statements(c)
  add('small','Keep it to everyday disagreements. Leave out names, contact details, links and serious incidents such as violence or threats.')
  let title
  if(!c){title=add('input');title.type='text';title.placeholder='Case title';title.maxLength=80;title.setAttribute('aria-label','Case title')}
  let body=add('textarea');body.rows=4;body.maxLength=500;body.placeholder=names[actor]+'’s side · Up to 500 characters';body.setAttribute('aria-label','My side')
  const pending=keepDraft.bind(card,'case.'+(c?.id||'new'),[title,body].filter(Boolean))
  const label=add('label'),check=add('input','','',label);check.type='checkbox'
  label.append(' I agree to show both statements to the jury and let the ruling move test prices by up to ±2%.')
  add('small',c?'Agree to open voting for 24 hours.':'One open case · Two per seven days · Reply within 24 hours')
  row(['Cancel',async()=>{if(await pending.leave())c?show(c):home()}],[c?'Agree and start voting':'File case',()=>{
   let text=body.value.trim(),name=c?c.title:title.value.trim()
   if(!text||!name||!check.checked)return error('Fill in all fields and check the consent box.')
   if(/https?:|www\.|@|\d{3}[- ]?\d{3,4}[- ]?\d{4}|폭력|성폭행|스토킹|협박/i.test(name+' '+text))return error('Leave out personal details, links and serious incidents.')
   if(c)return update(c,k=>{if(actor===k.by)return false;k.words[actor]=text;k.state='Voting open';k.end=Date.now()+day})
   const all=get(),now=Date.now()
   if(active(all[0])||all.filter(k=>now-k.created<7*day).length>=2)return home()
   const k={id:crypto.randomUUID(),title:name,created:now,by:actor,state:'Awaiting reply',end:now+day,words:['',''],counts:[0,0,0],used:[]}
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
  sheet('Close case?');card.backStep=()=>show(c);say('Close this case? Token prices will stay the same.')
  row(['Back',()=>show(c)],['Close case',()=>update(c,k=>{k.state=state;k.closed=Date.now()}),true])
 }
 function show(c){
  if(c.winner!==undefined)villageAudio.verdict(c)
  sheet(verdict(c))
  if(!active(c)){
   say(c.bps?names[c.winner]+' got more votes. How about sharing a few words with each other now?':'This case closed with no price change.')
  }
  statements(c)
  if(active(c))add('small','Deadline · '+date(c.end))
  if(c.state==='Awaiting reply'){
   if(c.by===actor){
    add('small','In the village, select '+names[1-actor]+' and tap the bench to reply.')
    row(['Withdraw case',()=>stop(c,'Withdrawn')],['Village',()=>{back();back()},true])
   }else row(['Decline',()=>stop(c,'Declined')],['Write a reply',()=>form(c),true])
   return
  }
  if(c.state==='Voting open'){
   add('strong','Jury votes · '+c.used.length+' / 4')
   add('small','Invite two people each and pass them this device. Tap an empty seat to vote. The app can’t verify each voter’s identity.')
   const seats=add('div','','seats')
   for(let i=0;i<4;i++){
    let used=c.used.includes(i),button=add('button',names[Math.floor(i/2)]+' '+(i%2+1)+' · '+(used?'complete':'Vote'),'',seats)
    button.disabled=used;button.onclick=()=>vote(c,i)
   }
   add('small','Voting closes at four votes, or after 24 hours with at least three. Individual votes stay private.')
   row(['Withdraw case',()=>stop(c,'Withdrawn')],['Courtroom',back,true])
   return
  }
  if(c.winner!==undefined||c.state==='Too few votes'){
   c.counts.forEach((v,i)=>{
    add('div',names[i]+' · '+v+(v===1?' vote':' votes'))
    const bar=add('div','','bar');add('div','','',bar).style.width=100*v/(c.used.length||1)+'%'
   })
   if(c.bps)add('div',[0,1].map(i=>names[i]+(i===c.winner?' +':' −')+c.bps/100+'%').join('　'),'statement')
   add('small','The winning share sets the price change. At 55% it’s ±0.5%, at 65% ±1%, at 75% ±1.5% and at 90% ±2%. Holdings stay the same.')
  }
  row(['Case files',history],['Courtroom',back,true])
  if(c.bps)row(['Go to exchange',()=>{back();back();go(0)}])
 }
 function vote(c,i){
  sheet('Juror '+(i+1)+'')
  statements(c)
  add('small','Whose side do you relate to? Each seat gets one vote.')
  row(...names.map((name,choice)=>[name,()=>{
   sheet('Confirm your vote')
   say('Juror '+(i+1)+' chose '+name+'. You can’t change a confirmed vote.')
   row(['Choose again',()=>vote(c,i)],['Cast vote',()=>update(c,k=>{
    if(k.used.includes(i))return false
    k.used.push(i);k.counts[choice]++
   }),true])
  },true]))
  row(['Back',()=>show(c)])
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
  return {revision:c?[c.id,c.used.length,!!c.words[1-c.by]].join('.'):'',count:pending.length,end:c?.end,detail:!c?'No open cases':c.state==='Awaiting reply'?names[1-c.by]+' · Reply pending':'Jury votes '+c.used.length+'/4'}
 }
 return {open,back,adjustments,summary}
})()
