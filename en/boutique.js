const loveShop=(()=>{
const stock=[["garden/01-sakura-swing","Cherry blossom swing","Swinging hand in hand","A peck on the cheek",750,33,36],
["garden/02-starlight-fountain","Starlight fountain","Making a wish","A heart of water",350,28,35],
["garden/03-carousel","Carousel","Carousel date","When fingertips meet",1500,36,39],
["garden/04-greenhouse","Glass greenhouse","Tending flowers","A heart in bloom",1200,36,39],
["garden/05-maple","Sunset maple","Leaning on your shoulder","A kiss under the maple",600,37,39],
["garden/06-lemon-tree","Sunlit lemon tree","Picking lemons","So sour!",500,32,35],
["garden/07-picnic","Strawberry picnic set","Afternoon picnic","The last strawberry",450,27,33],
["garden/08-hammock","Lace hammock","A nap for two","Almost fell!",650,31,36],
["garden/09-koi-falls","Koi waterfall","Feeding the koi","Koi tracing a heart",1000,31,36],
["garden/10-rose-gazebo","Rose gazebo","Tea among the roses","A surprise proposal",1450,37,40],
["home/01-moonlight-piano","Moonlight piano","A song for you","Piano duet",850,29,35],
["home/02-fireplace","Fireplace","Sharing a blanket","Toasting marshmallows",600,29,36],
["home/03-telescope","Telescope","Finding constellations","Wishing on a shooting star",800,19,30],
["home/04-projector","Film projector","Popcorn and a movie","A ghostly surprise",950,19,32],
["home/05-aquarium","Tropical aquarium","Watching the fish together","Fish following your finger",700,24,31],
["home/06-coffee-cart","Coffee cart","A cup of coffee","A heart latte and a kiss",750,20,31],
["home/07-guitar","Rose acoustic guitar","Playing guitar","A love serenade",450,13,28],
["home/08-retro-console","Retro console","Game night","No covering my eyes!",900,24,31],
["home/09-vanity","Floral vanity","Brushing your hair","A big bow",550,22,31],
["home/10-tea-trolley","Afternoon tea cart","A bite of macaron","A dab of cream",400,18,31]]
const key='cj.v5.boutique.owned',money=n=>n.toLocaleString('en-US')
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
<button class="lsMomo" aria-label="Talk to Momo"><img src="img/shop/momo-map.webp" alt=""><span>Talk to Momo</span></button>
<button class="lsSpot left">Garden decor</button><button class="lsSpot right">Home decor</button>
<img class="lsGuest" alt=""><div class="lsBar"><button>‹ Village</button><button class="wine">Browse</button><button>My items</button></div>
<div class="lsCover" hidden></div>`
$('main').append(room)
const find=s=>room.querySelector(s),panel=find('.lsCover'),guest=find('.lsGuest')
let tab=0,offset=0,moving,view,selected
function refresh(){find('.lsMoney').textContent='♥ '+money(balance())+'  ·  Test'}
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
 panel.innerHTML='<div class="lsSheet '+type+'"><button class="lsX" aria-label="Close">×</button>'+html+'</div>'
 find('.lsX').onclick=close
 find('.lsX').focus({preventScroll:true})
}
panel.onclick=e=>{if(e.target===panel)close()}
function talk(){
 villageAudio.npc(8)
 sheet('talk',`<img class="lsPortrait" src="img/shop/momo-dialogue.webp" alt="Momo, shopkeeper"><strong>Momo</strong><p>Welcome! Pick something you can enjoy together.<br>Want a peek at the moments you could share?</p><button class="wine wide">Browse all items</button>`)
 find('.wide').onclick=()=>list(0)
}
const category=p=>p.i<10?'Love Garden':'Our Home'
function list(t,y=0){
 tab=t;load();refresh()
 const rows=products.filter(p=>!t||(t===1?p.i<10:t===2?p.i>=10:p.total))
 sheet('list',`<div class="lsHeading">Love Boutique</div><div class="lsWallet">Test hearts　♥ ${money(balance())}</div>
 <div class="lsTabs">${['All','Garden','Our Home','Owned'].map((s,i)=>'<button aria-pressed="'+(t===i)+'">'+s+'</button>').join('')}</div>
 <div class="lsGrid">${rows.map(p=>`<button data-id="${p.i}"><img src="${p.src}" alt="">${p.title}<small>${p.total?'Owned':'♥ '+money(p.price)}</small></button>`).join('')||'<p>You haven’t bought anything yet.</p>'}</div>
 <small>Shared by both characters in this browser</small>`)
 find('.lsTabs').childNodes.forEach((b,i)=>b.onclick=()=>list(i))
 const grid=find('.lsGrid');grid.scrollTop=y
 grid.querySelectorAll('button').forEach(b=>b.onclick=()=>{offset=grid.scrollTop;villageAudio.at(35);detail(products[b.dataset.id])})
}
function detail(p,done=false){
 selected=p
 sheet(done?'done':'detail',`<div class="lsHeading">${p.title}</div><div class="lsWallet" data-medal="${p.total?'unlocked':''}">${category(p)} · ${p.total?'Owned':'♥ '+money(p.price)}</div>
 <div class="lsShow"><img alt=""></div>
 <div class="lsTabs"><button>Item</button><button>Usual pose</button><button>Rare pose</button></div>
 <p class="lsAction"></p><small role="status">${done?'Momo put it in your bag!':p.total?'Move both characters close to the item.':'Test hearts '+money(balance())+' → '+money(balance()-p.price)}</small>
 <div class="lsRow"><button>‹ Back</button><button class="wine">${p.total?'Go to '+(p.i<10?'garden':'home'):'Buy · ♥ '+money(p.price)}</button></div>`)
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
 catch{if(buy.isConnected){villageAudio.at(40);buy.disabled=false;find('[role=status]').textContent='Couldn’t save your purchase. Check browser storage settings.'}}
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
