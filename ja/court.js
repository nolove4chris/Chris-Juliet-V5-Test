const courtRoom=(()=>{
 const key='cj.test.v5.cases.1',day=86400000,names=[...couple.names,'引き分け']
 const root=$('#court'),floor=$('#lawFloor'),shade=$('#lawShade'),card=$('#fileCard'),guest=$('#party')
 const date=t=>cjArt.timestamp(t)+' JST'
 const active=c=>c&&['返答待ち','投票中'].includes(c.state)
 let actor,frame,focus,timer
 function closeDue(c,now){
  if(!active(c)||now<c.end&&c.used.length<4)return false
  c.closed=Math.min(c.end,now)
  if(c.state==='返答待ち')c.state='返答期限切れ'
  else if(c.used.length<3)c.state='投票数不足'
  else{
   const [a,b]=c.counts,n=c.used.length,m=Math.max(a,b)*100
   c.bps=m>=90*n?200:m>=75*n?150:m>=65*n?100:m>=55*n?50:0
   c.winner=c.bps?(a>b?0:1):-1
   c.state=c.bps?['Chris','Juliet'][c.winner]+' の勝ち':'引き分け'
  }
  return true
 }
 const states={"답변 대기": "返答待ち", "투표 중": "投票中", "응답 기한 만료": "返答期限切れ", "투표 부족": "投票数不足", "무승부": "引き分け", "취소됨": "取り下げ済み", "거절로 종료": "辞退により終了", "Chris 승소": "Chris の勝ち", "Juliet 승소": "Juliet の勝ち"}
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
  catch{error('保存できませんでした。ブラウザの空き容量と保存の許可を確認してください。');return false}
 }
 function refresh(){
  clearTimeout(timer)
  try{
   const c=get()[0]
   $('#lawHint').textContent=active(c)?c.state+(c.state==='投票中'?' · '+c.used.length+'/4票':' · '+names[1-c.by]):'レン裁判長か裁判席をタップしてね'
   if(active(c)&&!root.hidden)timer=setTimeout(()=>{refresh();if(!shade.hidden&&!card.querySelector('textarea'))home()},Math.max(1,c.end-Date.now()+5))
  }catch{$('#lawHint').textContent='ブラウザで保存を許可してください。'}
 }
 function verdict(c){return c.bps?names[c.winner]+c.state.slice(['Chris','Juliet'][c.winner].length):c.state}
 function open(shortcut=null){
  names.splice(0,2,...couple.names)
  actor=Number(who==='juliet');root.hidden=false;focus=$('#trial')
  $('#lawMode').textContent=names[actor]+' · V5.0 · この端末で模擬裁判'
  guest.src=sprites[who+'back2'].src;guest.style.left='50%';guest.style.top='76%'
  refresh();focus.focus({preventScroll:true})
  if(shortcut)try{const c=get().find(active);if(c)show(c);else home()}
  catch{sheet('恋の裁判所');error('事件記録を開けませんでした。ブラウザの保存設定を確認してください。')}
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
    else try{fn()}catch{sheet('恋の裁判所');error('事件記録を開けませんでした。ブラウザの保存設定を確認してください。')}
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
  let x=add('button','×','',line);x.setAttribute('aria-label','閉じる');x.onclick=back;x.focus({preventScroll:true})
 }
 function say(text){
  let line=add('div','','speaker'),img=add('img','','',line)
  img.src=url('judge');img.alt='レン裁判長';add('div',text,'',line)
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
  sheet('レン裁判長 · 恋の裁判所')
  say(active(c)?c.state==='投票中'?'ふたりの言い分がそろいましたね。では、4人の陪審員に聞いてみましょうか。':names[1-c.by]+'の返答を待っています。':'ようこそ、 '+names[actor]+'！ 同じ日のことでも、覚えていることが違うときってありますよね。順番にお話を聞かせてください。')
  if(c)add('div',c.title+' · '+verdict(c),'statement')
  add('small','この端末にふたりの言い分を入力し、陪審員4人が順番に投票します。内容は外部に送信されません。')
  row(['事件記録',history],active(c)?['進行中の裁判',()=>show(c),true]:['新しく申し立てる',()=>form(),true])
  if(c&&!active(c))row(['直近の結果を見る',()=>show(c)])
 }
 function history(){
  sheet('事件記録')
  const all=get()
  if(!all.length)cjArt.empty(add('div'),'ren-court','事件はありません。気になることがあればレンに相談してね。')
  for(let c of all){add('small',date(c.created)+' · '+verdict(c)).dataset.medal=active(c)?'waiting':'';row([c.title,()=>show(c)])}
  row(['レン裁判長と話す',home,true])
 }
 function statements(c){
  add('strong',c.title)
  for(let i of [c.by,1-c.by])if(c.words[i])add('div',names[i]+'\n'+c.words[i],'statement')
 }
 function form(c){
  if(!c&&get().filter(k=>Date.now()-k.created<7*day).length>=2){sheet('申し立てについて');say('この7日間で2件の申し立てがありました。次の申し立てまで少しお待ちください。');row(['事件記録',history]);return}
  sheet(c?'返答を書く':'新しく申し立てる')
  if(c)statements(c)
  add('small','日常のちょっとしたすれ違いだけにしてください。名前、連絡先、リンクや、暴力・脅迫などの深刻な被害は書かないでください。')
  let title
  if(!c){title=add('input');title.type='text';title.placeholder='事件のタイトル';title.maxLength=80;title.setAttribute('aria-label','事件のタイトル')}
  let body=add('textarea');body.rows=4;body.maxLength=500;body.placeholder=names[actor]+'の言い分 · 500文字以内';body.setAttribute('aria-label','自分の言い分')
  const pending=keepDraft.bind(card,'case.'+(c?.id||'new'),[title,body].filter(Boolean))
  const label=add('label'),check=add('input','','',label);check.type='checkbox'
  label.append(' 両方の言い分を陪審員に見せ、判決に応じてテスト価格が最大±2%変動することに同意します。')
  add('small',c?'同意すると24時間の投票が始まります。':'同時に1件まで · 7日間に2件まで · 返答は24時間以内')
  row(['キャンセル',async()=>{if(await pending.leave())c?show(c):home()}],[c?'同意して投票開始':'申し立てる',()=>{
   let text=body.value.trim(),name=c?c.title:title.value.trim()
   if(!text||!name||!check.checked)return error('すべての欄に入力して同意にチェックを入れてください。')
   if(/https?:|www\.|@|\d{3}[- ]?\d{3,4}[- ]?\d{4}|폭력|성폭행|스토킹|협박/i.test(name+' '+text))return error('個人情報、リンク、深刻な被害に関する内容は入力しないでください。')
   if(c)return update(c,k=>{if(actor===k.by)return false;k.words[actor]=text;k.state='投票中';k.end=Date.now()+day})
   const all=get(),now=Date.now()
   if(active(all[0])||all.filter(k=>now-k.created<7*day).length>=2)return home()
   const k={id:crypto.randomUUID(),title:name,created:now,by:actor,state:'返答待ち',end:now+day,words:['',''],counts:[0,0,0],used:[]}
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
  sheet(state+' の確認');card.backStep=()=>show(c);say('この事件を終了しますか？トークン価格は変わりません。')
  row(['戻る',()=>show(c)],['終了する',()=>update(c,k=>{k.state=state;k.closed=Date.now()}),true])
 }
 function show(c){
  if(c.winner!==undefined)villageAudio.verdict(c)
  sheet(verdict(c))
  if(!active(c)){
   say(c.bps?names[c.winner]+'に多くの票が集まりました。ここで、お互いにひと言ずつ伝えてみませんか？':'今回は価格の変動なく終了しました。')
  }
  statements(c)
  if(active(c))add('small',date(c.end)+' 締め切り')
  if(c.state==='返答待ち'){
   if(c.by===actor){
    add('small','村で '+names[1-actor]+' を選び、裁判席をタップして返答してください。')
    row(['申し立てを取り下げる',()=>stop(c,'取り下げ済み')],['村へ',()=>{back();back()},true])
   }else row(['断る',()=>stop(c,'辞退により終了')],['返答を書く',()=>form(c),true])
   return
  }
  if(c.state==='投票中'){
   add('strong','陪審員投票 · '+c.used.length+' / 4')
   add('small','それぞれ2人ずつ招待し、この端末を渡してください。空席をタップして投票します。同じ人かどうかは判別できません。')
   const seats=add('div','','seats')
   for(let i=0;i<4;i++){
    let used=c.used.includes(i),button=add('button',names[Math.floor(i/2)]+' '+(i%2+1)+'席 · '+(used?'完了':'投票'),'',seats)
    button.disabled=used;button.onclick=()=>vote(c,i)
   }
   add('small','4票で即終了。24時間後は3票以上で成立します。個々の投票内容は表示されません。')
   row(['裁判を取り下げる',()=>stop(c,'取り下げ済み')],['法廷へ',back,true])
   return
  }
  if(c.winner!==undefined||c.state==='投票数不足'){
   c.counts.forEach((v,i)=>{
    add('div',names[i]+' · '+v+'票')
    const bar=add('div','','bar');add('div','','',bar).style.width=100*v/(c.used.length||1)+'%'
   })
   if(c.bps)add('div',[0,1].map(i=>names[i]+(i===c.winner?' +':' −')+c.bps/100+'%').join('　'),'statement')
   add('small','得票率が55%以上で±0.5%、65%以上で±1%、75%以上で±1.5%、90%以上で±2%変動します。保有数は変わりません。')
  }
  row(['事件記録',history],['法廷へ',back,true])
  if(c.bps)row(['取引所へ',()=>{back();back();go(0)}])
 }
 function vote(c,i){
  sheet('陪審員 '+(i+1)+'番')
  statements(c)
  add('small','どちらに共感しますか？1席につき1回だけ投票できます。')
  row(...names.map((name,choice)=>[name,()=>{
   sheet('投票内容の確認')
   say('陪審員 '+(i+1)+'番の選択は '+name+'です。確定後は変更できません。')
   row(['選び直す',()=>vote(c,i)],['投票を確定',()=>update(c,k=>{
    if(k.used.includes(i))return false
    k.used.push(i);k.counts[choice]++
   }),true])
  },true]))
  row(['戻る',()=>show(c)])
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
  return {revision:c?[c.id,c.used.length,!!c.words[1-c.by]].join('.'):'',count:pending.length,end:c?.end,detail:!c?'進行中の裁判はありません':c.state==='返答待ち'?names[1-c.by]+' 返答待ち':'陪審員投票 '+c.used.length+'/4'}
 }
 return {open,back,adjustments,summary}
})()
