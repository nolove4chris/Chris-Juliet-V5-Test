'use strict'
const journey=(()=>{
 const key=id=>'cj.v5.adventure.1.'+id
 const natural=n=>Number.isSafeInteger(n)&&n>=0
 const fresh=()=>({version:2,regions:Array.from({length:7},()=>Array(8).fill(0)),defeats:0})
 // Full suits have a single slot. Grade indices: common, uncommon, rare, legendary.
 // Stable order shared with desertBattle.enemies. Rates are percentages.
 const loot=[
  [10,45,6,'황금 젤리','Golden Jelly','黄金ゼリー'],
  [14,40,8,'여우 꼬리 부적','Foxtail Charm','狐尾のお守り'],
  [24,25,16,'불씨 비늘','Ember Scale','残り火の鱗'],
  [28,25,18,'잿빛 문장','Ash Crest','灰の紋章'],
  [20,30,12,'태양의 갑각','Solar Shell','太陽の甲殻'],
  [18,35,10,'혼불 조각','Wisp Fragment','魂火のかけら'],
  [16,40,9,'새벽 연꽃','Dawn Lotus','暁の蓮'],
  [22,30,14,'보랏빛 결정','Violet Crystal','紫の結晶']
 ].map(([xp,rate,mp,ko,en,ja],i)=>({id:'loot'+i,xp,rate,mp,grade:rate<=25?2:rate<=35?1:0,names:{ko,en,ja}}))
 const relics={
  cloth:['피가 묻은 황금색 손수건','Bloodstained Golden Handkerchief','血のついた金色のハンカチ'],
  lovers:['황금 연인 피규어','Golden Lovers Figurine','黄金の恋人像'],
  suit:['드래곤의 정장','Dragon Suit','竜のスーツ'],dress:['드래곤의 원피스','Dragon Dress','竜のワンピース'],
  kiss:['서큐버스의 키스','Succubus’s Kiss','サキュバスのキス']
 }
 const catalog=Object.freeze({
  ...Object.fromEntries(Object.entries(relics).map(([k,[ko,en,ja]])=>[k,{key:true,grade:3,names:{ko,en,ja}}])),
  ...Object.fromEntries(loot.map(o=>[o.id,o])),
  plain:{grade:0,def:0,res:0},dragon:{grade:2,def:12,res:18},gold:{grade:3,def:24,res:12},
  sword:{grade:2,atk:12},bow:{grade:2,atk:12},spear:{grade:3,atk:24},
  potion:{grade:0,heal:30},elixir:{grade:1,heal:70},tear:{grade:2,key:true}
 })
 const weapons=id=>[id==='chris'?'sword':'bow','spear']
 const suits=['plain','dragon','gold']
 const chestItems=['potion','potion','elixir','potion','elixir','potion','dragon','elixir','elixir']
 const castleKey=id=>'cj.v5.castle.75.'+id
 function inventory(id,s,storage){
  const bag=s.items
  if(!bag||typeof bag!=='object'||Array.isArray(bag))throw Error('Invalid bag')
  if(s.armor===undefined){
   const old=storage.getItem('cj.v5.armor.1.'+id)
   s.armor=suits.includes(old)?old:'plain'
   if(s.armor!=='plain')bag[s.armor]=1
  }
  for(const type of ['dragon','gold','potion','elixir','sword','bow','spear',...Object.keys(relics),...loot.map(o=>o.id)]){
   bag[type]??=0
   if(!natural(bag[type]))throw Error('Invalid item quantity')
  }
  if(!weapons(id).includes(s.weapon)||!bag[s.weapon])s.weapon=null
  s.lootMask??=0
  // An opened chest is a durable receipt, including chests opened before v102.
  const opened=(Number(storage.getItem(castleKey(id)))&2047)>>>2
  chestItems.forEach((name,i)=>{
   if(opened&(1<<i)&&!(s.lootMask&(1<<i))){
    bag[name]=name==='dragon'?1:bag[name]+1
    s.lootMask|=1<<i
   }
  })
  if(!suits.includes(s.armor)||s.armor!=='plain'&&!bag[s.armor])s.armor='plain'
 }
 function change(id,op,type,storage=localStorage){
  return locked(id,()=>{
   const s=read(id,storage),bag=s.items
   if(op==='supply'&&!s.supplied){
    s.supplied=true
    bag.dragon=bag.gold=1
    bag.potion+=3;bag.elixir+=1
   }else if(op==='arms'&&!s.weaponSupply){
    for(const w of weapons(id))bag[w]=1
    s.weaponSupply=true
   }else if(op==='wield'&&(type===null||weapons(id).includes(type)&&bag[type]>0)){
    s.weapon=type
   }else if(op==='wear'&&suits.includes(type)&&(type==='plain'||bag[type]>0)){
    s.armor=type
   }else if(op==='use'&&['potion','elixir'].includes(type)&&bag[type]>0&&s.hp<s.max){
    bag[type]--;s.hp=Math.min(s.max,s.hp+catalog[type].heal)
   }else if(op==='use'&&loot.some(o=>o.id===type)&&bag[type]>0&&s.mp<s.maxMp){
    bag[type]--;s.mp=Math.min(s.maxMp,s.mp+catalog[type].mp)
   }else throw Error('Item not available')
   storage.setItem(key(id),JSON.stringify(s))
   return s
  })
 }
 const skills={
  heal:{cost:6,kind:'heal',scale:2,base:15},
  fire:{cost:8,kind:'magic',scale:2,base:10},
  slash:{cost:5,kind:'physical',scale:1.5,base:8},
  storm:{cost:18,kind:'magic',scale:3,base:30,reward:true}
 }
 function power(skill,a){
  const c=skills[skill]
  return Math.floor(c.base+c.scale*(c.kind==='physical'?a.attack:a.magic))
 }
 function skillAction(id,op,t,storage=localStorage){
  return locked(id,()=>{
   const s=read(id,storage),c=skills[t]
   let amount=0
   if(op==='practiceReset'){
    s.mp=s.maxMp;s.dummy=150
   }else if(op==='learn'&&Object.hasOwn(skills,t)&&!c.reward&&!s.learned.includes(t)){
    s.learned.push(t)
   }else if(op==='cast'&&Object.hasOwn(skills,t)&&s.learned.includes(t)&&(c.kind!=='physical'||s.weapon)&&s.mp>=c.cost){
    const strength=power(t,stats(id,storage,Date.now(),s))
    if(c.kind==='heal'){
     amount=Math.min(strength,s.max-s.hp)
     s.hp+=amount
    }else{
     amount=Math.min(strength,s.dummy)
     s.dummy-=amount
    }
    if(!amount)throw Error('No valid target')
    s.mp-=c.cost
   }else throw Error('Unavailable skill')
   storage.setItem(key(id),JSON.stringify(s))
   return amount
  })
 }
 function stats(id,storage=localStorage,now=Date.now(),s=read(id,storage,now)){
  const armor=catalog[s.armor]
  return baseStats(id,storage,now,{atk:catalog[s.weapon]?.atk,def:armor.def,res:armor.res},s.battleXp)
 }
 function baseStats(id,storage,now,gear,battleXp=0){
  const g=growthEngine.read(storage,now)
  const totalXp=Math.min(53460,(g[id]?.xp??0)+battleXp)
  const p=growthEngine.stats({...g[id],xp:totalXp},g.rom,gear)
  return {...p,totalXp,max:p.hp,maxMp:p.mp}
 }
 function read(id,storage=localStorage,now=Date.now()){
  if(!['chris','juliet'].includes(id))throw Error('Invalid actor')
  const raw=storage.getItem(key(id)),s=raw===null?fresh():JSON.parse(raw)
  s.battleXp??=0
  if(!natural(s.battleXp)||s.battleXp>53460)throw Error('Invalid battle XP')
  s.dry=loot.map((_,i)=>natural(s.dry?.[i])?Math.min(3,s.dry[i]):0)
  const {max,maxMp}=baseStats(id,storage,now,undefined,s.battleXp)
  if(![1,2].includes(s.version)||!Array.isArray(s.regions)||s.regions.length!==7||
     !s.regions.every(row=>Array.isArray(row)&&row.length===8&&row.every(natural)&&Number.isSafeInteger(5*(row[0]+row[1]))))throw Error('Invalid adventure record')
  if(s.version===1){
   if(!natural(s.ap)||s.ap>100)throw Error('Invalid legacy record')
   delete s.ap;delete s.date
   if(s.desert)delete s.desert.credit
   s.version=2;s.defeats=0
  }else if(raw!==null&&(!natural(s.hp)||!s.hp||!natural(s.max)||s.hp>s.max||!natural(s.defeats)))throw Error('Invalid HP')
  // Reusable V5 test key item
  s.items??={}
  s.items.tear??=1
  inventory(id,s,storage)
  s.learned=Array.isArray(s.learned)?[...new Set(s.learned.filter(t=>typeof t==='string'&&Object.hasOwn(skills,t)))]:[]
  s.mp=natural(s.mp)&&natural(s.maxMp)?Math.min(maxMp,Math.max(0,maxMp-s.maxMp+s.mp)):maxMp
  s.maxMp=maxMp
  if(!natural(s.dummy)||s.dummy>150)s.dummy=150
  // Preserve damage across level gains. No daily timer.
  s.hp=Math.max(1,max-((s.max??max)-(s.hp??max)));s.max=max
  return s
 }
 function damage(action,defense){
  return incoming(rawDamage(action),{defense})
 }
 const rawDamage=action=>[30,60,130][action-2]??0
 function incoming(raw,a,kind='physical'){
  if(!natural(raw)||!['magic','physical'].includes(kind))throw Error('Invalid hit')
  return raw?Math.max(1,raw-Math.floor((kind==='magic'?a.resistance:a.defense)/2)):0
 }
 function apply(id,region,action,storage=localStorage,now=Date.now(),kind='physical'){
  if(!natural(region)||region>=7||!natural(action)||action>=8)throw Error('Invalid action')
  const s=read(id,storage,now),hit=incoming(rawDamage(action),stats(id,storage,now,s),kind)
  const lost=Math.min(hit,s.hp),defeated=lost===s.hp
  s.hp-=lost
  s.regions[region][action]++
  if(defeated){
   // Save recovery with the defeat so interrupted animations never lock a character out.
   s.defeats++;s.hp=s.max;s.mp=s.maxMp
   if(s.desert)delete s.desert.node
  }
  storage.setItem(key(id),JSON.stringify(s))
  return {s,lost,defeated}
 }
 function locked(id,op){return globalThis.navigator?.locks?navigator.locks.request(key(id),op):op()}
 function run(id,region,action,kind='physical'){return locked(id,()=>apply(id,region,action,localStorage,Date.now(),kind))}
 function rest(id,storage=localStorage){
  return locked(id,()=>{
   const s=read(id,storage)
   if(s.hp!==s.max||s.mp!==s.maxMp){s.hp=s.max;s.mp=s.maxMp;storage.setItem(key(id),JSON.stringify(s))}
   return s
  })
 }
 function returnGate(id,steps,storage=localStorage){
  return locked(id,()=>{
   const s=read(id,storage),total=(s.desert?.total??0)+Math.round(steps)
   if(!natural(total))throw Error('Invalid distance')
   s.desert={...s.desert,total}
   s.hp=s.max;s.mp=s.maxMp
   storage.setItem(key(id),JSON.stringify(s))
   return s
  })
 }
 function useTear(id,storage=localStorage){
  return locked(id,()=>{
   const s=read(id,storage)
   if(!natural(s.items.tear)||!s.items.tear)throw Error("Missing tear")
   s.desert={...s.desert,ferryCalls:(s.desert?.ferryCalls??0)+1}
   storage.setItem(key(id),JSON.stringify(s))
  })
 }
 const label=s=>s?'HP '+s.hp+'/'+s.max:'HP —'
 return {loot,locked,incoming,skills,power,skillAction,catalog,weapons,change,chestItems,castleKey,key,read,useTear,apply,run,rest,returnGate,label,stats,damage}
})()
