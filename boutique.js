const loveShop=(()=>{
const stock=[["garden/01-sakura-swing","벚꽃 그네","손잡고 그네 타기","볼에 쪽",750,33,36],
["garden/02-starlight-fountain","별빛 분수","함께 소원 빌기","하트 물줄기",350,28,35],
["garden/03-carousel","회전목마","회전목마 데이트","손끝이 닿는 순간",1500,36,39],
["garden/04-greenhouse","유리 온실","꽃 가꾸기","하트꽃이 피었어",1200,36,39],
["garden/05-maple","노을 단풍나무","어깨에 기대기","단풍잎과 이마 키스",600,37,39],
["garden/06-lemon-tree","햇살 레몬나무","레몬 수확","너무 셔!",500,32,35],
["garden/07-picnic","딸기 피크닉 세트","오후의 피크닉","마지막 딸기",450,27,33],
["garden/08-hammock","레이스 해먹","둘만의 낮잠","떨어질 뻔했어!",650,31,36],
["garden/09-koi-falls","비단잉어 폭포","잉어 먹이 주기","하트를 그리는 잉어",1000,31,36],
["garden/10-rose-gazebo","장미 정자","장미 정자의 티타임","깜짝 프러포즈",1450,37,40],
["home/01-moonlight-piano","달빛 피아노","너를 위한 연주","피아노 듀엣",850,29,35],
["home/02-fireplace","벽난로","한 담요 속에서","마시멜로 굽기",600,29,36],
["home/03-telescope","천체 망원경","별자리 찾기","별똥별에 빈 소원",800,19,30],
["home/04-projector","필름 영사기","팝콘과 영화 한 편","깜짝 유령",950,19,32],
["home/05-aquarium","열대어 수족관","나란히 물멍","손끝을 따라오는 물고기",700,24,31],
["home/06-coffee-cart","홈 카페 카트","커피 한 잔","하트 라테와 뽀뽀",750,20,31],
["home/07-guitar","장미 통기타","기타 연주","사랑의 세레나데",450,13,28],
["home/08-retro-console","레트로 게임기","게임 대결","눈 가리기 반칙",900,24,31],
["home/09-vanity","꽃거울 화장대","머리 빗어주기","커다란 리본",550,22,31],
["home/10-tea-trolley","애프터눈 티 카트","마카롱 한 입","생크림 장난",400,18,31]]
const key='cj.v5.boutique.owned',money=n=>n.toLocaleString('ko-KR')
const read=()=>{const a=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(a))throw Error();return new Set(a)}
let owned=new Set()
function load(){try{owned=read()}catch{}}
load()
const products=stock.map(([id,title,base,rare,price,width,size],i)=>{
 const path='img/shop/'+id
 return {id,title,base,rare,price,width,size,src:path+'.webp',path,i,cat:i<10?[2,3,3,3,1,1,2,2,3,2][i]:[1,1,2,2,1,1,2,1,1,2][i-10],rx:Math.round(width*.38),h:i<10?6:5,get total(){return +owned.has(id)}}
})
const balance=()=>20000-products.reduce((n,p)=>n+p.total*p.price,0)
const room=document.createElement('section')
room.id='loveShop';room.hidden=true
room.innerHTML=`<div class="lsLogo">Love Boutique</div><div class="lsMoney"></div>
<button class="lsMomo" aria-label="모모와 대화"><img src="img/shop/momo-map.webp" alt=""><span>모모 · 말 걸기</span></button>
<button class="lsSpot left">정원 소품</button><button class="lsSpot right">집 꾸미기</button>
<img class="lsGuest" alt=""><div class="lsBar"><button>‹ 마을로</button><button class="wine">상품 보기</button><button>구매한 상품</button></div>
<div class="lsCover" hidden></div>`
$('main').append(room)
const find=s=>room.querySelector(s),panel=find('.lsCover'),guest=find('.lsGuest')
let tab=0,offset=0,moving,view,selected
function refresh(){find('.lsMoney').textContent='♥ '+money(balance())+'  ·  테스트'}
function open(){load();refresh();room.hidden=false;panel.hidden=true;view='map';guest.src=url(who+'/idle');guest.style.top='68%';find('.lsMomo').focus({preventScroll:true})}
function travel(fn){
 if(moving)return
 guest.style.top='48%';let k=0
 guest.src=url(who+'/back1')
 moving=setInterval(()=>{villageAudio.step(15);guest.src=url(who+'/back'+(k%4+1));if(++k===6){clearInterval(moving);moving=0;guest.src=url(who+'/back2');fn()}},110)
}
function mapInert(on){for(const el of room.children)if(el!==panel)el.inert=on}
function close(){panel.hidden=true;panel.innerHTML='';view='map';room.classList.remove('shopping');mapInert(false);guest.src=url(who+'/idle');guest.style.top='68%';find('.lsMomo').focus({preventScroll:true})}
function back(){
 if(moving){clearInterval(moving);moving=0;return close()}
 if(view==='detail'||view==='done')return list(tab,offset)
 if(view!=='map')return close()
 room.hidden=true;reset(false);buildings[6].focus({preventScroll:true})
}
function sheet(type,html){
 view=type;room.classList.add('shopping');panel.hidden=false;mapInert(true)
 panel.innerHTML='<div class="lsSheet '+type+'"><button class="lsX" aria-label="닫기">×</button>'+html+'</div>'
 find('.lsX').onclick=close
 find('.lsX').focus({preventScroll:true})
}
panel.onclick=e=>{if(e.target===panel)close()}
function talk(){
 villageAudio.npc(8)
 sheet('talk',`<img class="lsPortrait" src="img/shop/momo-dialogue.webp" alt="상점 주인 모모"><strong>모모</strong><p>어서 와요! 두 분이 같이 쓸 소품을 골라 보세요.<br>어떤 추억이 생길지 미리 보여 드릴게요.</p><button class="wine wide">모든 상품 보기</button>`)
 find('.wide').onclick=()=>list(0)
}
const category=p=>p.i<10?'러브가든':'우리 집'
function list(t,y=0){
 tab=t;load();refresh()
 const rows=products.filter(p=>!t||(t===1?p.i<10:t===2?p.i>=10:p.total))
 sheet('list',`<div class="lsHeading">Love Boutique</div><div class="lsWallet">테스트 하트　♥ ${money(balance())}</div>
 <div class="lsTabs">${['전체','정원','우리 집','구매함'].map((s,i)=>'<button aria-pressed="'+(t===i)+'">'+s+'</button>').join('')}</div>
 <div class="lsGrid">${rows.map(p=>`<button data-id="${p.i}"><img src="${p.src}" alt="">${p.title}<small>${p.total?'보유 중':'♥ '+money(p.price)}</small></button>`).join('')||'<p>아직 구매한 상품이 없어요.</p>'}</div>
 <small>두 사람이 함께 사용해요 · 이 브라우저에만 저장</small>`)
 find('.lsTabs').childNodes.forEach((b,i)=>b.onclick=()=>list(i))
 const grid=find('.lsGrid');grid.scrollTop=y
 grid.querySelectorAll('button').forEach(b=>b.onclick=()=>{offset=grid.scrollTop;villageAudio.at(35);detail(products[b.dataset.id])})
}
function detail(p,done=false){
 selected=p
 sheet(done?'done':'detail',`<div class="lsHeading">${p.title}</div><div class="lsWallet" data-medal="${p.total?'unlocked':''}">${category(p)} · ${p.total?'보유 중':'♥ '+money(p.price)}</div>
 <div class="lsShow"><img alt=""></div>
 <div class="lsTabs"><button>상품</button><button>기본 동작</button><button>희귀 동작</button></div>
 <p class="lsAction"></p><small role="status">${done?'모모가 가방에 넣어 드렸어요!':p.total?'두 사람을 소품 가까이 옮겨 보세요.':'테스트 하트 '+money(balance())+' → '+money(balance()-p.price)}</small>
 <div class="lsRow"><button>‹ 목록</button><button class="wine">${p.total?category(p)+' 가기':'♥ '+money(p.price)+' 구매'}</button></div>`)
 const tabs=[...find('.lsTabs').children]
 tabs.forEach((b,i)=>b.onclick=()=>{
 if(i)villageAudio.at(36)
 tabs.forEach(a=>a.setAttribute('aria-pressed',a===b))
 const im=find('.lsShow img');im.src=i?p.path+(i===1?'-base':'-rare')+'.webp':p.src
 im.alt=find('.lsAction').textContent=[p.title,p.base,p.rare][i]
 })
 tabs[0].click()
 find('.lsRow button').onclick=back
 const buy=find('.lsRow .wine')
 if(p.total)buy.onclick=()=>{villageAudio.ui(2);close();room.hidden=true;(p.i<10?gardenRoom:homeRoom).visit(p.id)}
 else buy.onclick=async()=>{
 buy.disabled=true
 const purchase=()=>{
 if(view!=='detail'||selected!==p)return
 owned=read()
 if(!p.total){
 if(balance()<p.price)throw Error()
 const next=[...owned,p.id]
 localStorage.setItem(key,JSON.stringify(next));owned=new Set(next);villageAudio.at(37,38,39)
 }
 refresh();detail(p,true)
 }
 try{if(navigator.locks)await navigator.locks.request(key,purchase);else purchase()}
 catch{if(buy.isConnected){villageAudio.at(40);buy.disabled=false;find('[role=status]').textContent='구매를 저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요.'}}
 }
}
find('.lsMomo').onclick=()=>travel(talk)
find('.left').onclick=()=>travel(()=>list(1));find('.right').onclick=()=>travel(()=>list(2))
find('.lsBar').childNodes.forEach((b,i)=>b.onclick=()=>i?travel(()=>list(i===1?0:3)):back())
window.addEventListener('storage',e=>{if(e.key===key){load();refresh();if(view==='list')list(tab,find('.lsGrid').scrollTop);if(view==='detail')detail(selected)}})
// Coordinates are percentages of the object or interaction image.
const effects=[
 ['fall',50,12,'❀'],['water',51,53],['gleam',48,33],['gleam',56,20],
 ['fall',42,16,'🍁'],['gleam',65,31],['steam',68,60],['fall',23,19,'❀'],
 ['water',45,60],['glow',50,37],['rise',37,32,'♫'],['glow',50,66],['star',74,13,'✦'],
 ['beam',66,26],['bubble',55,42],['steam',42,37],['rise',48,24,'♪'],['glow',50,30],['gleam',49,29],['steam',73,36]
]
function decorate(el,p,flip=false,pose=false){
 if(!p?.path)return
 const [kind,x,y,txt]=effects[p.i]
 const layer=document.createElement('div');layer.className='lsFx '+kind;el.dataset.boutiqueFx=p.i;layer.setAttribute('aria-hidden','true')
 if(flip)layer.style.transform='scaleX(-1)'
 for(let i=0;i<3;i++){
 const a=document.createElement('i')
 a.style.cssText='left:'+(x+(i-1)*(kind==='fall'?21:6))+'%;top:'+(y+i*3)+'%;animation-delay:-'+(i*1.27)+'s'
 if(kind==='fall'&&p.i===4)a.className='leaf'
 else a.textContent=txt||(kind==='gleam'?'✦':'')
 layer.append(a)
 }
 el.append(layer)
}
const types=area=>products.filter(p=>p.id.startsWith(area+'/'))
return {open,back,types,decorate,load}
})()
