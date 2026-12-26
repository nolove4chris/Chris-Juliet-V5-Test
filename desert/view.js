'use strict'
function sandView(box,exit,actor,home){
 const [title,back,all,south,west,north,east,beasts,loot,props,zoomIn,zoomOut,tip,...assets]={
 ko:['황금빛 사막','돌아가기','전체','오아시스','협곡','유적','별빛 호수','몬스터','보물상자','소품','확대','축소','지도를 끌어보세요. 오브젝트를 누르면 이름이 보여요.','모래 슬라임','선인장 꼬마','사막 여우','황금 상자','열린 상자','수정 상자','여행자의 천막','이정표','태양의 석판'],
 en:['Golden Sands','Back','All','Oasis','Canyon','Ruins','Star Lake','Monsters','Chests','Props','Zoom in','Zoom out','Drag to look around. Tap an object for its name.','Sand Slime','Cactus Kid','Fennec Fox','Gold Chest','Open Chest','Crystal Chest','Traveler’s Tent','Signpost','Sun Tablet'],
 ja:['黄金の砂漠','戻る','全体','オアシス','峡谷','遺跡','星の湖','モンスター','宝箱','小物','拡大','縮小','地図をドラッグし、オブジェクトをタップすると名前が表示されます。','砂スライム','サボテンの子','砂漠のキツネ','黄金の宝箱','開いた宝箱','水晶の宝箱','旅人のテント','道しるべ','太陽の石板']
 }[document.documentElement.lang]
 box.classList.add('dView')
 box.innerHTML='<div class="dTop"><button class="dBack">'+back+'</button><div>'+title+'</div><div class="dZoom"><button aria-label="'+zoomOut+'">−</button><button aria-label="'+zoomIn+'">+</button></div></div><div class="dZones"></div><div class="dWindow"><div class="dLand"><img class="dBase" src="desert/terrain.webp" alt="'+title+'" draggable="false"></div></div><div class="dFoot"><div class="dNote" role="status"></div><div class="dLayers"></div></div>'
 const find=s=>box.querySelector(s),land=find('.dLand'),win=find('.dWindow'),note=find('.dNote')
 const make=(parent,label,click)=>{
  const b=document.createElement('button')
  b.textContent=label;b.onclick=click;parent.append(b);return b
 }
 const groups=[[],[],[]]
 let selected=null
 function select(node){
  selected?.classList.remove('marked')
  selected=node
  if(node)node.classList.add('marked')
  note.textContent=node?node.getAttribute('aria-label'):tip
 }
 for(const [id,type,x,y,w] of sandLayout.objects){
  const node=make(land,'',()=>select(selected===node?null:node))
  node.className='dSprite'
  node.dataset.entity=id
  node.dataset.kind=sandLayout.sprites[type]
  node.setAttribute('aria-label',assets[type])
  node.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;z-index:'+Math.round(y*10)
  const art=document.createElement('img')
  art.src='desert/'+sandLayout.sprites[type]+'.webp'
  art.draggable=false;art.alt='';node.append(art)
  groups[Math.floor(type/3)].push(node)
 }
 land.onclick=e=>{if(e.target===land)select(null)}
 const zones=[all,south,west,north,east].map((label,i)=>make(find('.dZones'),label,()=>jump(i)))
 ;[beasts,loot,props].forEach((label,i)=>{
  const b=make(find('.dLayers'),label,()=>{
   const hide=b.getAttribute('aria-pressed')==='true'
   b.setAttribute('aria-pressed',String(!hide))
   if(groups[i].includes(selected))select(null)
   groups[i].forEach(n=>n.hidden=hide)
  })
  b.setAttribute('aria-pressed','true')
 })
 let zone=0,scale=1
 function frame(x,y){
  const w=Math.min(win.clientWidth,win.clientHeight*sandLayout.ratio)*scale
  const h=w/sandLayout.ratio
  land.style.width=w+'px';land.style.height=h+'px'
  land.style.margin=Math.max(0,(win.clientHeight-h)/2)+'px auto'
  win.scrollLeft=x*w-win.clientWidth/2
  win.scrollTop=y*h-win.clientHeight/2
 }
 function jump(i){
  zone=i
  zones.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)))
  if(!actor)select(null)
  const [x,y]=sandLayout.centers[i]
  scale=i===0?1:2.35
  frame(x,y)
 }
 function zoom(delta){
  const x=land.offsetWidth>win.clientWidth?(win.scrollLeft+win.clientWidth/2)/land.offsetWidth:.5
  const y=land.offsetHeight>win.clientHeight?(win.scrollTop+win.clientHeight/2)/land.offsetHeight:.5
  scale=Math.min(4,Math.max(1,scale+delta))
  if(scale===1)return jump(0)
  frame(x,y)
 }
 find('.dZoom button').onclick=()=>zoom(-.7)
 find('.dZoom button:last-child').onclick=()=>zoom(.7)
 let drag
 win.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button===0)drag=[e.clientX,e.clientY,win.scrollLeft,win.scrollTop]}
 win.onpointermove=e=>{
  if(!drag||!(e.buttons&1))return
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  if(Math.hypot(dx,dy)>5)win.setPointerCapture(e.pointerId)
  win.scrollLeft=drag[2]-dx;win.scrollTop=drag[3]-dy
 }
 win.onpointerup=win.onpointercancel=()=>{drag=null}
 let lastWidth=win.clientWidth
 const observer=new ResizeObserver(()=>{if(lastWidth!==win.clientWidth){lastWidth=win.clientWidth;jump(zone)}})
 observer.observe(win)
 find('.dBack').onclick=()=>{cleanup?.();observer.disconnect();exit()}
 find('.dBack').focus({preventScroll:true})
 jump(0)
 const cleanup=actor?fieldControls(box,actor,()=>{find('.dBack').click();home()}):null
 return ()=>find('.dBack').click()
}
