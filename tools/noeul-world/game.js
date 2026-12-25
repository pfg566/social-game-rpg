let last=0,mmTime=0,uiTime=0,frameTime=0,numFrames=0,press=null,stickPointer=null,pinEls=[],mapBg;
const canvas=$('screen');
const years=['학년 초','1반','2반','3반'];
function initScene(){
 renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'default'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 scene=new T.Scene();scene.background=VL_LIN('#f8c694');
 scene.fog=new T.Fog(VL_LIN('#ffc299'),26,88);
 camera=new T.PerspectiveCamera(54,1,.075,190);
 sky=new T.Mesh(new T.SphereGeometry(149,40,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{dusk:{value:0}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float dusk;
  void main(){vec3 d=normalize(v);float h=max(0.,d.y);vec3 sun=normalize(vec3(-.46,.225,-1.));
   vec3 bg=mix(vec3(1.,.53,.28),vec3(.79,.27,.34),dusk);
   vec3 mid=mix(vec3(.92,.44,.51),vec3(.32,.14,.4),dusk);
   vec3 sky=mix(vec3(.24,.46,.77),vec3(.035,.052,.24),dusk);
   vec3 col=mix(bg,mid,smoothstep(.065,.32,h));col=mix(col,sky,smoothstep(.22,.73,h));
   float dist=length(d-sun);col+=vec3(.67,.36,.09)*exp(-dist*5.);
   col=mix(col,vec3(1.,.96,.68),1.-smoothstep(.045,.048,dist));
   gl_FragColor=vec4(col,1.);
   #include <encodings_fragment>
  }`
 }));sky.renderOrder=-10;scene.add(sky);
 hemi=new T.HemisphereLight(0xfff4f2,0xf4c594,.83);scene.add(hemi);
 sun=new T.DirectionalLight(0xffe1bc,1.16);sun.position.set(-24,34,19);scene.add(sun);scene.add(sun.target);
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:110});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00045;sun.shadow.normalBias=.052;
 const rim=new T.DirectionalLight(0xffddbe,.29);rim.position.set(6,9,-20);scene.add(rim);
 route.mark=group(scene);ring(route.mark,0,0,0,.48,.046,amber);ring(route.mark,0,.015,0,.36,.024,'!#fff7d5');route.mark.visible=false;
 const geo=new T.BufferGeometry(),points=new Float32Array(375*3);
 for(let i=0;i<points.length;i+=3){points[i]=between(-23,23);points[i+1]=between(0,13);points[i+2]=between(-20,20)}
 geo.setAttribute('position',new T.BufferAttribute(points,3));
 sparks=new T.Points(geo,new T.PointsMaterial({color:VL_LIN('#ffbf37'),size:.067,transparent:true,opacity:.89,depthWrite:false}));scene.add(sparks);
 resize();
}
function resize(){
 if(!renderer)return;
 const W=innerWidth,H=innerHeight;
 const cap=[815000,1540000,3400000][settings.detail];
 const scale=Math.min(devicePixelRatio||1,Math.sqrt(cap/(W*H)),[.78,1.05,1.6][settings.detail]);
 renderer.setPixelRatio(scale);renderer.setSize(W,H,false);
 camera.aspect=W/H;camera.fov=ctl.view?Math.min(96,Math.max(51,2*Math.atan(.64/camera.aspect)/rad)):clamp(54+(1.25-camera.aspect)*12,54,73);camera.updateProjectionMatrix();
 // The overview camera sits above the town, so push the haze behind the station.
 scene.fog.near=ctl.view?73:29;scene.fog.far=ctl.view?129:86;
 const shadows=!!settings.detail;
 renderer.shadowMap.enabled=shadows;renderer.shadowMap.needsUpdate=true;
 if(base)base.grass.visible=!!settings.detail;
 if(sparks)sparks.visible=!!settings.detail;
}
function changeRoom(n,detail=false){
 const prev=district;district=record.plans[n];room=n;
 if(land)land.land.visible=false;
 if(!layers[district]){layers[district]=buildDistrict(district);scene.add(layers[district].land)}
 land=layers[district];land.land.visible=true;
 pois=base.points.concat(land.points);walls=base.blocks.concat(land.blocks);rules=base.rules.concat(land.rules);
 stopPath();stopInput();route.grid=null;nearest=null;
 const v=district===3;
 sky.material.uniforms.dusk.value=v?1:0;hemi.intensity=v?.55:.75;sun.intensity=v?.55:.9;
 hemi.color.setHex([0xfff4f2,0xebfff7,0xfff6e5,0xaba6ff][district]);
 hemi.groundColor.setHex(v?0xec97a2:0xf4c594);
 sun.color.setHex([0xffe1bc,0xebffdb,0xffdfad,0xdd8bb6][district]);
 sparks.material.size=v?.124:.067;
 scene.fog.color.copy(VL_LIN(['#ffce9f','#eddeb8','#ffce9f','#ab7bc0'][district]));
 renderer.shadowMap.needsUpdate=true;
 if(leader&&busyAt(leader.position.x,leader.position.z))positionAt(origin.x,origin.z);
 if(n&&detail){
  positionAt(0,15.8);ctl.view=true;resize();
 }else if(started&&!ctl.view&&prev!==district){ctl.view=true;resize()}
 if(buddy&&busyAt(buddy.position.x,buddy.position.z))buddy.position.copy(leader.position);
 if(fox&&busyAt(fox.position.x,fox.position.z))fox.position.copy(leader.position);
 $('sub').textContent=n?n+'반 · 1년 뒤 · '+themes[district].short:'학년 초 · 새 출발';
 $('top').innerHTML=years.map((text,i)=>'<button class="'+(n===i?'active':'')+'" aria-pressed="'+(i===n)+'" data-room="'+i+'">'+ico(symbols[record.plans[i]])+text+(i?'<em>'+themes[record.plans[i]].short+'</em>':'')+'</button>').join('');
 $('top').querySelectorAll('button').forEach(b=>b.onclick=()=>changeRoom(+b.dataset.room));
 $('pins').replaceChildren();
 pinEls=pois.map(p=>{
  const b=document.createElement('button');b.className='pin';b.innerHTML='<span class="tag">'+ico(p.symbol)+p.title+'</span>';b.hidden=true;
  b.onclick=()=>{if(ctl.view){ctl.view=false;resize()}walkTo(p.x,p.z,p)};
  $('pins').append(b);return b;
 });
 mapBg=prepareRadar();
 if(started)toast(n?n+'반의 1년 뒤 · '+themes[district].name+'  /  '+themes[district].west+'과 '+themes[district].east:'학년 초 · 우리 반 박람회',2250);
 uiTime=mmTime=-10;
}
function prepareRadar(){
 return vlCanvas(274,274,c=>{
  c.save();c.translate(137,137);c.scale(4.48,4.48);disc(c,0,0,32,'#55784c');
  for(let i=0;i<100;i++)disc(c,Math.sin(i*2.3)*26,Math.cos(i*2.3)*26,2.66,i%2?'#996334':'#9d8643');
  for(const l of lanes)path(c,l,'#e0b375',2.14);
  disc(c,0,2.5,7.7,'#dfb673');disc(c,0,2.5,5.6,'#ead3a3');disc(c,0,2.5,3.3,'#92673e');
  path(c,Array.from({length:20},(_,i)=>[creek(5.7+i*1.2),5.7+i*1.2]),'#51c2cf',4.6);
  path(c,[[9.3,12.8],[17,12.8]],'#c08342',2.2);
  disc(c,-11.95,5.95,2.14,'#51c2cf');
  if(district===1)disc(c,-15,13.5,6.65,'#51c2cf');
  for(const b of walls){
   if(b.h<3||b.w<1.6)continue;
   c.fillStyle=b.x<0?'#ab583e':'#3f6789';c.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2);
  }
  disc(c,0,-13,5.75,'#2a868a');
  for(const p of pois){disc(c,p.x,p.z,1.36,'#34283d');disc(c,p.x,p.z,.88,'#ffdf84')}
  c.restore();
 });
}
function radar(){
 const c=$('radar').getContext('2d');c.drawImage(mapBg,0,0);
 c.save();c.translate(137+leader.position.x*4.48,137+leader.position.z*4.48);c.rotate(PI-leader.rotation.y);
 path(c,[[0,-13],[9,9],[0,6],[-9,9]],'#f45139',0,true);c.lineWidth=2.8;c.strokeStyle='#fff';c.stroke();c.restore();
}
function pins(){
 const W=innerWidth,H=innerHeight,small=W<790||H<540,p=leader.position,margin=W<535?148:small?63:83;
 const used=[];let closest=2.52,s=null;
 for(let i=0;i<pois.length;i++){
  const q=pois[i],d=flatDist(q.x,q.z,p.x,p.z),el=pinEls[i];
  if(d<closest){closest=d;s=q}
  const ndc=new V(q.px,q.y+.56,q.pz).project(camera),x=(ndc.x*.5+.5)*W,y=(.5-.5*ndc.y)*H;
  const width=small?92:122;
  const hidden=(!settings.pins&&!ctl.view)||(!ctl.view&&(q.id==='vote'||d>36||d<2.25))||ndc.z>1||ndc.z<0||x<width*.5||x>W-width*.5||y<margin+17||y>H-70||x>W-(small?114:188)&&y<(small?136:223)||used.some(([xx,yy])=>Math.abs(x-xx)<width&&Math.abs(y-yy)<37);
  el.hidden=hidden;
  if(!hidden){used.push([x,y]);el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';el.className=route.goal===q?'pin aim':'pin'}
 }
 if(nearest!==s||$('enter').hidden===!!s){
  nearest=s;$('enter').hidden=!s;$('guide').hidden=!!s;
  if(s)$('enter').innerHTML='<kbd>E</kbd>'+s.title+'<span>'+s.verb+'</span>';
 }
}
function toggleView(){
 ctl.view=!ctl.view;resize();uiTime=-10;$('screen').focus({preventScroll:true});toast(ctl.view?'마을 전경 · 지명을 누르면 걸어가요.':'캐릭터 시점',1800);
}
function inputWire(){
 $('seal').innerHTML=ico('compass');$('close').innerHTML=ico('close');$('close').onclick=dismiss;
 $('brand').onclick=()=>{positionAt(origin.x,origin.z);resize()};
 $('mapBtn').onclick=mapPanel;$('enter').onclick=()=>nearest&&interact(nearest.id);
 pop.addEventListener('click',e=>{if(e.target===pop)dismiss()});
 for(const [bar,items] of [['quick',[['vote','마을 회의',()=>meeting()],['book','여권',passport]]],['options',[['view','전경',toggleView],['gear','설정',pref]]]]){
  for(const [symbol,label,fn] of items){const b=document.createElement('button');b.className='tool plate';b.innerHTML=ico(symbol)+label;b.onclick=fn;$(bar).append(b)}
 }
 addEventListener('resize',resize);
 addEventListener('keydown',e=>{
  if(!started)return;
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
  if(e.code==='KeyE'&&nearest)interact(nearest.id);
  if(e.code==='KeyM')mapPanel();
  if(e.code==='KeyV')toggleView();
  if(e.code==='KeyR')$('brand').onclick();
  if(e.code==='KeyQ')meeting();
  if(e.code==='Escape'){if(ctl.view)toggleView();stopPath()}
  if(/^Digit[0-3]$/.test(e.code))changeRoom(+e.code.slice(-1));
 });
 addEventListener('keyup',e=>input[e.code]=false);
 addEventListener('blur',()=>{stopInput();press=null;stickPointer=null});
 document.addEventListener('visibilitychange',()=>{last=0;stopInput()});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  if(press||!pop.hidden)return;
  canvas.setPointerCapture?.(e.pointerId);press={x:e.clientX,y:e.clientY,d:0,id:e.pointerId};
 });
 canvas.addEventListener('pointermove',e=>{
  if(!press||e.pointerId!==press.id)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  press.d+=Math.abs(dx)+Math.abs(dy);press.x=e.clientX;press.y=e.clientY;
  if(press.d>6){
   if(ctl.view){ctl.view=false;resize()}
   ctl.yaw-=dx*.006;ctl.pitch=clamp(ctl.pitch+dy*.004,.095,1.14);
  }
 });
 canvas.addEventListener('pointerup',e=>{
  if(!press||e.pointerId!==press.id)return;
  if(press.d<7&&e.button===0&&pop.hidden){
   const rc=new T.Raycaster();rc.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera);
   let end=rc.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V());
   if(end&&Math.abs(end.x)<31&&end.z<29&&end.z>-26)walkTo(end.x,end.z);
  }
  press=null;
 });
 canvas.addEventListener('pointercancel',()=>press=null);
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(ctl.view){ctl.view=false;resize()}ctl.dist=clamp(ctl.dist+Math.sign(e.deltaY)*.8,3.2,15.9)},{passive:false});
 const stick=$('stick');
 function steer(e){
  if(e.pointerId!==stickPointer)return;const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,r=b.width*.36;
  const k=1/Math.max(r,Math.hypot(dx,dy));ctl.stickX=k*dx;ctl.stickY=k*dy;$('puck').style.transform='translate('+ctl.stickX*r+'px,'+ctl.stickY*r+'px)';
 }
 stick.onpointerdown=e=>{stickPointer=e.pointerId;stick.setPointerCapture(stickPointer);steer(e)};
 stick.onpointermove=steer;stick.onpointerup=stick.onpointercancel=()=>{stopInput();stickPointer=null};
}
function frame(now){
 if(document.hidden){last=0;requestAnimationFrame(frame);return}
 const real=last?(now-last)*.001:.0167,dt=clamp(real,.001,.068);last=now;
 if(pop.hidden){
  worldClock+=dt;advance(dt,worldClock);
  for(const w of [base,land])for(const f of w.anims)f(worldClock);
  waterMat.uniforms.tick.value=worldClock;
  sparks.position.y=-worldClock*.6%7;sparks.rotation.y=worldClock*.054;
  route.mark.rotation.y+=dt;route.mark.scale.setScalar(1+.16*Math.sin(worldClock*5));
  camTick(dt);
  if(now-mmTime>93){radar();mmTime=now}
  if(now-uiTime>(ctl.view?80:31)){pins();uiTime=now}
  numFrames++;frameTime+=real;
  if(frameTime>.75){$('fps').textContent=Math.round(numFrames/frameTime)+' FPS';numFrames=0;frameTime=0}
  renderer.render(scene,camera);
 }
 requestAnimationFrame(frame);
}
function errorScreen(e){
 console.error(e);$('loader').hidden=false;$('progress').hidden=true;$('retry').hidden=false;
 $('status').textContent='마을을 열지 못했어요. Chrome 또는 Edge에서 그래픽 가속을 확인해 주세요. '+String(e.message||e).slice(0,110);
}
async function init(){
 loadRecord();initScene();
 const paintFrame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 $('progress').value=18;$('status').textContent='루미와 기사, 단풍 여우를 불러오고 있어요.';
 await Promise.all(Object.keys(packagedModels).map(model));
 $('progress').value=49;$('status').textContent='광장에 돌을 깔고 도서관의 시계를 맞추고 있어요.';
 await paintFrame();
 base=buildTown();scene.add(base.land);
 leader=actor('lumi');buddy=actor('knight');fox=actor('fox');
 arrangement();inputWire();changeRoom(0);positionAt(origin.x,origin.z);resize();
 $('progress').value=87;$('status').textContent='마을의 불을 밝히고 있어요.';
 await paintFrame();
 base.anims.forEach(f=>f(0));camTick(.02);renderer.render(scene,camera);
 $('progress').value=100;await paintFrame();
 started=true;$('loader').hidden=true;$('game').hidden=false;canvas.focus({preventScroll:true});
 requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();errorScreen(new Error('그래픽 연결이 끊겼어요.'))});
init().catch(errorScreen);
