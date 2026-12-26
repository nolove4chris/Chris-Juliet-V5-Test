const homeRoom=(()=>{
const root=$('#ourHouse'), homeFloor=$('#homeFloor'), bag=$('#hModal'), bar=$('#hBar'), tools=$('#hTools'),controls=$('#hControls')
const key='cj.test.v5.house.1',photoKey=key+'.photo'
const catalog=[
 ['bed','침대',1,1,32,12,6],['sofa','소파',1,2,30,12,5],['tea-table','티 테이블',1,3,16,6,4],
 ['bookshelf','책장',1,2,27,11,4],['record-player','레코드장',1,2,13,5,3],['lamp','스탠드',2,3,10,3,2],
 ['photo','사진 액자',2,1,13,5,2],['flowerpot','꽃병',2,4,9,3,2],['rug','꽃무늬 러그',3,3,30,12,6],
 ['chair','원목 의자',1,4,12,5,4],['cabinet','서랍장',1,2,11,5,3],['dining','원목 식탁',1,2,30,12,6],
 ['photo','벽걸이 액자',3,1,12,5,1],['rug','라벤더 러그',3,2,30,12,6]
].map(([id,title,cat,total,width,rx,h])=>({id,title,cat,total,width,rx,h,src:url('furniture/'+id)}))
const extras=loveShop.types('home')
catalog.push(...extras)
const bought=()=>extras.filter(d=>d.total).map(d=>catalog.indexOf(d))
const info=o=>catalog[o.type]
const defaults=[{type:1,x:22,y:51},{type:8,x:32,y:55}]
const frameBox=$('#photoBox')
let picture=''
let saved,items,edit=false,pick=null,original=null,actor,frame,last,drag,tab,choice,hintTimer,tip='',baseline
const actors=['chris','juliet'].map((name,i)=>({name,el:$(i?'#hJuliet':'#hChris'),path:[]}))
function hint(s,delay=3200){
 clearTimeout(hintTimer);$('#hHint').textContent=s
 if(delay)hintTimer=setTimeout(()=>$('#hHint').textContent=tip,delay)
}

const support=o=>o&&[2,3,11].includes(o.type)
const parent=o=>o.on&&items.find(t=>support(t)&&t.uid===o.on)
const wall=(x,y)=>({x:Math.min(90,Math.max(66,x)),y:Math.min(37,Math.max(x<=68?26:32,y))})
function zone(x,y){
 return x>=5&&x<=95&&y>=40+Math.abs(x-61)*.18&&y<=Math.min(84,81+Math.min(x,100-x)*.27)
}
function restore(list){
 items=[]
 for(const o of list.filter(o=>o.type!==11||o.uid)){
  if(o.type===12)Object.assign(o,wall(o.x,o.y))
  if(support(o)&&!o.uid)o.uid=crypto.randomUUID()
  if(o.type===6&&o.on&&!list.some(t=>t.uid===o.on))delete o.on
  if(o.y<40&&o.type!==12&&!o.on){
   const pos=nearest({x:o.x,y:45},(x,y)=>valid({...o,x,y})&&!list.some(t=>t.y>=40&&t.type!==11&&info(t).id!=='rug'&&overlap({...o,x,y},t)))
   if(!pos)continue
   Object.assign(o,pos)
  }
  items.push(o)
 }
 return items
}
function overlap(o,p){
 return Math.abs(o.x-p.x)<info(o).rx+info(p).rx&&o.y>p.y-info(p).h&&p.y>o.y-info(o).h
}
function valid(o){
 const d=info(o)
 if(o.type===12||parent(o))return true
 if(o.x<d.width/2+1||o.x>99-d.width/2||!zone(o.x,o.y))return false
 if(o.y<40+Math.abs(o.x-61)*.18+d.h*.65)return false
 return !items.some(p=>p!==o&&p.type!==12&&!p.on&&(info(p).id==='rug')===(d.id==='rug')&&overlap(o,p))
}
function free(x,y){
 return zone(x,y)&&!items.some(o=>!o.on&&info(o).id!=='rug'&&o.type!==12&&Math.abs(o.x-x)<info(o).rx+1&&y<=o.y&&y>=o.y-info(o).h)
}
const dist=(a,b)=>Math.hypot((a.x-b.x)/2,a.y-b.y)
function nearest(pos,test){
 let best=null,d=Infinity
 for(let y=28;y<=84;y++)for(let x=6;x<=94;x+=2){
  const n=dist(pos,{x,y})
  if(n<d&&test(x,y)){best={x,y};d=n}
 }
 return best
}
function route(a,target){
 const start=a.path[0]||{x:a.x,y:a.y}
 const queue=[start],seen=new Set([start.y*100+start.x])
 let best=start;const distTo=p=>dist(p,target)
 for(let k=0;k<queue.length;k++){
  const p=queue[k]
  if((target.rank||distTo)(p)<(target.rank||distTo)(best))best=p
  if(!target.rank&&dist(best,target)<.6)break
  for(const [dx,dy] of [[0,1],[0,-1],[2,0],[-2,0],[2,1],[2,-1],[-2,1],[-2,-1]]){
   const x=p.x+dx,y=p.y+dy,id=y*100+x
   if(seen.has(id)||!free(x,y)||dx&&dy&&(!free(x,p.y)||!free(p.x,y)))continue
   seen.add(id);queue.push({x,y,prev:p})
  }
 }
 const path=[]
 for(let p=best;p;p=p.prev)path.unshift({x:p.x,y:p.y})
 return path
}
function place(el,o){
 el.style.left=o.x+'%';el.style.top=o.y+'%';el.style.zIndex=Math.round(o.y*100)
}

function arrange(){
 if(root.hidden)return
 const w=homeFloor.clientWidth,h=homeFloor.clientHeight
 if(!w||!h)return
 const nodes=$('#homeItems').children
 items.forEach((o,i)=>{
  const b=nodes[i];if(!b)return
  if(info(o).id==='rug'){
   const k=w*.3/300
   b.firstChild.style.transform='matrix3d('+[1.07358*k,-.025113*k,0,.00005547,-.29955*k,.78703*k,0,.00173196,0,0,1,0,30.8776*k,1.68207*k,0,1].join(',')+')'
   const x=o.x+(o.flip?5:-5),y=o.y*h/w
   const u=Math.round(x/10+y/4),v=Math.round(x/10-y/4)
   b.style.left=((u+v)*5+(o.flip?-5:5))+'%';b.style.top=(u-v)*2*w/100+'px'
  }
  if(o.type!==6)return
  const t=parent(o)
  b.classList.toggle('mounted',!!t)
  if(t){
   o.x=t.x+(t.type===2?4:0)*(t.flip?-1:1);o.y=t.y
   place(b,o);b.style.top='calc('+t.y+'% - '+({2:8,3:11.7,11:12}[t.type])+'cqw)'
   b.style.zIndex=t===pick?9001:t.y*100+1
  }else place(b,o)
 })
}
new ResizeObserver(arrange).observe(homeFloor)
function reveal(){
 if(edit||root.hidden)return
 const nodes=$('#homeItems').children
 items.forEach((o,i)=>{
  const d=info(o)
  if(!nodes[i]||d.id==='rug'||o.type===12)return
  const behind=actors.some(a=>o.y>a.y&&o.y-a.y<d.width*.55&&Math.abs(a.x-o.x)<d.width*.44)
  nodes[i].classList.toggle('dimmed',behind)
 })
}
function pose(a,f='idle'){
 place(a.el,a)
 const im=a.el.firstChild,src=sprites[a.name+f].src
 if(im.src!==src)im.src=src
}
function selectActor(i){
 actor=i;actors.forEach((a,j)=>a.el.setAttribute('aria-pressed',i===j))
}
function stop(){
 cancelAnimationFrame(frame)
 actors.forEach((a,i)=>{
  const point=nearest(a,(x,y)=>free(x,y)&&(!i||dist({x,y},actors[0])>4))
  if(point)Object.assign(a,point)
  a.path=[];pose(a)
 })
}
// Each entry: first sprite, normal/rare widths, horizontal anchor adjustment, foot offset.
// Offsets for one-sided props keep the player, lamp and chair on their own footprint.
const scenes=[
 [3,33,33,0,0], [1,32,32,0,1], [7,27,25,0,1],
 [11,37,35,7,4], [9,30,30,9,1], [15,22,22,7,1],
 [19,22,22,0,2], [17,25,27,0,1], [13,30,30,0,0],
 [23,21,19,5,1], [25,29,29,0,1], [5,33,33,0,1],
 [21,20,18,0,0], [13,30,30,0,0]
]
extras.forEach((d,i)=>scenes.push([27+i*2,d.size,d.size,[0,0,0,3,-4,-4,0,0,3,0][i],2]))
const poseNames=["어깨에 기대기","무릎베개","나란히 잠들기","꼭 안고 잠들기","오므라이스 한 끼","한 입 먹여주기","오후의 커피","입가 닦아주기","음악에 맞춰 흔들기","둘만의 춤","함께 책 읽기","뒤에서 안아주기","나란히 앉기","등을 맞대고 쉬기","불빛 아래 포옹","이마에 뽀뽀","꽃향기 맡기","꽃 한 송이 선물","사진 들여다보기","사진 보며 뽀뽀","손잡고 사진 감상","어깨 감싸기","의자 옆에서 손잡기","어깨 주물러 주기","함께 정리하기","깜짝 선물"]
poseNames.push(...extras.flatMap(d=>[d.base,d.rare]))
// Anchors are relative to the uncropped interaction sprite. Keep the room light
// separate so changing to a rare pose doesn't restart the lighting transition.
function makeHomeEffects(){
 const sky=document.createElement('div')
 sky.className='hfWindow'
 sky.setAttribute('aria-hidden','true')
 sky.innerHTML='<b></b>'+[[13,38],[24,58],[34,32],[43,47],[56,29],[66,45],[78,18],[87,35],[50,65],[17,62],[38,72],[70,57]].map(([x,y],i)=>'<i style="left:'+x+'%;top:'+y+'%;animation-delay:-'+(i*.63)+'s"></i>').join('')
 homeFloor.prepend(sky)
 function clear(){
  delete homeFloor.dataset.mood
  homeFloor.style.removeProperty('--hf-center')
 }
 function run(scene,n){
  const mood=['rest','night','dinner','coffee','music','read','rest','light','flower','photo','photo','rest','gift'][Math.floor((n-1)/2)]
  homeFloor.dataset.mood=mood
  const fx=document.createElement('div')
  fx.className='hfLayer';fx.setAttribute('aria-hidden','true')
  scene.append(fx)
  const flipped=scene.parentElement.classList.contains('mirror')
  function add(cls,x,y,delay=0,txt=''){
   const el=document.createElement('i')
   el.className='hf'+cls
   el.style.left=x+'%';el.style.top=y+'%';el.style.animationDelay=delay+'s'
   if(txt){
    const span=document.createElement('span')
    span.textContent=txt
    if(flipped)span.style.transform='scaleX(-1)'
    el.append(span)
   }
   fx.append(el);return el
  }
  function glints(x,y){
   add('Spark',x,y,-.4);add('Spark',x+8,y+4,-1.85)
  }
  function steam(x,y){
   for(let i=0;i<2;i++){
    const w=add('Steam',x+i*2-1,y,-i*1.4-x/23)
    w.innerHTML='<svg viewBox="0 0 16 48" preserveAspectRatio="none"><path d="M8 46 C-6 28 23 28 7 4" fill="none" stroke="ivory" stroke-width="3.4" stroke-linecap="round"/></svg>'
   }
  }
  function sleep(x,y){
   for(let i=0;i<3;i++)add('Sleep',x,y,-i*1.35,'z')
  }
  switch(n){
   case 1: glints(84,44);break
   case 2: sleep(64,38);break
   case 3: case 4: sleep(78,37);glints(17,22);break
   case 5: steam(38,52);steam(64,52);break
   case 6: steam(36,54);steam(61,54);break
   case 7: steam(31,39);steam(67,39);break
   case 8: steam(38,56);steam(58,56);break
   case 9: case 10:{
    const lp=add('Vinyl',n===9?18.2:17.5,n===9?41.2:42.5)
    lp.innerHTML='<b></b>'
    ;['♪','♫','♪'].forEach((v,i)=>add('Note',14+i*6,32,-i*1.16,v))
    break
   }
   case 11: case 12:{
    const page=add('Page',n===11?61:65,n===11?65:44)
    if(n===12)page.style.width='8%'
    break
   }
   case 13: case 14: glints(13,70);break
   case 15: case 16: add('Halo',n===15?21:19,n===15?23:24);glints(8,38);break
   case 17: case 18:
    for(let i=0;i<3;i++)add('Petal',45+5*i,48,-i*1.7)
    break
   case 19: case 20: glints(n===19?37:49,49);break
   case 21: case 22: glints(30,9);add('Spark',69,30,-1.3);break
   case 23: glints(51,62);break
   case 24: add('Spark',21,50);add('Spark',61,51,-1.5);break
   case 25: glints(44,67);break
   case 26: glints(36,48);add('Spark',51,64,-1);break
  }
 }
 return {run,clear}
}

const together=(()=>{
 const effects=makeHomeEffects()
 const pair=document.createElement('div'),picker=document.createElement('div')
 pair.id='hPair';picker.id='hPairPicker'
 picker.innerHTML='<button>Chris</button><span role="status"></span><button>Juliet</button>'
 pair.innerHTML='<div class="hScene"></div><button aria-label="Chris 선택"></button><button aria-label="Juliet 선택"></button><div class="gHearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><i>♥</i><i>♥</i></div>'
 pair.hidden=picker.hidden=true
 homeFloor.append(pair);root.append(picker)
 const art=pair.firstChild,caption=picker.querySelector('span')
 let timer,epoch=0,active=null,special=false
 function sync(){
  for(const el of [pair,picker])el.querySelectorAll('button').forEach((b,i)=>{
   b.setAttribute('aria-pressed',actor===i)
   b.onclick=()=>{selectActor(i);sync()}
  })
 }
 function available(){
  return !root.hidden&&!edit&&bag.hidden&&frameBox.hidden&&!document.hidden&&actors.every(a=>!a.path.length)
 }
 function footprint(o){
  const d=info(o)
  if(o.type===12)return {x:o.x,y:43+Math.abs(o.x-61)*.18,rx:6,h:2}
  if(d.id==='rug'){
   const el=$('#homeItems').children[items.indexOf(o)]
   return {x:parseFloat(el.style.left),y:parseFloat(el.style.top)*100/homeFloor.clientHeight,rx:11,h:6}
  }
  return {x:o.x,y:o.y,rx:d.rx,h:d.h}
 }
 function shared(){
  let best=null,min=Infinity
  for(const o of items){
   const p=footprint(o)
   const gaps=actors.map(a=>Math.hypot(Math.max(0,Math.abs(a.x-p.x)-p.rx)/2,Math.max(0,a.y-p.y,p.y-p.h-a.y)))
   const far=Math.max(...gaps)
   if(far>5.75)continue
   const center=actors.reduce((s,a)=>s+Math.abs(a.x-p.x)/2,0)/2
   const score=far+(gaps[0]+gaps[1])*.25+center*.12+(info(o).id==='rug'?1.6:0)-(o.on?1.3:0)
   if(score<min){best=o;min=score}
  }
  return best
 }
 function clear(){
  const was=!!active;if(was)villageAudio.endPose()
  epoch++;clearTimeout(timer);active=null
  effects.clear();art.replaceChildren()
  pair.hidden=picker.hidden=true
  for(const a of actors)a.el.hidden=false
  for(const b of homeFloor.querySelectorAll('.hReplaced'))b.classList.remove('hReplaced')
  if(was)reveal()
  return was
 }
 function align(){
  if(!active||!homeFloor.clientWidth)return
  const o=active,p=footprint(o),cfg=scenes[o.type],w=cfg[special?2:1]
  let flip=!!o.flip,dx=cfg[3],y=p.y+cfg[4]
  if(dx&&((!flip&&p.x+dx+w/2>100)||(flip&&p.x-dx-w/2<0)))flip=!flip
  const x=Math.min(99-w/2,Math.max(1+w/2,p.x+(flip?-dx:dx)))
  if(o.type===12)y=Math.max(p.y,o.y+20*homeFloor.clientWidth/homeFloor.clientHeight)
  if(o.on)y+=5
  y=Math.min(85,y)
  homeFloor.style.setProperty('--hf-center',x+'% '+(y-8)+'%')
  pair.style.width=w+'%';pair.style.left=x+'%';pair.style.top=y+'%'
  pair.style.zIndex=Math.round(y*100)+3
  art.style.transform=flip?'scaleX(-1)':''
  pair.classList.toggle('mirror',flip)
  picker.classList.toggle('above',y>74)
  const nodes=$('#homeItems').children
  items.forEach((item,i)=>{
   const node=nodes[i]
   node.classList.toggle('hReplaced',item===o||parent(item)===o)
   node.classList.toggle('dimmed',item.y>y&&item.y-y<info(item).width*.55&&Math.abs(item.x-x)<w*.37+info(item).width*.4&&info(item).id!=='rug')
  })
 }
 function show(o,rare,token){
  const n=scenes[o.type][0]+Number(rare)
  const img=new Image()
  img.alt=info(o).title+' · '+poseNames[n-1]
  img.src=info(o).path?info(o).path+(rare?'-rare':'-base')+'.webp':url('home-duo/'+n)
  img.decode().then(()=>{
   if(token!==epoch||!available())return
   if(!active&&shared()!==o)return
   active=o;special=rare;globalThis.cjGrowth?.pose('home',n,rare);villageAudio.pose('home',n,rare);hint('')
   actors.forEach(a=>a.el.hidden=true)
   art.replaceChildren(img)
   pair.hidden=picker.hidden=false
   pair.classList.toggle('rare',rare);picker.classList.toggle('rare',rare)
   caption.textContent=(rare?'✦ ':'')+poseNames[n-1]
   sync();align();if(info(o).path)loveShop.decorate(art,info(o),false,true);else effects.run(art,n)
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    img.animate([{opacity:.6},{opacity:1}],{duration:220})
   schedule(token)
  }).catch(()=>{if(token===epoch){if(rare)schedule(token);else clear()}})
 }
 let cooldown=0
 function schedule(token){
  const shop=info(active).path
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(token!==epoch||!active)return
   if(!available())return clear()
   if(special)show(active,false,token)
   else if(Math.random()<(shop ? .2 : .3)){cooldown=shop?20000:0;show(active,true,token)}
   else schedule(token)
  },special?(shop?5000:3900):shop?Math.max(15000,cooldown):5000+Math.random()*2200)
 if(!special)cooldown=0
 }
 function check(delay=900){
  if(active)return
  clearTimeout(timer)
  const token=++epoch
  if(!available())return
  const o=shared()
  if(o)timer=setTimeout(()=>{if(token===epoch&&available()&&shared()===o)show(o,false,token)},delay)
 }
 new ResizeObserver(()=>{if(active)align()}).observe(homeFloor)
 document.addEventListener('visibilitychange',()=>document.hidden?clear():check())
 return {check,clear}
})()
let resumeDelay=900

