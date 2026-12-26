'use strict'
function fieldLife(c,x,y,w,h,ms,inside,bits,px,py,moving,land,night,flame=1){
 const t=ms/1000
 const near=(a,b,r)=>a>x-r&&a<x+w+r&&b>y-r&&b<y+h+r
 let active=false
 c.save();c.translate(-x,-y)
 function glow(a,b,r,col){
  if(!near(a,b,r))return
  const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(a-r,b-r,2*r,2*r)
 }
 function star(a,b,s){
  c.save();c.translate(a,b);c.scale(s,s);c.fillStyle='#fff9b9'
  c.fill(new Path2D('M0 -10L1 -1L7 0L1 1L0 10L-1 1L-7 0L-1 -1Z'));c.restore()
 }
 function sparks(a,b,col,count){
  active=true;c.fillStyle=col
  for(let i=0;i<count;i++){
   const q=(t*.95+i*.381)%1
   c.save();c.translate(a+Math.sin(i*44)*q*64,b-106*q+122*q*q)
   c.rotate(q*8+i);c.globalAlpha=1-q;c.beginPath();c.ellipse(0,0,7,3,0,0,7);c.fill();c.restore()
  }
 }
 if(inside){
  for(const [a,b,r] of R8.fires)if(near(a,b,110)){
   active=true;let f=1+.12*Math.sin(a+9*t)+.08*Math.sin(18*t+b)
   glow(a,b-r*.4,r*1.63*f,'#ff62007a')
   c.save();c.translate(a,b);c.scale(r/65,r/65)
   for(let i=-2;i<=2;i++){
    const p=a+7*t+i*11,h=(57-10*Math.abs(i))*f+8*Math.sin(p),k=9*Math.sin(p*.71),u=i*8
    const g=c.createLinearGradient(0,1,0,-h)
    g.addColorStop(0,'#fffccc');g.addColorStop(.38,'#ffcb25ef');g.addColorStop(1,'#ff370096')
    c.fillStyle=g;c.beginPath();c.moveTo(u-6,1)
    c.bezierCurveTo(u-9,-h*.42,u+k+4,-h*.52,u+k,-h)
    c.bezierCurveTo(u+5+k,-h*.63,u+10,-h*.27,u+4,0);c.fill()
   }
   for(let i=0;i<13;i++){
    const p=(t*(.57+.07*(i%5))+i*.618+a*.01)%1
    c.globalAlpha=1-p;c.fillStyle=i%2?'#ffab19':'#fffa9a'
    c.fillRect(17*Math.sin(i*43)+12*Math.sin(t*2+i)*p,-31-p*87,2,4)
   }
   c.restore()
  }
  for(const {a,b,i} of R8.loot)if(near(a,b,120)){
   if(bits&(4<<i)){c.fillStyle='#422228d9';c.fillRect(a-29,b-37,58,16);c.strokeStyle='#daaa5b';c.strokeRect(a-29,b-37,58,16)}
   else if(i!==8||bits&1){active=true;star(a+20,b-51,Math.max(0,Math.sin(t*3+i)))}
  }
 }else{
  // Wind in world space, independent of camera movement.
  active=true
  c.save()
  for(let i=0;i<65;i++){
   const a=(i*587+42*t)%1800+1800*Math.floor(x/1800),b=(i*347+10*Math.sin(t+i)+900)%900+900*Math.floor(y/900)
   const A=a<x?a+1800:a,B=b<y?b+900:b
   if(A>x+w||B>y+h)continue
   c.fillStyle='rgba(255,242,173,'+(.29+.18*Math.sin(t*2+i))+')'
   c.beginPath();c.ellipse(A,B,2+i%6,1.2,-.14,0,7);c.fill()
  }
  c.restore()
  if(y+h>3700&&x<7800){
   for(let i=0;i<9;i++){
    const z=Math.floor(x/1200)*1200+(i*371+t*71)%1200
    const b=Math.floor(y/700)*700+(i*173+10*Math.sin(i+t))%700
    for(let a=z;a<x+w+210&&a<7800;a+=1200)for(let v=b;v<y+h+36;v+=700){
     if(v<3700)continue
     c.save();c.translate(a,v);c.rotate(-.1);c.scale(1,.1)
     c.globalAlpha=.33+.26*Math.sin(t*1.3+i)
     glow(0,0,190,'#ffe8ad75');c.restore()
    }
   }
  }
  if(moving&&px>5070&&px<7690&&py>3070&&py<3520){
   for(let i=0;i<12;i++){
    let p=(t*1.8+i/12)%1
    c.save();c.globalAlpha=1-p;glow(px+Math.cos(i*17)*p*48,py-23*p,6+p*21,'#ffe6a4be');c.restore()
   }
  }
  if(night&&near(9780,5260,430)&&Math.hypot(px-9750,py-5460)<380){
   c.save()
   glow(9780,5260,132+24*Math.sin(t*2),'#7de9ff53')
   for(let i=0;i<3;i++){
    const u=(t*.39+i/3)%1
    c.globalAlpha=Math.sin(Math.PI*u)*(1-u)
    c.strokeStyle='#b3ffff';c.lineWidth=2
    c.beginPath();c.ellipse(9780,5260,12+u*111,4+u*41,0,0,7);c.stroke()
   }
   c.restore()
  }
  if(near(9650,4870,1670)){
   for(let i=0;i<50;i++){
    const a=8750+i*47,b=4540+(i*157)%753
    const s=Math.max(0,Math.sin(t*2.6+i*13))**9
    if(s>.03&&near(a,b,14))star(a,b,s*.65)
   }
   for(const [a,b] of [[8210,3940],[8460,4010],[11075,3920],[11310,4100]]){
    if(!near(a,b,165))continue
    const d=Math.sin(t*2+a)*3
    c.save();c.beginPath();c.ellipse(a,b,127,59,0,0,7);c.clip()
    const {a:s,d:r}=c.getTransform(),u=(a-x-135)*s,v=(b-y-70)*r
    c.drawImage(c.canvas,u,v,270*s,140*r,a-135+d,b-70,270,140);c.restore()
   }
  }
  if(y<1050&&x+w>8500){
   const course=[[8760,0],[8870,213],[9080,432],[9330,567],[9610,612],[9850,670],[10100,643],[10540,490],[11200,371],[12290,318]]
   for(let i=0;i<42;i++){
    const a=8760+(i*997+t*(38+i%5*3))%3530
    if(a<x-15||a>x+w+15)continue
    let j=1
    while(course[j][0]<a)j++
    const [l,u]=course[j-1],[r,v]=course[j]
    const b=u+(v-u)*(a-l)/(r-l)+Math.sin(i*17)*58+8*Math.sin(t*2+i)
    c.save();c.translate(a,b);c.rotate(i+.86*Math.sin(t+i)+.23*t)
    c.scale(.45+i%6*.13,.65+.26*Math.sin(t*2+i))
    c.fillStyle='#ef4944';c.beginPath();c.moveTo(-12,0);c.bezierCurveTo(3,-9,15,-5,10,1);c.quadraticCurveTo(8,9,-12,0);c.fill()
    c.fillStyle='#ff9976';c.beginPath();c.ellipse(2,-2,5,1,-.2,0,7);c.fill();c.restore()
   }
  }
  if(near(9540,790,790)){
   c.save();c.globalAlpha=flame
   for(const a of [9462,9708]){
    let b=782+6*Math.sin(4*t+a)
    glow(a,b,58+8*Math.sin(t*6+a),'#28caffc9')
    for(let i=0;i<9;i++)glow(a+Math.sin(i+t*5)*i,b-4*i,12-i,'#a2ffffcd')
   }
   c.restore()
   for(let i=0;i<12;i++)glow(9030+(i*173+t*24)%1300,657+76*Math.sin(i+t),126,'#d9eeff24')
  }
  // A travelling reflection clipped to metal, never to the surrounding stone.
  function shine(shape,a,b,width,height,phase){
   const u=(t*.205+phase)%1
   if(u>.6||!near(a,b,width+height))return
   c.save();c.clip(new Path2D(shape))
   const p=a-200+(width+height*.28+390)*u/.6
   const g=c.createLinearGradient(p-90,b,p+90,b+50)
   for(const [k,v] of [[0,'00'],[.35,'30'],[.53,'ac'],[.62,'51'],[1,'00']])g.addColorStop(k,'#fff9bc'+v)
   c.fillStyle=g;c.fillRect(a,b,width,height);c.restore()
  }
  if(near(6880,900,1280)){
   shine('M6530 348L6884 24L7220 326L7150 410H6570Z',6520,20,720,400,0)
   shine('M6448 681H7312L7150 886L6884 954L6600 886Z',6448,680,864,280,.24)
   for(const a of [6150,7670]){
    shine('M'+a+' 1080l52 104 25 367h-154l25 -367Z',a-80,1076,160,490,a===6150?.31:.62)
    star(a,1096,2.3*Math.max(0,Math.sin(t*2+a))**5)
   }
   star(6740,160,2.5*Math.max(0,Math.sin(t*2))**5)
   star(6886,996,1.7*Math.max(0,Math.sin(t*2.8))**3)
   c.save();c.beginPath();c.rect(6788,1044,202,332);c.clip()
   glow(6889,1340,196+38*Math.sin(1.9*t),'#006df2af')
   glow(6889,1350,107+32*Math.cos(t*2.2),'#76eaff98')
   for(let i=0;i<22;i++){
    const p=(t*.24+i*.618)%1
    c.globalAlpha=.84*Math.sin(Math.PI*p)
    const a=6804+i*83%166+9*Math.sin(i+t*2),b=1365-217*p
    glow(a,b,9,'#48dbffde');c.fillStyle='#c3ffff';c.fillRect(a,b,2,4)
   }
   c.restore()
   for(let i=0;i<10;i++){
    const p=(t*(.19+.019*(i%4))+i*.381)%1
    c.save();c.translate(6380+p*1000,1390+i*27+19*Math.sin(t*2+i));c.rotate(-.07);c.scale(1,.08+i%3*.028)
    c.globalAlpha=Math.sin(Math.PI*p)**2
    glow(0,0,206,'#ffedb896');c.restore()
   }
   for(let i=0;i<90;i++){
    const p=(t*.31+i*.381)%1
    c.fillStyle='rgba(255,241,178,'+Math.sin(p*Math.PI)*.78+')'
    c.fillRect(6470+840*p,1390+i*73%240+14*Math.sin(i+t*3),2+i%6,1.6)
   }
  }
  if(near(10980,2150,940)){
   for(const a of [10608,11342]){
    waveBanner(c,x,y,a,2008,t)
    star(a-16,2093,1.65*Math.max(0,Math.sin(t*2+a))**5)
   }
   shine('M10868 1784l112 -124 110 124 -110 132Z',10860,1660,240,260,.14)
   for(const a of [10383,11540])glow(a,2113,91+12*Math.sin(t*3+a),'#ffb62e9c')
   const q=Math.max(0,1-Math.hypot(px-10980,py-2350)/510)
   glow(10980,2250,218+q*216+20*Math.sin(t*2),'#ffde7b66')
   c.save();c.globalAlpha=q;glow(10980,2250,480,'#fff6cbdc');c.restore()
   for(let i=0;i<54;i++){
    const p=(i*.618+t*(.068+.008*(i%5)))%1
    c.save();c.translate(10140+(i*277+p*690)%1660+37*Math.sin(i+t*2),1600+p*1260)
    c.rotate(t*1.5+i);c.scale(.8+(i%4)*.11,.72+.41*Math.sin(t*3+i))
    c.globalAlpha=Math.min(1,7*p,7-7*p)
    c.fillStyle=i%3?'#ffb4cf':'#ffe7ee'
    c.fill(new Path2D('M-11 0Q-5 -10 9 -5L6 -1L11 1Q4 10 -11 0'));c.restore()
   }
  }
  if(near(10880,7110,1020)){
   glow(10620,6930,103+27*Math.cos(2*t),'#20d9ff7e')
   for(const [a,b] of [[10188,6600],[10615,6365],[10872,6870],[10902,6734],[11015,6631],[10986,7038],[10042,7012]]){
    const v=Math.max(0,Math.sin(t*2+a))**6
    glow(a,b,48*v+.1,'#ffc4ffa8');star(a,b,1.8*v)
   }
  }
  const kind=land.mask[land.node(px,py)]
  if(moving&&(kind===4||kind===5&&py<5574))sparks(px,py,kind===4&&px<8220?'#adf556':'#d1ffff',13)
 }
 c.restore()
 return active
}

