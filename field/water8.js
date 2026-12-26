'use strict'
// Author masks in reference-map pixels. Channels are open water, surf and waterfall.
function waterMap(river){
 const m=document.createElement('canvas')
 m.width=river?858:850;m.height=river?240:550
 const c=m.getContext('2d',{willReadFrequently:true})
 function fill(color,d){c.fillStyle=color;c.fill(new Path2D(d))}
 c.fillStyle='black';c.fillRect(0,0,m.width,m.height)
 if(river){
  fill('red','M112 0L194 0Q197 45 300 77Q398 115 504 70Q643 29 858 33V102Q677 99 553 146L479 174L388 198L348 205L266 184L232 162L250 155L230 131L207 128L192 136L146 88L169 95L185 85L158 68L136 72Z')
  fill('black','M268 208L288 131H299L302 157H331L333 131H350L352 220Z M222 112L232 102L245 105L249 124L217 126Z M427 171L430 161L456 164L460 144L485 136L475 162L490 185L440 193Z')
  fill('black','M263 198L290 145L350 142L350 221H260Z M412 163L450 169L432 148L463 153L470 139L508 145L481 167L486 185L447 193Z M174 106L190 111L194 128L174 123Z')
 }else{
  fill('red','M75 245L132 225L184 201L242 206L278 194L320 190L475 180L505 196L582 187L610 211L670 214L720 217L780 222L819 249L812 267L834 276L831 303L849 312L840 344L799 388L700 441L642 472L569 497L406 503L232 478L68 432L75 411L136 410L147 395L180 379L173 351L122 314L98 319L103 273L78 267Z')
  fill('#00ff00','M64 414Q270 408 421 425Q610 446 734 382L698 452Q570 539 349 510Q150 482 64 432Z')
  fill('black','M677 476L708 432L748 421L800 491Z M422 525L427 498L455 498L462 525Z M60 429L94 450L71 478Z')
  fill('black','M328 132L343 98L348 141Z M410 110L417 129L430 108L446 135L444 115Z')
  for(const [x,y,a,b] of [[174,240,71,23],[130,275,26,13],[181,383,52,26],[590,208,32,14],[765,245,53,30],[805,284,22,14],[789,356,43,35],[744,381,43,23],[254,203,17,7]]){
   c.fillStyle='black';c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()
  }
 }
 // Diffuse weights, never the artwork. Keep the outer banks fixed.
 const w=m.width,h=m.height,data=c.getImageData(0,0,w,h).data,buf=data.slice()
 for(let k=0;k<5;k++){
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const u=(j*w+i)*4
   for(let p=u;p<u+3;p++)buf[p]=(data[p]*2+data[p-4]+data[p+4]+data[p-4*w]+data[p+4*w])/6
  }
  data.set(buf)
 }
 return {w,h,data}
}
function desertWater(){
 const maps=[],src=document.createElement('canvas')
 let gpu
 const read=src.getContext('2d')
 let transport,phase,mix
 let key='',original,frame,weights,cols,rows
 // A 10-pixel mesh, bilinearly interpolated at every output pixel.
 const step=10
 function update(t,river,x,y,sx,sy){
  const {data,w,h}=maps[+river]??=waterMap(river)
  const scale=river?5:4
  phase=(t/1.65)%1
  mix=.5-.5*Math.cos(phase*Math.PI*2)
  for(let j=0;j<rows;j++){
   const Y=y+j*step/sy,b=Math.floor((Y-(river?0:3400))/scale)
   const wave=Math.sin(Y*.046-t*2.3),small=Math.sin(Y*.117+t*3.6)
   for(let i=0;i<cols;i++){
    const X=x+i*step/sx,a=Math.floor((X-8000)/scale),p=(j*cols+i)*2
    transport[p]=transport[p+1]=weights[p]=weights[p+1]=0
    if((!river&&Y<4200)||a<0||a>=w||b<0||b>=h)continue
    const u=(b*w+a)*4,r=data[u]/255,g=data[u+1]/255
    if(r+g<.01)continue
    let dx=0,dy=0
    // Project along the bend. The two moving samples reset only when invisible.
    const edge=Math.max(0,Math.min(1,i/6,j/6,(cols-1-i)/6,(rows-1-j)/6))
    if(river){
     const slope=1.9-.72*(1+Math.tanh((a-170)*.036))-.42*(1+Math.tanh((a-300)*.024))+.18*(1+Math.tanh((a-545)*.02))
     const safe=Math.min(r,data[u-24]/255,data[u+24]/255,data[u-4*w*5]/255,data[u+4*w*5]/255)||0
     const speed=(75+11*Math.sin(Y*.051+X*.006))/Math.hypot(1,slope)
     let vx=speed,vy=slope*speed
     const A=X-10040,B=(Y-680)*1.85,R=Math.hypot(A,B)
     if(R<168){
      const q=(1-R/168)**2
      vx=vx*(1-q)-B*q*1.95;vy=vy*(1-q)+A*q*1.05
     // Curl the painted current into an eddy beside the landing.
      const turn=(3.95+.47*Math.sin(2.65*t-R*.023))*q
      const co=Math.cos(turn)-1,si=Math.sin(turn)
      dx+=(A*co-B*si)*safe;dy+=(B*co+A*si)*safe/1.85
     }
     transport[p]=vx*sx*safe*edge;transport[p+1]=vy*sy*safe*edge
     dx+=r*(3*wave+1.4*small)
     dy+=r*(4*Math.sin(.022*X+.041*Y-2.8*t)+1.5*small)
    }else{
     const swell=Math.sin(.019*Y-2.15*t+.7*Math.sin(.011*X+t))
     const crest=Math.sin(Y*.046+1.2*Math.sin(X*.009+t)-3.1*t)
     const wash=15*Math.sin(1.68*t+.84*Math.sin(.009*X)+.003*X)+3*crest
     const ripple=Math.sin(.04*X-.06*Y+3*t)
     dx=r*(4.8*wave+2.2*ripple)+g*(wash*(X-9680)*.00045+2*ripple)
     dy=r*(4*swell+3*crest+1.5*small)+g*wash
    }
    weights[p]=dx*sx*edge;weights[p+1]=dy*sy*edge
   }
  }
 }
 function render(c,x,y,w,h,ms){
  const river=y<1200
  if(x+w<8000||(!river&&(y+h<4200||y>5520||x>11400)))return
  const {a:sx,d:sy}=c.getTransform()
  const l=Math.max(0,Math.floor((8000-x)*sx)),top=Math.max(0,Math.floor(((river?0:4200)-y)*sy))
  const W=Math.min(c.canvas.width-l,Math.ceil(((river?12288:11400)-x)*sx)-l)
  const H=Math.min(c.canvas.height-top,Math.ceil(((river?1120:5530)-y)*sy)-top)
  if(W<4||H<4)return
  const sig=[x,y,sx,sy,W,H].join(',')
  const changed=sig!==key
  if(gpu===undefined){try{gpu=waterGPU()}catch{gpu=null}}
  if(changed){
   if(src.width!==W||src.height!==H){src.width=W;src.height=H;frame=null}
   if(gpu)read.drawImage(c.canvas,l,top,W,H,0,0,W,H)
   original=null
   cols=Math.ceil(W/step)+1;rows=Math.ceil(H/step)+1
   transport=new Float32Array(cols*rows*2);weights=new Float32Array(cols*rows*2);key=sig
  }
  update(ms*.001,river,x+l/sx,y+top/sy,sx,sy)
  if(gpu){
   try{if(gpu(c,src,W,H,cols,rows,weights,l,top,changed,transport,phase,mix))return}catch{}
   gpu.release();gpu=null
  }
  original??=c.getImageData(l,top,W,H).data
  frame??=c.createImageData(W,H)
  const d=new Uint32Array(frame.data.buffer),o=new Uint32Array(original.buffer)
  d.set(o)
  for(let j=0;j<H;j++){
   let v=j%step/step
   for(let i=0,k=Math.floor(j/step)*cols*2;i<W;i+=step,k+=2){
    const q=k+cols*2
    let dx=weights[k]*(1-v)+weights[q]*v,dy=weights[k+1]*(1-v)+weights[q+1]*v
    const ux=(weights[k+2]*(1-v)+weights[q+2]*v-dx)/step,uy=(weights[k+3]*(1-v)+weights[q+3]*v-dy)/step
    let tx=transport[k]*(1-v)+transport[q]*v,ty=transport[k+1]*(1-v)+transport[q+1]*v
    const ax=(transport[k+2]*(1-v)+transport[q+2]*v-tx)/step,ay=(transport[k+3]*(1-v)+transport[q+3]*v-ty)/step
    if(!dx&&!dy&&!ux&&!uy&&!tx&&!ty&&!ax&&!ay)continue
    for(let a=i;a<i+step&&a<W;a++,dx+=ux,dy+=uy,tx+=ax,ty+=ay){
     let X=a+dx,Y=j+dy
     if(X<0||Y<0||X>=W-1||Y>=H-1)continue
     if(!tx&&!ty){d[j*W+a]=o[Math.round(Y)*W+Math.round(X)];continue}
     const ax0=X-phase*tx,ay0=Y-phase*ty,off=phase<.5?-.5:.5
     const ax1=ax0+off*tx,ay1=ay0+off*ty
     if(Math.min(ax0,ax1,ay0,ay1)<0||Math.max(ax0,ax1)>=W-1||Math.max(ay0,ay1)>=H-1)continue
     const a0=o[Math.round(ay0)*W+Math.round(ax0)],a1=o[Math.round(ay1)*W+Math.round(ax1)],f=Math.round(256*mix)
     d[j*W+a]=0xff000000|((((a0&16711935)*f+(a1&16711935)*(256-f))>>>8)&16711935)|((((a0&65280)*f+(a1&65280)*(256-f))>>>8)&65280)
    }
   }
  }
  c.putImageData(frame,l,top)
 }
 render.release=()=>{gpu?.release();src.width=1;original=frame=weights=null}
 return render
}

