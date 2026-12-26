const couple=(()=>{
 const key='cj.test.v5.profile.1',ids=['chris','juliet'],defaults=['Chris','Juliet'],day=86400000
 const lang=document.documentElement.lang
 const t={
 ko:['닉네임','생일','연애 시작일','함께한 날','저장','저장했어요','서로 다른 닉네임을 1~8자로 입력해 주세요. < > & 기호는 쓸 수 없어요.','오늘까지의 날짜를 선택해 주세요.','저장 공간과 권한을 확인해 주세요.','시작일을 정하면 함께한 날이 표시돼요','오늘 생일!','다음 기념일','캐릭터 선택','첫날부터 1일 · 도쿄 시간','두 사람의 닉네임과 날짜는 이 브라우저에만 저장돼요.'],
 ja:['ニックネーム','誕生日','付き合い始めた日','ふたりの日数','保存','保存しました','別々の名前を1〜8文字で入力してください。< > & は使えません。','今日以前の日付を選んでください。','ブラウザの空き容量と保存設定を確認してください。','記念日を選ぶと日数が表示されます','今日が誕生日！','次の記念日','キャラクターを選ぶ','初日を1日目として計算 · 東京時間','名前と日付はこのブラウザにのみ保存されます。'],
 en:['Nickname','Birthday','Together since','Days together','Save','Saved','Use two different names of 1–8 characters without < > or &.','Choose today or an earlier date.','Check browser storage and permissions.','Choose a start date to count your days together','Birthday today!','Next anniversary','Choose a character','Day one includes your first day · Tokyo time','Names and dates stay in this browser.']
 }[lang]
 const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10)
 const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&s>='0001-01-01'&&s<=today()&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
 const validName=s=>typeof s==='string'&&s.trim()&&[...s].length<=8&&!/[<>&\p{Cc}\p{Bidi_Control}]/u.test(s)&&/[^\p{Cf}\p{Z}\p{M}]/u.test(s)
 const diff=(a,b)=>(Date.parse(a)-Date.parse(b))/day
 function until(date,now=today(),anniversary=false){
  let year=Number(now.slice(0,4))
  function at(y){
   const stamp=y+date.slice(4)
   return Number.isFinite(Date.parse(stamp))&&new Date(stamp).toISOString().slice(0,10)===stamp?stamp:y+'-02-28'
  }
  let target=at(year)
  if(target<now||(anniversary&&target===date))target=at(year+1)
  return diff(target,now)
 }
 const countdown=n=>n?'D−'+n:'D-Day'
 const names=[...defaults],byId={get chris(){return names[0]},get juliet(){return names[1]}}
 let start='',birth=['','']
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data){
   ids.forEach((_,i)=>{if(validName(data.names?.[i]))names[i]=data.names[i];if(validDate(data.birth?.[i]))birth[i]=data.birth[i]})
   if(validDate(data.start))start=data.start
  }
 }catch{}
 function paint(){
  const badge=document.getElementById('dayCount')
  if(!badge)return
  badge.hidden=!start
  badge.textContent=start?'♥ D+'+(diff(today(),start)+1):''
  badge.title=t[3]
  if(document.getElementById('profileForm'))updateDates?.()
 }
 let updateDates
 function sync(){
  names.forEach((name,i)=>{
   for(const prefix of ['g','h']){
    const selectLabel=lang==='ko'?name+' 선택':lang==='ja'?name+'を選ぶ':'Select '+name
    document.getElementById(prefix+defaults[i])?.setAttribute('aria-label',selectLabel)
    document.querySelectorAll('#'+prefix+'Pair button')[i]?.setAttribute('aria-label',selectLabel)
    const b=document.querySelectorAll('#'+prefix+'PairPicker button')[i]
    if(b)b.textContent=name
   }
   const token=document.querySelectorAll('#prices .tokenName')[i]
   if(token)token.textContent=name
  })
  paint()
 }
 function editor(parent,setup){
  const make=(tag,cls,text,into)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;into.append(e);return e}
  const form=make('form','coupleForm','',parent);form.id='profileForm';form.noValidate=true
  const cards=make('div','coupleCards','',form),actors=[],fields=[],birthdays=[],counts=[]
  function field(host,label,type,val){
   const box=make('label','coupleLabel',label,host),input=make('input','','',box)
   input.type=type;input.value=val
   if(type==='date'){input.max=today();cjArt.picker(input,{compact:host!==form})}
   return input
  }
  function choose(i){if(setup)setup.actor=ids[i];else change(ids[i]);actors.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}
  ids.forEach((id,i)=>{
   const card=make('div','coupleCard','',cards)
   const b=make('button','actorChoice','',card);b.type='button';actors.push(b)
   b.setAttribute('aria-pressed',(setup?.actor||who)===id);b.setAttribute('aria-label',t[12]+' · '+names[i])
   b.onclick=()=>choose(i)
   const pic=make('img','','',b);pic.src=url(id+'/idle');pic.alt=''
   make('span','',names[i],b)
   fields.push(field(card,t[0],'text',names[i]))
   birthdays.push(field(card,t[1],'date',birth[i]))
   counts.push(make('div','birthdayLeft','',card))
  })
  const date=field(form,t[2],'date',start)
  if(!setup)form.hasChanges=()=>fields.some((el,i)=>el.value!==names[i])||
   birthdays.some((el,i)=>el.validity.badInput||el.value!==(birth[i]||''))||date.validity.badInput||date.value!==(start||'')
  const summary=make('div','ourDays','',form)
  const status=make('div','saveNote','',form);status.setAttribute('role','status')
  const save=make('button','profileSave',t[4],form);save.type='submit'
  make('small','profilePrivacy',t[14],form)
  updateDates=()=>{
   birthdays.forEach((b,i)=>{b.max=today();const n=validDate(b.value)?until(b.value):null;counts[i].textContent=n===null?'':n===0?t[10]:countdown(n)})
   date.max=today();summary.replaceChildren()
   if(validDate(date.value)){
    make('b','',t[3]+'  D+'+(diff(today(),date.value)+1),summary)
    make('div','',t[11]+'  '+countdown(until(date.value,today(),true)),summary)
    make('small','',t[13],summary)
   }else summary.textContent=t[9]
  }
  updateDates()
  form.oninput=()=>{status.textContent='';updateDates()}
  function fail(msg){status.textContent=msg;status.classList.add('problem');status.scrollIntoView({block:'nearest'})}
  form.onsubmit=e=>{
   e.preventDefault()
   const next=fields.map(f=>f.value.trim().normalize('NFC'))
   if(!next.every(validName)||next[0].toLowerCase()===next[1].toLowerCase())return fail(t[6])
   if([date,...birthdays].some(f=>f.validity.badInput||f.value&&!validDate(f.value)))return fail(t[7])
   const data={names:next,birth:birthdays.map(f=>f.value),start:date.value}
   try{localStorage.setItem(key,JSON.stringify(data))}catch{return fail(t[8])}
   start=data.start;birth=data.birth
   if(!setup)villageAudio.ui(6)
   next.forEach((v,i)=>{names[i]=fields[i].value=v;actors[i].lastChild.textContent=v;actors[i].setAttribute('aria-label',t[12]+' · '+v)})
   sync();change(setup?.actor||who);if(setup)setup.done()
   status.classList.remove('problem');status.textContent='✓ '+t[5]
  }
 }
 document.addEventListener('DOMContentLoaded',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint()})
 setInterval(paint,60000)
 return {celebrations:()=>({day:today(),birthday:birth.some(d=>d&&until(d)===0),anniversary:!!start&&until(start,today(),true)===0}),names,byId,ids,editor,until,diff,validDate,validName}
})()