// Capture only the portion of the foreground that can cover the actor.
function desertDepth(){
 const surface=document.createElement("canvas"),copy=surface.getContext("2d")
 const tmp=document.createElement('canvas'),g=tmp.getContext('2d')
 const front=new Path2D()
 const posts=[[164,0,3410],[1088,8,3416],[210,-41,3120],[1042,-31,3144]].map(([a,b,base])=>{
  const rear=base<3300,end=rear?221:274
  const path=new Path2D()
  path.moveTo(a,85+b)
  for(const [dx,dy] of [[5,96],[16,104],[16,117],[11,129],[20,135],[21,166],[18,end-34],[22,end-28],[20,end-3],[11,end],[-12,end],[-21,end-6],[-21,end-33],[-18,end-39],[-18,170],[-21,165],[-20,135],[-11,129],[-17,119],[-16,105],[-5,96]])path.lineTo(a+dx*(rear?.85:1),dy+b)
  path.closePath()
  return {path,base,center:4720+a*8/3}
 })
 for(const [a,b,u,v] of [[274,146,261,273],[334,171,319,292],[387,189,374,307],[464,209,456,323],[554,224,550,339],[628,230,628,344],[695,225,703,341],[781,213,788,332],[865,193,871,316],[965,159,967,290]]){
  front.moveTo(a-5,b);front.lineTo(a+5,b);front.lineTo(u+5,v);front.lineTo(u-5,v);front.closePath()
  front.moveTo(a+7,b);front.arc(a,b,7,0,7)
 }
 front.moveTo(224,117);front.quadraticCurveTo(622,331,1028,119)
 front.lineTo(1028,131);front.quadraticCurveTo(622,343,224,129);front.closePath()
 return (c,x,y,w,h,t,px,foot,moving,span=99)=>{
  if(x+w<5070||x>7700||y+h<2840||y>3660)return
  const {a:s,d:r}=c.getTransform()
  const weight=moving&&foot>3040&&foot<3560?Math.max(0,Math.sin(Math.PI*(px-5320)/2120))*(px>5320&&px<7440?1:0):0
  const offset=z=>Math.round(r*(1+weight*6)*Math.sin(t*5.8-z*.002)*Math.max(0,Math.sin(Math.PI*(z-5320)/2120)))
  c.save();c.resetTransform()
  const width=c.canvas.width,height=c.canvas.height
  if(surface.width!==width||surface.height!==height){surface.width=width;surface.height=height}
  copy.drawImage(c.canvas,0,0)
  for(let i=Math.max(0,Math.round((5320-x)*s));i<Math.min(width,(7440-x)*s);i+=9){
   const z=x+i/s,d=offset(z),k=(z-6380)/1060
   const top=Math.max(0,Math.floor((3226-286*k*k-y)*r)),end=Math.min(height,Math.ceil((3660-298*k*k-y)*r))
   if(!d||end<=top)continue
   const strip=Math.min(9,width-i),pad=Math.ceil(24*r)
   if(top>0&&end<height&&end-top>pad*2){
    c.drawImage(surface,i,top,strip,pad,i,top,strip,pad+d)
    c.drawImage(surface,i,top+pad,strip,end-top-2*pad,i,top+pad+d,strip,end-top-2*pad)
    c.drawImage(surface,i,end-pad,strip,pad,i,end-pad+d,strip,pad-d)
   }else c.drawImage(surface,i,top,strip,end-top,i,top+d,strip,end-top)
  }
  c.restore()
  if(px<5010||px>7750||foot<2810||foot>3660)return
  const half=span/2+14,above=span*1.65+12
  const l=Math.max(0,Math.floor((px-x-half)*s)),b=Math.max(0,Math.floor((foot-y-above)*r))
  const W=Math.min(width-l,Math.ceil(2*half*s)),H=Math.min(height-b,Math.ceil((above+15)*r))
  if(W<=0||H<=0)return
  if(tmp.width<W||tmp.height<H){tmp.width=W+8;tmp.height=H+8}
  g.drawImage(c.canvas,l,b,W,H,0,0,W,H)
  const dy=offset(px)/r
  return {dy,paint(){
   function redraw(path,offsetY){
   c.save();c.translate(4720-x,2660-y+offsetY);c.scale(8/3,8/3);c.clip(path);c.resetTransform()
   c.drawImage(tmp,0,0,W,H,l,b,W,H);c.restore()
   }
   const k=(px-6380)/1060
   if(foot<3600-244*k*k)redraw(front,dy)
   for(const {path,base,center} of posts)if(foot<base&&Math.abs(px-center)<half+65)redraw(path,0)
  }}
 }
}

