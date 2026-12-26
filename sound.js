// STEP 8-10 · Shared mixer. Resource IDs correspond to sound/catalog.json.
const villageAudio=(()=>{
 const defaults={enabled:true,music:40,fx:60,ambient:30,npc:50,event:true,time:true,vibrate:false}
 const key='cj.v5.sound.1',opt={...defaults}
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  for(const k in opt)if(typeof saved?.[k]===typeof defaults[k])opt[k]=typeof defaults[k]==='number'?Math.min(100,Math.max(0,saved[k])):saved[k]
 }catch{}
 const $=s=>document.querySelector(s)
 const ctxType=window.AudioContext||window.webkitAudioContext
 const rooms={hall:4,post:5,court:6,tower:7,library:8,boutique:9,loveShop:10,loveGarden:11,ourHouse:12}
 const cache=new Map(),loading=new Map(),loops=new Map(),voices=new Map(),last=new Map()
 const buses={}
 let ctx,main,place='',paused=document.hidden,failed=false
 // Per-asset trims from integrated music RMS / loudest 100 ms for transients.
 const trims={"music1":0.962,"music2":1.056,"music3":0.948,"music4":0.948,"music5":0.95,"music6":0.938,"music7":1.024,"music8":1.044,"music9":0.933,"music10":0.932,"music11":1.008,"music12":0.934,"sky1":1.035,"sky3":0.95,"sky4":0.936,"sky5":1.051,"ambient1":1.096,"ambient2":0.851,"ambient3":0.646,"ambient4":0.793,"ambient5":0.846,"ambient6":0.884,"ambient7":0.861,"ambient8":0.72,"ambient9":0.945,"ambient10":0.824,"ambient11":0.538,"ambient12":0.838,"ambient13":0.596,"ambient14":0.716,"ambient15":1.193,"ambient16":1.084,"ambient17":0.947,"ambient18":0.792,"ambient19":1.193,"ambient20":0.922,"ui1":1.387,"ui2":1.1,"ui3":1.157,"ui4":0.986,"ui5":1.388,"ui6":1.096,"ui7":1.019,"ui8":0.879,"ui9":1.001,"ui10":1.036,"ui11":1.403,"ui12":1.366,"ui13":1.229,"ui14":1.285,"ui15":1.352,"ui16":1.012,"ui17":0.782,"ui18":1.057,"ui19":1.365,"ui20":1.021,"ui21":1.103,"ui22":0.814,"ui23":0.865,"ui24":0.817,"ui25":0.974,"ui26":0.717,"ui27":0.817,"ui28":0.777,"ui29":0.83,"ui30":0.81,"place1":1.098,"place2":1.074,"place3":1.387,"place4":1.393,"place5":1.55,"place6":1.033,"place7":1.471,"place8":0.934,"place9":1.052,"place10":1.045,"place11":1.093,"place12":0.955,"place13":0.948,"place14":0.8,"place15":1.366,"place16":1.04,"place17":0.913,"place18":0.862,"place19":1.039,"place20":1.016,"place21":1.392,"place22":0.918,"place23":0.942,"place24":1.022,"place25":0.968,"place26":1.427,"place27":1.001,"place28":0.869,"place29":1.55,"place30":1.123,"place31":0.967,"place32":1.035,"place33":0.948,"place34":1.046,"place35":1.344,"place36":1.045,"place37":1.096,"place38":0.948,"place39":0.92,"place40":1.315,"pair1":1.006,"pair2":0.831,"pair3":1.38,"pair4":1.138,"pair5":1.349,"pair6":1.072,"pair7":1.308,"pair8":0.983,"pair9":1.426,"pair10":1.023,"pair11":0.788,"pair12":0.942,"pair13":0.81,"pair14":1.062,"pair15":1.013,"pair16":0.86,"pair17":1.014,"pair18":1.388,"pair19":0.918,"pair20":0.816,"event1":1.103,"event2":1.103,"event3":1.114,"event4":1.209,"event5":1.04,"event6":0.946,"event7":1.053,"event8":1.04}
 const levels={music:.82,ambient:.52,fx:.84,npc:.91,event:.57}
 function volume(k){return levels[k]*(typeof opt[k]==='number'?opt[k]/100: +opt[k])}
 function glide(g,v,d=.06){
  const t=ctx.currentTime
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+d)
 }
 const trackTitles={
  ko:['첫 편지','종이 하늘','벚꽃 왈츠','두근거리는 종소리','장미 우표','작은 판결','자정의 소원','스물일곱 번째 페이지','사탕 리본','쇼윈도 산책','꽃비','둘만의 카페','이슬빛 산책','살구빛 부두','하나둘 켜지는 창','마지막 별 하나'],
  en:['First Letter','Paper Sky','Sakura Waltz','Closing Bell','Rose Stamp','Little Verdict','Midnight Wish','Page 27','Candy Ribbon','Window Shopping','Petal Rain','Café for Two','Dewlight','Amber Pier','Window Lights','Last Star'],
  ja:['最初の手紙','紙の空','桜のワルツ','胸の高鳴り','バラの切手','小さな判決','真夜中の願い','27ページ目','キャンディリボン','ショーウィンドウ散歩','花の雨','ふたりのカフェ','朝露の散歩道','杏色の桟橋','灯りのともる窓','最後の星']
 }[document.documentElement.lang]
 function nowPlaying(){
  const el=$('#playing')
  if(!el)return
  const id=[...loops.values()].find(x=>x.bus==='music'&&x.node)?.id
  el.hidden=!id||!opt.enabled||!opt.music||paused
  if(!el.hidden)el.textContent='♫  '+trackTitles[id.startsWith('sky')?({sky1:12,sky3:13,sky4:14,sky5:15})[id]:Number(id.slice(5))-1]
 }
 function status(error){
  failed=error
  document.querySelector('#mixError')?.toggleAttribute('hidden',!error)
 }
 function unlock(){
  if(!opt.enabled||paused)return
  try{
   if(!ctx){
    ctx=new ctxType()
    main=ctx.createGain()
    const limit=ctx.createDynamicsCompressor()
    limit.threshold.value=-9;limit.ratio.value=5;limit.knee.value=6
    main.connect(limit).connect(ctx.destination)
    for(const k in levels){
     const b=buses[k]=ctx.createGain();b.gain.value=volume(k);b.connect(main)
    }
   }
   if(ctx.state!=='running')ctx.resume().then(sync).catch(()=>status(true))
   sync()
  }catch(e){console.warn("AudioContext",e.message);status(true)}
 }
 // Music has 100 ms of wrapped audio at each end. Trim padding after decoding.
 const samples={"music1": 4342154, "music2": 4130341, "music3": 2189793, "music4": 3256615, "music5": 3848727, "music6": 2396377, "music7": 4838400, "music8": 4980706, "music9": 1984500, "music10": 3024000, "music11": 2761043, "music12": 4456421, "sky1": 2442462, "sky3": 3024000, "sky4": 2822400, "sky5": 3969000}
 function buffer(id){
  if(cache.has(id)){
   const a=cache.get(id);cache.delete(id);cache.set(id,a);return Promise.resolve(a)
  }
  if(loading.has(id))return loading.get(id)
  const ext=id.startsWith('ambient')?'flac':'mp3'
  const p=fetch('sound/'+id+'.'+ext).then(r=>{
   if(!r.ok)throw Error(id+" "+r.status)
   return r.arrayBuffer()
  }).then(bytes=>ctx.decodeAudioData(bytes)).then(a=>{
   if(a.duration<=10){
    cache.set(id,a)
    while(cache.size>24)cache.delete(cache.keys().next().value)
   }
   return a
  }).finally(()=>loading.delete(id))
  loading.set(id,p);return p
 }
 function stop(v,fade=.075){
  if(!v.node)return
  glide(v.gain.gain,0,fade)
  v.node.stop(ctx.currentTime+fade+.01)
 }
 function start(v,a,loop){
  const s=v.node=ctx.createBufferSource(),g=v.gain=ctx.createGain()
  v.level*=trims[v.id]??1
  s.buffer=a;s.loop=loop;s.connect(g).connect(buses[v.bus])
  if(loop){g.gain.value=0;glide(g.gain,v.level,.82)}
  else g.gain.value=v.level
  if(/^ui1[345]$/.test(v.id))s.playbackRate.value=.975+Math.random()*.05
  s.onended=()=>{
   s.disconnect();g.disconnect()
   if(voices.get(v.id)===v){voices.delete(v.id);if(v.bus==='event')duck()}
  }
  if(samples[v.id]){
   const duration=samples[v.id]/44100
   const delay=a.duration>duration+.212?1105:0
   s.loopStart=(4410+delay)/44100
   s.loopEnd=s.loopStart+duration
   s.start(0,s.loopStart)
  }else s.start()
 }
 function duck(){
  if(!ctx)return
  const on=[...voices.values()].some(v=>v.bus==='event'&&v.node)
  glide(buses.music.gain,volume('music')*(on?.21:1),on?.12:.55)
 }
 function clear(bus){
  for(const [id,v] of voices)if(!bus||bus===v.bus){voices.delete(id);stop(v)}
  duck()
 }
 async function play(id,bus='fx',level=1,preview=false){
  if(!ctx||paused||!opt.enabled||!volume(bus))return
  const now=performance.now()
  if(!preview&&now-(last.get(id)??-Infinity)<(bus==='npc'?1100:95))return
  last.set(id,now)
  if(bus==='event'||bus==='npc')clear(bus)
  if(voices.has(id))stop(voices.get(id),.024)
  if(voices.size>9&&bus!=='event')return
  const v={id,bus,level};voices.set(id,v)
  try{
   const a=await buffer(id)
   if(voices.get(id)!==v)return
   if(bus==='fx'&&!preview&&performance.now()-now>(/^ui1[345]$/.test(id)?290:1800)){voices.delete(id);return}
   start(v,a,false);if(bus==='event')duck()
   if(preview)status(false)
  }catch(e){console.warn("Sound",id,e.message);if(voices.get(id)===v)voices.delete(id);status(true)}
 }
 function sync(){
  if(!ctx||paused)return
  const welcome=$('#welcome[open]')
  const next=welcome?(welcome.dataset.step==='0'?'title':'story'):Object.keys(rooms).find(k=>$('#'+k)?.hidden===false)||'plaza'
  const sky=document.documentElement.dataset.sky||'day'
  const changed=place!==next
  if(changed){generation++;chain++;endPose()}
  if(place&&changed){
   clear('ambient')

   clear('npc');if(next!=='story')clear('event')
   if(rooms[next]||rooms[place])play(rooms[next]?'ui16':'ui17','fx',.64)
  }
  place=next; if(changed)roomSound()
  const tracks=new Map()
  let music='music'+(rooms[place]||({title:1,story:2,plaza:3})[place])
  if(place==='plaza'&&opt.time)music=({morning:'sky1',sunset:'sky3',night:'sky4',late:'sky5'})[sky]||music
  if(opt.enabled&&opt.music)tracks.set(music,{bus:'music',level:1})
  function amb(n,level){if(opt.enabled&&opt.ambient)tracks.set('ambient'+n,{bus:'ambient',level})}
  if(place==='plaza'){
   amb(1,.57);amb(2,.46)
   if(sky==='morning')amb(3,.53)
   if(['night','late'].includes(sky))amb(4,.34)
  }
  if(place==='tower'){amb(9,.69);amb(10,.44)}
  if(place==='court')amb(8,.45)
  if(place==='loveGarden'){
   amb(16,.58)
   if($('#gardenItems [data-kind="fountain"],#gardenItems [data-kind="garden/02-starlight-fountain"]'))amb(15,.65)
   if($('#gardenItems [data-kind="pond"],#gardenItems [data-kind="garden/09-koi-falls"]'))amb(17,.49)
  }
  if(place==='ourHouse'){
   amb(18,.46)
   if($('#homeFloor[data-mood="music"]'))amb(19,.62)
   if($('#homeItems [data-kind="home/02-fireplace"]'))amb(20,.61)
  }
  // Keep the previous music audible until decoding finishes, even on a slow connection.
  for(const [id,v] of loops)if(!tracks.has(id)){
   if(v.bus==='music'&&v.node&&tracks.has(music))continue
   loops.delete(id);stop(v,.72)
  }
  nowPlaying()
  for(const [id,def] of tracks)if(!loops.has(id)){
   const v={...def,id};loops.set(id,v)
   buffer(id).then(a=>{
    if(loops.get(id)!==v)return
    if(v.bus==='music')for(const [old,prev] of loops){
     if(prev.bus==='music'&&old!==id){loops.delete(old);stop(prev,.82)}
    }
    start(v,a,true)
    if(v.bus==='music'){status(false);nowPlaying()}
   }).catch(e=>{console.warn("Music",id,e.message);if(loops.get(id)===v){loops.delete(id);status(true)}})
  }
 }
 function set(k,val){
  opt[k]=val
  try{localStorage.setItem(key,JSON.stringify(opt))}catch{}
  if(k==='enabled'&&val)unlock()
  if(ctx){
   glide(main.gain,+opt.enabled)
   if(buses[k]){glide(buses[k].gain,volume(k));if(!val)clear(k)}
   if(!opt.enabled){generation++;chain++;clear()}
   duck();sync()
  }
 }
 function preview(bus){
  unlock()
  if(!ctx||!opt.enabled)return
  const id={npc:'ui23',fx:'ui6',ambient:'ambient13',event:'event4'}[bus]
  if(id)play(id,bus,1,true)
 }
 function pause(){
  generation++;chain++;paused=true
  if(ctx){nowPlaying();clear();ctx.suspend().catch(()=>{})}
 }
 function resume(){
  paused=document.hidden
  if(!paused&&ctx&&opt.enabled)unlock()
 }
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
 window.addEventListener('pagehide',pause);window.addEventListener('pageshow',resume)
 for(const e of ['pointerdown','keydown','click'])document.addEventListener(e,()=>{if(!ctx||ctx.state!=='running'||failed)unlock()},{capture:true,passive:true})
 const watch=new MutationObserver(sync)
 for(const id of Object.keys(rooms)){
  const el=$('#'+id);if(el)watch.observe(el,{attributes:true,attributeFilter:['hidden']})
 }
 watch.observe(document.documentElement,{attributes:true,attributeFilter:['data-sky']})
 for(const id of ['gardenItems','homeItems'])watch.observe($('#'+id),{childList:true})
 watch.observe($('#homeFloor'),{attributes:true,attributeFilter:['data-mood']})
 window.addEventListener('DOMContentLoaded',()=>{
  watch.observe($('#welcome'),{attributes:true,attributeFilter:['open','data-step']});sync()
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!e.isTrusted||!b||b.disabled||b.closest('.soundPanel'))return
  if(opt.vibrate&&e.isTrusted)navigator.vibrate?.(12)
  if(b.matches('#welcome[data-step="0"] .wPrimary')){
   if(opt.event)play('event1','event')
   return
  }
  if(b.matches('.cj-cancel,#gCancel,#hCancel,#cancel'))return ui(7)
  if(b.matches('#rina,#yui,#judge,#mio,#shiori,#hana,.lsMomo'))return ui(18)
  if(b.matches('.qAction,.qPaper button,.wPrimary,.qNext,.wLater'))return ui(19)
  if(b.matches('.gTile,.hTile'))return
  if(b.matches('.actorChoice,[aria-pressed]:not(.navActor,.diaryRow)'))return ui(5)
  if(b.matches('#gAccept,#hAccept,#gSave,#hSave,#gTake,#hTake,#gBag,#hBag,#hClose,#gClose,#gPlace,#hPlace,.gTile,.hTile,.prop,.hProp,.profileSave,.lsGrid button'))return
  const id=b.matches('.bookBack,.cj-back')?4:b.matches('.cj-close,.bookClose')?3:b.matches('.skyButton,.jewelTile')?2:b.matches('.navActor')?21:b.matches('.diaryRow')?11:1
  if(id===1)setTimeout(()=>{if(performance.now()-feedbackAt>70)play('ui1','fx',.58)},32);else play('ui'+id,'fx',.68)
 },true)
 // Sound cues belong to the visible room. Dropping a cue never changes game state.
 let generation=0,walkingAt=-1000,feedbackAt=-1000,chain=0,poseKey='',lastHour=''
 const notices=new Set()
 function later(ms,fn){
  const ticket=generation
  setTimeout(()=>{if(generation===ticket&&opt.enabled&&!paused)fn()},ms)
 }
 function ui(n){if(n===8&&performance.now()-(last.get("ui8")??-1000)<750)return;if(n===10&&performance.now()-(last.get("ui10")??-2000)<1500)return;play('ui'+n,'fx',n===19?.46:.74)}
 function step(n){
  const t=performance.now()
  if(!ctx||t-walkingAt<337||paused)return
  walkingAt=t;play('ui'+n,'fx',.32)
 }
 function sound(id,level=1){
  feedbackAt=performance.now()
  play(id,'fx',level)
 }
 function at(...list){
  const token=++chain
  list.forEach((num,i)=>{
   const go=()=>{if(chain===token)sound('place'+num)}
   if(!i)go();else later(i*({8:405,11:520,23:810,31:325,37:810}[list[0]]||550),go)
  })
 }
 function pair(n){
  if(n===4){const t=performance.now();later(75,()=>{if(feedbackAt<t)sound('pair4')});return}
  sound('pair'+n)
 }
 function ambience(n){play('ambient'+n,'ambient',.82)}
 function event(n,fallback){
  if(opt.event)play('event'+n,'event')
  else if(fallback)ui(fallback)
 }
 function once(id){
  if(!ctx||!opt.enabled||paused||notices.has(id))return false
  notices.add(id)
  return true
 }
 function first(id){
  if(!opt.event||!once(id))return false
  try{
   const k='cj.v5.sound.seen.'+id
   if(localStorage.getItem(k))return false
   localStorage.setItem(k,'1')
  }catch{}
  return true
 }
 function endPose(moving=true){
  if(!poseKey)return
  poseKey=''
  for(const [id,v] of voices)if(/^pair(1[0-9]|20)$/.test(id)||(moving&&id==='event4')){
   voices.delete(id);stop(v,.11)
  }
  duck()
 }
 function pose(area,n,rare){
  const key=area+'-'+n+'-'+rare
  if(poseKey===key)return
  endPose(false);poseKey=key
  if(rare){
   if(first('rare.'+key))event(4)
   else pair(area==='home'?20:19)
   return
  }
  const ids=area==='garden'?[10,18,12,11,13,11,11,17,18,18,18,9,13,0,10,18][n-1]
    :area==='shopGarden'?[10,18,16,9,11,18,14,17,18,14][n]
    :n>=27?[16,11,18,14,13,14,16,18,11,14][Math.floor((n-27)/2)]
    :[11,17,14,14,16,15,13,11,18,18,10,10,18][Math.floor((n-1)/2)]
  if(ids&&!voices.has('event4'))pair(ids)
 }
 function received(list){
  if(once('ticket.'+who+'.'+list.map(x=>x.id).join('.')))at(33)
 }
 function verdict(c){
  if(!once('verdict.'+c.id))return
  const finish=()=>at(c.winner===-1?18:17)
  if(performance.now()-(last.get('place16')??-5000)<250)later(990,finish)
  else finish()
 }
 function capsule(fresh){
  if(fresh&&opt.event)event(7)
  else at(23,24)
 }
 function connected(){
  queueMicrotask(()=>{sync();if(first('profile'))event(2)})
 }
 function special(){
  if(!ctx||!opt.enabled||paused)return
  if(place==='tower'){
   const now=new Date(Date.now()+32400000)
   const hour=now.toISOString().slice(0,13)
   if(hour!==lastHour&&now.getUTCMinutes()===0&&now.getUTCSeconds()<12)ambience(11)
   lastHour=hour
  }
  if(place!=='plaza'||!opt.event||!couple.celebrations||$('#settingsBook[open]')||$('#bulletin:not([hidden])')||$('#hanaTour:not([hidden])'))return
  if([...voices.values()].some(v=>v.bus==='event'))return
  const {birthday,anniversary,day}=couple.celebrations()
  for(const n of [birthday&&5,anniversary&&6,day.endsWith('-12-25')&&8]){
   if(n&&first(day+'.'+n)){event(n);break}
  }
 }
 function roomSound(){
  const scene=place
  const ambient={hall:5,post:7,boutique:13,loveShop:14,library:12}[scene]
  if(rooms[scene]&&rooms[scene]<11)later(690,()=>{if(![...voices.values()].some(v=>v.bus==='npc'))ui(20)})
  if(ambient)later(340,()=>ambience(ambient))
  if(scene==='plaza'||scene==='tower')later(1200,special)
 }
 setInterval(special,10000)
 document.addEventListener('input',e=>{
  if(e.target.matches('#mailForm textarea')&&performance.now()-(last.get('ambient6')??-10000)>6200)ambience(6)
 })
 document.addEventListener('invalid',()=>ui(8),true)
 const feedback=new MutationObserver(changes=>{
  for(const m of changes){
   const el=m.target.nodeType===1?m.target:m.target.parentElement
   if(el?.matches('.cj-fail,.problem,.error,[role=alert]')&&el.textContent.trim()&&el.isConnected){
    if(performance.now()-(last.get('place40')??-2000)>350)ui(8)
    return
   }
  }
 })
 feedback.observe(document.body,{subtree:true,childList:true,characterData:true})

 const words={
 ko:['사운드','전체 소리','배경음악','효과음','환경음','NPC 인사음','이벤트 음악','시간대별 광장 음악','진동','미리듣기','켜짐','꺼짐','이 기기에서 소리를 재생할 수 없어요. 다시 눌러 보세요.','이 기기에 자동 저장돼요.','진동을 지원하지 않는 기기예요.'],
 ja:['サウンド','サウンド全体','BGM','効果音','環境音','NPCのあいさつ','イベント音楽','時間帯別の広場BGM','振動','試聴','オン','オフ','音声を再生できません。もう一度お試しください。','この端末に自動保存されます。','この端末は振動に対応していません。'],
 en:['Sound','All sound','Music','Sound effects','Ambience','NPC greetings','Event music','Plaza music by time of day','Vibration','Preview','On','Off','Unable to play audio. Tap to try again.','Saved automatically on this device.','Vibration is unavailable on this device.']
 }[document.documentElement.lang]
 const icon='<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><path d="M12 25V9l17-4v16" fill="none" stroke="#ab692b" stroke-width="3"/><path fill="#d39643" d="M11 9l19-5v6l-19 5Z"/><g fill="#bc4861" stroke="#8f4729"><ellipse cx="8" cy="26" rx="6" ry="4.5" transform="rotate(-23 8 26)"/><ellipse cx="25" cy="22" rx="6" ry="4.5" transform="rotate(-23 25 22)"/></g><path fill="#d7963d" d="M5 7l1.3 3.7L10 12l-3.7 1.3L5 17l-1.3-3.7L0 12l3.7-1.3Z"/></svg>'
 function panel(body){
  const add=(p,tag,label='')=>{const e=document.createElement(tag);e.textContent=label;p.append(e);return e}
  const wrap=add(body,'div');wrap.className='soundPanel'
  const refresh=[]
  const update=()=>refresh.forEach(fn=>fn())
  Object.keys(defaults).forEach((k,i)=>{
   const title=words[i+1],line=add(wrap,'div');line.className='mixLine'
   const label=add(line,'label',title);label.htmlFor='snd-'+k
   if(typeof opt[k]==='number'){
    const value=add(line,'span',opt[k]+'%')
    const slide=add(line,'input');slide.type='range';slide.min=0;slide.max=100;slide.step=1;slide.id=label.htmlFor;slide.value=opt[k]
    if(k==='music'){add(line,'small').id='playing';nowPlaying()}
    slide.oninput=()=>{set(k,+slide.value);value.textContent=slide.value+'%';update()}
    slide.onchange=()=>{if(k!=='music')preview(k)}
    refresh.push(()=>slide.disabled=!opt.enabled)
   }else{
    const btn=add(line,'button');btn.className='mixSwitch';btn.id=label.htmlFor;btn.setAttribute('role','switch');btn.setAttribute('aria-label',title)
    btn.onclick=()=>{
     set(k,!opt[k]);update()
     if(k==='vibrate'&&opt[k])navigator.vibrate?.(25)
     if(k==='enabled'&&opt[k])play('ui11')
    }
    refresh.push(()=>{
     btn.textContent=words[opt[k]?10:11];btn.setAttribute('aria-checked',String(opt[k]))
     btn.disabled=k==='vibrate'?!navigator.vibrate:k!=='enabled'&&!opt.enabled
    })
   }
   if(['npc','fx','ambient','event'].includes(k)){
    const test=add(line,'button');test.className='mixTest';test.setAttribute('aria-label',title+' · '+words[9])
    test.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L15 8 3 15Z" fill="currentColor"/></svg>'
    test.onclick=()=>preview(k)
    refresh.push(()=>test.disabled=!opt.enabled||!opt[k])
   }
  })
  const err=add(wrap,'small',words[12]);err.id='mixError';err.hidden=!failed;err.setAttribute('role','status')
  add(wrap,'small',words[13]+(!navigator.vibrate?' '+words[14]:''))
  update()
 }
 return {panel,icon,title:words[0],play,npc:n=>play('ui'+(22+n),'npc'),ui,step,at,pair,pose,endPose,received,verdict,capsule,event,connected,ambience}
})()
