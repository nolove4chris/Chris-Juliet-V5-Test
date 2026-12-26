'use strict'
// The town publishes its visual phase on <html>. Direct field entry has no town.
const desertClock=(()=>{
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',hourCycle:'h23'})
 function real(date=new Date()){
  const h=Number(clock.format(date))
  return h<6||h>=23?'late':h<11?'morning':h<17?'day':h<19?'sunset':'night'
 }
 const dark=p=>p==='late'||p==='night'
 // Preview lighting must never qualify a daytime visit for a nocturnal encounter.
 return {real,dark,canHaunt:date=>dark(real(date))}
})()

function fieldLighting(override,refresh){
 // RGB, tint strength, night light intensity, warm directional light
 const palette={
  morning:[255,226,173,.115,0,.14],day:[255,255,255,0,0,0],
  sunset:[157,43,76,.29,.19,.32],night:[15,28,89,.57,.83,0],late:[8,15,58,.71,1,0]
 }
 const root=document.documentElement
 const resolve=()=>Object.hasOwn(palette,override)?override:
  Object.hasOwn(palette,root.dataset.sky)?root.dataset.sky:desertClock.real()
 let phase=resolve(),from=palette[phase],start=-Infinity
 function state(t){
  const u=Math.min(1,Math.max(0,(t-start)/3200)),k=u*u*(3-2*u)
  return u===1?palette[phase]:from.map((v,i)=>v+(palette[phase][i]-v)*k)
 }
 function update(){
  const next=resolve()
  if(phase===next)return
  const now=performance.now()
  from=state(now);phase=next;start=now;refresh()
 }
 const observer=new MutationObserver(update)
 observer.observe(root,{attributes:true,attributeFilter:['data-sky']})
 const timer=setInterval(update,1000)
 window.addEventListener('pageshow',update)
 document.addEventListener('visibilitychange',update)
 return {
  sample(t){return {values:state(t),night:desertClock.dark(phase),changing:t-start<3200}},
  close(){observer.disconnect();clearInterval(timer);window.removeEventListener('pageshow',update);document.removeEventListener('visibilitychange',update)}
 }
}

function desertLightPass(c,x,y,w,h,ms,inside,values,flame){
 const [r,g,b,tint,level,warm]=values,t=ms/1000
 if(!tint)return
 c.save()
 c.globalAlpha=tint*(inside ? .46 : 1)
 c.fillStyle='rgb('+[r,g,b].map(Math.round).join(',')+')'
 c.fillRect(0,0,w,h)
 if(warm&&!inside){
  const sky=c.createLinearGradient(0,0,w,h*.68)
  sky.addColorStop(0,'#fff4bf');sky.addColorStop(.55,'#fe964840');sky.addColorStop(1,'#9f355a00')
  c.globalAlpha=warm;c.fillStyle=sky;c.fillRect(0,0,w,h)
 }
 if(!level){c.restore();return}
 c.translate(-x,-y)
 function visible(a,b,u,v){return a+u>x&&a-u<x+w&&b+v>y&&b-v<y+h}
 function pool(a,b,u,v,color,power){
  if(!visible(a,b,u,v)||power<=0)return
  c.save();c.translate(a,b);c.scale(u,v)
  const l=c.createRadialGradient(0,0,0,0,0,1)
  l.addColorStop(0,color);l.addColorStop(.4,color+'91');l.addColorStop(1,color+'00')
  c.globalAlpha=Math.min(1,power*level);c.fillStyle=l;c.fillRect(-1,-1,2,2);c.restore()
 }
 function lamp(a,b,radius,color='#ffac48',strength=1){
  const p=strength*(.89+.07*Math.sin(t*4+a)+.04*Math.cos(t*8+b))
  pool(a,b,radius,radius,color,.52*p)
  pool(a,b,radius*.24,radius*.27,'#fff6c2',.69*p)
  pool(a,b+radius*.49,radius*.88,radius*.28,color,.21*p)
 }
 if(inside){
  for(const [a,b,s] of R8.fires)pool(a,b,s*3.5,s*2.4,'#ff732e',.45+.045*Math.sin(t*7+a))
  pool(3264,1480,375,320,'#9d1630',.34)
  c.restore();return
 }
 // Gate, throne approach and the coals along the outer wall.
 for(const a of [5932,6350])lamp(a,7310,135)
 pool(6140,7580,350,410,'#ffb24b',.64)
 pool(6140,7780,480,175,'#ffd273',.39)
 for(const [a,b] of [[3176,2778],[3352,2782],[3170,2946]])lamp(a,b,125)
 for(const [a,b] of [[2010,3380],[2760,3640],[3920,3256],[4450,3160]])lamp(a,b,156,'#ff6128',.75)
 // Reflected moonlight on stone and bone.
 pool(1530,4760,375,540,'#accaff',.23)
 pool(2610,6440,965,370,'#b0c8ff',.28+.04*Math.sin(t))
 for(const [a,b] of [[5158,2940],[7620,2948],[5280,2824],[7496,2850]])lamp(a,b,104,'#ffce69',.68)
 pool(6390,3350,1170,218,'#a6baff',.2)
 // Cool glow from the waterfall and a moving moon path on open water.
 pool(9600,4170,565,435,'#52eaff',.45)
 if(visible(9550,4750,1200,770)){
  for(let i=0;i<12;i++){
   const q=i/11
   pool(9520+58*Math.sin(t*.7+3*i),4290+q*902+10*Math.sin(t+i),120+q*205,40+24*q,'#adfaff',.16+.07*Math.sin(t*2+i))
  }
  for(let i=0;i<23;i++){
   const a=8920+i*163%1380+19*Math.sin(t*.46+i),b=4720+Math.cos(i*41)*465+16*Math.cos(t*.66+i)
   const p=Math.max(0,Math.sin(t*1.43+i*17))
   pool(a,b,22,22,'#66ffee',.47*p);pool(a,b,4,4,'#eaffff',p)
  }
 }
 pool(10620,6960,485,255,'#725bff',.49)
 for(const [a,b] of [[10188,6600],[10615,6365],[10872,6870],[11015,6631],[8512,7600],[7440,7990]])pool(a,b,195,193,'#d373ff',.4+.12*Math.sin(1.8*t+a))
 pool(6888,1320,335,325,'#48beff',.46)
 for(const a of [6150,7670])lamp(a,1096,142,'#ffd27e',.75)
 pool(10280,535,730,295,'#d51947',.35+.04*Math.sin(t))
 for(const a of [9462,9708])pool(a,777,235,236,'#28ccff',.54*flame)
 pool(10980,2210,455,460,'#58cbff',.51)
 for(const a of [10383,11540])lamp(a,2113,266)
 c.restore()
}
