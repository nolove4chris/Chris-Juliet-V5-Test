'use strict'
function keepScene(land,load,actor,refresh,notify){
 const {loot,breaks}=R8
 const [outer,maze,throne,found,opened,near,empty,unsaved]={
  ko:['타락한 왕의 성 외곽','불탄 회랑','타락한 왕의 성 · 왕좌','숨겨진 통로가 열렸어.','보물상자를 열었어.','조금 더 가까이 다가가 보자.','이미 열어 본 상자야.','이번 탐험에서만 기억돼.'],
  ja:['堕王の城外','焼け落ちた回廊','堕王の玉座','隠し通路が開いた。','宝箱を開けた。','もう少し近づいてみよう。','すでに開けた宝箱だ。','今回の探索中のみ有効です。'],
  en:['Fallen King’s Castle','Burnt Gallery','Fallen King’s Throne','A hidden passage opened.','Chest opened.','Move a little closer.','Already opened.','For this visit only.']
 }[document.documentElement.lang]
 const key='cj.v5.castle.75.'+actor
 let bits=0
 try{bits=Number(localStorage.getItem(key))&2047}catch{}
 let mesh
 function rebuild(){
  const unlocked=[!!(bits&1),!!(bits&2)]
  unlocked.forEach((v,i)=>{if(v)land.revealKeep(i)})

  land.keepVersion=bits&3
 }
 rebuild()
 function save(bit,text){
  bits|=bit
  if(bit<4)rebuild()
  try{bits|=Number(localStorage.getItem(key))&2047;localStorage.setItem(key,String(bits))}catch{text+=' '+unsaved}
  notify(text);refresh()
 }
 function interact(x,y,a,b){
  for(const [i,[u,v]] of breaks.entries()){
   if((bits&(1<<i))||Math.hypot(x-u,y-v)>49)continue
   if(Math.hypot(a-u,b-v)>196||i===1&&b>v||i===0&&a>u)return false
   save(1<<i,found);return true
  }
  for(const o of loot){
   if(o.i===8&&!(bits&1)||Math.abs(x-o.a)>48||y<o.b-80||y>o.b+6)continue
   if(Math.hypot(a-o.a,b-o.b)>185){notify(near);return false}
   const bit=4<<o.i
   try{bits|=Number(localStorage.getItem(key))&2047}catch{}
   if(bits&bit)notify(empty);else save(bit,opened+'  '+adventureGear.itemName(journey.chestItems[o.i]))
   return true
  }
  return false
 }
 return {interact,bits:()=>bits}
}
