'use strict'
const sandWalk=(()=>{
 const start=()=>({node:dunes.start,total:0})
 function load(s){
  const p={...start(),...s.desert}
  if(!Number.isInteger(p.node)||!dunes.mask[p.node]||!Number.isSafeInteger(p.total)||p.total<0)throw Error('Invalid trail')
  return p
 }
 function advance(actor,from,to,storage=localStorage,now=Date.now()){
  const s=journey.read(actor,storage,now),p=load(s)
  if(p.node!==from)return {error:'changed',s}
  const length=dunes.edge(from,to)
  if(!length)throw Error('Invalid step')
  s.desert={node:to,total:p.total+length}
  storage.setItem(journey.key(actor),JSON.stringify(s))
  return {s}
 }
 function commit(actor,from,to){
  const run=()=>advance(actor,from,to)
  return globalThis.navigator?.locks?navigator.locks.request(journey.key(actor),run):run()
 }
 return {advance,load,commit}
})()

function fieldControls(box,actor,returnHome){
 const [tip,stop,center,home,saved,failed,changed,tiles,rough,adjusted,walk]={
 ko:['길을 누르면 걸어가요. 지도를 끌어 살펴보세요.','멈추기','내 위치','무료 귀환','도착 · 저장 완료','저장 공간을 확인해 주세요.','다른 창에서 이동했어요.','칸','험한 길','가까운 길까지 이동해요.','이동 중'],
 en:['Tap a path to walk. Drag to look around.','Stop','Locate','Return free','Arrived · Saved','Check your browser storage.','Moved in another tab.','tiles','Rough','Walking to the nearest path.','Walking'],
 ja:['道をタップして移動。ドラッグで見渡せます。','停止','現在地','無料帰還','到着・保存済み','保存容量を確認してください。','別のタブで移動しました。','マス','険しい道','近くの道まで移動します。','移動中']
 }[document.documentElement.lang]
 const q=s=>box.querySelector(s),land=q('.dLand'),win=q('.dWindow'),note=q('.dNote')
 box.classList.add('playing')
 q('.dLayers').innerHTML='<button class="dCenter">'+center+'</button><button class="dStop">'+stop+'</button><button class="dReturn">'+home+'</button>'
 const hud=document.createElement('div')
 hud.className='dHud'
 const hero=document.createElement('img'),target=document.createElement('span'),line=document.createElementNS('http://www.w3.org/2000/svg','svg')
 line.setAttribute('viewBox','0 0 700 840')
 line.setAttribute('class','dRoute')
 const trace=document.createElementNS(line.namespaceURI,'polyline')
 line.append(trace)
 hero.className='dWalker';hero.alt=actor;hero.draggable=false;target.className='dGoal';target.hidden=true
 land.append(line,target,hero)
 box.append(hud)
 const poses={}
 for(const dir of ['left','right','front','back'])for(let i=1;i<=4;i++){
  const img=new Image();img.src='img/'+actor+'/'+dir+i+'.webp';poses[dir+i]=img
 }
 let state,node,route=[],dest=null,frame=0,closed=false,pending=false,last=0,stepsTaken=0,follow=true,clamped=false
 function place(el,n){
  const [x,y]=dunes.xy(n)
  el.style.left=x/7+'%';el.style.top=y/8.4+'%';el.style.zIndex=Math.round(y/0.84)
 }
 function focusHero(){
  const [x,y]=dunes.xy(node)
  win.scrollLeft=land.offsetWidth*x/700-win.clientWidth/2
  win.scrollTop=land.offsetHeight*y/840-win.clientHeight/2
 }
 function paint(s,dir){
  const p=sandWalk.load(s)
  state=s;node=p.node
  place(hero,node)
  hero.src=dir?poses[desertGait.pose(actor,dir,stepsTaken)].src:'img/'+actor+'/idle.webp'
  hud.textContent=journey.label(s)+'   ·   '+Math.floor(p.total/17500)+' '+tiles
 }
 function halt(msg){
  route=[];stepsTaken=0;last=0;dest=null;target.hidden=true;trace.removeAttribute('points')
  cancelAnimationFrame(frame)
  if(state)paint(state)
  note.textContent=msg
 }
 function sync(){
  if(closed||pending)return
  try{
   const s=journey.read(actor)
   if(node!==undefined&&node!==sandWalk.load(s).node){paint(s);halt(changed)}
   else if(!route.length)paint(s)
  }catch{halt(failed)}
 }
 function drawRoute(){
  trace.setAttribute('points',[node,...route].map(n=>dunes.xy(n).join(',')).join(' '))
 }
 async function tick(ms){
  if(!route.length||closed||pending)return
  const next=route[0],prev=node
  // The overview character is 47 units tall. Scale its stride to match.
  const stride=dunes.edge(prev,next)/25000
  const interval=stride*1000*desertGait.stepLength/desertGait.speed
  if(last&&ms-last<interval){frame=requestAnimationFrame(tick);return}
  last=last?Math.max(ms-16,last+interval):ms
  pending=true
  try{
   const result=await sandWalk.commit(actor,prev,next)
   if(closed)return
   if(result.error){paint(result.s);halt(changed);return}
   const [x,y]=dunes.xy(prev),[a,b]=dunes.xy(next)
   const footfall=!stepsTaken||Math.floor(stepsTaken+stride+1e-8)>Math.floor(stepsTaken+1e-8)
   stepsTaken=+(stepsTaken+stride).toFixed(6)
   hero.style.transitionDuration=interval+'ms'
   paint(result.s,b===y?(a>x?'right':'left'):(b>y?'front':'back'))
   if(footfall&&typeof villageAudio!=='undefined')villageAudio.step(13)
   if(dest===null){halt(saved);return}
   if(next===route[0])route.shift()
   else route=dunes.path(node,dest)
   if(follow)focusHero()
   if(!route.length){halt(saved);return}
   drawRoute()
   note.textContent=dunes.rough(node)?rough:clamped?adjusted:walk
   frame=requestAnimationFrame(tick)
  }catch{halt(failed)}finally{pending=false}
 }
 let press=null
 win.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]})
 win.addEventListener('pointermove',e=>{if(press&&Math.hypot(press[0]-e.clientX,press[1]-e.clientY)>6){press=null;follow=false}})
 win.addEventListener('pointercancel',()=>{press=null;follow=false})
 win.addEventListener('wheel',()=>{follow=false})
 land.onclick=e=>{
  if(!press&&e.detail)return
  if(!state)sync()
  if(!state)return
  const rect=land.getBoundingClientRect()
  const obj=e.target.closest('.dSprite')
  const x=obj?parseFloat(obj.style.left)*7:(e.clientX-rect.left)*700/rect.width
  const y=obj?parseFloat(obj.style.top)*8.4:(e.clientY-rect.top)*840/rect.height
  const end=dunes.nearest(x,y),[a,b]=dunes.xy(end)
  clamped=Math.hypot(a-x,b-y)>8
  cancelAnimationFrame(frame)
  dest=end;route=dunes.path(node,end);follow=true
  if(!route.length){halt(tip);return}
  target.hidden=false;place(target,end);drawRoute()
  note.textContent=clamped?adjusted:walk
  if(!pending)frame=requestAnimationFrame(tick)
 }
 q('.dCenter').onclick=()=>{follow=true;if(state)focusHero()}
 q('.dStop').onclick=()=>halt(tip)
 q('.dReturn').onclick=returnHome
 q('.dZones').addEventListener('click',()=>{follow=false})
 q('.dZoom').addEventListener('click',()=>{follow=false})
 note.textContent=tip;sync()
 const timer=setInterval(sync,1000)
 return ()=>{closed=true;cancelAnimationFrame(frame);clearInterval(timer)}
}
