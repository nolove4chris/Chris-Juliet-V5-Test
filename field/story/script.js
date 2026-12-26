const desertStory=(()=>{
 const t=line=>line.split('|')[{ko:0,en:1,ja:2}[document.documentElement.lang]??0]
 const heroes={chris:'크리스|Chris|クリス',juliet:'줄리엣|Juliet|ジュリエット'}
 const names=['드래곤 공주|Dragon Princess|竜の王女','드래곤 왕자|Dragon Prince|竜の王子','물귀신|Drowned Spirit|水の怨霊','타락한 왕|Fallen King|堕王','서큐버스|Succubus|サキュバス','서큐버스|Succubus|サキュバス']
 const locations=['드래곤의 유적|Dragon Ruins|竜の遺跡','원한의 오아시스|Oasis of Grudges|怨念のオアシス','타락한 왕의 성|Fallen King’s Castle|堕王の城','수정동굴|Crystal Cave|水晶洞窟']
 const role=['princess','prince','ghost','king','chris','juliet']
 const area=[0,0,1,2,3,3]
 const route=(area,id)=>[+(id==='juliet'),2,3,4+Number(id==='juliet')][area]
 const choices=['갑옷을 돌려준다|Return the armor|鎧を返す','거절한다|Refuse|断る','누구야?|Who’s there?|誰だ？','신경 끈다|Ignore it|無視する','유혹에 넘어간다|Give in|誘惑に乗る']
 const reward=[['spear'],['spear'],['cloth'],['lovers','gold','storm'],['sword'],['bow']]
 const peaceful={0:'suit',1:'dress',4:'kiss'}
 const text={
 intro:[
 ['용의 뼈 위로 황금빛 날개가 스친다.|Golden light sweeps over the bones.|竜の骨に金色の光が差す。','그 갑옷을 제게 돌려주세요.|Please return that armor to me.|その鎧を返してください。','이 갑옷을 돌려줄까?|Should I give it back?|鎧を返そうか？','그렇다면 힘으로 되찾겠어요.|Then I shall take it back.|ならば、力ずくで取り戻します。'],
 ['붉은 망토 아래 창끝이 빛난다.|A spear glints beneath the crimson cloak.|赤いマントの下で槍が光る。','그건 우리 일족의 유품이다. 돌려다오.|That armor belongs to my clan. Return it.|それは一族の形見だ。返してくれ。','갑옷을 돌려줄까?|Should I return the armor?|鎧を返そうか？','그럼 네 각오를 보여라!|Show me your resolve!|ならば覚悟を見せろ！'],
 ['물가에서 흐느끼는 소리가 들린다.|Someone is sobbing by the water.|水辺からすすり泣きが聞こえる。','억울해… 억울해…!|It’s not fair… It’s not fair!|悔しい…悔しい…！','날 죽이고 여기에 버린 왕자… 어디 있어?|Where is the prince who killed me and left me here?|私を殺してここに捨てた王子は…どこ？','그럼 너도 죽어!|Then you can die too!|なら、お前も死ね！'],
 ['내 눈앞에서 사라져라.|Get out of my sight.|我が前から消えろ。','그 손수건은…! 어디서 났지?|That handkerchief… Where did you get it?|そのハンカチは…どこで手に入れた？','내가 그 여인을 죽였다.|I killed her.|あの人を殺したのは私だ。','그날의 죄가 또 나를 찾아왔구나.|My sin has found me again.|あの日の罪がまた私を訪ねてきたか。'],
 ['수정 사이로 낯선 목소리가 울린다.|A voice echoes through the crystals.|水晶の間に声が響く。','내 곁에 남아 주겠어?|Will you stay with me?|私のそばにいてくれる？','기다리는 사람이 있어.|Someone is waiting for me.|待っている人がいる。','감히 날 거절해?|You dare refuse me?|私を拒むの？'],
 ['보랏빛 물결이 멎었다.|The violet ripples fall still.|紫のさざ波が静まった。','여자였어?|A woman?|女だったの？','그럼 여기서 죽어!|Then die here!|なら、ここで死になさい！','…온다!|Here they come!|…来る！']
 ],
 out:[
 ['용의 장벽이 부서졌다.|The barrier shatters.|竜の結界が砕けた。','제가 졌어요.|I yield.|私の負けです。','이 창으로 소중한 사람을 지켜 주세요.|Protect the one you love with this spear.|この槍で大切な人を守ってください。'],
 ['왕자가 한쪽 무릎을 꿇는다.|The prince drops to one knee.|王子が片膝をつく。','내 패배다.|I concede.|私の負けだ。','이제 이 창은 네 것이다.|The spear is yours.|この槍はもうお前のものだ。'],
 ['파도 사이로 여인의 얼굴이 보인다.|A woman’s face emerges from the waves.|波間に女性の顔が浮かぶ。','내 원한을 풀어 줘요.|Please set my soul at rest.|どうか私の無念を晴らして。','그 사람은… 내 이름을 기억할까요?|Does he… remember my name?|あの人は…私の名前を覚えているかしら？'],
 ['이제… 모든 것이 끝났다.|It’s over… at last.|これで…すべて終わった。','드디어… 당신도 자유로워지는군요.|At last… you’re free too.|やっと…あなたも自由になれるんですね。','기억하고 있다… 단 하루도 잊은 적이 없다.|I remember… Not a day went by that I forgot.|覚えている…一日たりとも忘れたことはない。'],
 ['수정 단검이 산산이 부서진다.|The crystal blades shatter.|水晶の短剣が砕け散る。','끝까지 흔들리지 않는구나.|You never wavered.|最後まで心が揺れないのね。','돌아가겠다고 약속했거든.|I promised I’d come home.|帰るって約束したから。'],
 ['서큐버스의 날개가 꺾인다.|Her wings fold beneath her.|サキュバスの翼が折れる。','내가… 너한테 지다니.|I lost… to you?|私が…あなたに負けるなんて。','이제 끝이야.|It’s over.|これで終わりよ。']
 ]}
 const question='흐느끼는 소리|Sobbing|すすり泣き'
 function script(r,id){
  const h=heroes[id],b=names[r],place=locations[area[r]],hero=id+'.face'
  const frame=(side,n)=>role[r]+'.'+side+'.'+n
  const start=text.intro[r].map((line,i)=>[frame('in',i+1),i===0&&r!==3?place:i===2&&r!==2&&r!==3&&r!==5||r===5&&i===3?h:b,line])
  const end=text.out[r].map((line,i)=>[frame('out',i+1),i===0&&r!==3?place:r===3&&i===1||r>=4&&i===2?h:b,line])
  if(r<2||r===4)start[2][3]=[choices[r===4?4:0],choices[1]]
  if(r===2){
   start[0]=[id==='juliet'?'ghost.moon':'ghost.in.1',question,text.intro[2][0],[choices[2],choices[3]]]
   if(id==='juliet'){start[2][0]='ghost.in.2';end[1][0]='ghost.out.3'}
   start.splice(3,0,[hero,h,'…모르겠어.|I don’t know.|…分からない。'])
   end.splice(2,0,['ghost.hand',b,'이걸… 그 사람에게 전해 줘요.|Please… take this to him.|これを…あの人に渡して。'])
  }
  if(r===3){
   if(id==='juliet'){start[0][0]='king.in.4';start[1][0]='king.in.3';end[1][0]='king.light'}
   else start[1][0]='king.cloth'
   start.splice(2,0,[hero,h,'오아시스에서 당신을 기다리던 여인이 줬어요.|A woman waiting for you at the oasis gave it to me.|オアシスであなたを待っていた女性から。'])
   start.splice(-1,0,['king.in.3',b,'왕자였던 나는 밀회를 숨기려고 그녀를 물에 버렸다.|As prince, I cast her into the water to hide our affair.|王子だった私は密会を隠すため、彼女を水に捨てた。'],['king.in.4',b,'왕이 된 뒤 성을 불태우고 이 미로에 나를 가뒀지.|As king, I burned the castle and locked myself in this maze.|王になり、城を焼いてこの迷宮に自らを閉じ込めた。'])
  }
  return {start,end}
 }
 const configs=[[0,2,74,11,'inhale flame claw'],[0,3,78,13,'brand brace cleave'],[7,6,62,10,'rain locks breath mirror'],[11,3,88,12,'brace cleave brand twin'],[8,7,66,13,'shards siphon sting'],[8,7,66,13,'shards siphon sting']]
 function enemy(r){
  const [zone,type,hp,agility,pattern]=configs[r]
  return {zone,type,hp,agility,pattern:pattern.split(' '),name:names[r].split('|')}
 }
 function duel(s,r,id){
  const e=enemy(r)
  const hp=[212,230,196,240,200,200][r]
  const entry=Math.min(50,Math.max(0,Math.trunc(s.scene.retryHeat??s.passion)||0))
  s.passion=0
  s.battles=(s.battles||0)+1
  s.duel={story:r,serial:s.battles,cycle:1,type:e.type,hp,zone:e.zone,round:1,pulse:{actor:id,hero:entry,entry,foe:0,max:hp,wait:0}}
  s.scene.phase='battle'
 }
 function finish(s,r,result){
  s.scene.phase=result==='win'?'end':'retry'
  s.scene.i=0
  if(result==='win')s.wins=(s.wins||0)+1
 }
 function grant(s,r,peace=false){
  s.storyWins??={}
  if(s.storyWins[r])throw Error('Already claimed')
  const items=peace?[peaceful[r]]:reward[r]
  if(peace&&r<2){
   if(s.armor!=='dragon'||!s.items.dragon)throw Error('Armor required')
   s.armor='plain';s.items.dragon--
  }
  for(const k of items){
   if(k==='storm'){if(!s.learned.includes(k))s.learned.push(k)}
   else s.items[k]=Math.max(1,s.items[k]||0)
  }
  s.storyWins[r]=peace?'peace':'win'
  Object.assign(s.scene,{phase:'reward',items,peace})
 }
 function begin(s,r,id,night){
  if(s.scene||s.duel||s.storyWins?.[r]||route(area[r],id)!==r)return false
  if(r<2&&(s.armor!=='dragon'||!s.items.dragon)||r===2&&!night)return false
  s.scene={r,i:0,phase:r===3&&!s.items.cloth?'banish':'start'}
  return true
 }
 function step(s,id,action,night){
  const c=s.scene,{r,i,phase}=c
  if(s.duel)throw Error('Battle active')
  if(phase==='retry'&&action==='retry'){duel(s,r,id);return}
  if(phase==='banish'&&!i){c.i++;return}
  if(!['start','end'].includes(phase)){delete s.scene;return}
  const list=script(r,id)[phase]
  if(list[i][3]){
   if(!['yes','no'].includes(action))return
   if(r===2){
    if(action==='no'||!night){delete s.scene;return}
    s.questions=(s.questions||0)+1
    if(s.questions<3){c.phase='echo';return}
    s.questions=0
   }else if(action==='yes'){grant(s,r,true);return}
  }
  if(action==='skip'){
   while(c.i+1<list.length&&!list[c.i][3])c.i++
  }else c.i++
  if(c.i===list.length){
   if(phase==='start')duel(s,r,id)
   else grant(s,r)
  }
 }
 return {begin,step,finish,enemy,area,route,names,heroes,locations,role,script,t,reward}
})()