// Read each fluttering strip from an immutable snapshot of this frame.
let flagBuffer
function waveBanner(c,x,y,a,b,t){
 const {a:s,d:r}=c.getTransform()
 if(!flagBuffer)flagBuffer=document.createElement('canvas')
 const W=Math.ceil(176*s),H=Math.ceil(330*r)
 if(flagBuffer.width!==W||flagBuffer.height!==H){flagBuffer.width=W;flagBuffer.height=H}
 const buf=flagBuffer.getContext('2d')
 buf.clearRect(0,0,W,H)
 buf.drawImage(c.canvas,(a-88-x)*s,(b-y)*r,W,H,0,0,W,H)
 c.save();c.translate(a,b)
 c.clip(new Path2D('M-70 0H70V270L47 249L0 322L-48 249L-70 270Z'))
 for(let i=0;i<H;i+=5){
  const u=i/H,p=3*t-5*u+a,dx=u*(7*Math.sin(p)+3*Math.sin(p*1.57))
  c.drawImage(flagBuffer,0,i,W,6,-88+dx,i/r,W/s,6/r)
  c.fillStyle='rgba(3,9,76,'+(.11*(1+Math.cos(p))*u)+')'
  c.fillRect(-72,i/r,144,5/r)
 }
 c.restore()
}
