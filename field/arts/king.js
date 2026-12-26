'use strict'
const kingArts=(()=>{
 const scale=i=>[1.12,1.13,1.12,1.11,1.11,1.07,1.06,1.08,1.1][i]
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
 function put(arena,tag,cls){
  const el=document.createElement(tag)
  el.className=cls;arena.append(el);return el
 }
 const crown='<path d="M8 45L2 12L17 24L26 4L35 24L50 12L44 45Z" fill="#e99828" stroke="#fff3a1" stroke-width="3"/><path d="M8 38H44M26 19L20 28L26 35L32 28Z" fill="#bc1525" stroke="#fff4a3" stroke-width="2"/>'
 function mount(arena,b,text){
  const hub=put(arena,'span','crownGems'),q=b.crown||{}
  hub.innerHTML='<svg viewBox="0 0 52 48">'+crown+'</svg><i></i><i></i><i></i>'
  const count=+arena.dataset.gems
  hub.title=text('왕관 보석|Crown gems|王冠の宝石')+' '+count+'/3'
  hub.setAttribute('role','img')
  if(q.open===b.round)hub.append(text('노출|Exposed|露出')+' +35%')
  if(q.ash===b.round)hub.append(' '+text('잿불|Cinders|残り火')+' −6')
  hub.setAttribute('aria-label',hub.title+' '+hub.textContent)
  hub.classList.toggle('broken',!count)
  restore(arena)
 }
 function restore(arena,n=+arena.dataset.gems){
  const hub=arena.querySelector('.crownGems')
  if(!hub)return
  if(!n&&!hub.classList.contains('broken')&&!reduced()){
   const split=put(arena,'span','royalRuin')
   for(let i=0;i<2;i++){
    const half=put(split,'span','')
    half.innerHTML='<svg viewBox="0 0 52 48">'+crown+'</svg>'
    half.style.clipPath=i?'polygon(50% 0,100% 0,100% 100%,44% 100%,57% 61%,47% 45%)':'polygon(0 0,50% 0,47% 45%,57% 61%,44% 100%,0 100%)'
    half.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,offset:.22,transform:'none'},{opacity:0,transform:'translate('+(i?83:-83)+'%,95%) rotate('+(i?55:-55)+'deg)'}],660)
   }
   setTimeout(()=>split.remove(),670)
  }
  hub.classList.toggle('broken',!n)
  hub.querySelectorAll('i').forEach((el,i)=>{
   if(i>=n&&!el.classList.contains('spent')&&!reduced())el.animate([{filter:'brightness(5)',scale:1.7},{filter:'none',scale:1}],300)
   el.classList.toggle('spent',i>=n)
  })
 }
 function seal(arena){
  const node=put(arena,'span','kingSeal')
  node.innerHTML='<svg viewBox="0 0 120 120" fill="none" stroke="#ffdd73" stroke-width="2"><circle cx="60" cy="60" r="56" fill="#56172560"/><circle cx="60" cy="60" r="50" stroke-dasharray="1 4" stroke-width="5"/><path d="M60 6L107 87H13ZM60 114L13 33H107Z"/><g transform="translate(34 35)">'+crown+'</g><path class="fault" d="M45 7L67 36L50 53L74 66L62 82L85 111" stroke="white" stroke-width="4"/></svg>'
  if(!reduced())node.animate([{scale:.15,rotate:'-45deg',opacity:0},{scale:1,opacity:1}],220)
  return async broken=>{
   if(broken)restore(arena,+arena.dataset.gems-1)
   node.classList.add('crack')
   if(!reduced())await node.animate([{filter:'brightness(2)'},{opacity:0,scale:1.3}],250).finished.catch(()=>{})
   node.remove()
  }
 }
 const poses={
  edict:[[0,4],[145,6],[245,7],[820,0]],
  axe:[[0,3],[245,4],[465,5],[592,6],[675,7],[950,3]],
  court:[[0,0],[150,1],[520,2],[1040,0]],
  flurry:[[0,3],[160,4],[299,6],[440,3],[601,6],[795,8]],
  oath3:[[0,0],[495,1],[852,2],[1580,3],[1770,4],[2030,5],[2240,6],[2340,7],[3050,3],[3320,0]]
 }
 async function perform(arena,k,reaction,royalPoses,text,meteor){
  const foe=arena.querySelector('img+img'),gems=+arena.dataset.gems,superMove=k==='oath3',combo=k==='flurry'
  const count=combo&&gems===0?3:2
  const duration={edict:940,axe:1130,court:1320,flurry:count===3?1330:1010,ash:560,oath3:3550}[k]
  const jobs=[],nodes=[]
  const add=(tag,cls)=>{const el=put(arena,tag,cls);nodes.push(el);return el}
  const run=(el,frames,ms,delay=0)=>jobs.push(el.animate(frames,{duration:ms,delay,easing:'ease-in-out'}).finished)
  const suit=arena.querySelector('.inferno')
  const at=(ms,fn)=>jobs.push(wait(ms).then(()=>{if(arena.isConnected)fn()}))
  const target=reaction==='miss'?14:reaction==='guard'?32:25
  if(k==='edict'){const finish=seal(arena);jobs.push(wait(690).then(()=>finish(false)))}
  if(superMove){
   const line=add('span','artSpeech royalLine')
   line.textContent=text('그날 밤을… 다시 태워라.|Set that night ablaze again.|あの夜を…再び焼き尽くせ。')
   run(line,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.8},{opacity:0}],1030)
   const shadow=add('span','lostPrince')
   run(shadow,[{opacity:0},{opacity:.76,offset:.33},{opacity:0,transform:'translateY(-14%)'}],1230)
   for(let i=0;i<gems;i++)at(meteor[i]-360,()=>restore(arena,gems-i-1))
  }
  if(k==='court')at(495,()=>restore(arena,gems-1))
  const track=superMove?[[0,0,0],[.45,0,0],[.52,3,1],[.61,-21,-17],[.66,-64,0],[.84,-64,0],[1,0,0]]:
   combo?[[0,0,0],[.30,-91,0],[.40,-92,0],[.54,-154,-6],[.68,-149,0],...(count===3?[[.81,-91,0]]:[]),[1,0,0]]:
   k==='axe'?[[0,0,0],[.23,6,0],[.44,-42,-14],[.60,-93,0],[.79,-93,0],[1,0,0]]:null
  if(track){
   const path=track.map(([offset,x,y])=>({offset,transform:'translate('+x+'%,'+y+'%)'}))
   if(combo){
     path.splice(1,path.length-2,{offset:340/duration,transform:'translateX(-90%)',opacity:1},{offset:487/duration,transform:'translateX(-93%)',opacity:0},{offset:540/duration,transform:'translateX(-156%) scaleX(-1)',opacity:0},{offset:680/duration,transform:'translateX(-156%) scaleX(-1)',opacity:1},{offset:820/duration,transform:'translateX(-156%) scaleX(-1)',opacity:0},{offset:891/duration,transform:'translateX(-89%)',opacity:1})
   }
   run(foe,path,duration)
   if(suit)run(suit,track.map(([offset,x,y])=>({offset,transform:'translateX(-50%) translate('+x*.0039*arena.clientWidth+'px,'+y+'%)',opacity:offset>.8?0:1})),duration)
  }
  if(poses[k])jobs.push(royalPoses(foe,'regalia',poses[k],duration))
  const fx=add('canvas','throneFx')
  const sky=superMove?add('canvas','throneFx sunsetDisk'):null
  if(sky)arena.insertBefore(sky,arena.querySelector('.lostPrince'))
  jobs.push(paint(fx,sky,k,duration,target,meteor,count))
  try{await Promise.allSettled(jobs)}finally{nodes.forEach(el=>el.remove())}
 }
 function paint(fx,sky,k,duration,xPercent,meteor,count){
  const H=360,W=Math.round(H*fx.clientWidth/Math.max(1,fx.clientHeight))
  function setup(el){
   el.width=W;el.height=H
   return el.getContext('2d')
  }
  const c=setup(fx),bg=sky&&setup(sky),start=performance.now()
  const {sin,cos,PI}=Math,clamp=v=>Math.max(0,Math.min(1,v)),x=W*xPercent/100
  const seed=i=>(sin(10.13*i+78)*9487%1+1)%1
  const color=(ctx,X,Y,R,stops)=>{
   const grad=ctx.createRadialGradient(X,Y,0,X,Y,R)
   stops.forEach(([f,v])=>grad.addColorStop(f,v))
   ctx.fillStyle=grad;ctx.fillRect(X-R,Y-R,2*R,2*R)
  }
  const glow=(X,Y,R)=>color(c,X,Y,R,[[0,'#fff7b7'],[.16,'#ffb52cca'],[.5,'#ff500069'],[1,'#ff240000']])
  function stroke(path,width,tint){
   c.lineCap='round';c.strokeStyle=tint;c.lineWidth=width;c.stroke(path)
  }
  function burst(X,Y,age,size){
   if(age<0||age>560)return
   const p=age/560
   c.save();c.globalAlpha=1-p
   glow(X,Y,size*(.48+p))
   for(let j=0;j<43;j++){
    const a=seed(j)*PI*2,r=size*(.1+seed(j+97))*Math.sqrt(p)
    const xx=X+cos(a)*r,yy=Y+sin(a)*r*.85+86*p*p
    c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+cos(a)*(1-p)*14,yy+sin(a)*(1-p)*14)
    c.strokeStyle=j%3?'#ffaf32':'#fff9bc';c.lineWidth=1+seed(j*9)*3;c.stroke()
   }
   c.restore()
  }
  function flame(X,Y,h,t,i){
   const s=sin(t*.017+i)*.15
   c.save();c.translate(X,Y);c.scale(h,h)
   for(const [u,fill] of [[1,'#ef2900a0'],[.72,'#ff840cde'],[.43,'#fff3a7']]){
    c.save();c.scale(u,u);c.fillStyle=fill;c.beginPath();c.moveTo(-.22,0)
    c.bezierCurveTo(-.44,-.4,.1+s,-.6,-.12+s,-1)
    c.bezierCurveTo(.29,-.75,.08+s,-.31,.25,-.5)
    c.quadraticCurveTo(.42,.07,-.22,0);c.fill();c.restore()
   }
   c.restore()
  }
  function fracture(age,big){
   if(age<0)return
   const X=big?W*.425:x,Y=309
   c.save();c.globalAlpha=clamp((duration-(big?2350:680)-age)/240)
   for(let i=0;i<(big?11:6);i++){
    const path=new Path2D(),a=i*2.4,len=(big?340:137)*(.36+seed(i)*.72)
    path.moveTo(X,Y)
    for(let j=1;j<=Math.min(12,1+age/18);j++)path.lineTo(X+cos(a)*len*j/12+seed(i*12+j)*15,Y+sin(a)*len*j/39+seed(j*i)*13)
    stroke(path,big?16:8,'#270d24');stroke(path,big?9:4,'#fd4a08');stroke(path,big?4:1.6,'#fff897')
   }
   if(big)for(let i=0;i<120;i++){
    const p=(age/890+seed(i))%1
    c.fillStyle=i%3?'#ffca57':'#fffdd0'
    c.fillRect(X+(seed(67+i)-.5)*W*.64+p*40,325-180*p*seed(i*5),2.5,3)
   }
   c.restore()
  }
  function slash(at,t,dir,vertical){
   const p=(t-at+140)/330
   if(p<0||p>1)return
   c.save();c.translate(x,215);c.scale(dir,1);c.rotate(vertical?-1.25:.62)
   c.globalAlpha=sin(PI*p)
   const path=new Path2D()
   path.moveTo(179-170*p,-42);path.quadraticCurveTo(14,52,-208*p,4)
   stroke(path,27,'#ed250956');stroke(path,13,'#ff8219');stroke(path,5,'#fffadd')
   c.restore()
  }
  return new Promise(resolve=>{
   function draw(now){
    const t=now-start
    if(t>=duration||!fx.isConnected){resolve();return}
    c.clearRect(0,0,W,H)
    if(bg){
     bg.clearRect(0,0,W,H)
     bg.globalAlpha=clamp(t/380)*clamp((duration-t)/720)
     const y=-36+clamp(t/2350)*320
     const g=bg.createLinearGradient(0,0,0,H)
     g.addColorStop(0,'#240926eb');g.addColorStop(.65,'#ad261a94');g.addColorStop(1,'#270d1a44')
     bg.fillStyle=g;bg.fillRect(0,0,W,H)
     color(bg,W*.68,y,266,[[0,'#ffee99'],[.43,'#ff9b38'],[.44,'#fff5b1'],[.47,'#ff641b'],[1,'#da220000']])
     for(let i=0;i<meteor.length-1;i++){
      const at=meteor[i],p=(t-at+480)/480,X=x+(i-1)*36
      if(p>=0&&p<=1){
       const xx=X+130*(1-p),yy=-65+277*p*p
       for(let j=9;j>=0;j--)flame(xx+j*4,yy-j*10,75-j*5,t,j)
       glow(xx,yy,94)
       color(c,xx,yy,29,[[0,'#fff'],[.67,'#fff8aa'],[1,'#ff440a']])
      }
      burst(X,222,t-at,112)
     }
     slash(2350,t,1,true);fracture(t-2350,true)
     burst(W*.425,295,t-2350,264);burst(x,241,t-2350,140)
     if(t>=2350&&t<2490){c.fillStyle='rgba(255,224,143,'+(.62*(2490-t)/140)+')';c.fillRect(0,0,W,H)}
    }else if(k==='court'){
     burst(W*.67,126,t-475,90)
     for(let i=0;i<30;i++){
      const p=(t-480-i*11)/500
      if(p<0||p>1)continue
      const X=W*.68+(x-W*.68)*i/29,Y=306+sin(i*5)*12
      glow(X,Y,48*sin(p*PI)+1)
      flame(X,Y,(90+seed(i)*97)*sin(PI*p),t,i)
     }
     burst(x,252,t-810,109)
    }else if(k==='axe'){
     slash(680,t,1,true);fracture(t-680,false);burst(x,287,t-680,140)
    }else if(k==='flurry'){
     for(let i=0;i<count;i++){
      const hit=[355,700,1020][i]
      if(i<2)slash(hit,t,i?-1:1,false)
      burst(x,210,t-hit,i===2?140:79)
     }
    }else if(k==='ash')burst(x,265,t-235,85)
    else if(k==='edict')burst(W*.68,298,t-245,100)
    requestAnimationFrame(draw)
   }
   draw(start)
  })
 }
 return {mount,restore,scale,seal,perform}
})()
