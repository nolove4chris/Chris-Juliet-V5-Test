'use strict'
// Single still from the approved artwork. The hull, reflection, wake,
// fog and lights have independent world-space transforms and clocks.
function riverFerry(){
 const img=new Image()
 let time=0,phase='idle',hull,mist,start
 const clamp=q=>Math.min(1,Math.max(0,q))
 function ease(q){q=clamp(q);return q*q*(3-2*q)}
 function sprite(){
  hull=document.createElement('canvas');hull.width=1600;hull.height=800
  const g=hull.getContext('2d')
  g.scale(2.5,2.5)
  g.clip(new Path2D(`M26 171Q56 128 88 155L81 165Q69 168 74 193L95 199L102 168L109 170L117 202L136 201L144 184L194 168Q204 166 210 190L318 181L318 126L312 117L315 79L310 65L319 52L322 40L296 35L296 59L307 66L302 101L292 109L281 98L280 66L289 58L290 36L272 52Q278 22 307 15Q338 11 337 41L328 55L324 113L350 113L338 99Q334 91 341 85Q357 21 401 49L431 76L396 64L417 98L404 95L397 117Q435 122 448 151L418 137L456 177Q570 171 584 139Q599 109 572 95Q590 63 617 88L599 88L610 131Q603 242 441 274L401 282L182 300Q75 300 55 221L51 166Z
  `),"evenodd")
  g.drawImage(img,380,120,800,400,0,0,640,320)
  // Hollow space between the staff and the lantern.
  g.globalCompositeOperation='destination-out'
  g.fill(new Path2D('M300 39L319 40L312 106H298L305 93L306 67L299 59Z M329 60L342 56L336 98L347 110L326 109Z M77 169L95 164L92 198L78 191Z M112 169L142 176L133 199L118 199Z'))
  mist=document.createElement('canvas');mist.width=512;mist.height=192
  const f=mist.getContext('2d')
  for(let i=0;i<180;i++){
   const x=256+Math.sin(47*i)*171*Math.sin(i*.624),y=96+Math.cos(i*39)*52*Math.sin(i)
   const r=12+i%31,grad=f.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'#dbe8ff38');grad.addColorStop(1,'#a6bed500')
   f.fillStyle=grad;f.fillRect(x-r,y-r,2*r,2*r)
  }
 }
 async function prepare(){
  if(hull)return
  img.src='field/ferry.jpg'
  await img.decode();sprite()
 }
 function begin(width){
  start=9585+width/2+372;time=0;phase='arriving'
 }
 function advance(dt){
  if(phase==='idle')return
  time+=dt
  if(phase==='arriving'&&time>=19)phase='docked'
  if(phase==='leaving'&&time>=5)phase='idle'
 }
 function paint(c,x,y,w,h,ms){
  if(phase==='idle')return
  const t=ms/1000,away=phase==='leaving',s=away?19:time
  const dark=ease((s-.85)/1.75)*(away?1-ease((time-3)/2):1)
  const fog=ease((s-1.8)/4.1)*(.91-.56*ease((s-10)/7))*(away?1-ease(time/5):1)
  c.save();c.translate(-x,-y)
  function light(a,b,r,col){
   const g=c.createRadialGradient(a,b,0,a,b,r)
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2)
  }
  // The original flames are painted into the terrain. Sample moving
  // water on the inward side of each wick without disturbing the posts.
  const m=c.getTransform()
  for(const [a,b,side] of [[9464,783,1],[9708,789,-1]]){
   c.save()
   c.globalAlpha=dark
   c.translate(a,b)
   c.clip(new Path2D('M-10 1L-17 -9Q-51 -28 -30 -74L-17 -93L-13 -130L16 -138L35 -69Q49 -29 14 -10L8 1Z'))
   c.drawImage(c.canvas,m.a*(a+side*93-46-x),m.d*(b-142-y),92*m.a,147*m.d,-46,-142,92,147)
   c.restore()
   c.save();c.globalAlpha=dark
   light(a,b-34,77,'#0a112baf')
   c.fillStyle='#201723';c.beginPath();c.ellipse(a,b+2,12,4,0,0,7);c.fill();c.restore()
  }
  c.fillStyle='rgba(10,14,38,'+dark*.21+')';c.fillRect(x,y,w,h)
  if(s<3){
   c.save();c.translate(9586,673-26*ease(s/2));c.globalAlpha=ease(s/.4)*(1-ease((s-1.6)/1.4))
   light(0,0,70,'#ff1233ff');c.fillStyle='#bb0524';c.strokeStyle='#ffb9ae';c.lineWidth=2
   const jewel=new Path2D('M0 -27C-7 -13 -20 -4 -15 9Q0 31 15 9C20 -4 7 -13 0 -27Z')
   c.fill(jewel);c.stroke(jewel);light(-6,3,8,'#fffefcff');c.restore()
  }
  function veil(layer){
   c.save()
   for(let i=0;i<15;i++){
    const p=(i*.618+t*(.023+.002*(i%5))+layer*.38)%1
    const u=9585+(p-.5)*(w+1150),v=475+i*97%300+36*Math.sin(i+t*.64)+layer*68
    c.globalAlpha=fog*(layer?.62:.74)*Math.sin(Math.PI*p)
    c.drawImage(mist,u-640,v-206,1280,412)
   }
   c.restore()
  }
  veil(0)
  if(s>4){
   const p=clamp((s-4)/15),q=1-(1-p)**2
   const a=start+(9586-start)*q-(away?ease(time/5)*(w/2+480):0)
   const b=667+109*q+3*Math.sin(2*t)-84*(away?ease(time/5):0)
   c.save();c.translate(a,b)
   c.scale(1.06,1.06)
   c.rotate(.008*Math.sin(1.7*t)+.018*(1-q))

   light(0,-6,240,'#03061cbe')
   c.save()
   c.beginPath();c.rect(-350,0,700,44);c.clip()
   for(let i=0;i<12;i++){
    c.globalAlpha=.23*(1-i/12)
    c.drawImage(hull,0,731-i*12,1600,12,-320+7*Math.sin(t*3+i),i*3,640,3)
   }
   c.restore()
   for(let i=0;i<18;i++){
    const u=(t*.68+i*.382)%1
    c.globalAlpha=.52*Math.sin(u*Math.PI)
    c.save();c.translate(-219+i*26+u*82,-6-i%3*3+u*23-i*1.1);c.scale(1,.1)
    light(0,0,28+u*40,'#afdff5e6');c.restore()
   }
   c.globalAlpha=1
   c.drawImage(hull,-320,-296,640,320)
   c.globalCompositeOperation='lighter'
   light(-28,-213,56+8*Math.sin(4*t),'#00bbffaf')
   light(-216,-94,42+7*Math.cos(5*t),'#ff9500a0')
   light(44,-208,9,'#64ffffa0')
   c.restore()
  }
  veil(1);c.restore()
 }
 return {prepare,begin,advance,paint,get phase(){return phase},get flame(){return phase==='idle'?1:phase==='leaving'?ease((time-3)/2):1-ease((time-.85)/1.75)},leave(){time=0;phase='leaving'}}
}
