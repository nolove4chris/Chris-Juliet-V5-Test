'use strict'
// North stays up. Only terrain and scenery are supplied to the chart.
function fieldChart(host,land,images,load,gateX,gateY,refresh,overview,entry){
 const X=0,Y=0,width=12288,height=9216
 const labels={
  ko:['미니맵 펼치기','미니맵 접기 · 청록색은 내 위치, 집은 마을 출구 방향'],
  ja:['ミニマップを開く','ミニマップを閉じる · 青緑は現在地、家は村への出口の方向'],
  en:['Show minimap','Hide minimap · Teal marks your position, the house points to the village exit']
 }[document.documentElement.lang]
 const button=document.createElement('button')
 button.className='fieldChart'
 button.innerHTML='<canvas width="288" height="288" aria-hidden="true"></canvas><span aria-hidden="true">✥</span>'
 host.append(button)
 const pen=button.firstChild.getContext('2d')
 const radius=960,scale=48/radius
 let open=true,prev=''
 function toggle(on){
  open=on;prev=''
  button.title=labels[+open]
  button.setAttribute('aria-label',button.title)
  button.setAttribute('aria-expanded',String(open))
  host.classList.toggle('chartSmall',!open)
 }
 toggle(true)
 button.onclick=()=>{toggle(!open);refresh()}
 const shade=pen.createRadialGradient(144,144,72,144,144,145)
 shade.addColorStop(0,'#54250c00');shade.addColorStop(1,'#60260970')
 const house=new Path2D('M-7 0 L0 -6 L7 0 H5 V6 H1.5 V2 H-1.5 V6 H-5 V0 Z')
 const locate=fieldAtlasPanel(host,land,gateX,gateY,refresh)
 function paint(px,py){
  locate(px,py)
  if(!open)return
  const art=land.art[+land.inside()],key=[land.inside(),art.naturalWidth,Math.round(px/5),Math.round(py/5)].join(',')
  if(key===prev)return
  prev=key
  pen.setTransform(1,0,0,1,0,0)
  pen.fillStyle='#855139';pen.fillRect(0,0,288,288)
  pen.setTransform(scale*3,0,0,scale*3,144-px*scale*3,144-py*scale*3)
  if(art.naturalWidth)pen.drawImage(art,0,0,width,height)
  pen.setTransform(1,0,0,1,0,0);pen.fillStyle=shade;pen.fillRect(0,0,288,288)
  pen.setTransform(3,0,0,3,144,144)
  pen.lineJoin='round';pen.strokeStyle='#623315';pen.lineWidth=2.5
  pen.textAlign='center';pen.font='bold 11px Georgia';pen.fillStyle='#fffbd5'
  pen.strokeText('N',0,-34);pen.fillText('N',0,-34)
  const blue=Math.hypot(10980-px,2350-py)<Math.hypot(gateX-px,gateY-py)
  const dx=(blue?10980:gateX)-px,dy=(blue?2350:gateY)-py,dist=Math.hypot(dx,dy)
  if(dist>15){
   const factor=Math.max(18,Math.min(36,dist*scale))/dist
   pen.save();pen.translate(dx*factor,dy*factor)
   pen.beginPath();pen.arc(0,0,9,0,Math.PI*2)
   pen.fillStyle='#853621';pen.fill();pen.strokeStyle='#fff3b0';pen.lineWidth=1.6;pen.stroke()
   pen.fillStyle='#fff7d4';pen.fill(house);pen.restore()
  }
  pen.beginPath();pen.arc(0,0,6.4,0,Math.PI*2)
  pen.fillStyle='#00bcb5';pen.fill();pen.strokeStyle='#074752';pen.lineWidth=3.6;pen.stroke()
  pen.strokeStyle='white';pen.lineWidth=2;pen.stroke()
 }
 return paint
}

