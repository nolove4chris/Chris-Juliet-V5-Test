'use strict'
function desertWeather(p,world){
 const {ox,oy}=world,K=4096/760,TAU=Math.PI*2
 const palms=[[87,26,34],[163,22,33],[264,29,22],[317,17,23],[463,54,22],[581,33,32],[656,81,27],[121,91,17],[24,182,31],[730,210,24],[531,322,32],[455,401,24],[484,496,26],[719,420,28],[696,578,16],[219,737,28],[322,723,35],[484,735,32],[603,771,27],[747,753,31],[12,794,27],[53,948,38],[116,998,30],[171,1042,22],[215,1036,19],[486,1058,18],[610,1008,30],[699,973,34],[742,939,22]]
 const falls=[[409,767,405,816,36],[657,553,650,597,23]]
 let t=0,active=false,lastFoot=-1,wasWet=false
 const splashes=[]
 function oval(x,y,rx,ry,color,width){
  p.beginPath();p.ellipse(x,y,rx,ry,0,0,TAU)
  if(width){p.lineWidth=width;p.strokeStyle=color;p.stroke()}else{p.fillStyle=color;p.fill()}
 }
 function fall(x,y,ex,ey,w){
  active=true
  // Accelerating streams and ballistic spray at the plunge pool.
  p.save();p.lineCap='round'
  for(let i=0;i<65;i++){
   const lane=Math.sin(i*27.21)*.47
   const f=(t*(1.32+.18*Math.sin(i))+i*.618)%1
   const u=.16*f+.84*f*f,v=Math.min(1,u+.035+f*.18)
   const a=x+w*lane,b=ex+w*lane*1.11
   p.beginPath();p.moveTo(a+(b-a)*u,y+(ey-y)*u)
   p.lineTo(a+(b-a)*v,y+(ey-y)*v)
   p.lineWidth=w*(.018+.026*(i%4)/3)
   p.strokeStyle=i%3?'rgba(255,255,255,.78)':'rgba(49,201,255,.65)';p.stroke()
  }
  for(let i=0;i<4;i++){
   const f=(i*.25+t*.6)%1
   oval(ex,ey+1,w*(.42+f*.6),w*(.12+f*.25),'rgba(217,255,255,'+(.92*(1-f))+')',.6)
  }
  for(let i=0;i<60;i++){
   const f=(i*.417+t*(1.5+.4*Math.cos(i)))%1
   const a=ex+w*(.46*Math.sin(i*2.7)+f*.31*Math.sin(i*17))
   const b=ey-4*f*(1-f)*(2+5*Math.sin(i)**2)+f*3
   oval(a,b,1.25-f,.85-f*.6,'rgba(246,255,255,'+(1-f*.8)+')')
  }
  p.restore()
 }
 function crown(x,y,r,a=x,b=y){
  active=true
  p.save();p.translate(x,y);p.scale(r,r)
  const breeze=Math.sin(1.5*t+a*.014)*.051+Math.sin(2.2*t+b*.009)*.018
  for(const side of [-1,1])for(let j=0;j<3;j++){
   const length=[.72,.96,.78][j],rise=[-.43,-.24,.04][j],end=[-.26,.18,.59][j]
   p.save();p.scale(side,1)
   const sway=breeze*side+.024*Math.sin(t*1.75+j)
   p.beginPath();p.moveTo(0,0)
   p.bezierCurveTo(.23,rise-.08,.68,rise-.10+sway,length+sway,end+sway)
   p.bezierCurveTo(.56,rise+.102+sway,.29,rise+.09,.02,.04)
   const g=p.createLinearGradient(0,0,length,end)
   g.addColorStop(0,'#356514');g.addColorStop(.52,'#97cc16');g.addColorStop(.87,'#508c08');g.addColorStop(1,'#31510c')
   p.fillStyle=g;p.fill();p.lineWidth=.021;p.strokeStyle='#213a0b';p.stroke()
   p.beginPath();p.moveTo(.04,0);p.bezierCurveTo(.23,rise,.63,rise+sway,length*.94+sway,end-.075+sway)
   p.lineWidth=.014;p.strokeStyle='#edff80';p.stroke();p.restore()
  }
  p.restore()
 }
 function landscape(ms,x,y,w,h){
  t=ms/1000;active=false;if(world.frame)return
  for(const [k,[ax,ay]] of (world.origins||[[ox,oy]]).entries()){
   const left=x-ax,top=y-ay,low=(world.patches?.[k][0]||0)*512,high=k===2?world.springEnd:(world.patches?.[k][1]||12)*512
   if(left>4096||top>high||left+w<0||top+h<low)continue
   landscapeBand(left,top,w,h,low,high)
  }
 }
 function landscapeBand(left,top,w,h,low,high){
  p.save();p.translate(-left,-top);p.lineCap='round'
  for(const [a,b] of desertRipples){
   if(b<low||b>=high||a<left-24||a>left+w+24||b<top-8||b>top+h+8)continue
   active=true
   const phase=t*1.9+a*.032+b*.045,l=9+10*Math.sin(phase*.63)**2
   const u=a+5*Math.sin(phase*.76),v=b+3*Math.sin(phase)
   p.globalAlpha=.12+.63*Math.max(0,Math.sin(phase))**3
   p.strokeStyle='#eaffff';p.lineWidth=2.5
   p.beginPath();p.moveTo(u-l,v);p.quadraticCurveTo(u,v+4*Math.cos(phase),u+l,v-1);p.stroke()
   if(Math.cos(phase)>.96){p.globalAlpha=.8;oval(u,v,2.5,1.35,"white")}
  }
  p.globalAlpha=1;p.scale(K,K)
  function near(a,b){return b*K>=low&&b*K<high&&a*K>left-300&&a*K<left+w+300&&b*K>top-380&&b*K<top+h+300}
  for(const f of falls)if(near(...f))fall(...f)
  for(const tree of palms)if(near(...tree))crown(...tree)
  p.restore()
 }
 function prop(id,x,y,w,h,a,b){
  if(id===10)crown(x+w*.5,y+h*.25,w*.44,a,b)
  if(id===18){
   crown(x+w*.35,y+h*.2,w*.275,a,b)
   fall(x+w*.69,y+h*.45,x+w*.64,y+h*.62,w*.10)
  }
 }
 // Use the same projected curtain as the animated waterfall.
 function inCascade(px,py,wet){
  if(!wet)return false
  const [sx,sy,ex,ey,width]=falls[0]
  const depth=((py+44-oy)/K-sy)/(ey-sy)
  return depth>=0&&depth<=1.03&&
   Math.abs((px-ox)/K-(sx+(ex-sx)*depth))<=width*(.5+.05*depth)
 }
 let enteredFall=-Infinity,wasUnder=false
 function feet(px,py,x,y,wet,moving,distance,under=false){
  if(under&&!wasUnder){
   enteredFall=t
   splashes.length=0
  }
  wasUnder=under
  if(under){
   wasWet=false
   // One wide burst on entry, then a low spray while standing in the flow.
   const age=t-enteredFall
   for(let i=0;i<32;i++){
    const burst=i<18
    const f=burst?age/.58:(age*2.3+i*.618)%1
    if(f>=1)continue
    const side=i%2?1:-1
    const dx=side*(5+f*(burst?62:32)*(.55+.45*Math.sin(i*17)**2))
    const dy=-4*f*(1-f)*(burst?54:24)*(.5+.5*Math.cos(i*11)**2)+f*9
    oval(px-x+dx,py+41-y+dy,3-1.7*f,4-2*f,'rgba(230,255,255,'+(1-f)+')')
   }
   return true
  }
  const foot=Math.floor(distance/desertGait.stepLength)
  if(wet&&(!wasWet||moving&&foot!==lastFoot))splashes.push([px+(foot%2?7:-7),py+33,t])
  lastFoot=foot;wasWet=wet
  if(wet){
   active=true
   oval(px-x,py+33-y,21,5,'#23bad9a8')
   oval(px-x,py+33-y,22+2*Math.sin(t*4),6,'#ceffffe0',1.6)
  }
  while(splashes.length&&t-splashes[0][2]>.67)splashes.shift()
  for(const [a,b,start] of splashes){
   active=true
   const f=(t-start)/.67,u=a-x,v=b-y
   p.save();p.globalAlpha=1-f
   oval(u,v,9+f*38,3+f*12,'#cfffff',2)
   for(let i=0;i<12;i++){
    const j=Math.min(1,f*1.43),dx=(i%2?1:-1)*(6+j*(17+i%4*7))
    const dy=-4*j*(1-j)*(13+(i*17)%25)+j*(i%5-2)*3
    if(j<1)oval(u+dx,v+dy,2.5-j,3.6-j,'#e4ffff')
   }
   p.restore()
  }
  return active
 }
 // Coordinates relative to the shrine painting at half scale. Use the same
 // pixels as the terrain for the trunk, pillar and overlapping undergrowth.
 const leaves=[],foreground=new Image()
 if(!world.frame)foreground.src='field/shrine.webp'
 let inside=false,entered=-Infinity
 const foliage='M251 297 Q261 301 263 310 Q260 291 253 280 Q270 287 274 305 Q278 284 290 280 L284 311 L299 305 L293 324 L292 342 L262 349 L252 337Z'
 function brushLayer(x,y){
  if(!foreground.naturalWidth)return
  const age=t-entered
  const sway=5*Math.max(0,1-age/.52)*Math.sin(Math.min(age,.52)*36)
  p.save();p.translate(ox+460-x,oy+3830-y);p.scale(2,2)
  p.clip(new Path2D(foliage))
  p.drawImage(foreground,60+sway,148,318,250)
  p.restore()
 }
 function contact(px,py,x,y,moving){
  const u=(px-ox-460)/2,v=(py+44-oy-3830)/2
  // Foot contact only. A narrow release margin absorbs edge jitter.
  const hit=Math.max(Math.abs(u-273)/23,Math.abs(v-319)/30)
  if(!inside&&hit<=1&&moving){
   entered=t
   for(let j=0;j<7;j++)leaves.push({
    x:271+Math.random()*12-6,y:318+Math.random()*10-5,
    dx:(j-3)*16, rise:24+Math.random()*22,
    phase:Math.random()*TAU,start:t,span:.58+Math.random()*.19})
  }
  inside=hit<=(inside?1.08:1)
  // Draw from field coordinates once, before actors and outside shrine transforms.
  if(t-entered<.52)brushLayer(x,y)
  return inside
 }
 function shrine(px,py,x,y){
  const u=(px-ox-460)/2,v=(py+44-oy-3830)/2
  if(!leaves.length&&!(u>50&&u<325&&v>210&&v<386))return
  p.save();p.translate(ox+460-x,oy+3830-y);p.scale(2,2)
  if(foreground.naturalWidth&&u<340){
   function layer(path){
    p.save();p.clip(new Path2D(path));p.drawImage(foreground,60,148,318,250);p.restore()
   }
   layer('M166 237 L178 237 L191 341 L174 349Z M194 207 L244 204 L252 344 L261 353 L261 381 L191 368 L201 339 L203 245Z')
   layer('M61 327 Q109 293 146 298 L153 308 L179 322 L195 317 L193 356 L154 368 L99 395 L82 366 L69 361Z')
  }
  for(let i=leaves.length-1;i>=0;i--){
   const leaf=leaves[i],f=(t-leaf.start)/leaf.span
   if(f>=1){leaves.splice(i,1);continue}
   active=true
   p.save()
   p.translate(leaf.x+leaf.dx*f+5*f*Math.sin(f*9+leaf.phase),leaf.y-4*leaf.rise*f*(1-f)+16*f*f)
   p.rotate(leaf.phase+Math.sin(f*9)*1.2+f*3)
   p.scale(1,.35+.65*Math.abs(Math.cos(f*7+leaf.phase)))
   p.globalAlpha=Math.min(1,5*(1-f))
   p.fillStyle=leaf.phase<3?'#bade3e':'#65b927';p.strokeStyle='#355513';p.lineWidth=.65
   p.beginPath();p.moveTo(-7,0);p.quadraticCurveTo(-2,-7,7,0);p.quadraticCurveTo(0,7,-7,0);p.fill();p.stroke()
   p.strokeStyle='#f8f990';p.beginPath();p.moveTo(-5,0);p.lineTo(5,0);p.stroke();p.restore()
  }
  p.restore()
 }
 // Water highlights are seeded in world space, never tied to a camera pixel.
 function current(ms,x,y,w,h,surface){
  const now=ms*.001
  let visible=false
  p.save();p.lineCap='round'
  for(let j=Math.floor(y/38)-1;j<=(y+h)/38+1;j++){
   for(let i=Math.floor(x/72)-1;i<=(x+w)/72+1;i++){
    const seed=Math.sin(i*712.38+j*19.57)*2741.85
    const a=i*72+34+19*Math.sin(seed),b=j*38+16+9*Math.cos(seed*11)
    if(world.cell(a,b)<0)continue
    const n=world.cell(a,b)
    if(surface[n]!==2&&surface[n]!==3)continue
    if([n-3,n+3,n-1024,n+1024].some(m=>surface[m]!==2&&surface[m]!==3))continue
    visible=true
    const phase=now*1.94+seed,glint=.5+.5*Math.sin(phase)
    const u=a-x+12*Math.sin(phase*.8),v=b-y+4*Math.cos(phase*.8)
    const r=10+18*glint,dy=4*Math.sin(phase+.7)
    p.globalAlpha=.15+.58*glint
    p.beginPath();p.moveTo(u-r,v)
    p.bezierCurveTo(u-r*.55,v+dy*2,u+r*.36,v-dy,u+r,v+dy)
    p.strokeStyle='#a6fff6';p.lineWidth=2.8;p.stroke()
    p.beginPath();p.moveTo(u-r*.38,v+7);p.quadraticCurveTo(u,v+8-dy,u+r*.48,v+6)
    p.strokeStyle='#fcfff2';p.lineWidth=1.6;p.stroke()
    if(glint>.94&&Math.cos(seed)>.23){
     const shine=6*(glint-.94)/.06
     p.beginPath();p.moveTo(u-shine,v);p.lineTo(u+shine,v)
     p.moveTo(u,v-shine*1.4);p.lineTo(u,v+shine*1.4);p.stroke()
    }
   }
  }
  p.restore()
  return visible
 }
 // Local coordinates on a 300 x 300 sprite. Only outer fronds and blossom
 // clusters have hinges. No mask crosses the trunks, branches or the ground.
 const tips={
  10:[
   [87,49,[[80,27],[95,59],[69,66],[39,68],[9,87],[8,38]]],
   [57,95,[[45,82],[68,107],[55,136],[21,166],[13,130],[26,94]]],
   [126,14,[[76,0],[134,0],[119,25],[90,21],[75,16]]],
   [246,75,[[236,59],[265,61],[300,82],[300,126],[272,107],[249,91],[230,87]]],
   [234,144,[[215,147],[227,134],[242,146],[256,176],[248,199],[220,185]]]
  ],
  34:[
   [47,36,[[0,16],[49,15],[53,42],[25,53],[0,67]]],
   [26,81,[[0,69],[26,66],[30,95],[15,135],[0,138]]],
   [125,20,[[51,0],[128,0],[112,27],[84,21],[50,20]]],
   [185,55,[[172,41],[207,49],[220,72],[214,95],[190,84],[175,73]]],
   [167,130,[[137,126],[160,109],[175,136],[134,169]]],
   [274,111,[[257,95],[300,84],[300,141],[271,121]]],
   [273,149,[[262,130],[288,135],[300,166],[281,189],[269,166]]],
   [239,160,[[230,150],[252,154],[251,194],[220,200],[225,178]]]
  ],
  35:[
   [92,52,[[35,29],[89,24],[92,60],[43,77]]],
   [130,23,[[94,0],[161,0],[155,21],[118,30],[96,23]]],
   [36,124,[[0,99],[34,109],[43,135],[31,156],[0,156]]],
   [263,97,[[248,59],[300,57],[300,127],[271,116],[257,104]]],
   [262,157,[[247,148],[267,136],[300,134],[300,192],[248,190],[242,171]]],
   [187,173,[[172,169],[193,159],[219,182],[202,203],[176,191]]]
  ]
 }
 function outline(points){
  p.moveTo(...points[0])
  for(let i=1;i<points.length;i++)p.lineTo(...points[i])
  p.closePath()
 }
 function tree(img,left,top,width,height,a,b,mirror,id){
  active=true
  if(id===35){
   for(let k=0;k<5;k++){
    const f=(t*.32+k*.271+a*.03)%1
    const petal=[.11,.39,.54,.69,.87][k]+.032*Math.sin(t*1.5+k)
    const u=left+width*(mirror?1-petal:petal)
    const v=top+height*(.4+.68*f)
    p.save();p.translate(u,v);p.rotate(4*f+k)
    p.globalAlpha=Math.sin(f*Math.PI);oval(0,0,4,2,'#ffb2ce');p.restore()
   }
  }
  const clusters=tips[id]
  p.save()
  p.translate(left+(mirror?width:0),top)
  p.scale((mirror?-1:1)*width/300,height/300)
  p.save();p.beginPath();p.rect(0,0,300,300)
  for(const [,,points] of clusters)outline(points)
  p.clip('evenodd')
  p.drawImage(img,0,0,300,300)
  p.restore()
  const phase=a*.019+b*.008
  for(const [x,y,points] of clusters){
   const wind=Math.sin(t*1.65+phase+x*.014)+.31*Math.sin(t*2.55+phase+y*.03)
   const turn=wind*(id===35 ? .029 : .058)
   p.save();p.translate(x,y);p.rotate(turn);p.translate(-x,-y)
   p.beginPath();outline(points);p.clip()
   p.drawImage(img,0,0,300,300)
   p.restore()
  }
  p.restore()

 }
 return {current,tree,landscape,prop,feet,contact,shrine,inCascade}
}
