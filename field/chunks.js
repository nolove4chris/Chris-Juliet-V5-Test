'use strict'
const fieldGrid=(()=>{
 const size=512,cols=24,rows=18,width=size*cols,height=size*rows
 const limit=(a,b,v)=>Math.min(b,Math.max(a,v))
 // Keep a minimum 3 x 5 window, shifted inward at map edges.
 function windowAt(x,y,w,h){
  const cx=Math.floor((x+w/2)/size),cy=Math.floor((y+h/2)/size)
  const nx=Math.min(cols,Math.max(3,2*Math.ceil(w/(2*size))+1))
  const ny=Math.min(rows,Math.max(5,2*Math.ceil(h/(2*size))+1))
  const left=limit(0,cols-nx,cx-Math.floor(nx/2))
  const top=limit(0,rows-ny,cy-Math.floor(ny/2))
  const ranks=[]
  for(let j=top;j<top+ny;j++)for(let i=left;i<left+nx;i++){
   const visible=(i+1)*size>x&&i*size<x+w&&(j+1)*size>y&&j*size<y+h
   ranks.push([j*cols+i,(visible?0:100)+Math.hypot(i-cx,j-cy)])
  }
  return ranks.sort((a,b)=>a[1]-b[1]).map(a=>a[0])
 }
 // Actual viewport plus one ring. The visible tiles always precede
 // speculative work, including the offset artwork around the spring.
 function ahead(x,y,w,h,vx,vy){
  const left=limit(0,cols-1,Math.floor(x/size)-1)
  const top=limit(0,rows-1,Math.floor(y/size)-1)
  const right=limit(0,cols-1,Math.ceil((x+w)/size))
  const bottom=limit(0,rows-1,Math.ceil((y+h)/size))
  const cx=x+w/2,cy=y+h/2,mag=Math.hypot(vx,vy)||1
  const ranks=[]
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const a=i*size,b=j*size
   const visible=a<x+w&&a+size>x&&b<y+h&&b+size>y
   const dx=a+size/2-cx,dy=b+size/2-cy
   ranks.push([j*cols+i,(visible?0:100000)+Math.hypot(dx,dy)-.55*(dx*vx+dy*vy)/mag])
  }
  return ranks.sort((a,b)=>a[1]-b[1]).map(p=>p[0])
 }
 // Exact visible tiles, then a bounded set in the direction of travel.
 // At the portcullis reserve alternate-layer tiles before crossing the threshold.
 function plan(x,y,w,h,vx,vy,inside,atGate,spare){
  const needed=[],near=[],switching=[]
  for(const i of ahead(x,y,w,h,vx,vy)){
   if(i>=408)continue
   const a=i%cols*size,b=Math.floor(i/cols)*size
   const castle=i%cols>=1&&i%cols<=10&&i<144
   const id=inside&&castle?i+500:i
   if(a<x+w&&b<y+h&&a+size>x&&b+size>y){
    needed.push(id)
    if(castle&&atGate)switching.push(inside?i:i+500)
   }else near.push(id)
  }
  return {needed,order:needed.concat(switching,near.slice(0,Math.max(2,spare-switching.length)))}
 }
 function stream(fetchTile,notify,capacity=6,parallel=4){
  const recent=new Map()
  let reused=0
  function retire(id,t){
   if(!capacity||t.state!=='ready'){release(t);return}
   recent.set(id,t)
   if(recent.size>capacity){
    const oldest=recent.keys().next().value
    release(recent.get(oldest));recent.delete(oldest)
   }
  }
  const active=new Map()
  let live=true,running=0,order=[],evicted=0
  function release(t){clearTimeout(t.timer);t.abort?.abort();t.asset?.close?.()}
  function pump(){
   if(!live)return
   for(const id of order){
    if(running>=parallel)break
    const t=active.get(id)
    if(t.state!=='queued')continue
    t.abort=new AbortController()
    t.state='loading';running++
    const timeout=setTimeout(()=>t.abort.abort(),10000)
    Promise.resolve().then(()=>fetchTile(id,t.abort.signal,t.retry)).then(asset=>{
     if(active.get(id)!==t){asset.close?.();return}
     t.asset=asset;t.state='ready';t.retry=0
    },()=>{
     if(active.get(id)!==t)return
     t.state='error'
     t.timer=setTimeout(()=>{t.state='queued';pump()},Math.min(30000,350*2**t.retry++))
    }).finally(()=>{clearTimeout(timeout);running--;if(live){notify();pump()}})
   }
  }
  function retryFailed(){
   for(const t of active.values())if(t.state==='error'){clearTimeout(t.timer);t.state='queued'}
   pump()
  }
  function set(ids){
   if(!live)return
   order=ids
   for(const [id,t] of active)if(!ids.includes(id)){active.delete(id);retire(id,t);evicted++}
   for(const id of ids)if(!active.has(id)){
    if(recent.has(id)){active.set(id,recent.get(id));recent.delete(id);reused++}
    else active.set(id,{state:'queued',retry:0})
   }
   pump()
  }
  function close(){live=false;for(const t of active.values())release(t);active.clear();for(const t of recent.values())release(t);recent.clear()}
  return {active,set,close,retryFailed,get reused(){return reused},get evicted(){return evicted}}
 }
 return {width,height,cols,rows,size,limit,windowAt,ahead,plan,stream}
})()
