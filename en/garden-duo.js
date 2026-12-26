// Sprite numbers are one-based, in row order on the 4 x 5 sheet.
const gardenDuo=(()=>{
 const sequences={
  'juliet-tree':[15,16,8], 'chris-tree':[15,7,16], tulips:[9,10],
  fountain:[1,3,2], bench:[5,6,8], lamp:[2,4], fence:[1,2],
  pond:[13,15], roses:[2,11], sapling:[12,1], grass:[15,16]
 }
 const rare=[17,18,19,20]
 const labels=['Holding hands','Eyes on you','A kiss','A warm hug','Side by side','Leaning on your shoulder','A gentle pat','Resting in your lap','Admiring tulips','A tulip for you','A rose for you','Watering together','Sitting by the water','Splashing around','Sitting hand in hand','Cuddling under hearts','Swept off your feet','A forehead kiss','A waltz','A bouquet for you']
 function gap(a,o,d){
  const dx=Math.max(0,Math.abs(a.x-o.x)-d.rx)/2
  const dy=Math.max(0,a.y-o.y,o.y-d.h-a.y)
  return Math.hypot(dx,dy)
 }
 function shared(actors,items,info){
  if(actors.some(a=>a.path.length))return null
  let best=null,score=Infinity
  for(const o of items){
   const d=info(o)
   if(!d.path&&!sequences[d.id])continue
   const [a,b]=actors.map(p=>gap(p,o,d))
   const cost=Math.max(a,b)+(a+b)*.25-(d.path?2:0)
   if(Math.max(a,b)<=(d.path?7:5.75)&&cost<score){best=o;score=cost}
  }
  return best
 }
 function create({root,lawn,actors,info,select,hint,available,objects,selected,settle}){
  const pair=document.createElement('div'),picker=document.createElement('div')
  pair.id='gPair';picker.id='gPairPicker'
  pair.hidden=picker.hidden=true
  pair.innerHTML='<div class="gPose" role="img"></div><button aria-label="Select Chris"></button><button aria-label="Select Juliet"></button><div class="gHearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><i>♥</i><i>♥</i></div>'
  picker.innerHTML='<button>Chris</button><span></span><button>Juliet</button>'
  lawn.append(pair);root.append(picker)
  const art=pair.firstChild,caption=picker.querySelector('span')
  let timer,current=null,number=0,index=0,previousRare=0,ready=false,generation=0
  const sprite=new Image()
  sprite.onload=()=>{ready=true;check()}
  sprite.src=url('garden-pair')
  function sync(){
   for(const row of [picker,pair])row.querySelectorAll('button').forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===selected())
    b.onclick=()=>{select(i);sync()}
   })
  }
  function clear(){
   if(current)villageAudio.endPose()
   clearTimeout(timer);generation++
   current=null
   lawn.querySelectorAll('.lsHidden').forEach(e=>e.classList.remove('lsHidden'))
   lawn.querySelectorAll('.lsFade').forEach(e=>e.classList.remove('lsFade'))
   pair.classList.remove('lsCouple');delete art.dataset.boutiqueFx;art.style.cssText='';art.replaceChildren()
   pair.hidden=picker.hidden=true
   root.classList.remove('paired')
   for(const a of actors)a.el.hidden=false
  }
  function align(){
   if(!current)return
   const d=info(current),seat=d.id==='bench'&&[5,6,8].includes(number)
   if(d.path){
    const w=d.size
    pair.style.width=w+'%';pair.style.left=Math.max(w/2,Math.min(100-w/2,current.x))+'%'
    pair.style.top=Math.min(81,current.y+1)+'%';pair.style.zIndex=Math.round(current.y*100)+5
    const props=lawn.querySelectorAll('.prop');objects().forEach((v,i)=>props[i].classList.toggle('lsFade',v.y>current.y&&v.y-current.y<info(v).width*.5&&Math.abs(v.x-current.x)<w*.35+info(v).width*.4))
    picker.classList.toggle('above',current.y>76)
    return
   }
   const factor=lawn.clientWidth/lawn.clientHeight
   const width=seat?28:([8,9,12,13,14,15,16].includes(number)?31:29)
   let x=current.x,y=current.y
   if(seat)y-=factor*(number===8?5:1.7)
   else{
    const shift={fountain:8,pond:8,lamp:3,sapling:4,tulips:6,roses:6,bench:6}
    y+=shift[d.id]||3.5
    if(d.id==='lamp')x+=current.x>50?-9:9
   }
   picker.classList.toggle('above',y>76)
   pair.style.width=width+'%'
   pair.style.left=Math.max(14,Math.min(86,x))+'%'
   pair.style.top=Math.min(81,y)+'%'
   pair.style.zIndex=Math.round(Math.max(current.y+.2,Math.min(y,81))*100)
   pair.classList.toggle('onSeat',seat)
   const nodes=lawn.querySelectorAll('.prop')
   objects().forEach((o,i)=>{
    if(!info(o).id.endsWith('-tree'))return
    nodes[i].classList.toggle('gVeil',o!==current&&o.y>y&&o.y-y<info(o).width*factor&&Math.abs(o.x-x)<info(o).width*.55)
   })
  }
  function show(n){
   number=n
   const special=n>=17;globalThis.cjGrowth?.pose('garden',n,special);villageAudio.pose('garden',n,special)
   const label=labels[n-1]
   art.setAttribute('aria-label',info(current).title+' · '+label)
   art.style.backgroundPosition=((n-1)%4)*100/3+'% '+Math.floor((n-1)/4)*25+'%'
   caption.textContent=special?'✦ '+label:label
   pair.classList.toggle('rare',special);picker.classList.toggle('rare',special)
   align()
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    art.animate([{opacity:.45},{opacity:1}],{duration:250})
    if(special)pair.lastChild.animate([{opacity:.4},{opacity:1}],{duration:500})
   }
  }
  function advance(){
   if(!current)return
   if(!available())return clear()
   const seq=sequences[info(current).id]
   if(number===seq[0]){
    if(Math.random()<.18){
     const options=rare.filter(n=>n!==previousRare)
     previousRare=options[Math.floor(Math.random()*options.length)]
     show(previousRare)
    }else show(seq[1+(index++%(seq.length-1))])
    timer=setTimeout(advance,number===3?1900:3600)
   }else{
    show(seq[0]);timer=setTimeout(advance,5500+Math.random()*4500)
   }
  }
  function shopPose(rare=false){
   const o=current,d=info(o),im=new Image(),token=++generation
   im.src=d.path+(rare?'-rare':'-base')+'.webp'
   im.decode().then(()=>{
    if(current!==o||token!==generation)return
    if(!available())return clear()
    const prop=lawn.querySelectorAll('.prop')[objects().indexOf(o)]
    if(!prop)return clear()
    prop.classList.add('lsHidden')
    pair.classList.add('lsCouple');pair.classList.remove('onSeat')
    art.style.backgroundImage='url('+im.src+')';art.style.transform=o.flip?'scaleX(-1)':''
    art.replaceChildren();loveShop.decorate(art,d,false,true)
    globalThis.cjGrowth?.pose('shopGarden',d.i,rare);villageAudio.pose('shopGarden',d.i,rare);caption.textContent=rare?'✦ '+d.rare:d.base
    art.setAttribute('aria-label',d.title+' · '+caption.textContent)
    pair.classList.toggle('rare',rare);picker.classList.toggle('rare',rare)
    align()
    function roll(){if(!current)return;if(Math.random()<.2)shopPose(true);else timer=setTimeout(roll,15000)}
    timer=setTimeout(rare?()=>shopPose(false):roll,rare?5000:afterRare?20000:15000)
    afterRare=rare
   }).catch(()=>{if(token===generation)clear()})
  }
  let afterRare=false
  function check(delay=450){
   if(!ready||current)return
   clearTimeout(timer)
   if(!available())return
   const target=shared(actors,objects(),info)
   if(!target)return
   timer=setTimeout(()=>{
    if(!available()||target!==shared(actors,objects(),info))return
    current=target;index=0
    settle(target)
    actors.forEach(a=>a.el.hidden=true)
    root.classList.add('paired')
    pair.hidden=picker.hidden=false
    hint('');sync();if(info(target).path){afterRare=false;shopPose();return}show(sequences[info(target).id][0])
    timer=setTimeout(advance,4800+Math.random()*2300)
   },delay)
  }
  return {check,clear,align,active:()=>!!current}
 }
 return {create}
})()