function tick(t){
 const step=Math.min(4,Math.max(0,t-last)*.022);last=t
 let running=false
 for(const a of actors){
  if(!a.path.length)continue
  let remaining=step,dx=0,dy=0
  while(a.path.length){
   const p=a.path[0],d=dist(a,p)
   dx=p.x-a.x;dy=p.y-a.y
   if(d<=remaining){Object.assign(a,a.path.shift());remaining-=d}
   else{a.x+=dx*remaining/d;a.y+=dy*remaining/d;break}
  }
  const dir=Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?'left':'right'):(dy<0?'back':'front')
  if(a.path.length){pose(a,dir+(1+Math.floor(t/120)%4));villageAudio.step(15);running=true}else pose(a)
 }
 reveal()
 if(running)frame=requestAnimationFrame(tick)
 else together.check(resumeDelay)
}
function walk(pos){
 resumeDelay=together.clear()?2200:900
 const a=actors[actor],b=actors[1-actor],other=b.path.at(-1)||b
 if(dist(pos,other)<4)pos=nearest(pos,(x,y)=>free(x,y)&&dist({x,y},other)>4)||pos
 a.path=route(a,pos)
 const end=a.path.at(-1)
 if(dist(end,other)<4){
  const alternate=nearest(end,(x,y)=>free(x,y)&&dist({x,y},other)>=4)
  if(alternate)a.path=route(a,alternate)
 }
 cancelAnimationFrame(frame);last=performance.now();frame=requestAnimationFrame(tick)
}
function open(){
 loveShop.load()
 let warning=''
 try{
  baseline=localStorage.getItem(key)
  saved=baseline?JSON.parse(baseline):structuredClone(defaults)
  if(!Array.isArray(saved)||saved.some(o=>!info(o)||!Number.isFinite(o.x+o.y)))throw Error()
 }catch{saved=structuredClone(defaults);warning='저장된 집을 불러오지 못했어요.'}
 try{picture=localStorage.getItem(photoKey)||''}catch{picture=''}
 saved=restore(saved);items=saved;root.hidden=false
 actors.forEach((a,i)=>{a.x=i?56:42;a.y=64})
 selectActor(Number(who==='juliet'));mode(false)
 $('#hVillage').focus({preventScroll:true});hint(warning||'캐릭터를 선택하고 바닥을 탭해 보세요',4800)
}
function back(){
 if(!frameBox.hidden)return hidePhoto()
 if(!bag.hidden)return closeBag()
 if(edit){cancel();return}
 together.clear();stop();clearTimeout(hintTimer);root.hidden=true;reset(false);buildings[5].focus({preventScroll:true})
}
const changes=layoutHistory(tools,state=>{
 items=state.items;pick=items[state.index]||null;original=state.original;drag=null;render()
})
function remember(){if(edit)changes.record(items,pick,original)}
function mode(on){
 if(on)changes.reset(items)
 together.clear()
 if(on)actors.forEach((a,i)=>{a.before={x:a.x,y:a.y};a.x=i?30:18;a.y=68})
 else actors.forEach(a=>{if(a.before){Object.assign(a,a.before);delete a.before}})
 edit=on;pick=original=drag=null
 root.classList.toggle('editing',on)
 bar.hidden=on;tools.hidden=!on
 tip=''
 $('#hCaption').textContent=on?'집 꾸미기':items.length===2&&items.some(o=>o.type===1)&&items.some(o=>o.type===8)?'우리의 첫 집':'우리 둘의 집'
 stop();render();hint(on?'소품을 선택하고 원하는 위치로 끌어보세요':'')
}
function count(type){return catalog[type].total-items.filter(o=>o.type===type).length}
function image(src){const im=document.createElement('img');im.alt='';im.src=src;return im}
labelEditor('h')
const located=new Map()
function placeOrFind(i){
 if(count(i)>0)return start(i)
 begin()
 if(pick&&!accept())return
 const matches=items.filter(o=>o.type===i)
 if(!matches.length)return
 const n=(located.get(i)||0)%matches.length
 located.set(i,n+1)
 pick=matches[n];original={...pick};render()
 hint(uxText[7]+(matches.length>1?' ('+(n+1)+'/'+matches.length+')':''))
}
function tile(i,selected,action){
 const d=catalog[i],el=document.createElement('button'),n=count(i)
 el.className='hTile';el.dataset.kind=d.id;el.append(image(d.src));if(i===13)el.firstChild.style.filter='hue-rotate(255deg)';el.setAttribute('aria-label',d.title+' '+n+'개')
 el.setAttribute('aria-pressed',selected);el.onclick=action
 if(n<=0){
  el.classList.add('cj-placed')
  el.setAttribute('aria-label',d.title+' · '+uxText[5]+' · '+uxText[6])
 }
 const b=document.createElement('b');b.textContent=n>0?n:uxText[5];el.append(b)
 return el
}
function render(){
 remember()
 const field=$('#homeItems');field.replaceChildren()
 items.forEach((o,i)=>{
  const d=info(o),b=document.createElement('button')
  b.className='hProp';b.dataset.index=i;b.setAttribute('aria-label',d.title)
  b.style.width=d.width+'%';place(b,o)
  const im=image(d.src);if(o.flip)b.classList.add("reverse")
  b.append(im);field.append(b);if(d.path){b.dataset.shop="";if(!edit)loveShop.decorate(b,d,false)}

  b.dataset.kind=d.id;if(o.type===12)b.classList.add('wallArt')
  if(d.id==='rug')b.style.zIndex=2
  if(d.id==='photo'&&picture){im.src=picture;im.className='userPhoto'}
  if(o.type===13)im.style.filter='hue-rotate(255deg)'
  if(o===pick)b.classList.add('selected')
  b.onclick=e=>{if(e.detail===0)tap(o)}
 })
 arrange();homeFloor.classList.toggle("wallMode",pick?.type===12)
 controls.hidden=!pick
 if(!edit){reveal();together.check();return}
 $('#hName').textContent=pick?info(pick).title:'가구와 소품'
 $('#hTake').hidden=!original;$('#hFlip').hidden=!pick||info(pick).id==='photo'
 const tray=$('#hTray'),offset=tray.scrollLeft
 tray.replaceChildren(...[...bought(),1,11,3,6,12,5,4,0,2,7,8,9,10,13].map(i=>tile(i,pick?.type===i,()=>placeOrFind(i))))
 tray.scrollLeft=offset
 if(pick)mark()
}
function mark(){
 const b=$('#homeItems .selected'),ok=valid(pick)
 place(b,pick);arrange();b.classList.toggle('bad',!ok)
 $('#hAccept').disabled=!ok;controls.style.left=Math.min(73,Math.max(27,pick.x))+'%'
 controls.style.top=(pick.y<72?pick.y+1:pick.y-10)+'%'
}
function rollback(){
 if(!pick)return
 if(original)delete pick.on
 if(original)Object.assign(pick,original,{flip:!!original.flip})
 else items.splice(items.indexOf(pick),1)
 pick=original=null
}
function accept(){
 if(pick&&!valid(pick)){villageAudio.pair(7);hint('빈 바닥 위에 놓아 주세요');return false}
 if(pick)villageAudio.pair(4);
 pick=original=null;return true
}
function begin(){
 if(edit)return
 items=structuredClone(saved);mode(true)
}
function start(type){
 begin()
 if(pick&&!accept())return
 if(count(type)<=0){render();hint('모두 배치했어요. 집에서 선택해 옮겨 주세요.');return}
 const t=type===6&&items.find(support)
 const p=t?{x:t.x,y:t.y,on:t.uid}:type===12?{x:66,y:29}:nearest(type===0?{x:76,y:47}:{x:56,y:61},(x,y)=>valid({type,x,y}))
 if(!p){render();hint('놓을 자리가 부족해요. 다른 소품을 회수해 주세요.');return}
 villageAudio.pair(3);pick={...p,type};if(support(pick))pick.uid=crypto.randomUUID();items.push(pick);render();hint(type===12?'오른쪽 벽을 탭하거나 액자를 끌어보세요':type===6?'식탁·티 테이블·책장을 탭해 올려보세요':'끌어서 옮기거나 바닥을 탭해 보세요')
}
async function cancel(){
 if(changes.dirty(items)){
  const result=await gameQuestion(root,editCopy[4],'layout')
  if(!result||!edit)return
  if(result===true)return save()
 }
 items=saved;mode(false);hint('변경을 취소했어요')}
