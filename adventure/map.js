'use strict'
const adventureMap=(()=>{
 const lang=document.documentElement.lang
 const [gate,title,home,light,rec,explore,close,risk,health,...names]={
 ko:['왕국의 성문','월드맵','마을로','낮과 밤 전환','권장','탐험하기','지도 보기','권장 레벨보다 낮아 위험해요.','HP','황금빛 사막','영원의 빙하','달빛 요정의 숲','화염의 화산섬','잊혀진 고성','천공의 신전','사랑의 성역'],
 en:['Royal Gate','World Map','Village','Switch day and night','Rec.','Explore','View map','Below recommended level. High risk.','HP','Golden Sands','Eternal Glacier','Moonlit Fairy Forest','Volcanic Isle','Forgotten Castle','Sky Temple','Sanctuary of Love'],
 ja:['王国の門','世界地図','村に戻る','昼夜切替','推奨','探索する','地図に戻る','推奨レベル未満のため危険です。','HP','黄金の砂漠','永遠の氷河','月光の妖精の森','炎の火山島','忘れられた古城','天空の神殿','愛の聖域']
 }[lang]
 const entry=document.createElement('button')
 entry.className='house royalGate'
 entry.innerHTML='<img alt="" src="adventure/gate.webp"><span>'+gate+'</span>'
 places.push(['royal',gate,50,82,25])
 buildings.push(entry)
 world.append(entry)
 entry.onclick=()=>go(10)
 const map=document.createElement('dialog')
 map.id='aMap'
 map.setAttribute('aria-label',title)
 map.innerHTML='<div class="aLoss" role="status"></div><div class="aStage"></div><div class="aHead"><button class="aHome">'+home+'</button><button class="aSky" aria-label="'+light+'"><b></b> '+title+'</button><span class="aMeter" title="'+health+'">HP —</span></div><div class="aSheet" inert aria-live="polite"></div><div class="aShade" hidden><div class="aPost"></div></div>'
 $('main').append(map)
 const q=s=>map.querySelector(s),stage=q('.aStage'),sheet=q('.aSheet'),shade=q('.aShade'),post=q('.aPost')
 const hideLabel={ko:'정보창 닫기',en:'Close region details',ja:'エリア情報を閉じる'}[lang]
 const coords=[[21,56,1,15],[81,55,10,25],[21,28,20,40],[81,28,35,55],[50,44,50,75],[50,16,70,100],[82,71],[50,87]]
 let selected=-1,level=1,night=false,manual=false
 const pins=coords.map(([x,y],i)=>{
  const b=document.createElement('button')
  b.className='aPin'
  b.style.cssText='left:'+x+'%;top:'+y+'%'
  b.setAttribute('aria-label',names[i]||home)
  b.innerHTML='<i>'+(i===7?'♥':'✦')+'</i>'
  b.onclick=()=>i===7?leave():i===0?enterDesert():i===selected?clearSelection():choose(i)
  stage.append(b);return b
 })
 function sky(n){
  night=n;map.classList.toggle('aNight',n)
  q('.aSky b').textContent=n?'☾':'☀'
  q('.aSky').setAttribute('aria-pressed',String(n))
 }
 const auto=()=>sky(['late','night'].includes(document.documentElement.dataset.sky))
 new MutationObserver(()=>{if(map.open&&!manual)auto()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-sky']})
 q('.aSky').onclick=()=>{manual=true;sky(!night)}
 function clearSelection(){
  const previous=selected
  selected=-1
  sheet.inert=true
  sheet.classList.toggle('aVisible',false)
  pins.forEach(b=>b.setAttribute('aria-pressed','false'))
  if(map.open && previous>=0)pins[previous].focus({preventScroll:true})
 }
 stage.onclick=e=>{if(e.target===stage)clearSelection()}
 let swipe=null
 sheet.onpointerdown=e=>{
  if(e.isPrimary && e.button===0)swipe=[e.pointerId,e.clientX,e.clientY]
 }
 sheet.onpointercancel=()=>{swipe=null}
 map.onpointerup=e=>{
  if(!swipe||e.pointerId!==swipe[0])return
  const [,x,y]=swipe
  swipe=null
  const dy=e.clientY-y
  if(dy>38 && dy>Math.abs(e.clientX-x)*1.3)clearSelection()
 }
 const [steps,saved,fail,defeat,recovery,trial,back,resume,notice,...labels]={
 ko:['칸','저장 완료','저장 공간을 확인하고 다시 시도해 주세요.','쓰러졌어요. 마을로 돌아가 HP를 회복해요.','이동은 자유롭게 · 마을 귀환 시 HP 전부 회복','모험 테스트','무료 귀환','이어하기','전투 피해만 적용돼요. 보상은 없어요.','일반 길 5칸','험한 길 5칸','일반 전투','정예 전투','보스 전투','상자 열기','NPC 대화','이벤트'],
 en:['tiles','Saved','Check browser storage and try again.','Defeated. Returning to the village for full HP.','Free movement · Return to the village for full HP','Adventure test','Return free','Resume','Combat damage only. No rewards.','Path · 5 tiles','Rough · 5 tiles','Battle','Elite','Boss','Chest','Talk','Event'],
 ja:['マス','保存済み','空き容量を確認し、もう一度お試しください。','倒れました。村に戻って全回復します。','移動は自由 · 村に戻るとHP全回復','冒険テスト','無料で帰還','続きから','戦闘ダメージのみ。報酬はありません。','通常の道 5マス','険しい道 5マス','通常戦','強敵戦','ボス戦','宝箱','NPCと話す','イベント']
 }[lang]
 let record=null,pending=false,timer,returning=false
 const distance=row=>5*(row[0]+row[1])
 const hasTrail=i=>record?.regions[i]?.some(Boolean)||(i===0&&record?.desert?.total>0)
 function refresh(message=''){
  try{record=journey.read(who)}catch{record=null}
  const defense=record?journey.stats(who,localStorage,Date.now()).defense:0
  q('.aMeter').textContent=journey.label(record)
  pins.forEach((pin,i)=>pin.classList.toggle('visited',!!hasTrail(i)))
  if(!shade.hidden && selected>=0){
   const row=record?.regions[selected]
   const n=row?distance(row)+(selected===0?Math.floor((record.desert?.total||0)/17500):0):0
   post.querySelector('.trailMeter').textContent=journey.label(record)
   post.querySelector('.trailBar').max=record?.max||1
   post.querySelector('.trailBar').value=record?.hp||0
   post.querySelector('.trailSteps').textContent=(row?n:'—')+' '+steps
   post.querySelector('.trailHero').style.left=(10+80*(n/5%10)/9)+'%'
   if(message||!record)post.querySelector('.trailMsg').textContent=record?message:fail
   labels.forEach((label,k)=>{
    const b=post.querySelector('.move'+k)
    const hit=journey.damage(k,defense)
    b.querySelector('b').textContent=hit?'−'+hit+' HP':''
    b.querySelector('small').textContent='×'+(row?.[k]??'—')
   })
  }
 }
 async function spend(i,k){
  if(pending||returning||i!==selected||shade.hidden)return
  pending=true
  const actor=who
  let result
  try{
   const {defeated,lost}=await journey.run(actor,i,k)
   result=lost?'−'+lost+' HP':saved
   if(defeated&&map.open&&actor===who){
    returning=true
    map.classList.toggle('down',true)
    q('.aLoss').textContent=defeat
    timer=setTimeout(leave,1600)
   }
  }catch{result=fail}
  pending=false
  if(map.open && actor===who)refresh(selected===i?result:'')
 }
 let endPreview=null
 const walkLabel={ko:'사막 걷기',en:'Walk the desert',ja:'砂漠を歩く'}[lang]
 const desertLabel={ko:'사막 지형 보기',en:'View desert',ja:'砂漠の地形を見る'}[lang]
 function previewDesert(play=false){
  const panel=document.createElement('div')
  map.append(panel)
  shade.inert=true
  endPreview=sandView(panel,()=>{
   panel.remove()
   shade.inert=false
   endPreview=null
   refresh();post.querySelector('.dLaunch').focus({preventScroll:true})
  },play?who:null,leave)
 }
 function enterDesert(source){
  if(endPreview||returning||pending)return
  if(!source)clearSelection()
  const panel=document.createElement('div')
  map.append(panel)
  stage.inert=sheet.inert=q('.aHead').inert=shade.inert=true
  function done(toVillage){
   panel.remove();endPreview=null;shade.inert=false
   stage.inert=q('.aHead').inert=!shade.hidden
   refresh()
   if(!map.open)return
   if(toVillage){leave();return}
   if(source)source.focus({preventScroll:true})
   else{choose(0);pins[0].focus({preventScroll:true})}
  }
  endPreview=openField(panel,who,()=>done(false),()=>done(true),undefined,false,manual?(night?"night":"day"):null)
 }
 function trail(i,pic,name,warning){
  const buttons=labels.map((label,k)=>'<button class="move'+k+'"><span>'+label+'</span><b></b><small></small></button>').join('')
  post.innerHTML='<button class="aX" aria-label="'+close+'">×</button>'+pic.replace('</div>','<img alt="" class="trailHero" src="'+adventureGear.path(who,adventureGear.read(who))+'"><span class="trailSteps"></span></div>')+
    '<div class="trailMeta">'+name+'</div>'+warning+'<div class="trailStatus"><span class="trailWho"></span><b class="trailMeter"></b></div><progress class="trailBar" max="100" aria-label="'+health+'"></progress><div>'+recovery+'</div><div class="trailCaption">'+trial+' · '+notice+'</div><div class="trailButtons">'+buttons+'</div><div class="trailMsg" role="status"></div><div class="trailNav"><button class="aGo">'+close+'</button><button class="aReturn">'+back+'</button></div>'
  if(i===0){
   const button=document.createElement('button')
   button.className='dLaunch'
   button.textContent=desertLabel
   button.onclick=()=>previewDesert(false)
   const large=document.createElement('button')
   large.className='dLaunch r6Launch'
   large.textContent={ko:'대형 사막 체험',en:'Explore large field',ja:'広域マップ体験'}[lang]+' · R6'
   large.onclick=()=>enterDesert(large)
   const walkButton=document.createElement('button')
   walkButton.className='dLaunch'
   walkButton.textContent=walkLabel
   walkButton.onclick=()=>previewDesert(true)
   post.querySelector('.trailMeta').after(large,walkButton,button)
  }
  post.querySelector('.trailWho').textContent=couple.byId[who]
  shade.hidden=false
  stage.inert=sheet.inert=q('.aHead').inert=true
  post.querySelector('.aX').onclick=dismiss
  post.querySelector('.aGo').onclick=dismiss
  post.querySelector('.aReturn').onclick=leave
  labels.forEach((_,k)=>post.querySelector('.move'+k).onclick=()=>spend(i,k))
  refresh(hasTrail(i)?saved:'')
  post.querySelector('.aX').focus({preventScroll:true})
  post.scrollTop=0
 }
 function syncJourney(){
  if(!map.open)return
  refresh()
 }
 window.addEventListener('storage',e=>{if(!e.key||e.key===journey.key(who))syncJourney()})
 window.addEventListener('pageshow',syncJourney)
 document.addEventListener('visibilitychange',syncJourney)
 function choose(i){
  selected=i
  pins.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  const [,,min,max]=coords[i]
  const range=min?rec+' Lv. '+min+'–'+max:'♥'
  const name='<strong>'+names[i]+'</strong><small>'+range+'</small>'
  const pic='<div class="aArt" style="--side:'+(i%2?83.333:16.667)+'%;background-position:'+(i%2*100)+'% '+(Math.floor(i/2)*100/3)+'%"></div>'
  const action='<button class="aGo">✧ '+(hasTrail(i)?resume:explore)+' ✧</button>'
  sheet.inert=false
  sheet.classList.toggle('aVisible',true)
  sheet.innerHTML='<button class="aClose" aria-label="'+hideLabel+'">×</button><div class="aRow">'+pic+'<div>'+name+'<div class="aLoot">'+['gift',['seeds','capsule','garden','bag','history','rose','mail'][i],'heart'].map(k=>'<img alt="" src="img/icons/'+k+'.webp">').join('')+'</div></div></div>'+action
  sheet.querySelector('.aClose').onclick=clearSelection
  sheet.querySelector('.aGo').onclick=()=>{
   if(selected!==i)return
   trail(i,pic,name,level<min?'<p class="aRisk">Lv. '+level+' · '+risk+'</p>':'')
  }
 }
 function dismiss(){
  shade.hidden=true
  stage.inert=sheet.inert=q('.aHead').inert=false
  if(map.open)choose(selected)
  pins[selected].focus({preventScroll:true})
 }
 function leave(){map.close()}
 q('.aHome').onclick=leave
 map.oncancel=e=>{if(returning){e.preventDefault();return}if(endPreview){e.preventDefault();endPreview()}else if(!shade.hidden){e.preventDefault();dismiss()}else if(selected>=0){e.preventDefault();clearSelection()}}
 map.onclose=()=>{
  if(endPreview)endPreview()
  clearTimeout(timer);returning=false;map.classList.toggle('down',false)
  q('.aLoss').textContent=''
  try{Promise.resolve(journey.rest(who)).catch(()=>alert(fail))}catch{alert(fail)}
  if(!shade.hidden)dismiss()
  at=17;pos=[...points[17]];reset(false);entry.focus({preventScroll:true})
 }
 function open(){
  world.inert=nav.inert=true
  manual=false;auto()
  try{const s=growthEngine.read(localStorage,Date.now());level=growthEngine.stats(s[who],s.rom).lv}catch{level=1}
  shade.hidden=true;swipe=null;clearSelection()
  refresh()
  map.showModal()
  villageAudio.ui(19)
 }
 return {open}
})()
