'use strict'
// Inverse of the portrait viewport's clockwise CSS rotation.
function fieldPoint(e,rect,w,h,turned){
 const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height
 return turned?[v*w,(1-u)*h]:[u*w,v*h]
}
function fieldOrientation(host){
 const map=host.closest('#aMap')
 map?.classList.add('fieldWide')
 const orientation=window.screen?.orientation
 let active=true,owned=false
 function release(){
  if(!owned)return
  owned=false
  try{orientation.unlock()}catch{}
 }
 // Embedded players can reject a lock. The CSS layout works independently.
 if(orientation?.lock&&orientation.unlock&&window.matchMedia('(pointer:coarse)').matches){
  try{
   orientation.lock('landscape').then(()=>{owned=true;if(!active)release()}).catch(()=>{})
  }catch{}
 }
 return ()=>{active=false;release();map?.classList.remove('fieldWide')}
}
function openField(host,actor,back,home,testStart,standard=false,skyOverride=null,practice=false){
 const expeditionArt='field/calm/'+actor+'/'
 const [title,exit,locate,returnLabel,stats,intro,waiting,dropped,retry,...zones]={
  ko:['황금빛 사막','돌아가기','내 위치','마을 귀환','청크 보기','길을 탭해 이동 · 드래그로 둘러보기','불러오는 중','해제','다시 불러오는 중','오아시스','붉은 협곡','태양의 신전','별빛 호수','모래 갈림길'],
  en:['Golden Sands','Back','Locate me','Return to village','Show chunks','Tap a path to walk · Drag to look around','Loading','Released','Retrying','Oasis','Red Canyon','Sun Temple','Starlight Lake','Crossroads'],
  ja:['黄金の砂漠','戻る','現在地','村へ帰る','チャンク表示','道をタップして移動 · ドラッグで見渡す','読込中','解放','再読込中','オアシス','赤い峡谷','太陽の神殿','星の湖','砂の分かれ道']
 }[document.documentElement.lang]
 const [down,fail,simulate,monster,elite,boss]={
  ko:['쓰러졌어요. 마을로 돌아가 HP를 회복해요.','저장 공간을 확인해 주세요.','피해 테스트','일반','정예','보스'],
  en:['Defeated. Returning to the village for full HP.','Check browser storage.','Test damage','Normal','Elite','Boss'],
  ja:['倒れました。村に戻って全回復します。','空き容量を確認してください。','ダメージテスト','通常','強敵','ボス']
 }[document.documentElement.lang]
 host.classList.add('r6')
 const restoreLayout=fieldOrientation(host)
 host.innerHTML='<canvas></canvas><div class="rRow"><button class="rBack">‹</button><div class="rPlace"><img alt=""><span></span></div><button class="rGrid" aria-pressed="false">R8</button></div><div class="rHP"><b></b><progress></progress></div><div class="rInfo" hidden></div><div class="rDamage" hidden></div><div role="status" class="rHit" hidden></div><div class="rNotice"></div><div class="rRow rBottom"><button class="rFocus">◎ '+locate+'</button><button class="rHome"><img src="img/icons/village.webp" alt=""></button></div>'
 const q=s=>host.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d'),grid=q('.rGrid'),notice=q('.rNotice'),info=q('.rInfo')
 for(const [e,label] of [[canvas,title],[q('.rBack'),exit],[grid,stats],[q('.rHome'),returnLabel]]){
  e.setAttribute('aria-label',label);e.title=label
 }
 q('.rPlace img').src=expeditionArt+'idle.webp'
 const {width:W,height:H,size:S,cols,limit,plan,stream}=fieldGrid
 let frame=0,closed=false,w,h,x=0,y=0,key='',debug=false,follow=true,press=null,route=[],marker=null,pose='idle',distance=0,velocity=0,last=0
 const light=fieldLighting(skyOverride,request)
 const bridgeLayer=desertDepth()
 const waterLayer=desertWater()
 const cascade=desertCascade()
 const land=fieldPaths(),{xy}=land,X=0,Y=0
 const gate=land.nearest(6144,7776),[gx,gy]=xy(gate)
 const start=testStart?land.nearest(...testStart):-1
 let [px,py]=xy(start<0?land.nearest(6144,7920):start)
 const keep=keepScene(land,image,actor,request,message),azure=returnScene(image)
 const [entrance,toVillage,sealed]={ko:['출발 성문','마을로','무덤 안으로 이어지는 문은 굳게 닫혀 있어.'],en:['Start Gate','Village','The inner door of the tomb is sealed.'],ja:['出発の門','村へ','墓の奥へ続く扉は固く閉ざされている。']}[document.documentElement.lang]
 let ambient=0,walked=0,stillKey="",still=null
 const inMaze=()=>px<5600&&py+44<3016
 land.inside=inMaze
 land.art=[new Image(),new Image()]
 land.names={ko:['드래곤의 유적','서쪽 돌계단','타락한 왕의 성','현수교','여왕의 무덤','핏빛 강변','푸른 귀환문','원한의 오아시스','수정동굴','붉은 협곡','불탄 회랑','왕좌','황금빛 사막'],en:['Dragon Ruins','West Steps','Fallen King’s Castle','Suspension Bridge','Queen’s Tomb','Blood River','Azure Gate','Oasis of Grudges','Crystal Cave','Red Canyon','Burnt Gallery','Throne','Golden Desert'],ja:['竜の遺跡','西の石段','堕王の城','吊り橋','女王の墓','血の川','青の帰還門','怨念のオアシス','水晶洞窟','赤い峡谷','焼けた回廊','玉座','黄金の砂漠']}[document.documentElement.lang]
 land.places=[[3340,6900],[1520,4740],[3264,3160],[6330,3440],[6910,1500],[9500,1050],[10980,2350],[9500,4920],[10632,7040],[7810,3800],[6144,7780]]
 land.names.push(entrance)

 const sign=document.createElement('button')
 sign.className='rExit'
 sign.innerHTML='<img alt="" src="img/icons/village.webp"><span>'+toVillage+'</span>'
 host.append(sign)
 sign.onclick=()=>{
  if(busy||knocked||closed)return
  walkTo(gate,gx,gy)
 }
 const ferry=riverFerry(),tear=document.createElement('button')
 const [useTear,depart]={
  ko:['배신자의 눈물 사용','배 돌려보내기'],
  en:['Use Traitor’s Tear','Send the boat away'],
  ja:['裏切り者の涙を使う','舟を帰す']
 }[document.documentElement.lang]
 tear.style.cssText='position:absolute;left:max(14px,env(safe-area-inset-left));bottom:16px;padding:10px 16px;font-size:13px;z-index:20'
 tear.textContent=useTear;tear.hidden=true;host.append(tear)
 const controls=()=>[...host.children].filter(n=>n!==tear&&n!==canvas)
 let owned=false,returnedFromFerry=false
 function lockField(value){
  busy=value
  for(const node of controls())node.style.visibility=value?'hidden':''
 }
 tear.onclick=async()=>{
  if(tear.hidden||closed||knocked||blocked)return
  if(ferry.phase==='docked'){
   tear.hidden=true;ferry.leave();request();return
  }
  if(busy||!owned||Math.hypot(px-9585,py+44-1000)>280)return
  lockField(true);tear.hidden=true;route=[];pose='back2';marker=press=null;showIntro=false
  try{
   await ferry.prepare()
   await journey.useTear(actor)
   ferry.begin(Math.max(1260,840*host.clientWidth/host.clientHeight))
   follow=false;resize()
  }catch{lockField(false);message(fail)}
  request()
 }
 async function goldenReturn(){
  const wash=document.createElement('div')
  wash.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483646;background:radial-gradient(circle,#fffff4 18%,#fff1bf 60%,#ffc566)'
  document.body.append(wash)
  try{
   if(wash.animate)await wash.animate([{opacity:0,transform:'scale(1)'},{opacity:1,transform:'scale(2)'}],{duration:850,fill:'forwards'}).finished.catch(()=>{})
   finish(home)
   if(wash.animate)await wash.animate([{opacity:1},{opacity:0}],{duration:680,fill:'forwards'}).finished.catch(()=>{})
  }finally{wash.remove()}
 }
 function request(){if(!closed&&!frame)frame=requestAnimationFrame(draw)}
 function image(src){
  const img=new Image();img.onload=request;img.src=src;return img
 }
 const sprites=sandLayout.sprites.map(s=>image('desert/'+s+'.webp'))
 const paintChart=fieldChart(host,land,sprites,image,gx,gy+44,request)

 const poses={idle:image(expeditionArt+'idle.webp')}
 for(const dir of ['left','right','front','back'])for(let i=1;i<=4;i++)
  poses[dir+i]=image((dir==='back'?'img/'+actor+'/':expeditionArt)+dir+i+'.webp')
 if(!testStart)pose="back2"
 const releaseGear=adventureGear.mount(host,actor,poses,request,()=>busy||knocked||closed||blocked,sync,()=>{route=[];marker=press=null;pose="idle";velocity=distance=0;request()})
 const rollEncounter=desertBattle.meter()
 function zoneIndex(){
  const foot=py+44,inside=inMaze()
  let index=12,best=Infinity
  land.places.forEach(([a,b],i)=>{let d=Math.hypot(px-a,foot-b)
   if(d<best&&d<([930,700,720,1240,1060,810,960,1580,1120,1050,850][i])){best=d;index=i===10?13:i}})
  if(inside)index=Math.hypot(px-3264,foot-1536)<200?11:10
  return index
 }
 function fight(chosen=-1){
  if(busy||knocked||closed||blocked||!q('.gearShade').hidden)return
  route=[];marker=press=null;pose='idle';velocity=distance=0;showIntro=false
  debug=false;info.hidden=demo.hidden=tear.hidden=true;grid.setAttribute('aria-pressed','false')
  lockField(true)
  desertBattle.open(host,actor,dead=>{
   lockField(false)
   if(dead){finish(home);return}
   sync();last=performance.now();request()
  },zoneIndex(),chosen,()=>light.sample(performance.now()).night).catch(()=>message(fail))
 }
 const place=document.createElement('span')
 place.className='fieldLocation';place.hidden=true;host.append(place)
 const haunt=()=>practice||desertClock.canHaunt()
 const memory=new Map()
 const storyStore=practice?{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}:localStorage
 if(practice){
  const state=journey.read(actor,storyStore)
  state.armor='dragon';state.items.dragon=1;state.items.potion=4
  state.weapon=actor==='chris'?'sword':'bow';state.items[state.weapon]=1
  state.learned=['fire','heal','slash']
  storyStore.setItem(journey.key(actor),JSON.stringify(state))
  q('.gearOpen').hidden=grid.hidden=true
 }
 let cleared={},entered=null,equipped=false
 const shore=()=>!cleared[2]&&Math.hypot(px-9750,py+44-5460)<380&&haunt()
 function offerStory(){
  const zone=zoneIndex(),a=[0,7,11,8].indexOf(zone)
  const free=!busy&&!blocked&&!knocked&&!debug&&ferry.phase==='idle'&&!host.classList.contains('atlasOpen')&&q('.gearShade').hidden
  place.hidden=a<0||!free
  if(!place.hidden&&place.dataset.area!==String(a)){
   place.dataset.area=a
   place.textContent=land.names[zone]
  }
  // A landmark is a label only. Enter the encounter at the centre of the site.
  const radius=[385,0,200,370][a]
  if(!radius||practice){entered=null;return}
  const [cx,cy]=a===2?[3264,1536]:land.places[zone]
  const d=Math.hypot(px-cx,py+44-cy)
  if(d>radius+55)entered=null
  if(!free||route.length||d>radius||entered===a)return
  const r=desertStory.route(a,actor)
  if(cleared[r]||a===0&&!equipped)return
  entered=a
  startStory(r)
 }
 function playScene(){
  route=[];marker=press=null;pose='idle';velocity=distance=0;showIntro=false
  const scene=journey.read(actor,storyStore).scene
  const overlay=scene?.r===2&&scene.phase==='start'&&!scene.i
  const frozen=overlay?controls().filter(n=>!n.inert):[]
  if(overlay){busy=true;frozen.forEach(n=>n.inert=true)}
  else{tear.hidden=true;lockField(true)}
  storyPlayer(host,actor,storyStore,haunt,()=>{
   frozen.forEach(n=>n.inert=false)
   lockField(false);releaseGear.refresh();sync();last=performance.now();request()
  },false,true)
 }
 async function startStory(r){
  if(busy||closed||blocked||!q('.gearShade').hidden)return
  busy=true
  try{
   const started=await journey.locked(actor,()=>{
    const state=journey.read(actor,storyStore)
    if(!desertStory.begin(state,r,actor,haunt()))return false
    if(r===2&&state.questions>=2)desertStory.step(state,actor,'yes',haunt())
    storyStore.setItem(journey.key(actor),JSON.stringify(state))
    return !!state.scene
   })
   busy=false
   if(started)playScene()
   else sync()
  }catch{lockField(false);message(fail)}
  request()
 }
 let resumeFight=true
 const life=q('.rHP'),flash=q('.rHit'),demo=q('.rDamage')
 let busy=false,knocked=false,hitTimer,lossTimer
 function paintHP(s){
  life.querySelector('b').textContent=journey.label(s)
  life.querySelector('progress').max=s?.max||1
  life.querySelector('progress').value=s?.hp||0
 }
 function sync(){
  try{const state=journey.read(actor,storyStore);equipped=state.armor==='dragon';cleared=state.storyWins||{};owned=state.items.tear>0;paintHP(state)}catch{owned=false;paintHP(null);message(fail)}
 }
 function message(text){
  clearTimeout(hitTimer);flash.hidden=false;flash.textContent=text
  hitTimer=setTimeout(()=>{flash.hidden=true},1300)
 }
 async function encounter(k,kind='physical'){
  if(closed||busy||knocked)return
  busy=true;route=[];pose='idle';marker=null
  try{
   const {s,lost,defeated}=await journey.run(actor,0,k,kind)
   if(closed)return
   paintHP(s)
   if(defeated){
    knocked=true;clearTimeout(hitTimer)
    paintHP({...s,hp:0});host.classList.add('rDown')
    flash.hidden=false;flash.textContent=down
    lossTimer=setTimeout(()=>finish(home),1700)
   }else{
    message('−'+lost+' HP')
   }
  }catch{message(fail)}
  finally{busy=false;request()}
 }
 demo.textContent=simulate
 const modes={ko:['물리','마법'],en:['Physical','Magic'],ja:['物理','魔法']}[document.documentElement.lang]
 const mode=document.createElement('button')
 let magical=false
 mode.textContent=modes[0]
 mode.onclick=()=>{magical=!magical;mode.textContent=modes[+magical]}
 demo.append(mode)
 const trial=document.createElement('button')
 trial.textContent={ko:'전투',en:'Battle',ja:'戦闘'}[document.documentElement.lang]
 const choice=document.createElement('select')
 choice.setAttribute('aria-label',trial.textContent)
 const local={ko:'지역 랜덤',en:'Local random',ja:'地域ランダム'}[document.documentElement.lang]
 ;[local,...desertBattle.names()].forEach((name,i)=>choice.add(new Option(name,String(i-1))))
 trial.onclick=()=>fight(Number(choice.value));demo.append(choice,trial)
 ;[monster,elite,boss].forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>encounter(i+2,magical?'magic':'physical')
  demo.append(b)
 })
 const storageChanged=e=>{if(!knocked&&(!e.key||e.key===journey.key(actor)||e.key===growthEngine.key))sync()}
 window.addEventListener('storage',storageChanged)
 document.addEventListener('visibilitychange',request)
 window.addEventListener('pageshow',request)
 sync()

 const compact=(navigator.deviceMemory||4)<=4
 let mapTimer=0,blocked=true,hasFrame=false,waitSince=0,waitTimer=0,previousInside=null
 const atlasButton=q(".rAtlas")
 atlasButton.disabled=true
 const tiles=stream(async(id,signal,attempt)=>{
  const res=await fetch('field/r8/'+(id>=500?'m':'t')+(id%500)+'.webp?v=88',{signal,cache:attempt?'reload':'default'})
  if(!res.ok)throw Error(res.status)
  const blob=await res.blob()
  if(window.createImageBitmap){
   let decoded
   try{decoded=await createImageBitmap(blob)}catch{}
   if(decoded){
    if(decoded.width===1028&&decoded.height===1028)return decoded
    decoded.close();throw Error('Tile dimensions')
   }
  }
  const url=URL.createObjectURL(blob),img=new Image()
  try{img.src=url;await img.decode();if(img.naturalWidth!==1028||img.naturalHeight!==1028)throw Error("Tile dimensions");return img}finally{URL.revokeObjectURL(url)}
 },request,compact?4:8,compact?3:4)
 const online=()=>{tiles.retryFailed();request()}
 window.addEventListener("online",online)
 let density,camX,camY,settling=false
 const baseZoom=.375,actorSpan=99*2
 let zoom=baseZoom
 const snapX=n=>Math.round(n*density.sx)/density.sx
 const snapY=n=>Math.round(n*density.sy)/density.sy
 // Round shared edges once, including on devices with fractional pixel ratios.
 function texture(img,a,b,size,src){
  const left=snapX(a),top=snapY(b)
  const dw=snapX(a+size)-left,dh=snapY(b+size)-top
  if(src)ctx.drawImage(img,...src,left,top,dw,dh)
  else ctx.drawImage(img,left,top,dw,dh)
 }
 function moveCamera(a,b){
  const west=Math.min(610,w/2+64),south=Math.max(8060,8336-h/2+38)
  camX=limit(Math.max(0,west-w/2),Math.min(W-w,11670-w/2),a)
  camY=limit(Math.max(0,290-h/2),Math.min(8420-h,south-h/2),b)
  x=snapX(camX);y=snapY(camY)
 }
 const portrait=window.matchMedia('(orientation:portrait)')
 function localPoint(e){return fieldPoint(e,canvas.getBoundingClientRect(),w,h,portrait.matches)}
 function resize(){
  press=null
  const centerX=x+w/2,centerY=y+h/2
  w=Math.min(W,Math.max(1,host.clientWidth));h=Math.min(H,Math.max(1,host.clientHeight))
  const previousW=canvas.width,previousH=canvas.height
  density=fieldDensity.apply(canvas,ctx,w,h,standard)
  if(previousW!==canvas.width||previousH!==canvas.height)hasFrame=false
  blocked=true
  zoom=ferry.phase!=="idle"?Math.min(w/1260,h/840):baseZoom*Math.max(1,w/1024,h/480);w/=zoom;h/=zoom
  density.sx*=zoom;density.sy*=zoom
  ctx.setTransform(density.sx,0,0,density.sy,0,0)
  key=''
  if(ferry.phase!=="idle")moveCamera(9586-w/2,Math.max(0,Math.max(740,py+95-h/2)-h/2))
  else if(follow)camX=camY=undefined
  else moveCamera(centerX-w/2,centerY-h/2)
  request()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host)
 let facing='',candidate='',held=0
 function step(dt){
  if(!route.length){velocity=distance=0;return}
  const [endX,endY]=xy(route[route.length-1])
  const remaining=route.length===1?Math.hypot(endX-px,endY-py):Infinity
  const motion=fieldAdvance(velocity,remaining,Math.max(0,dt),baseZoom)
  velocity=motion.speed
  const [lx,ly]=xy(route[0])
  let fx=lx,fy=ly
  for(let i=1;i<route.length&&Math.hypot(fx-px,fy-py)<52;i++)[fx,fy]=xy(route[i])
  const dir=fieldFacing(facing,fx-px,fy-py)
  if(dir!==candidate){candidate=dir;held=0}
  held+=dt
  if(!facing||held>=.11&&Math.hypot(endX-px,endY-py)>26)facing=dir
  let left=motion.travel
  while(left>0&&route.length){
   const [a,b]=xy(route[0]),dx=a-px,dy=b-py,len=Math.hypot(dx,dy)
   const part=Math.min(left,len)
   walked+=part;distance+=part/motion.scale;left-=part
   pose=desertGait.pose(actor,facing,distance/desertGait.stepLength)
   if(part===len){px=a;py=b;route.shift()}
   else{px+=dx*part/len;py+=dy*part/len}
  }
  if(!route.length){pose='idle';velocity=distance=0}
 }
 function draw(ms){
  frame=0
  if(host.classList.contains('atlasOpen')||busy&&q(".duel,.cinema")){last=ms;return}
  if(resumeFight&&!blocked&&!busy){
   resumeFight=false
   try{const record=journey.read(actor,storyStore);if(record.scene){playScene();return}else if(record.duel)fight()}catch{message(fail)}
  }
  const beforeWalk=walked
  const moving=route.length>0
  const elapsedScene=blocked||document.hidden?0:Math.max(0,Math.min(1,(ms-last)/1000))
  const dt=blocked?0:Math.max(0,Math.min(.10,(ms-last)/1000))
  last=ms

  // Integrate at bounded intervals even on slower phones.
  for(let left=dt;left>0;left-=1/120)step(Math.min(left,1/120))
  settling=false
  if(moving&&!blocked&&!busy&&!knocked&&!practice){
   if(azure.enter(px,py+44)){
    busy=true;route=[];pose='idle';marker=null;press=null
    azure.ask(host,async ok=>{
     try{if(ok){await journey.returnGate(actor,walked);await goldenReturn()}}
     catch{message(fail)}
     finally{busy=false;request()}
    })
   }
   else if(Math.abs(px-gx)<=39&&Math.abs(py-gy)<=14)goHome()
   else if(rollEncounter(walked-beforeWalk,document.hidden||Math.hypot(px-gx,py-gy)<420||
     Math.hypot(px-10980,py-2306)<350||Math.hypot(px-9585,py+44-1000)<340))fight()
  }
  if(busy&&q(".duel,.cinema"))return
  if(follow&&!key&&testStart&&!returnedFromFerry){for(const [id,a,b] of [["blue",10980,2290],["portal",6890,1420],["crown",6890,390],["fire",3264,1530],["gem",10632,7000],["waterfall",9600,3980],["tide",9820,5350],["pier",9820,790],["rapids",9080,409],["downstream",10920,426]])if(testStart===r8Spots[id]){follow=false;moveCamera(a-w/2,b-h/2)}}
  if(follow){
   const t=fieldTracking(camX,camY,px-w/2,py-h/2,dt,w,h)
   const oldX=x,oldY=y;moveCamera(t.x,t.y)
   settling=t.moving&&(oldX!==x||oldY!==y||Math.hypot(t.x-camX,t.y-camY)<1)
  }
  const inside=inMaze()
  const atGate=Math.abs(px-3264)<420&&Math.abs(py+44-3016)<350
  const goal=route.length?xy(route[0]):[px,py]
  const {needed:ids,order}=plan(x,y,w,h,goal[0]-px,goal[1]-py,inside,atGate,compact?5:9)
  const sig=order.join(',')
  if(sig!==key){tiles.set(order);key=sig}
  const ready=ids.filter(id=>tiles.active.get(id)?.asset).length
  // Never composite the overview into the field. Hold the last complete
  // frame and stop simulation while a newly visible tile is unavailable.
  if(ready!==ids.length){
   if(!blocked||!waitSince){
    waitSince=ms
    clearTimeout(waitTimer);waitTimer=setTimeout(request,155)
   }
   blocked=true
   const failed=ids.some(id=>tiles.active.get(id)?.state==='error')
   notice.textContent=(failed?retry:waiting)+' · '+ready+'/'+ids.length
   notice.hidden=hasFrame&&!failed&&ms-waitSince<145
   if(!hasFrame){sign.hidden=true;ctx.fillStyle='#f6ce87';ctx.fillRect(0,0,w,h)}
   return
  }
  clearTimeout(waitTimer);waitSince=0;blocked=false;hasFrame=true
  if(previousInside!==inside){
   previousInside=inside
   atlasButton.disabled=!land.art[+inside].naturalWidth
   const overview=land.art[+inside]
   if(!overview.src){
    atlasButton.disabled=true
    overview.onload=()=>{if(land.art[+inMaze()]===overview)atlasButton.disabled=false;request()}
    overview.onerror=()=>{if(!closed)mapTimer=setTimeout(()=>{overview.removeAttribute('src');previousInside=null;request()},3000)}
    overview.src='field/r8/'+(inside?'inside':'world')+'.webp'
   }
  }
  sign.style.left=(gx-x)*zoom+'px'
  sign.style.top=Math.max(62,(gy-y+44)*zoom)+'px'
  if(ferry.phase!=="idle"){
   ferry.advance(elapsedScene)
   if(ferry.phase==="idle"){lockField(false);returnedFromFerry=true;tear.textContent=useTear;follow=true;pose="idle";resize();return}
   tear.hidden=ferry.phase!=="docked"
   if(!tear.hidden)tear.textContent=depart
  }else tear.hidden=practice||!owned||busy||knocked||inside||Math.hypot(px-9585,py+44-1000)>280||Math.abs(x+w/2-9585)>w/2||y+h<920||y>1120
  sign.hidden=inMaze()||busy||knocked||gx<x-75||gx>x+w+75||gy<y-60||gy>y+h
  ctx.imageSmoothingQuality='low'
  const cacheWater=!inside&&!moving&&!settling&&x+w>8000&&(y<1120||y+h>3500&&y<5530&&x<11400)
  const frameKey=[x,y,w,h,canvas.width,canvas.height].join(",")
  if(cacheWater&&stillKey===frameKey){ctx.save();ctx.resetTransform();ctx.drawImage(still,0,0);ctx.restore()}else{
  for(const id of ids){
   const i=id%500
   texture(tiles.active.get(id).asset,i%cols*S-x,Math.floor(i/cols)*S-y,S,[2,2,1024,1024])
  }
  if(cacheWater){
   still??=document.createElement("canvas")
   if(still.width!==canvas.width||still.height!==canvas.height){still.width=canvas.width;still.height=canvas.height}
   still.getContext("2d").drawImage(canvas,0,0);stillKey=frameKey
  }
  }
  if(!inside)waterLayer(ctx,x,y,w,h,ms)
  if(!inside)cascade(ctx,x,y,w,h,ms)
  const {values,night,changing}=light.sample(ms)
  desertLightPass(ctx,x,y,w,h,ms,inside,values,ferry.flame)
  const bridge=!inside&&bridgeLayer(ctx,x,y,w,h,ms/1000,px,py+44,moving,actorSpan)
  const active=fieldLife(ctx,x,y,w,h,ms,inside,keep.bits(),px,py+44,moving,land,night,ferry.flame,shore())
  ferry.paint(ctx,x,y,w,h,ms)
  if(marker){
   const elapsed=(ms-marker.time)/650
   if(elapsed>=1)marker=null
   else{
    ctx.save();ctx.globalAlpha=1-elapsed;ctx.strokeStyle='white';ctx.lineWidth=2;ctx.shadowColor='#9b4b08';ctx.shadowBlur=3
    ctx.beginPath();ctx.ellipse(marker.x-x,marker.y-y,14+12*elapsed,8+7*elapsed,0,0,Math.PI*2);ctx.stroke();ctx.restore()
   }
  }
  if(!standard)ctx.imageSmoothingQuality='high'
  const foot=py+44,kind=land.mask[land.node(px,foot)]
  const hidden=kind===4&&(px<8220||px>9370)
  const wet=kind===4||kind===5&&py<5530
  const scene=[]
  if(!hidden)scene.push({id:-1,a:px,b:foot+(bridge?.dy||0),span:actorSpan})
  for(const {id,a,b,span} of scene.sort((a,b)=>a.b-b.b)){
   const img=id<0?(poses[pose]?.naturalWidth?poses[pose]:poses.idle):sprites[id]
   if(!img.naturalWidth)continue
   const high=span*img.naturalHeight/img.naturalWidth,cut=wet&&id<0?12:0
   const clipped=(!inside&&(oasisRidge(ctx,x,y,a,b)||desertCover(ctx,x,y,a,b)))||profileCover(ctx,x,y,a,b,inside)
   ctx.fillStyle='#602c1550';ctx.beginPath();ctx.ellipse(a-x,b-y-3,span*.3,span*.07,0,0,Math.PI*2);ctx.fill()
   ctx.save()
   if(ferry.phase!=="idle"){ctx.shadowColor="#ffdd97";ctx.shadowBlur=7*density.sx}
   ctx.drawImage(img,0,0,img.width,img.height*(1-cut/high),snapX(a-x-span/2),snapY(b-y-high),span,high-cut)
   ctx.restore()
   if(clipped)ctx.restore()
  }
  bridge?.paint?.()
  const index=zoneIndex()
  const zone=land.names[index]
  if(q('.rPlace span').textContent!==zone)q('.rPlace span').textContent=zone
  if(ferry.phase==="idle")paintChart(px,foot)
  if(debug){
   ctx.font='bold 13px monospace';ctx.strokeStyle='#fff8b5';ctx.lineWidth=2
   for(const raw of ids){
    const id=raw%500,a=id%cols*S+X-x,b=Math.floor(id/cols)*S+Y-y
    ctx.strokeRect(a,b,S,S)
    const tx=Math.max(a,0),ty=Math.max(b,111)
    if(tx+46<a+S&&ty+28<b+S){
     ctx.fillStyle='#432017c9';ctx.fillRect(tx+4,ty+4,40,20)
     ctx.fillStyle='white';ctx.fillText((raw>=500?'m':'t')+id,tx+7,ty+18)
    }
   }
   info.textContent=baseZoom+'× · '+canvas.width+'×'+canvas.height+' · '+ready+'/'+ids.length+' · '+dropped+' '+tiles.evicted+' · '+Math.round(px-X)+', '+Math.round(py+44-Y)
  }
  offerStory();notice.textContent=intro
  notice.hidden=!showIntro||!place.hidden
  clearTimeout(ambient)
  if(resumeFight||ferry.phase!=="idle"||route.length||marker||settling)request()
  else if(cacheWater||(!inside&&x+w>=9240&&x<=9960&&y+h>=3710&&y<=4220))request()
  else if(active||bridge||changing)ambient=setTimeout(request,24)
 }
 let showIntro=true
 const timer=setTimeout(()=>{showIntro=false;request()},3600)
 canvas.onpointerdown=e=>{
  if(press||busy||knocked||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  const [u,v]=localPoint(e)
  press={id:e.pointerId,x:u,y:v,a:x,b:y,drag:false}
 }
 canvas.onpointermove=e=>{
  if(press?.id!==e.pointerId)return
  const [u,v]=localPoint(e)
  const dx=u-press.x,dy=v-press.y
  if(press.drag||Math.hypot(dx,dy)>7){
   press.drag=true;follow=false;moveCamera(press.a-dx,press.b-dy);request()
  }
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(press?.id===e.pointerId)press=null}
 canvas.onpointerup=e=>{
  if(press?.id!==e.pointerId)return
  const drag=press.drag;press=null
  if(drag||knocked||busy||blocked)return
  const [u,v]=localPoint(e),a=x+u,b=y+v
  if(!debug&&ferry.phase==='idle'&&shore()&&Math.hypot((a-9780)/146,(b-5260)/82)<=1){
   route=[];marker=null;pose='idle';velocity=distance=0
   startStory(2);return
  }
  if(Math.hypot(px-6900,py+44-1480)<190&&Math.abs(a-6900)<150&&b<1500){message(sealed);return}
  if(!practice&&inMaze()&&keep.interact(a,b,px,py+44)){route=[];marker=null;pose='idle';request();return}
  if(Math.abs(a-px)<26&&Math.abs(b-py)<45){route=[];pose='idle';marker=null;request();return}
  const target=Math.abs(a-gx)<72&&Math.abs(b-gy)<109?gate:land.nearest(a,b,(a>8400&&a<9280&&b>1100&&b<1500)?154:132)
  if(target>=0&&Math.hypot(xy(target)[0]-a,xy(target)[1]+44-b)<155)walkTo(target,a,b)
 }
 function walkTo(target,a,b){
  if(!route.length){facing=candidate='';held=velocity=distance=0;last=performance.now()}
  const next=land.walkRoute(px,py,target)
  if(!next.length)return

  route=next
  marker={x:a,y:b,time:performance.now()};follow=true;request()
 }
 grid.onclick=()=>{debug=!debug;info.hidden=demo.hidden=!debug;grid.setAttribute('aria-pressed',String(debug));showIntro=false;request()}
 q('.rFocus').onclick=()=>{follow=true;request()}
 function finish(fn){
  if(closed)return
  window.removeEventListener('storage',storageChanged)
  document.removeEventListener('visibilitychange',request)
  window.removeEventListener('pageshow',request)
  window.removeEventListener("online",online);clearTimeout(waitTimer);clearTimeout(mapTimer)
  clearTimeout(hitTimer);clearTimeout(lossTimer)

  closed=true;releaseGear();light.close();clearTimeout(ambient);clearTimeout(timer);observer.disconnect();stopDensity();cancelAnimationFrame(frame);tiles.close();waterLayer.release();cascade.release();if(still)still.width=1;canvas.width=canvas.height=1
  host.replaceChildren();host.classList.remove('r6','chartSmall','atlasOpen');restoreLayout();fn()
 }
 async function goHome(){
  if(busy||knocked)return
  busy=true;route=[];pose="idle";marker=null
  try{if(!practice)await journey.rest(actor);finish(home)}catch{message(fail)}finally{busy=false;request()}
 }
 q('.rHome').onclick=goHome
 q('.rBack').onclick=()=>{if(!knocked&&!busy)finish(back)}
 const stopDensity=fieldDensity.watch(resize)
 q('.rBack').focus({preventScroll:true})
 return ()=>{if(!busy&&!knocked)finish(back)}
}


