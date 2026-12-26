'use strict'
const roseArts=(()=>{
 const scale=i=>[1.03,1.14,1.03,1.04,1.04,1.02,1.03,1.03,1.03][i]
 const src=i=>'field/motion/boss/velvet-'+i+'.webp'
 const clamp=x=>Math.max(0,Math.min(x,1)),pi=Math.PI
 function add(a,cls,tag='span'){
  const e=document.createElement(tag);e.className=cls;a.append(e);return e
 }
 function mirrors(a,animate){
  for(const side of [1,-1]){
   const e=add(a,'roseGlass')
   e.style.left=(75+side*15)+'%'
   e.innerHTML='<svg viewBox="0 0 80 140" preserveAspectRatio="none"><path d="M4 8L46 50 33 62 61 84 53 98 79 119M46 50L51 30 70 11M33 62L9 80M53 98L29 119 28 140" stroke="#ffefff" fill="none" stroke-width="1.3"/></svg>'
   if(animate)e.animate([{scale:'0 .4',opacity:0},{scale:'1 1',opacity:1}],{duration:410,delay:190,fill:'backwards'})
  }
 }
 function mount(a,b,text){
  const q=b.rose||{}
  add(a,'roseCount').textContent='♢ '+text('계약|Pacts|契約')+' '+(q.contracts||0)+'/2'+(q.wound===b.round?text('  치유 ½|  Heal ½|  回復 ½'):'')
  if(q.mirror===b.round)mirrors(a,false)
 }
 function ready(a,foe){
  foe.src=src(6);foe.style.scale=scale(6)
  const pulse=add(a,'rosePulse')
  pulse.style.left='calc(75% - '+Math.min(foe.clientHeight,foe.clientWidth)*.25+'px)'
 }
 const clear=a=>a.querySelectorAll('.roseGlass,.roseFx,.rosePulse').forEach(e=>e.remove())
 function crack(a,at){
  for(const e of a.querySelectorAll('.roseGlass'))e.animate([{opacity:1},{filter:'brightness(3)',offset:.18},{opacity:0,scale:'.3 .03',translate:'-50% 45%'}],{delay:at,duration:280,fill:'forwards'})
 }
 // Draw in arena space even when the phone rotates the entire field.
 function paint(a,duration,draw){
  const el=add(a,'roseFx','canvas'),c=el.getContext('2d'),w=360*a.clientWidth/a.clientHeight
  el.width=Math.round(w*1.6);el.height=576;c.scale(1.6,1.6)
  const start=performance.now()
  return new Promise((resolve,reject)=>{
   function frame(now){
    const t=now-start
    if(t>=duration||!el.isConnected){el.remove();resolve();return}
    try{c.clearRect(0,0,w,360);c.save();draw(c,t,w);c.restore();requestAnimationFrame(frame)}
    catch(err){el.remove();reject(err)}
   }
   frame(start)
  })
 }
 function light(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fff9ea');g.addColorStop(.25,col);g.addColorStop(1,col+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function burst(c,x,y,t,n=34,col='#ff4b99'){
  if(t<0||t>=680)return
  const u=t/680
  c.save();c.globalAlpha*=1-u
  light(c,x,y,115*(1-u),col)
  for(let i=0;i<n;i++){
   const angle=i*2.4,r=(45+i*73%197)*Math.sqrt(u)
   c.save();c.translate(x+r*Math.cos(angle),y+r*Math.sin(angle)*.76+105*u*u)
   c.rotate(angle+u*(i%9-4));c.scale(.4+i%4*.24,1)
   c.fillStyle=i%3?col:'#ffe3ff';c.strokeStyle='#ffedfb'
   c.beginPath();c.moveTo(-4,0);c.lineTo(0,-6-i%14);c.lineTo(5,4);c.lineTo(0,9);c.closePath();c.fill();c.stroke();c.restore()
  }
  c.restore()
 }
 function shatter(a,at){
  crack(a,at)
  return paint(a,at+580,(c,t,w)=>{for(const x of [.6,.9])burst(c,w*x,195,t-at,23,'#ba93ff')})
 }
 function thread(c,x,y,X,Y,t,cut){
  if(t<0||t>550)return
  c.save();c.globalAlpha*=clamp((550-t)/200)
  c.shadowColor='#a600ff';c.shadowBlur=12
  for(let j=-1;j<=1;j++){
   c.beginPath()
   for(let i=0;i<=100;i++){
    const u=i/100
    c[!i||cut&&Math.abs(u-.5)<clamp(t/400)*.5?'moveTo':'lineTo'](x+(X-x)*u,y+(Y-y)*u+Math.sin(u*pi)*(j*14*Math.cos(u*8-t*.02)+24))
   }
   c.lineWidth=j?1.6:3;c.strokeStyle=j?'#cb65ff':'#ffefff';c.stroke()
  }
  if(!cut){const u=clamp(t/300);light(c,x+(X-x)*u,y+(Y-y)*u+24*Math.sin(u*pi),24,'#d756ff')}
  c.restore()
 }
 function seal(c,x,y,t){
  if(t<0||t>450)return
  c.save();c.translate(x,y);c.rotate(t*.004);c.globalAlpha*=clamp((450-t)/180)
  c.strokeStyle='#ffdbb6';c.shadowColor='#ff003a';c.shadowBlur=10;c.lineWidth=3
  for(const r of [42,52]){
   c.beginPath();c.arc(0,0,r+t*.042,0,2*pi);c.stroke()
  }
  for(let j=0;j<7;j++){
   c.rotate(pi*2/7);c.beginPath();c.ellipse(0,-19,11,22,.42,0,2*pi);c.stroke()
  }
  c.restore();burst(c,x,y,t-170,22,'#fe264c')
 }
 function vines(c,x,t){
  if(t<0)return
  c.save();c.globalAlpha*=clamp((735-t)/220)
  for(const d of [-1,1]){
   c.beginPath()
   for(let j=0;j<100*clamp(t/330);j++){
    const X=x+d*85*Math.cos(j*.105),y=334-j*2.3+13*Math.sin(j*.105)
    c.lineTo(X,y)
    if(j%9===0){c.lineTo(X+d*13,y-16);c.lineTo(X+d*6,y+2)}
   }
   c.lineJoin='round'
   for(const [color,width] of [['#ff79ad',8],['#510d41',5],['#c8195a',2]]){
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
  }
  c.restore()
 }
 function heart(c,x,y,r,img,shake){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  const p=new Path2D('M0 90C-31 64 -106 8 -97 -45Q-80 -121 0 -64Q80 -121 97 -45C106 8 31 64 0 90Z')
  const g=c.createLinearGradient(-40,-90,30,70)
  ;['#fff4ee','#ff4183','#650335','#c30862','#ff91ac'].forEach((s,i)=>g.addColorStop(i/4,s))
  c.shadowBlur=26;c.shadowColor='#ff1379';c.fillStyle=g;c.fill(p);c.strokeStyle='#fff4ce';c.lineWidth=4;c.stroke(p);c.clip(p)
  c.shadowBlur=0
  if(img.naturalWidth){
   c.save();c.translate(shake,0);c.filter='brightness(.26)';c.drawImage(img,-83,-66,166,166);c.restore()
  }
  c.fillStyle='#fff7fe55';c.rotate(.6);c.fillRect(-55,-130,23,260);c.fillRect(-24,-130,6,260);c.restore()
 }
 const tracks={
  debt:[1160,[[0,2],[175,0],[930,2]]],
  glass:[1080,[[0,7],[190,1],[910,7]]],
  penalty:[1400,[[0,2],[420,3],[1080,7]]],
  briar:[1420,[[0,4],[240,5],[570,1],[890,5],[1180,4]]],
  oath4:[3050,[[0,6],[825,7],[1110,8],[1590,1],[2190,6],[2660,7]]]
 }
 async function perform(a,k,reaction,poses,text,mp,restored,parts){
  if(k==='release')return shatter(a,180)
  const foe=a.querySelector('img+img'),[end,steps]=tracks[k],guard=reaction==='guard'
  const jobs=[poses(foe,'velvet',steps,end)],partner=new Image()
  let line
  a.querySelector('.rosePulse')?.remove()
  if(k==='glass')mirrors(a,true)
  if(k==='briar'){
   const dx=-a.clientWidth*.62+'px'
   foe.animate([{translate:'0 0'},{translate:'0 4%',offset:.17},{translate:dx,offset:.4},{translate:dx,offset:.62},{translate:'0 0',offset:.85},{translate:'0 0'}],{duration:end,easing:'linear'})
  }
  if(k==='oath4'){
   partner.src='field/calm/'+(a.dataset.actor==='juliet'?'chris':'juliet')+'/idle.webp'
   line=add(a,'artSpeech royalLine')
   line.textContent=text('눈을 감아 봐. 정말 네가 그리운 사람이 보일 테니.|Close your eyes. See the one you miss.|目を閉じて。会いたい人が見えるわ。')
   line.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.86},{opacity:0}],970)
  }
  jobs.push(paint(a,end,(c,t,w)=>{
   const x=w*.25,X=w*.75,palm=X-69
   c.globalAlpha=clamp((end-t)/220)
   if(k==='debt'){
    if(t>=175&&t<910){
     const u=clamp((t-175)/365)
     c.beginPath();c.moveTo(palm,160);c.bezierCurveTo(palm-65,213,palm-2,70,palm+16,143);c.quadraticCurveTo(palm+21,159,palm-46,176)
     c.setLineDash([300*u,400]);c.strokeStyle='#fff5fd';c.lineWidth=3;c.shadowBlur=9;c.shadowColor='#d425ff';c.stroke();c.setLineDash([])
    }
    if(mp<0)thread(c,x,0,palm,160,t-500,false)
    burst(c,x,200,t-540,17,'#b13cff')
   }else if(k==='glass'){
    for(const f of [.6,.9])burst(c,w*f,164,t-440,20,'#bf96ff')
   }else if(k==='penalty'){
    seal(c,x-24,166,t-380)
    if(parts.length>1)seal(c,x+29,228,t-715)
    burst(c,palm+35,200,t-420,14,'#f04679')
   }else if(k==='briar'){
    vines(c,x,t-480);burst(c,x,216,t-700)
   }else{
    c.fillStyle='rgba(39,0,53,'+(.44*clamp(t/420)*clamp((2600-t)/700))+')';c.fillRect(0,0,w,360)
    if(t<1530){
     const u=clamp((t-1110)/420),f=u*u
     heart(c,palm+(x-palm)*f,165+32*f,23+48*clamp(t/650)+54*f,partner,guard&&t>890?Math.sin(t*.035)*9:0)
    }
    burst(c,x,196,t-1530,86)
    if(guard||mp<0)thread(c,x,187,palm,161,t-1650,guard)
    if(restored)burst(c,X,204,t-2180,18,'#ff629b')
   }
  }))
  try{await Promise.all(jobs)}finally{line?.remove()}
 }
 return {mount,ready,scale,perform,clear,shatter,mountMirrors:a=>mirrors(a,false)}
})()
