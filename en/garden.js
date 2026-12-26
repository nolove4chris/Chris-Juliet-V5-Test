const gardenRoom=(()=>{
const root=$('#loveGarden'), lawn=$('#lawn'), bag=$('#gModal'), bar=$('#gBar'), tools=$('#gTools'),controls=$('#gControls')
const key='cj.test.v5.garden.1'
const catalog=[
 ['juliet-tree','Cherry tree',1,2,36,9,4],['chris-tree','Wisteria',1,1,30,8,4],['tulips','Tulip bed',1,5,19,8,4],
 ['fountain','Fountain',3,1,25,11,5],['bench','Wooden bench',2,3,25,11,4],['lamp','Lamppost',2,3,10,3,2],
 ['fence','White fence',2,4,20,9,2],['pond','Lotus pond',3,1,26,12,7],['roses','Rosebush',1,4,17,7,3],
 ['sapling','Sapling',1,3,11,4,2],['grass','Wildflowers',1,5,14,5,2]
].map(([id,title,cat,total,width,rx,h])=>({id,title,cat,total,width,rx,h,src:url('outside/'+id)}))
const extras=loveShop.types('garden')
catalog.push(...extras)
const bought=()=>extras.filter(d=>d.total).map(d=>catalog.indexOf(d))
const info=o=>catalog[o.type]
const defaults=[{type:9,x:46,y:42},{type:2,x:22,y:50}]
let saved,items,edit=false,pick=null,original=null,water=false,actor,frame,last,drag,tab,choice,hintTimer,tip='',baseline
const actors=['chris','juliet'].map((name,i)=>({name,el:$(i?'#gJuliet':'#gChris'),path:[]}))
const duo=gardenDuo.create({root,lawn,actors,info,select:selectActor,hint,settle,objects:()=>items,
 selected:()=>actor,available:()=>!root.hidden&&!edit&&!water&&bag.hidden&&!document.hidden})
let resumeDelay=450
function hint(s,delay=3200){
 clearTimeout(hintTimer);$('#gHint').textContent=s
 if(delay)hintTimer=setTimeout(()=>$('#gHint').textContent=tip,delay)
}
function inside(x,y){return Math.pow(Math.abs((x-46)/40),2.65)+Math.pow(Math.abs((y-53)/25),2.65)<=1}
function valid(o){
 const {rx,h,width}=info(o)
 if(o.x-width/2<1||o.x+width/2>99)return false
 for(const x of [o.x-rx,o.x+rx])for(const y of [o.y,o.y-h])if(!inside(x,y))return false
 return !items.some(p=>p!==o&&Math.abs(o.x-p.x)<rx+info(p).rx&&o.y>p.y-info(p).h&&p.y>o.y-h)
}
function free(x,y){
 return inside(x,y)&&!items.some(o=>Math.abs(o.x-x)<info(o).rx+1&&y<=o.y+1&&y>=o.y-info(o).h-1)
}
const dist=(a,b)=>Math.hypot((a.x-b.x)/2,a.y-b.y)
function nearest(pos,test){
 let best=null,d=Infinity
 for(let y=28;y<=78;y++)for(let x=6;x<=86;x+=2){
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
// Use the feet and the base of each prop as the shared sort origin.
function reveal(){
 if(edit||root.hidden)return
 const scale=lawn.clientWidth/lawn.clientHeight
 const nodes=$('#gardenItems').children
 items.forEach((o,i)=>{
  const d=info(o)
  if(!d.path&&d.id!=='chris-tree'&&d.id!=='juliet-tree')return
  const h=d.width*.94*scale
  const behind=actors.some(a=>{
   const dy=o.y-a.y
   return dy>0 && dy+5<h && Math.abs(o.x-a.x)<d.width*.41
  })
  nodes[i].classList.toggle('gVeil',behind)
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
function tick(t){
 const step=Math.max(0,Math.min(3,(t-last)*.022));last=t
 let running=false
 for(const a of actors){
  if(!a.path.length)continue
  const p=a.path[0],d=dist(a,p),dx=p.x-a.x,dy=p.y-a.y
  if(d<=step){Object.assign(a,a.path.shift())}
  else{a.x+=dx*step/d;a.y+=dy*step/d}
  const dir=Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?'left':'right'):(dy<0?'back':'front')
  if(a.path.length){pose(a,dir+(1+Math.floor(t/120)%4));villageAudio.step(14);running=true}else pose(a)
 }
 reveal()
 if(running)frame=requestAnimationFrame(tick)
 else duo.check(resumeDelay)
}
// Keep the two walking sprites close to the pose when they separate.
function settle(o){
 const id=info(o).id,dy=id==='pond'||id==='fountain'?5:3
 const spots=[]
 for(const [i,a] of actors.entries()){
  const pos={x:o.x+(i?6:-6),y:o.y+dy}
  const target=nearest(pos,(x,y)=>free(x,y)&&(!i||dist({x,y},spots[0])>=5))
  if(!target||dist(target,pos)>4)return
  const path=route(a,target)
  if(path.length>32||dist(path.at(-1),target)>.1)return
  spots.push(target)
 }
 actors.forEach((a,i)=>{Object.assign(a,spots[i]);pose(a)})
}
function walk(pos){
 resumeDelay=duo.active()?2200:450
 duo.clear()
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
 }catch{saved=structuredClone(defaults);warning='Couldn’t load your saved garden.'}
 items=saved;root.hidden=false
 actors.forEach((a,i)=>{a.x=i?54:40;a.y=62})
 selectActor(Number(who==='juliet'));mode(false)
 $('#gHome').focus({preventScroll:true});hint(warning||'Move both characters near the same item',4800)
}
function back(){
 if(!bag.hidden)return closeBag()
 if(edit){cancel();return}
 if(water)return watering(false)
 duo.clear();stop();clearTimeout(hintTimer);root.hidden=true;reset(false);buildings[8].focus({preventScroll:true})
}
const changes=layoutHistory(tools,state=>{
 items=state.items;pick=items[state.index]||null;original=state.original;drag=null;render()
})
function remember(){if(edit)changes.record(items,pick,original)}
function mode(on){
 if(on)changes.reset(items)
 duo.clear()
 if(on)actors.forEach((a,i)=>{a.before={x:a.x,y:a.y};a.x=i?30:18;a.y=68})
 else actors.forEach(a=>{if(a.before){Object.assign(a,a.before);delete a.before}})
 edit=on;water=false;root.classList.remove('sprinkle');pick=original=drag=null
 $('#gWater').classList.remove('watering')
 root.classList.toggle('editing',on)
 bar.hidden=on;tools.hidden=!on
 tip=''
 $('#gCaption').textContent=on?'Decorate garden':items.length===2&&items.some(o=>o.type===9)&&items.some(o=>o.type===2)?'Our first garden':'Our garden'
 stop();render();hint(on?'Pick an item and drag it into place':'')
}
function count(type){return catalog[type].total-items.filter(o=>o.type===type).length}
function image(src){const im=document.createElement('img');im.alt='';im.src=src;return im}
labelEditor('g')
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
 el.className='gTile';el.append(image(d.src));el.setAttribute('aria-label',d.title+' '+n+'')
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
 const field=$('#gardenItems');field.replaceChildren()
 items.forEach((o,i)=>{
  const d=info(o),b=document.createElement('button')
  b.className='prop';b.dataset.kind=d.id;b.dataset.index=i;b.setAttribute('aria-label',d.title)
  b.style.width=d.width+'%';place(b,o)
  const im=image(d.src);if(o.flip)im.style.transform='scaleX(-1)'
  b.append(im);field.append(b);if(d.path){b.dataset.shop="";if(!edit)loveShop.decorate(b,d,o.flip)}
  if(!edit&&!d.path)gardenEffects.decorate(b,d.id,o.flip,i)
  if(o===pick)b.classList.add('selected')
  b.onclick=e=>{if(e.detail===0)tap(o)}
 })
 controls.hidden=!pick
 if(!edit){reveal();duo.check();return}
 $('#gName').textContent=pick?info(pick).title:'Garden decor'
 $('#gTake').hidden=!original;$('#gFlip').hidden=!pick
 const tray=$('#gTray'),offset=tray.scrollLeft
 tray.replaceChildren(...[...bought(),2,0,4,3,5,1,8,7,6,9,10].map(i=>tile(i,pick?.type===i,()=>placeOrFind(i))))
 tray.scrollLeft=offset
 if(pick)mark()
}
function mark(){
 const b=$('#gardenItems .selected'),ok=valid(pick)
 place(b,pick);b.classList.toggle('bad',!ok)
 $('#gAccept').disabled=!ok;controls.style.left=Math.min(73,Math.max(27,pick.x))+'%'
 controls.style.top=(pick.y<72?pick.y+1:pick.y-10)+'%'
}
function rollback(){
 if(!pick)return
 if(original)Object.assign(pick,original)
 else items.splice(items.indexOf(pick),1)
 pick=original=null
}
function accept(){
 if(pick&&!valid(pick)){villageAudio.pair(7);hint('Place it on an empty patch of grass');return false}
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
 if(count(type)<=0){render();hint('All placed. Select one in the garden to move it.');return}
 const p=nearest({x:46,y:54},(x,y)=>valid({type,x,y}))
 if(!p){render();hint('No space left. Put another item away first.');return}
 villageAudio.pair(3);pick={...p,type};items.push(pick);render();hint('Drag it or tap the grass')
}
async function cancel(){
 if(changes.dirty(items)){
  const result=await gameQuestion(root,editCopy[4],'layout')
  if(!result||!edit)return
  if(result===true)return save()
 }
 items=saved;mode(false);hint('Changes canceled')}
function save(){
 if(!accept())return
 try{
  if(localStorage.getItem(key)!==baseline){render();hint('The garden changed in another tab. Please re-enter.',0);return}
  const json=JSON.stringify(items);localStorage.setItem(key,json);baseline=json
 }catch{render();hint('Couldn’t save. Check your browser storage space.');return}
 if(changes.dirty(items))globalThis.cjGrowth?.action('garden');villageAudio.pair(8);saved=items;mode(false);hint('Garden saved in this browser')
}
function watering(on){
 duo.clear();reveal()
 water=on;root.classList.toggle('sprinkle',on);$('#gWater').classList.toggle('watering',on)
 tip=on?'Tap a plant to water it':''
 hint(tip,0)
 if(!on)duo.check()
}
function tap(o){
 if(edit){
  if(o!==pick){if(!accept())return;pick=o;original={...o};villageAudio.pair(5);render();hint('')}
 }else if(water){
  if(info(o).cat!==1)return hint('Choose a tree or flower')
  villageAudio.pair(9);const spark=document.createElement('span');spark.className='gSpark';spark.textContent='✧ ♥ ✧';place(spark,{x:o.x-7,y:o.y-6});spark.style.zIndex=9300
  lawn.append(spark);setTimeout(()=>spark.remove(),1500);watering(false);hint(info(o).title+' watered')
 }else if(info(o).path){
  const d=info(o),other=actors[1-actor],friend=other.path.at(-1)||other
  const aim={x:o.x+(actor?5:-5),y:o.y+2}
  const rank=p=>Math.hypot(Math.max(0,Math.abs(p.x-o.x)-d.rx)/2,Math.max(0,p.y-o.y,o.y-d.h-p.y))*4+dist(p,aim)+(dist(p,friend)<4?12:0)
  const target=route(actors[actor],{rank}).at(-1);hint(couple.names[actor]+" → "+d.title,1800)
  walk(target)
 }else walk(o)
}
function point(e){
 const r=lawn.getBoundingClientRect()
 return {x:Math.round((e.clientX-r.left)*50/r.width)*2,y:Math.round((e.clientY-r.top)*100/r.height)}
}
lawn.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('#gControls,#gPair button'))return
 const a=e.target.closest('.gActor')
 if(a&&!edit){selectActor(a===actors[0].el?0:1);return}
 const b=e.target.closest('.prop')||(edit&&!pick&&nearbyProp(e,'.prop')),o=b&&items[b.dataset.index],p=point(e)
 if(!edit){if(o)tap(o);else if(!water)walk(p);return}
 if(o){tap(o);if(o!==pick)return}
 if(!pick)return hint('Choose an item below')
 drag={id:e.pointerId,dx:o?pick.x-p.x:0,dy:o?pick.y-p.y:0}
 lawn.setPointerCapture(e.pointerId)
 if(!o)move(e)
}
function move(e){
 if(!drag||drag.id!==e.pointerId||!pick)return
 const p=point(e)
 pick.x=Math.max(6,Math.min(88,p.x+drag.dx));pick.y=Math.max(28,Math.min(78,p.y+drag.dy))
 mark()
}
lawn.onpointermove=move
lawn.onpointerup=lawn.onpointercancel=e=>{if(drag?.id===e.pointerId){if(e.type==='pointerup'&&pick&&!valid(pick))villageAudio.pair(7);drag=null;remember()}}
actors.forEach((a,i)=>a.el.onclick=()=>{if(!edit)selectActor(i)})
function stock(){
 const grid=$('#gStock'),scroll=grid.scrollTop
 grid.replaceChildren()
 ;[...bought(),0,1,2,3,4,5,6,7,8,9,10].forEach(i=>{const d=catalog[i];if(!tab||tab===d.cat)grid.append(tile(i,choice===i,()=>{choice=i;villageAudio.pair(3);stock();grid.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}))})
 grid.scrollTop=scroll
 $('#gSample').src=catalog[choice].src;$('#gTitle').textContent=catalog[choice].title
 $('#gPlace').disabled=false;$('#gPlace').textContent=count(choice)>0?'Place':uxText[6]
}
function filter(i){
 tab=i;choice=catalog.findIndex((d,k)=>(!i||i===d.cat)&&count(k)>0)
 if(choice<0)choice=catalog.findIndex(d=>!i||d.cat===i)
 Array.from($('#gTabs').children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 $('#gStock').scrollTop=0;stock()
}
;['All','Plants','Furniture','Decor'].forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>filter(i);$('#gTabs').append(b)
})
function closeBag(){bag.hidden=true;lawn.inert=bar.inert=false;$('#gBag').focus({preventScroll:true});duo.check()}
$('#gBag').onclick=()=>{villageAudio.pair(1);watering(false);bag.hidden=false;lawn.inert=bar.inert=true;filter(0);choice=4;stock();$('#gClose').focus({preventScroll:true})}
$('#gClose').onclick=()=>{villageAudio.pair(2);closeBag()}
$('#gPlace').onclick=()=>{closeBag();placeOrFind(choice)}
$('#gWater').onclick=()=>watering(!water)
$('#gEdit').onclick=begin
$('#gHome').onclick=back
$('#gReject').onclick=()=>{rollback();render()}
$('#gAccept').onclick=()=>{if(accept()){render();hint(uxText[4])}}
$('#gTake').onclick=()=>{villageAudio.pair(6);items.splice(items.indexOf(pick),1);pick=original=null;render();hint('Returned to your bag')}
$('#gFlip').onclick=()=>{pick.flip=!pick.flip;render()}
$('#gCancel').onclick=cancel
$('#gSave').onclick=save
for(let i=0;i<8;i++){const petal=document.createElement('i');petal.className='gPetal';petal.style.left=(6+i*12)+'%';petal.style.animationDelay=(-i*4.55)+'s';lawn.append(petal)}
gardenEffects.stream(lawn)
window.addEventListener('resize',()=>{if(!root.hidden){if(duo.active())duo.align();else reveal()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden)duo.clear();else duo.check()})
function visit(id){
 open();$('#gBag').click();choice=catalog.findIndex(d=>d.id===id);stock()
}
return {open,back,visit}
})()