function fieldFacing(prev,dx,dy){
 const horizontal=prev==='left'||prev==='right'
 const axis=prev?(horizontal?0.64:1.55):.98
 if(!dx&&!dy)return prev||'front'
 return Math.abs(dx)>=Math.abs(dy)*axis?(dx>0?'right':'left'):(dy>0?'front':'back')
}

// Exponential follow is independent of refresh rate. Keep fractional coordinates
// until rendering, otherwise subpixel easing stalls before reaching the target.
function fieldTracking(x,y,tx,ty,dt,w,h){
 const gap=Math.hypot(tx-x,ty-y)
 if(!Number.isFinite(gap)||gap<.25||gap>Math.max(w,h)*1.2)return {x:tx,y:ty,moving:false}
 const blend=-Math.expm1(-dt/(gap>90?.085:.155))
 return {x:x+(tx-x)*blend,y:y+(ty-y)*blend,moving:true}
}

// Keep gait velocity and animation distance in the original 0.75x camera units.
// Only travel along the path and journey totals use world units.
function fieldAdvance(velocity,remaining,dt,baseZoom){
 const scale=.75/baseZoom
 const motion=desertGait.advance(velocity,remaining/scale,dt)
 return {speed:motion.speed,travel:motion.travel*scale,scale}
}

