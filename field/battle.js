'use strict'
const desertBattle=(()=>{
 const enemies=[
  ['slime',42,8,'황금 슬라임|Golden Slime|黄金スライム','bounce splash'],
  ['fox',50,13,'사막여우|Desert Fox|砂漠のキツネ','dash ember twin'],
  ['drake',64,11,'잿불 아기용|Ember Drake|熾火の子竜','cinder inhale flame claw'],
  ['knight',72,9,'잿빛 기사|Ash Knight|灰の騎士','brand brace cleave cut'],
  ['scarab',58,14,'태양 풍뎅이|Sun Scarab|太陽の甲虫','ray flare dive'],
  ['lantern',54,12,'혼불 등롱|Soul Lantern|魂の灯籠','wisp siphon'],
  ['lotus',48,10,'연꽃 요정|Lotus Sprite|蓮の妖精','bubble wave bloom'],
  ['scorpion',61,11,'수정 전갈|Crystal Scorpion|水晶サソリ','pinch shards sting']
 ].map(([image,hp,agility,name,pattern])=>({image,hp,agility,name:name.split('|'),pattern:pattern.split(' ')}))
 // Raw power per hit. A zero-power stance spends the enemy action.
 const moves={
  cinder:[18,'m','불씨 폭발|Cinder Burst|火種の炸裂'],
  brand:[18,'m','망령의 검|Phantom Blade|亡霊の剣'],
  bounce:[14,'p','통통 박치기|Jelly Bounce|ぷるぷるタックル'],
  splash:[17,'m','황금 물보라|Gold Splash|黄金のしぶき'],
  dash:[17,'p','모래 질주|Sand Dash|砂走り'],
  twin:[11,'p','연속 발톱|Twin Claws|二連爪',2],
  ember:[19,'m','여우불|Foxfire|狐火'],
  claw:[18,'p','용의 발톱|Dragon Claw|竜の爪'],
  inhale:[0,'s','숨 고르기|Gather Flame|火炎の溜め'],
  wyrm:[24,'m','천룡의 화염|Wyrmfire|天竜の炎'],
  flame:[37,'m','화염 숨결|Fire Breath|炎の息吹'],
  cut:[18,'p','검격|Blade Strike|剣撃'],
  brace:[0,'s','철벽 방어|Iron Guard|鉄壁の守り'],
  cleave:[34,'p','내려찍기|Overhead Cleave|兜割り'],
  ray:[18,'m','햇살 광선|Sunbeam|陽光線'],
  dive:[20,'p','급강하|Sky Dive|急降下'],
  flare:[26,'m','태양 폭발|Solar Flare|太陽爆発'],
  wisp:[17,'m','혼불|Ghost Flame|鬼火'],
  siphon:[20,'m','생명 흡수|Life Drain|生命吸収'],
  bubble:[13,'m','물거품|Bubbles|泡の舞'],
  wave:[22,'m','너울|Tidal Wave|大波'],
  bloom:[0,'s','꽃피우기|Bloom|開花'],
  pinch:[12,'p','양쪽 집게|Twin Pincers|双鋏',2],
  shards:[10,'m','수정 파편|Crystal Rain|水晶の雨',3],
  sting:[24,'p','꼬리 찌르기|Tail Sting|尾の一刺し']
 }
 Object.assign(moves,{
  rain:[17,'m','거꾸로 내리는 비|Inverted Rain|逆さ雨'],
  locks:[20,'p','젖은 머리칼|Drenched Tresses|濡れた黒髪'],
  breath:[25,'m','훔친 숨|Stolen Breath|奪われた息'],
  mirror:[0,'s','빈 물거울|Empty Reflection|虚ろな水鏡'],
  depth:[8,'s','숨의 무게|Weight of Breath|息の重み']
 })
 function lakeMove(b){
  const q=b.lake||{},level=q.level||0
  const drain=level>=2&&b.round>=(q.breath||0)
  if(drain&&(level===3||b.hp*2<=b.pulse.max))return 'breath'
  if(level>=2&&b.round>=(q.mirror||0))return 'mirror'
  if(drain)return 'breath'
  return level&&b.round>=(q.locks||0)?'locks':'rain'
 }
 const roseSkills=['debt','glass','penalty','briar']
 Object.assign(moves,{
  debt:[16,'m','장밋빛 차용증|Rose IOU|薔薇色の借用書'],
  glass:[0,'s','거울 속의 나|Mirror Self|鏡の中の私'],
  penalty:[14,'m','달콤한 위약금|Sweet Penalty|甘い違約金'],
  briar:[22,'p','가시 돋친 포옹|Thorned Embrace|棘の抱擁'],
  release:[0,'s','대가 없는 사랑|Love Without a Price|無償の愛']
 })
 function roseMove(b,mp){
  const q=b.rose||{},r=b.round
  const broken=q.broken===r,ready=r>=(q.thornsAt||0)
  if(broken&&ready&&b.hp*2<=b.pulse.max)return 'briar'
  if(q.contracts>=2)return 'penalty'
  if(q.contracts&&q.mirror!==r&&r>=(q.glassAt||0))return 'glass'
  return ready&&(broken||mp<8)?'briar':'debt'
 }
 const crownSkills=['edict','axe','court','flurry']
 Object.assign(moves,{
  edict:[0,'s','황금 칙령|Golden Edict|黄金の勅令'],
  axe:[26,'p','처형인의 추|Executioner’s Weight|処刑人の重錘'],
  court:[27,'m','불타는 조정|Burning Court|燃え盛る宮廷'],
  flurry:[13,'p','폐왕의 난무|Dethroned Fury|廃王の乱舞',2],
  ash:[6,'s','잿불|Cinders|残り火']
 })
 const gems=b=>b.crown?.gems??3
 const crownPower=b=>b.story===3&&b.crown?.open===b.round?1.35:1
 function kingMove(b){
  const q=b.crown||{},count=gems(b),low=b.hp*2<=b.pulse.max
  if(b.round===1||(!low&&count&&b.round%3===0))return 'edict'
  if((low||count<=1)&&q.last!=='flurry')return 'flurry'
  if(!low&&count>=2&&b.round>=(q.nextCourt||2))return 'court'
  return 'axe'
 }
 const pools=[[2,1],[3,2],[3,5],[1,4],[4,3],[5,7],[6,4],[6,0],[7,5],[7,1],[3,5],[3,5],[0,1],[0,1]]
 function pick(zone,r){
  const [main,other]=pools[zone]||pools[12]
  return r<(main===0?.55:.75)?main:other
 }
 // Preserve the intent shown on v109 saves until their current cycle ends.
 const legacy=['bounce bounce splash','dash twin ember','claw inhale flame','cut brace cleave','ray dive ray flare'].map(v=>v.split(' '))
 // 13G-3: only newly started duels opt in. Store the meters with the atomic turn.
 const text=s=>s.split('|')[lang()]
 const arts=['맹세의 표식|Mark of the Oath|誓いの印','약속의 표식|Mark of the Promise|約束の印']
 const specialNames=['홍련천익|Crimson Skywings|紅蓮天翼','천룡낙성|Starfall Wyrm|天竜落星','호수에 잠긴 이름|A Name Beneath|湖に沈んだ名','낙일의 왕좌|Throne at Dusk|落日の玉座','자정의 입맞춤|Midnight Kiss|真夜中の口づけ']
 // Base hit profiles. Individual encounter mechanics are layered on in 13G-5..7.
 const profiles=[[[15,'m'],[15,'m'],[15,'m']],[[30,'p'],[24,'m']],[[32,'m']],[[9,'m'],[9,'m'],[9,'m'],[36,'p']],[[32,'m']]]
 profiles.forEach((seq,i)=>moves['oath'+i]=[seq[0][0],seq[0][1],specialNames[i],seq.length])
 // The two post-oath cooldown turns are also the prince's dragon form.
 const dragonForm=b=>b.story===1&&b.pulse?.wait>0
 const awakened=b=>b.pulse&&b.story!=null&&b.pulse.foe===100&&!b.pulse.wait
 const artName=id=>text(arts[+(id==='juliet')])
 function superPower(id,a,brace){
  const value=id==='chris'?20+Math.floor(a.attack*22/10):24+Math.floor(Math.max(a.attack,a.magic)*18/10)
  return brace?Math.floor(value/2):value
 }
 function cappedHits(parts,hp){
  const hits=[]
  for(const part of parts){
   if(!hp)break
   const hit=Math.min(part,hp)
   if(hit>0)hits.push(hit)
   hp-=hit
  }
  return hits
 }
 function settle(s,b,end,t,events){
  const p=b.pulse
  if(!p)return
  const boss=b.story!=null
  let special=false,weak=false
  for(const [enemy,k,n,,,reaction] of events){
   if(enemy){
    if(k==='release'||k==='ash'||k==='depth'||k==='riposte'||k==='embers')continue
    const cast=k.startsWith('oath')
    if(cast){p.foe=0;special=true}
    else if(boss)p.foe+=moves[k][0]?(n<0?20:0):15
    if(n<0)p.hero+=10+(t==='guard'?10:0)
   }else{
    if(reaction==='absorb')continue
    if(k==='super'){p.hero=0;weak=p.actor==='chris'}
    else if(k!=='starlight'&&t!=='escape')p.hero+=n<0?25:10
    if(boss&&n<0){
     p.foe+=5
     if(!p.half&&b.hp*2<=p.max){p.foe+=15;p.half=true}
    }
   }
  }
  p.weak=weak
  p.wait=special?2:Math.max(0,(p.wait||0)-1)
  p.hero=Math.min(100,p.hero);p.foe=Math.min(100,p.foe)
  if(end){
   s.passion=!boss&&end==='win'?Math.min(50,p.hero):0
   if(boss&&end==='lose')s.scene.retryHeat=p.entry
  }
 }
 function castBoss(b,s,a,events,guard){
  const i=Math.min(b.story,4)
  const hits=cappedHits(profiles[i].slice(i===3?3-gems(b):0,guard&&i===1?1:undefined).map(([raw,kind],index)=>{
   if(i===0&&!guard&&index===2)raw+=5*(b.royal?.sparks||0)
   if(i===1&&index===0&&b.royal?.far)raw+=10
   const base=journey.incoming(b.pulse.weak?Math.floor(raw*.75):raw,a,kind==='m'?'magic':'physical')
   return guard?Math.ceil(base/3):base
  }),s.hp)
  if(i===2&&!guard&&b.lake?.level){
   const extra=Math.min(s.hp-(hits[0]||0),6*b.lake.level)
   if(extra>0)hits.push(extra)
  }
  const damage=hits.reduce((sum,v)=>sum+v,0)
  s.hp-=damage
  events.push([1,'oath'+i,-damage,false,0,guard?'guard':'',0,hits])
 }
 function castHero(id,b,s,a,events,brace){
  const power=Math.floor(superPower(id,a,brace)*crownPower(b)*(b.royal?.exposed===b.round?1.3:1)),one=Math.floor(power/5),two=Math.floor(power*3/10)
  const hits=cappedHits(id==='chris'?[power]:[one,two,power-one-two],b.hp)
  const damage=hits.reduce((sum,v)=>sum+v,0)
  b.hp-=damage
  events.push([0,'super',-damage,false,0,brace?'brace':'',0,hits])
  if(id==='juliet'){
   const amount=Math.min(s.max-s.hp,20,Math.floor(damage/4))
   if(amount){s.hp+=amount;events.push([0,'starlight',amount])}
  }
 }
 // 13G-5. Store cooldowns as the first eligible round, alongside the atomic duel.
 const royalSkills=[['scales','rift','molt','glide'],['shove','orbit','pierce','anchor']]
 Object.assign(moves,{
  scales:[12,'m','비늘비|Scale Rain|鱗の雨',2],rift:[0,'s','적도의 균열|Equatorial Rift|赤道の裂け目'],
  molt:[0,'s','잿빛 탈피|Ashen Molt|灰の脱皮'],glide:[30,'p','역린 활강|Wrath Dive|逆鱗滑空'],
  shove:[21,'p','창미 밀치기|Haft Shove|石突き返し'],orbit:[0,'s','푸른 궤도|Azure Orbit|蒼の軌道'],
  pierce:[34,'p','용맥 관통|Dragon Pierce|竜脈貫通'],anchor:[18,'m','천공의 닻|Sky Anchor|天空の錨'],
  riposte:[14,'p','창 반격|Spear Riposte|槍反撃'],embers:[0,'s','살아 있는 잔불|Living Embers|生ける残り火']
 })
 function royalMove(b){
  const q=b.royal||{},r=b.round
  if(b.story===0){
   if(q.sparks>=2&&r>=(q.shedAt||0))return 'molt'
   if(q.fire&&q.exposed!==r)return 'glide'
   if(!q.fire&&r>=2&&r-(q.riftAt??-10)>(b.hp*2<=b.pulse.max?2:3))return 'rift'
   return 'scales'
  }
  if(q.far)return q.mark?'pierce':'anchor'
  // A blocked or missed shove leaves the hero in place. The prince can
  // disengage on his next action instead of repeating the same melee strike.
  if(q.lastSkill==='shove')return 'anchor'
  if((q.attacked||q.lastSkill==='pierce')&&r>=(q.orbitAt||0))return 'orbit'
  return 'shove'
 }
 function royalStatus(arena,b){
  if(!b.pulse||!royalSkills[b.story])return
  const q=b.royal||{}
  const node=document.createElement('span')
  node.className='royalStatus'
  if(b.story===0){
   if(q.fire)royalFire(arena,'bed')
   if(q.sparks)arena.insertAdjacentHTML('beforeend','<span class="cinders">'+[0,1,2].slice(0,q.sparks).map(i=>'<i style="animation-delay:-'+i*.7+'s"></i>').join('')+'</span>')
   node.textContent=[q.sparks?text('불씨|Embers|火種')+' ×'+q.sparks:'',q.fire?text('불길|Flames|炎')+' '+q.fire:'',q.exposed===b.round?text('노출|Exposed|露出')+' +30%':''].filter(Boolean).join(' · ')
  }else if(!dragonForm(b)&&!awakened(b)){
   arena.dataset.range=q.far?'far':'near'
   node.textContent=(q.far?text('원거리|Far|遠距離'):text('근접|Close|近距離'))+(q.mark?text(' · 표식| · Marked| · 刻印'):'')
  }
  if(node.textContent)arena.append(node)
 }
 function nextMove(b,mp=Infinity){
  if(dragonForm(b))return 'wyrm'
  if(awakened(b))return 'oath'+Math.min(b.story,4)
  if(b.story>=4&&b.pulse)return roseMove(b,mp)
  if(b.story===3&&b.pulse)return kingMove(b)
  if(b.story===2)return b.pulse?lakeMove(b):['wave','siphon','bubble'][(b.round-1)%3]
  if(b.pulse&&royalSkills[b.story])return royalMove(b)
  const pattern=b.story==null?enemies[b.type].pattern:desertStory.enemy(b.story).pattern
  if(!b.cycle&&legacy[b.type])return legacy[b.type][(b.round-1)%legacy[b.type].length]
  return pattern[(b.round-1+(b.offset||0))%pattern.length]
 }
 const impactTimes={scales:[507,677],locks:[495],anchor:[507],wyrm:[505],debt:[540],glass:[440],penalty:[550,885],briar:[700],oath4:[1530],release:[180],axe:[680],court:[810],flurry:[355,700,1020],ash:[235],oath2:[1720,2080],depth:[300],breath:[480],oath0:[1100,1480,1980],oath1:[1480,2270],pierce:[465],glide:[505],embers:[175]}
 const contactTime=k=>impactTimes[k]?.[0]??(moves[k][1]==='m'?(k==='shards'?445:505):moves[k][1]==='s'?390:320)
 const typeText=k=>({m:['마법','Magic','魔法'],p:['물리','Physical','物理'],s:['특수','Special','特殊']})[moves[k][1]][lang()]
 const description=(k,r)=>moveName(k,r)+' · '+(k.startsWith('oath')?text('오의|Super Move|奥義'):typeText(k))+(moves[k][3]>1&&!k.startsWith('oath')?' ×'+moves[k][3]:'')

 const lang=()=>['ko','en','ja'].indexOf(document.documentElement.lang)
 const names=()=>enemies.map(e=>e.name[lang()])
 const moveName=(k,r)=>((r!=null&&({claw:'용창 돌진|Dragon Thrust|竜槍突進',twin:'왕의 이연참|Royal Double Slash|王の二連斬り',sting:'마성의 손길|Demon’s Touch|魔性の手',brand:'환영의 검|Phantom Blade|幻影の剣'})[k])||moves[k][2]).split('|')[lang()]
 function meter(random=Math.random){
  let remaining=1200+random()*1400
  return (delta,safe)=>{
   if(safe||!(delta>0))return false
   remaining-=delta
   if(remaining>0)return false
   remaining=1200+random()*1400
   return true
  }
 }
 function start(id,storage=localStorage,random=Math.random,zone=12,chosen=-1){
  return journey.locked(id,()=>{
   const s=journey.read(id,storage)
   if(!s.duel){
    if(s.scene)throw Error("Story active")
    const type=Number.isInteger(chosen)&&enemies[chosen]?chosen:pick(zone,random())
    s.duel={cycle:1,type,zone,hp:enemies[type].hp,round:1,serial:(s.battles||0)+1}
    s.duel.pulse={actor:id,hero:Math.min(50,Math.max(0,Math.trunc(s.passion)||0)),foe:0,max:s.duel.hp,wait:0}
    s.passion=0
    s.battles=s.duel.serial
    storage.setItem(journey.key(id),JSON.stringify(s))
   }
   return s
  })
 }
 function allowed(s,t){
  if(t==='super')return s.duel?.pulse?.hero===100
  if(['attack','guard','escape'].includes(t))return true
  if(['potion','elixir'].includes(t))return s.items[t]>0&&s.hp<s.max
  const c=journey.skills[t]
  return !!c&&s.learned.includes(t)&&s.mp>=c.cost&&(c.kind!=='physical'||!!s.weapon)&&(c.kind!=='heal'||s.hp<s.max)
 }
 const initiative=(a,e)=>a.agility>=e.agility
 // Commit loot and XP with duel removal under the same actor lock.
 function award(id,s,type,a,storage,random){
  const item=journey.loot[type],xp=Math.min(item.xp,53460-a.totalXp)
  const won=s.dry[type]===3||random()<item.rate/100
  if(won)s.items[item.id]++
  s.dry[type]=won?0:s.dry[type]+1
  s.battleXp+=xp
  const after=journey.stats(id,storage,Date.now(),s)
  s.hp+=after.max-s.max;s.mp+=after.maxMp-s.maxMp
  s.max=after.max;s.maxMp=after.maxMp
  return {xp,lv:a.lv,drop:won?item.id:null}
 }
 const heroDamage=(power,critical,braced)=>Math.floor(Math.floor(power*(critical?1.5:1))/(braced?2:1))
 const braceLabel=()=>['철벽 방어 · 피해 50% 감소','Iron Guard · 50% less damage','鉄壁の守り・ダメージ半減'][lang()]
 function play(id,expected,t,storage=localStorage,random=Math.random){
  return journey.locked(id,()=>{
   const s=journey.read(id,storage),b=s.duel
   if(!b||!expected||expected.round!==b.round||expected.serial!==b.serial||!allowed(s,t))throw Error('Invalid turn')
   const a=journey.stats(id,storage,Date.now(),s),e=b.story==null?enemies[b.type]:desertStory.enemy(b.story),events=[]
   if(b.pulse)e.hp=b.pulse.max
   if(b.story===3&&b.pulse)e.agility+=2*(3-gems(b))
   let end=''
   const crown=b.story===3&&b.pulse?(b.crown??={gems:3}):null
   const move=nextMove(b,s.mp),[base,category,,strikes=1]=moves[move]
   const rose=b.story>=4&&b.pulse?(b.rose??={contracts:0}):null
   const mirror=rose?.mirror===b.round
   const diminished=rose?.wound===b.round
   // Reserve the chosen spell cost even when the boss wins initiative.
   let reserved=journey.skills[t]?.cost||0
   function mana(delta){
    const change=Math.max(reserved-s.mp,Math.min(delta,s.maxMp-s.mp))
    s.mp+=change;return change
   }
   if(mirror&&t==='attack'){
    rose.contracts=Math.max(0,rose.contracts-1)
    rose.broken=b.round+1
    events.push([1,'release',0,false,0,'',mana(5),[]])
   }
   if(mirror)delete rose.mirror
   const raw=base+(move==='axe'&&crown.guarded?6:0)
   const hits=move==='flurry'&&!crown.gems?3:strikes
   const ward=move==='brace'||move==='edict'
   function spend(count){
    if(!crown.gems)return
    crown.gems=Math.max(0,crown.gems-count)
    if(!crown.gems)crown.open=b.round+1
   }
   const q=b.pulse&&royalSkills[b.story]?(b.royal??={}):{}
   const half=b.pulse&&b.hp*2<=b.pulse.max,blocked=t==='guard',physical=t==='attack'||journey.skills[t]?.kind==='physical'
   const lake=b.story===2&&b.pulse?(b.lake??={level:0}):null
   const bound=lake?.bound===b.round
   if(bound)a.agility=Math.max(0,a.agility-6)
   const spell=journey.skills[t]?.kind==='magic'
   const counter=move==='orbit'&&physical
   function strike(){
    if(awakened(b)){
     castBoss(b,s,a,events,blocked)
     if(rose){
      const theft=blocked?0:Math.max(0,-mana(-5*rose.contracts))
      const recover=Math.min(e.hp-b.hp,theft*2)
      const event=events[events.length-1]
      event[6]=-theft;event[4]=recover;b.hp+=recover
      rose.contracts=0;delete rose.mirror
     }
     if(crown)spend(3)
     if(lake)b.lake={level:0}
     if(b.story===0){q.sparks=0;q.fire=0}
     if(b.story===1){q.far=false;q.mark=false}
     if(!s.hp)end='lose'
     return
    }
    const count=move==='penalty'?rose.contracts:hits
    const kind=category==='m'?'magic':'physical'
    const [damage,reaction,critical=false]=resolveHit(journey.incoming(b.pulse?.weak?Math.floor(raw*.75):raw,move==='pierce'&&!blocked?{...a,defense:a.defense/2}:a,kind),count,a,e,blocked,random)
    const dmg=Math.min(damage,s.hp);s.hp-=dmg
    if(lake){
     if(move!=='rain')lake[move]=b.round+2
     if(move==='rain'&&!blocked)lake.level++
     if(move==='locks'&&dmg&&!blocked)lake.bound=b.round+1
     if(move==='breath')lake.level--
     if(move==='mirror')lake.level+=t==='attack'?-1:1
     if(blocked&&move!=='breath')lake.level--
     lake.level=Math.max(0,Math.min(3,lake.level))
    }
    if(move==='court'){
     spend(1);crown.nextCourt=b.round+3;crown.ash=b.round+1
    }
    const regen=move==='breath'&&!blocked?dmg:move==='molt'&&t!=='attack'?8*q.sparks:0
    switch(move){
     case 'scales':if(dmg&&!blocked)q.sparks=Math.min(3,(q.sparks||0)+1);break
     case 'rift':q.riftAt=b.round;q.fire=2;break
     case 'molt':q.sparks=0;q.shedAt=b.round+3;break
     case 'glide':q.exposedNext=b.round+1;break
     case 'shove':q.far=!!dmg&&!blocked;q.mark=q.far&&half;break
     case 'anchor':q.mark=q.far=t!=='attack';break
     case 'pierce':q.mark=q.far=false;break
     case 'orbit':q.orbitAt=b.round+3;break
    }
    const restored=Math.min(e.hp-b.hp,regen|| (move==='bloom'?10:move==='siphon'?Math.ceil(dmg/2):0))
    b.hp+=restored
    let energy=0
    if(rose){
     if(move==='debt'&&!blocked&&dmg){
      energy=mana(-4)
      if(energy<0)rose.contracts=Math.min(2,rose.contracts+1)
     }else if(move==='glass'){
      rose.mirror=b.round+1;rose.glassAt=b.round+3
     }else if(move==='penalty'){
      rose.contracts=0
      if(blocked)energy=mana(4)
     }else if(move==='briar'){
      rose.thornsAt=b.round+2
      if(!blocked&&dmg)rose.wound=b.round+1
     }
    }
    const impacts=splitDamage(damage,count,dmg)
    events.push([1,move,-dmg,critical,restored,reaction,energy,impacts])
    if(!s.hp)end='lose'
   }
   function act(){
    if(t==='super'){
     if(rose&&id==='juliet'){
      if(rose.wound>=b.round)delete rose.wound
      else rose.contracts=Math.max(0,rose.contracts-1)
     }
     if(lake&&id==='juliet')delete lake.bound
     castHero(id,b,s,a,events,ward)
     if(!b.hp)end='win'
     return
    }
    if(t==='escape'){
     if(b.story!=null)throw Error('Boss battle')
     if(random()<Math.min(.95,.65+(a.agility-e.agility)*.025+a.luck*.003))end='escaped'
     events.push([0,end||'failed']);return
    }
    if(t==='guard'){
     const amount=Math.min(3,s.maxMp-s.mp)
     s.mp+=amount;events.push([0,t,amount]);return
    }
    const c=journey.skills[t]
    if(c){s.mp-=c.cost;reserved=0}
    if(c?.kind==='heal'||journey.catalog[t]?.heal){
     const amount=Math.min(s.max-s.hp,Math.floor((c?journey.power(t,a):journey.catalog[t].heal)/(diminished?2:1)))
     if(!c)s.items[t]--
     s.hp+=amount;events.push([0,t,amount]);return
    }
    if(bound&&spell&&move!=='oath2'){
     lake.level=Math.max(0,lake.level-1)
     delete lake.bound
    }
    if(mirror&&spell){events.push([0,t,0,false,0,'absorb']);return}
    if(move==='mirror'&&spell){events.push([0,t,0,false,0,'reflect']);return}
    const crit=random()<.05+a.luck*.003
    const braced=ward
    const distance=b.story===1&&b.pulse&&physical?(q.far?.75:t==='attack'?1.2:1):1
    const mult=crownPower(b)*distance*(counter?.5:1)*(q.exposed===b.round?1.3:1)
    const amount=Math.min(b.hp,Math.floor((c?journey.power(t,a):a.attack+4)*(crit?1.5:1)*mult/(braced?2:1)))
    if(move==='edict'&&t==='attack')spend(1)
    b.hp-=amount;events.push(braced?[0,t,-amount,crit,0,'brace']:[0,t,-amount,crit])
    if(!b.hp)end='win'
    else if(counter&&amount){
     const hit=Math.min(s.hp,journey.incoming(b.pulse.weak?10:14,a))
     events.push([1,'riposte',-hit,false,0,'hurt',0,[hit]])
     s.hp-=hit;if(!s.hp)end='lose'
    }
   }
   for(const fn of initiative(a,e)?[act,strike]:[strike,act])if(!end)fn()
   if(b.pulse&&b.story===0&&!end){
    q.exposed=q.exposedNext||0;delete q.exposedNext
    if(blocked){
     q.sparks=Math.max(0,(q.sparks||0)-1)
     if(move!=='rift')q.fire=0
    }
    let burn=2*(q.sparks||0)
    if(q.fire&&move!=='rift'){burn+=5;q.fire--}
    if(burn){
     const hit=Math.min(s.hp,burn)
     s.hp-=hit;events.push([1,'embers',-hit,false,0,'hurt',0,[hit]])
     if(!s.hp)end='lose'
    }
   }
   if(b.pulse&&b.story===1){
    q.attacked=t==='attack'
    q.lastSkill=move
   }
   if(crown){
    crown.guarded=blocked
    crown.last=move
    if(crown.ash===b.round){
     delete crown.ash
     if(!end&&!blocked&&journey.skills[t]?.kind!=='heal'&&!journey.catalog[t]?.heal){
      const hit=Math.min(s.hp,6)
      s.hp-=hit;events.push([1,'ash',-hit,false,0,'hurt',0,[hit]])
      if(!s.hp)end='lose'
     }
    }
   }
   if(!end&&b.lake?.level===3){
    const hit=Math.min(8,s.hp)
    s.hp-=hit;events.push([1,'depth',-hit,false,0,'hurt',0,[hit]])
    if(!s.hp)end='lose'
   }
   settle(s,b,end,t,events)
   if(end){
    delete s.duel
    if(b.story!=null)desertStory.finish(s,b.story,end)
    else if(end==='win'){b.reward=award(id,s,b.type,a,storage,random);s.items.potion++;s.wins=(s.wins||0)+1;s.regions[0][b.type===0?2:3]++}
    if(end==='lose'){s.defeats++;s.hp=s.max;s.mp=s.maxMp;if(s.desert)delete s.desert.node}
    }else{
    if(!b.cycle&&legacy[b.type]&&b.round%legacy[b.type].length===0){
     b.cycle=1;b.offset=-(b.round%enemies[b.type].pattern.length)
    }
    b.round++
   }
   storage.setItem(journey.key(id),JSON.stringify(s))
   return {s,b,end,events}
  })
 }
 // Motion and effects share arena-local coordinates, including rotated phones.
  const reactionText=r=>({absorb:text('흡수|Absorbed|吸収'),reflect:text('무효|Nullified|無効'),miss:'MISS',block:['자동 방어','Auto Guard','自動防御'][lang()],guard:['방어','Guard','防御'][lang()]})[r]||''
 // Split the rolled total before capping each impact at remaining HP.
 function splitDamage(total,count,cap){
  const parts=[]
  for(let i=0;i<count&&cap>0;i++){
   const n=Math.min(cap,Math.ceil(total/(count-i)))
   if(n>0)parts.push(n)
   cap-=n;total-=n
  }
  return parts
 }
 function resolveHit(base,hits,a,e,manual,random){
  if(!base)return [0,'']
  if(manual)return [Math.ceil(base/3)*hits,'guard']
  const dodge=Math.min(.25,Math.max(.04,.1+(a.agility-e.agility)*.006))
  const roll=random(),total=base*hits
  if(roll<dodge)return [0,'miss']
  if(roll<dodge+.15)return [Math.ceil(total/2),'block']
  return roll<dodge+.20?[Math.floor(total*1.5),'hurt',true]:[total,'hurt']
 }
 const motionPath=(id,armor,type,pose)=>'field/motion/'+(pose==='foe'?'foe'+type:id+'-'+armor+'-'+pose)+'.webp'
 const pause=ms=>new Promise(ok=>setTimeout(ok,ms))
 // Keep the simulation events intact. A manual guard and its impact share one pose.
 function timeline(events){
  if(events.some(e=>!e[0]&&e[5]==='brace'))return events.filter(e=>!(e[0]&&['brace','edict'].includes(e[1])))
  const guard=events.find(([who,k])=>!who&&k==='guard')
  if(!guard||!events.some(e=>e[5]==='guard'))return events
  return events.filter(e=>e!==guard).map(e=>e[5]==='guard'?[...e.slice(0,6),guard[2]+(e[6]||0),e[7]]:e)
 }
 async function dissolve(arena,foe,reduced){
  const jobs=[],dust=document.createElement('div')
  dust.className='victoryDust'
  dust.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3'
  const animate=(el,frames,duration,delay=0)=>jobs.push(el.animate(frames,{duration,delay,fill:'forwards',easing:'ease-out'}).finished)
  try{
   if(!foe.animate)return
   if(reduced){
    animate(foe,[{opacity:1},{opacity:0}],180)
    await Promise.allSettled(jobs);return
   }
   arena.append(dust)
   const glow='brightness(0) invert(1) drop-shadow(0 0 9px #ffdf72)'
   animate(foe,[{filter:'brightness(1)',opacity:1},{filter:glow,opacity:1,offset:.37},{filter:glow,opacity:0}],570)
   // Sample the transparent hit sprite in its own local space, even on rotated screens.
   const mask=document.createElement('canvas')
   mask.width=mask.height=40
   const ctx=mask.getContext('2d',{willReadFrequently:true})
   let pixels
   try{ctx.drawImage(foe,0,0,40,40);pixels=ctx.getImageData(0,0,40,40).data}catch{}
   const scale=Math.min(foe.clientWidth/(foe.naturalWidth||1),foe.clientHeight/(foe.naturalHeight||1))
   const w=foe.naturalWidth*scale||foe.clientWidth,h=foe.naturalHeight*scale||foe.clientHeight
   const x0=foe.offsetLeft+(foe.clientWidth-w)/2,y0=foe.offsetTop+foe.clientHeight-h
   for(let i=0;i<62;i++){
    let x,y
    for(let j=0;j<40;j++){
     x=Math.random();y=Math.random()
     if(!pixels||pixels[4*(Math.floor(y*40)*40+Math.floor(x*40))+3]>145)break
    }
    const el=document.createElement('i'),size=Math.max(2,h*(i%6?.018+Math.random()*.025:.088))
    const dx=(x-.5+Math.random()-.5)*h*.92,dy=-(.18+Math.random()*.65)*h
    el.style.cssText='position:absolute;left:'+(x0+x*w)+'px;top:'+(y0+y*h)+'px;width:'+size+'px;height:'+size+'px;background:'+(i%3?'#fffed8':'#ffcd53')+';border-radius:50%;box-shadow:0 0 7px 2px #ffcb55'
    if(i%6===0)el.style.clipPath='polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)'
    el.style.opacity=0;dust.append(el)
    animate(el,[{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.2},{opacity:.95,offset:.5},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.12)'}],500+Math.random()*340,130+210*y)
   }
   await Promise.allSettled(jobs)
  }finally{foe.style.visibility='hidden';dust.remove()}
 }
 // Story combat uses keyed actor poses, separate from the dialogue artwork.
 const bossPath=(r,p)=>'field/motion/boss/'+['princess','prince','lake','king','succubus','succubus'][r]+'-'+p+'.webp'
 const spriteCache=new Map()
 function prepareBoss(r){
  const name=bossPath(r,0)
  if(!spriteCache.has(name)){
   const images=Array.from({length:r===1||r>=4?11:9},(_,p)=>{
    const im=new Image()
    im.src=bossPath(r,p)
    return im
   })
   spriteCache.set(name,{images,ready:Promise.allSettled(images.map(im=>im.decode()))})
  }
  return spriteCache.get(name).ready
 }
 function bossPose(foe,p){
  if(foe.classList?.contains('ascended'))return
  const r=+foe.parentElement.dataset.story
  const im=spriteCache.get(bossPath(r,0))?.images[p]
  if(im?.naturalWidth){
   const base=spriteCache.get(bossPath(r,0)).images[0]
   // Keep the feet planted. A crouch or thrust must not enlarge the head.
   const ratio=p>=9?1:im.naturalHeight/(base.naturalHeight||im.naturalHeight)
   foe.style.height='calc(var(--body, 67%) * '+Math.max(.68,Math.min(1,ratio))+')'
   foe.src=im.src;foe.dataset.pose=p
  }
 }
 const heroHeight=(id,armor)=>armor==='plain'?250:id==='juliet'?249:armor==='dragon'?247:248
 // Match the head and boots to right1 (288×276), leaving crouches shorter.
 // Each row gives target visible height, then [visible, full, bottom padding]
 // for plain, dragon and gold frames when the source isn't tightly cropped.
 const heroSizes={
  juliet:{idle:[232],attack:[215],cast:[241],guard:[188],hurt:[226]},
  chris:{idle:[248],attack:[225,[322,334,8],[326,344,15],[324,349,3]],
   cast:[245,[331,352,9],[334,360,16],[334,362,16]],
   guard:[202,[290,340,13],[292,349,5],[291,345,3]],
   hurt:[232,[321,343,17],[325,361,14],[323,344,3]]}
 }
 function fitHero(hero,id,armor,name,watch=true){
  const arena=hero.parentElement
  const [height,...frames]=heroSizes[id][name]
  const [visible,full,bottom]=frames[['plain','dragon','gold'].indexOf(armor)]||[1,1,0]
  function align(){
   if(!hero.clientWidth||!arena?.clientHeight)return
   const ref=heroHeight(id,armor)
   const sole=253-ref
   const unit=Math.min(hero.clientWidth/288,arena.clientHeight*(hero.closest('.hasPulse')?.74:.83)/276)
   const scale=height*ref/250*unit/visible
   hero.style.height=full*scale+'px'
   hero.style.marginBottom='calc(min(2.5cqh,18px) + '+(sole*unit-bottom*scale)+'px)'
  }
  align()
  const observer=watch&&typeof ResizeObserver==='function'?new ResizeObserver(align):null
  if(arena)observer?.observe(arena)
  return ()=>{observer?.disconnect();hero.style.height='';hero.style.marginBottom=''}
 }
 function heroTrack(hero,id,armor){
  const base=hero.src,frame=new Image()
  frame.src='field/motion/'+id+'-'+armor+'-idle.webp'
  const ready=frame.decode().catch(()=>{})
  let reset
  let timer,anim
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function stop(){
   clearTimeout(timer);anim?.cancel();anim=null
   if(hero.dataset.rest){
    reset?.();hero.src=base;delete hero.dataset.rest
   }
  }
  function play(){
   if(!hero.isConnected||reduced.matches)return
   if(!frame.naturalWidth||document.hidden){timer=setTimeout(play,1000);return}
   hero.dataset.rest=id
   hero.src=frame.src;reset=fitHero(hero,id,armor,'idle')
   const movement=id==='chris'?['none','rotate(1deg)','rotate(-.5deg)','none']:['none','rotate(-1deg)','rotate(.5deg)','none']
   const duration=id==='chris'?910:1140
   anim=hero.animate(movement.map(transform=>({transform})),{duration,easing:'ease-in-out'})
   timer=setTimeout(()=>{stop();timer=setTimeout(play,2300+Math.random()*1400)},duration)
  }
  function resume(manual=false){
   stop()
   if(hero.animate&&!reduced.matches)timer=setTimeout(play,manual?0:1500+Math.random()*500)
  }
  resume()
  return {stop,resume,ready}
 }
 function idleTrack(foe){
  const arena=foe.parentElement,r=Math.min(4,+arena.dataset.story)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const timers=new Set(),fx=[],animations=[]
  let stopped=false
  const after=(delay,fn)=>{
   const t=setTimeout(()=>{timers.delete(t);if(foe.isConnected&&!stopped)fn()},delay)
   timers.add(t)
  }
  function stop(){
   stopped=true
   timers.forEach(clearTimeout);timers.clear()
   animations.splice(0).forEach(a=>a.cancel())
   fx.splice(0).forEach(node=>node.remove())
   if(foe.isConnected&&!foe.busy&&foe.dataset.pose!=='0')bossPose(foe,0)
  }
  const animate=(target,frames,duration,delay=0)=>animations.push(target.animate(frames,{duration,delay,easing:'ease-in-out',fill:'both'}))
  const star='<path fill="#fff" d="M50 1Q54 44 95 50Q55 55 50 99Q44 56 5 50Q44 44 50 1"/>'
  const heart='<path fill="#ff4285" stroke="#ffe2ef" stroke-width="5" d="M50 89C38 75 5 57 5 32C5 8 36 4 50 26C66 4 95 8 95 32C95 57 62 76 50 89Z"/><path fill="none" stroke="white" stroke-width="7" stroke-linecap="round" d="M17 36Q16 24 27 23"/>'
  const fire='<path fill="#ff5216" d="M24 94Q-3 74 29 33Q27 57 41 55Q62 34 47 0Q86 29 74 59L89 42Q100 72 72 95Z"/><path fill="#ffda55" d="M34 95Q14 73 56 47L51 77L72 63Q85 86 61 97Z"/>'
  const drop='<path fill="#6ddeff" stroke="#deffff" stroke-width="4" d="M50 5Q65 34 80 55A34 34 0 1 1 20 55Q36 35 50 5"/><ellipse cx="36" cy="59" rx="6" ry="10" fill="white"/>'
  // Coordinates follow the visible sprite rather than the wide image element.
  function mote(shape,color,x,y,size,dx,dy,time,delay=0){
   const node=document.createElement('span')
   const h=foe.offsetHeight,w=Math.min(foe.offsetWidth,h*foe.naturalWidth/foe.naturalHeight)||h
   node.className='idleMote'
   node.style.cssText='position:absolute;pointer-events:none;opacity:0;left:'+(foe.offsetLeft+(foe.offsetWidth-w)/2+x*w)+'px;top:'+(foe.offsetTop+y*h)+'px;width:'+size*h+'px;translate:-50% -50%;filter:drop-shadow(0 0 5px '+color+')'
   node.innerHTML='<svg viewBox="0 0 100 100" style="display:block">'+shape+'</svg>'
   arena.append(node);fx.push(node)
   const at=(p,s,opacity)=>({opacity,transform:'translate('+dx*h*p+'px,'+dy*h*p+'px) scale('+s+')'})
   animate(node,[at(0,.15,0),at(.19,.95,1),at(.67,1.12,.98),at(1,.3,0)],time,delay)
  }
  function resume(manual=false){
   stop()
   if(!foe.isConnected||reduced.matches||!foe.animate)return
   stopped=false
   after(manual?0:700+Math.random()*400,play)
  }
  function play(){
   if(foe.busy||document.hidden||reduced.matches||!foe.naturalWidth){after(1000,play);return}
   const pose=p=>bossPose(foe,p)
   if(r===0){
    pose(2)
    after(90,()=>{
     mote(star,'#37ecff',.17,.23,.23,0,-.17,570)
     mote(star,'#2575ff',.2,.2,.09,.12,-.12,410,190)
    })
    after(730,()=>pose(0))
   }else if(r===1){
    pose(9);after(245,()=>pose(10));after(970,()=>pose(9));after(1150,()=>pose(0))
   }else if(r===2){
    pose(2)
    animate(foe,[{opacity:1},{opacity:.52},{opacity:1}],1280)
    for(let i=0;i<7;i++)mote(drop,'#0bcaff',.1+(i*3%7)*.13,.92,.045+.015*(i%3),-.1,-.6-(i%3)*.1,760,i*69)
    after(965,()=>pose(0))
   }else if(r===3){
    pose(2)
    animate(foe,[{filter:'brightness(1)'},{filter:'brightness(1.25) drop-shadow(0 0 10px #ff5900)'},{filter:'brightness(1)'}],1160)
    for(let i=0;i<13;i++)mote(fire,'#ff5200',.12+(i*5%13)*.064,.89-(i%3)*.07,.14+.045*(i%4),.075,-.34-.05*(i%4),520+i%3*56,i*41)
    after(930,()=>pose(0))
   }else{
    pose(9)
    after(310,()=>pose(10))
    after(365,()=>{
     mote(heart,'#ff4498',.07,.4,.158,-.49,-.23,910)
     mote(heart,'#ff70ad',.08,.42,.09,-.34,-.09,680,130)
     mote(star,'#ffe0ee',.02,.33,.08,-.24,-.21,560,220)
    })
    after(1010,()=>pose(0))
   }
   after(1360,()=>{stop();stopped=false;after([1440,1740,1940,2240,1840][r]+Math.random()*1000,play)})
  }
  resume()
  return {stop,resume}
 }
 async function sequence(foe,frames,hold=false){
  foe.busy=true
  const start=performance.now()
  for(const [at,p] of frames){
   const ms=at-(performance.now()-start)
   if(ms>0)await pause(ms)
   if(!foe.isConnected)return
   bossPose(foe,p)
  }
  foe.busy=hold
 }
 function performBoss(foe,k,run){
  const r=+foe.parentElement.dataset.story
  const melee=['claw','cleave','twin','sting'].includes(k)
  const charge=k==='inhale'||k==='brace'
  const floating=r===2||r>=4
  const poses=r===2&&k==='siphon'?[[0,2],[100,3],[330,4],[575,5],[740,6],[915,0]]:k==='twin'?[[0,2],[88,3],[242,4],[355,5],[405,3],[460,4],[560,5],[705,2],[785,0]]:
   melee?[[0,2],[78,3],[242,4],[385,5],[530,2],[685,0]]:
   k==='brace'?[[0,1],[105,2],[645,1],[775,0]]:
   k==='inhale'?[[0,2],[130,6],[605,1],[720,0]]:
   [[0,1],[65,6],[k==='shards'?215:190,7],[k==='siphon'?705:565,6],[k==='siphon'?885:745,0]]
  const move=(offset,x=0,y=0)=>({offset,transform:'translate('+x+'%,'+y+'%)'})
  const path=r===2&&k==='siphon'?[move(0),move(.21,4,-5),move(.50,-88),move(.62,-82),move(.88,-6,-6),move(1)]:k==='twin'?[move(0),move(.16,6),move(.40,-90,-3),move(.51,-64),move(.62,-90),move(.79,-67),move(1)]:
   melee?[move(0),move(.19,7,2),move(.36,-63,k==='cleave'?-17:-4),move(.46,-90),move(.59,-87),move(.82,-17,-3),move(1)]:
   charge?[move(0),move(.25,2,4),move(.82,2,3),move(1)]:
   [move(0),move(.21,3,floating?-10:-2),move(.34,-9,floating?-9:0),move(.73,-7,floating?-7:0),move(1)]
  const mantle=k==='oath3'&&foe.parentElement.querySelector('.inferno')
  if(mantle)run(mantle,path.map(({offset,transform})=>({offset,transform:'translateX(-50%) '+transform})),poses.at(-1)[0])
  run(foe,path,poses.at(-1)[0])
  return sequence(foe,poses)
 }
 async function motion(box,k,n,reaction='',enemy=false,critical=false,restored=0,mp=0,lethal=false,parts=[],tick=()=>{}){
  const arena=box.querySelector('.fightArena'),[hero,foe]=arena.querySelectorAll('img')
  const {actor,armor,type,weapon}=arena.dataset
  const reduced=arena.dataset.quick==='1'||!hero.animate||matchMedia('(prefers-reduced-motion: reduce)').matches
  const nodes=[],jobs=[],original=[hero.src,foe.src]
  const play=(node,frames,time,delay=0)=>jobs.push(node.animate(frames,{duration:time,delay,easing:'ease-in-out',fill:'none'}).finished)
  function layer(x,y,width,color,markup){
   const el=document.createElement('span')
   el.style.cssText='position:absolute;pointer-events:none;opacity:0;z-index:2;left:'+x+'%;top:'+y+'%;width:'+width+'%;aspect-ratio:1;color:'+color+';filter:drop-shadow(0 0 4px '+color+');translate:-50% -50%'
   el.innerHTML='<svg viewBox="0 0 100 100" width="100%" fill="currentColor">'+markup+'</svg>'
   arena.append(el);nodes.push(el);return el
  }
  const pose=(node,frames,time,delay=0)=>play(node,frames.map(transform=>({transform})),time,delay)
  let resetHero
  const change=(node,name,delay,duration)=>{
   const url=motionPath(actor,armor,type,name),index=+(node===foe)
   jobs.push((async()=>{await pause(delay);if(!box.isConnected)return
    node.src=url;node.classList.add('acting',name)
    if(node===hero)resetHero=fitHero(hero,actor,armor,name)
    if(lethal&&(node===foe||name==='hurt'))return
    await pause(duration);node.src=original[index];node.classList.remove('acting',name)
    if(node===hero){resetHero?.();resetHero=null}
   })())
  }
  const pop=(el,t,d=0)=>play(el,[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.12)',offset:.25},{opacity:1,transform:'scale(1)',offset:.7},{opacity:0,transform:'scale(1.28)'}],t,d)
  function number(x,text,color,delay){
   const el=document.createElement('strong')
   el.className='battleFloat';el.style.left=x+'%';el.style.color=color;el.textContent=text
   arena.append(el);nodes.push(el)
   if(reduced){el.style.opacity=1;jobs.push(pause(580));return}
   play(el,[{opacity:0,transform:'translate(-50%,35%) scale(.6)'},{opacity:1,transform:'translate(-50%,-10%) scale(1.2)',offset:.18},{opacity:1,transform:'translate(-50%,-35%)',offset:.8},{opacity:0,transform:'translate(-50%,-60%)'}],540,delay)
  }
  const shield=d=>{
   const node=layer(k==='oath0'?28:34,k==='oath0'?61:57,14,'#39e8ff','<path d="M50 4L88 18Q90 73 50 96Q10 73 12 18Z" fill="#149abb88" stroke="white" stroke-width="4"/><path d="M50 16L76 26Q78 62 50 83Z" fill="#dcffff"/><path d="M40 41L50 28L60 41L50 63Z" fill="#ffdb71"/>')
   if(tail>0||k==='oath3'||k==='flurry'){
    const duration=tail+490
    play(node,[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1)',offset:120/duration},
     {opacity:1,transform:'scale(1.08)',offset:(tail+245)/duration},{opacity:0,transform:'scale(1.25)'}],duration,d)
   }else pop(node,490+tail+(k==='oath1'?1100:k==='oath0'?280:0),d)
  }
  const magic=(k==="super"&&actor==="juliet")||k==='fire'||k==='storm'||k==='heal'
  const shot=!enemy&&actor==='juliet'&&weapon==='bow'&&(k==='attack'||k==='slash')
  const meteor=k==='oath3'?[...[1100,1380,1660].slice(0,Number(arena.dataset.gems??3)),2350]:null
  const contact=enemy?(meteor?.[0]??contactTime(k)):(shot||magic)?535:325
  const guard=reaction==='block'||reaction==='guard'
  const braced=!enemy&&reaction==='brace'
  const tint=braced||guard?'#9efaff':reaction==='miss'?'#fff':n>0?'#a1ffb1':critical?'#ffdc53':'#fff4dc'
  const mpAt=k==='oath4'?1950:k==='debt'?800:k==='release'?180:k==='penalty'?885:0
  const hpAt=k==='oath4'?2180:k==='breath'?910:k==='siphon'?800:400
  if(mp)number(18,(mp>0?'+':'')+mp+' MP',mp<0?'#f7a3ff':'#96ffff',mpAt)
  const gap=k==='shards'?110:170
  const when=(delay,fn)=>jobs.push((async()=>{if(!reduced)await pause(delay);fn()})())
  const impacts=parts.length?parts.map(v=>-v):[n||0]
  const impactAt=i=>meteor?.[i]??impactTimes[k]?.[i]??(contact+i*gap)
  const tail=(meteor?.at(-1)??impactAt(impacts.length-1))-contact
  if(restored)when(hpAt,()=>tick(1,restored))
  if(mp)when(mpAt,()=>tick(0,0,mp))
  if(restored)number(76,'+'+restored+' HP','#83ffc9',hpAt)
  impacts.forEach((amount,i)=>{
   const at=impactAt(i)
   when(at,()=>tick(k==='guard'||enemy||amount>0?0:1,k==='guard'?0:amount,k==='guard'?amount:0))
   if(amount||reaction){
    const text=[i?'':reactionText(reaction),critical&&!i?'✦':'',amount?(amount>0?'+':'')+amount+(k==='guard'?' MP':''):''].filter(Boolean).join(' ')
    number(enemy||amount>0? (impacts.length>1?22+i*10:32):impacts.length>1?62+i*10:69,text,tint,at)
   }
  })
  try{
   if(braced){
    const barrier=layer(66,56,16,'#57cdff','<path d="M50 4L91 18Q90 73 50 96Q10 73 9 18Z" fill="#143372bb" stroke="#ffdc85" stroke-width="4"/><path d="M50 12L83 23Q81 66 50 87Q19 66 17 23Z" fill="#55bbef55" stroke="#a3faff" stroke-width="2"/><path d="M50 21L65 49 50 75 35 49Z" fill="#fff6c7"/>')
    barrier.className='ironBarrier'
    if(arena.querySelector('.kingSeal'))barrier.hidden=true
    if(arena.dataset.story!=null)bossPose(foe,2)
    if(reduced)barrier.style.opacity=1
    else{
     const duration=contact+tail+430
     play(barrier,[{opacity:0,transform:'scale(.55)'},{opacity:1,offset:140/duration,transform:'scale(1)'},{opacity:1,offset:contact/duration,transform:'scale(1)'},{opacity:1,offset:(contact+78)/duration,transform:'scale(1.2)',filter:'brightness(2.6)'},{opacity:.94,offset:.84,transform:'scale(1)'},{opacity:0,transform:'scale(.8)'}],duration)
     pose(foe,['none','translateX(5%)','none'],300,contact)
     pop(layer(64,54,15,'#c4faff','<path d="M50 0L57 41 95 18 68 52 99 76 57 62 50 100 41 61 0 80 34 51 4 15 42 41Z" fill="white"/>'),265,contact-20)
    }
   }
   if(reduced){await Promise.allSettled(jobs);if(lethal&&!enemy&&!arena.dataset.story)await dissolve(arena,foe,true);return}
   if(enemy){
    if(roseSkills.includes(k)||k==='release'||k==='oath4')jobs.push(roseArts.perform(arena,k,reaction,royalPoses,text,mp,restored,parts))
    else if(crownSkills.includes(k)||k==='oath3'||k==='ash')jobs.push(kingArts.perform(arena,k,reaction,royalPoses,text,meteor))
    else jobs.push(animateFoe(box,k,n,reaction))
    if(reaction==='miss'){
     pose(hero,['none','translate(-34%,-12%) rotate(-14deg)','translate(-39%,-7%) rotate(-7deg)','none'],535,contact-185)
     for(let i=0;i<3;i++)pop(layer(26-i,45+i*12,13,'#b9ffff','<path d="M0 52L100 42 25 55Z"/>'),260,contact-95+i*35)
    }else if(guard){
     const hits=impacts.length
     change(hero,'guard',contact-200,540+tail+(k==='oath1'?820:0));shield(contact-(k==='oath1'?390:170))
     if(impacts.length>1||meteor){
      impacts.forEach((_,i)=>pose(hero,['none','translateX(-6%) rotate(-4deg)','none'],i+1<impacts.length?Math.min(225,impactAt(i+1)-impactAt(i)):225,impactAt(i)))
     }else{
      const recoil=['none']
      for(let i=0;i<hits;i++)recoil.push('translateX(-6%) rotate(-4deg)','none')
      pose(hero,recoil,hits===1?320:tail+gap,contact)
     }
    }else if(n<0){
     change(hero,'hurt',contact,460+tail)
     impacts.forEach((_,i)=>{
      const at=impactAt(i)
      if(critical)pop(layer(26,52,22,'#ff9140','<path d="M50 0L58 39 98 16 66 51 100 69 58 60 50 100 42 60 0 80 34 50 8 14 43 40Z"/>'),285,at)
      play(hero,[{filter:'brightness(2)'},{transform:critical?'translate(-29%,-15%) rotate(-18deg)':'translate(-16%,-6%) rotate(-9deg)',filter:'sepia(.6) saturate(3)'},{transform:'none'}],i===impacts.length-1?420:impactAt(i+1)-at,at)
     })
    }
   }else if(k==='guard'){
    change(hero,'guard',0,470);shield(0)
   }else if(magic){
    const c=k==='fire'?'#ff652b':k==='heal'?'#3affb2':'#bf7aff'
    change(hero,'cast',35,650)
    pose(hero,['none','translateY(-5%)','translateX(4%)','none'],760)
    const ring=layer(36,52,17,c,'<g stroke="white" stroke-width="1.8" fill="none"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="40"/><path d="M50 10L85 70H15Z M50 90L15 30H85Z"/></g><circle cx="50" cy="50" r="11" fill="white"/>')
    play(ring,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'rotate(120deg)'},{opacity:0,transform:'rotate(225deg) scale(1.1)'}],620)
    if(k==='super'){
     for(let i=0;i<impacts.length;i++)pop(layer(66+i*6,43+i*8,15,'#ffb1ea','<path d="M50 0L60 38 100 50 60 62 50 100 40 62 0 50 40 38Z" stroke="white" stroke-width="4"/>'),345,contact-100+i*gap)
    }else if(k==='fire'){
     const orb=layer(36,52,14,c,'<path d="M0 15Q28 39 63 29A25 25 0 1 1 51 75L10 64 42 58Z"/><circle cx="66" cy="51" r="19" fill="#ffdf66"/><circle cx="70" cy="52" r="13" fill="white"/>')
     play(orb,[{opacity:0,left:'36%'},{opacity:1,left:'42%',top:'42%'},{opacity:1,left:'69%',top:'56%'},{opacity:0,left:'75%'}],370,240)
    }else if(k==='storm'){
     for(let i=0;i<3;i++)pop(layer(68+7*i,43,23,c,'<path d="M55 0L24 53H47L32 100 76 42H55L68 0Z" stroke="white" stroke-width="3"/>'),295,355+i*95)
    }else pop(layer(25,50,13,c,'<path d="M40 10H60V40H90V60H60V90H40V60H10V40H40Z" stroke="white" stroke-width="3"/>'),480,210)
   }else if(shot&&n<0){
    jobs.push(heroArts.shoot(arena,hero,foe,contact))
    if(k==='slash')pop(layer(72,54,22,'#a2efff','<path d="M0 86Q55 60 96 4Q67 76 0 86" fill="white"/>'),315,contact-65)
   }else if(n<0){
    if(k==='super')pop(layer(60,55,35,'#6ddfff','<path d="M0 72L100 20 25 70Z" stroke="white" stroke-width="3"/>'),430,200)
    change(hero,'attack',130,390)
    pose(hero,['none','translateX(-7%)','translateX(91%)','translateX(82%)','none'],670)
    if(weapon==='spear'){
     const shaft=layer(48,53,39,'#ffc345','<path d="M2 48H74L88 42 100 50 88 58 74 52H2Z" stroke="#683415" stroke-width="1"/><path d="M74 50L88 43 99 50Z" fill="#fff9da"/><path d="M75 44L70 59 80 50Z" fill="#c23622"/>')
     play(shaft,[{opacity:0,left:'36%'},{opacity:1,left:'33%'},{opacity:1,left:'54%'},{opacity:0,left:'39%'}],490,90)
    }else if(!weapon){
     pop(layer(62,54,15,'#fff1c2','<circle cx="50" cy="50" r="39" fill="none" stroke="white" stroke-width="5"/><path d="M0 35L45 48 0 55Z"/>'),220,255)
    }else for(let i=0;i<(k==='slash'?2:1);i++)pop(layer(65,54,24,'#ffbf38','<path d="'+(i?'M6 6Q75 24 94 92Q83 19 6 6':'M5 96Q25 22 97 5Q39 36 5 96')+'" stroke="white" stroke-width="3"/>'),270,205+i*125)
   }else play(hero,[{filter:'none'},{filter:'brightness(1.65)'},{filter:'none'}],390)
   if(reaction==='absorb')jobs.push(roseArts.shatter(arena,contact))
   if(!enemy&&n<0&&!braced){
    if(arena.dataset.story!=null)jobs.push(sequence(foe,lethal&&arena.dataset.story==='2'?[[contact,7],[contact+260,8]]:lethal?[[contact,8]]:[[contact,arena.dataset.story==='2'?7:8],[contact+320,2],[contact+490,0]],lethal))
    else change(foe,'foe',contact,435)
    play(foe,[{filter:'brightness(2.8)'},{transform:'translate(19%,-14%) rotate(14deg)'},{transform:'translate(11%,2%) rotate(6deg)'},{transform:'translate(14%,-3%) rotate(8deg)'},{transform:'none'}],495,contact)
    pop(layer(69,57,14,'#ffb028','<path d="M0 20L39 40 45 0 59 39 100 22 69 55 99 91 55 68 29 100 35 63 0 66 25 50Z" stroke="white" stroke-width="3"/>'),235,contact-30)
   }
   await Promise.allSettled(jobs)
   if(lethal&&enemy){
    hero.src=motionPath(actor,armor,type,'hurt')
    resetHero??=fitHero(hero,actor,armor,'hurt')
    await hero.animate([{transform:'none'},{transform:'translateY(19%) rotate(-54deg)',filter:'brightness(.6)'}],390).finished.catch(()=>{})
   }else if(lethal&&arena.dataset.story!=null){
    await foe.animate([{opacity:1},{opacity:.9,transform:'translateY(6%)',filter:'brightness(1.6)'},{opacity:0,transform:'translateY(16%)'}],{duration:415,fill:'forwards'}).finished.catch(()=>{})
   }else if(lethal)await dissolve(arena,foe,false)
  }finally{
   resetHero?.()
   if(braced&&arena.dataset.story!=null&&!lethal)bossPose(foe,0)
   nodes.forEach(el=>el.remove())
  }
 }
 // The hero sheets include transparent headroom and foot padding. Boss frames are trimmed.
 function sizeBoss(arena,id,armor,pulse){
  const foe=arena.querySelector('img+img'),hero=arena.querySelector('img')
  function align(){
   if(!hero.clientWidth)return
   const unit=Math.min(hero.clientWidth/288,arena.clientHeight*(pulse?.74:.83)/276)
   const ref=heroHeight(id,armor)
   foe.style.setProperty('--body',ref*unit+'px')
   foe.style.marginBottom='calc(min(2.5cqh,18px) + '+(253-ref)*unit+'px)'
   arena.style.setProperty('--body',ref*unit+'px')
   arena.style.setProperty('--sole',(253-ref)*unit+'px')
  }
  align()
  if(typeof ResizeObserver==='function'){
   const observer=new ResizeObserver(align)
   observer.observe(arena)
   return ()=>observer.disconnect()
  }
 }
 function fireMantle(arena){
  // Layered tongues of flame rise at the cape, shoulders, gauntlets and feet.
  const flame='<path fill="#ff4200" d="M22 99Q-5 78 18 47Q17 66 34 63C22 37 69 27 49 0Q87 18 65 54Q86 48 89 30C79 51 121 80 73 99Z"/><path fill="#ffad13" d="M35 98C4 77 48 64 53 32Q69 51 53 71L79 57Q95 87 61 99Z"/><path fill="#fff9ae" d="M40 98Q29 86 55 67L54 84L68 73Q73 91 58 99Z"/>'
  const layer=document.createElement('span')
  layer.className='bossAura inferno'
  layer.setAttribute('aria-hidden','true')
  layer.innerHTML=[[3,91,27],[13,80,34],[18,58,19],[29,65,15],[64,48,29],[69,59,43],[78,74,38],[74,89,31],[57,96,23],[40,99,15],[22,98,21],[34,84,15],[53,72,16]].map(([x,y,h],i)=>
   '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="left:'+x+'%;bottom:'+(100-y)+'%;height:'+h+'%;width:'+h*.58+'%;animation-duration:'+(430+i%4*80)+'ms;animation-delay:-'+i*137+'ms">'+flame+'</svg>').join('')+
   Array.from({length:17},(_,i)=>'<i style="left:'+(10+i*37%80)+'%;bottom:'+i*17%60+'%;animation-delay:-'+i*267+'ms"></i>').join('')
  arena.append(layer)
 }
 async function shiftPrince(foe,toDragon){
  const arena=foe.parentElement
  const swap=()=>{
   foe.classList.toggle('ascended',toDragon)
   foe.src=toDragon?'field/motion/boss/awaken1.webp':bossPath(1,0)
   if(toDragon)arena.dataset.awake='1'
   else delete arena.dataset.awake
  }
  if(!foe.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){swap();return}
  const veil=document.createElement('span')
  veil.className='wyrmLight';veil.setAttribute('aria-hidden','true')
  arena.append(veil)
  for(let i=0;i<6;i++){
   const ring=document.createElement('i')
   veil.append(ring)
   ring.animate([{transform:'translateY(0) rotate(-18deg) scale(.35)',opacity:0},
    {opacity:1,offset:.28},{transform:'translateY(-250%) rotate(12deg) scale(1.18)',opacity:.95,offset:.65},
    {transform:'translateY(-410%) rotate(24deg) scale(.5)',opacity:0}],{duration:650,delay:i*48})
  }
  const white='brightness(0) invert(1) sepia(1) saturate(7) hue-rotate(155deg) drop-shadow(0 0 15px #008aff)'
  const light=veil.animate([{opacity:0,scale:'.3 1'},{opacity:1,scale:'1 1',offset:.42},{opacity:1,offset:.54},{opacity:0,scale:'1.3 1.1'}],950)
  try{
   await foe.animate([{filter:'drop-shadow(0 0 4px #338aff)'},{filter:white}],420).finished
   swap()
   await foe.animate([{filter:white},{filter:'drop-shadow(0 0 8px #3adfff)'},{filter:'drop-shadow(0 0 5px #428aff)'}],530).finished
  }finally{light.cancel();veil.remove()}
 }
 function breathe(arena,hero,foe,run,effects){
  // Pin the recoil pivot and the jet to the open jaw of awaken1.
  const h=Math.min(foe.clientHeight,foe.clientWidth*941/1672),w=h*1672/941
  const left=(foe.clientWidth-w)/2+w*.101,top=foe.clientHeight-h*.34
  const x=foe.offsetLeft+left,y=foe.offsetTop+top
  const dx=hero.offsetLeft+hero.clientWidth/2-x,dy=hero.offsetTop+hero.clientHeight*.55-y
  const pivot=left+'px '+top+'px'
  run(foe,[0,-6,2,-1,0].map(deg=>({transformOrigin:pivot,transform:'rotate('+deg+'deg)'})),900)
  const jet=document.createElement('span')
  jet.className='wyrmFire';jet.setAttribute('aria-hidden','true')
  jet.style.cssText='left:'+x+'px;top:'+y+'px;width:'+Math.hypot(dx,dy)+'px;height:'+h*.6+'px;rotate:'+Math.atan2(dy,dx)+'rad'
  jet.innerHTML='<svg viewBox="0 0 400 110" preserveAspectRatio="none"><path fill="#ff3900" d="M0 55 Q62 26 144 41L117 25Q175 40 242 29L218 13L356 21L321 4Q460 14 396 88L373 101L362 86Q301 109 256 91L278 81Q167 98 130 71L142 79Z"/><path fill="#ffae13" d="M0 55L95 44L88 50L230 34L217 47L346 24L328 38Q456 28 388 86L309 72L325 88L160 64L173 73Z"/><path fill="#fffddd" d="M0 55L207 49L187 57L380 41L357 53L401 66L273 59L289 69Z"/></svg>'
  arena.append(jet);effects.push(jet)
  run(jet,[{opacity:0,scale:'0 .15'},{opacity:1,scale:'1 1',offset:.44},{opacity:1,scale:'1 .75',offset:.79},{opacity:0,scale:'1 .03'}],630,228)
 }
 // A single scrolling turbulence field supplies the floor fire and all three eruptions.
 let noiseTile
 function fireNoise(){
  if(noiseTile)return noiseTile
  const tile=new Float32Array(256*256)
  let seed=147
  for(const step of [32,16,8,4,2]){
   const n=256/step
   const grid=Float32Array.from({length:n*n},()=>((seed=seed*16807%2147483647)/2147483647-.5)*Math.pow(step/32,.62))
   for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const col=x/step|0,row=y/step|0,next=(col+1)%n,r2=(row+1)%n
    let u=x%step/step,v=y%step/step
    u*=u*(3-2*u);v*=v*(3-2*v)
    tile[y*256+x]+=(grid[row*n+col]*(1-u)+grid[row*n+next]*u)*(1-v)+(grid[r2*n+col]*(1-u)+grid[r2*n+next]*u)*v
   }
  }
  return noiseTile=tile
 }
 function royalFire(arena,kind,guard=false){
  const bed=kind!=='pillars',still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const el=document.createElement('canvas')
  el.className='royalFire'+(bed?' groundFire':'')
  el.setAttribute('aria-hidden','true')
  arena.append(el)
  const W=el.width=bed?260:440,H=el.height=bed?84:280
  const ctx=el.getContext('2d'),noise=fireNoise()
  const sprite=document.createElement('canvas'),w=sprite.width=bed?190:92,h=sprite.height=bed?60:174
  const g=sprite.getContext('2d'),frame=g.createImageData(w,h),pix=frame.data
  const sample=(x,y)=>noise[((y&255)<<8)+(x&255)]
  function plume(x,y,width,height,t,lean,alpha){
   if(height<2||alpha<=0)return
   for(let j=0;j<h;j++){
    const rise=1-j/h,flow=j*(bed?1.12:.72)+t*.128
    const bend=sample(72,flow)*rise*.33
    for(let i=0;i<w;i++){
     const u=i/w*2-1,v=i*(bed?2.2:1.35)
     const z=rise-(bed?.14:.055)*u*u+.028*sample(v,18)
     const a=sample(v,flow),b=sample(v*1.8+48,flow*1.3)
     const edge=Math.abs(u+bend+z*.33*b)
     const heat=(bed?.81:1.12)-z*(bed?1.38:1.08)-Math.pow(edge,bed?5:1.72)*1.35+a*(.67+z*.5)+.26*b-(bed?.46*Math.max(0,1-2.7*Math.abs(u)):0)
     const k=(j*w+i)*4
     pix[k]=255;pix[k+1]=Math.max(0,heat*298+8);pix[k+2]=Math.max(0,(heat-.69)*443)
     pix[k+3]=Math.min(255,Math.max(0,(heat+.075)*690))*Math.min(1,(1-rise)*9,12*(1-Math.abs(u)),z*18)
    }
   }
   g.putImageData(frame,0,0)
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha
   ctx.transform(1,0,-lean,1,0,0)
   const aura=ctx.createRadialGradient(0,-height*.23,0,0,-height*.23,width*.58)
   aura.addColorStop(0,'#ffac24cc');aura.addColorStop(.48,'#ff470059');aura.addColorStop(1,'#ff3b0000')
   ctx.fillStyle=aura;ctx.globalAlpha=alpha*(bed?.38:1);ctx.fillRect(-width,-height,width*2,height+14);ctx.globalAlpha=alpha
   ctx.drawImage(sprite,-width/2,-height,width,height)
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=alpha*(bed?.19:.32)
   ctx.drawImage(sprite,-width*.55,-height*1.02,width*1.1,height*1.02)
   for(let m=0;m<(bed?24:40);m++){
    const p=(t*.00135+m*.618)%1
    const xx=(Math.sin(m*97)*(.23+p*.25)+.06*Math.sin(m+p*8))*width
    ctx.globalAlpha=alpha*(1-p*p);ctx.fillStyle=m%3?'#ff6d0d':'#fff3a8'
    ctx.fillRect(xx,-p*height*1.28,1.3+1.4*(m%2),bed?2:3+6*p)
   }
   ctx.restore()
  }
  const start=performance.now()
  let last=-100
  function draw(now){
   if(!el.isConnected)return
   const t=now-start
   if((!bed&&t>2700)||(kind==='rift'&&t>1260)){el.remove();return}
   if(!still)requestAnimationFrame(draw)
   if(t-last<31)return
   last=t;ctx.clearRect(0,0,W,H)
   if(bed){
    const a=kind==='rift'?Math.max(0,Math.min(1,(t-260)/255)):1
    if(!a)return
    ctx.save();ctx.translate(130,70);ctx.scale(1,.125)
    const glow=ctx.createRadialGradient(0,0,0,0,0,126)
    glow.addColorStop(0,'#ffbb37');glow.addColorStop(.56,'#ff5500c0');glow.addColorStop(1,'#b20b0000')
    ctx.globalAlpha=a;ctx.fillStyle=glow;ctx.fillRect(-130,-130,260,260);ctx.restore()
    plume(130,74,224,59*a,t,0,.89)
   }else{
    for(const [i,at] of impactTimes.oath0.entries()){
     const phase=(t-at+170)/705
     if(phase<=0||phase>=1)continue
     const height=242*Math.min(1,phase*4.3)*(1-.27*phase)
     for(const dir of guard?[-1,1]:[0]){
      const x=guard?W*(.48+dir*(.185+i*.013)):W*(.635-i*.154)
      plume(x,260,guard?102:155,height,t+i*687+dir*121,dir*.23,Math.min(1,(1-phase)*2.3))
     }
    }
   }
  }
  draw(start)
  return el
 }
 // Preload only the current royal's six drawings. Hold the original sprite
 // between turns, including the prince's two subsequent breath attacks.
 const royalFrames=new Map()
 function prepareRoyal(key){
  if(!royalFrames.has(key)){
   const frames=Array.from({length:key==='regalia'||key==='velvet'?9:6},(_,i)=>{
    const img=new Image()
    img.src='field/motion/boss/'+key+'-'+i+'.webp'
    return img
   })
   royalFrames.set(key,frames)
  }
  return Promise.allSettled(royalFrames.get(key).map(img=>img.decode()))
 }
 async function royalPoses(foe,key,poses,finish){
  const home=foe.src,start=performance.now(),frames=royalFrames.get(key),scale=foe.style.scale
  try{
   for(const [at,index] of poses){
    await pause(Math.max(0,start+at-performance.now()))
    if(!foe.isConnected)return
    if(frames?.[index].naturalWidth){
     // Allow for the headroom around the extended spear and the wing tips.
     if(key==='velvet')foe.style.scale=roseArts.scale(index)
     if(key==='regalia')foe.style.scale=kingArts.scale(index)
     if(key==='skywing')foe.style.scale='1.18'
     foe.src=frames[index].src
    }
   }
   await pause(Math.max(0,start+finish-performance.now()))
  }finally{foe.src=home;foe.style.scale=scale}
 }
 // Reuse the painted oasis surface. The moving shoreline and foam are drawn
 // in arena coordinates so they also line up on rotated phone screens.
 let waterArt
 function lakeWater(arena,level,surge=false){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  canvas.className='lakeWater';canvas.setAttribute('aria-hidden','true')
  canvas.width=960;canvas.height=320
  arena.append(canvas)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const art=waterArt??=[234,235].map(id=>{
   const img=new Image();img.src='field/r8/t'+id+'.webp?v=88';return img
  })
  const {sin,cos,exp,PI}=Math,start=performance.now()
  const ease=v=>.5-.5*cos(PI*Math.max(0,Math.min(1,v)))
  let last=-100
  function paint(now){
   if(!canvas.isConnected)return
   const ms=now-start
   if(!reduced&&(!surge||ms<3350))requestAnimationFrame(paint)
   if(now-last<(surge?25:48))return
   last=now
   c.clearRect(0,0,960,320)
   const t=now*.001,up=ease((ms-670)/1010),out=ease((ms-2220)/1000)
   const flood=surge?up-out:0
   if(surge&&flood<=0)return
   const base=320-(surge?342*flood:level*28+5)
   const front=1140-(ms-650)*1.23
   const lift=surge?sin(PI*flood):0
   const height=x=>base+(surge?12:3.8)*(sin(.016*x+2*t)+.54*sin(.032*x-3*t)+.26*cos(.085*x+t*4))-
    lift*78*exp(-((x-front)**2)/22400)
   c.save()
   c.beginPath();c.moveTo(0,325)
   for(let x=0;x<=960;x+=4)c.lineTo(x,height(x))
   c.lineTo(960,325);c.closePath();c.clip()
   const g=c.createLinearGradient(0,base-8,0,Math.max(base+80,320))
   g.addColorStop(0,'#abfffee0');g.addColorStop(.08,'#18bde977');g.addColorStop(.45,'#006db578');g.addColorStop(1,'#021b55b5')
   c.fillStyle=g;c.fillRect(0,0,960,320)
   if(art.every(im=>im.naturalWidth)){
    c.globalCompositeOperation='screen'
    for(let y=Math.max(0,Math.floor(base-110*lift-26));y<320;y+=4){
     const d=Math.max(0,y-base),dx=9*sin(y*.09+t*3)+5*sin(y*.19-t*2)
     const v=740-d*(surge?1.94:5)+24*sin(t*1.8+y*.043)
     c.globalAlpha=(surge?.36:.59)*Math.max(.2,1-d/400)
     for(let i=0;i<2;i++)c.drawImage(art[i],2,Math.max(4,v),1024,9,dx-20+i*500,y,501,4)
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over'
   }
   if(surge){
    for(let i=0;i<12;i++){
     const x=i*100+30*sin(t*2+i)
     const ray=c.createLinearGradient(0,base,0,base+280)
     ray.addColorStop(0,'#d6ffff40');ray.addColorStop(1,'#95eaff00')
     c.fillStyle=ray;c.beginPath();c.moveTo(x,base);c.lineTo(x+14+10*sin(t+i),base)
     c.lineTo(x-58,base+290);c.lineTo(x-130,base+290);c.fill()
    }
   }
   c.restore()
   c.lineCap='round'
   for(let j=0;j<3;j++){
    c.strokeStyle=['#1275b388','#82f6ffe8','#f4ffff'][j]
    c.lineWidth=[10,5,2][j]
    c.beginPath()
    for(let x=0;x<=960;x+=3)c.lineTo(x,height(x)+[4,1,0][j]+1.3*sin(x*.3+t*5))
    c.stroke()
   }
   for(let i=0;i<210;i++){
    const x=(i*73+14*sin(i+t)+960)%960,y=height(x)
    const phase=(i*.618+t*(.62+i%5*.13))%1
    const foam=sin(PI*phase)
    c.globalAlpha=foam*.85
    c.fillStyle='#efffff'
    c.beginPath()
    c.ellipse(x,y+3+sin(i*51+t*2)*5+phase*5,2+(i%6)*foam,.6+i%3*.52,0,0,7);c.fill()
    if(surge&&lift>.02){
     c.beginPath();c.arc(x-23*phase,y-foam*lift*(i%53),.6+i%3*.6,0,7);c.fill()
    }
   }
   c.globalAlpha=1
   for(let i=0;i<(surge?47:14);i++){
    const phase=(i*.381+t*(.22+.025*(i%6)))%1,x=(i*173)%960+6*sin(i+t*4)
    const y=327-phase*(327-height(x)),r=1+i%6
    c.strokeStyle='#b2f3ff99';c.lineWidth=.85;c.beginPath();c.arc(x,y,r,0,7);c.stroke()
    c.fillStyle='#fff9';c.beginPath();c.arc(x-r*.34,y-r*.42,r*.28,0,7);c.fill()
   }
  }
  paint(start)
  return canvas
 }
 async function animateFoe(box,k,n,reaction){
  const arena=box.querySelector('.fightArena'),[hero,foe]=arena.querySelectorAll('img')
  if(!foe.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const effects=[],jobs=[]
  // Keep authored contact offsets on the battle clock. Ease between keys.
  const run=(node,frames,duration,delay=0,easing='ease-in-out')=>jobs.push(node.animate(frames,{duration,delay,easing}).finished)
  const colors=['#ffd33c','#fa6630','#ff4316','#e23e64','#ffbc00','#49e7ff','#22d8fc','#a859ff']
  const color=colors[enemies.findIndex(e=>e.pattern.includes(k))]||['#ff7e32','#ffd057','#62e9ff','#ff5122','#ff4e99'][+k.slice(-1)]
  const shapes={
   seal:'<g stroke="currentColor" stroke-width="3" fill="none"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="39" stroke="white" stroke-dasharray="18 3 2 3"/><path d="M50 8L92 50 50 92 8 50Z M20 20H80V80H20Z"/></g>',
   blade:'<path d="M46 6H54V24H78L68 34H58V75L50 98 42 75V34H32L22 24H46Z" stroke="white" stroke-width="3"/><path d="M50 36L55 70 50 87Z" fill="white"/>',
   shield:'<path d="M50 3L86 19Q91 76 50 96Q9 76 14 19Z" stroke="#ffdf80" fill="#382048dc" stroke-width="4"/><path d="M50 14L63 54 50 83 37 54Z"/>',
   lotus:'<path d="M50 83Q13 82 3 44L30 54Q27 37 50 10Q73 37 70 54L97 44Q87 82 50 83Z" stroke="white" stroke-width="3"/><path fill="#fff6ae" d="M50 77Q28 59 50 30Q72 59 50 77"/>',
   petal:'<path d="M40 93Q-12 22 50 6Q99 26 40 93Z" stroke="white" stroke-width="4"/>',
   sun:'<path d="M50 0L60 28 85 14 72 39 100 50 72 61 85 86 60 72 50 100 40 72 15 86 28 61 0 50 28 39 15 14 40 28Z" stroke="#fffaab" stroke-width="2"/><circle cx="50" cy="50" r="21" fill="white"/>',
   surf:'<path d="M3 85Q29 67 32 44Q31 19 6 45Q24 1 53 24Q69 33 74 54L99 85Z" stroke="white" stroke-width="4"/><path d="M21 80Q54 58 47 33Q67 61 88 80Z" fill="#318aff"/>',
   fire:'<path d="M51 96Q2 91 24 37L34 50Q53 23 40 2Q73 17 70 52L83 37Q99 85 51 96Z" stroke="#ffdf4c" stroke-width="3"/><path d="M50 92Q26 79 55 43Q54 62 67 65Q72 87 50 92" fill="#fff8be"/>',
   ghost:'<path d="M52 94Q3 89 25 48Q53 25 46 2Q86 28 81 64Q79 88 52 94Z" stroke="white" stroke-width="3"/><path d="M31 55L49 65Q31 78 31 55M73 55L55 65Q73 78 73 55" fill="#233574"/>',
   bubble:'<circle cx="50" cy="50" r="44" fill-opacity=".55" stroke="white" stroke-width="4"/><ellipse cx="37" cy="28" rx="12" ry="7" fill="white"/>',

   arc:'<path d="M6 95 Q14 9 97 5 Q38 24 6 95" fill="white"/>',
   shard:'<path d="M50 1 76 37 50 98 24 37Z" stroke="white" stroke-width="4"/><path d="M50 4 48 79 31 38Z" fill="white"/>',
   drop:'<path d="M50 3Q-15 87 50 95Q115 87 50 3" stroke="white" stroke-width="4"/><ellipse cx="39" cy="62" rx="7" ry="13" fill="white"/>',
   ring:'<circle cx="50" cy="50" r="44" fill="none" stroke="white" stroke-width="5"/><circle cx="50" cy="50" r="37" fill="none" stroke="currentColor" stroke-width="5"/>',
   star:'<path d="M50 0 60 38 100 50 60 60 50 100 40 60 0 50 40 38Z" fill="white"/>',
   beam:'<path d="M0 50 96 29 100 50 96 71Z"/><path d="M0 50 100 44 100 56Z" fill="white"/>'
  }
  function effect(shape,size,frames,delay=0,duration=440,tint=color){
   const el=document.createElement('span')
   el.style.cssText='position:absolute;pointer-events:none;opacity:0;width:'+size+'%;aspect-ratio:1;color:'+tint+';filter:drop-shadow(0 0 3px '+tint+') drop-shadow(0 0 6px '+tint+')'
   el.innerHTML='<svg viewBox="0 0 100 100" fill="currentColor">'+shapes[shape]+'</svg>'
   arena.append(el);effects.push(el)
   run(el,frames.map(([x,y,s,r=0],i)=>({left:x+'%',top:y+'%',opacity:i===frames.length-1?0:1,transform:'translate(-50%,-50%) rotate('+r+'deg) scale('+s+')'})),duration,delay,['scales','anchor'].includes(k)?'linear':'ease-in-out')
  }
  const boss=arena.dataset?.story!=null
  const pose=(frames,time)=>{if(!boss)run(foe,frames.map(transform=>({transform})),time)}
  const slash=(r,d)=>effect('arc',17,[[25,52,.1,r],[25,52,1,r],[24,54,1.25,r]],d,270)
  const burst=(x,y,delay,count=9,shape='star')=>{
   for(let i=0;i<count;i++){
    const a=i*6.28/count,u=Math.cos(a)*13,v=Math.sin(a)*34
    effect(shape,4,[[x,y,.1],[x+u*.6,y+v*.6,1,i*40],[x+u,y+v,.1,i*70]],delay,350)
   }
  }
  if(arena.dataset.story==='2'&&['rain','locks','breath','mirror','depth','oath2'].includes(k)){
   const guard=reaction==='guard',ice='#91efff'
   const layer=(css,cls='')=>{
    const el=document.createElement('span')
    el.style.cssText='position:absolute;pointer-events:none;opacity:0;'+css
    el.className=cls
    arena.append(el);effects.push(el)
    return el
   }
   const keys=list=>jobs.push(sequence(foe,list))
   const rise=(count,delay,spread)=>{
    for(let i=0;i<count;i++){
     const x=spread?4+(i*29)%94:16+i*2
     effect('drop',2+i%3,[[x,100,.1],[x+1,77,1],[x-1,34,.68],[x,0,0]],delay+i*21,670,ice)
    }
   }
   if(k==='oath2'){
    keys([[0,2],[370,1],[860,6],[1540,4],[1715,5],[2130,2],[2460,1],[3020,0]])
    const line=layer('','artSpeech royalLine')
    line.textContent=text('내 이름은… 아직 거기 있나요?|Is my name… still there?|私の名前は…まだそこにありますか？')
    run(line,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.83},{opacity:0}],1180)
    effect('drop',3,[[71,43,.34],[70,36,.85],[70,7,0]],100,760,ice)
    const oldWater=arena.querySelector('.lakeWater')
    const tide=lakeWater(arena,0,true)
    effects.push(tide)
    if(guard){
     const mask='radial-gradient(circle at 25% 55%,transparent 0%,#0002 36%,black 43%)'
     const radius=arena.clientHeight*.42
     tide.style.maskImage=tide.style.webkitMaskImage=mask.replace('circle at','circle '+radius*2+'px at')
    }
    if(oldWater)run(oldWater,[{opacity:1},{opacity:0,offset:.36},{opacity:0}],3290)
    rise(26,730,true)
    if(!guard)run(hero,[{translate:'0 0'},{translate:'0 -17%',offset:.4},{translate:'0 -17%',offset:.75},{translate:'0 0'}],1640,900)
    const air=layer('left:25%;top:55%;height:83%;aspect-ratio:1;border:2px solid #d2ffff;border-radius:50%;box-shadow:inset 0 0 24px #a2ffff,0 0 16px #5afaff;background:radial-gradient(circle,transparent 55%,#61e3ff66)')
    run(air,[1.45,1.04,guard?1:.32,guard?1:.22,1.25].map((scale,i)=>({transform:'translate(-50%,-50%) scale('+scale+')',opacity:i===0||i===4?0:1})),1420,1020)
    burst(25,52,1720,12,'drop')
    // Hold until the last wave has drained.
    jobs.push(pause(3250))
   }else if(k==='rain'){
    keys([[0,6],[310,1],[455,5],[822,0]])
    rise(11,195,false)
   }else if(k==='locks'){
    keys([[0,3],[275,4],[500,5],[890,0]])
    for(let i=0;i<6;i++){
     const lock=layer('left:18%;bottom:'+(6+i*2)+'%;width:55%;height:15%;border-bottom:4px solid #151129;border-radius:55%;filter:drop-shadow(0 1px 1px #91cdff);transform-origin:right')
     run(lock,[{opacity:0,transform:'scaleX(.1)'},{opacity:1,transform:'scaleX(1)'},{opacity:1,transform:'rotate('+i+'deg)'},{opacity:0}],790,i*23)
    }
   }else if(k==='breath'){
    keys([[0,3],[235,4],[505,5],[825,2],[1090,0]])
    run(foe,[{transform:'none'},{transform:'translateX(-90%)',offset:.34},{transform:'translateX(-90%)',offset:.48},{transform:'none'}],950)
    if(!guard&&n<0)effect('bubble',9,[[26,49,.3],[48,30,1],[72,47,.15]],470,510,'#efffff')
   }else if(k==='mirror'){
    keys([[0,2],[310,1],[840,0]])
    run(foe,[{opacity:1},{opacity:.1},{opacity:1}],880)
    for(const side of [-1,1]){
     const copy=layer('left:75%;bottom:3%;width:31%;height:70%;background:url('+bossPath(2,1)+') center bottom/contain no-repeat;filter:drop-shadow(0 0 8px cyan);transform-origin:bottom')
     run(copy,[{opacity:0,transform:'translateX(-50%) scaleY(.05)'},{opacity:.88,transform:'translateX('+(-50+side*33)+'%)'},{opacity:0,transform:'translateX(-50%)'}],860)
    }
   }else burst(25,64,300,8,'bubble')
   await Promise.allSettled(jobs)
   effects.forEach(el=>el.remove())
   return
  }
  const royal=royalSkills.some(list=>list.includes(k))||['embers','riposte','oath0','oath1'].includes(k)
  if(royal){
   const red='#ff6819',blue='#36ccff',gold='#ffce4f',guard=reaction==='guard'
   const track=(frames,time)=>run(foe,frames.map(([offset,x,y,r=0])=>({offset,easing:'ease-in-out',transform:'translate('+x+'%,'+y+'%) rotate('+r+'deg)'})),time,0,'linear')
   const keys=poses=>jobs.push(sequence(foe,poses))
   const add=(name,html='')=>{
    const el=document.createElement('span')
    el.className=name;el.innerHTML=html;arena.append(el);effects.push(el);return el
   }
   if(k==='oath0'||k==='oath1'){
    const sun=k==='oath0',duration=sun?2700:3020
    const line=add('artSpeech royalLine',text(sun?'태양 아래, 숨을 곳은 없어요.|Nowhere to hide under the sun.|太陽の下、逃げ場はありません。':'내가 곧, 이 하늘이다.|I am the sky itself.|我こそが、この空だ。'))
    run(line,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}],990)
    const sky=add('royalSky '+(sun?'sunset':'azure'))
    run(sky,[{opacity:0},{opacity:1,offset:.27},{opacity:.65,offset:.78},{opacity:0}],duration)
    if(sun){
     const [land,lift,cast]=impactTimes.oath0
     jobs.push(royalPoses(foe,'skywing',[
      [90,0],[350,1],[615,2],[855,3],[land,4],[lift-40,5],
      [1720,2],[cast,5],[2300,1]
     ],2540))
     track([[0,0,0],[.10,2,0],[.15,1,-4],[.25,-8,-23],[.31,-12,-25],
      [.36,-24,-19],[land/duration,-38,0],[.48,-38,0],[lift/duration,-33,-5],
      [.65,-31,-13],[cast/duration,-30,-2],[.81,-27,-3],[.89,-11,-11],[.96,0,0],[1,0,0]],duration)
     for(const [i,at] of impactTimes.oath0.entries()){
      const x=i===0?49:57
      for(let j=0;j<8;j++){
       const offset=j-3.5
       effect('star',2.3,[[x,86,.25],[x+offset*2,73-j%3*6,.95],[x+offset*4,58-j%3*11,0]],at+j*9,350,gold)
      }
     }
     effects.push(royalFire(arena,'pillars',guard))
    }else{
     jobs.push(royalPoses(foe,'wyrm',[[100,0],[430,1],[705,2],[1050,3],[1480,4],[1850,5],[2370,2],[2700,0]],2940))
     track([[0,0,0],[.12,3,0],[.18,4,-3],[.31,6,-28],[.35,6,-30],[.43,-33,-19],[.49,-70,0],[.54,-69,1],[.63,-62,0],[.75,-58,0],[.82,-47,-21],[.9,-6,0],[1,0,0]],duration)
     for(let i=0;i<8;i++)effect('shard',4,[[76-i,18,.1,45],[58-i*2,42,1,45],[38-i,84,.2,45]],1000+i*26,445,blue)
     burst(27,83,1480,16,'shard')
     const wave=add('royalWave')
     run(wave,[{opacity:0,transform:'scale(.1)'},{opacity:1,transform:'scale(.52)',offset:.32},{opacity:1,transform:'translateY('+(guard?'-230%':'0')+') scale(1.1)',offset:.68},{opacity:0,transform:'translateY('+(guard?'-320%':'0')+') scale(1.6)'}],740,1770)
     if(!guard)burst(25,59,2270,12)
    }
   }else if(k==='scales'){
    keys([[0,1],[160,6],[315,7],[825,0]])
    effect('arc',17,[[74,54,.3,0],[71,45,1,160],[68,44,.3,340]],0,350,gold)
    for(let i=0;i<2;i++)effect('shard',8,[[71,54,.4],[52,18+i*20,1,-52],[25,58,.84,-64],[21,67,.1,-74]],187+i*170,480,gold)
   }else if(k==='rift'){
    keys([[0,2],[245,5],[625,0]])
    track([[0,0,0],[.27,4,-8],[.45,-4,2],[1,0,0]],700)
    effects.push(royalFire(arena,'rift'))
   }else if(k==='molt'){
    keys([[0,2],[280,6],[540,1],[815,0]])
    for(let i=0;i<7;i++)effect('shard',4,[[26,38,.1],[42,18+i*8,.85,90],[73,51,.4,180]],i*42,500,gold)
    effect('ring',22,[[75,53,1.2],[75,53,.75],[75,53,.08]],330,460,gold)
   }else if(k==='glide'){
    keys([[0,2],[150,3],[400,4],[620,5],[890,0]])
    track([[0,0,0],[.34,-17,-36,18],[.56,-93,0,-8],[.74,-85,0],[1,0,0]],900)
    for(const side of [-1,1])effect('arc',15,[[26,85,.3],[26+side*11,74,1,80*side],[26+side*18,80,.1,120*side]],486,390,gold)
   }else if(k==='orbit'){
    keys([[0,9],[150,10],[680,9],[840,0]])
    for(let i=0;i<3;i++)effect('arc',19,[[74,57,.65,i*120],[74,57,1,180+i*120],[74,57,1,360+i*120]],0,820,blue)
   }else if(k==='anchor'){
    const retreat=arena.dataset.range==='near'
    if(retreat)track([[0,0,0],[.18,6,-10],[.35,12,0],[1,12,0]],790)
    keys([[0,1],[160,6],[420,7],[790,0]])
    effect('blade',20,[[retreat?79:74,53,.6,160],[56,3,1,100],[25,73,1,0],[25,73,.98]],0,760,blue)
    effect('ring',17,[[25,78,.3],[25,78,1],[25,78,.85]],420,440,blue)
   }else if(k==='embers'){
    burst(25,82,120,8,'star')
   }else{
    const thrust=k==='pierce',push=k==='shove'
    keys([[0,2],[95,3],[thrust?335:215,4],[thrust?535:420,5],[790,0]])
    track([[0,0,0],[.2,6,-4],[thrust?.58:.4,thrust?-102:-89,0],[.68,-78,0],[1,push&&!guard?12:0,0]],800)
    if(thrust)effect('beam',61,[[49,58,.04],[49,58,.86],[49,58,1.15],[48,58,.1]],260,405,blue)
    else effect('arc',18,[[33,58,.1,5],[27,54,1,push?95:-125],[23,51,.2,push?155:-240]],170,348,push?gold:blue)
    burst(27,58,thrust?465:320,7)
   }
   await Promise.allSettled(jobs)
   effects.forEach(el=>el.remove())
   return
  }
  if(k==='wyrm')breathe(arena,hero,foe,run,effects)
  else if(boss&&foe.classList?.contains('ascended'))run(foe,[{transform:'none'},{transform:'translate(7%,-9%)'},{transform:'translate(-36%,-2%) scale(1.12)'},{transform:'none'}],880)
  else if(boss)jobs.push(performBoss(foe,k,run))
  const hit=contactTime(k)
  if(k==='wyrm'){burst(25,55,hit,13,'fire')}else if(['bounce','dash','twin','claw','cut','cleave','dive','pinch','sting'].includes(k)){
   const arc=['bounce','dive','cleave'].includes(k)
   const tilt={dash:-12,twin:-18,claw:-22,cut:-15,cleave:-35,dive:-32,pinch:8,sting:-28}[k]||0
   pose(['none',k==='bounce'?'scale(1.3,.65)':'translateX(8%) rotate(9deg)',
    'translate(-49%,'+(arc?-50:-5)+'%) rotate('+tilt+'deg)',
    'translateX(-92%) rotate('+tilt+'deg)','translateX(-22%)','none'],600)
   if(k==='bounce')effect('ring',14,[[26,71,.1],[26,71,1],[26,71,1.7]],300)
   else if(k==='sting')effect('shard',23,[[57,31,.2,-100],[29,53,1,-100],[29,53,0,-100]],125,370)
   else if(k==='dive')effect('beam',38,[[52,26,0,-24],[42,40,1,-24],[40,40,0,-24]],120)
   else{
    slash(k==='cleave'?-35:5,260)
    if(k==='twin'||k==='pinch')slash(k==='pinch'?180:90,430)
   }
  }else{
   pose(['none','translateY(-7%) scale(.94)','translateY(-12%) scale(1.09)','none'],700)
   const tint={splash:'#ffb31b',ember:'#ff492a',cinder:'#ff6611',brand:'#e84cff',wave:'#34dfff',wisp:'#4feeef',siphon:'#ff3273',bloom:'#ff89ba',shards:'#ba55ff'}[k]||color
   const fx=(shape,w,frames,d=0,t=450)=>effect(shape,w,frames,d,t,tint)
   const seal=(x,y,s,d=0)=>fx('seal',s,[[x,y,.1,0],[x,y,1,60],[x,y,.95,125],[x,y,1.18,190]],d,565)
   const bolt=(shape,w,mid,d=0,r=0)=>fx(shape,w,[[68,52,.24,r],[49,mid,1,r],[25,55,.95,r],[22,57,.05,r]],d,525)
   if(moves[k][1]==='m')seal(65,53,15)
   if(k.startsWith('oath')){
    const i=+k.slice(-1)
    if(i===3||i===4){
     const line=document.createElement('span')
     line.className='artSpeech royalLine'
     line.textContent=text(i===3?'그날 밤을… 다시 태워라.|Set that night ablaze again.|あの夜を…再び焼き尽くせ。':'눈을 감아 봐. 정말 네가 그리운 사람이 보일 테니.|Close your eyes. See the one you miss.|目を閉じて。会いたい人が見えるわ。')
     arena.append(line);effects.push(line)
     run(line,[{opacity:0},{opacity:1,offset:.09},{opacity:1,offset:.84},{opacity:0}],i===3?1300:1600)
    }
    for(let j=0;j<(reaction==='guard'&&i===1?1:profiles[i].length);j++){
     const at=hit+j*170
     fx(['fire','ring','bubble','fire','star'][i],22,[[68,46,.35],[42,17,.8],[24,54,1],[24,54,1.45]],at-300,440)
     burst(25,55,at,9)
    }
   }else if(k==='brace'||k==='inhale'||k==='bloom'){
    if(k==='brace')fx('shield',22,[[67,54,.1],[67,54,1],[67,54,1],[67,54,1.2]],0,780)
    if(k==='bloom')fx('lotus',22,[[75,76,.1],[75,68,.9],[75,59,1],[75,51,1.25]],0,780)
    for(let i=0;i<10;i++){
     const a=i*.628,x=75+14*Math.cos(a),y=56+30*Math.sin(a)
     fx(k==='bloom'?'petal':'star',5,k==='inhale'?[[x,y,.2],[x,y,1],[68,50,0]]:[[x,88,0],[x,60,1],[x,20,0]],i*22,485)
    }
   }else if(k==='ray'){
    fx('beam',54,[[48,54,0],[48,54,1],[48,54,1],[48,54,0]],205,515)
   }else if(k==='flare'){
    fx('sun',22,[[26,26,.1],[26,32,.76,55],[26,50,1.2,112],[26,59,1.6,160]],65,710)
    burst(26,50,450,16)
   }else if(k==='shards'){
    for(let i=0;i<3;i++)fx('shard',11,[[39+i*5,-10,.2,34],[30+i*5,30,1,34],[18+i*7,77,.8,34]],155+i*110,440)
   }else if(k==='siphon'){
    seal(25,56,17,115)
    if(n<0){
     for(let i=0;i<7;i++)fx('star',6,[[25,55,.3],[49,28+i*7,1],[75,55,.1]],395+i*31,440)
     burst(75,55,810,6)
    }
   }else if(k==='wave'){
    for(let i=0;i<3;i++)fx('surf',25,[[67,80,.2],[48,66,.9],[26,62,1],[16,83,.5]],155+i*75,610)
   }else if(k==='flame'){
    for(let i=0;i<6;i++)fx('fire',19,[[68,48,.3,-90],[49,47+i*2,.8,-90],[26,46+i*5,1.22,-90],[17,58,.6,-90]],145+i*43,510)
   }else if(k==='brand'){
    seal(25,56,21,115)
    fx('blade',21,[[26,0,.1],[26,10,.9],[26,58,1.25],[26,67,1]],200,490)
    burst(26,67,520,8)
   }else if(k==='splash'){
    for(let i=0;i<6;i++)bolt('drop',7,12+i*7,115+i*32,-54)
    fx('ring',15,[[25,73,.1],[25,73,.85],[25,73,1.3]],480,360)
   }else if(k==='bubble'){
    for(let i=0;i<6;i++)bolt('bubble',5+i%3*2,20+i*10,100+i*43)
   }else if(k==='wisp'){
    bolt('ghost',16,35,170,-38)
   }else if(k==='ember'){
    for(let i=0;i<3;i++)bolt('fire',11,22+24*i,130+70*i,-32)
   }else if(k==='cinder'){
    bolt('fire',18,36,150,-68)
    burst(26,54,490,8)
   }
  }
  if(n<0&&!['guard','block'].includes(reaction))burst(25,55,hit,6)
  await Promise.allSettled(jobs)
  effects.forEach(el=>el.remove())
 }
 const words={
 ko:'황금 슬라임|사막여우|크리스|줄리엣|턴|선공|민첩성|공격|방어|도주|물리 공격|마법 공격|치유의 빛|화염구|섬광 일격|원한의 폭풍|치명타|도주 실패|도주 성공|승리|패배 · 마을에서 회복|계속 탐험|마을로|다시 시도|MP 회복 · 피해 감소',
 en:'Golden Slime|Desert Fox|Chris|Juliet|Turn|First|AGI|Attack|Guard|Flee|Strike|Magic|Healing Light|Fireball|Flash Strike|Storm of Grudges|Critical|Escape failed|Escaped|Victory|Defeat · Rest in town|Continue|Village|Retry|Recover MP · Reduce damage',
 ja:'黄金スライム|砂漠のキツネ|クリス|ジュリエット|ターン|先攻|敏捷性|攻撃|防御|逃げる|物理攻撃|魔法攻撃|癒やしの光|火球|閃光の一撃|怨念の嵐|会心|逃走失敗|逃走成功|勝利|敗北・村で回復|探索を続ける|村へ|再試行|MP回復・ダメージ軽減'
 }
 // Shared with the comparison viewer. Battle location stays fixed across reloads.
 function arenaPath(zone,night){
  const art=[1,1,2,5,6,7,0,4,3,5,2,2,0,0][zone]??0
  return 'field/arena/'+art+'-'+(night?'night':'day')+'.webp'
 }
 function gauge(value){
  const ready=value===100
  return '<span class="passionGauge '+(ready?'lit':value>=75?'almost':'')+'"><svg width="13" height="16" viewBox="0 0 16 20" aria-hidden="true"><path d="M6 0Q15 6 11 11L15 7Q19 20 8 20Q-3 19 2 8L5 12Q8 8 6 0" fill="#ff8d35"/><path d="M8 10Q15 18 8 19Q2 19 8 10" fill="#fffca2"/></svg>'+text('열정|Passion|情熱')+'<em style="--charge:'+value+'%"></em>'+value+(ready?' '+text('준비 완료|Ready|発動可能'):'')+'</span>'
 }
 function mountPassion(box,arena,b,id,a){
  box.classList.add('hasPulse')
  const p=b.pulse,cards=box.querySelectorAll('.fightTop div')
  cards[0].insertAdjacentHTML('beforeend',gauge(p.hero))
  if(b.story!=null)cards[1].insertAdjacentHTML('beforeend',gauge(p.foe))
  if(p.hero===100){
   arena.dataset.lit=id
   if(id==='juliet')arena.insertAdjacentHTML('beforeend','<span class="heroAura" aria-hidden="true">✦　✧　✦</span>')
  }
  if(p.weak)cards[1].querySelector('small').insertAdjacentHTML('beforeend',' · '+text('위력|Power|威力')+' −25%')
  if(awakened(b)||dragonForm(b)){
   const i=Math.min(4,b.story),foe=arena.querySelector('img+img')
   arena.dataset.awake=i
   if(i===3)fireMantle(arena)
   else if(i===1&&awakened(b)){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)box.turnReady.push(prepareRoyal('wyrm'))
    const img=new Image()
    img.src='field/motion/boss/awaken1.webp'
    const actions=box.querySelector('.fightActions')
    actions.inert=true
    box.turnReady.push(img.decode().catch(()=>{}).then(()=>shiftPrince(foe,true)).finally(()=>{actions.inert=false}))
   }else if(i<2){
    if(i===0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)box.turnReady.push(prepareRoyal('skywing'))
    foe.classList.add('ascended')
    foe.src='field/motion/boss/awaken'+i+'.webp'
    box.turnReady.push(foe.decode().catch(()=>{}))
   }else if(i===2){
    arena.insertAdjacentHTML('beforeend','<span class="bossAura lakeMemory" aria-hidden="true"></span>')
   }else{
    roseArts.ready(arena,foe)
   }
  }
 }
 function bindArt(btn,id,a){
  btn.className='superButton'
  const label=text('초필살기|Super Move|超必殺技')+' ✦ '+artName(id)
  const amount=superPower(id,a,false)
  const desc=text('기본|Base|基本')+' −'+amount+' HP · '+text(id==='chris'?'다음 턴 위력 −25%|Enemy power −25% next turn|次のターン敵威力−25%':'3연타 · 피해의 25% 회복|3 hits · Heal 25%, max 20|3連撃・25%回復、上限20')
  btn.textContent=label;btn.title=desc
  let held=false,timer
  btn.onpointerdown=ev=>{
   if(!ev.isPrimary)return
   held=false;btn.setPointerCapture(ev.pointerId)
   timer=setTimeout(()=>{held=true;btn.textContent=desc},420)
  }
  btn.oncontextmenu=e=>e.preventDefault()
  btn.onpointerup=btn.onpointercancel=ev=>{
   clearTimeout(timer);btn.textContent=label
   if(document.elementFromPoint(ev.clientX,ev.clientY)!==btn)held=true
  }
  btn.addEventListener('click',ev=>{if(held&&ev.detail){ev.stopImmediatePropagation();held=false}},true)
 }
 // Navigating a command list never calls play or mutates the battle state.
 function battleCommands(actions,arena,commands,s){
  const attack=commands.get('attack'),guard=commands.get('guard'),escape=commands.get('escape')
  if(escape){
   escape.className='battleExit'
   arena.append(escape)
  }
  const main=[attack,guard]
  const physical=s.learned.filter(k=>journey.skills[k].kind==='physical')
  const spells=s.learned.filter(k=>journey.skills[k].kind!=='physical')
  const back=document.createElement('button')
  back.className='cmdBack'
  back.textContent='‹ '+text('뒤로|Back|戻る')
  function root(focus){
   actions.classList.remove('subCommands')
   actions.replaceChildren(...main)
   focus?.focus({preventScroll:true})
  }
  function group(name,icon,keys,empty){
   const entry=document.createElement('button')
   entry.innerHTML='<img alt="" src="field/gear/'+icon+'.webp">'+text(name)
   entry.dataset.menu=icon
   const list=keys.map(k=>commands.get(k)).filter(Boolean)
   if(!list.length){
    const message=document.createElement('span')
    message.className='emptyCommands';message.textContent=text(empty)
    list.push(message)
   }
   entry.onclick=()=>{
    actions.classList.add('subCommands')
    actions.replaceChildren(back,...list)
    back.onclick=()=>root(entry)
    back.focus({preventScroll:true})
   }
   main.push(entry)
   return entry
  }
  const special=group('필살기|Skills|必殺技','slash',['super',...physical],'배운 필살기가 없어요|No skills learned|習得した必殺技はありません')
  if(commands.has('super')){
   special.classList.add('charged')
   special.title=commands.get('super').textContent
   special.setAttribute('aria-label',special.textContent+' · '+special.title)
  }
  group('마법|Magic|魔法','fire',spells,'배운 마법이 없어요|No spells learned|習得した魔法はありません')
  group('아이템|Items|アイテム','potion',['potion','elixir'],'사용할 아이템이 없어요|No items available|使えるアイテムはありません')
  actions.onkeydown=e=>{
   if(e.key==='Escape'&&actions.contains(back)&&!actions.inert){e.preventDefault();e.stopPropagation();back.click()}
  }
  actions.classList.add('commandMenu')
  root()
 }
 async function open(host,id,done,zone,chosen,isNight=()=>desertClock.dark(desertClock.real()),preview=false,storage=localStorage){
  const w=words[document.documentElement.lang].split('|'),hero=w[id==='chris'?2:3]
  const label={super:artName(id),starlight:text('별빛 회복|Starlight Heal|星の癒し'),attack:w[7],guard:w[8],escape:w[9],physical:w[10],magic:w[11],heal:w[12],fire:w[13],slash:w[14],storm:w[15],failed:w[17],escaped:w[18],potion:adventureGear.itemName('potion'),elixir:adventureGear.itemName('elixir')}
  const box=document.createElement('div')
  box.className='duel';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true')
  const others=[...host.children].filter(n=>!n.inert)
  others.forEach(n=>n.inert=true);host.append(box)
  let pending=false,ended=false,resync=false
  let zoneAtStart=zone,clock,applied,loading
  function updateArt(){
   const path=arenaPath(zoneAtStart,isNight())
   if(path===applied||path===loading)return
   const img=new Image()
   loading=path
   img.onload=()=>{
    if(ended||loading!==path)return
    loading=null
    if(path!==arenaPath(zoneAtStart,isNight()))return
    box.style.setProperty('--art','url("'+new URL(path,document.baseURI).href+'")')
    applied=path
    box.classList.add('artReady')
   }
   img.onerror=()=>{if(loading===path)loading=null}
   img.src=path
  }
  let idle,heroIdle,stopSizing
  function close(dead){
   stopSizing?.();stopSizing=null;idle?.stop();heroIdle?.stop()
   clearInterval(clock)
   ended=true;window.removeEventListener('storage',refresh)
   box.remove();others.forEach(n=>n.inert=false);done(dead)
  }
  function render(s,b=s.duel,end='',events=[]){
   stopSizing?.();stopSizing=null;idle?.stop();heroIdle?.stop();idle=null;heroIdle=null
   if(b.story!=null&&end){close(false);return}
   zoneAtStart=b.zone??zone
   updateArt()
   const a=journey.stats(id,preview?{getItem:()=>null}:storage,Date.now(),s),e=b.story==null?enemies[b.type]:desertStory.enemy(b.story),enemy=e.name[lang()]
   if(b.pulse)e.hp=b.pulse.max
   if(b.story===3&&b.pulse)e.agility+=2*(3-gems(b))
   if(b.story===2&&b.lake?.bound===b.round)a.agility=Math.max(0,a.agility-6)
   const first=initiative(a,e)?hero:enemy
   const bar=(n,max)=>'<i><b style="width:'+100*n/max+'%"></b></i>'
   const card=(name,agi,hp,max,mp)=>'<div>'+name+' <small>'+w[6]+' '+agi+'</small><br><span>HP '+hp+'/'+max+(mp||'')+'</span>'+bar(hp,max)+'</div>'
   // Only populate the cast label once the move starts, including in replays.
   const intent=end?'':'<span class="foePlan"></span>'
   const logs=timeline(events).map(([who,k,n,crit,heal,reaction])=>(who?enemy:hero)+' · '+(who?description(k,b.story):label[k])+(reaction==='brace'?' · '+braceLabel():reaction==='block'||reaction==='miss'?' · '+reactionText(reaction):'')+(crit?' ✦ '+w[16]:'')+(n==null||!n&&(who||k==='guard')?'':' '+(n>=0?'+':'')+n+(k==='guard'?' MP':' HP'))+(heal?'　+'+heal+' HP':'')).join('<br>')
   box.innerHTML='<section class="'+(end?'result':'playing')+'"><div class="fightTop">'+card(hero,a.agility,end==='lose'?0:s.hp,s.max,'　MP '+s.mp+'/'+s.maxMp)+'<strong>'+w[4]+' '+b.round+'<br>'+w[5]+' · '+first+'</strong>'+card(enemy,e.agility,b.hp,e.hp)+'</div>'+
    '<div class="fightArena"><img alt="" src="'+adventureGear.path(id,s.armor,'right1')+'">'+(end==='win'?'<span aria-hidden="true" style="width:39%"></span>':'<img alt="" src="'+(b.story==null?'desert/'+e.image+'.webp':bossPath(b.story,0))+'" >')+intent+'</div>'+
    '<div class="fightLog" aria-live="polite">'+(logs||hero+'　✦　'+enemy)+'</div><div class="fightActions"></div></section>'
   const arena=box.querySelector('.fightArena')
   if(b.story!=null){
    arena.dataset.story=b.story
    const sprite=arena.querySelector('img+img')
    sprite.dataset.pose=0
    sprite.alt=enemy
    if(b.story===3){
     arena.dataset.gems=gems(b)
     kingArts.mount(arena,b,text)
    }
    if(!awakened(b)&&!dragonForm(b))idle=idleTrack(sprite)
   }
   if(end==='lose'){
    const down=arena.querySelector('img')
    down.src=motionPath(id,s.armor,b.type,'hurt')
    down.style.cssText='transform:translateY(19%) rotate(-54deg);filter:brightness(.6);animation:none'
    fitHero(down,id,s.armor,'hurt',false)
   }
   Object.assign(arena.dataset,{actor:id,armor:s.armor,type:b.type,weapon:s.weapon||''})
   if(box.preloadKey!==[id,s.armor,b.type].join('/')){
    box.preloadKey=[id,s.armor,b.type].join('/')
    box.prepared=['attack','cast','guard','hurt','foe'].map(p=>{
    const img=new Image();img.src=motionPath(id,s.armor,b.type,p);return img.decode().catch(()=>{})
    })
   }
   if(id==='juliet'&&s.weapon==='bow'){
    const sheet=heroArts.preload(id,s.armor)
    box.bowReady=Promise.race([sheet.decode().catch(()=>{}),pause(1800)])
   }
   if(!end&&(!preview||b.story!=null))heroIdle=heroTrack(arena.querySelector('img'),id,s.armor)
   box.turnReady=[...box.prepared,box.bowReady,heroIdle?.ready,b.story==null?null:prepareBoss(b.story)]
   if(b.story>=4){
    roseArts.mount(arena,b,text)
    box.turnReady.push(prepareRoyal('velvet'))
   }
   if(b.story===3)box.turnReady.push(prepareRoyal('regalia'))
   const actions=box.querySelector('.fightActions')
   if(b.pulse&&!end){
    mountPassion(box,arena,b,id,a)
    royalStatus(arena,b)
    if(b.story===2){
     const level=b.lake?.level||0
     if(level)lakeWater(arena,level)
     const status=document.createElement('span')
     status.className='royalStatus'
     status.textContent=text('수위|Water|水位')+' '+level+'/3'+(b.lake?.bound===b.round?text(' · 속박 −6| · Bound −6| · 束縛 −6'):'')
     arena.append(status)
    }
    if(b.pulse.hero>=50&&typeof heroArts!=='undefined'){
     const asset=heroArts.preload(id,s.armor)
     if(b.pulse.hero===100)box.turnReady.push(Promise.race([asset.decode().catch(()=>{}),pause(1800)]))
    }
   }
   if(b.story!=null)stopSizing=sizeBoss(arena,id,s.armor,!!b.pulse)
   if(end){
    if(end==='win'){
     const r=b.reward
     const level=r.lv<a.lv?'Lv.'+r.lv+' → '+a.lv+' ↑':'Lv.'+a.lv
     box.querySelector('.fightLog').innerHTML='<div class="earned">'+w[19]+'　'+level+'　XP +'+r.xp+'　'+(a.need?'<progress value="'+a.xp+'" max="'+a.need+'"></progress> '+a.xp+'/'+a.need:'MAX')+'</div>'
     for(const t of ['potion',r.drop].filter(Boolean)){
      const tag=document.createElement('span')
      tag.className='prize tier'+journey.catalog[t].grade
      tag.innerHTML='<img alt="" src="field/gear/'+t+'.webp">'+adventureGear.itemName(t)+' ×1'
      actions.append(tag)
     }
    }
    actions.innerHTML+=(end==='win'?'':'<strong>'+(end==='lose'?w[20]:w[18])+'</strong>')+'<button class="rFocus">'+w[end==='lose'?22:21]+'</button>'
    actions.lastChild.onclick=()=>{if(!ended)close(end==='lose')}
   }else{
    const commands=new Map()
    for(const t of [...(allowed(s,'super')?['super']:[]),'attack','guard',...s.learned,...['potion','elixir'].filter(k=>s.items[k]),'escape']){
    if(t==='escape'&&b.story!=null)continue
    const btn=document.createElement('button'),c=journey.skills[t]
    btn.disabled=!allowed(s,t)
    if(t==='attack')btn.className='rFocus'
    if(t==='guard')btn.title=w[24]
    const icon=c||journey.catalog[t]?t:t==='attack'?s.weapon:null
    btn.innerHTML=(icon?'<img alt="" src="field/gear/'+icon+'.webp">':'')+label[t]+(c?' · '+c.cost+' MP':s.items[t]?' ×'+s.items[t]:t==='guard'&&s.maxMp>s.mp?' +'+Math.min(3,s.maxMp-s.mp)+' MP':'')
    btn.onclick=async()=>{
     if(pending||ended||!btn.isConnected)return
     if(t==='super'&&typeof heroArts!=='undefined')heroArts.unlock()
     pending=true;actions.inert=true;idle?.stop();heroIdle?.stop()
     const flee=arena.querySelector('.battleExit')
     if(flee)flee.hidden=true
     let r
     try{
      r=await play(id,b,t,storage)
      await Promise.all(box.turnReady)
      const hp=[s.hp,b.hp],limits=[s.max,e.hp],cards=box.querySelectorAll('.fightTop div')
      let mana=s.mp
      function tick(target,delta,energy=0){
       hp[target]=Math.min(limits[target],Math.max(0,hp[target]+delta))
       mana+=energy
       cards[target].querySelector('span').textContent='HP '+hp[target]+'/'+limits[target]+(target?'':'　MP '+mana+'/'+s.maxMp)
       cards[target].querySelector('b').style.width=100*hp[target]/limits[target]+'%'
      }
      const planned=nextMove(b,s.mp)
      const stance=planned==='orbit'&&['attack','slash'].includes(t)
      for(const [who,k,n,crit,heal,reaction,mp,parts] of timeline(r.events)){
       if(!who&&stance)arena.classList.add('parrying')
       if(k==='starlight'&&typeof heroArts!=='undefined')continue
       if(!who&&journey.skills[k])tick(0,0,-journey.skills[k].cost)
       const plan=box.querySelector('.foePlan')
       plan.hidden=!who&&reaction!=='brace'
       if(reaction==='brace'){
        plan.textContent=(planned==='edict'?moveName('edict')+' · ':'')+braceLabel()
        plan.className='foePlan casting s'
       }
       if(who){
        const broken=t==='attack'&&['molt','anchor'].includes(k)
        plan.textContent=(k==='flurry'&&!gems(b)?description(k,3).replace('×2','×3'):description(k,arena.dataset.story))+(broken?text(' · 차단| · Interrupted| · 阻止'):'')
        plan.className='foePlan casting '+moves[k][1]
       }
       box.querySelector('.fightLog').textContent=(who?enemy:hero)+' · '+(who?description(k,b.story):label[k])
       if(k==='oath0'||(t==='guard'&&who))arena.querySelector('.groundFire')?.remove()
       if(k==='super'||k.startsWith('oath')){
        const meter=cards[who].querySelector('.passionGauge')
        if(meter)meter.outerHTML=gauge(0)
        if(!who){
         arena.removeAttribute('data-lit')
         arena.querySelector('.heroAura')?.remove()
        }
       }
       const fatal=n<0&&(who?r.end==='lose':r.end==='win')&&hp[who?0:1]<=-n
       const seal=planned==='edict'&&reaction==='brace'?kingArts.seal(arena):null
       if(k==='super'&&typeof heroArts!=='undefined'){
        const recovery=r.events.find(ev=>ev[1]==='starlight')?.[2]||0
        await heroArts.present({box,night:arenaPath(zoneAtStart,true),parts,heal:recovery,brace:reaction==='brace',lethal:fatal,tick,pose:bossPose,name:artName(id),lang:lang()})
       }else await motion(box,k,n,reaction,!!who,crit,heal,mp,fatal,parts,tick)
       if(seal)await seal(k==='attack')
       if(k.startsWith('oath')&&k!=='oath1'&&!fatal){
        arena.querySelector('img+img').src=bossPath(b.story,0)
        arena.querySelector('img+img').classList.remove('ascended')
        arena.removeAttribute('data-awake')
        arena.querySelector('.bossAura')?.remove()
       }
      }
      if(!r.end&&dragonForm(b)&&!dragonForm(r.b))await shiftPrince(arena.querySelector('img+img'),false)
      render(r.s,r.b,r.end,r.events)
     }catch(err){
      if(r){console.warn('Battle presentation interrupted',err);render(r.s,r.b,r.end,r.events)}
      else refresh(true)
     }finally{
      pending=false
      if(resync&&!r?.end)refresh(true)
      resync=false
     }
    }
    if(t==='super')bindArt(btn,id,a)
    commands.set(t,btn)
    }
    if(!preview)battleCommands(actions,arena,commands,s)
    else actions.append(...commands.values())
   }
   if(preview&&b.story!=null){
    actions.replaceChildren()
    actions.classList.add('studio')
    const pick=document.createElement('select')
    pick.setAttribute('aria-label',text('동작 선택|Choose action|動作選択'))
    const field=document.createElement('label'),caption=document.createElement('span')
    field.className='studioPick';caption.setAttribute('aria-hidden','true')
    field.append(caption,pick);actions.append(field)
    const add=(label,fn)=>{
     const el=document.createElement('button')
     el.textContent=label;el.onclick=fn;actions.append(el);return el
    }
    const group=name=>{
     const el=document.createElement('optgroup')
     el.label=name;pick.append(el)
     return (v,title)=>el.append(new Option(title,v))
    }
    const foeOption=group(enemy),heroOption=group(hero)
    for(const k of studioMoves(b.story))foeOption(k,moveName(k,b.story))
    for(const k of ['super','attack','slash','fire','storm','heal','guard'])heroOption(k,label[k])
    foeOption('foeIdle',text('보스 대기|Boss idle|ボス待機'))
    heroOption('heroIdle',hero+text(' 대기| idle|の待機'))
    pick.onchange=()=>caption.textContent=pick.selectedOptions[0].textContent
    pick.onchange()
    const stage=document.createElement('label'),value=document.createElement('span'),levels=document.createElement('select')
    const route=Math.min(4,b.story),tag=text(['불씨|Embers|火種','거리|Range|距離','수위|Water|水位','보석|Gems|宝石','계약|Pacts|契約'][route])
    stage.className='studioPick tier';levels.setAttribute('aria-label',tag)
    for(let n=0;n<=[3,1,3,3,2][route];n++)levels.add(new Option(route===1?text(n?'원거리|Far|遠距離':'근거리|Near|近距離'):tag+' '+n,n))
    levels.value=[0,0,0,3,2][route]
    levels.onchange=()=>{
     const n=Number(levels.value)
     value.textContent=levels.selectedOptions[0].textContent
     arena.dataset.level=n
     if(route===3){arena.dataset.gems=n;kingArts.restore(arena)}
     if(route===4)arena.querySelector('.roseCount').textContent='♢ '+tag+' '+n+'/2'
     if(route<3){
      arena.querySelectorAll('.royalStatus,.cinders,.lakeWater').forEach(el=>el.remove())
      if(route===2){if(n)lakeWater(arena,n)}
      else royalStatus(arena,{story:route,round:1,pulse:{},royal:{far:!!n,sparks:n}})
     }
    }
    levels.onchange();stage.append(value,levels);actions.append(stage)
    const toggle=(name,key)=>{
     const el=add(name,()=>{
      const on=arena.dataset[key]!=='1'
      arena.dataset[key]=on?'1':'0';el.setAttribute('aria-pressed',on)
     })
     el.setAttribute('aria-pressed','false')
    }
    add(text('▶ 재생|▶ Play|▶ 再生'),async()=>{
     if(pending)return
     pending=true;actions.inert=true;idle?.stop();heroIdle?.stop()
     const key=pick.value
     try{
      if(key==='super')heroArts.unlock()
      await Promise.all(box.turnReady)
      if(!key.endsWith('Idle'))await showcase(host,key)
     }finally{
      pending=false;actions.inert=false
      if(!ended){idle?.resume(key==='foeIdle');heroIdle?.resume(key==='heroIdle')}
     }
    })
    toggle(text('방어|Guard|防御'),'guard')
    toggle(text('단축|Quick|短縮'),'quick')
    add(text('목록|Back|一覧'),()=>close(false))
    return
   }
   if(preview){actions.inert=true;return}
   actions.querySelector('button:enabled').focus({preventScroll:true})
  }
  function refresh(ev){
   if(ended||ev!==true&&ev.key!==journey.key(id))return
   if(ev!==true&&pending){resync=true;return}
   try{const s=journey.read(id,storage);if(s.duel)render(s);else close(false)}
   catch{box.innerHTML='<button>'+w[23]+'</button>';box.firstChild.onclick=()=>refresh(true)}
  }
  if(preview){
   const sample=journey.read(id,{getItem:()=>null})
   sample.armor=host.dataset.armor||'plain';sample.learned=['fire'];sample.items.potion=3
   if(typeof preview==='object'){
    const story=preview.story
    sample.weapon=host.dataset.hand==='none'?null:host.dataset.hand==='spear'?'spear':id==='chris'?'sword':'bow'
    sample.scene={phase:'retry',r:story,i:0}
    desertStory.step(sample,id,'retry',true)
    render(sample,sample.duel)
    return
   }
   render(sample,{cycle:1,type:chosen,zone,hp:enemies[chosen].hp,round:1})
   return
  }
  try{render(await start(id,storage,Math.random,zone,chosen));clock=setInterval(updateArt,1000);if(storage===localStorage)window.addEventListener('storage',refresh)}
  catch(err){close(false);throw err}
 }
 async function demo(host,k){
  const box=host.querySelector('.duel'),arena=box.querySelector('.fightArena')
  const enemy=!['attack','fire','storm','heal'].includes(k)
  const move=enemy?enemies[arena.dataset.type].pattern.find(x=>moves[x][0]):k
  await Promise.all(box.turnReady)
  await motion(box,move,enemy?({hurt:-12,block:-6,guard:-4,miss:0})[k]:k==='heal'?18:k==='attack'?-14:-22,enemy?k:'',enemy)
 }
 function studioMoves(r){
  const list=[...royalSkills,['rain','locks','breath','mirror'],crownSkills,roseSkills]
  return [...list[Math.min(r,4)],'oath'+Math.min(r,4),...(r===1?['wyrm','riposte']:r===2?['depth']:r===3?['ash']:r>=4?['release']:['embers'])]
 }
 async function showcase(host,k){
  const box=host.querySelector('.duel'),arena=box.querySelector('.fightArena'),plan=box.querySelector('.foePlan')
  const {actor,armor,weapon}=arena.dataset,r=+arena.dataset.story,guard=arena.dataset.guard==='1'
  const foe=arena.querySelector('img+img'),home=foe.src,css=foe.style.cssText
  const stats=journey.stats(actor,{getItem:()=>null},Date.now(),{armor,weapon:weapon||null})
  const level=Number(arena.dataset.level||0)
  const trial={story:r,round:1,pulse:{},royal:{sparks:level,far:!!level},lake:{level},crown:{gems:level}}
  const cards=Array.from(box.querySelectorAll('.fightTop div'))
  const labels=cards.map(e=>e.querySelector('span').textContent)
  const max=labels.map(s=>Number(s.match(/HP (\d+)/)[1])),hp=max.slice()
  trial.hp=max[1]
  let mp=Number(labels[0].match(/MP (\d+)/)[1])
  function tick(target,n,energy=0){
   hp[target]=Math.max(0,Math.min(max[target],hp[target]+n));mp+=energy
   cards[target].querySelector('span').textContent='HP '+hp[target]+'/'+max[target]+(target?'':'　MP '+mp+'/'+labels[0].split('/').at(-1))
   cards[target].querySelector('b').style.width=hp[target]*100/max[target]+'%'
  }
  const enemy=studioMoves(r).includes(k)
  try{
   if(!enemy){
    if(k==='super'){
     const events=[]
     castHero(actor,trial,{hp:70,max:100},stats,events,false)
     if(actor==='juliet')tick(0,-30)
     await heroArts.preload(actor,armor).decode().catch(()=>{})
     await heroArts.present({box,parts:events[0][7],heal:events[1]?.[2]||0,tick,pose:bossPose,name:artName(actor),lang:lang(),night:arenaPath(desertStory.enemy(r).zone,true)})
    }else{
     const spell=journey.skills[k]
     if(k==='heal')tick(0,-40)
     if(spell)tick(0,0,-spell.cost)
     const value=k==='guard'?0:k==='attack'?stats.attack+4:journey.power(k,stats)
     await motion(box,k,k==='heal'?Math.min(40,value):-value,'',false,false,0,0,false,[],tick)
    }
    return
   }
   plan.textContent=description(k,r);plan.className='foePlan casting '+moves[k][1]
   if(k==='edict'){
    const seal=kingArts.seal(arena)
    try{await motion(box,'attack',-heroDamage(stats.attack+4,false,true),'brace',false,false,0,0,false,[],tick)}
    finally{await seal(true)}
    return
   }
   let parts
   if(k.startsWith('oath')){
    const events=[]
    castBoss(trial,{hp:hp[0]},stats,events,guard)
    parts=events[0][7]
    if(r<2)await prepareRoyal(r?'wyrm':'skywing')
    if(r===3&&arena.dataset.quick!=='1')fireMantle(arena)
   }else{
    const [raw,type,,count=1]=moves[k],qty=k==='penalty'?level:k==='flurry'&&!level?3:count
    const base=journey.incoming(raw,k==='pierce'&&!guard?{...stats,defense:stats.defense/2}:stats,type==='m'?'magic':'physical')
    const damage=resolveHit(base,qty,stats,desertStory.enemy(r),guard,()=>.99)[0]
    const passive={depth:8,ash:guard?0:6,embers:2*Math.max(0,level-Number(guard)),riposte:guard?0:base}
    parts=splitDamage(passive[k]??damage,qty,hp[0])
   }
   if(k==='penalty'&&!level){
    plan.textContent=text('계약 1 이상 필요|Requires a pact|契約が必要です')
    await pause(900);return
   }
   if(k==='release')roseArts.mountMirrors(arena)
   if(['oath0','oath1','wyrm'].includes(k)){
    foe.classList.add('ascended');arena.dataset.awake=r
    foe.src='field/motion/boss/awaken'+r+'.webp';await foe.decode().catch(()=>{})
   }
   const total=parts.reduce((a,b)=>a+b,0)
   const heal=k==='molt'?8*level:guard?0:k==='oath4'?10*level:k==='breath'?total:0
   const mana=k==='release'?5:guard?(k==='penalty'?4:0):k==='debt'?-4:k==='oath4'?-5*level:0
   if(heal)tick(1,-heal)
   if(mana>0)tick(0,0,-mana)
   await motion(box,k,-total,total?guard?'guard':'hurt':'',true,false,heal,mana,false,parts,tick)
  }finally{
   foe.classList.remove('ascended');foe.src=home;foe.style.cssText=css;delete arena.dataset.awake
   arena.querySelector('.inferno')?.remove()
   if(r>=4)roseArts.clear(arena)
   if(r===3)kingArts.restore(arena)
   plan.textContent='';plan.className='foePlan'
   cards.forEach((e,i)=>{e.querySelector('span').textContent=labels[i];e.querySelector('b').style.width='100%'})
  }
 }
 return {open,start,showcase,moveName,demo,resolveHit,arenaPath,play,meter,initiative,enemies,allowed,names,pick,nextMove,moves}
})()
