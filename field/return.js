'use strict'
function returnScene(load){
 let latched=false
 const [name,question,detail,stay,leave]={
  ko:['푸른 귀환문','마을로 돌아갈까?','탐험 기록을 저장하고 HP를 모두 회복해.','계속 탐험','마을로 귀환'],
  en:['Azure Gate','Return to the village?','Your journey will be saved and HP fully restored.','Keep exploring','Return'],
  ja:['青の帰還門','村に帰る？','冒険の記録を保存して、HPを全回復するよ。','探索を続ける','村に帰る']
 }[document.documentElement.lang]

 function ask(host,done){
  const wrap=document.createElement('div')
  wrap.className='bluePrompt'
  wrap.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="blueTitle"><header></header><strong id="blueTitle"></strong><p></p><div><button></button><button></button></div></section>'
  const [title,head,body,no,yes]=wrap.querySelectorAll('header,strong,p,button')
  ;[title,head,body,no,yes].forEach((el,i)=>el.textContent=[name,question,detail,stay,leave][i])
  const active=document.activeElement,others=[...host.children].filter(el=>!el.inert)
  others.forEach(el=>el.inert=true);host.append(wrap)
  function close(ok){
   if(!wrap.isConnected)return
   wrap.remove();others.forEach(el=>el.inert=false)
   active?.focus({preventScroll:true});done(ok)
  }
  no.onclick=()=>close(false);yes.onclick=()=>close(true)
  wrap.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(false)}
   if(e.key==='Tab'){e.preventDefault();(document.activeElement===yes?no:yes).focus()}
  }
  no.focus({preventScroll:true})
 }
 return {ask,name,enter(x,y){
  const near=Math.hypot(x-10980,y-2350)<105
  if(!near)latched=false
  if(!near||latched)return false
  latched=true;return true
 }}
}