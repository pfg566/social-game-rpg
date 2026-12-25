const glyphs={
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 5-1.4 8.8L8 19l1.8-9Z" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14M6 9l3 1m6 0 3-1"/>',
 house:'<path d="M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 5 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8m2 3q5 1 4 6"/>',
 vote:'<path d="M2 12h20v9H2ZM6 12 3 8l9-6 6 8-3 2M9 9l2 1 2-4M7 16h10"/>',
 leaf:'<path d="M20 3C10 6 1 4 4 18c8 4 17 1 16-15ZM3 22 16 9m-6 6-1-5m1 5 5 1"/>',
 market:'<path d="M4 10v11h16V10M2 9l2-6h16l2 6q-2 5-5 1-3 4-5 0-3 4-5 0-3 4-5-1ZM9 21v-6h6v6"/>',
 stage:'<path d="m12 2 3 6.4 7 1-5 4.9 1.2 7-6.2-3.4-6.2 3.4L7 14 2 9.4l7-1Z"/>',
 train:'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 10h14m-7-7v7m-4 8-3 4m11-4 3 4M8 14h1m6 0h1"/>',
 bridge:'<path d="M2 19v-8q10-13 20 0v8M2 15h20M7 15V7m10 8V7M3 21h18"/>',
 sword:'<path d="M9 14 10 9 18 2l4 .1-.1 4-8 8-4 1M5 12l8 8m-5-4-6 6M3 18l3 3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M9 3h6l.6 2.4 2.1 1.2 2.4-.6 2.3 5-1.9 1.7.3 2.6 1 2-4.6 3.4-2.1-1.5-2.1.4-1 2.2-5.2-1.5-.2-2.5-1.6-1.5-2.6-.1-.8-5.6 2.4-1.2.9-2.1-.9-2.1Z"/>',
 close:'<path d="M5 5 19 19M5 19 19 5"/>',
 view:'<path d="m2 7 6-4 8 4 6-4v14l-6 4-8-4-6 4ZM8 3v14m8-10v14"/>',
 flag:'<path d="M5 22V4q4-3 8 0t8 0v10q-5 3-9 0t-7 0"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
};
function ico(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[name]||glyphs.compass)+'</svg>'}
const card=$('body'),pop=$('curtain');
let toastTimer,panelActions=[];
function toast(s,ms=2850){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function dismiss(){pop.hidden=true;stopInput();$('screen').focus({preventScroll:true})}
function button(text,fn,cls='select',symbol){
 const i=panelActions.push(fn)-1;
 return '<button class="'+cls+'" data-choice="'+i+'">'+(symbol?ico(symbol):'')+text+'</button>';
}
function modal(category,title,make){
 stopInput();stopPath();$('toast').hidden=true;$('category').textContent=category;$('title').textContent=title;panelActions=[];
 card.innerHTML=make();card.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=panelActions[b.dataset.choice]);
 pop.hidden=false;$('modal').scrollTop=0;$('close').focus({preventScroll:true});
}
function gridButtons(items,n=2){return '<div class="grid '+(n===3?'col3':'')+'">'+items.join('')+'</div>'}
const activeClass=b=>'select'+(b?' active':'');

