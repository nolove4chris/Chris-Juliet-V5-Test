const hanaTour=(()=>{
 const t={
 ko:['하나','하나와 마을 둘러보기','건너뛰기','같이 갈래요','자유롭게 둘러보기',
 '안녕, {me}님! 마을 안내원 하나예요. 저와 함께 세 곳을 둘러볼까요?',
 '먼저 거래소에 가요. 고마웠던 마음을 토큰으로 표현할 수 있어요.',
 '차트를 잘 봤어요! 이번엔 우체국에서 둘만의 편지함을 찾아봐요.',
 '편지함을 찾았네요! 마지막으로 정원에서 함께 키울 꽃을 골라 볼까요?',
 '세 곳을 모두 찾았어요! 이제 둘만의 마을을 자유롭게 즐겨요.',
 '전광판을 눌러 차트를 열어 보세요','우편함을 열어 보세요','정원 가방을 열어 보세요','마을로 돌아가세요','다음 장소','마을로','닫기','다시 안내받기','완료'],
 ja:['ハナ','ハナと村を巡る','スキップ','一緒に行く','自由に散策する',
 'こんにちは、{me}さん！案内役のハナです。村の３か所を一緒に巡りませんか？',
 'まずは取引所へ。「ありがとう」の気持ちをトークンで伝えられますよ。',
 'チャートを確認できましたね！次は郵便局でふたりのポストを探しましょう。',
 'ポストを見つけましたね！最後は庭で一緒に育てたい花を探しましょう。',
 '３か所とも巡りましたね！ここからは、ふたりの村を自由に楽しんでくださいね。',
 '電光掲示板をタップしてチャートを見よう','ポストを開けよう','庭のバッグを開こう','村に戻ろう','次の場所へ','村へ','閉じる','もう一度聞く','完了'],
 en:['Hana','Tour the village with Hana','Skip','Let’s go','Explore on my own',
 'Hi, {me}! I’m Hana, your village guide. Want to visit three spots together?',
 'First, the Exchange! You can buy a love token to say thank you.',
 'You found the chart! Let’s find your mailbox at the Post Office.',
 'There’s your mailbox! Now let’s see what you can plant in the garden.',
 'You’ve found all three spots! Enjoy exploring your village together.',
 'Tap a price board to see the chart','Open the mailbox','Open the garden bag','Return to the village','Next stop','Village','Close','Ask Hana again','Done']
 }[document.documentElement.lang]
 const key='cj.v5.hana.1',src=n=>'img/tour/'+n+'.webp',stops=[0,3,8]
 const rooms=['#hall','#post','#loveGarden'].map(s=>$(s)),sheets=['#shade','#postShade','#gModal'].map(s=>$(s))
 const targets=[['#board0','#board1'],['#box'],['#gBag']],exits=['#leave','#postExit','#gHome']
 const root=document.createElement('div')
 root.id='hanaTour'
 root.innerHTML='<div class="qTrail"></div><button class="qNpc"><img alt=""></button><div class="qBar"><button class="qTitle"><img alt=""><span></span></button><button class="qSkip"></button></div><section class="qPaper"><img class="qFace" alt=""><strong></strong><div role="status"></div><button></button></section>'
 $('main').append(root)
 const get=s=>root.querySelector(s),paper=get('section'),npc=get('.qNpc'),trail=get('.qTrail'),bar=get('.qBar'),action=get('section button')
 get('strong').textContent=t[0];get('.qSkip').textContent=t[2];npc.setAttribute('aria-label',t[0]+' · '+t[17])
 let step=-2,done=false,dialogue=true,previous='',origin=-1
 function save(){try{localStorage.setItem(key,JSON.stringify({step,done}))}catch{}}
 function clear(){
  document.querySelectorAll('.qTarget').forEach(el=>el.classList.remove('qTarget'))
  trail.replaceChildren();origin=-1
  root.hidden=true;document.body.classList.remove('tourMap')
 }
 function pause(){step=-2;done=false;clear();save()}
 function start(){villageAudio.npc(1);step=-1;done=false;dialogue=true;save();render()}
 function advance(){
  if(step===3){pause();return}
  if(step<0||done){step++;done=false;if(step===3){reset(true);queueMicrotask(()=>villageAudio.event(3,22))}}
  dialogue=true;save();render()
 }
 function routeDots(){
  trail.replaceChildren();origin=at
  let a=points[at]
  for(const j of path(at,stops[step])||[]){
   const b=points[j],count=Math.ceil(dist(a,b)/2.3)
   for(let i=1;i<count+1;i++){
    let dot=new Image();dot.alt='';dot.src=src('dot');dot.style.left=a[0]+(b[0]-a[0])*i/count+'%';dot.style.top=a[1]+(b[1]-a[1])*i/count+'%';trail.append(dot)
   }a=b
  }
 }
 function accept(){
  if(step===-1||step===3){advance();return}
  dialogue=false;render();go(stops[step])
 }
 function explain(){if(!world.inert&&!active){villageAudio.npc(1);dialogue=true;render()}}
 npc.onclick=explain;action.onclick=accept
 get('.qSkip').onclick=pause
 get('.qTitle').onclick=()=>{if(!world.inert)explain();else if(done)$(exits[step]).click();else $(targets[step][0]).click()}
 function render(){
  clear()
  if(step===-2||$('#welcome').open)return
  const inside=world.inert
  if(inside&&(!rooms[step]||rooms[step].hidden||!sheets[step].hidden||step===2&&!$('#gTools').hidden))return
  if(!inside&&done){advance();return}
  root.hidden=false
  const end=step===3,intro=step===-1,place=places[stops[step]]?.[1]
  paper.hidden=inside||!dialogue;npc.hidden=inside;trail.hidden=inside
  document.body.classList.toggle('tourMap',!inside)
  get('.qTitle img').src=src(end||done?'done':intro?'quest':'help')
  get('.qTitle span').textContent=intro?t[1]:end?'3 / 3 · '+t[18]:(step+1)+' / 3 · '+(inside?(done?t[13]:t[10+step]):place)
  get('.qSkip').hidden=end
  if(inside){
   for(const target of done?[exits[step]]:targets[step])$(target).classList.add('qTarget')
   return
  }
  get('.qFace').src=src(end?'celebrate':intro?'smile':'explain')
  get('[role=status]').textContent=t[step+6].replace('{me}',()=>couple.byId[who])
  action.textContent=intro?t[3]:end?t[4]:place+'  ›'
  if(place){routeDots();buildings[stops[step]].classList.add('qTarget')}
  if(!paper.hidden){
   const text=get('[role=status]')
   text.style.fontSize=''
   for(let size=3.55;size>=2.85&&text.scrollHeight>text.clientHeight+1;size-=.1)text.style.fontSize=size+'cqw'
   action.focus({preventScroll:true})
  }
 }
 function tick(ms){
  if(!root.hidden&&!world.inert){
   let walking=active||!!wait
   if(walking){paper.hidden=true;if(step>=0&&step<3)dialogue=false}else if(dialogue)paper.hidden=false
   if(!walking&&step>=0&&step<3&&origin!==at)routeDots()
   const x=pos[0],y=pos[1],dir=fig.src.match(/(left|right|front|back)\d\.webp/)?.[1]||'front'
   const file=walking?'img/tour/'+dir+(1+Math.floor(ms/150)%2)+'.png':src(step===3?'cheer':'guide')
   if(file!==previous){get('.qNpc img').src=file;previous=file}
   npc.style.left=Math.min(92,Math.max(8,x+(x>75?-14:14)))+'%'
   npc.style.top=y+'%';npc.hidden=!!wait
  }
  if(step!==-2)ensure()
 }
 let frame=0
 function loop(ms){frame=0;tick(ms)}
 function ensure(){if(!frame)frame=requestAnimationFrame(loop)}
 const observe=new MutationObserver(()=>{
  if(step===-2)return
  if(world.inert&&rooms[step]&&!rooms[step].hidden&&!sheets[step].hidden){
   const ok=step===2||step===0&&$('#ohlc')||step===1&&$('#letter').dataset.inbox==='yes'
   if(ok&&!done){done=true;save();villageAudio.ui(22)}
  }
  render()
 })
 observe.observe($('#letter'),{attributes:true,attributeFilter:['data-inbox']});observe.observe($('#panel'),{childList:true});for(const el of [world,...rooms,...sheets,$('#gTools'),$('#welcome')])observe.observe(el,{attributes:true,attributeFilter:['inert','hidden','open']})
 window.addEventListener('DOMContentLoaded',()=>{
  try{
   const data=JSON.parse(localStorage.getItem(key))
   if(data&&Number.isInteger(data.step)&&data.step>=-1&&data.step<=3){
    step=data.step;done=step>=0&&step<3&&data.done===true;render();ensure()
   }
  }catch{}
 })
 clear()
 return {title:t[1],start(){start();ensure()},pause}
})()
