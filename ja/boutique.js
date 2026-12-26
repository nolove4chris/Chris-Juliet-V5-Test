const loveShop=(()=>{
const stock=[["garden/01-sakura-swing","桜のブランコ","手をつないでブランコ","ほっぺにチュッ",750,33,36],
["garden/02-starlight-fountain","星明かりの噴水","一緒に願いごと","ハートの水しぶき",350,28,35],
["garden/03-carousel","メリーゴーランド","メリーゴーランドデート","指先が触れた瞬間",1500,36,39],
["garden/04-greenhouse","ガラスの温室","花のお世話","ハートの花が咲いたよ",1200,36,39],
["garden/05-maple","夕映えのもみじ","肩に寄りかかる","もみじの下でおでこにキス",600,37,39],
["garden/06-lemon-tree","陽だまりのレモンの木","レモンの収穫","すっぱーい！",500,32,35],
["garden/07-picnic","いちごのピクニックセット","午後のピクニック","最後のいちご",450,27,33],
["garden/08-hammock","レースのハンモック","ふたりでお昼寝","落ちるかと思った！",650,31,36],
["garden/09-koi-falls","錦鯉の滝","鯉にえさやり","ハートを描く鯉",1000,31,36],
["garden/10-rose-gazebo","バラの東屋","バラの東屋でお茶会","サプライズプロポーズ",1450,37,40],
["home/01-moonlight-piano","月明かりのピアノ","君のために弾く曲","ピアノ連弾",850,29,35],
["home/02-fireplace","暖炉","一枚の毛布にくるまって","マシュマロを焼く",600,29,36],
["home/03-telescope","天体望遠鏡","星座探し","流れ星に願いを",800,19,30],
["home/04-projector","フィルム映写機","ポップコーンと映画","おばけにびっくり",950,19,32],
["home/05-aquarium","熱帯魚の水槽","並んで水槽を眺める","指先を追いかける魚",700,24,31],
["home/06-coffee-cart","おうちカフェワゴン","コーヒータイム","ハートのラテとキス",750,20,31],
["home/07-guitar","バラのアコギ","ギターを弾く","愛のセレナーデ",450,13,28],
["home/08-retro-console","レトロゲーム機","ゲーム対決","目隠しは反則！",900,24,31],
["home/09-vanity","花鏡のドレッサー","髪をとかしてあげる","大きなリボン",550,22,31],
["home/10-tea-trolley","アフタヌーンティーワゴン","マカロンをひと口","クリームでいたずら",400,18,31]]
const key='cj.v5.boutique.owned',money=n=>n.toLocaleString('ja-JP')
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
<button class="lsMomo" aria-label="モモと話す"><img src="img/shop/momo-map.webp" alt=""><span>モモと話す</span></button>
<button class="lsSpot left">庭の小物</button><button class="lsSpot right">家の模様替え</button>
<img class="lsGuest" alt=""><div class="lsBar"><button>‹ 村へ</button><button class="wine">商品を見る</button><button>購入済み</button></div>
<div class="lsCover" hidden></div>`
$('main').append(room)
const find=s=>room.querySelector(s),panel=find('.lsCover'),guest=find('.lsGuest')
let tab=0,offset=0,moving,view,selected
function refresh(){find('.lsMoney').textContent='♥ '+money(balance())+'  ·  テスト'}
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
 panel.innerHTML='<div class="lsSheet '+type+'"><button class="lsX" aria-label="閉じる">×</button>'+html+'</div>'
 find('.lsX').onclick=close
 find('.lsX').focus({preventScroll:true})
}
panel.onclick=e=>{if(e.target===panel)close()}
function talk(){
 villageAudio.npc(8)
 sheet('talk',`<img class="lsPortrait" src="img/shop/momo-dialogue.webp" alt="店主のモモ"><strong>モモ</strong><p>いらっしゃい！ふたりで楽しめる小物を選んでね。<br>どんな思い出が生まれるか、ちょっとのぞいてみようか。</p><button class="wine wide">すべての商品を見る</button>`)
 find('.wide').onclick=()=>list(0)
}
const category=p=>p.i<10?'ラブガーデン':'ふたりの家'
function list(t,y=0){
 tab=t;load();refresh()
 const rows=products.filter(p=>!t||(t===1?p.i<10:t===2?p.i>=10:p.total))
 sheet('list',`<div class="lsHeading">Love Boutique</div><div class="lsWallet">テスト用ハート　♥ ${money(balance())}</div>
 <div class="lsTabs">${['すべて','庭','ふたりの家','購入済み'].map((s,i)=>'<button aria-pressed="'+(t===i)+'">'+s+'</button>').join('')}</div>
 <div class="lsGrid">${rows.map(p=>`<button data-id="${p.i}"><img src="${p.src}" alt="">${p.title}<small>${p.total?'所持済み':'♥ '+money(p.price)}</small></button>`).join('')||'<p>まだ購入した商品はありません。</p>'}</div>
 <small>ふたりで共有 · このブラウザにのみ保存</small>`)
 find('.lsTabs').childNodes.forEach((b,i)=>b.onclick=()=>list(i))
 const grid=find('.lsGrid');grid.scrollTop=y
 grid.querySelectorAll('button').forEach(b=>b.onclick=()=>{offset=grid.scrollTop;villageAudio.at(35);detail(products[b.dataset.id])})
}
function detail(p,done=false){
 selected=p
 sheet(done?'done':'detail',`<div class="lsHeading">${p.title}</div><div class="lsWallet" data-medal="${p.total?'unlocked':''}">${category(p)} · ${p.total?'所持済み':'♥ '+money(p.price)}</div>
 <div class="lsShow"><img alt=""></div>
 <div class="lsTabs"><button>商品</button><button>通常のしぐさ</button><button>レアなしぐさ</button></div>
 <p class="lsAction"></p><small role="status">${done?'モモがバッグに入れてくれたよ！':p.total?'ふたりを小物のそばに移動させてね。':'テスト用ハート '+money(balance())+' → '+money(balance()-p.price)}</small>
 <div class="lsRow"><button>‹ 一覧</button><button class="wine">${p.total?category(p)+' へ':'♥ '+money(p.price)+' 購入'}</button></div>`)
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
 catch{if(buy.isConnected){villageAudio.at(40);buy.disabled=false;find('[role=status]').textContent='購入を保存できませんでした。ブラウザの保存設定を確認してください。'}}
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