// The illustrated reference and the terrain view share one world-space cursor.
function fieldAtlasPanel(host,land,gateX,gateY,refresh){
 const [label,terrain,art,close,you,exit,...names]={
  ko:['전체 지도','실제 지형','탐험로','닫기','내 위치','마을 출구','드래곤의 유적','출발 성문','원한의 오아시스','수정동굴','타락한 왕의 성'],
  en:['Map','Terrain','Trails','Close','You','Village exit','Dragon Ruins','Start Gate','Oasis of Grudges','Crystal Cave','Fallen King’s Castle'],
  ja:['全体地図','実際の地形','探索路','閉じる','現在地','村への出口','竜の遺跡','出発の門','怨念のオアシス','水晶洞窟','堕王の城']
 }[document.documentElement.lang]
 const button=document.createElement('button'),panel=document.createElement('section')
 button.className='rAtlas';button.textContent=label
 host.querySelector('.rGrid').before(button)
 panel.hidden=true;panel.className='atlasPanel';panel.setAttribute('role','dialog')
 panel.setAttribute('aria-label',label);panel.setAttribute('aria-modal','true')
 panel.innerHTML='<div class="atlasBoard"><canvas width="1536" height="1152"></canvas><img hidden alt=""><i></i><b>◆</b></div><div class="atlasTools"><strong>↑ N　'+label+'</strong><div class="atlasWhere"></div><small>● '+you+'　◆ '+exit+'</small><button>'+terrain+'</button><button>'+art+'</button><button>× '+close+'</button></div>'
 host.append(panel)
 const board=panel.firstChild,pin=board.querySelector('i'),gate=board.querySelector('b')
 const canvas=board.firstChild,img=board.querySelector('img'),[actual,drawing,done]=panel.querySelectorAll('button')
 const X=0,Y=0,width=12288,height=9216
 const place=(el,x,y)=>{el.style.left=(x-X)/width*100+'%';el.style.top=(y-Y)/height*100+'%'}
 place(gate,gateX,gateY)
 let x=gateX,y=gateY,painted=false
 function render(roads){
  const c=canvas.getContext('2d')
  c.setTransform(1/8,0,0,1/8,-X/8,-Y/8)
  const map=land.art[+land.inside()]
  if(map.naturalWidth)c.drawImage(map,0,0,width,height)
  if(roads){
   c.fillStyle='#0a162c66';c.fillRect(0,0,width,height)
   c.fillStyle='#66ffe9aa'
   for(let i=0;i<R8.rows.length;i+=3){
    const k=R8.rows[i],a=k%1536*8,b=Math.floor(k/1536)*8
    if(R8.rows[i+2]===1&&(land.inside()||b>=3016||a>5600))c.fillRect(a,b,8*(R8.rows[i+1]-k),8)
   }
  }
  c.textAlign='center';c.lineJoin='round';c.lineWidth=26;c.strokeStyle='#50242b';c.fillStyle='#fff9d4'
  land.places.forEach(([a,b],i)=>{
   c.font='bold 258px system-ui'
   const text=land.names[i===10?13:i]
   c.strokeText(text,a,b-240,2050);c.fillText(text,a,b-240,2050)
  })
 }
 function mode(isArt){
  render(isArt)
  actual.setAttribute('aria-pressed',String(!isArt));drawing.setAttribute('aria-pressed',String(isArt))
 }
 actual.onclick=()=>mode(false);drawing.onclick=()=>mode(true)
 button.onclick=()=>{

  mode(false);place(pin,x,y)
  panel.querySelector('.atlasWhere').textContent=host.querySelector('.rPlace span').textContent+'\nX '+Math.round(x-X)+'  ·  Y '+Math.round(y-Y)
  panel.hidden=false;host.classList.add('atlasOpen')
  for(const el of host.children)if(el!==panel)el.inert=true
  done.focus({preventScroll:true})
 }
 done.onclick=()=>{
  panel.hidden=true;host.classList.remove('atlasOpen')
  for(const el of host.children)el.inert=false
  button.focus({preventScroll:true});refresh()
 }
 panel.onkeydown=e=>{if(e.key==='Escape')done.click()}
 return (a,b)=>{x=a;y=b}
}

