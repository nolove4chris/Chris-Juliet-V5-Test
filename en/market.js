const market=(()=>{
const hall=$('#hall'),floor=$('#floor'),shade=$('#shade'),panel=$('#panel'),guest=$('#guest')
const names=couple.names,key='cj.test.v5.exchange.1',hour=3600000,offset=9*hour
let data,actor,target,moving,focus,local=true
const money=v=>'$'+v.toFixed(4),pad=n=>String(n).padStart(2,'0')
function time(t){return cjArt.timestamp(t)}
let demoMode=false
const tradeKey=()=>demoMode?'cj.v5.practice.1':key
function sample(){
 const rows=[],now=Date.now()
 for(let i=300;i>0;i--)for(let token of [0,1]){
 let qty=Math.round(75*Math.sin(i*1.6+token*4)+48*Math.cos(i*.41+token)+17*Math.sin(i*.11)+8)||1
 rows.push({token,qty,t:now-(i>120?120+(i-120)*24:i)*hour,note:'Sample trade',demo:true})
 }
 return rows
}
function rawTrades(){
 try{
  let raw=localStorage.getItem(tradeKey())
  if(raw){
   const rows=JSON.parse(raw)
   if(!Array.isArray(rows)||rows.some(r=>!r||![0,1].includes(r.token)||!Number.isFinite(r.t)||!Number.isFinite(r.qty)||typeof r.note!=='string'))throw Error('Invalid trade history')
   local=true;return demoMode?rows:rows.filter(r=>!r.demo)
  }
  local=true;return demoMode?sample():[]
 }
 catch{local=false;return []}
}
function read(){
 const trades=rawTrades()
 if(demoMode)return trades
 return trades.filter(r=>!r.court).concat(courtRoom.adjustments()).sort((a,b)=>a.t-b.t)
}
function series(token){
 let p=1,hold=10000,rows=[]
 for(let r of data)if(r.token===token){
 let before=p;if(!r.court)hold+=r.qty;p=Math.max(.01,p*(1+r.qty/10000));rows.push({...r,before,p})
 }
 return {p,hold,rows}
}
const frames=['1H','4H','1D','1W','1M']
function bars(token,f){
 const rows=series(token).rows,day=24*hour,unit=[hour,4*hour,day,7*day][f],shift=offset-(f===3?4*day:0)
 let d=new Date(Date.now()+offset),end=f===4?0:Math.floor((Date.now()+shift)/unit)*unit-shift
 const boundary=i=>f===4?Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+i,1)-offset:end+i*unit
 let p=1,j=0,out=[]
 for(let i=-23;i<=0;i++){
 const t=boundary(i)
 while(rows[j]?.t<t)p=rows[j++].p
 let o=p,h=p,l=p
 while(rows[j]?.t<boundary(i+1)){p=rows[j++].p;h=Math.max(h,p);l=Math.min(l,p)}
 out.push({t,o,h,l,c:p})
 }
 return out
}
function graph(a,mini=false){
 let lo=Math.min(...a.map(b=>b.l)),hi=Math.max(...a.map(b=>b.h))
 if(hi===lo){const pad=Math.max(.005,hi*.005);lo=Math.max(0,lo-pad);hi+=pad}
 const spread=hi-lo
 const y=p=>10+120*(hi-p)/spread
 let svg=''
 if(!mini)for(let i=0;i<=3;i++)svg+=`<path stroke="#ffffff26" d="M0 ${10+i*40}h288"/><text x="292" y="${14+i*40}" fill="#fff1da" font-size="11">${(hi-i*spread/3).toFixed(4)}</text>`
 a.forEach(({o,c,h,l},i)=>{
 const x=6+i*12
 svg+=`<path stroke="${c>=o?'#ff8c9c':'#77cdfd'}" d="M${x} ${y(h)}V${y(l)}" stroke-width="2"/><path stroke="${c>=o?'#ff8c9c':'#77cdfd'}" d="M${x} ${y(Math.max(o,c))}v${Math.max(1.6,Math.abs(y(o)-y(c)))}" stroke-width="8"/>`
 })
 return `<svg class="plot" aria-hidden="true" viewBox="0 0 ${mini?288:340} 140" preserveAspectRatio="none">${svg}<path class="cursor"  stroke="#ffde83" stroke-dasharray="3 3"/></svg>`
}
function update(){
 names.forEach((n,i)=>{$('#board'+i).innerHTML=`<b><em>${n}</em><span>${money(series(i).p)}</span></b>`+graph(bars(i,1),true)})
 $('#demo').textContent=names[actor]+ ' · '+keepDraft.messages[demoMode?3:6]+' · '+(local?'Saved on this device':'Temporary · Not saved')
}
function open(shortcut=null){
 demoMode=false
 actor=Number(who==='juliet');target=1-actor;data=read();update();hall.hidden=false
 guest.style.left='50%';guest.style.top='76%';guest.src=sprites[who+'back2'].src
 focus=$('#talk');focus.focus({preventScroll:true})
 if(shortcut){focus=$('#board'+shortcut.token);chart(shortcut.token)}
}
async function back(){
 if(!shade.hidden){const proceed=keepDraft.leave(panel);if(proceed!==true&&!await proceed)return;shade.hidden=true;floor.inert=false;focus?.focus({preventScroll:true});return}
 demoMode=false;cancelAnimationFrame(moving);hall.hidden=true;reset(false);buildings[0].focus({preventScroll:true})
}
function approach(x,y,fn,el){
 focus=el;cancelAnimationFrame(moving)
 let sx=parseFloat(guest.style.left),sy=parseFloat(guest.style.top),start=performance.now()
 const dt=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(100,Math.hypot(x-sx,(y-sy)*2)*18)
 function step(t){
 villageAudio.step(15);
 const k=Math.min(1,Math.max(0,(t-start)/dt)),dir=Math.abs(x-sx)>8?(x>sx?'right':'left'):'back'
 guest.style.left=sx+(x-sx)*k+'%';guest.style.top=sy+(y-sy)*k+'%'
 guest.src=sprites[who+(k===1?'back2':dir+(1+Math.floor(k*dt/110)%4))].src
 if(k<1)moving=requestAnimationFrame(step);else fn()
 }
 moving=requestAnimationFrame(step)
}
function sheet(title,content){
 shade.hidden=false;floor.inert=true
 panel.innerHTML=`<div class="row"><strong>${title}</strong><button class="x" aria-label="Close">×</button></div>${content}<small>V5.0 · ${keepDraft.messages[demoMode?3:6]} · ${local?'Saved in this browser':'Temporary session'}</small>`
 panel.scrollTop=0;$('.x').onclick=back;$('.x').focus({preventScroll:true})
}
function actions(returnTo=talk){
 $('#buy').onclick=()=>order(1,returnTo);$('#sell').onclick=()=>order(-1,returnTo)
}
const tradeButtons=`<div class="row"><button id="buy" class="rose">Buy<span>${uxText[8]}</span></button><button id="sell" class="blue">Sell<span>${uxText[9]}</span></button></div>`
function talk(){
 villageAudio.npc(2)
 sheet('Rina · Exchange',`<div class="row"><img class="face" src="img/rina.webp" alt=""><div>${names[actor]}, welcome!<br>How do you feel about ${names[target]} today?</div></div>
 <div class="paper">${names[target]} tokens · ${money(series(target).p)}<small>${uxText[14]} ${series(target).hold.toLocaleString()}</small></div>${tradeButtons}
 <div class="row"><button id="mine">My chart</button><button id="theirs">Their chart</button><button id="log">History</button></div>`)
 const row=document.createElement('div');row.className='row'
 const toggle=document.createElement('button');toggle.textContent=keepDraft.messages[demoMode?5:4]
 row.append(toggle);panel.lastElementChild.before(row)
 toggle.onclick=()=>{demoMode=!demoMode;data=read();update();talk()}
 actions();$('#mine').onclick=()=>chart(actor);$('#theirs').onclick=()=>chart(target);$('#log').onclick=ledger
}
function chart(i,f=1){
 if(!demoMode)globalThis.cjGrowth?.action('chart');villageAudio.at(5);
 const a=bars(i,f),{p,hold}=series(i)
 sheet('Token chart',`<div class="row">${names.map((n,k)=>`<button id="token${k}" class="${k===i?'rose':''}">${n} ${k===actor?'· Me':''}</button>`).join('')}</div>
 <div class="row"><span class="price">${money(p)}</span><small>${i===target?uxText[14]+' '+hold.toLocaleString()+'':'Your token · View only'}</small></div>
 <div class="row">${frames.map((n,k)=>`<button id="f${k}" class="${k===f?'blue':''}">${n}</button>`).join('')}</div>
 ${graph(a)}<div id="ohlc" class="ticket"></div>
 ${i===target?tradeButtons:'<div class="row"><button id="partner">Trade '+names[target]+' tokens</button></div>'}
 <div class="row"><button id="speak">Talk to Rina</button><button id="log">History</button></div>`)
 names.forEach((_,k)=>$('#token'+k).onclick=()=>chart(k,f));frames.forEach((_,k)=>$('#f'+k).onclick=()=>chart(i,k))
 function show(k){
 let b=a[k];$('#panel .cursor').setAttribute('d','M'+(6+12*k)+' 0v140')
 $('#ohlc').innerHTML=`${time(b.t)} · Tokyo JST · Tap a candle<br>Open ${money(b.o)}　High ${money(b.h)}<br>Low ${money(b.l)}　Close ${money(b.c)}`
 }
 let plot=$('#panel .plot')
 plot.onpointerdown=plot.onpointermove=e=>{if(e.type==='pointerdown'){const r=plot.getBoundingClientRect(),bar=a[Math.max(0,Math.min(23,Math.floor((e.clientX-r.left)*340/r.width/12)))];if(bar.c!==bar.o)villageAudio.at(bar.c>bar.o?3:4)}let r=plot.getBoundingClientRect();show(Math.min(23,Math.max(0,Math.floor((e.clientX-r.left)*340/r.width/12))))}
 show(23);if(i===target)actions(()=>chart(i,f));else $('#partner').onclick=()=>chart(target,f)
 $('#speak').onclick=talk;$('#log').onclick=ledger
}
function order(sign,returnTo=talk){
 const label=sign===1?'Buy':'Sell',color=sign===1?'rose':'blue',{p,hold}=series(target)
 sheet(label+' '+names[target]+' tokens',`<small>${uxText[14]} ${hold.toLocaleString()} · Price ${money(p)}</small>
 <form id="deal" novalidate><p class="cj-meaning">${uxText[sign===1?10:11]}</p><label>${uxText[12]} · 1–2,000<input id="qty" type="number" inputmode="numeric" min="1" max="2000" step="1" required value="10"></label>
 <div class="row">${[10,50,100,500].map(n=>`<button type="button" id="q${n}">${n}</button>`).join('')}</div>
 <label>${uxText[13]}<textarea id="reason" rows="3" required maxlength="1000" placeholder="${sign===1?'What made you smile today?':'Gently share what hurt your feelings'}"></textarea></label>
 <div class="ticket" id="quote" role="status"></div>
 <div class="row"><button type="button" id="cancel">Cancel</button><button class="${color}" type="submit">Confirm ${label.toLowerCase()}</button></div></form>`)
 const qty=$('#qty'),reason=$('#reason'),quote=$('#quote')
 function preview(){
 quote.className='ticket'
 const n=Number(qty.value),balance=hold+n*sign
 if(!Number.isInteger(n)||n<1||n>2000||balance<0||balance>1e8){quote.className='ticket cj-fail';quote.textContent='Check the quantity and your balance.';return false}
 quote.textContent='Estimated price '+money(Math.max(.01,p*(1+sign*n/10000)))+' · New balance '+balance.toLocaleString()+'';return true
 }
 const pending=keepDraft.bind(panel,'order.'+tradeKey()+'.'+sign,[qty,reason])
 qty.oninput=preview;reason.oninput=preview;preview()
 for(let n of [10,50,100,500])$('#q'+n).onclick=()=>{qty.value=n;pending.save();preview()}
 $('#cancel').onclick=async()=>{if(await pending.leave()){
  returnTo()
  $(sign===1?'#buy':'#sell')?.focus({preventScroll:true})
 }}
 $('#deal').onsubmit=e=>{
 e.preventDefault()
 if(!preview()){qty.focus();return}
 const note=reason.value.trim()
 if(!note){quote.className='ticket cj-fail';quote.textContent='Please add a reason for this trade.';reason.focus();return}
 const previous=data
 data=read()
 if(!local){data=previous;quote.className='ticket cj-fail';quote.textContent=keepDraft.messages[2];return}
 if(series(target).p!==p||series(target).hold!==hold){update();order(sign,returnTo);$('#reason').value=note;$('#qty').value=qty.value;$('#quote').textContent='The price changed. Check the quantity and price again.';return}
 let n=Number(qty.value)
 const next=data.concat({t:Date.now(),token:target,qty:n*sign,note})
 try{localStorage.setItem(tradeKey(),JSON.stringify(next.filter(r=>!r.court)))}
 catch{quote.className='ticket cj-fail';quote.textContent=keepDraft.messages[2];return}
 data=next;pending.clear();if(!demoMode)globalThis.cjGrowth?.action(sign===1?'buy':'sell');villageAudio.at(sign===1?1:2)
 update()
 const current=series(target)
 sheet('Trade complete',`<div class="row"><img class="face" src="img/rina.webp" alt="">You ${sign===1?"bought":"sold"} ${n} ${names[target]} token${n===1?'':'s'}.</div>
 <div class="paper">${money(p)} → ${money(current.p)}<br>${uxText[14]} ${current.hold.toLocaleString()}</div>
 <div class="row"><button id="after" class="rose">View chart</button><button id="log">History</button></div>`)
 $('#after').onclick=()=>chart(target);$('#log').onclick=ledger
 }
}
function ledger(){
 if(!demoMode)globalThis.cjGrowth?.action('chart');villageAudio.at(6);
 sheet('History',`<div class="row"><button id="toChart">Their chart</button><button class="rose" id="speak">Talk to Rina</button></div><small>Tokyo time (JST) · Trades and rulings</small><div id="list"></div>`)
 $('#toChart').onclick=()=>chart(target);$('#speak').onclick=talk
 const list=$('#list'),rows=data.filter(r=>!r.demo).reverse()
 if(!rows.length){
  cjArt.empty(list,'rina-exchange','No trades yet. Share a moment you appreciated.')
  const bar=document.createElement('div');bar.className='row'
  const start=document.createElement('button');start.className='rose';start.textContent='Give a compliment'
  start.onclick=()=>order(1,ledger);bar.append(start);list.after(bar)
 }
 for(let r of rows){
 let item=document.createElement('div');item.className='paper'
 let date=document.createElement('small');date.textContent=time(r.t)+' · '+names[1-r.token]+' → '+names[r.token]
 let line=document.createElement('div');line.className=r.qty>0?'buy':'sell';line.textContent=(r.qty>0?'Buy ':'Sell ')+Math.abs(r.qty)+''
 if(r.court){
  date.textContent=time(r.t)+' · Love Court · '+names[r.token]
  line.textContent='Court adjustment '+(r.qty>0?'+':'')+r.qty/100+'%'
 }
 item.append(date,line,r.note);list.append(item)
 }
}
for(let i of [0,1])$('#board'+i).onclick=e=>approach(i?74:26,59,()=>chart(i),e.currentTarget)
$('#talk').onclick=$('#rina').onclick=e=>approach(66,63,talk,e.currentTarget)
$('#records').onclick=e=>approach(34,63,ledger,e.currentTarget)
$('#leave').onclick=back
shade.onclick=e=>{if(e.target===shade&&!$('#deal'))back()}
function quotes(){
 demoMode=false;data=read();if(!local)throw Error('storage')
 const cutoff=Date.now()-24*hour
 return names.map((name,i)=>{
  const {p,rows}=series(i),base=rows.filter(r=>r.t<=cutoff).at(-1)?.p||1
  return {price:money(p),change:(p/base-1)*100}
 })
}
return {open,back,quotes}
})()

