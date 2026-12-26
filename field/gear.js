'use strict'
const adventureGear=(()=>{
 const types=['plain','dragon','gold']
 function read(id){
  try{return journey.read(id).armor}catch{}
  return 'plain'
 }
 function path(id,type,pose='idle'){
  const base=type==='plain'?(pose.startsWith('back')?'img/':'field/calm/')+id:'field/gear/'+id+'/'+type
  return base+'/'+pose+'.webp'
 }
 const all=[...types,'potion','elixir','tear','sword','bow','spear',...Array.from({length:8},(_,i)=>'loot'+i),'cloth','lovers','suit','dress','kiss']
 const words=()=>({
 ko:['가방','인벤토리','닫기','방어력','착용 중','장착','해제','사용','HP 최대','나루터에서 사용','테스트 보급함 받기','처리할 수 없어요. 다시 시도해 주세요.','일반','고급','희귀','전설','평상복','드래곤스케일 갑옷','골든 아머','회복 물약','상급 회복약','배신자의 눈물','충성의 맹세 · 검','충성의 약속 · 활','드래곤 스피어','공격력','테스트 무기 받기'],
 en:['Bag','Inventory','Close','DEF','Equipped','Equip','Unequip','Use','HP full','Use at the pier','Claim test supplies','Could not complete. Try again.','Common','Uncommon','Rare','Legendary','Everyday clothes','Dragon Scale Armor','Golden Armor','Potion','High Potion','Traitor’s Tear','Oath of Loyalty · Sword','Vow of Loyalty · Bow','Dragon Spear','ATK','Claim test weapons'],
 ja:['バッグ','持ち物','閉じる','防御力','装備中','装備する','外す','使う','HP満タン','船着き場で使用','テスト用補給箱を受け取る','もう一度お試しください。','一般','高級','希少','伝説','普段着','竜鱗の鎧','ゴールデンアーマー','回復薬','上級回復薬','裏切り者の涙','忠誠の誓い・剣','忠誠の約束・弓','ドラゴンスピア','攻撃力','テスト武器を受け取る']
 }[document.documentElement.lang]||[])
 const itemName=t=>journey.catalog[t]?.names?.[document.documentElement.lang]||words()[16+all.indexOf(t)]
 function mount(host,id,poses,request,blocked,sync,stop){
  const [label,title,close,def,worn,equip,remove,use,full,pier,claim,fail,...grades]=words()
  const [atk,arms]=words().slice(-2)
  const trigger=document.createElement('button'),panel=document.createElement('div')
  trigger.className='gearOpen'
  trigger.innerHTML='<img width="30" height="30" alt="" src="img/icons/bag.webp">'+label
  trigger.setAttribute('aria-haspopup','dialog')
  host.querySelector('.rBottom').prepend(trigger)
  panel.className='gearShade';panel.hidden=true
  panel.innerHTML='<section role="dialog" aria-modal="true" aria-label="'+title+'"><header>'+title+'<span></span><button aria-label="'+close+'">×</button></header><div class="bagStats"></div><div class="bagBody"><div class="inspect"></div><div class="gearItems"></div></div><footer role="status"></footer></section>'
  host.append(panel)
  const q=s=>panel.querySelector(s),portrait=host.querySelector('.rPlace img'),plain={...poses}
  const icon=t=>['cloth','lovers','suit','dress','kiss'].includes(t)?'field/story/'+t+'.svg':types.includes(t)?path(id,t):'field/gear/'+t+'.webp'
  let selected=read(id),alive=true,pending=false,serial=0,current='plain'
  const [book,learn,cast,practice,reset,enemy,noMP,locked,magic,phys,healing,known,down,needsWeapon,...names]={
   ko:['마법·스킬','배우기','사용','연습','테스트 MP·표적 초기화','훈련 표적','MP 부족','타락한 왕 격파 보상','마법 피해','물리 피해','HP 회복','습득 완료','표적 초기화 필요','무기 장착 필요','치유의 빛','화염구','섬광 일격','원한의 폭풍'],
   en:['Skills','Learn','Cast','Practice','Test · Reset MP & target','Target','Low MP','Reward for defeating the fallen king','Magic damage','Physical damage','Restore HP','Learned','Reset target','Equip a weapon','Healing Light','Fireball','Flash Strike','Storm of Grudges'],
   ja:['魔法・スキル','習得','使う','練習','テスト用 MP・標的リセット','練習用の標的','MP不足','堕落した王の討伐報酬','魔法ダメージ','物理ダメージ','HP回復','習得済み','標的をリセット','武器が必要','癒やしの光','火球','閃光の一撃','怨念の嵐']
  }[document.documentElement.lang]
  let inBook=false,spell='heal',result=''
  q('header').innerHTML='<button class="bagTab">'+title+'</button><button class="bagTab">'+book+'</button><span></span><button aria-label="'+close+'">×</button>'
  const tabs=q('header').querySelectorAll('.bagTab')
  tabs.forEach((b,i)=>b.onclick=()=>{
   if(pending)return
   inBook=!!i;result='';draw()
  })
  function drawBook(s,a){
   const keys=Object.keys(journey.skills),box=q('.gearItems')
   box.replaceChildren()
   for(const [i,t] of keys.entries()){
    const b=document.createElement('button'),c=journey.skills[t]
    b.setAttribute('aria-pressed',String(spell===t))
    b.innerHTML='<img alt="" src="'+icon(t)+'"><span>'+names[i]+'</span><small class="tier2">MP '+c.cost+(s.learned.includes(t)?' ✓':c.reward?' ◆':'')+'</small>'
    b.onclick=()=>{if(!pending){spell=t;result='';draw();q('.gearItems [aria-pressed=true]').focus()}}
    box.append(b)
   }
   const c=journey.skills[spell],heal=c.kind==='heal',weapon=c.kind==='physical',has=s.learned.includes(spell)
   const reason=!has?(c.reward?locked:''):weapon&&!s.weapon?needsWeapon:heal&&s.hp===s.max?full:!heal&&!s.dummy?down:s.mp<c.cost?noMP:''
   const value=journey.power(spell,a)
   q('.inspect').innerHTML='<img alt="" src="'+icon(spell)+'"><b>'+names[keys.indexOf(spell)]+'</b><span>'+(heal?healing:weapon?phys:magic)+' '+value+'</span><button class="rFocus">'+(reason||(!has?learn:heal?cast:practice))+'</button>'
   const act=q('.inspect button')
   act.disabled=!!reason||pending
   act.onclick=()=>update(has?'cast':'learn',spell)
   q('footer').innerHTML='<div class="targetBar">'+enemy+' '+s.dummy+'/150<progress max="150" value="'+s.dummy+'"></progress></div><strong>'+result+'</strong><button>'+reset+'</button>'
   q('footer button').onclick=()=>update('practiceReset')
  }
  function draw(){
   const s=journey.read(id),a=journey.stats(id,localStorage,Date.now(),s)
   const owned=all.filter(t=>t==='plain'||s.items[t]>0)
   if(!owned.includes(selected))selected=s.armor
   q('header span').textContent=journey.label(s)+'　MP '+s.mp+'/'+s.maxMp
   const names=growthEngine.labels[document.documentElement.lang]
   const summary=q('.bagStats')
   summary.hidden=inBook
   if(!inBook)summary.innerHTML=growthEngine.order.map(j=>'<span>'+names[j]+' <b>'+a.values[j]+'</b></span>').join('')
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(inBook===!!i)))
   panel.classList.toggle('spellBook',inBook)
   if(inBook){
    q('header span').textContent=journey.label(s)+'　MP '+s.mp+'/'+s.maxMp
    return drawBook(s,a)
   }
   const box=q('.gearItems')
   box.replaceChildren()
   for(const t of owned){
    const b=document.createElement('button'),g=journey.catalog[t].grade
    b.setAttribute('aria-pressed',String(t===selected))
    b.innerHTML='<img alt="" src="'+icon(t)+'"><span>'+itemName(t)+'</span><small class="tier'+g+'">'+grades[g]+(s.armor===t||s.weapon===t?' ✓':types.includes(t)||journey.catalog[t].atk?'':' ×'+s.items[t])+'</small>'
    b.onclick=()=>{if(!pending){selected=t;draw();q('.gearItems [aria-pressed=true]').focus()}}
    box.append(b)
   }
   const t=selected,c=journey.catalog[t],active=t===s.armor||t===s.weapon
   const compare=(label,current,base,bonus)=>label+' '+current+(active?' (+'+bonus+')':' → '+(base+bonus))
   const action=c.key?t==='tear'?pier:t==='cloth'?({ko:'왕좌에서 사용',en:'At the throne',ja:'玉座で使用'})[document.documentElement.lang]:({ko:'이야기 보상',en:'Story reward',ja:'物語の報酬'})[document.documentElement.lang]:c.mp?s.mp===s.maxMp?full.replace('HP','MP'):use:c.heal?s.hp===s.max?full:use:active?t==='plain'?worn:remove:t==='plain'?remove:equip
   q('.inspect').innerHTML='<img alt="" src="'+icon(t)+'"><b>'+itemName(t)+'</b><span>'+(c.atk?atk+' '+a.attack+(active?' (+'+c.atk+')':' → '+(a.baseAttack+c.atk)):c.mp?'MP +'+c.mp:c.heal?'HP +'+c.heal:c.key?grades[c.grade]:compare(def,a.defense,a.base,c.def)+'<br>'+compare(names[4],a.resistance,a.baseResistance,c.res))+'</span><button class="rFocus">'+action+'</button>'
   const act=q('.inspect button')
   act.disabled=!!(pending||c.key||c.mp&&s.mp===s.maxMp||c.heal&&s.hp===s.max||active&&t==='plain')
   act.onclick=()=>c.atk?update('wield',active?null:t):update(c.heal||c.mp?'use':'wear',active?'plain':t)
   q('footer').replaceChildren()
   for(const op of ['supply','arms']){
    if(op==='supply'?s.supplied:s.weaponSupply)continue
    const b=document.createElement('button')
    b.innerHTML='<img width="30" height="30" alt="" src="'+icon('supply')+'"> '+(op==='arms'?arms:claim)
    b.onclick=()=>update(op)
    q('footer').append(b)
   }
  }
  async function update(op,t){
   if(pending&&op)return
   const ticket=++serial
   pending=true
   try{
    const type=op==='wear'?t:read(id),next={...plain}
    if(type!==current&&type!=='plain')await Promise.all(Object.keys(plain).map(async name=>{
     const img=new Image();img.src=path(id,type,name);await img.decode();next[name]=img
    }))
    if(!alive||ticket!==serial)return
    if(inBook&&op){
     const amount=await journey.skillAction(id,op,t)
     result=op==='learn'?known:op==='cast'?(t==='heal'?'+':'−')+amount+' HP':''
    }else if(op)await journey.change(id,op,t)
    if(!alive||ticket!==serial)return
    if(type!==read(id))return update()
    if(type!==current){Object.assign(poses,next);current=type}
    portrait.src=path(id,type)
    request()
    if(op==='supply')selected='dragon'
    if(op==='arms')selected=journey.weapons(id)[0]
    if(op==='wear')selected=t
    pending=false
    if(!panel.hidden){sync();draw()}
   }catch{q('footer').textContent=fail}
   finally{if(ticket===serial)pending=false}
  }
  function hide(){panel.hidden=true;trigger.focus({preventScroll:true})}
  trigger.onclick=()=>{
   if(blocked())return
   stop();inBook=false;result="";panel.hidden=false;selected=read(id)
   try{draw();q('header button:last-child').focus({preventScroll:true});if(!pending)update()}catch{q('footer').textContent=fail}
  }
  q('header button:last-child').onclick=hide
  panel.onclick=e=>{if(e.target===panel)hide()}
  panel.onkeydown=e=>{
   if(e.key==='Escape')hide()
   if(e.key==='Tab'){
    const buttons=[...panel.querySelectorAll('button:enabled')],n=buttons.length
    e.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?n-1:1))%n].focus()
   }
  }
  function changed(e){if([journey.key(id),journey.castleKey(id),growthEngine.key,null].includes(e.key))update()}
  window.addEventListener('storage',changed)
  queueMicrotask(()=>{if(alive)update()})
  return Object.assign(()=>{alive=false;window.removeEventListener('storage',changed)},{refresh:()=>update()})
 }
 return {read,path,mount,itemName}
})()
