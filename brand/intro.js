;(()=>{
 // Switch off the intro in all three languages without changing the plaza.
 const enabled=true
 if(!enabled)return
 const key='cj.v5.brandIntro',root=document.documentElement
 try{if(sessionStorage.getItem(key))return}catch{}
 const style=document.createElement('style')
 style.textContent=`
 html.introOn body{opacity:0;pointer-events:none}
 html.introOn dialog,html.introOn dialog::backdrop{visibility:hidden!important}
 html.introOn::before,html.introOn::after{content:"";position:fixed;inset:0;z-index:2147483647;background:white}
 html.introOn::after{opacity:0;background:transparent url("brand/mari.webp") center/min(58vw,330px,70vh) auto no-repeat}
 html.introOn.introReady::after{animation:mariIntro 1750ms ease-in-out both}
 html.introOn.introReady::before{animation:mariClear 1750ms ease both}
 html.introOn.introReady body{opacity:1}
 @keyframes mariIntro{0%,90%,100%{opacity:0}20%,68.5714%{opacity:1}}
 @keyframes mariClear{0%,90%{opacity:1}100%{opacity:0}}
 @media(prefers-reduced-motion:reduce){html.introOn.introReady::after{animation:none;opacity:1}html.introOn.introReady::before{animation:none}}
 `
 document.head.append(style)
 root.classList.add('introOn')
 let done=false,timer=setTimeout(close,3500)
 function close(){
  done=true;clearTimeout(timer)
  root.classList.remove('introOn','introReady');style.remove()
 }
 const logo=new Image()
 logo.src='brand/mari.webp'
 logo.decode().then(()=>{
  if(done)return
  try{sessionStorage.setItem(key,'1')}catch{}
  clearTimeout(timer)
  root.classList.add('introReady')
  timer=setTimeout(close,matchMedia('(prefers-reduced-motion: reduce)').matches?1150:1750)
 }).catch(close)
})()
