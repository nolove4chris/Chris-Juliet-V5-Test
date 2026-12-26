const bulletinRoom=(()=>{
 const root=$('#bulletin'),list=$('#updates'),exit=$('#leaveBoard')
 const names=couple.names
 let timer,version=0
 // Compare open cases and usable coupons with the previous visit, per character.
 const highlights=new Map()
 function changed(icon,revision){
  const key='cj.v5.board.'+who+'.'+icon
  if(highlights.get(key)?.revision===revision)return highlights.get(key).fresh
  let fresh=false
  try{fresh=localStorage.getItem(key)!==revision;localStorage.setItem(key,revision)}catch{}
  highlights.set(key,{revision,fresh})
  return fresh
 }
 function back(){
  clearTimeout(timer);version++
  root.hidden=true;reset(false);buildings[7].focus({preventScroll:true})
 }
 function visit(i,token=null){back();go(i,{token})}
 exit.onclick=back
 const rows=[
  ['mail','안 읽은 편지','통',3],
  ['capsule','안 읽은 캡슐','개',2],
  ['court','미해결 사건','건',1],
  ['coupon','사용 가능한 쿠폰','장',9]
 ].map(([icon,label,unit,i])=>{
  const b=document.createElement('button')
  b.innerHTML='<img alt="" src="'+url('icons/'+icon)+'"><span>'+label+'<small></small></span><b></b><i aria-hidden="true">›</i>'
  list.append(b);b.onclick=()=>visit(i)
  return (n,detail,fresh=true)=>{
   b.querySelector('b').textContent=n==null?'—':String(n)
   b.querySelector('b').setAttribute('aria-label',n==null?'—':n+unit)
   b.querySelector('small').textContent=n==null?'저장소를 확인해 주세요':detail
   b.classList.toggle('fresh',n>0&&fresh)
   if(n>0&&fresh&&!root.hidden)villageAudio.ui(10)
   b.querySelector('small').dataset.medal=n==null?'attention':''
  }
 })
 const tokens=names.map((name,i)=>{
  const box=document.createElement('button')
  box.onclick=()=>visit(0,i)
  box.innerHTML='<img src="'+url(couple.ids[i]+'/idle')+'" alt=""><em class="tokenName"></em><b></b><small></small>'
  $('#prices').append(box)
  return box
 })
 function refresh(){
  if(root.hidden)return
  clearTimeout(timer)
  const current=++version,now=Date.now()
  let next=now+60000
  try{
   const c=courtRoom.summary()
   rows[2](c.count,c.detail,changed('court',c.revision))
   if(c.end)next=Math.min(next,c.end)
  }catch{rows[2](null)}
  let quotes
  try{quotes=market.quotes()}catch{}
  tokens.forEach((box,i)=>{
   const q=quotes?.[i],delta=Number(q?.change.toFixed(2))
   box.querySelector('b').textContent=q?.price||'—'
   const trend=box.querySelector('small')
   trend.textContent=q?'24h '+(delta>0?'+':'')+delta.toFixed(2)+'%':'조회 실패'
   trend.className=delta>0?'up':delta<0?'down':''
  })
  try{
   const n=postOffice.unread()
   rows[0](n,n?'우편함에 도착했어요':'새 편지 없음')
  }catch{rows[0](null)}
  try{
   const c=towerRoom.summary()
   rows[1](c.unread,'공개 예정 '+c.waiting+'개')
   next=Math.min(next,c.next)
  }catch{rows[1](null)}
  couponRoom.usable().then(ids=>{
   const n=ids.length
   if(current===version)rows[3](n,n?'진열장에서 확인하세요':'사용할 쿠폰 없음',changed('coupon',ids.join('.')))
  },()=>{if(current===version)rows[3](null)})
  timer=setTimeout(refresh,Math.max(100,next-Date.now()+20))
 }
 function open(){
  highlights.clear();root.hidden=false
  $('#viewer').textContent=names[Number(who==='juliet')]+'의 소식'
  rows[3](0,'확인 중…');refresh();exit.focus({preventScroll:true})
 }
 window.addEventListener('storage',refresh)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 return {open,back}
})()
