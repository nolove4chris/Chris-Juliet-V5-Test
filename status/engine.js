'use strict';
const growthEngine=(()=>{
 const key='cj.v5.test.growth.2', ids=['chris','juliet']
 // Per action: daily count, village EXP, shared romance, knowledge, trust.
 const rules={login:[1,10],buy:[2,10,2,2],sell:[1,10,0,2],chart:[1,0,0,1],
 mail:[2,15,3],reply:[1,0,3,0,4],open:[2,5,0,0,1],capsule:[1,15,3,0,2],unseal:[1,20,5,0,4],
 memory:[2,20,2,4],photo:[1,0,0,2],comment:[2,5,0,2],response:[2,5,0,1],read:[2,0,0,1],heart:[1,0,1],
 gift:[1,10,2,0,2],redeem:[1,20,4,0,5],garden:[1,10,0,0,2],home:[1,10,0,0,2],
 gardenPose:[3,5,1,0,1],homePose:[3,5,1,0,1],gardenRare:[1,5,3,0,1],homeRare:[1,5,3,0,1]}
 const day=t=>new Date(t+32400000).toISOString().slice(0,10)
 function daily(){return {xp:0,rom:0,k:0,t:0,count:{},seen:[]}}
 function player(){return {xp:0,k:0,t:0,luck:0,today:daily(),once:[]}}
 function read(storage,now){
  const raw=storage.getItem(key),date=day(now)
  if(raw===null)return {version:2,date,rom:0,chris:player(),juliet:player()}
  const s=JSON.parse(raw)
  const valid=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
  if(s.version!==2||!valid(s.rom,1000)||!/^\d{4}-\d\d-\d\d$/.test(s.date))throw Error('growth data')
  if(new Date(s.date+'T00:00:00Z').toISOString().slice(0,10)!==s.date)throw Error('growth date')
  for(const id of ids){
   const p=s[id],d=p.today
   if(!valid(p.xp,53460)||![p.k,p.t,p.luck].every(n=>valid(n,1000))||!Array.isArray(p.once)||!Array.isArray(d.seen)||!d.count||typeof d.count!=='object'||Array.isArray(d.count)||!Object.values(d.count).every(n=>valid(n,1000000))||!valid(d.xp,150)||!valid(d.rom,10)||!valid(d.k,15)||!valid(d.t,15))throw Error('growth player')
   if(![p.once,d.seen].every(list=>list.every(entry=>typeof entry==='string')))throw Error('growth history')
   if(date>s.date)p.today=daily()
  }
  if(date>s.date)s.date=date
  return s
 }
 const labels={
  ko:['공격력','마법력','방어력','행운','항마력','민첩성'],
  en:['Attack','Magic','Defense','Luck','Magic RES','Agility'],
  ja:['攻撃力','魔力','防御力','幸運','魔法耐性','敏捷性']
 }
 const order=[0,1,2,4,5,3]
 const limits=[324,300,324,100,318,109]
 function stats(p,rom,gear={}){
  let lv=1,xp=p.xp
  while(lv<100&&xp>=lv*10+40){xp-=lv*10+40;lv++}
  // Keep the original four indices stable for existing consumers.
  const grow=n=>lv+9+Math.floor(n*191/1000)
  const baseAttack=grow(rom),magic=grow(p.k),base=grow(p.t)
  const baseResistance=grow((p.k+p.t)/2),agility=lv+9,luck=Math.floor(p.luck/10)
  const {atk:attackBonus=0,def:bonus=0,res:resistanceBonus=0}=gear
  const attack=baseAttack+attackBonus,defense=base+bonus,resistance=baseResistance+resistanceBonus
  return {attack,magic,defense,luck,resistance,agility,baseAttack,attackBonus,base,bonus,baseResistance,resistanceBonus,
   lv,xp,need:lv===100?0:lv*10+40,rank:[20,40,60,80,100].filter(n=>lv>=n).length,
   values:[attack,magic,defense,luck,resistance,agility],hp:90+lv*10,mp:25+lv*5}
 }
 function grant(s,id,type,token='',replyTo=''){
  if(!ids.includes(id)||!Object.hasOwn(rules,type))return
  const p=s[id],d=p.today,c=d.count
  const once=['read','heart','open','unseal','redeem','reply'].includes(type)
  const pose=/Pose|Rare/.test(type), rare=type.endsWith('Rare')
  const stamp=type+'|'+token
  const sharedRepeat=pose&&token&&s[id==='chris'?'juliet':'chris'].today.seen.includes(stamp)
  if(token){
   const list=once?p.once:d.seen
   if(list.includes(stamp))return
   list.push(stamp)
  }
  if(type==='mail'&&replyTo)grant(s,id,'reply',replyTo)
  if(rare&&!p.once.includes(stamp)){p.once.push(stamp);p.luck=Math.min(1000,p.luck+5)}
  let [limit,x=0,r=0,k=0,t=0]=rules[type]
  const count=name=>c[name]=Math.min(10,(c[name]||0)+1)
  if(type==='login'&&c.login)return
  const n=count(type)
  if(n>limit)r=k=t=0
  if(sharedRepeat||(type==='mail'&&n>1))r=0
  if(type==='buy'||type==='sell'){if(count('trades')>3)x=0}
  else if(type==='comment'||type==='response'){if(count('comments')>3)x=0}
  else if(pose){if(count(type.slice(0,-4)+'Actions')>3)x=t=0}
  else if(n>limit)x=0
  for(const [field,points,max,total] of [['xp',x,150,53460],['rom',r,10,1000],['k',k,15,1000],['t',t,15,1000]]){
   const obj=field==='rom'?s:p, amount=Math.min(points,max-d[field],total-obj[field])
   obj[field]+=amount;d[field]+=amount
  }
 }
 return {labels,order,limits,key,ids,stats,read,grant,day}
})()
