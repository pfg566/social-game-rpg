let scene,camera,renderer,sun,HEMI,fill,QCUR='medium',SH_PAUSED=false;
const P={x:origin.x,z:origin.z}, actors={},students=[],pois=markerList;
let leader,buddy,fox,started=false,worldClock=0,room=0;
const settings={hero:'lumi',detail:1,party:2,scatter:false,pet:true,pins:false};
const canvas=$('screen'),ctl={view:false,yaw:0,pitch:.32,dist:8,camD:8,stickX:0,stickY:0};
const urls=new Map();
THREE.DefaultLoadingManager.setURLModifier(path=>{
 if(/^(blob:|data:)/.test(path))return path;
 const name=decodeURIComponent(new URL(path,'https://offline.invalid/').pathname.slice(1));
 if(urls.has(name))return urls.get(name);
 if(!plantFiles[name])throw new Error('파일을 찾을 수 없어요. '+name);
 const [type,data]=plantFiles[name],raw=atob(data),bytes=new Uint8Array(raw.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([bytes],{type}));
 delete plantFiles[name];urls.set(name,url);return url;
});
function shareNatureTextures(){
 // GLTFLoader may allocate the same atlas once per glTF. Share compatible textures.
 const seen=new Map();
 for(const parts of Object.values(VL.nat))for(const {mat} of parts){
  const t=mat.map,src=t&&t.image&&t.image.src;if(!src||src.length>400)continue;
  const key=[src,t.encoding,t.flipY,t.wrapS,t.wrapT,t.minFilter,t.magFilter,t.anisotropy,
   t.offset.x,t.offset.y,t.repeat.x,t.repeat.y,t.rotation].join('|');
  if(!seen.has(key))seen.set(key,t);else mat.map=seen.get(key);
 }
}
function makeScene(){
 renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 scene=new T.Scene();scene.background=VL_LIN('#ffd3a6');scene.fog=new T.Fog(0xffcd9a,22,100);
 camera=new T.PerspectiveCamera(55,1,.088,445);
 HEMI=new T.HemisphereLight(0xfff8ef,0xefe0cf,.8);scene.add(HEMI);
 fill=new T.DirectionalLight(0xffecdb,.46);fill.position.set(8,16,12);scene.add(fill);
 sun=new T.DirectionalLight();sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-34,right:34,bottom:-34,top:34,near:1,far:152});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);
 sun.shadow.bias=-.00042;sun.shadow.normalBias=.051;
 scene.add(sun,sun.target);
 VL_ENV={time:'sunset',weather:'clear',speed:12};VL.envSnap=true;
 resize();
}
function resize(){
 const w=innerWidth,h=innerHeight,d=settings.detail;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,Math.sqrt([735000,1400000,2980000][d]/(w*h)),[.78,1.12,1.6][d]));
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=ctl.view?59:clamp(54+(1.41-w/h)*16,54,78);camera.updateProjectionMatrix();
 renderer.shadowMap.enabled=d>0&&!ctl.view;renderer.shadowMap.needsUpdate=true;
}
function quality(){
 const d=settings.detail;
 QCUR=['low','medium','high'][d];natQApply();resize();
 if(VL.caveLamp)VL.caveLamp.visible=d===2;
 const blade=VL.grass.geometry;
 if(!blade.userData.levels)blade.userData.levels=[];
 if(!blade.userData.levels[d])blade.userData.levels[d]=new T.Uint16BufferAttribute(d===2?[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]:d===1?[0,1,2,1,3,2,2,3,6]:[0,1,6],1);
 blade.setIndex(blade.userData.levels[d]);
 VL.grass.geometry.instanceCount=[12000,41000,93000][d];VL.U.uR.value=[12,17,22][d];
 VL.skyU.uCloud.value=d?1:0;
 vlParticlesReset();
}
let shadowX=999,shadowZ=999,shadowAt=-20;
function atmosphere(dt,t){
 vlEnvTick(dt,t);
 const U=VL.U;
 
 if(VL.envW!=='fog'){scene.fog.near=Math.max(scene.fog.near,23);scene.fog.far=Math.max(scene.fog.far,92)}
 if(ctl.view){scene.fog.near=118;scene.fog.far=206}
 const c=scene.fog.color;
 U.uTime.value=t;U.uPlayer.value.set(P.x,leader.position.y,P.z);
 U.uCenter.value.set(P.x-Math.sin(ctl.yaw)*5,P.z-Math.cos(ctl.yaw)*5);
 U.uFog.value.copy(c);U.uFogN.value=scene.fog.near;U.uFogF.value=scene.fog.far;
 U.uCam.value.copy(camera.position);U.uPlr.value.copy(leader.position);U.uPlr.value.y+=1.1;
 VL.skyU.uFog.value.copy(c);VL.skyU.uTime.value=t;VL.sky.position.copy(camera.position);
 VL.grass.visible=!ctl.view;VL.fall.im.visible=!ctl.view&&!!settings.detail;
 VL.portal.rotation.z=t*.64;
 VL.torches.forEach((p,i)=>p.scale.y=1+.08*Math.sin(t*12+i));
 vlParticlesTick(dt,t);
 if(VL.snowU)VL.snowU.uScale.value=renderer.domElement.height*.95;
 if(renderer.shadowMap.needsUpdate||Math.hypot(P.x-shadowX,P.z-shadowZ)>9||VL_ENV.time==='auto'&&t-shadowAt>2){
  shadowX=P.x;shadowZ=P.z;shadowAt=t;const off=sun.userData.off;
  sun.position.set(P.x+off[0],leader.position.y+Math.max(25,off[1]),P.z+off[2]);
  sun.target.position.copy(leader.position);sun.target.updateMatrixWorld();
  renderer.shadowMap.needsUpdate=true;
 }
 SH_PAUSED=!renderer.shadowMap.needsUpdate;
 for(const h of VL.halos){const p=h.matrixWorld.elements;h.visible=!ctl.view&&(p[12]-P.x)**2+(p[14]-P.z)**2<46**2}
 for(const s of zones){
  const d2=(s.x-P.x)**2+(s.z-P.z)**2,r=s.r+(ctl.view?109:[51,73,96][settings.detail]);
  s.g.visible=d2<r*r&&(s.style==null||s.style===room);
  if(s.proxy){s.proxy.visible=s.g.visible&&d2>(ctl.view?42:[27,42,64][settings.detail])**2;s.detail.visible=!s.proxy.visible}
 }
 for(const f of updates)f(t,dt);
 natCullTick();
}
let last=0,lastUI=0;
function frame(now){
 const elapsed=last?now-last:16.67;last=now;
 if(!document.hidden&&pop.hidden){
  const dt=Math.min(.06,elapsed*.001);worldClock+=dt;
  advance(dt,worldClock);camTick(dt);atmosphere(dt,worldClock);
  renderer.render(scene,camera);
  updateHud(now,elapsed);measure(now,elapsed);
 }
 requestAnimationFrame(frame)
}
function errorScreen(e){
 console.error(e);$('loader').hidden=false;$('progress').hidden=true;$('retry').hidden=false;
 $('status').textContent='마을을 열지 못했어요. 그래픽 가속을 확인해 주세요. '+String(e.message||e).slice(0,135)
}
async function init(){
 makeScene();
 const pause=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
 const stage=(percent,msg)=>{$('status').textContent=msg;$('progress').value=percent;return pause()};
 await stage(12,'루미와 기사, 단풍 여우를 준비하고 있어요.');
 await Promise.all([vlLoadNature(),...Object.keys(packagedModels).map(model)]);
 if(!VL.natOK)throw new Error('나무와 풀을 불러오지 못했어요.');
 await stage(38,'옛 마을의 정원에 나무를 심고 있어요.');
 shareNatureTextures();prepareLand();grove();buildVillage();VL.root.updateMatrixWorld(true);
 await stage(79,'골목과 다리를 잇고 있어요.');
 leader=actor('lumi');buddy=actor('knight');fox=actor('fox');
 setupRoutes();arrangement();positionAt(origin.x,origin.z);
 wire();quality();changeRoom(0);camTick(.016);atmosphere(.01,0);
 await stage(92,'시계탑과 가로등을 밝히고 있어요.');
 renderer.render(scene,camera);await stage(100,'노을 마을에 도착했어요.');
 $('loader').hidden=true;$('game').hidden=false;started=true;canvas.focus({preventScroll:true});
 requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();errorScreen(new Error('그래픽 연결이 끊겼어요.'))});
init().catch(errorScreen);
function ptLightQ(o){o.visible=settings.detail===2;VL.caveLamp=o;return o}
