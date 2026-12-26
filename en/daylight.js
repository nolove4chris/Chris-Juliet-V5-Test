;(()=>{
 const phases={auto:'Live',morning:'Morning',day:'Day',sunset:'Sunset',night:'Night',late:'Late night'}
 const ranges=['Tokyo time','06:00–11:00','11:00–17:00','17:00–19:00','19:00–23:00','23:00–06:00']
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 function phase(h){return h<6||h>=23?'late':h<11?'morning':h<17?'day':h<19?'sunset':'night'}
 const key='cj.v5.light.preview'
 let mode='auto'
 try{const prev=sessionStorage.getItem(key);if(Object.hasOwn(phases,prev))mode=prev}catch{}
 const lawn=$('#lawn'),floor=$('#homeFloor'),main=$('main')
 function layer(className,html=''){
  const el=document.createElement('div');el.className='sunLayer '+className;el.setAttribute('aria-hidden','true');el.innerHTML=html;return el
 }
 const stars=Array.from({length:25},(_,i)=>'<i style="left:'+(3+i*37%94)+'%;top:'+(5+i*21%88)+'%;animation-delay:-'+i*.47+'s"></i>').join('')
 for(const el of [world,lawn]){
  el.prepend(layer('horizon','<div class="skyStars">'+stars+'</div><b class="orb"></b>'))
 }
 // The waterline follows the painted stone edges in the original 600 x 1000 reference space.
 const river=layer('townRiver')
 const bank='M601 446 Q596 480 568 486 Q527 496 518 510 Q518 551 509 558 L491 569 L503 574 L494 583 Q505 594 494 611 Q486 626 505 643 L518 658 Q569 674 601 708 L601 668 Q552 649 548 629 L547 588 L558 577 L549 566 L559 549 L566 534 L577 527 L585 502 L601 489 Z'
 let current=''
 for(let i=-3;i<=3;i++)current+='<path class="dFlow" d="M600 448 C588 510 543 478 539 542 S487 622 553 656 L625 704" transform="translate('+i*7+' 0)" style="animation-duration:'+(3.8+i*.31)+'s;animation-delay:-'+(i+4)*1.22+'s"/>'
 for(let i=0;i<24;i++)current+='<path class="dRipple" style="animation-delay:-'+i*.71+'s" d="M465 '+(450+i*11)+' q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>'
 const flecks=[[587,487],[548,506],[561,521],[529,537],[531,558],[509,580],[534,605],[516,622],[542,641],[561,663],[577,678]]
 // Petals travel along the bend to make the current readable at phone scale.
 for(let i=0;i<3;i++)current+='<g class="riverPetal"><animateMotion dur="'+(11+i)+'s" begin="-'+(i*4)+'s" repeatCount="indefinite" rotate="auto" path="M601 459 C586 507 543 476 538 536 S484 621 553 657 L628 705"/><path transform="translate(0 '+((i-1)*7)+')" fill="#ffc1d7" stroke="#fff2e8" stroke-width=".8" d="M-5 0Q-1 -5 5 -1L3 0L5 1Q0 4 -5 0Z"/></g>'
 river.innerHTML='<svg viewBox="0 0 600 1000" preserveAspectRatio="none"><defs><clipPath id="townBanks"><path d="'+bank+'"/></clipPath></defs><g clip-path="url(#townBanks)">'+current+flecks.map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><path class="dFoam" style="animation-delay:-'+i*.63+'s" d="M0 -5L1 -1 5 0 1 1 0 5 -1 1 -5 0 -1 -1Z"/></g>').join('')+'</g></svg>'
 world.querySelector('.horizon').after(river)
 const windows=[
 [[34,66],[67,66],[21,70],[78,70]],[[50,72],[25,65],[72,65]],[[60,70],[38,72],[76,73]],[[58,68],[36,67],[75,66],[86,59]],
 [[50,68],[36,68],[65,68]],[[27,65],[61,65],[78,65]],[[52,68],[34,68],[69,68]],[[19,59],[79,59]],[[29,55],[70,54]],[[48,61],[27,61],[77,61]]]
 buildings.forEach((b,j)=>{
  const lamps=layer('warmGlass')
  windows[j].forEach(([x,y],k)=>{
   const glow=document.createElement('i')
   glow.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+(j+k*.63)+'s'
   if(!k&&[0,2,5,7,9].includes(j))glow.className='afterHours'
   lamps.append(glow)
  })
  b.insertBefore(lamps,b.querySelector('span'))
 })
 // Street lanterns on the verges of the square.
 for(const [x,y] of [[32,47],[68,47],[32,69],[64,69]]){
  const post=layer('townLight','<svg viewBox="0 0 32 104"><path d="M5 102h22l-6-9-3-51h-4l-3 51Z" fill="#493040" stroke="#cc9756" stroke-width="2"/><path fill="#ffed99" stroke="#734627" stroke-width="3" d="M5 17h22l-4 25H9Z"/><path fill="#593544" stroke="#e7ba79" stroke-width="2" d="M1 17L16 3l15 14Z"/></svg><i></i>')
  post.style.left=x+'%';post.style.top=y+'%';world.insertBefore(post,buildings[0])
 }
 const gardenAir=layer('gardenAir')
 for(let i=0;i<23;i++){
  const fly=document.createElement('i')
  fly.style.cssText='left:'+(13+i*37%73)+'%;top:'+(32+i*23%48)+'%;animation-delay:-'+i*1.3+'s;animation-duration:'+(4+i%6*.77)+'s'
  gardenAir.append(fly)
 }
 lawn.append(gardenAir)
 lawn.append(layer('sunWing','<b></b><b></b>'))
 floor.prepend(layer('roomSky','<div class="skyStars">'+stars+'</div><b class="orb"></b>'))
 floor.prepend(layer('roomTint'))
 const gear='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M13.6 3h4.8l.8 3.5 2.1.9 3-1.9 3.4 3.4-2 3 .9 2.1 3.4.8v4.8l-3.4.8-.9 2.1 2 3-3.4 3.4-3-1.9-2.1.9-.8 3.5h-4.8l-.8-3.5-2.1-.9-3 1.9-3.4-3.4 2-3-.9-2.1-3.4-.8v-4.8l3.4-.8.9-2.1-2-3 3.4-3.4 3 1.9 2.1-.9Z" transform="translate(1.6 .52) scale(.9)"/><circle cx="16" cy="16" r="4.5"/></svg>'
 const dial='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="16" cy="16" r="12"/><path d="M16 8v8l5 3"/></svg>'
 const menu=document.createElement('dialog')
 menu.id='skyMenu';menu.setAttribute('aria-label','Time of day')
 menu.innerHTML='<div class="skyTop"><strong>Village time</strong><button aria-label="Close">×</button></div><div class="skyNow"></div><div class="skyChoices"></div><small>Applies to the plaza, garden and home</small>'
 main.append(menu)
 const toggles=[world,$('#loveGarden'),$('#ourHouse')].map(host=>{
  const b=document.createElement('button');b.className='skyButton';b.innerHTML=host===world?gear:dial;b.setAttribute('aria-haspopup','dialog')
  b.onclick=()=>{refresh();if(host===world)return openSettings();menu.showModal();menu.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
  host.append(b);return b
 })
 const choices=Object.keys(phases).map((value,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<b class="sample '+value+'">'+(i?'':dial)+'</b><strong>'+phases[value]+'</strong><small>'+ranges[i]+'</small>'
  b.onclick=()=>{mode=value;try{sessionStorage.setItem(key,mode)}catch{}refresh();menu.close()}
  menu.querySelector('.skyChoices').append(b);return b
 })
 menu.querySelector('.skyTop button').onclick=()=>menu.close()
 menu.addEventListener('click',e=>{
  const r=menu.getBoundingClientRect()
  if(e.target===menu&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))menu.close()
 })
 menu.onkeydown=e=>e.stopPropagation()
 function refresh(){
  const now=clock.format(new Date()),real=phase(Number(now.slice(0,2))),value=mode==='auto'?real:mode
  document.documentElement.dataset.sky=value
  menu.querySelector('.skyNow').textContent='Tokyo '+now+' JST  ·  '+phases[real]
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(phases)[i]===mode))
  toggles.forEach((b,i)=>{b.setAttribute('aria-label',(!i?({ko:'\uc124\uc815',ja:'設定',en:'Settings'})[document.documentElement.lang]+' · ':'')+'Time of day · '+(mode==='auto'?'Live · ':'')+phases[value]);b.classList.toggle('manual',mode!=='auto')})
 }
 refresh()
 setInterval(refresh,15000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 window.addEventListener('pageshow',refresh)
})()