// Clip the actor and shadow against the near ridge, using the shore grid's
// reference frame. Feet south of the ridge are in front of it.
function oasisRidge(ctx,x,y,px,foot){
 const u=(px-10240)/1.6,v=(foot-4608)/1.6
 if(u<380||u>885||v<285||v>440)return
 ctx.save()
 ctx.translate(10240-x,4608-y)
 ctx.scale(1.6,1.6)
 const outline=new Path2D('M470 455 L500 391 519 357 543 348 569 342 583 327 600 321 661 305 685 301 696 304 742 373 761 366 791 381 820 424 812 431 795 431 799 455 Z')
 outline.rect(150,-160,1100,900)
 ctx.clip(outline,'evenodd')
 ctx.scale(1/1.6,1/1.6)
 ctx.translate(x-10240,y-4608)
 return true
}

// Silhouettes traced in half-resolution tile coordinates. Clip only the
// avatar pass, keeping the live backdrop and particles intact.
function desertCover(c,x,y,px,foot){
 let saved=false
 function cover(ox,oy,left,right,top,base,d){
  const u=(px-ox)/2,v=(foot-oy)/2
  if(u<left-51||u>right+51||v<top-10||v>=base)return
  if(!saved){c.save();saved=true}
  c.translate(ox-x,oy-y);c.scale(2,2)
  const shape=new Path2D(d)
  shape.rect(-256,-512,1800,1800)
  c.clip(shape,'evenodd')
  c.scale(.5,.5);c.translate(x-ox,y-oy)
 }
 if(px<2400&&foot>7300){
  cover(512,7360,176,813,140,336,'M176 198 L250 198 Q278 183 300 220 L337 211 351 218 365 248 405 255 430 278 449 269 475 232 505 210 575 187 Q632 119 696 146 L730 168 755 209 782 202 813 213 814 335 176 335Z')
 }
 if(px>8450&&px<9230){
  cover(8000,1008,325,555,93,263,'M381 261 Q445 216 400 174 L390 170 369 172 356 178 350 175 361 168 325 166 331 161 348 161 330 144 340 146 359 161 379 158 405 165 395 140 382 130 358 122 347 106 360 116 377 120 368 94 378 108 384 122 399 130 410 117 413 105 408 94 418 103 427 94 424 108 415 121 405 137 411 155 418 167 431 139 452 131 464 116 464 100 471 115 484 101 481 116 464 132 443 144 430 170 443 187 466 175 476 152 486 139 483 152 502 138 501 147 483 161 477 175 506 171 534 150 525 165 554 152 551 160 522 178 542 181 531 188 505 181 480 188 464 211 Q457 235 502 257Z')
 }
 if(px<2180&&foot>4000&&foot<5380){
  for(const [a,b] of [[217,48],[424,128],[81,273],[309,328]]){
   cover(1000+2*a,4160+2*b,-45,45,0,172,'M0 0 L8 14 Q31 40 18 48 L18 61 42 72 42 162 -44 162 -44 76 -19 62 -19 49 Q-31 36 -7 14Z')
  }
 }
 return saved
}

