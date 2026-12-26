'use strict'
// 13G-4. The turn has already been committed by battle.play. This layer only
// presents the ordered, capped impacts and the actual (possibly zero) heal.
const heroArts=(()=>{
 const specs={
  chris:{hits:[1550],end:2650,line:['약속했으니까. 돌아가겠다고.','I promised I’d come back.','約束したから。必ず帰るって。']},
  juliet:{hits:[1200,1580,2050],end:3000,line:['아무리 멀어도, 찾아낼게.','No matter how far, I’ll find you.','どんなに遠くても、見つけるよ。']}
 }
 const images=new Map()
 function preload(id){
  if(!images.has(id)){
   const img=new Image()
   img.src='field/arts/'+id+'.webp'
   images.set(id,img)
   img.decode().catch(()=>images.delete(id))
  }
  return images.get(id)
 }
 let ctx,level=0
 function unlock(){
  try{
   const opt=JSON.parse(localStorage.getItem('cj.v5.sound.1')||'{}')
   level=opt.enabled===false?0:Math.min(1,Math.max(0,(opt.fx??60)/100))
   if(!level)return
   ctx??=new (window.AudioContext||window.webkitAudioContext)()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{level=0}
 }
 // Brief impact transients, routed at the existing effects level.
 function sound(bell,idx=0){
  if(!level||ctx?.state!=='running'||document.hidden)return
  const t=ctx.currentTime
  for(const partial of [1,2.71,4.17]){
   const osc=ctx.createOscillator(),vol=ctx.createGain()
   const f=(bell?[990,1320,1580][idx]:630)*partial
   osc.frequency.setValueAtTime(f,t)
   if(!bell)osc.frequency.exponentialRampToValueAtTime(70*partial,t+.16)
   vol.gain.setValueAtTime(.0001,t)
   vol.gain.exponentialRampToValueAtTime(level*.084/partial,t+.006)
   vol.gain.exponentialRampToValueAtTime(.0001,t+(bell?.54:.24))
   osc.connect(vol).connect(ctx.destination);osc.start(t);osc.stop(t+.57)
  }
 }
 const clamp=n=>Math.max(0,Math.min(1,n))
 const star='✦'
 function cuts(parent,src){
  const panel=document.createElement('div')
  panel.className='artPanel'
  parent.append(panel)
  const views=Array.from({length:4},(_,i)=>{
   const view=document.createElement('div')
   view.className='artFrame'
   view.style.backgroundImage='url("'+src+'")'
   view.style.backgroundPosition=(i%2?'99.7%':'0.3%')+' '+(i>1?'99.7%':'0.3%')
   return view
  })
  return {panel,views}
 }
 function present({box,parts,heal,brace,lethal,tick,pose,name,lang}){
  const arena=box.querySelector('.fightArena'),[hero,foe]=arena.querySelectorAll('img')
  const {actor,armor,weapon}=arena.dataset
  const j=actor==='juliet',spec=specs[actor],src=preload(actor)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const story=arena.dataset.story!=null,prev=hero.src,other=foe.src
  const nodes=[],animations=[]
  const make=(host,cls,label='',tag='div')=>{
   const n=document.createElement(tag);n.className=cls;n.textContent=label
   host.append(n);nodes.push(n);return n
  }
  const art=make(box,'heroCinema '+actor)
  const {panel,views}=cuts(art,src.src)
  make(panel,'artName',name)
  const line=make(panel,'artWords',spec.line[lang])
  line.setAttribute('role','status')
  const skip=make(art,'artSkip',['건너뛰기','Skip','スキップ'][lang]+'  ›','button')
  const rail=make(box.querySelector('section'),'artRibbon '+actor)
  const seal=make(rail,'artSeal',name)
  const echo=make(rail,'artEcho');echo.append(views[1].cloneNode(false))
  const words=make(rail,'artQuote',spec.line[lang])
  const field=make(arena,'artLight '+actor)
  make(field,'artFloor')
  const blade=make(field,'artWeapon '+(weapon||'fist'))
  const trace=make(field,'artTrace')
  const guard=brace?make(field,'artGuard','◇'):null
  const streaks=Array.from({length:j?3:1},(_,i)=>make(field,'artBolt',j?star:''))
  const hitAt=brace?65:74
  const thread=make(panel,'artThread',j?'✦　　　 ✧　　　✦':'')
  const pulse=(target,frames,ms)=>{
   if(!reduce&&target.animate)animations.push(target.animate(frames,{duration:ms,easing:'ease-out'}))
  }
  const splash=(x,y,n,cls)=>{
   const f=make(field,'artNumber '+cls,n)
   f.style.left=x+'%';f.style.top=y+'%'
   pulse(f,[{opacity:1,transform:'translate(0,0) scale(1.14)'},{opacity:1,offset:.62},{opacity:0,transform:'translate(0,-130%)'}],520)
   if(!reduce)f.style.opacity=0
  }
  const lead=1400
  let struck=0,healed=false,lastCut=-1,done=false,started=false,finale=false,clock,raf
  function land(visual){
   const i=struck++,damage=parts[i]
   tick(1,-damage)
   if(!visual)return
   sound(j,i)
   splash(hitAt+(i-1)*(j?7:0),j?30-i*7:23,'−'+damage,brace?'blocked':'')
   if(story&&!brace)pose(foe,8)
   if(guard)pulse(guard,[{scale:1.2,filter:'brightness(2)'},{scale:1}],240)
   if(!brace)pulse(foe,[{transform:'translateX(0)',filter:'brightness(2)'},{transform:'translateX(0)',filter:'brightness(1.6)',offset:j?.04:.24},{transform:'translate(9%,-4%) rotate(5deg)'},{transform:'none'}],j?270:410)
   if(reduce)return
   for(let m=0;m<12;m++){
    const theta=m*Math.PI/6+i*.14
    const spark=make(field,'artSpark',m%3?'·':star)
    spark.style.left=hitAt+'%';spark.style.top='53%'
    pulse(spark,[{opacity:1,transform:'translate(-50%,-50%)'},{opacity:0,transform:'translate(-50%,-50%) translate('+Math.cos(theta)*5+'em,'+Math.sin(theta)*3.2+'em) scale(.15)'}],280+30*(m%4))
   }
  }
  function restore(visual){
   if(!heal||healed)return
   healed=true;tick(0,heal)
   if(visual)splash(25,25,'+'+heal,'recovery')
  }
  function place(){

   // Offsets are local layout units even when the whole game is rotated.
   rail.style.top=(arena.offsetTop+arena.offsetHeight)+'px'
  }
  return new Promise(resolve=>{
   function finish(){
    if(done)return
    done=true;cancelAnimationFrame(raf)
    while(struck<parts.length)land(false)
    restore(false)
    document.removeEventListener('visibilitychange',hidden)
    window.removeEventListener('resize',place)
    for(const a of animations)a.cancel()
    for(const n of nodes)n.remove()
    hero.src=prev;hero.style.removeProperty('transform')
    if(story)pose(foe,lethal?8:0)
    else foe.src=other
    if(lethal)foe.style.opacity='0'
    box.classList.remove('playingArt')
    resolve()
   }
   function hidden(){if(document.hidden)finish()}
   skip.onclick=finish
   document.addEventListener('visibilitychange',hidden)
   window.addEventListener('resize',place)
   box.classList.add('playingArt')
   place()
   function frame(now){
    if(done)return
    if(!box.isConnected||document.hidden)return finish()
    clock??=now
    const elapsed=now-clock,t=elapsed-lead
    const cut=t<0?0:t<(j?700:600)?1:2
    if(lastCut!==cut){
     views[lastCut]?.remove()
     panel.prepend(views[cut]);lastCut=cut
     if(!reduce)pulse(views[cut],[{opacity:.5},{opacity:1}],115)
    }
    if(!src.naturalWidth)panel.classList.add('artFallback')
    else panel.classList.remove('artFallback')
    thread.hidden=cut!==1||reduce
    const live=j?1010:1090
    if(!reduce)panel.style.clipPath='inset(0 0 '+100*clamp((t-live+170)/170)+'% 0)'
    if(t>=live&&!started){
     started=true;panel.hidden=true
     hero.src='field/motion/'+actor+'-'+armor+'-'+(j?'cast':'attack')+'.webp'
     if(brace&&story)pose(foe,2)
     field.style.visibility='visible'
    }
    if(started){
     const x=j?0:clamp((t-1100)/450)
     const push=j?0:(weapon==='spear'?53:weapon==='sword'?68:82)*x*x*(1-clamp((t-1650)/560))
     if(!reduce)hero.style.transform=j?'translateY('+(-5*Math.sin(clamp((t-1010)/1400)*Math.PI))+'%)':'translateX('+push+'%)'
     // Use the painted hand in the contained SD sprite, in arena-local coordinates.
     const w=hero.offsetWidth,h=hero.offsetHeight
     const scale=Math.min(h/hero.naturalHeight,w/hero.naturalWidth)
     const paintedH=scale*hero.naturalHeight,paintedW=scale*hero.naturalWidth
     const handX=hero.offsetLeft+w*(.5+push/100)+paintedW*(j?.36:armor==='gold'?.40:.355)
     const lift=!reduce&&j?-.05*h*Math.sin(clamp((t-1010)/1400)*Math.PI):0
     const handY=hero.offsetTop+h-paintedH*(j?.62:armor==='gold'?.525:.568)+lift
     if(Number.isFinite(handX+handY)){
      blade.style.left=handX+'px';blade.style.top=handY+'px'
      blade.style.width=Math.min(arena.offsetWidth*.205,paintedH*(weapon==='spear'?.91:weapon==='sword'?.65:weapon==='bow'?.56:.21))+'px'
     }
     blade.style.opacity=String(1-clamp((t-(j?2050:1660))/260))
     if(!reduce){
      if(weapon==='sword')blade.style.transform='rotate('+(-35+83*x)+'deg)'
      if(weapon==='spear')blade.style.transform='rotate('+(j?12*Math.cos(t/160):0)+'deg)'
      if(weapon==='bow')blade.style.transform='scaleX('+(1-.23*Math.abs(Math.sin(t/135)))+')'
     }
     trace.style.opacity=reduce?'0':String(j?clamp((t-1020)/130)*(1-clamp((t-2050)/250)):clamp((t-1340)/170)*(1-clamp((t-1650)/230)))
     for(let i=0;i<parts.length;i++){
      const hit=spec.hits[i],bolt=streaks[i],progress=clamp((t-hit+(i?330:190))/(i?330:190))
      bolt.style.opacity=reduce?'0':String(clamp(progress*6)*(1-clamp((t-hit)/105)))
      if(j){
       const ret=i===parts.length-1&&t>2050?clamp((t-2050)/400):0
       const u=progress-ret
       if(ret>0&&!reduce)bolt.style.opacity=String(1-clamp((t-2450)/140))
       bolt.style.left=(ret?25+u*(hitAt-25):33+u*(hitAt-33))+'%'
       bolt.style.top=(52+Math.sin(Math.PI*u)*(ret?22:[-33,18,-17][i]))+'%'
      }else bolt.style.width=(progress*(hitAt-30))+'%'
     }
     while(struck<parts.length&&t>=spec.hits[struck])land(true)
     if(t>=2450)restore(true)
     if(t>spec.hits[parts.length-1]+65){
      if(!finale){
       finale=true
       echo.replaceChildren(views[3])
       pulse(echo,[{opacity:.25},{opacity:1}],145)
      }
      if(lethal&&!reduce)foe.style.opacity=String(1-clamp((t-spec.hits[parts.length-1]-160)/360))
     }
     if(t>spec.end-360&&hero.src!==prev)hero.src=prev
    }
    if(t>=spec.end)return finish()
    schedule()
   }
   function schedule(){raf=requestAnimationFrame(now=>{try{frame(now)}catch(e){console.warn('Art playback',e);finish()}})}
   schedule()
  })
 }
 return {present,preload,unlock,specs}
})()