// Sample the original canvas at device resolution. Upload only the small
// displacement field on stationary frames. Canvas fallback uses the same mesh.
function waterGPU(){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,failIfMajorPerformanceCaveat:true,depth:false,stencil:false})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(.5)+p*vec2(.5,-.5);gl_Position=vec4(p,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform vec2 size,grid,clock;
 uniform sampler2D art,flow;
 void main(){
  vec2 p=uv*size;
  vec4 d=(texture2D(flow,((p-.5)/10.+.5)/grid)*255.-128.);
  vec2 base=uv+d.rg*2./size,velocity=d.ba*2./size;
  gl_FragColor=mix(texture2D(art,base-fract(clock.x+.5)*velocity),texture2D(art,base-clock.x*velocity),clock.y);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('water program')
 gl.useProgram(program)
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 const uniforms=['size','grid','art','flow','clock'].map(k=>gl.getUniformLocation(program,k))
 for(let i=0;i<2;i++){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.uniform1i(uniforms[2+i],i)
  for(let n of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,n,gl.CLAMP_TO_EDGE)
  for(let n of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,n,gl.LINEAR)
 }
 let packed
 function draw(c,source,W,H,cols,rows,weights,l,top,changed,transport,phase,mix){
  gl.uniform2f(uniforms[4],phase,mix)
  if(gl.isContextLost())return false
  if(changed){
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   gl.viewport(0,0,W,H)
   gl.uniform2f(uniforms[0],W,H);gl.uniform2f(uniforms[1],cols,rows)
   gl.activeTexture(gl.TEXTURE0)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
   if(!packed||packed.length!==cols*rows*4)packed=new Uint8ClampedArray(cols*rows*4)
  }
  for(let i=0;i<weights.length;i+=2){packed[i*2]=128+weights[i]*.5;packed[i*2+1]=128+weights[i+1]*.5;packed[i*2+2]=128+transport[i]*.5;packed[i*2+3]=128+transport[i+1]*.5}
  gl.activeTexture(gl.TEXTURE1)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,cols,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(packed.buffer))
  gl.drawArrays(gl.TRIANGLES,0,3)
  if(changed&&gl.getError()!==gl.NO_ERROR)return false
  c.save();c.resetTransform();c.drawImage(canvas,l,top);c.restore();return true
 }
 draw.release=()=>gl.getExtension('WEBGL_lose_context')?.loseContext()
 return draw
}
