;(()=>{
 const E=growthEngine, locale=document.documentElement.lang
 const words={
 ko:['캐릭터 상태','닫기','로맨스','공격력','마법력','방어력','행운','오늘의 성장','지식','신뢰','마을 경험치','성장 기록을 저장하거나 읽을 수 없어요. 이 탭을 닫지 말고 저장 공간과 날짜를 확인한 뒤 상태창을 다시 열어 주세요.','브론즈','실버','골드','크리스털','로열','전설','상태'],
 ja:['ステータス','閉じる','ロマンス','攻撃力','魔力','防御力','幸運','今日の成長','知識','信頼','村の経験値','成長記録を保存・読込できません。このタブを閉じずに空き容量と日付を確認して、ステータスを開き直してください。','ブロンズ','シルバー','ゴールド','クリスタル','ロイヤル','伝説','能力'],
 en:['Character Stats','Close','Romance','Attack','Magic','Defense','Luck','Today’s progress','Knowledge','Trust','Village EXP','Cannot read or save progress. Keep this tab open, check storage and date, then reopen Stats.','Bronze','Silver','Gold','Crystal','Royal','Legendary','Stats']
 }[locale]
 const titles={
 ko:['설레는 만남','작은 두근거림','서로의 마음','깊어지는 사랑','소중한 연인','운명의 두 사람','영원한 약속','별빛의 연인','영혼의 동반자','영원한 사랑'],
 ja:['ときめく出会い','小さな鼓動','ふたりの気持ち','深まる愛','大切な恋人','運命のふたり','永遠の約束','星明かりの恋人','魂の伴侶','永遠の愛'],
 en:['First Spark','A Flutter','Shared Hearts','Growing Love','Sweethearts','Destined Pair','Forever Promise','Starlit Lovers','Soulmates','Eternal Love']
 }[locale]
 const dlg=document.createElement('dialog'),trigger=document.createElement('button')
 dlg.id='cjStats';dlg.setAttribute('aria-label',words[0]);document.body.append(dlg)
 trigger.id='cjStatsOpen';trigger.setAttribute('aria-label',words[0]);trigger.setAttribute('aria-haspopup','dialog')
 trigger.innerHTML='<span>'+words[18]+'</span>';world.append(trigger)
 let failed=false,queue=Promise.resolve()
 const load=()=>E.read(localStorage,Date.now())
 // Retry failed writes in order within this tab. Never replace a malformed save.
 const backlog=[]
 function flush(){
  while(backlog.length){
   const {now,id,type,token,signature}=backlog[0]
   const state=E.read(localStorage,now)
   if(state.date>E.day(now)){
    if(state.date>E.day(Date.now()))throw Error('growth date mismatch')
    // A different tab already rolled over. Do not draw from today's quota.
    backlog.shift();continue
   }
   const before=JSON.stringify(state)
   E.grant(state,id,type,token,signature)
   const after=JSON.stringify(state)
   if(before!==after)localStorage.setItem(E.key,after)
   backlog.shift()
   if(before!==after){
    try{window.cjAward?.(id,JSON.parse(before),state)}catch(e){console.warn('Growth effect',e)}
   }
  }
  failed=false
  delete trigger.dataset.error
 }
 function action(type,token='',id=who,signature=''){
  const now=Date.now()
  const duplicate=type==='login'&&backlog.some(x=>x.type===type&&x.id===id&&E.day(x.now)===E.day(now))
  if(!duplicate)backlog.push({now,id,type,token,signature})
  queue=queue.then(()=>navigator.locks?navigator.locks.request(E.key,flush):flush()).catch(()=>{
   failed=true;trigger.dataset.error='1'
  })
  return queue
 }
 function fingerprint(str){
  let a=5381,b=7
  for(const ch of str.normalize('NFKC').toLowerCase().replace(/\s+/g,'')){a=Math.imul(a,33)^ch.codePointAt(0);b=Math.imul(b,131)+ch.codePointAt(0)|0}
  return a+'.'+b
 }
 function letter(text,parent){
  const key=fingerprint(text)
  action('mail',key,who,parent||'')

 }
 function book(post,next,anchor){
  if(!next)return
  if(!post.rev&&!post.title&&!anchor){
   const hash=fingerprint(next.title+' '+next.body)
   action('memory',hash);if(next.photo)action('photo',hash)
  }else if(anchor==='heart'&&post.actor!==who&&next.hearts.includes(who))action('heart',post.id)
  else if(next.comments.length>post.comments.length){
   const x=next.comments.at(-1)
   if(x.parent?post.comments.some(v=>v.id===x.parent&&v.actor!==who):post.actor!==who)action(x.parent?'response':'comment',fingerprint(x.text))
  }
 }
 function pose(area,n,rare){action((area==='home'?'home':'garden')+(rare?'Rare':'Pose'),area+n)}
 function login(){if(!document.hidden&&!document.querySelector('#welcome[open]'))action('login')}
 window.cjGrowth={action,letter,book,pose,login}
 window.addEventListener('DOMContentLoaded',login)
 document.addEventListener('visibilitychange',login)
 document.querySelector('#welcome').addEventListener('close',login)
 let date=E.day(Date.now())
 setInterval(()=>{const next=E.day(Date.now());if(next!==date){date=next;login();if(dlg.open)show(true)}},15000)
 const bar=(pct)=>'<span class="meter"><i style="width:'+pct+'%"></i></span>'
 const gem=i=>'<i class="gem g'+i+'"></i>'
 window.addEventListener('storage',e=>{if(dlg.open&&(e.key===E.key||e.key?.startsWith("cj.v5.adventure.")))show(true)})
 async function show(refresh=false){
  const expanded=dlg.querySelector('details')?.open
  const scroll=dlg.scrollTop
  if(!refresh)login()
  await queue
  if(refresh&&!dlg.open)return
  let s
  try{s=load()}catch{failed=true}
  const head='<button class="x" aria-label="'+words[1]+'">×</button><div class="scene"><b>'+words[0]+'</b></div>'
  let body=''
  if(s){
   const pair=E.ids.map(id=>E.stats(s[id],s.rom))
   if(typeof journey!=="undefined")pair.forEach((p,i)=>{try{pair[i]=journey.stats(E.ids[i])}catch{}})
   body='<div class="players">'+pair.map((p,i)=>'<div class="player p'+i+'"><div class="medal tier'+p.rank+'" title="'+words[12+p.rank]+'"><b>Lv.<strong>'+p.lv+'</strong></b></div><div class="info"><b class="nick"></b><small>'+(p.need?'EXP '+p.xp+' / '+p.need:'MAX')+'</small>'+bar(p.need?p.xp/p.need*100:100)+'</div></div>').join('')+'</div>'
   body+='<div class="rom">'+gem(0)+words[2]+' <b>'+s.rom+'</b></div>'
   body+='<div class="sheet">'+E.order.map(j=>'<div class="line"><b>'+pair[0].values[j]+'</b>'+bar(pair[0].values[j]*100/E.limits[j])+'<span class="stat">'+gem(j+1)+E.labels[locale][j]+'</span>'+bar(pair[1].values[j]*100/E.limits[j])+'<b>'+pair[1].values[j]+'</b></div>').join('')+'</div>'
   const tier=[50,100,200,300,450,600,750,900,1000].filter(n=>s.rom>=n).length
   body+='<details><summary>'+words[7]+' · JST</summary><div class="daily"><div class="romRank">♥ '+(tier+1)+' · '+titles[tier]+' · '+(s.chris.today.rom+s.juliet.today.rom)+' / 20</div><div class="ranks"><b>'+words[12+pair[0].rank]+'</b><b>'+words[12+pair[1].rank]+'</b></div>'+[['xp',10,150],['rom',2,10],['k',8,15],['t',9,15]].map(([k,w,n])=>'<div><b>'+s.chris.today[k]+' / '+n+'</b>'+words[w]+'<b>'+s.juliet.today[k]+' / '+n+'</b></div>').join('')+'</div></details>'
  }
  dlg.innerHTML='<div class="frame">'+head+body+(failed?'<div role="alert">'+words[11]+'</div>':'')+'</div>'
  if(!dlg.open){dlg.showModal();dlg.scrollTop=0}
  dlg.querySelectorAll('.nick').forEach((el,i)=>{el.textContent=couple.names[i];if(el.scrollWidth>el.clientWidth)el.style.fontSize='3.1cqw'})
  dlg.querySelector('.x').onclick=()=>dlg.close()
  const details=dlg.querySelector('details')
  if(expanded&&details){details.open=true;dlg.scrollTop=scroll}
  if(details)details.ontoggle=()=>{if(details.open)dlg.scrollTop=dlg.scrollHeight}
 }
 trigger.onclick=()=>{if(!active&&!wait)show()}
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
})()
