const welcome=(()=>{
const lang=document.documentElement.lang,langs=['ko','ja','en'],index=langs.indexOf(lang)
const copy=[
['우리의 이야기 시작하기','이전','다음','캐릭터 선택','처음으로','마음을 거래하세요','고마웠던 순간엔 매수, 서운했던 순간엔 매도.\n그날의 마음을 차트에 담아 보세요.','진심을 전하세요','말로 하기 쑥스러운 한마디를\n편지에 담아 보내세요.','둘만의 세계를 만드세요','함께 꽃을 심고 집을 꾸미며\n둘만의 추억을 쌓아 보세요.','누구로 시작할까요?'],
['ふたりの物語を始める','戻る','次へ','キャラクター選択','最初に戻る','気持ちを取引してみよう','うれしいときは買い、寂しいときは売り。\nその日の気持ちをチャートに残そう。','想いを届けよう','面と向かって言えないひと言を、\n手紙に書いて届けよう。','ふたりだけの世界を作ろう','一緒に花を植えて、お部屋を飾って、\nふたりの思い出を増やそう。','どちらで始めますか？'],
['Start our story','Back','Next','Choose a character','Back to start','Trade with your heart','Buy to say thanks. Sell when you feel hurt.\nSee your feelings unfold on a chart.','Send a little love','Write a letter to say what feels hard\nto say out loud.','Build a world together','Plant flowers and decorate your home.\nMake memories along the way.','Who will you play as?']]
const t=copy[index],a=[
['건너뛰기','내 닉네임','우리 프로필','마을에 들어가기','나중에 설정','생일과 연애 시작일은 선택 사항이에요.','처음 화면 다시 보기','닫기','계속','닉네임은 1~8자로 입력해 주세요. < > & 기호는 쓸 수 없어요.','언어','마음 토큰은 두 사람만의 점수예요.'],
['スキップ','ニックネーム','ふたりのプロフィール','村に入る','あとで設定','誕生日と交際開始日はあとからでも登録できます。','オープニングをもう一度見る','閉じる','次へ','名前は1〜8文字で入力してください。< > & は使えません。','言語','トークンはふたりだけのポイントです。'],
['Skip','My nickname','Our profile','Enter the village','Set up later','Birthdays and your start date are optional.','Replay the introduction','Close','Continue','Use 1–8 characters without < > or &.','Language','Tokens are points just for the two of you.']
][index]
const key='cj.v5.welcome.1',resume=key+'.replay'
const dialog=document.createElement('dialog')
dialog.id='welcome';document.body.append(dialog)
const art=n=>'img/welcome/'+n+'.webp'
let page=0,replaying=false,actor,form,nicks
function read(){try{return localStorage.getItem(key)}catch{return null}}
function returning(){try{return !!read()||Object.keys(localStorage).some(k=>k.startsWith('cj.test.v5.')&&(!k.includes('.exchange.')||JSON.parse(localStorage.getItem(k)).some(r=>!r.demo))||k==='cj.v5.boutique.owned')}catch{return false}}
function finish(){
 try{localStorage.setItem(key,who)}catch{}
 dialog.close();dialog.replaceChildren();form=null
}
function start(replay=false){
 if(replay)hanaTour.pause()
 replaying=replay;actor=who;nicks=couple.names.slice();form=null
 dialog.showModal();show(0)
}
function add(tag,cls,txt='',parent=dialog){
 const e=document.createElement(tag);e.className=cls;e.textContent=txt;parent.append(e);return e
}
function button(cls,txt,fn,parent){
 const e=add('button',cls,txt,parent);e.type='button';e.onclick=fn;return e
}
function image(n,cls,parent){const e=add('img',cls,'',parent);e.alt='';e.src=art(n);return e}
function remember(){
 if(form)nicks=Array.from(form.querySelectorAll('input[type=text]'),e=>e.value)
}
function choose(){
 const book=add('div','wBook')
 add('h2','wTitle',t[3],book);add('div','wPrompt',t[11],book)
 const cards=add('div','wCards','',book)
 const label=add('label','wNick',a[1],book),input=add('input','','',label)
 input.autocomplete='nickname';input.value=nicks[couple.ids.indexOf(actor)]
 const msg=add('div','wError','',book);msg.setAttribute('role','alert')
 input.oninput=()=>{nicks[couple.ids.indexOf(actor)]=input.value;msg.textContent=''}
 const choices=couple.ids.map((id,i)=>{
  const b=button('wCard','',()=>{
   actor=id;input.value=nicks[i];msg.textContent='';mark()
  },cards)
  image(id,'',b);add('span','',i?'Juliet':'Chris',b);return b
 })
 function mark(){choices.forEach((b,i)=>b.setAttribute('aria-pressed',actor===couple.ids[i]))}
 mark()
 function next(){
  let value=input.value.trim().normalize('NFC')
  if(!couple.validName(value)){msg.textContent=a[9];input.focus();return}
  nicks[couple.ids.indexOf(actor)]=value;show(5)
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();next()}}
 button('wPrimary',a[8],next,book)
}
function profile(){
 const book=add('div','wBook wSetup')
 add('h2','wTitle',a[2],book);add('div','wPrompt',a[5],book)
 const setup={get actor(){return actor},done:()=>{finish();if(!replaying){hanaTour.start();villageAudio.connected()}}}
 if(!form){
  couple.editor(book,setup)
  form=book.querySelector('form')
  form.querySelector('.profileSave').textContent=a[3]
  form.querySelectorAll('.actorChoice').forEach((b,i)=>{b.disabled=true;b.removeAttribute('aria-pressed');b.querySelector('span').textContent=i?'Juliet':'Chris'})
 }else book.append(form)
 form.querySelectorAll('input[type=text]').forEach((e,i)=>{e.value=nicks[i];e.closest('.coupleCard').classList.toggle('wMine',couple.ids[i]===actor)})
 form.querySelector('.saveNote').textContent=''
 form.dispatchEvent(new Event('input'))
}
function show(n){
 if(page===5)remember();page=n;dialog.replaceChildren();dialog.dataset.step=n
 dialog.setAttribute('aria-label',n===0?'Chris & Juliet':n===5?a[2]:n===4?t[3]:t[n*2+3])
 if(n===0){
  image('logo','wLogo').alt='Chris & Juliet · Buy love. Hold forever.'
  const sel=add('select','wSmall wRight');sel.setAttribute('aria-label',a[10])
  ;['한국어','日本語','English'].forEach((v,i)=>add('option','',v,sel).value=langs[i])
  sel.value=lang;sel.onchange=()=>{
   try{sessionStorage.setItem(resume,replaying?'1':'0')}catch{}
   switchSettingsLanguage(sel.value)
  }
  button('wPrimary',t[0],()=>show(1))
  button('wLater',replaying?a[7]:a[4],finish)
 }else{
  button('wSmall wBack','‹ '+t[1],()=>show(n-1))
  if(n<4){
   image(['','exchange','mail','garden'][n],'wScene')
   button('wSmall wRight',a[0],()=>show(4))
   const panel=add('div','wPaper')
   add('h2','',t[n*2+3],panel);add('div','wBody',t[n*2+4],panel)
   if(n===1)add('small','',a[11],panel)
   const dots=add('div','wDots','',panel)
   for(let j=1;j<=3;j++){let b=button('',j===n?'●':'○',()=>show(j),dots);b.setAttribute('aria-label',t[j*2+3]);b.setAttribute('aria-current',j===n?'step':'false')}
   button('wPrimary',n===3?t[3]:t[2],()=>show(n+1),panel)
  }else{
   if(n===4)button('wSmall wRight',replaying?a[7]:a[4],finish)
   if(n===4)choose();else profile()
  }
 }
 dialog.scrollTop=0;dialog.focus({preventScroll:true})
}
dialog.oncancel=e=>{e.preventDefault();if(page)show(page-1);else finish()}
dialog.onkeydown=e=>e.stopPropagation()
let x,y
dialog.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
dialog.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(page>0&&page<4&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)*1.5)show(page+(dx<0?1:-1))}
window.addEventListener('DOMContentLoaded',()=>{
 const saved=read()
 if(couple.ids.includes(saved)&&!sessionActor)change(saved)
 let again=false
 try{again=sessionStorage.getItem(resume)==='1';sessionStorage.removeItem(resume)}catch{}
 if(again||!returning())start(again)
})
let sessionActor=false
try{sessionActor=!!sessionStorage.getItem('cj.v5.switchActor')}catch{}
return {start,replay:a[6]}
})()
