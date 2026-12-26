// Stable shot IDs. To replace just one shot use e.g.
// replacements['king.out.3']='field/story/king-tears-v2.webp'
// Supply clean landscape art without text. No game state uses asset URLs.
const storyArt=(()=>{
 const replacements={}
 const sheets=['09_Princess_Chris','10_Prince_Juliet','11_Oasis','12_Throne','13_Succubus_Chris','14_Succubus_Juliet',
 '01_Princess_Chris','02_Prince_Juliet','03_Oasis','04_King','05_Succubus_Chris','06_Succubus_Juliet']
 const roles=['princess','prince','ghost','king','chris','juliet']
 const path=name=>'field/story/'+name+'.webp'
 const frames={}
 // Rectangles in source space exclude borders and the original lettering.
 const heights=[[460,365,452,459],[460,365,453,455],[305,370,368,368],[365,363,365,460],[470,386,435,443],[459,385,375,456],
 [460,376,372,370],[460,455,375,375],[460,385,379,380],[371,374,370,458],[474,391,360,362],[454,381,377,367]]
 sheets.forEach((name,n)=>{
  const split=[4,10].includes(n)?488:470
  heights[n].forEach((h,j)=>{
   const id=roles[n%6]+(n<6?'.in.':'.out.')+(j+1)
   let x=j%2?843:7,y=j>=2?split+6:6,w=822
   if(j===2&&[0,1,4].includes(n))w=[401,410,432,0,433][n]
   if(n===7&&j===1){y=145;h=317}
   if(n===9&&j===3)w=265
   frames[id]=[path(name),x,y,w,h]
  })
 })
 frames['king.cloth']=[path('08_Handkerchief'),6,4,1660,652]
 frames['juliet.face']=[path('02_Juliet'),6,6,592,925]
 frames['chris.face']=[path('01_Chris'),5,5,615,927]
 frames['ghost.hand']=[path('03_Oasis'),850,483,800,355]
 frames['ghost.moon']=[path('11_Oasis'),322,6,506,289]
 frames['king.light']=[path('04_King'),1150,6,513,370]
 frames['prince.face']=[path('04_Dragon_Prince'),552,6,236,238]
 frames['king.loot']=[path('04_King'),1126,692,508,139]
 const moon=path('moonlit')
 frames['ghost.in.2']=[moon,4,4,1246,617]
 frames['ghost.in.3']=[moon,136,6,980,538]
 frames['ghost.in.4']=[moon,4,4,1246,617]
 frames['ghost.change']=[moon,4,633,1246,617]
 frames['ghost.out.1']=frames['ghost.in.2']
 function source(id){return replacements[id]?[replacements[id]]:frames[id]}
 function paint(canvas,id){
  const [url,...rect]=source(id),im=new Image()
  im.onload=()=>{
   const [x,y,w,h]=rect.length?rect:[0,0,im.width,im.height]
   canvas.width=w;canvas.height=h
   canvas.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h)
   canvas.dataset.ready=id
  }
  im.onerror=()=>{
   if(replacements[id]&&!canvas.dataset.fallback){
    canvas.dataset.fallback='1'
    const [base,x,y,w,h]=frames[id]
    im.onload=()=>{canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h)}
    im.src=base
   }else canvas.hidden=true
  }
  im.src=url
 }
 return {paint,frames,source}
})()
