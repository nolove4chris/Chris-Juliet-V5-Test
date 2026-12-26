;(()=>{
 const t={
 ko:['경험치 획득','레벨 업!','메달 진화','확인','브론즈','실버','골드','크리스털','로열','전설','성장 연출 미리보기','마을로 가기','효과음','미리보기에서는 게임 기록이 바뀌지 않아요.','공격력','마법력','방어력'],
 ja:['経験値獲得','レベルアップ！','メダル進化','閉じる','ブロンズ','シルバー','ゴールド','クリスタル','ロイヤル','伝説','成長演出プレビュー','村へ','効果音','プレビューはゲームの記録に影響しません。','攻撃力','魔力','防御力'],
 en:['EXP gained','Level up!','Medal upgrade','Continue','Bronze','Silver','Gold','Crystal','Royal','Legendary','Growth preview','Visit village','Sound','Previewing effects won’t change your game.','Attack','Magic','Defense']
 }[document.documentElement.lang]
 const demo=document.querySelector('#fxDemo'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const pop=document.createElement('dialog')
 pop.id='cjAward';pop.setAttribute('aria-labelledby','fxTitle');document.body.append(pop)
 const pending=[]
 let toast,playing,enabled=true
 function sound(n){
  const id=['xp','level','evolve'][n]
  if(!demo)return villageAudio.play(id,n?'event':'fx',n?.88:.65)
  playing?.pause()
  if(enabled){playing=new Audio('sound/'+id+'.mp3');playing.volume=.53;playing.play().catch(()=>{})}
 }
 function burst(parent,num,delay){
  if(motion.matches)return
  for(let i=0;i<num;i++){
   const p=document.createElement('i'),a=i*2.39996,r=40+Math.random()*135
   p.className='fxStar';parent.append(p)
   const dx=Math.cos(a)*r,dy=Math.sin(a)*r
   p.animate([{transform:'scale(0)',opacity:0},{offset:.25,opacity:1,transform:'translate('+dx*.62+'px,'+dy*.62+'px) rotate(50deg) scale(1)'},{transform:'translate('+dx+'px,'+(dy+48)+'px) rotate(170deg) scale(.1)',opacity:0}],{duration:900+Math.random()*1050,delay:delay+Math.random()*300,fill:'both'}).onfinish=()=>p.remove()
  }
 }
 function announce({id,name,a,b,amount}){
  const n=b.rank>a.rank?2:b.lv>a.lv?1:0
  if(n&&pop.open){pending.push({id,name,a,b,amount});return}
  toast?.remove()
  sound(n)
  if(!n){
   const el=toast=document.createElement('div')
   el.className='fxToast '+id;el.setAttribute('role','status')
   el.innerHTML='<img src="img/'+id+'/joy.webp" alt=""><div><b></b> <strong>+'+amount+' EXP</strong><div class="fxTrack"><i></i></div></div>'
   el.querySelector('b').textContent=name
   const host=document.querySelector('dialog[open]:last-of-type')||document.body
   host.append(el)
   if(el.showPopover){el.popover='manual';el.showPopover()}
   const fill=el.querySelector('i')
   fill.style.width=b.xp/b.need*100+'%'
   if(!motion.matches)fill.animate([{width:a.xp/a.need*100+'%'},{width:fill.style.width}],{duration:720,easing:'ease-out'})
   burst(el,9,0);setTimeout(()=>el.remove(),2050);return
  }
  const badge=(v,k)=>'<div class="fxCoin tier'+v.rank+' '+k+'"><b>Lv.<strong>'+v.lv+'</strong></b></div>'
  pop.className=id
  pop.innerHTML='<div class="fxCard"><div id="fxTitle">'+t[n]+'</div><div class="fxSky"><div class="fxRays"></div><img alt="" src="img/'+id+'/joy.webp"><div class="fxBadge">'+badge(a,'fxOld')+badge(b,'fxNew')+'</div></div><div class="fxName"></div><div class="fxStep">Lv. '+a.lv+'　›　Lv. '+b.lv+'</div><div class="fxRank">'+(n===2?t[4+a.rank]+'　✦　'+t[4+b.rank]:'+'+amount+' EXP')+'</div><div class="fxGain">'+[0,1,2].map(i=>'<span>'+t[14+i]+' <b>+'+(b.values[i]-a.values[i])+'</b></span>').join('')+'</div><button>'+t[3]+'</button></div>'
  pop.querySelector('.fxName').textContent=name
  pop.querySelector('button').onclick=()=>pop.close()
  pop.showModal()
  burst(pop.querySelector('.fxSky'),32,80)
  if(n===2)burst(pop.querySelector('.fxBadge'),28,750)
 }
 pop.onclose=()=>{if(demo)playing?.pause();if(pending.length)announce(pending.shift())}
 if(!demo){
  window.cjAward=(id,old,s)=>{
   let bonus=0
   try{bonus=journey.read(id).battleXp}catch{}
   const combined=p=>growthEngine.stats({...p[id],xp:Math.min(53460,p[id].xp+bonus)},p.rom)
   const amount=combined(s).lv===100&&combined(old).lv===100?0:Math.min(s[id].xp-old[id].xp,53460-old[id].xp-bonus)
   if(amount>0)announce({id,name:couple.byId[id],a:combined(old),b:combined(s),amount})
  }
  return
 }
 let id='chris',round=0
 const lang=document.documentElement.lang
 document.title=t[10]+' · Chris & Juliet'
 demo.innerHTML='<div class="fxDemoBody"><div class="fxTools"><select aria-label="Language"><option value="ko">KO</option><option value="ja">JA</option><option value="en">EN</option></select><button aria-pressed="true">'+t[12]+' ♪</button></div><h1>'+t[10]+'</h1><div class="fxPick"></div><div class="fxButtons"></div><p>'+t[13]+'</p><a href="index.html?lang='+lang+'">'+t[11]+'</a></div>'
 const sel=demo.querySelector('select');sel.value=lang;sel.onchange=()=>location.search='?lang='+sel.value
 const mute=demo.querySelector('button')
 mute.onclick=()=>{enabled=!enabled;mute.setAttribute('aria-pressed',enabled);mute.textContent=t[12]+(enabled?' ♪':' ×');if(!enabled)playing?.pause()}
 for(const actor of growthEngine.ids){
  const btn=document.createElement('button')
  btn.innerHTML='<img src="img/welcome/'+actor+'.webp" alt=""><b>'+actor[0].toUpperCase()+actor.slice(1)+'</b>'
  btn.setAttribute('aria-pressed',actor===id)
  btn.onclick=()=>{id=actor;demo.querySelectorAll('.fxPick button').forEach(x=>x.setAttribute('aria-pressed',x===btn))}
  demo.querySelector('.fxPick').append(btn)
 }
 for(let i=0;i<3;i++){
  const btn=document.createElement('button');btn.textContent=t[i]
  btn.onclick=()=>{
   const lv=i===2?[20,40,60,80,100][round++%5]:12
   const xp=(lv-1)*(40+5*lv)+(i===0?120:0)
   const stat=xp=>growthEngine.stats({xp,k:20,t:30,luck:10},100)
   announce({id,name:id==='chris'?'Chris':'Juliet',amount:20,a:stat(xp-20),b:stat(xp)})
  }
  demo.querySelector('.fxButtons').append(btn)
 }
})()
