'use strict'
// 13G-4C. The turn has already been committed by battle.play. This layer only
// presents the ordered, capped impacts and the actual (possibly zero) heal.
const heroArts=(()=>{
 const specs={
  chris:{hits:[1480,2350,2840],end:5160,line:['여기서 끝내도록 하지!','I’ll end this here!','ここで終わらせてやる！']},
  juliet:{hits:[2360,2870,3420],end:6000,line:['우주의 먼지로 사라지세요!','Vanish into cosmic dust!','宇宙の塵となって消えなさい！']}
 }
 const images=new Map()
 // Attenuate faint translucent matte around the cutouts once on decode.
 // Alpha-only canvas compositing also works for offline file previews.
 function cleanSheet(img){
  const c=document.createElement('canvas')
  c.width=img.naturalWidth;c.height=img.naturalHeight
  const g=c.getContext('2d')
  g.drawImage(img,0,0)
  g.globalCompositeOperation='destination-in'
  for(let i=0;i<5;i++)g.drawImage(img,0,0)
  g.globalCompositeOperation='source-over'
  g.drawImage(c,0,0)
  img.cleaned=c
 }
 function preload(id,armor='dragon'){
  const key=id+'-'+armor
  if(!images.has(key)){
   const img=new Image()
   if(key==='chris-dragon')img.onload=()=>cleanSheet(img)
   img.src='field/arts/'+key+'.webp'
   images.set(key,img)
   img.onerror=()=>images.delete(key)
  }
  return images.get(key)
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
 // Source rectangles include the weapon, but exclude adjacent poses.
 const frames={"chris-dragon": [[112, 87, 253, 315], [511, 6, 213, 396], [830, 106, 405, 294], [36, 495, 342, 299], [443, 433, 295, 343], [823, 501, 378, 296], [93, 828, 300, 393], [435, 852, 336, 368], [904, 847, 265, 376]],
 "chris-gold": [[91, 69, 243, 317], [501, 9, 216, 378], [839, 112, 391, 273], [33, 489, 314, 273], [475, 426, 257, 314], [861, 498, 330, 264], [48, 827, 295, 364], [449, 852, 286, 341], [896, 852, 230, 340]],
 "chris-plain": [[117, 85, 242, 313], [497, 3, 215, 394], [841, 110, 382, 287], [45, 486, 324, 295], [436, 436, 293, 328], [839, 501, 333, 275], [82, 818, 302, 380], [435, 833, 339, 365], [878, 829, 249, 371]],
 "juliet-dragon": [[66, 13, 267, 356], [470, 5, 281, 364], [864, 17, 354, 351], [31, 402, 325, 365], [430, 413, 353, 347], [872, 400, 336, 317], [45, 790, 313, 421], [442, 833, 305, 378], [876, 827, 308, 384]],
 "juliet-gold": [[62, 23, 277, 355], [464, 6, 286, 371], [861, 30, 348, 344], [32, 410, 317, 377], [441, 434, 332, 349], [876, 410, 343, 327], [42, 811, 321, 409], [446, 852, 329, 364], [878, 843, 306, 375]],
 "juliet-plain": [[86, 20, 240, 361], [476, 5, 262, 376], [892, 4, 341, 374], [48, 427, 299, 371], [451, 425, 327, 370], [891, 417, 335, 316], [46, 821, 318, 413], [465, 851, 293, 381], [891, 842, 306, 392]]}
 const tau=2*Math.PI
 const mix=(a,b,p)=>a+(b-a)*p
 const smooth=p=>p*p*(3-2*p)
 const gold='#ffad21',ice='#80cfff'
 // Work in arena-local coordinates. CSS rotates the whole field on portrait phones.
 function painter(c){
  function line(x,y,X,Y,color,width){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function glow(x,y,r,color,alpha=1){
   if(r<=0||alpha<=0)return
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#fff');g.addColorStop(.22,color);g.addColorStop(1,color+'00')
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(alpha)
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
  }
  function ray(x,y,X,Y,color,size){
   c.save();c.globalCompositeOperation='lighter'
   for(const n of [5,2,1]){
    c.globalAlpha=n===5?.16:n===2?.52:1
    line(x,y,X,Y,n===1?'#fff':color,size*n)
   }
   c.restore()
  }
  function star(x,y,r,color){
   glow(x,y,2*r,color,.54)
   c.beginPath()
   for(let n=0;n<8;n++){
    const a=n*tau/8,d=n%2?r*.17:r
    c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)
   }
   c.closePath();c.fillStyle='#fff';c.fill()
  }
  function arrow(x,y,a,len,constellation=false){
   c.save();c.translate(x,y);c.rotate(a)
   const point=(X,Y,U,V)=>{
    if(constellation){
     line(X,Y,U,V,'#cdecff',1.25)
     const n=Math.ceil(Math.hypot(U-X,V-Y)/7)
     for(let i=0;i<n;i++)star(mix(X,U,i/n),mix(Y,V,i/n),1.7,ice)
    }else ray(X,Y,U,V,ice,Math.min(2,len*.024))
   }
   point(-len,0,0,0)
   for(const side of [-1,1]){
    point(0,0,-len*.15,side*len*.078)
    for(let n=0;n<3;n++)point(-len*(.71+n*.08),0,-len*(.84+n*.08),side*len*.075)
   }
   if(constellation)for(const d of [0,.5,1])star(-len*d,0,12,ice)
   c.restore()
  }
  function burst(x,y,p,color,r,n=38){
   if(p<0||p>=1)return
   glow(x,y,r*(.62+p),color,(1-p)**3)
   c.save();c.globalAlpha=1-p
   c.strokeStyle=color;c.lineWidth=3*(1-p)
   c.beginPath();c.arc(x,y,r*(1-(1-p)**3)*.7,0,tau);c.stroke()
   for(let i=0;i<n;i++){
    const a=i*2.4,d=r*(.35+.85*((i*17)%31)/31)*(1-(1-p)**3)
    const X=Math.cos(a)*d,Y=Math.sin(a)*d
    line(x+X*.69,y+Y*.69,x+X,y+Y,i%2?color:'#fff',1+(i%4)*(1-p))
    if(!(i%4))star(x+X,y+Y,6*(1-p),color)
   }
   c.restore()
  }
  function spiral(x,y,r,h,phase,color){
   for(let i=0;i<92;i++){
    const u=i/91,a=u*tau*2.4+phase,b=a-.18
    if(Math.cos(a)<-.2)continue
    const X=x+Math.sin(a)*r,Y=y-h*u
    line(x+Math.sin(b)*r,Y+h/90,X,Y,i%3?color:'#fff',2)
    if(i%7===0)star(X,Y,3+i%5,color)
   }
  }
  return {glow,star,arrow,burst,ray,spiral,line}
 }
 function present({box,parts,heal,brace,lethal,tick,pose,name,lang,night}){
  const arena=box.querySelector('.fightArena'),[hero,foe]=arena.querySelectorAll('img')
  const {actor,armor}=arena.dataset,j=actor==='juliet',spec=specs[actor],story=arena.dataset.story!=null
  const sheet=preload(actor,armor),atlas=frames[actor+'-'+armor]
  const reduce=arena.dataset.quick==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches
  const original=foe.src,oldStyle=foe.style.cssText,oldHero=hero.style.cssText
  const nodes=[],animations=[]
  function make(tag,cls,label=''){
   const el=document.createElement(tag);el.className=cls;el.textContent=label
   arena.append(el);nodes.push(el);return el
  }
  const sky=make('div','artSky')
  if(j&&night)sky.style.backgroundImage='url("'+night+'")'
  const rear=make('canvas','artFx'),front=make('canvas','artFx artFront')
  const bg=rear.getContext('2d'),fg=front.getContext('2d'),back=painter(bg),fx=painter(fg)
  const speech=make('div','artSpeech',spec.line[lang])
  speech.setAttribute('role','status')
  const skip=make('button','artSkip',['건너뛰기','Skip','スキップ'][lang]+' ›')
  skip.setAttribute('aria-label',name+' · '+skip.textContent)
  const total=parts.reduce((a,b)=>a+b,0)
  const first=Math.floor(total*.2),second=Math.floor(total*.35)
  const damage=j?parts:[first,second,total-first-second]
  const times=reduce?[320,580,840]:spec.hits,end=reduce?1400:spec.end
  let W,H=360,home,target,ground,mult,raf,start,done=false,hit=0,restored=false,last=-9999,flash=-9999
  const color=j?ice:gold
  function size(){
   const w=arena.clientWidth,h=arena.clientHeight
   if(!w||!h)return
   const ratio=Math.min(window.devicePixelRatio||1.5,2,1800/w)
   W=H*w/h
   for(const layer of [rear,front]){
    layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio)
    layer.getContext('2d').setTransform(layer.width/W,0,0,layer.height/H,0,0)
   }
   home=(hero.offsetLeft+hero.offsetWidth/2)*H/h
   target=(foe.offsetLeft+foe.offsetWidth/2)*H/h
   ground=(hero.offsetTop+hero.offsetHeight)*H/h-5
   mult=Math.min(1,hero.offsetWidth*H/h*.96/264)
  }
  function number(x,value,kind){
   const el=make('span','artHit '+kind,value)
   el.style.left=x/W*100+'%';el.style.top='29%'
   const a=el.animate([{opacity:1},{opacity:1,offset:.55},{opacity:0,translate:reduce?'none':'0 -1.45em'}],{duration:490,fill:'forwards'})
   animations.push(a)
  }
  function land(t,visual){
   const i=hit++,n=damage[i]
   if(n)tick(1,-n)
   if(!visual)return
   last=t;sound(j,i)
   if(n)number(target+(i-1)*18,'−'+n,brace||j?'silver':'')
   if(story)pose(foe,brace?2:8)
  }
  function recover(show){
   if(restored||!heal)return
   restored=true;tick(0,heal)
   if(show)number(home,'+'+heal,'recovery')
  }
  function shake(t){
   const p=clamp((t-last)/230),power=1-p
   const knock=brace?3:10
   foe.style.transform='translate('+Math.sin(Math.PI*p)*knock+'%,'+(-6*Math.sin(Math.PI*p))+'%) rotate('+Math.sin(Math.PI*p)*(brace?1:7)+'deg)'
   foe.style.filter='brightness('+(1+power*1.5)+') drop-shadow(0 0 '+(power*14)+'px '+color+')'
   arena.style.translate=(Math.sin(p*29)*power*1.8)+'px '+(Math.sin(p*16)*power*1.2)+'px'
  }
  // Blade tip (local atlas pixels) and rise over run from the guard.
  const blade={dragon:[404,128,0,135],gold:[390,122,-4,124],plain:[381,121,-2,115]}[armor]
  let beamY=191
  function actorFrame(index,x,y,angle=0){
   if(!sheet.naturalWidth||!atlas){hero.style.visibility='';return null}
   const [u,v,w,h]=atlas[index]
   const heights=j?[243,248,232,236,193,187,276,248,240]:[234,303,209,202,237,191,270,240,236]
   const anchor=j?[.58,.56,.46,.5,.47,.48,.5,.5,.49]:[.42,.57,.34,.55,.59,.41,.42,.57,.61]
   const dh=heights[index]*mult,dw=dh*w/h,dx=-anchor[index]*dw
   hero.style.visibility='hidden'
   if(!j&&index===2)angle=-Math.atan2(blade[2],blade[3])
   const pad=2*dh/h
   fg.save();fg.translate(x,y);fg.rotate(angle)
   fg.drawImage(sheet.cleaned||sheet,u-2,v-2,w+4,h+4,dx-pad,-dh-pad,dw+2*pad,dh+2*pad)
   fg.restore()
   return (a,b)=>{
    const X=dx+a*dw,Y=(b-1)*dh,c=Math.cos(angle),s=Math.sin(angle)
    return [x+X*c-Y*s,y+X*s+Y*c]
   }
  }
  function sword(t){
   const p=(a,b)=>smooth(clamp((t-a)/(b-a)))
   const dash=p(1710,2200)-p(3070,3380),rise=Math.sin(Math.PI*p(1850,2350))
   const x=mix(home,target-128*mult,dash),y=ground-rise*58*mult
   const index=t<340?0:t<1260?1:t<1700?2:t<2000?3:t<2350?4:t<2780?5:t<4080?6:t<4600?7:8
   const tilt=index===1?-.13*(1-p(340,560)):index===4?.28*p(2200,2350):index===7?-.28*(1-p(4080,4380)):0
   const point=actorFrame(index,x,y,tilt)
   if(t<1350){
    const k=p(200,600)*(1-p(1110,1350))
    const [X,Y]=point&&index===1?point(armor==='plain'?.64:.73,.02):[home+24,53]
    bg.fillStyle='rgba(25,7,35,'+.42*k+')';bg.fillRect(0,0,W,H)
    back.glow(X,60,210,gold,k*.85)
    if(k>0){
     const length=p(360,870)*(Y+115)
     for(let i=-3;i<=3;i++)back.line(X+i*17,0,X+i*5,length,'#ffe185'+Math.round(k*105).toString(16).padStart(2,'0'),8)
     fx.glow(X,Y,55,gold,k)
     fx.spiral(X,length,24*k,Math.min(length,115),t*.009,gold)
     if(t>720){fx.star(X,Y,20+6*Math.sin(t*.02),gold);fx.ray(X,Y,X,Y+82*mult,gold,3*k)}
    }
   }

   if(t>=1260&&t<1700){
    const [X,Y]=point?point(blade[0]/atlas[2][2],blade[1]/atlas[2][3]):[home+143,203]
    beamY=Y
    const k=p(1260,1480),fade=1-p(1520,1700)
    fx.glow(X,Y,53,gold,fade)
    fx.ray(X,Y,mix(X,target,k),Y,gold,fade*7+.01)
   }
   if(t>=1480&&t<2310){
    fx.spiral(target,ground,83,210,t*.012,gold)
    back.glow(target,195,167,gold,.7)
   }
   if(t>=1710&&t<2220){
    for(let i=0;i<10;i++)back.line(x-155-i*8,y-42-i*9,x,y-57-i*8,'#ffe4a87d',2)
   }
   for(const [i,at] of [2350,2840].entries()){
    const k=(t-at)/540
    if(k<-.16||k>1)continue
    const v=i?1:-1,progress=p(at-85,at+100)
    const X=target-168,Y=179+v*145
    fx.ray(X,Y,X+progress*309,Y-v*progress*269,gold,10*(1-clamp(k))+.01)
    for(let m=0;m<8;m++){
     const f=clamp(k-m*.018),xx=target+(m-3.5)*54
     if(!f)continue
     const h=(140+100*Math.abs(Math.sin(m*31)))*Math.sin(f*Math.PI)
     back.glow(xx,ground-60,140,'#fc6508',.8*(1-f))
     bg.save();bg.globalAlpha=1-f
     const fire=bg.createLinearGradient(xx,ground,xx,ground-h)
     fire.addColorStop(0,'#fffde0');fire.addColorStop(.38,'#ffcd26');fire.addColorStop(1,'#ff560000')
     bg.fillStyle=fire;bg.beginPath();bg.moveTo(xx-56,ground)
     bg.quadraticCurveTo(xx-12,ground-h*.7,xx+(m-3)*25,ground-h*1.4)
     bg.quadraticCurveTo(xx+15,ground-h*.4,xx+44,ground);bg.fill();bg.restore()
    }
    back.burst(target,228,k,gold,260,54)
   }
   // Let both blade trails clear before the full-screen cross, then flick the sword.
   if(t>3460&&t<4040){
    const k=p(3460,3580)*(1-p(3740,4040))
    for(const y0 of [0,H])fx.ray(0,y0,W,H-y0,gold,k*10+.01)
    fx.glow(W/2,180,225,gold,k)
    fx.burst(W/2,180,(t-3560)/480,gold,310)
   }
   if(t>=4080&&t<4600){
    const k=p(4080,4600)
    fg.save();fg.globalAlpha=1-k;fg.strokeStyle='#ffdf87';fg.lineWidth=5*(1-k)
    fg.beginPath();fg.ellipse(home,ground-95,135*mult,52*mult,-.35,.2,Math.PI*1.25*k+.21);fg.stroke()
    fg.restore()
   }
  }
  function archer(t){
   const p=(a,b)=>smooth(clamp((t-a)/(b-a)))
   const nightMix=p(170,620)*(1-p(5350,5980))
   sky.style.opacity=nightMix
   bg.fillStyle='rgba(9,13,55,'+nightMix*.34+')';bg.fillRect(0,0,W,H)
   for(let i=0;i<47;i++)back.glow((i*.618%1)*W,(i*73)%158,1+i%4,ice,nightMix*(.6+.4*Math.cos(t*.006+i)))
   const jump=Math.sin(Math.PI*p(2870,3630))*110*mult
   const index=t<1590?0:t<1920?1:t<2190?2:t<2440?3:t<2860?4:t<3010?3:t<3500?5:t<3710?3:t<4160?6:t<5400?7:8
   const x=home+25*p(2840,3220)-25*p(3460,3790),y=ground-jump
   const point=actorFrame(index,x,y,index===5?-.045:0)
   const sx=home+80,sy=66
   if(t>370&&t<1310){
    const k=p(530,1230),r=55*p(370,570)
    for(let i=0;i<3;i++){
     const a=tau*(i/3+2*k)-1.57
     const X=mix(sx+Math.cos(a)*r,sx+(i-1)*96,p(1060,1300)),Y=mix(sy+Math.sin(a)*r*.75,sy,p(1060,1300))
     fx.star(X,Y,17*p(370,580),ice)
     if(t>550&&t<1120)for(let m=1;m<18;m++)fx.glow(sx+r*Math.cos(a-m*.065),sy+.75*r*Math.sin(a-m*.065),6-m*.27,ice,.65)
    }
   }
   if(t>=1300&&t<1915){
    const k=p(1400,1610)
    const [X,Y]=point&&index===1?point(armor==='gold'?.39:.74,.02):[home+39,ground-247*mult]
    fx.arrow(mix(sx+96,X,k),mix(sy,Y,k),-1.35*k,mix(192,73,k),true)
   }
   if(t>=1580&&t<2200){
    fx.spiral(home,ground,76*mult,195*mult,t*.009,ice);back.glow(home,ground-90,160,ice,.68)
   }
   for(const [i,at] of spec.hits.entries()){
    const launch=at-205
    if(t<launch||t>at+110)continue
    // Track the bow tip as the firing posture changes between the three releases.
    const a=home+[102,95,120][i]*mult,b=ground-[145,167,141][i]*mult
    const k=p(launch,at),X=mix(a,target,k),Y=mix(b,[196,145,237][i],k)
    fx.ray(mix(a,X,.55),mix(b,Y,.55),X,Y,ice,3)
    fx.arrow(X,Y,Math.atan2([196,145,237][i]-b,target-a),Math.min(99*mult,(X-a)+22))
    fx.glow(X,Y,28,ice)
   }
   if(t>=3690&&t<4490){
    const [X,Y]=point&&index===6?point(.56,0):[home+10,ground-277*mult]
    const k=p(3950,4220)
    back.spiral(home,ground,92,246,t*.014,ice)
    fx.glow(X,Y,90,ice,p(3690,3960)*(1-k))
    if(t>=3930)fx.arrow(X,mix(Y,-155,k),-Math.PI/2,133,true)
   }
   if(t>=4210&&t<4950){
    const k=(t-4210)/740,x=W/2,y=112
    fx.burst(x,y,k,ice,W*.59,82)
    fx.star(x,y,145*(1-k),ice)
    fx.glow(x,y,W*.73,ice,Math.sin(k*Math.PI)**2*.91)
   }
   if(t>=4590&&t<5420){
    for(let i=0;i<35;i++){
     const k=(t-4590-i*13)/330
     if(k<0||k>1)continue
     const X=target+Math.sin(i*12.93)*Math.min(W*.16,126)
     fx.arrow(X,360*k-18,Math.PI/2,56+i%4*14)
     if(k>.72)back.glow(X,ground,52,ice,(k-.72)*3)
    }
   }
   fx.burst(target,ground-50,(t-5030)/650,ice,244,80)
   if(t>5290){
    const k=p(5290,5920)
    const [X,Y]=point?point(.97,.27):[home+60,ground-168]
    for(let i=0;i<16;i++)fx.star(X+k*(i*6),Y-k*(34+Math.sin(i*9)*32),6*(1-k),ice)
   }
  }
  return new Promise(resolve=>{
   const before=arena.style.translate
   function finish(){
    if(done)return
    done=true;cancelAnimationFrame(raf)
    document.removeEventListener('visibilitychange',hidden)
    window.removeEventListener('resize',size)
    while(hit<damage.length)land(0,false)
    recover(false)
    for(const a of animations)a.cancel()
    for(const n of nodes)n.remove()
    hero.style.cssText=oldHero;arena.style.translate=before
    if(story&&!foe.classList.contains('ascended'))pose(foe,lethal?8:0)
    else foe.src=original
    foe.style.cssText=oldStyle
    if(lethal)foe.style.opacity='0'
    box.classList.remove('playingArt')
    resolve()
   }
   function hidden(){if(document.hidden)finish()}
   skip.onclick=finish
   document.addEventListener('visibilitychange',hidden)
   window.addEventListener('resize',size)
   box.classList.add('playingArt')
   function frame(now){
    if(done)return
    if(document.hidden||!box.isConnected)return finish()
    start??=now
    const t=now-start
    if(t>=end||!W)return finish()
    const fade=clamp((end-t)/225)
    speech.style.opacity=clamp((1150-t)/210)
    if(brace&&story&&t>=times[0]-310&&hit===0&&foe.dataset.pose!=='2')pose(foe,2)
    while(hit<damage.length&&t>=times[hit])land(times[hit],true)
    if(j&&t>=(reduce?930:5180))recover(true)
    if(!reduce){
     for(const c of [bg,fg])c.clearRect(0,0,W,H)
     front.style.opacity=rear.style.opacity=fade
     if(j)archer(t);else sword(t)
     for(const moment of j?[4160,4250,5030]:[3560]){
      if(t>=moment&&flash<moment){
       flash=moment
       if(moment!==4250)sound(j,j?2:1)
       // The sky flash is not a hit. Recoil follows only the X or arrow rain.
       if(moment===5030||moment===3560){
        last=moment
        if(story&&!brace)pose(foe,8)
       }
      }
     }
     shake(t)
     if(story&&!brace&&hit&&t-last>(j?300:840)&&t-flash>410&&foe.dataset.pose==='8')pose(foe,0)
     fx.burst(target,j?[196,145,237][hit-1]||191:hit===1?beamY:191,(t-last)/390,color,136)
     if(brace&&t-last<340)fx.spiral(target-22,ground,59,201,t*.004,'#85edff')
     if(lethal)foe.style.opacity=1-clamp((t-(j?5130:3610))/440)
     if(t>end-225)hero.style.opacity=1-fade
    }
    schedule()
   }
   function schedule(){
    raf=requestAnimationFrame(now=>{try{frame(now)}catch(err){console.warn('Art playback',err);finish()}})
   }
   size();schedule()
  })
 }
 // Reuse the matching costume's nock, draw and follow-through drawings.
 function shoot(arena,hero,foe,contact){
  const armor=arena.dataset.armor,key='juliet-'+armor
  const sheet=preload('juliet',armor),atlas=frames[key]
  if(!sheet.naturalWidth||!atlas)return
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  canvas.className='bowShot';canvas.setAttribute('aria-hidden','true')
  arena.insertBefore(canvas,arena.querySelector('.lakeWater')||null)
  const start=performance.now(),release=contact-215,visibility=hero.style.visibility
  return new Promise(resolve=>{
   function finish(){
    hero.style.visibility=visibility;canvas.remove();resolve()
   }
   function frame(now){
    const t=now-start,w=arena.clientWidth,h=arena.clientHeight
    if(t>=contact+190||!w||!h||!arena.isConnected)return finish()
    const d=Math.min(2,devicePixelRatio||1)
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
     canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    }
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
    const unit=Math.min(hero.offsetWidth/288,hero.offsetHeight/276)
    const x=hero.offsetLeft+hero.offsetWidth/2,y=hero.offsetTop+hero.offsetHeight-6*unit
    const i=t<118?1:t<release?2:t<contact+90?3:1
    const [u,v,sw,sh]=atlas[i],dh=[0,248,232,236][i]*unit,dw=dh*sw/sh
    const recoil=i===3?5*unit*Math.sin(Math.PI*(t-release)/(contact+90-release)):0
    hero.style.visibility='hidden'
    g.drawImage(sheet,u,v,sw,sh,x-dw*[0,.56,.46,.5][i]-recoil,y-dh,dw,dh)
    if(t>=release&&t<contact){
     const f=(t-release)/(contact-release),length=128*unit
     const from=x+.5*dw,to=foe.offsetLeft+foe.offsetWidth*.42
     const sy=y-.63*dh,ey=h*.56,arc=h*.035
     g.save();g.translate(from+f*(to-from),sy+f*(ey-sy)-arc*Math.sin(f*Math.PI))
     g.rotate(Math.atan2(ey-sy-arc*Math.PI*Math.cos(f*Math.PI),to-from))
     g.scale(length/128,length/128)
     const trail=g.createLinearGradient(-202,0,-18,0)
     trail.addColorStop(0,'#fff0');trail.addColorStop(1,'#fff7cecf')
     g.fillStyle=trail;g.fillRect(-202,-2,190,4)
     g.fillStyle='#422538';g.fillRect(-127,-2,117,4)
     g.fillStyle='#f3c488';g.fillRect(-127,-1.5,117,1.8)
     g.lineWidth=1;g.strokeStyle='#493244'
     g.fillStyle='#d9f5ff';g.fill(new Path2D('M0 0L-20 -5L-15 0L-20 5Z'))
     g.stroke(new Path2D('M0 0L-20 -5L-15 0L-20 5Z'))
     g.fillStyle='#d96268'
     for(const sign of [-1,1]){
      const feather=new Path2D('M-101 0L-112 '+sign*6+'L-128 '+sign*6+'L-122 0Z')
      g.fill(feather);g.stroke(feather)
     }
     g.restore()
    }
    requestAnimationFrame(frame)
   }
   frame(start)
  })
 }
 return {present,preload,unlock,specs,shoot}
})()
