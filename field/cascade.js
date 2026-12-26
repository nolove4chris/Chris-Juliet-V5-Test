'use strict'
// Registered to the 720 by 420 crop of the approved day sequence.
// Preserve cliff faces, ledges, plants and the openings between streams.
function cascadePainter(){
 const mask=document.createElement('canvas'),layer=document.createElement('canvas')
 mask.width=layer.width=1224;mask.height=layer.height=718
 const m=mask.getContext('2d'),water=layer.getContext('2d')
 m.scale(1.7,718/420)
 const fades=m.createLinearGradient(0,0,0,420)
 for(const [p,alpha] of [[0,0],[.075,1],[.84,1],[1,0]])fades.addColorStop(p,'rgba(255,255,255,'+alpha+')')
 m.fillStyle=fades
 for(const path of [
  'M139 0H431L428 16L478 19L492 21L475 27L437 28L397 32L371 45L358 78L376 104L370 145L401 143L432 134L463 181L487 263L506 302L532 315L558 311L634 319L710 331L720 403L0 414L12 364L54 352L34 311L93 288L119 303L129 262L126 207L112 161L126 140L130 86Z',
  'M381 75Q407 24 472 29L473 130L485 157L456 137L424 122L397 141Z',
  'M69 0H97L90 132L56 122Z',
  'M47 175Q70 137 108 169L118 209L130 304L164 327L71 309L87 298L117 288L110 191Q85 147 65 184L66 259L58 309L44 307Z',
  'M499 33L541 39L574 202L556 218L539 127L528 69Z',
  'M570 47L605 54L645 174L620 192L594 93Z',
  'M548 263L580 219L648 186L659 199L630 225L664 228L669 307L652 309L645 236L620 228L625 312L609 320L602 248L582 279L580 319L544 325Z'
 ])m.fill(new Path2D(path))
 return (c,img,x,y,t)=>{
  c.save();c.translate(9120-x,3600-y)
  if(img){
   water.globalCompositeOperation='copy';water.drawImage(img,0,0,1224,718)
   water.globalCompositeOperation='destination-in';water.drawImage(mask,0,0)
   c.drawImage(layer,120,200,720,420)
  }
  // Short streaks start at individual lips. The trajectory accelerates
  // under gravity, then expires in the original spray before restarting.
  for(const [u,v,width,len] of [[205,166,11,146],[312,167,35,331],[407,130,42,365],[476,154,18,169],[542,229,25,96],[554,365,25,138],[716,423,19,76]]){
   for(let i=0;i<17;i++){
    const p=(t*1.45+i*.618+u*.01)%1
    const a=u+Math.sin(i*57+u)*width,b=v+len*(.36*p+.64*p*p)
    const size=5+15*p
    c.globalAlpha=(img ? .16 : .45)*Math.sin(p*Math.PI)
    c.fillStyle='#e3ffff';c.beginPath();c.ellipse(a,b,1.1+(i%3)*.45,size,0,0,7);c.fill()
   }
  }
  c.restore()
 }
}
function desertCascade(){
 let video,paint,backup=[],last=-1,since=0,pending=false,stopped=false
 function fallback(){
  if(backup.length||stopped)return
  backup=Array.from({length:24},(_,i)=>{const a=new Image();a.src='field/falls/'+i+'.webp';return a})
 }
 function start(ms){
  if(!video){
   video=document.createElement('video')
   video.muted=video.defaultMuted=video.loop=video.playsInline=true
   video.preload='auto';video.onerror=fallback;video.src='field/falls/stream.mp4'
  }
  if(video.paused&&!pending&&!backup.length){
   pending=true;since=ms
   video.play().catch(fallback).finally(()=>pending=false)
  }
 }
 function draw(c,x,y,w,h,ms){
  if(x+w<9240||x>9960||y+h<3710||y>4220){
   if(video&&!video.paused)video.pause()
   return
  }
  paint??=cascadePainter()
  start(ms)
  if(video.currentTime!==last){last=video.currentTime;since=ms}
  if(ms-since>1150)fallback()
  let frame=video.readyState>=2&&ms-since<1150&&!video.paused?video:null
  if(!frame&&backup.length){
   const a=backup[Math.floor(ms*.012)%24]
   if(a.naturalWidth)frame=a
  }
  paint(c,frame,x,y,ms*.001)
 }
 draw.release=()=>{
  stopped=true
  if(video){video.onerror=null;video.pause();video.removeAttribute('src');video.load()}
  backup=[];paint=null
 }
 return draw
}
