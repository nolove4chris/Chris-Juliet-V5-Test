;(()=>{
 const lang=document.documentElement.lang
 const key='cj.v5.language', valid=x=>['ko','ja','en'].includes(x)
 const query=new URL(location.href).searchParams.get('lang')
 let saved
 try{saved=localStorage.getItem(key)}catch{}
 const first=(navigator.language||'ko').split('-')[0]
 const target=valid(query)?query:lang!=='ko'?lang:valid(saved)?saved:valid(first)?first:'ko'
 function select(code){
  try{localStorage.setItem(key,code)}catch{}
  if(code===lang)return
  const next=new URL(code==='ko'?'index.html':code+'.html',location.href)
  next.searchParams.set('lang',code)
  location.replace(next.href)
 }
 if(valid(query)||target!==lang)select(target)
 window.switchSettingsLanguage=code=>{
  if(code===lang||!valid(code))return
  try{sessionStorage.setItem('cj.v5.switchActor',who)}catch{}
  select(code)
 }
 window.addEventListener('DOMContentLoaded',()=>{
  try{
   const actor=sessionStorage.getItem('cj.v5.switchActor')
   sessionStorage.removeItem('cj.v5.switchActor')
   if(actor==='juliet'||actor==='chris')change(actor)
  }catch{}
 })
})()
const settingsText={
 ko:['설정','우리 프로필','언어','시간대','그래픽','사진 모드','도움말','닫기','뒤로','캐릭터 선택','마을 조명','강물 반짝임','정원의 반딧불이','켜짐','꺼짐','광장 촬영','메뉴와 이름표를 숨겨요. 기기의 스크린샷 기능으로 촬영한 뒤 화면을 탭하면 돌아와요.','광장 둘러보기','가고 싶은 건물을 누르면 선택한 캐릭터가 걸어가요. 하단의 두 캐릭터 버튼으로 캐릭터를 바꿀 수 있어요.','정원과 우리 집','가방에서 소품을 꺼내 배치한 뒤 저장하세요. 두 사람을 같은 소품 옆에 세우면 함께하는 동작이 시작돼요.','거래소와 편지','거래소에서 상대의 토큰을 사고팔 때 이유를 남겨요. 우체국에서 보낸 편지는 상대 캐릭터로 바꿔서 읽을 수 있어요.','기록은 어디에 저장되나요?','V5.0 테스트 기록은 이 브라우저에만 저장돼요. 브라우저 데이터를 삭제하면 사라질 수 있어요.','이 브라우저의 표시 언어','광장 · 정원 · 우리 집','화면을 탭해 돌아가기'],
 ja:['設定','ふたりのプロフィール','言語','時間帯','グラフィック','撮影モード','ヘルプ','閉じる','戻る','キャラクターを選ぶ','村の灯り','川のきらめき','庭のホタル','オン','オフ','広場で撮影','メニューと名前を隠します。端末でスクリーンショットを撮ったら、画面をタップして戻ってね。','村を歩く','建物をタップすると、選んだキャラクターが歩いていくよ。画面下のキャラクターをタップして交代できます。','庭とふたりの家','バッグから小物を出して配置し、保存してね。ふたりを同じ小物のそばに移動させると、特別なしぐさが始まるよ。','取引所と手紙','相手のトークンを売買するときは理由も書いてね。送った手紙は相手のキャラクターに切り替えると読めます。','記録の保存先は？','V5.0のテスト記録はこのブラウザにだけ保存されます。ブラウザのデータを削除すると記録も消える場合があります。','このブラウザの表示言語','広場・庭・ふたりの家','画面をタップして戻る'],
 en:['Settings','Our profile','Language','Time of day','Graphics','Photo mode','Help','Close','Back','Choose a character','Village lights','River sparkles','Garden fireflies','On','Off','Hide plaza menus','Take a screenshot on your device while the menus and names are hidden. Tap anywhere to return.','Explore the village','Tap a building to walk there. Switch characters at the bottom of the plaza.','Garden and home','Place an item from your bag and save. Move both characters near the same item to see a moment together.','Trading and letters','Leave a note when trading your partner’s tokens. Switch characters to read letters sent through the post office.','Where are records saved?','V5.0 test records stay in this browser. Clearing browser data may erase them.','Display language for this browser','Plaza, garden and home','Tap to return']
}[document.documentElement.lang]

