'use strict'
// Painted walk corridors in 700 x 840 art coordinates. Grid pitch 5, tile pitch 17.5.
const dunes=(()=>{
 const W=140,H=168,mask=new Uint8Array(W*H)
 const xy=n=>[n%W*5,Math.floor(n/W)*5]
 function paint(r,...points){
  let [x,y]=points
  for(let j=2;j<points.length;j+=2){
   const a=points[j],b=points[j+1],len=Math.ceil(Math.hypot(a-x,b-y))
   for(let k=0;k<=len;k++){
    const cx=x+(a-x)*k/len,cy=y+(b-y)*k/len
    for(let v=Math.ceil((cy-r)/5);v<=(cy+r)/5;v++)
     for(let u=Math.ceil((cx-r)/5);u<=(cx+r)/5;u++)
      if(Math.hypot(5*u-cx,5*v-cy)<=r)mask[v*W+u]=1
   }
   x=a;y=b
  }
 }
 // Entrance and two shores of the oasis
 paint(28,350,810,345,760)
 paint(15,245,820,330,797,402,816)
 paint(14,340,770,343,716,338,698)
 paint(6,338,698,338,676)
 paint(14,345,757,257,738,143,714,83,685,60,642,64,605,100,561,155,541,248,515,350,505)
 paint(15,345,758,455,737,550,727,617,699,639,655,629,605,589,562,501,528,433,513,350,505)
 paint(11,164,726,214,755,283,784,340,790,415,761,520,739,609,719)
 paint(10,627,652,587,666)
 paint(9,103,561,50,564,15,560)
 // Crossroads
 paint(17,350,516,342,453,350,385,350,287)
 paint(19,282,392,327,410,381,400,410,410)
 paint(11,338,460,311,444,285,455)
 paint(11,352,312,315,315)
 // Canyon and both bridges
 paint(10,319,399,268,379,257,353,219,330,169,329)
 paint(8,205,324,205,312)
 paint(8,170,328,132,340,97,332,72,321)
 paint(8,70,322,100,301,112,286,85,256,67,243,87,222,117,202,161,179)
 paint(10,280,383,229,401,201,412,177,433)
 paint(7,182,429,149,445,126,441,103,434,76,442,61,442)
 // Eastern ring around Star Lake
 paint(8,365,391,392,368,417,357,443,344)
 paint(7,578,274,620,261,647,240)
 paint(9,372,392,412,368,460,331,495,320,549,296,581,272,631,239,676,208)
 paint(8,543,299,611,278,657,265,686,254)
 paint(9,369,404,435,426,480,466,531,490,568,497,618,492,667,451,666,416,688,398)
 paint(8,565,498,607,533,626,550,662,520,687,514)
 paint(8,605,542,590,561)
 paint(8,667,448,687,459)
 // Temple approaches, plaza and pyramid steps
 paint(12,350,286,292,253,253,216,206,202,168,177,130,151,60,130,20,115)
 paint(11,350,286,407,257,451,217,500,196,562,174,589,148,654,117,677,126)
 paint(8,627,134,662,156,684,183,671,208)
 paint(9,257,219,308,216,350,193,399,216,455,219)
 paint(9,250,214,247,195,304,184,351,162,396,183,451,193,462,211)
 paint(22,343,199,362,199)
 paint(10,350,184,350,121)
 paint(6,351,149,305,151,290,145)
 paint(7,352,149,410,150)
 paint(8,118,148,79,118,90,102,146,104,183,111)
 // Exclude solid sprite bases
 for(const [,type,x,y,w] of sandLayout.objects){
  if(type<3)continue
  for(let n=0;n<mask.length;n++)if(mask[n]){
   const [a,b]=xy(n)
   if(Math.abs(a-x*7)<w*3 && Math.abs(b-y*8.4+5)<w*1.3)mask[n]=0
  }
 }
 const start=161*W+70
 function nearest(x,y){
  let best=-1,d=Infinity
  for(let n=0;n<mask.length;n++)if(mask[n]){
   const [a,b]=xy(n),v=(x-a)**2+(y-b)**2
   if(v<d){best=n;d=v}
  }
  return best
 }
 function edge(n,m){
  if(!mask[n]||!mask[m]||n===m)return 0
  const dx=m%W-n%W,dy=Math.floor(m/W)-Math.floor(n/W)
  if(Math.abs(dx)>1||Math.abs(dy)>1)return 0
  if(dx&&dy)return mask[n+dx]&&mask[n+dy*W]?7071:0
  return 5000
 }
 function path(from,to){
  if(from===to||!mask[to]||!mask[from])return []
  const queue=[from],prev=new Int32Array(mask.length).fill(-1)
  prev[from]=from
  for(let j=0;j<queue.length;j++){
   const n=queue[j]
   for(const d of [1,-1,W,-W,W+1,W-1,1-W,-1-W]){
    const m=n+d
    if(prev[m]!==-1||!edge(n,m))continue
    prev[m]=n
    if(m===to){
     const route=[]
     for(let k=m;k!==from;k=prev[k])route.push(k)
     return route.reverse()
    }
    queue.push(m)
   }
  }
  return []
 }
 function rough(n){const [x,y]=xy(n);return x<287&&y>190&&y<475||x>450&&y>200&&y<515}
 return {xy,mask,start,nearest,path,edge,rough}
})()

// Four poses per stride. Keep foot changes tied to distance, including diagonals.
const desertGait=(()=>{
 const speed=162,stepLength=64.8
 function pose(actor,dir,steps){
  const frame=1+Math.floor(2*steps)%4
  // Chris's second profile pose is a blink. Use the open-eyed stance between blinks.
  if(frame===2&&actor==='chris'&&(dir==='left'||dir==='right')&&Math.floor(steps/2)%5!==4)return dir+4
  return dir+frame
 }
 function advance(speedNow,remaining,dt){
  // Reach cruising speed in 150 ms. Brake only at the final destination.
  const accel=1080
  const next=Math.min(speed,speedNow+accel*dt,Math.sqrt(2*accel*remaining))
  return {speed:next,travel:(speedNow+next)*dt/2}
 }
 return {speed,stepLength,pose,advance}
})()
