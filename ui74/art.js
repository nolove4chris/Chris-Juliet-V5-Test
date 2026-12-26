const cjArt=(()=>{
 const lang=document.documentElement.lang
 const words={
  ko:['날짜 선택','이전 달','다음 달','연도','월','오늘','취소','확인','지우기','공개 시간 · 도쿄 JST','지금보다 늦은 시간을 선택해 주세요.'],
  en:['Choose date','Previous month','Next month','Year','Month','Today','Cancel','Apply','Clear','Unlock time · Tokyo JST','Choose a later time.'],
  ja:['日付を選択','前の月','次の月','年','月','今日','キャンセル','決定','クリア','公開時刻 · 東京 JST','現在より後の時刻を選んでください。']
 }[lang]
 function empty(box,asset,text){
  const image=new Image()
  image.src='ui74/empty/'+asset+'.webp';image.alt=''
  box.classList.add('cj-empty');box.append(image)
  if(text)box.append(text)
 }
 // Keep ISO values for form validation and draft storage. Render dates in the game language.
 const labels={
  ko:['날짜 선택','날짜와 시간 선택','시','분'],
  en:['Choose date','Choose date and time','Hour','Minute'],
  ja:['日付を選ぶ','日時を選ぶ','時','分']
 }[lang]
 function dateText(value,compact=false){
  if(!value)return ''
  const [day,clock]=value.split('T')
  const d=new Date(day+'T00:00:00Z')
  if(!Number.isFinite(+d))return value
  const text=compact?day.replaceAll('-','.'):fmt(d,{year:'numeric',month:lang==='en'?'short':'long',day:'numeric'})
  return text+(clock?' · '+clock.slice(0,5):'')
 }
 function picker(field,{compact=false,commit}={}){
  const timed=field.type==='datetime-local'
  const trigger=document.createElement('button'),caption=field.parentElement.textContent.trim()
  trigger.type='button';trigger.className='date-trigger'
  trigger.setAttribute('aria-haspopup','dialog')
  field.hidden=true;field.after(trigger)
  function paint(){
   const v=dateText(field.value,compact)||labels[+timed]
   trigger.textContent=v
   trigger.setAttribute('aria-label',caption+' · '+(dateText(field.value)||v))
  }
  trigger.onclick=()=>calendar(field,trigger,commit)
  field.addEventListener('input',paint)
  paint()
  return {trigger,paint}
 }
 const stamp=ms=>new Date(ms+32400000).toISOString().slice(0,16)

 function timestamp(ms,seconds=false){
  const local=new Date(Number(ms)+32400000).toISOString()
  return dateText(local.slice(0,16))+(seconds?local.slice(16,19):'')
 }
 const iso=d=>d.toISOString().slice(0,10)
 const fmt=(d,options)=>d.toLocaleDateString(lang,{timeZone:'UTC',...options})
 function calendar(field,trigger,onCommit){
  if(field.disabled||document.querySelector('.cj-date[open]'))return
  const timed=field.type==='datetime-local',now=Date.now(),today=stamp(now).slice(0,10)
  const min=field.min.slice(0,10)||'0001-01-01',max=field.max.slice(0,10)||'9999-12-31'
  const initial=field.value||(timed?stamp(now+3600000):today)
  let selected=initial.slice(0,10)
  if(selected<min||selected>max)selected=today<min?min:today>max?max:today
  let cursor=new Date(selected.slice(0,7)+'-01T00:00:00Z')
  const dialog=document.createElement('dialog')
  dialog.className='cj-date'
  dialog.dataset.skin=getComputedStyle(field).getPropertyValue('--cj-skin').trim()||'sakura'
  dialog.setAttribute('aria-label',words[0])
  const add=(parent,tag,txt='',cls='')=>{
   const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el
  }
  const button=(host,label,fn,cls)=>{
   const el=add(host,'button',label,cls);el.type='button';el.onclick=fn;return el
  }
  const panel=add(dialog,'div','','date-paper')
  const prev=button(panel,'‹',()=>shift(-1),'prev'),next=button(panel,'›',()=>shift(1),'next')
  prev.setAttribute('aria-label',words[1]);next.setAttribute('aria-label',words[2])
  const header=add(panel,'div','','date-head')
  const prompts={
   ko:['날짜를 선택해 주세요','연도 목록','연도 직접 입력','선택 가능한 연도를 입력해 주세요'],
   en:['Choose a day','Choose year','Enter year','Enter a year in range'],
   ja:['日付を選んでください','年を選択','年を入力','選択できる年を入力してください']
  }[lang]
  const first=min.slice(0,7),last=max.slice(0,7)
  const year=add(header,'input'),month=add(header,'select')
  year.type='number';year.min=Number(first.slice(0,4));year.max=Number(last.slice(0,4));year.inputMode='numeric';year.setAttribute('aria-label',words[3])
  month.setAttribute('aria-label',words[4])
  for(let i=0;i<12;i++)add(month,'option',fmt(new Date(Date.UTC(2024,i,1)),{month:'short'})).value=i
  // Keep numeric entry for distant years. Birthdays also have a one-tap list.
  const years=add(header,'select')
  years.setAttribute('aria-label',prompts[1])
  const limit=+today.slice(0,4)
  const birthday=!!field.closest('.coupleCard')
  if(birthday){
   header.prepend(years)
   for(let y=limit;y>=Math.max(1,limit-120);y--)add(years,'option',String(y)).value=y
   add(years,'option',prompts[2]).value='input'
   years.onchange=()=>{
    if(years.value==='input'){years.hidden=true;year.hidden=false;year.focus();year.select();return}
    year.value=years.value;jump()
   }
  }else years.hidden=true
  const grid=add(panel,'div','','date-grid')
  const state=add(panel,'div','','date-state');state.role='status'
  let hour,minute
  if(timed){
   const line=add(panel,'div','','clock-line')
   add(line,'span',words[9])
   function part(count,offset,name){
    const sel=add(line,'select')
    sel.setAttribute('aria-label',name)
    for(let n=0;n<count;n++)add(sel,'option',String(n).padStart(2,'0'))
    sel.value=initial.slice(offset,offset+2)
    sel.onchange=()=>error.textContent=''
    return sel
   }
   hour=part(24,11,labels[2]);add(line,'span',':');minute=part(60,14,labels[3])
  }
  const error=add(panel,'div','','date-error');error.role='alert'
  const actions=add(panel,'div','','date-actions')
  button(actions,words[6],()=>dialog.close())
  button(actions,words[8],()=>commit(''))
  button(actions,words[5],()=>{selected=today;cursor=new Date(today.slice(0,7)+'-01T00:00:00Z');render()}).disabled=today<min||today>max
  const apply=button(actions,words[7],()=>{
   if(apply.disabled)return
   const value=selected+(timed?'T'+hour.value+':'+minute.value:'')
   if(timed&&(Date.parse(value+'+09:00')<=Date.now())){error.textContent=words[10];return}
   commit(value)
  },'apply')
  function commit(value){
   dialog.close()
   if(!field.isConnected||field.disabled)return
   if(onCommit)onCommit(value)
   else if(field.value===value)return
   if(!onCommit)villageAudio.ui(12)
   field.value=value
   for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}))
  }
  function shift(n){cursor.setUTCMonth(cursor.getUTCMonth()+n);render()}
  function jump(){
   const y=year.valueAsNumber
   if(!year.validity.valid||!Number.isInteger(y)||y<+year.min||y>+year.max){
    state.textContent=prompts[3];apply.disabled=true;return
   }
   cursor.setUTCFullYear(y,+month.value,1)
   const id=iso(cursor).slice(0,7)
   if(id<first||id>last)cursor=new Date((id<first?first:last)+'-01T00:00:00Z')
   render()
  }
  year.oninput=()=>{apply.disabled=true;state.textContent=prompts[0]}
  year.onchange=month.onchange=jump
  year.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();year.blur()}}
  function render(){
   const y=cursor.getUTCFullYear(),m=cursor.getUTCMonth()
   year.value=y;month.value=m
   const id=iso(cursor).slice(0,7)
   if(birthday){
    years.value=String(y);years.hidden=years.selectedIndex<0;year.hidden=!years.hidden
   }
   prev.disabled=id<=first;next.disabled=id>=last
   for(const opt of month.options){
    const key=id.slice(0,5)+String(+opt.value+1).padStart(2,'0')
    opt.disabled=key<first||key>last
   }
   grid.replaceChildren();error.textContent=''
   for(let i=0;i<7;i++)add(grid,'small',fmt(new Date(Date.UTC(2024,0,7+i)),{weekday:'short'}))
   for(let i=0;i<cursor.getUTCDay();i++)add(grid,'span')
   for(let d=new Date(cursor);d.getUTCMonth()===m;d.setUTCDate(d.getUTCDate()+1)){
    const key=iso(d)
    const b=button(grid,d.getUTCDate(),()=>{
     selected=key;error.textContent='';mark()
    })
    b.dataset.day=key;b.disabled=key<min||key>max
    b.setAttribute('aria-label',dateText(key))
    if(key===today)b.setAttribute('aria-current','date')
   }
   mark()
  }
  function mark(){
   for(const el of grid.querySelectorAll('button'))el.setAttribute('aria-pressed',el.dataset.day===selected)
   apply.disabled=selected.slice(0,7)!==iso(cursor).slice(0,7)
   state.textContent=apply.disabled?prompts[0]:dateText(selected)
  }
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.onclose=()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})}
  render();document.body.append(dialog);dialog.showModal()
 }
 // Store only new comment IDs in this browser, per recipient and memory.
 function commentFlags(){
  let observer
  const key=(actor,post)=>'cj.v5.unseen.'+actor+'.'+post.id
  function get(actor,post){
   try{return new Set(JSON.parse(localStorage.getItem(key(actor,post))||'[]'))}catch{return new Set()}
  }
  function put(actor,post,ids){
   try{
    const k=key(actor,post)
    if(ids.size)localStorage.setItem(k,JSON.stringify([...ids]))
    else localStorage.removeItem(k)
   }catch{}
  }
  function saved(post,next){
   const old=new Set(post.comments.map(v=>v.id))
   for(const actor of ['chris','juliet']){
    const ids=get(actor,post)
    const current=new Set((next?.comments||[]).filter(v=>v.actor!==actor&&(!old.has(v.id)||ids.has(v.id))).map(v=>v.id))
    if(ids.size||current.size)put(actor,post,current)
   }
  }
  function reset(){observer?.disconnect();observer=null}
  function show(post,actor,box,meta,v){
   if(v.actor===actor||!get(actor,post).has(v.id))return
   meta.dataset.medal='unread'
   meta.prepend(({ko:'새 댓글',ja:'新着',en:'New'})[lang]+' · ')
   if(!observer)observer=new IntersectionObserver(entries=>{
    if(document.hidden)return
    const ids=get(actor,post)
    for(const entry of entries)if(entry.isIntersecting&&entry.intersectionRatio>=.6&&entry.target.isConnected){
     ids.delete(entry.target.dataset.commentId)
     observer?.unobserve(entry.target)
    }
    put(actor,post,ids)
   },{root:box,threshold:.6})
   meta.dataset.commentId=v.id;observer.observe(meta)
  }
  return {reset,saved,show,get}
 }
 return {empty,picker,dateText,timestamp,commentFlags}
})()