// Use the same world-space outline for both character and shadow.
function profileCover(c,x,y,px,foot,inside){
 let saved=false
 function subtract(shape){
  if(!saved){c.save();saved=true}
  shape.rect(px-x-120,foot-y-440,240,480)
  c.clip(shape,'evenodd')
 }
 if(inside){
  for(const {a,b} of R8.loot){
   if(Math.abs(a-px)>154||foot>=b||foot<b-92)continue
   const p=new Path2D(),u=a-x,v=b-y
   p.moveTo(u-44,v);p.lineTo(u-44,v-54)
   p.quadraticCurveTo(u,v-88,u+44,v-54)
   p.lineTo(u+44,v);p.closePath();subtract(p)
  }
 }else for(const [name,left,base,,,edge] of terrainProfiles){
  if(foot>=base||foot<base-520||px<left-108||px>left+edge.length*4+108)continue
  if(name==='sign'){
   // Leave the spaces under both arrows open.
   if(Math.abs(px-6296)>190)continue
   const sign=new Path2D()
   sign.moveTo(6280-x,7860-y)
   for(const [a,b] of [[6280,7779],[6254,7782],[6231,7766],[6258,7747],[6284,7749],[6284,7733],[6266,7735],[6294,7710],[6315,7716],[6314,7776],[6342,7769],[6368,7786],[6342,7808],[6308,7804],[6308,7860]])sign.lineTo(a-x,b-y)
   sign.closePath();subtract(sign);continue
  }
  const lo=Math.max(0,Math.floor((px-110-left)/4)),hi=Math.min(edge.length-1,Math.ceil((px+110-left)/4))
  if(lo>=hi)continue
  const p=new Path2D()
  p.moveTo(left+lo*4-x,base-y)
  for(let i=lo;i<=hi;i++)p.lineTo(left+i*4-x,edge[i]-y)
  p.lineTo(left+hi*4-x,base-y);p.closePath();subtract(p)
 }
 return saved
}