function save(){
 if(!accept())return
 if(!nearest({x:48,y:63},free)){hint('두 사람이 움직일 공간을 남겨 주세요');return}
 try{
  if(localStorage.getItem(key)!==baseline){render();hint('다른 창에서 집이 바뀌었어요. 다시 입장해 주세요.',0);return}
  const json=JSON.stringify(items);localStorage.setItem(key,json);baseline=json
 }catch{render();hint('저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.');return}
 if(changes.dirty(items))globalThis.cjGrowth?.action('home');villageAudio.pair(8);saved=items;mode(false);hint('이 브라우저에 집을 저장했어요')
}
function tap(o){
 if(edit){
  if(o!==pick){if(!accept())return;pick=o;original={...o};villageAudio.pair(5);render();hint('')}
 }else if(info(o).id==='photo')showPhoto()
 else if(info(o).path){
  const d=info(o),other=actors[1-actor],friend=other.path.at(-1)||other
  const aim={x:o.x+(actor?5:-5),y:o.y+2}
  const rank=p=>Math.hypot(Math.max(0,Math.abs(p.x-o.x)-d.rx)/2,Math.max(0,p.y-o.y,o.y-d.h-p.y))*4+dist(p,aim)+(dist(p,friend)<4?12:0)
  const target=route(actors[actor],{rank}).at(-1);hint(couple.names[actor]+" · "+d.title+" 이동 중",1800)
  walk(target)
 }else walk(o)
}
function point(e){
 const r=homeFloor.getBoundingClientRect()
 return {x:Math.round((e.clientX-r.left)*50/r.width)*2,y:Math.round((e.clientY-r.top)*100/r.height)}
}
homeFloor.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('#hControls,#hPair button'))return
 const a=e.target.closest('.hActor')
 if(a&&!edit){selectActor(a===actors[0].el?0:1);return}
 const b=e.target.closest('.hProp')||(edit&&!pick&&nearbyProp(e,'.hProp')),o=b&&items[b.dataset.index],p=point(e)
 if(!edit){if(o)tap(o);else walk(p);return}
 if(pick?.type===6&&support(o)){pick.on=o.uid;mark();remember();return}
 if(o&&!(pick&&pick!==o&&(info(o).id==='rug'||pick.type===12))){tap(o);if(o!==pick)return}
 if(!pick)return hint('아래에서 소품을 선택해 주세요')
 drag={id:e.pointerId,dx:o?pick.x-p.x:0,dy:o?pick.y-p.y:0}
 homeFloor.setPointerCapture(e.pointerId)
 if(!o)move(e)
}
function move(e){
 if(!drag||drag.id!==e.pointerId||!pick)return
 const p=point(e)
 if(pick.type===12){Object.assign(pick,wall(p.x+drag.dx,p.y+drag.dy));mark();return}
 if(pick.type===6){
  const hit=items.find(t=>support(t)&&Math.abs(p.x-t.x)<=info(t).width/2&&p.y<=t.y+1&&p.y>=t.y-14)
  if(hit){pick.on=hit.uid;mark();return}
  delete pick.on
 }
 pick.x=Math.max(6,Math.min(94,p.x+drag.dx));pick.y=Math.max(28,Math.min(84,p.y+drag.dy))
 mark()
}
homeFloor.onpointermove=move
homeFloor.onpointerup=homeFloor.onpointercancel=e=>{if(drag?.id===e.pointerId){if(e.type==='pointerup'&&pick&&!valid(pick))villageAudio.pair(7);drag=null;remember()}}
actors.forEach((a,i)=>a.el.onclick=()=>{if(!edit)selectActor(i)})
function stock(){
 const grid=$('#hStock'),scroll=grid.scrollTop
 grid.replaceChildren()
 ;[...bought(),11,1,3,6,12,0,2,4,5,7,8,9,10,13].forEach(i=>{const d=catalog[i];if(!tab||tab===d.cat)grid.append(tile(i,choice===i,()=>{choice=i;villageAudio.pair(3);stock();grid.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}))})
 grid.scrollTop=scroll
 $('#hSample').src=catalog[choice].src;$('#hSample').style.filter=choice===13?'hue-rotate(255deg)':'';$('#hTitle').textContent=catalog[choice].title
 $('#hPlace').disabled=false;$('#hPlace').textContent=count(choice)>0?'배치하기':uxText[6]
}
function filter(i){
 tab=i;choice=catalog.findIndex((d,k)=>(!i||i===d.cat)&&count(k)>0)
 if(choice<0)choice=catalog.findIndex(d=>!i||d.cat===i)
 Array.from($('#hTabs').children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 $('#hStock').scrollTop=0;stock()
}
;['전체','가구','소품','벽·바닥'].forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>filter(i);$('#hTabs').append(b)
})
function closeBag(){bag.hidden=true;homeFloor.inert=bar.inert=false;$('#hBag').focus({preventScroll:true});together.check()}
$('#hBag').onclick=()=>{villageAudio.pair(1);together.clear();bag.hidden=false;homeFloor.inert=bar.inert=true;filter(0);choice=11;stock();$('#hClose').focus({preventScroll:true})}
$('#hClose').onclick=()=>{villageAudio.pair(2);closeBag()}
$('#hPlace').onclick=()=>{closeBag();placeOrFind(choice)}
$('#hEdit').onclick=begin
$('#hVillage').onclick=back
$('#hReject').onclick=()=>{rollback();render()}
$('#hAccept').onclick=()=>{if(accept()){render();hint(uxText[4])}}
$('#hTake').onclick=()=>{villageAudio.pair(6);items=items.filter(t=>t!==pick&&(!t.on||t.on!==pick.uid));pick=original=null;render();hint('가방에 돌려놓았어요')}
$('#hFlip').onclick=()=>{pick.flip=!pick.flip;render()}
$('#hCancel').onclick=cancel
$('#hSave').onclick=save
function preview(){
 $('#photoView').src=picture||catalog[6].src
 $('#photoReset').hidden=!picture
 $('#photoPut').textContent=items.some(o=>info(o).id==='photo')?'돌아가기':'액자 배치'
 $('#photoNote').textContent='사진은 이 브라우저에만 저장돼요.'
}
function showPhoto(){
 together.clear()
 frameBox.hidden=false;homeFloor.inert=bar.inert=true
 preview();$('#photoClose').focus({preventScroll:true})
}
function hidePhoto(){
 frameBox.hidden=true;bar.inert=homeFloor.inert=false;$('#hPhoto').focus({preventScroll:true});together.check()
}
$('#hPhoto').onclick=showPhoto
$('#photoClose').onclick=hidePhoto
$('#photoPut').onclick=()=>{
 hidePhoto()
 if(!items.some(o=>info(o).id==='photo'))start(12)
}
$('#photoChange').onclick=()=>$('#photoPick').click()
$('#photoPick').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 const src=URL.createObjectURL(file)
 try{
  const img=image(src);await img.decode()
  const canvas=document.createElement('canvas'),ratio=Math.min(1,920/Math.max(img.naturalWidth,img.naturalHeight))
  canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio))
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
  const data=canvas.toDataURL('image/jpeg',.86)
  localStorage.setItem(photoKey,data);picture=data;preview();render()
 }catch{$('#photoNote').textContent='사진 형식이나 브라우저 저장 공간을 확인해 주세요.'}
 finally{URL.revokeObjectURL(src)}
}
$('#photoReset').onclick=async()=>{
 if(!await gameQuestion($('#photoReset'),'이 브라우저의 액자 사진을 지우고 기본 그림으로 바꿀까요?','danger'))return
 try{localStorage.removeItem(photoKey);picture='';preview();render()}
 catch{$('#photoNote').textContent='브라우저 저장 권한을 확인해 주세요.'}
}
function visit(id){
 open();$('#hBag').click();choice=catalog.findIndex(d=>d.id===id);stock()
}
return {open,back,visit}
})()
