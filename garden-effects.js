const gardenEffects=(()=>{
 const ns='http://www.w3.org/2000/svg'
 function layer(host,w,h,cls=''){
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 '+w+' '+h)
  svg.setAttribute('preserveAspectRatio','none')
  svg.setAttribute('class','gardenFx '+cls)
  svg.setAttribute('aria-hidden','true')
  host.append(svg)
  return svg
 }
 function ripple(x,y,w,h,t){
  return '<ellipse class="gRipple" cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" style="animation-delay:-'+t+'s"/>'
 }
 function glint(x,y,s,t){
  return '<g transform="translate('+x+' '+y+') scale('+s+')"><path class="gShine" style="animation-delay:-'+t+'s" d="M0 -5Q.5 -.6 4 0Q.5 .5 0 5Q-.5 .5 -4 0Q-.5 -.6 0 -5" fill="#fffdef"/></g>'
 }
 function fountain(b){
  const v=layer(b,337,303)
  let html=''
  // Trace the painted streams between the three bowls.
  const jets=[[150,43,139,94],[176,46,176,94],[205,43,214,94],
   [117,96,103,151],[137,97,132,153],[179,99,181,156],[218,98,222,153],[239,96,251,151],
   [95,155,87,225],[105,157,98,228],[170,160,170,235],[184,160,186,235],[254,156,258,225],[263,156,267,229]]
  jets.forEach(([x,y,u,v],i)=>{
   const d='M'+x+' '+y+' Q'+u+' '+(y+3)+' '+u+' '+v
   html+='<path d="'+d+'" fill="none" stroke="#b9faff" stroke-width="5" opacity=".5"/><path d="'+d+'" class="gJet" style="animation-delay:-'+i*.13+'s"/>'
   if(i%2===0)html+='<g transform="translate('+u+' '+v+')"><circle r="3.5" class="gDrop" style="animation-delay:-'+i*.17+'s"/><circle r="2.6" class="gDrop" style="--dx:-9px;animation-delay:-'+(i*.17+.32)+'s"/></g>'
  })
  v.innerHTML=html+ripple(94,225,33,7,0)+ripple(245,226,31,7,1)+glint(130,151,2,.3)+glint(209,93,2,1.4)+glint(192,230,2.8,2)
 }
 function stream(host){
  const tufts=[[14,40],[26,34],[69,36],[77,46],[9,54],[78,62],[24,69],[38,74],[66,70],[32,47],[57,56],[45,32]]
  tufts.forEach(([x,y],i)=>{
   const sprig=layer(host,28,16,'gBlades')
   sprig.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.72+'s'
   sprig.innerHTML='<path fill="#80a124" d="M8 16Q7 9 1 6Q8 7 10 15Q10 8 14 1L12 15Q17 6 23 6Q17 9 15 16Z"/><path fill="#eeff82" d="M10 16L6 4Q12 10 12 16L18 3L14 16Z"/>'
  })
  // Two separate water masks keep the bridge and stones dry.
  const v=layer(host,500,888,'gStream')
  const bank='M458 280Q470 298 451 323L449 337L465 355L457 374Q472 370 489 376L473 337Q473 321 486 301L478 291Z M456 417Q469 407 484 413L499 455L500 543L489 566L482 544L479 515L478 475L461 437Z'
  let html='<defs><clipPath id="gBanks"><path d="'+bank+'"/></clipPath></defs><g clip-path="url(#gBanks)">'
  for(let i=-2;i<=2;i++){
   html+='<path class="gCurrent" style="animation-delay:-'+(i+2)*.47+'s;animation-duration:'+(2.6+i*.25)+'s" transform="translate('+i*5+' 0)" d="M463 275 Q481 294 464 315 T470 362 L475 391 M466 397 Q466 429 485 455 T492 521 L493 573"/>'
  }
  for(let i=0;i<15;i++){
   const y=284+i*19
   html+='<path class="gWave" style="animation-delay:-'+(i%5)*.76+'s" d="M430 '+y+' q5 -3 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0"/>'
  }
  v.innerHTML=html+'</g>'+[[470,304],[461,329],[472,359],[471,428],[486,466],[492,503],[490,533]].map(([x,y],i)=>glint(x,y,i%2?1:1.4,i*.93)).join('')
 }
 function decorate(b,id,flipped,index){
  b.style.setProperty('--phase',(-index*1.371)+'s')
  if(flipped)b.classList.add('gReverse')
  switch(id){
   case 'fountain':fountain(b);break
   case 'lamp':{
    const glow=document.createElement('i');glow.className='gGlow gardenFx';b.append(glow);break
   }
   case 'pond':
    layer(b,332,255).innerHTML=ripple(151,145,31,11,.2)+ripple(194,186,24,8,1.8)+glint(140,123,2,1.7)+glint(165,169,1.6,.3)
    break
   case 'juliet-tree':case 'chris-tree':
    for(let i=0;i<5;i++){
     const p=document.createElement('i')
     p.className='gardenFx gFalling'+(id==='chris-tree'?' lilac':'')
     p.style.left=[18,62,32,77,44][i]+'%';p.style.top=[34,17,24,40,28][i]+'%'
     p.style.animationDelay=-(index*1.9+i*2.75)+'s'
     p.style.setProperty('--drift',(i%2?-1:1)*(3+i*.9)+'cqw')
     b.append(p)
    }break
   case 'roses':{
    const v=layer(b,100,80,'gButterfly')
    v.innerHTML='<g stroke="#67395b" stroke-width=".65" fill="#92e7ff"><path d="M0 0 C-11 -16 -16 -4 -6 1 C-12 7 -4 11 0 2Z"/><path d="M0 0 C11 -16 16 -4 6 1 C12 7 4 11 0 2Z"/><path d="M0 -3V5" stroke-width="1.7"/></g>'
   }
   // Flowers and leafy ground cover sway about their roots.
   case 'sapling':case 'grass':b.classList.add('gSway');break
  }
 }
 return {decorate,stream}
})()