// Drafts are private to this tab and character. No draft data goes into the saved ledger.
const keepDraft=(()=>{
 const memory=new Map(),bindings=new WeakMap()
 const messages={
 ko:['작성 중인 내용을 이 탭에 임시 저장하고 닫을까요?','임시 저장 공간이 부족해요. 새로고침하면 내용이 사라질 수 있어요. 닫을까요?','저장하지 못했어요. 저장 공간과 권한을 확인한 뒤 다시 시도해 주세요.','체험 모드 · 예시 포함','체험 모드로 전환','내 거래로 돌아가기','내 거래','사진을 처리하고 있어요. 잠시 후 다시 시도해 주세요.'],
 ja:['このタブに下書きを残して閉じますか？','下書きを保存できません。再読み込みすると内容が消える場合があります。閉じますか？','保存できませんでした。空き容量と保存の許可を確認して、もう一度お試しください。','体験モード · サンプルあり','体験モードへ','自分の取引に戻る','自分の取引','写真を処理しています。少し待ってからもう一度お試しください。'],
 en:['Keep a draft in this tab and close?','Your draft may be lost on reload because browser storage is unavailable. Close anyway?','Could not save. Check browser storage and permissions, then try again.','Demo · Sample data','Try demo mode','Back to my trades','My trades','Processing photo. Please try again in a moment.']
 }[document.documentElement.lang]
 function bind(container,id,fields,extra=()=>null){
  const key='cj.draft.71.'+who+'.'+id
  let draft=memory.get(key),volatile=false
  if(!draft)try{draft=JSON.parse(sessionStorage.getItem(key))}catch{}
  if(!Array.isArray(draft?.values)||draft.values.length!==fields.length||draft.values.some(v=>typeof v!=='string'))draft=null
  const values=()=>fields.map(el=>el.value)
  const initial=draft?.initial||values()
  if(draft)fields.forEach((el,i)=>el.value=draft.values[i])
  function clear(){
   draft=null;memory.delete(key)
   try{sessionStorage.removeItem(key)}catch{}
  }
  function save(){
   const current=values(),state=extra()
   if(!state&&current.every((v,i)=>v===initial[i]))return clear()
   draft={values:current,initial,state};memory.set(key,draft)
   try{sessionStorage.setItem(key,JSON.stringify(draft));volatile=false}catch{volatile=true}
  }
  fields.forEach(el=>el.addEventListener('input',save))
  const api={save,clear,state:draft?.state,leave:()=>!draft||gameQuestion(container,messages[+volatile],volatile?'warning':'draft')}
  bindings.set(container,{api,first:fields[0]})
  if(container.nodeType===1)queueMicrotask(()=>splitEditor(container,fields[0]))
  return api
 }
 function current(el){const b=bindings.get(el);return b&&el.contains(b.first)?b.api:null}
 return {bind,messages,leave:el=>current(el)?.leave()??true,clear:el=>current(el)?.clear()}
})()

// Reuse a native modal's focus handling, with the current location's artwork.
function gameQuestion(source,message,kind='draft'){
 const words={
  ko:['취소','확인','삭제','편지를 보낼까요?','보내기','뒤로'],
  ja:['キャンセル','確認','削除','手紙を送りますか？','送る','戻る'],
  en:['Cancel','Confirm','Delete','Send this letter?','Send','Back']
 }[document.documentElement.lang]
 if(document.querySelector('dialog.cj-question[open]'))return false
 const modal=document.createElement('dialog')
 modal.className='cj-question';modal.dataset.kind=kind
 modal.dataset.skin=getComputedStyle(source).getPropertyValue('--cj-skin').trim()||'sakura'
 modal.setAttribute('aria-labelledby','cj-prompt')
 const msg=document.createElement('strong')
 msg.id='cj-prompt';msg.textContent=message||words[3]
 const form=document.createElement('form');form.method='dialog'
 const control=(i,cls,yes=false)=>{
  const b=document.createElement('button')
  b.className=cls;b.textContent=words[i];b.value=yes?'yes':'no'
  b.setAttribute('aria-label',words[i]);return b
 }
 const cancel=control(0,'cj-cancel');cancel.autofocus=true
 const accept=control(kind==='danger'?2:kind==='send'?4:1,kind==='danger'||kind==='warning'?'cj-danger':'cj-accept',true)
 if(kind==='profile'||kind==='layout'){
  form.className='cj-choice'
  cancel.textContent=editCopy[1];cancel.setAttribute('aria-label',editCopy[1])
  accept.textContent=editCopy[3];accept.setAttribute('aria-label',editCopy[3])
  const discard=control(2,'cj-danger')
  discard.value='discard';discard.textContent=editCopy[2];discard.setAttribute('aria-label',editCopy[2])
  form.append(msg,cancel,discard,accept)
 }else form.append(control(5,'cj-back'),msg,cancel,accept)
 modal.append(form)
 modal.onkeydown=e=>e.stopPropagation()
 document.body.append(modal)
 return new Promise(resolve=>{
  modal.onclose=()=>{modal.remove();resolve(modal.returnValue==='discard'?'discard':modal.returnValue==='yes')}
  modal.showModal();villageAudio.ui(9)
 })
}

// Back artwork replaces the original text chevron in localized dock labels.
document.addEventListener?.('DOMContentLoaded',()=>{
 for(const el of document.querySelectorAll('.dock button:first-child,.lsBar button:first-child')){
  if(el.firstChild?.nodeType===3)el.firstChild.data=el.firstChild.data.replace(/^‹\s*/,'')
 }
})

