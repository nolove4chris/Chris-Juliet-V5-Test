'use strict'
// All scene, pointer and collision coordinates stay in logical pixels.
const fieldDensity=(()=>{
 function plan(w,h,dpr,standard=false,limited=false){
  const target=standard?1:Math.min(3,Math.max(2,Number(dpr)||1))
  const scale=Math.min(target,4096/w,4096/h,Math.sqrt((limited?2000000:3600000)/(w*h)))
  const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale))
  return {width,height,sx:width/w,sy:height/h}
 }
 function apply(canvas,ctx,w,h,standard){
  const p=plan(w,h,window.devicePixelRatio,standard,navigator.deviceMemory<=4)
  if(canvas.width!==p.width||canvas.height!==p.height){
   canvas.width=p.width;canvas.height=p.height
  }
  ctx.setTransform(p.sx,0,0,p.sy,0,0)
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality=standard?'low':'high'
  return p
 }
 function watch(resize){
  let query
  function rebind(){
   query?.removeEventListener?.('change',rebind)
   query=window.matchMedia?.('(resolution: '+(window.devicePixelRatio||1)+'dppx)')
   query?.addEventListener?.('change',rebind)
   resize()
  }
  window.addEventListener('resize',resize)
  rebind()
  return ()=>{
   window.removeEventListener('resize',resize)
   query?.removeEventListener?.('change',rebind)
  }
 }
 return {plan,apply,watch}
})()