let press=null,stickPointer=null,photograph=false,mapBg,uiStart=0,uiFrames=0;
const qualityNames=['절약','표준','높음'],pinEls=[];
function cartography(){
 const bg=document.createElement('canvas');bg.width=bg.height=1024;
 const c=bg.getContext('2d');c.translate(512,512);c.scale(4,4);
 c.fillStyle='#365959';c.fillRect(-128,-128,256,256);
 disc(c,0,0,122,'#e4b56a');disc(c,0,0,120,'#8b9d57');
 c.beginPath();c.arc(0,0,120,0,TAU);c.clip();
 for(const [x,z,s,col] of forest){
  disc(c,x,z,3.3*s,'#667544');disc(c,x-.4,z-1.2,2.92*s,col==='gr'?'#457458':col==='yl'?'#c9a244':'#b56e35');
 }
 c.lineCap=c.lineJoin='round';
 for(const [w,pts] of roads)path(c,pts,'#e7c991',w);
 for(const line of [VL_PATHP,VL_SIDEP])path(c,line.map(p=>[p.x,p.y]),'#f3d099',3.1);
 for(const [x,z,r] of patches)disc(c,x,z,r,'#ebca8d');
 const xs=Array.from({length:257},(_,k)=>k-128);
 path(c,[...xs.map(x=>[x,riverZ(x)+riverW(x)+.8]),...xs.reverse().map(x=>[x,riverZ(x)-riverW(x)-.8])],'#48a0ac',0,true);
 disc(c,-9,-1,6.5,'#57abb5');
 for(const x of bridges)path(c,[[x,riverZ(x)-14],[x,riverZ(x)+14]],'#a47141',5.2);
 disc(c,-42,6,10,'#f4e0b2');disc(c,-42,6,3,'#6bb6c6');
 for(const [x,z,w,d,a] of [...lots,...VL_HOUSES.map(o=>[o.x,o.z,o.w,o.d,o.r])]){
  c.save();c.translate(x,z);c.rotate(-a);
  c.fillStyle='#6e4831';c.fillRect(-w/2-.44,-d/2-.44,w+.88,d+.88);
  c.fillStyle=w>10?'#286264':'#ac4c30';c.fillRect(-w/2,-d/2,w,d);
  c.fillStyle='#ffffff42';c.fillRect(-w/2,-d/2,w,d/2);c.restore();
 }
 return bg
}
function radar(){
 const c=$('radar').getContext('2d');c.fillStyle='#365959';c.fillRect(0,0,274,274);
 c.save();c.translate(137,137);c.scale(2.71,2.71);c.translate(-P.x,-P.z);c.drawImage(mapBg,-128,-128,256,256);
 if(route.path.length)path(c,[[P.x,P.z],...route.path],'#fff984',1.25);
 for(const s of pois){disc(c,s.x,s.z,1.81,'#25392e');disc(c,s.x,s.z,1.08,'#ffda7c')}
 for(const o of students)if(o.userData.active)disc(c,o.position.x,o.position.z,.78,'#155a6c');
 c.restore();c.save();c.translate(137,137);c.rotate(ctl.view?0:-ctl.yaw);
 path(c,[[0,-17],[11,11],[0,7],[-11,11]],'#e83e2a',0,true);c.lineWidth=3.5;c.strokeStyle='#fff';c.stroke();c.restore()
}
function mapPanel(){
 modal('노을 계곡  /  지름 240m','마을 지도',()=>{
  const spots=pois.map(q=>button('<b>'+(q.id+1)+'</b> '+q.name,()=>travelPanel(q))).join('');
  let marks=pois.map(q=>'<span style="left:'+((q.x+128)/2.56)+'%;top:'+((q.z+128)/2.56)+'%">'+button(String(q.id+1),()=>travelPanel(q),'spot')+'</span>').join('');
  return '<div class="atlas"><div class="chart"><canvas id="chart" width="1024" height="1024"></canvas>'+marks+'</div><div class="destinations">'+spots+'</div></div><p class="hint">흰 테두리의 빨간 점이 현재 위치예요. 목적지를 골라 걸어가거나 바로 이동할 수 있어요.</p>';
 });
 const chart=$('chart');if(!chart.getContext)return;
 const c=chart.getContext('2d');c.drawImage(mapBg,0,0);disc(c,P.x*4+512,P.z*4+512,17,'#fff');disc(c,P.x*4+512,P.z*4+512,12,'#e03222');
}
function travelPanel(s){
 const dist=Math.round(Math.hypot(s.x-P.x,s.z-P.z));
 modal('마을 지도  /  '+(s.id+1),s.name,()=>'<p>현재 위치에서 직선으로 약 <b>'+dist+'m</b> 떨어져 있어요.</p>'+
 gridButtons([button('바로 이동',()=>jump(s),'cta','arrow'),button('걸어가기',()=>walkTo(s.x,s.z,s),'select','flag')])+
 '<hr>'+button('지도 다시 보기',mapPanel,'subtle','view'))
}
function toggleView(){ctl.view=!ctl.view;resize();toast(ctl.view?'위에서 내려다보기 · V 키로 돌아가기':'캐릭터 시점')}
function photo(){
 photograph=!photograph;$('game').hidden=photograph;
 if(!photograph)$('screen').focus();
}
function row(caption,opts,current,set){
 return '<div class="row">'+caption+'<div>'+opts.map(([v,s])=>button(s,()=>set(v),activeClass(v===current))).join('')+'</div></div>';
}
function changeRoom(n){
 room=n;renderer.shadowMap.needsUpdate=true;
 if(started)toast(className[n]+' · M 지도에서 노을뜰을 찾아봐.')
}
function landscape(){
 const change=k=>v=>{VL_ENV[k]=v;VL.envSnap=true;renderer.shadowMap.needsUpdate=true;dismiss()};
 modal('빛과 계절','마을 풍경',()=>
  row('시각',[['morning','아침'],['day','낮'],['sunset','노을'],['night','밤'],['auto','자동']],VL_ENV.time,change('time'))+
  row('날씨',[['clear','맑음'],['cloudy','흐림'],['rain','비'],['snow','눈'],['fog','안개']],VL_ENV.weather,change('weather'))+
  '<hr><h3>우리 반 노을뜰</h3><p>모습을 고르면 강변의 노을뜰로 이동해요.</p>'+
  gridButtons(className.map((s,i)=>button(s,()=>{changeRoom(i);jump(pois[8])},activeClass(i===room),['flag','leaf','market','stage'][i])))+
  '<p class="hint">숫자 키 0~3으로 제자리에서도 바꿔 볼 수 있어요.</p>')
}
function pref(){
 const toggle=k=>v=>{settings[k]=v;if(k==='detail')quality();else arrangement();pref()};
 const onOff=[[true,'표시'],[false,'숨김']];
 modal('탐험 설정','캐릭터와 화면',()=>
 row('그래픽',qualityNames.map((s,i)=>[i,s]),settings.detail,toggle('detail'))+
 row('내 캐릭터',[['lumi','루미'],['knight','기사']],settings.hero,toggle('hero'))+
 row('인원',[[1,'혼자'],[2,'둘이'],[25,'25명']],settings.party,toggle('party'))+
 row('단풍 여우',onOff,settings.pet,toggle('pet'))+
 row('지명',onOff,settings.pins,toggle('pins'))+
 '<p class="hint">화면이 끊기면 절약 모드를 선택해 보세요. H 화면 숨김과 복귀 · R 광장 · V 전경 · B 성능 측정</p><hr>'+button('계속 걷기',dismiss,'cta'))
}
function updateHud(now,elapsed){
 if(elapsed>1200||!uiStart){uiFrames=0;uiStart=now}
 uiFrames++;if(now-uiStart>550){
  $('fps').textContent=Math.round(1000*uiFrames/(now-uiStart))+' FPS';uiFrames=0;uiStart=now;
 }
 if(photograph||now-lastUI<98||bench)return;lastUI=now;radar();
 let distance=Infinity,zone='마을 산책길';const used=[];
 for(const q of pois){
  const d=Math.hypot(q.x-P.x,q.z-P.z);if(d<distance&&d<23){distance=d;zone=q.name}
  const el=pinEls[q.id];
  if(!(ctl.view||settings.pins)||(!ctl.view&&(d<10||d>38))||bench){el.hidden=true;continue}
  const p=new V(q.x,groundY(q.x,q.z)+(ctl.view?2:3.34),q.z).project(camera);
  const x=(p.x+1)*innerWidth*.5,y=(1-p.y)*innerHeight*.5;
  el.hidden=p.z<0||p.z>1||x<80||x>innerWidth-83||y<103||y>innerHeight-95||used.some(a=>Math.abs(x-a[0])<123&&Math.abs(y-a[1])<38);
  if(!el.hidden){el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';used.push([x,y])}
 }
 $('sub').textContent=zone;
}

function wire(){
 $('seal').innerHTML=ico('compass');$('close').innerHTML=ico('close');$('close').onclick=dismiss;
 $('brand').onclick=()=>{positionAt(origin.x,origin.z);resize()};
 mapBg=cartography();
 for(const q of pois){
  const b=document.createElement('button');b.className='pin';b.hidden=true;b.innerHTML='<span class="tag">'+ico('flag')+q.name+'</span>';b.onclick=()=>travelPanel(q);$('pins').appendChild(b);pinEls.push(b);
 }
 $('mapBtn').onclick=mapPanel;
 pop.addEventListener('click',e=>{if(e.target===pop)dismiss()});
 for(const [bar,items] of [['top',[['view','지도 <em>M</em>',mapPanel],['leaf','풍경',landscape],['users','25인 측정 <em>B</em>',testPanel]]],['quick',[['house','광장',()=>$('brand').onclick()],['compass','전경',toggleView]]],['options',[['gear','설정',pref]]]]){
  for(const [symbol,label,fn] of items){const b=document.createElement('button');b.className=bar==='top'?'':'tool plate';b.innerHTML=ico(symbol)+label;b.onclick=fn;$(bar).append(b)}
 }
 $('cancelRun').onclick=cancelRun;
 addEventListener('resize',()=>{if(bench)cancelRun();resize()});
 addEventListener('keydown',e=>{
  if(!started)return;
  if(bench){if(e.code==='Escape')cancelRun();return}
  if(!pop.hidden){
   if(e.code==='Escape'){dismiss();return}
   if(e.code==='Tab'){
    const all=Array.from(pop.querySelectorAll('button:not([disabled]),input'));
    if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all[all.length-1].focus()}
    else if(!e.shiftKey&&document.activeElement===all[all.length-1]){e.preventDefault();all[0].focus()}
   }
   return;
  }
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^Arrow|^Space/.test(e.code))e.preventDefault();
  input[e.code]=true;if(e.repeat)return;
  if(e.code==='KeyB'){if(photograph)photo();testPanel()}if(e.code==='KeyH'||(e.code==='Escape'&&photograph))photo();
  if(e.code==='KeyM')mapPanel();
  if(e.code==='KeyV')toggleView();
  if(e.code==='KeyR')$('brand').onclick();
  if(e.code==='KeyQ')landscape();
  if(e.code==='Escape'){if(ctl.view)toggleView();stopPath()}
  if(/^Digit[0-3]$/.test(e.code))changeRoom(+e.code.slice(-1));
 });
 addEventListener('keyup',e=>input[e.code]=false);
 addEventListener('blur',()=>{stopInput();press=null;stickPointer=null});
 document.addEventListener('visibilitychange',()=>{last=0;stopInput();if(document.hidden&&bench)cancelRun()});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  if(press||bench||!pop.hidden)return;
  canvas.setPointerCapture?.(e.pointerId);press={x:e.clientX,y:e.clientY,d:0,id:e.pointerId};
 });
 canvas.addEventListener('pointermove',e=>{
  if(!press||e.pointerId!==press.id)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  press.d+=Math.abs(dx)+Math.abs(dy);press.x=e.clientX;press.y=e.clientY;
  if(press.d>6){
   if(ctl.view){ctl.view=false;resize()}
   ctl.yaw-=dx*.006;ctl.pitch=clamp(ctl.pitch+dy*.004,-.19,1.14);
  }
 });
 canvas.addEventListener('pointerup',e=>{
  if(!press||e.pointerId!==press.id)return;
  if(press.d<7&&e.button===0&&pop.hidden){
   walkHere(e);
  }
  press=null;
 });
 canvas.addEventListener('pointercancel',()=>press=null);
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(bench)return;if(ctl.view){ctl.view=false;resize()}ctl.dist=clamp(ctl.dist+Math.sign(e.deltaY)*.8,2.7,25.4)},{passive:false});
 const stick=$('stick');
 function steer(e){
  if(e.pointerId!==stickPointer)return;const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,r=b.width*.36;
  const k=1/Math.max(r,Math.hypot(dx,dy));ctl.stickX=k*dx;ctl.stickY=k*dy;$('puck').style.transform='translate('+ctl.stickX*r+'px,'+ctl.stickY*r+'px)';
 }
 stick.onpointerdown=e=>{stickPointer=e.pointerId;stick.setPointerCapture(stickPointer);steer(e)};
 stick.onpointermove=steer;stick.onpointerup=stick.onpointercancel=()=>{stopInput();stickPointer=null};
}