// STEP 7-4A. Shared controls use the selected game language.
const editCopy={
 ko:['변경한 프로필을 저장할까요?','계속 수정','저장하지 않기','저장','꾸미기를 끝낼까요? 저장하지 않은 배치는 사라져요.','실행 취소','다시 실행','저장 전'],
 en:['Save your profile changes?','Keep editing','Discard changes','Save','Finish decorating? Unsaved changes will be lost.','Undo','Redo','Unsaved'],
 ja:['プロフィールの変更を保存しますか？','編集を続ける','保存せずに戻る','保存','模様替えを終了しますか？ 保存していない変更は失われます。','元に戻す','やり直す','未保存']
}[document.documentElement.lang]

function layoutHistory(tools,restore){
 const row=tools.lastElementChild
 const make=(label,icon,delta)=>{
  const b=document.createElement('button')
  b.type='button';b.className='cj-history'
  b.setAttribute('aria-label',label);b.title=label;b.textContent=icon
  b.onclick=()=>{const frame=frames[pos+delta];if(frame){pos+=delta;restore(structuredClone(frame));paint()}}
  return b
 }
 let frames=[],pos=0,base
 const undo=make(editCopy[5],'↶',-1),redo=make(editCopy[6],'↷',1)
 row.prepend(undo,redo)
 const notice=document.createElement('small')
 notice.className='cj-unsaved';notice.textContent=editCopy[7];notice.role='status'
 tools.append(notice)
 const key=items=>JSON.stringify(items,(k,v)=>k==='flip'&&!v?undefined:v)
 function paint(){
  undo.disabled=pos===0;redo.disabled=pos===frames.length-1
  notice.hidden=base===key(frames[pos].items)
 }
 function reset(items){base=key(items);frames=[structuredClone({items,index:-1,original:null})];pos=0;paint()}
 function record(items,pick,original){
  const frame={items,index:items.indexOf(pick),original}
  if(key(items)===key(frames[pos].items))frames[pos]=structuredClone(frame)
  else{
   frames.splice(pos+1,Infinity,structuredClone(frame))
   if(frames.length>60)frames.shift()
   pos=frames.length-1
  }
  paint()
 }
 return {reset,record,dirty:items=>base!==key(items)}
}

// Keep form elements in their original form and scroll only the field group.
function splitEditor(card,first){
 if(!card.contains(first))return
 const host=first.form||card,footer=host.lastElementChild
 if(!footer?.matches('.row,.act,.options'))return
 const area=document.createElement('div')
 area.className='cj-fields'
 const children=[...host.children].slice(host===card?1:0,-1)
 for(const child of children){
  if(child.matches('#quote,#mailStatus,.error,[role=alert]'))continue
  area.append(child)
 }
 host.insertBefore(area,host===card?card.firstElementChild.nextElementSibling:host.firstElementChild)
}

// Actual hits take precedence. Use the nearest visible small prop only in empty space.
function nearbyProp(event,selector){
 let best=null,distance=Infinity
 for(const el of event.currentTarget.querySelectorAll(selector)){
  const r=el.getBoundingClientRect()
  if(!r.width||!r.height||r.width>=44&&r.height>=44)continue
  const dx=Math.abs(event.clientX-r.left-r.width/2),dy=Math.abs(event.clientY-r.top-r.height/2)
  if(dx>Math.max(22,r.width/2)||dy>Math.max(22,r.height/2))continue
  const d=Math.hypot(Math.max(0,dx-r.width/2),Math.max(0,dy-r.height/2))
  if(d<distance){best=el;distance=d}
 }
 return best
}

// STEP 7-4B. Keep the same item IDs, order signs and quantities across locales.
const uxText={
 ko:['배치 확정','배치 취소','편집 종료','전체 저장','배치했어요. 전체 저장을 눌러 마무리하세요.','배치 중','위치 찾기','선택한 소품을 옮기거나 회수하세요.','칭찬하기','서운함 표현','고마웠던 만큼 마음 점수를 더해요.','서운했던 만큼 마음 점수를 빼요.','마음 점수','이유를 남겨 주세요 · 필수','보유 토큰','상점'],
 en:['Place','Cancel','Exit edit','Save all','Placed. Tap Save all to keep your changes.','In use','Find item','Move the selected item or return it to your bag.','Say thanks','Speak up','Add points to show your appreciation.','Subtract points and share what hurt.','Heart points','Reason · Required','Tokens held','Shop'],
 ja:['配置する','取り消す','編集終了','すべて保存','配置しました。「すべて保存」で確定します。','配置中','場所を探す','選んだアイテムを移動するか、バッグに戻せます。','ほめる','モヤモヤを伝える','ありがとうの気持ちをポイントにして加えます。','残念だった気持ちの分だけポイントを引きます。','気持ちポイント','理由を書いてください（必須）','保有トークン','お店']
}[document.documentElement.lang]
function labelEditor(prefix){
 for(const [key,i] of [['Accept',0],['Reject',1],['Cancel',2],['Save',3]]){
  const b=document.getElementById(prefix+key)
  b.setAttribute('aria-label',uxText[i]);b.title=uxText[i]
  if(i<2){const span=document.createElement('span');span.textContent=uxText[i];b.append(span)}
  else b.textContent=uxText[i]
 }
}
