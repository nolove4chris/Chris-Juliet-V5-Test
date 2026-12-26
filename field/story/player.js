'use strict'
function storyPlayer(host,id,storage,night,done,trial=false,field=false){
 const {t,script,names,role,locations,area}=desertStory
 const read=()=>journey.read(id,storage)
 const panel=document.createElement('div')
 panel.className='cinema'
 panel.setAttribute('role','dialog')
 panel.setAttribute('aria-modal','true')
 let closed=false,working=false
 function close(){
  closed=true;panel.remove();window.removeEventListener('storage',refresh);done()
 }
 // Keep the final line human. Commit the duel before playing this one-shot
 // so reloads and retries resume combat without advancing the story twice.
 async function reveal(){
  const canvas=panel.firstChild
  panel.querySelector('.cineText').hidden=true
  panel.classList.add('stillLake')
  const next=document.createElement('canvas')
  panel.append(next)
  storyArt.paint(next,'ghost.change')
  const start=performance.now()
  while(!next.dataset.ready&&!next.hidden&&performance.now()-start<1200)
   await new Promise(resolve=>setTimeout(resolve,28))
  if(!next.dataset.ready)return
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!calm){
   for(let i=0;i<20;i++){
    const el=document.createElement('i')
    panel.append(el)
    el.style.left=(6+(i*37)%89)+'%'
    el.animate([{opacity:0},{opacity:.95,offset:.28},{opacity:0,transform:'translateY(-58cqh)'}],
     {duration:780,delay:220+i%6*45})
   }
  }
  await next.animate(calm?[{opacity:1},{opacity:1}]:[
   {opacity:0},{opacity:0,offset:.14},{opacity:1,filter:'brightness(1.7)',offset:.32},
   {opacity:1,filter:'brightness(1)',offset:.52},{opacity:1,filter:'brightness(1)'}],
   {duration:calm?500:1440,fill:'forwards'}).finished.catch(()=>{})
 }
 function refresh(e){if(!working&&e.key===journey.key(id)&&panel.isConnected)show()}
 function show(){
  if(closed)return
  const s=read(),c=s.scene
  if(!c)return close()
  if(s.duel){
   panel.remove()
   desertBattle.open(host,id,show,s.duel.zone,-1,night,false,storage).catch(()=>{if(!closed)close()})
   return
  }
  const {r,phase,i}=c,lines=script(r,id)[phase]
  let [frame,speaker,line,options]=lines?.[i]||[]
  if(r===2&&phase==='start'&&i===0&&s.questions>=2){
   options=['진짜 아무도없어?|Is there really no one there?|本当に誰もいないの？','역시 신경끄는게 좋겠다|I’d better leave it alone after all.|やっぱり気にしないでおこう。']
  }
  let buttons=[],last=t('돌아가기|Return|戻る')
  if(lines){
   buttons=options?options.map((v,j)=>[t(v),j?'no':'yes']):[[t('다음|Next|次へ')+'  ›','next']]
   if(!options&&i+1<lines.length)buttons.unshift([t('건너뛰기|Skip|スキップ'),'skip'])
  }else{
   speaker=names[r];frame=role[r]+'.in.1'
   if(phase==='reward'){
    frame=role[r]+(c.peace?'.in.2':'.out.4')
    speaker='✦ '+t('보상 획득|Reward received|報酬獲得')
    line=c.items.map(k=>k==='storm'?t('원한의 폭풍|Storm of Grudges|怨念の嵐'):adventureGear.itemName(k)).join('  ·  ')
    if(r===2)line+=t('  —  왕좌로 가져가자.|  —  Take it to the throne.|　玉座へ届けよう。')
    if(trial&&r===2)buttons.push([t('왕좌로|To the throne|玉座へ'),'throne'])
   }else if(phase==='banish'){
    frame=i?'king.in.4':'king.in.3'
    line=i?'원한의 오아시스에서 단서를 찾자.|Seek a clue at the Oasis of Grudges.|怨念のオアシスで手掛かりを探そう。':script(r,id).start[0][2]
    if(i)speaker=locations[2]
    else last=t('다음|Next|次へ')
   }else if(phase==='echo'){
    frame='ghost.moon';speaker=locations[1]
    line='....|....|....'
   }else{
    line='쓰러졌다…|You fell…|力尽きた…'
    buttons.push([t('재도전|Retry|再挑戦'),'retry'])
   }
   buttons.push([last,'next'])
  }
  const shore=field&&r===2&&(phase==='echo'||phase==='start'&&i===0)
  panel.classList.toggle('shoreQuestion',shore)
  panel.innerHTML='<canvas></canvas><div class="cineText" aria-live="polite"><b></b><p></p><footer></footer></div>'
  host.append(panel)
  panel.classList.toggle('lakeTalk',r===2&&phase==='start'&&frame.startsWith('ghost.in.')&&i>0)
  if(!shore)storyArt.paint(panel.firstChild,frame)
  panel.querySelector('b').textContent=phase==='reward'?speaker:t(speaker)
  panel.querySelector('p').textContent=phase==='reward'?line:t(line)
  if(phase==='echo'){
   const message=panel.querySelector('p')
   panel.querySelector('footer').hidden=true
   setTimeout(()=>{
    if(!message.isConnected)return
    message.textContent=t('아무일도 일어나지 않는다|Nothing happens.|何も起こらない。')
    setTimeout(async()=>{
     if(!message.isConnected||working)return
     working=true
     try{
      await journey.locked(id,()=>{
       const current=read()
       if(current.duel||current.questions!==s.questions||JSON.stringify(current.scene)!==JSON.stringify(c))return
       desertStory.step(current,id,'next',night())
       storage.setItem(journey.key(id),JSON.stringify(current))
      })
      show()
     }catch{
      message.textContent=t('저장 실패. 다시 시도해 주세요.|Save failed. Try again.|保存できません。再試行してください。')
      panel.querySelector('footer').hidden=false
     }finally{working=false}
    },1300)
   },750)
  }
  for(const [label,action] of buttons){
   const btn=document.createElement('button')
   btn.textContent=label;panel.querySelector('footer').append(btn)
   btn.onclick=async()=>{
    if(working||!btn.isConnected)return
    working=true
    try{
     const transform=await journey.locked(id,()=>{
      const current=read()
      if(JSON.stringify(current.scene)!==JSON.stringify(c)||current.duel)return
      desertStory.step(current,id,action,night())
      if(action==='throne')desertStory.begin(current,3,id,night())
      storage.setItem(journey.key(id),JSON.stringify(current))
      return r===2&&phase==='start'&&action==='next'&&!!current.duel
     })
     if(transform)await reveal().catch(()=>{})
     show()
    }catch{panel.querySelector('p').textContent=t('저장 실패. 다시 시도해 주세요.|Save failed. Try again.|保存できません。再試行してください。')}
    finally{working=false}
   }
  }
 }
 if(!trial)window.addEventListener('storage',refresh)
 show()
}
function storyTest(host,id){
 host.classList.add('r6')
 const {t,route,names,heroes,locations,begin}=desertStory
 const lab=new URLSearchParams(location.search).get('motion')==='1'
 const pulseTest=new URLSearchParams(location.search).has('passion')
 let mode=({hero:5,royal:0,boss:3})[new URLSearchParams(location.search).get('passion')]??2
 let suit='dragon',hand='main'
 function menu(){
  host.innerHTML='<section class="cineMenu"><header>Chris & Juliet　·　V5.0　/　13E</header><nav></nav><article></article><small></small></section>'
  if(lab)host.querySelector('header').textContent='Chris & Juliet　·　'+t('전투 연습장|Battle studio|戦闘練習場')
  const add=(where,label,fn,selected=false)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=fn
   if(selected)b.className='chosen'
   host.querySelector(where).append(b)
  }
  for(const who of Object.keys(heroes))add('nav',t(heroes[who]),()=>{id=who;menu()},who===id)
  for(const l of ['ko','en','ja'])add('nav',({ko:'한국어',en:'EN',ja:'日本語'})[l],()=>{document.documentElement.lang=l;menu()},document.documentElement.lang===l)
  if(pulseTest){
   host.querySelector('header').textContent='Chris & Juliet　·　13G-8　/　'+t('열정|Passion|情熱')
   const options=document.createElement('nav');options.className='heatOptions'
   host.querySelector('article').before(options)
   ;['열정 0|Start at 0|情熱 0','열정 50|Start at 50|情熱 50','동시 완충|Both ready|両者満タン','보스 완충|Boss ready|ボス満タン','일반전|Normal battle|通常戦','주인공 완충|Hero ready|主人公満タン','열정 99|Both at 99|両者 99'].forEach((v,i)=>add('.heatOptions',t(v),()=>{mode=i;menu()},mode===i))
  }
  if(lab||pulseTest&&mode===5){
   const gear=document.createElement('nav');gear.className='artGear'
   host.querySelector('article').before(gear)
   const select=(title,choices,key,onchange)=>{
    const el=document.createElement('select')
    el.setAttribute('aria-label',t(title))
    for(const [k,label] of Object.entries(choices))el.add(new Option(t(label),k,false,k===key))
    const field=document.createElement('label'),caption=document.createElement('span')
    field.className='studioPick';caption.setAttribute('aria-hidden','true')
    el.onchange=()=>{caption.textContent=el.selectedOptions[0].textContent;onchange(el.value)}
    el.onchange();field.append(caption,el);gear.append(field)
   }
   select('복장|Armor|防具',{plain:'기본 복장|Default|通常服',dragon:'드래곤스케일|Dragon Scale|竜鱗鎧',gold:'골든 아머|Gold Armor|黄金の鎧'},suit,x=>suit=x)
   select('무기|Weapon|武器',{none:'맨손|Unarmed|素手',main:id==='chris'?'검|Sword|剣':'활|Bow|弓',spear:'드래곤 스피어|Dragon Spear|竜槍'},hand,x=>hand=x)
  }
  const regular=pulseTest&&mode===4
  if(regular)host.querySelector('article').classList.add('regulars')
  const choices=regular?desertBattle.names():locations
  choices.forEach((place,a)=>{
   const r=route(a,id)
   add('article',regular?place:t(names[r])+'\n'+t(place),()=>{
    if(lab){
     host.replaceChildren()
     host.dataset.armor=suit;host.dataset.hand=hand
     return desertBattle.open(host,id,menu,0,0,()=>r===2||r===3,{story:r})
    }
    if(r===2&&!pulseTest){
     return openField(host,id,menu,menu,r8Spots.tide,false,'night',true)
    }
    const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
    const state=journey.read(id,storage)
    state.armor='dragon';state.items.dragon=1;state.items.potion=4
    state.weapon=r>=4?'spear':id==='chris'?'sword':'bow';state.items[state.weapon]=1
    state.learned=['fire','heal','slash']
    if(r===3)state.items.cloth=1
    if(pulseTest){
     state.weapon=id==='chris'?'sword':'bow';state.items[state.weapon]=1
     if(mode===5){
      state.armor=suit
      if(suit!=='plain')state.items[suit]=1
      state.weapon=hand==='none'?null:hand==='main'?state.weapon:'spear'
      if(state.weapon)state.items[state.weapon]=1
     }
     state.passion=mode===1?50:0
     if(mode!==4){
      state.scene={phase:'retry',r,i:0}
      desertStory.step(state,id,'retry',true)
      if(r>=4&&mode===3){
       state.duel.rose={contracts:2}
       state.duel.hp-=45
      }
      const gems=new URLSearchParams(location.search).get('gems')
      if(r===3&&mode===3&&/^[0-3]$/.test(gems))state.duel.crown={gems:Number(gems)}
      if(mode===6)state.duel.pulse.hero=state.duel.pulse.foe=99
      if(mode===2||mode===5)state.duel.pulse.hero=100
      if(mode===2||mode===3)state.duel.pulse.foe=100
     }
     storage.setItem(journey.key(id),JSON.stringify(state));host.replaceChildren()
     return desertBattle.open(host,id,menu,0,a,()=>r===2||r===3,false,storage)
    }
    begin(state,r,id,true);storage.setItem(journey.key(id),JSON.stringify(state))
    host.replaceChildren()
    storyPlayer(host,id,storage,()=>true,menu,true)
   })
   if(regular)return
   const b=host.querySelector('article').lastChild
   const art=document.createElement('canvas');b.prepend(art);storyArt.paint(art,['princess.in.1','prince.in.1','ghost.in.2','king.in.4','chris.in.2','juliet.in.2'][r])
  })
  host.querySelector('small').textContent=pulseTest?t('연습 전용 · 기록에 저장되지 않아요. 새로고침하면 목록으로 돌아갑니다.|Practice only · No save changes. Reload to return.|練習専用・保存なし。再読み込みで一覧に戻ります。'):lab?t('보스를 선택하고 기술을 눌러 동작을 확인하세요. 히어로를 바꾸면 상대가 달라져요.|Pick a boss, then a move. Switch heroes to see the other dragon.|ボスを選び、技を押すと動作を確認できます。主人公によって竜の相手が変わります。'):t('야간 전투 테스트 · 장비와 왕좌 입장용 손수건 제공 · 탐험 기록에 저장되지 않아요.|Night test · Gear and throne access provided · No changes to your save.|夜間テスト・装備と玉座用のハンカチを支給・冒険記録には保存されません。')
 }
 menu()
 if(new URLSearchParams(location.search).get('cave')==='1'&&(!pulseTest||mode!==4))
  host.querySelectorAll('article button')[3].click()
 else if(new URLSearchParams(location.search).get('king')==='1'&&(!pulseTest||mode!==4))
  host.querySelectorAll('article button')[2].click()
 if(!pulseTest&&!lab&&new URLSearchParams(location.search).get('oasis')==='1')
  host.querySelectorAll('article button')[1].click()
}
