/* 사회 게임 RPG · 노을 마을 (새 지도 Noeul_Map) ↔ 게임 잇기
   - 지도(js/04n-noeul-map.js)는 자기 장면 · 빛을 갖고, 렌더러 · 카메라는 게임 것을 같이 써요
   - 마을에 들어오면 내 캐릭터(pg, 펫 포함)를 지도 장면으로 옮기고, 나가면 되돌려요
   - 시작: 시계탑 광장 · 던전 → 던전 입구 · 상점 → 역전 장터 · 내 집 → 강변 주택가
   - 같은 반 친구들이 마을에서 서로 보여요 (village/$반/pi · pl)
   - 시간 · 날씨는 선생님만 바꿔요 (settings/villageEnv)
   - 축제 주민 6명 · 축제 조사 수업(중1 사회 인권)은 지도 모듈 안 Festival · 주민 모델은 마을에 들어온 뒤 따로 내려받아요 */
const NL={api:null,loading:null,on:false,doors:[],rp:{},pi:{},refs:[],cid:'',sendT:0,lastSent:'',lastAt:0,zone:'',q:'',
  me:null,act:'',actT:0,wave:0,arrive:0,   // 마을 동작: 내 캐릭터 · 지금 하는 동작 · 다음 심심풀이까지 · 인사 남은 시간 · 도착한 뒤 시간
  back:null,npc:null,npcKey:'',guests:'',shadowOff:[],pads:[],piWait:{},connRef:null,lastPi:''};
const NL_DOORS=[
  {id:'dungeon',at:'던전 입구',sign:'⚔️ 던전 입구',col:'#ff6a1a'},
  {id:'shop',at:'역전 장터',sign:'🛒 상점',col:'#ffae00'},
  {id:'home',at:'강변 주택가',sign:'🏠 내 집',col:'#1f8fff'}];
function noeulActive(){ return !!(NL.api&&NL.on); }
function noeulGround(x,z){ return NL.api?NL.api.groundY(x,z):0; }
function noeulEnvSave(v){
  v=vlEnvClean(v); VL_ENV_LOCAL=v; try{ vlEnvPanelSync(); }catch(e){}
  if (!fbDb){ vlToast('지금은 내 화면에서만 바뀌어요'); return; }
  fbDb.ref('settings/villageEnv').set(v).then(()=>vlToast('저장했어요 · 학생 화면도 같이 바뀌어요')).catch(()=>vlToast('저장하지 못했어요 · 내 화면에서만 바뀌어요'));
}
function noeulLoad(onPct){
  if (NL.loading) return NL.loading;
  if (typeof window.noeulOpen!=='function') return Promise.reject(new Error('지도 파일이 없어요'));
  const gl={renderer,camera,canvas:renderer.domElement,onPct:p=>{ if (onPct) onPct(p*.75); },
    locked:()=>tgLock(), climb:()=>tgClimb(), speed:fast=>{ if (tgLock()) return tgSpeed(); const r=VL.run; VL.run=!!fast; VL.slow=1; const s=vlMoveSp(); VL.run=r; return s; },
    dragging:()=>!!VL.drag, isAdmin:()=>!!isAdmin, uid:()=>{ try{ return myUid()||''; }catch(e){ return ''; } }, envSave:noeulEnvSave, zone:z=>{ NL.zone=z; } };
  NL.loading=fetch('data/noeul-layout.json?v=20261228a').then(r=>{ if (!r.ok) throw new Error('지도 배치 파일을 읽지 못했어요'); return r.json(); })
    .then(layout=>window.noeulOpen({layout,gl}))
    .then(async api=>{ NL.api=api; noeulDoors();
      try{ await api.warm(k=>{ if (onPct) onPct(75+k*25); },()=>W.state!=='play',noeulWarmMe); }catch(e){ console.error(e); }   // 미리 준비하지 못해도 마을은 그대로 써요
      return api; })
    .catch(e=>{ console.error(e); NL.loading=null; throw e; });
  return NL.loading;
}
/* 미리 준비할 때 내 캐릭터도 마을 빛 아래에 한 번 세워 봐요 (돌려주는 함수가 로비로 되돌려요) */
function noeulWarmMe(){
  const par=pg.parent; if (!par) return null; const A=NL.api, p=pg.position.clone(), q=A.pos();
  par.remove(pg); A.scene.add(pg); pg.position.set(q.x,q.y,q.z); try{ noeulShade(A.scene); }catch(e){}
  return ()=>{ noeulShadeOff(); A.scene.remove(pg); par.add(pg); pg.position.copy(p); pg.updateMatrixWorld(true); };
}
/* 조각 합치기: 캐릭터는 머리 · 몸 · 팔 · 다리가 따로인데, 뼈대와 재질이 같으면 하나로 합쳐 한 번에 그려요 (친구 25명이면 그리기 횟수가 크게 줄어요)
   원래 조각은 지우지 않고 카메라에만 안 보이게(layers) 해 둬서, 옷을 갈아입으면 다시 합칠 수 있어요 */
const NL_FUSE=new Map(), NL_RIG=new WeakMap();
function noeulRig(k){ let v=NL_RIG.get(k); if (!v){ v=k.bones.map(b=>b.uuid).join()+k.boneInverses.map(m=>m.elements.map(x=>Math.round(x*1e3)).join()).join(';'); NL_RIG.set(k,v); } return v; }
function noeulFuse(root,box){
  const L=[]; (function see(o){ if (!o.visible) return; if (o.isSkinnedMesh&&!o.userData.fused&&!Array.isArray(o.material)&&!o.morphTargetInfluences) L.push(o); o.children.forEach(see); })(root);
  const sig=L.map(o=>o.id+':'+o.material.id).join(); if (sig===box.sig) return; box.sig=sig;
  (box.parts||[]).forEach(o=>o.layers.enable(0)); (box.made||[]).forEach(m=>{ if (m.parent) m.parent.remove(m); }); box.parts=[]; box.made=[];
  const G=new Map(); L.forEach(o=>{ const k=[o.material.id,noeulRig(o.skeleton),o.bindMatrix.elements.map(x=>Math.round(x*1e3)).join(),Object.keys(o.geometry.attributes).sort().join(),o.castShadow,o.renderOrder,!!o.userData.noFlash].join('|'); (G.get(k)||G.set(k,[]).get(k)).push(o); });
  G.forEach(P=>{ if (P.length<2) return; const gk=P.map(o=>o.geometry.uuid).join(); let g=NL_FUSE.get(gk); if (g===undefined){ g=noeulFuseGeo(P.map(o=>o.geometry)); NL_FUSE.set(gk,g); } if (!g) return;
    const a=P[0], m=new THREE.SkinnedMesh(g,a.material); m.name='fused'; m.userData.fused=true; m.userData.noFlash=a.userData.noFlash; m.position.copy(a.position); m.quaternion.copy(a.quaternion); m.scale.copy(a.scale);
    m.bind(a.skeleton,a.bindMatrix); m.castShadow=a.castShadow; m.receiveShadow=a.receiveShadow; m.renderOrder=a.renderOrder; m.frustumCulled=false; a.parent.add(m); box.made.push(m); P.forEach(o=>{ o.layers.disable(0); box.parts.push(o); }); });
}
function noeulFuseGeo(L){
  const o=new THREE.BufferGeometry(), n=L.reduce((s,g)=>s+g.attributes.position.count,0), ix=[];
  for (const k in L[0].attributes){ const a0=L[0].attributes[k], w=a0.itemSize, C=a0.isInterleavedBufferAttribute?a0.data.array.constructor:a0.array.constructor, b=new C(n*w); let at=0;
    for (const g of L){ const a=g.attributes[k]; if (a.itemSize!==w||!!a.normalized!==!!a0.normalized||(a.isInterleavedBufferAttribute?a.data.array:a.array).constructor!==C) return null;
      if (a.isInterleavedBufferAttribute){ const st=a.data.stride, src=a.data.array; for (let i=0;i<a.count;i++) for (let e=0;e<w;e++) b[at+i*w+e]=src[i*st+a.offset+e]; } else b.set(a.array.subarray(0,a.count*w),at); at+=a.count*w; }
    o.setAttribute(k,new THREE.BufferAttribute(b,w,a0.normalized)); }
  let base=0; for (const g of L){ const c=g.attributes.position.count; if (g.index) for (let i=0;i<g.index.count;i++) ix.push(g.index.getX(i)+base); else for (let i=0;i<c;i++) ix.push(i+base); base+=c; }
  o.setIndex(ix); o.computeBoundingSphere(); return o;
}
/* 축제 주민: 마을에 들어온 뒤 천천히 (못 받아도 마을은 그대로 쓸 수 있어요 · 다음에 들어올 때 다시 받아요) */
function noeulGuests(){
  if (NL.guests||!NL.api) return; NL.guests='loading';
  noeulFolk().then(L=>{ NL.api.villagers(L); NL.guests='ok'; }).catch(e=>{ console.error(e); NL.guests=''; });
}
/* 주민의 모습: 캐릭터 1을 뺀 캐릭터들로, 하는 일에 어울리게 한 명씩 (서로 겹치지 않게)
   file: 서 있는 동작만 남긴 가벼운 모델 · gl: 게임이 이미 받아 둔 모델 · hide: 안 보이게 할 조각 · tex: 갈아입힐 옷 색 · held: 손에 든 것 [파일,그림,손] · read: 펼친 쪽이 얼굴을 보게 · arm: 팔 자세 [뼈,축,각도] · h: 모델의 키 (목도리 기사는 바보털을 빼고) */
const NL_FOLK=[
  {file:'FolkLumi',h:1.033},                                                                                                        // 별이 · 공연을 보러 온 손님 → 루미
  {gl:'p_mage',held:['spellbook_open','mage_texture','handslotl'],read:true,arm:[['upperarml',[1,0,0],-22],['upperarml',[0,1,0],-24],['lowerarml',[1,0,0],-62]]},   // 누리 · 축제 기록원 → 마법사 + 펼친 책
  {file:'FolkScarf',h:1.083,wrench:'Knight_Sword_Socket'},                                                                                // 지후 · 바람 열차 정비사 → 목도리 기사 + 스패너
  {src:'barb',hide:/BearHat/,held:['mug_full','barbarian_texture','handslotr'],arm:[['lowerarmr',[1,0,0],-70]],chef:true},      // 단비 · 항구 식당 주인 → 바바리안 + 요리사 모자 · 머그잔
  {gl:'p_ranger',hide:/Quiver/},                                                                                            // 솔 · 여행자 → 궁수 (활은 두고 왔어요) + 안내견
  {gl:'p_knight',hide:/Helmet/,tex:'knight_texture_alt_C'}                                                                  // 한결 · 축제 준비위원장 → 붉은 갑옷 기사
];
function noeulFolk(){
  const ld=u=>new Promise((ok,no)=>new THREE.GLTFLoader().load(u,ok,undefined,no));
  return Promise.all(NL_FOLK.map(async F=>{
    const src=F.gl?GL[F.gl]:F.file?await ld(`models/p2/${F.file}.glb?v=20261229`):(await loadSrc(F.src),GL[OSRC[F.src].key]); if (F.held) await loadW(F.held[0]);
    return noeulFolkMake(F,src); }));
}
function noeulFolkMake(F,src){
  const g=new THREE.Group(), m=THREE.SkeletonUtils.clone(src.scene), clips=F.file?src.animations:GL.pclips.animations, mx=new THREE.AnimationMixer(m), bone=n=>m.getObjectByName(n), mats=new Map(), skins=[]; g.add(m);
  m.traverse(o=>{ if (!o.isMesh) return; if (F.hide&&F.hide.test(o.name)){ o.visible=false; return; }
    let t=mats.get(o.material); if (!t){ t=F.tex?charShade(toonMat({map:plainTex(F.tex),skinning:true}),'mix'):charToon(o.material); mats.set(o.material,t); }
    o.material=t; o.frustumCulled=false; o.castShadow=true; o.receiveShadow=false; skins.push(o); });
  mx.clipAction(clips.find(c=>c.name==='Idle')).play(); mx.setTime(0); g.updateMatrixWorld(true);
  // 키: 모자 · 망토를 뺀 머리끝까지 재서 모두 1.75로
  const v=new THREE.Vector3(); let top=F.h||0; if (!F.h) skins.forEach(o=>{ if (/Hat|Cape|Staff/.test(o.name)) return; const p=o.geometry.attributes.position; for (let i=0;i<p.count;i+=2){ if (o.isSkinnedMesh) o.boneTransform(i,v); else v.fromBufferAttribute(p,i); v.applyMatrix4(o.matrixWorld); if (v.y>top) top=v.y; } });
  const k=1.75/top; let H=1.75;
  // 팔 자세: 서 있는 동작 위에 정한 각도로 (앞에서 본 축을 기준으로 돌려요)
  const pose=[], q=new THREE.Quaternion(), w=new THREE.Quaternion();
  (F.arm||[]).forEach(([n,ax,deg])=>{ const b=bone(n); if (!b) return; b.parent.getWorldQuaternion(w); q.setFromAxisAngle(v.fromArray(ax),deg*Math.PI/180); b.quaternion.premultiply(w).premultiply(q).premultiply(w.invert()); pose.push([b,b.quaternion.clone()]); g.updateMatrixWorld(true); });
  const add=(n,o)=>{ o.traverse(x=>{ if (x.isMesh){ x.castShadow=true; x.frustumCulled=false; } }); const b=bone(n); if (b) b.add(o); };
  if (F.held){ const [f,t,n]=F.held, o=GL['w2_'+f].scene.clone(true), mt=charShade(toonMat({map:plainTex(t)}),'mix'); o.traverse(x=>{ if (x.isMesh) x.material=mt; }); add(n,o);
    if (F.read){ const X=new THREE.Vector3(-.12,.72,-.68).normalize(), Y=new THREE.Vector3(0,.68,.72), Z=X.clone().cross(Y).normalize(); Y.copy(Z).cross(X); o.parent.getWorldQuaternion(w); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)).premultiply(w.clone().invert()); o.position.copy(X).multiplyScalar(.07).applyQuaternion(w.invert()); } }
  if (F.wrench) add(F.wrench,noeulWrench());
  if (F.chef) H=Math.max(H,noeulChef(g,bone('head'),top)*k);
  if (F.gl==='p_mage') H=2.2;
  m.scale.multiplyScalar(k); noeulFuse(m,{});
  return {g,top:H,mx,bone,update(dt){ mx.update(dt); for (const [b,r] of pose) b.quaternion.copy(r); }};
}
/* 스패너: 칼을 쥐던 손에 (칼날이 향하던 쪽으로) */
function noeulWrench(){
  const s=new THREE.Shape(), P=[[-.022,0],[-.022,.30],[-.066,.345],[-.066,.43],[-.028,.47],[-.028,.395],[.028,.395],[.028,.47],[.066,.43],[.066,.345],[.022,.30],[.022,0]]; P.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y)); s.closePath();
  const g=new THREE.Group(), o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.026,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1}),charShade(toonMat({color:0x8f9dac}),'metal')); o.scale.setScalar(.78); o.position.set(0,-.085,-.01); g.add(o); return g;
}
/* 요리사 모자: 머리끝에 맞춰 얹고 머리뼈에 붙여요 */
function noeulChef(g,head,top){
  const h=new THREE.Group(), W=charShade(toonMat({color:0xf6f1e6}),'mix'), put=(geo,x,y,z,sx,sy)=>{ const o=new THREE.Mesh(geo,W); o.position.set(x,y,z); o.scale.set(sx||1,sy||1,sx||1); o.castShadow=true; h.add(o); };
  put(new THREE.CylinderGeometry(.40,.43,.24,24),0,.08,0); const b=new THREE.SphereGeometry(.24,16,12); for (let i=0;i<7;i++) put(b,Math.sin(i*.8976)*.27,.32,Math.cos(i*.8976)*.27,1,.9); put(b,0,.42,0,1.25,.9);
  const p=new THREE.Vector3(); head.getWorldPosition(p); h.position.set(p.x,top-.12,p.z); g.add(h); g.updateMatrixWorld(true); head.attach(h); return top+.55;
}
/* 메뉴 그림 단추: 지도 모듈의 선 그림을 써요 */
function noeulIcons(){ document.querySelectorAll('[data-nmico]').forEach(e=>{ if (!e.firstChild) e.innerHTML=NL.api.ico(e.dataset.nmico); }); }
/* 장소 발판: 바닥에 빛나는 고리 + 떠 있는 이름표 */
function noeulLabel(text,col){
  const cv=document.createElement('canvas'); cv.width=512; cv.height=128; const g=cv.getContext('2d');
  g.fillStyle='rgba(20,36,46,.82)'; g.beginPath(); if (g.roundRect) g.roundRect(8,14,496,100,50); else g.rect(8,14,496,100); g.fill();
  g.lineWidth=5; g.strokeStyle=col; g.stroke();
  g.fillStyle='#fff6dc'; g.font='bold 56px "Malgun Gothic",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,256,66,470);
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false})); s.scale.set(3.4,.85,1); s.renderOrder=8; return s;
}
let NL_BEAM=null;
function noeulBeamTex(){ if (NL_BEAM) return NL_BEAM; const c=document.createElement('canvas'); c.width=4; c.height=64; const g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,64);
  gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(.55,'rgba(255,255,255,.07)'); gr.addColorStop(1,'rgba(255,255,255,.42)'); g.fillStyle=gr; g.fillRect(0,0,4,64); return NL_BEAM=new THREE.CanvasTexture(c); }
function noeulDoors(){
  const A=NL.api; NL.doors=[];
  NL_DOORS.forEach(D=>{ const p=A.pois.find(q=>q.name===D.at); if (!p) return;
    const d={id:D.id,sign:D.sign,x:p.x,z:p.z,yaw:p.yaw};
    // 색은 낮에도 또렷하게: 화면 밝기 보정을 거치지 않고 정한 색 그대로 그려요
    const y=A.groundY(d.x,d.z), col=new THREE.Color(D.col).convertSRGBToLinear(), flat=(geo,o,h,ord)=>{ const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial(Object.assign({color:col,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false},o)));
      m.rotation.x=-Math.PI/2; m.position.set(d.x,y+h,d.z); m.renderOrder=ord; A.scene.add(m); return m; };
    flat(new THREE.RingGeometry(1.18,1.72,48),{color:0x0b1c2c,opacity:.34},.06,2);   // 밝은 돌길 위에서도 보이게 어두운 테두리
    const m1=flat(new THREE.RingGeometry(1.27,1.6,48),{opacity:.96},.08,3), m2=flat(new THREE.CircleGeometry(1.27,48),{opacity:.3},.07,2);
    const bg=new THREE.CylinderGeometry(1.42,1.42,1.7,40,1,true), bm=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:col,map:noeulBeamTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false})); bm.position.set(d.x,y+.93,d.z); bm.renderOrder=4; A.scene.add(bm);   // 위로 옅어지는 빛 기둥
    const lb=noeulLabel(D.sign,D.col); lb.position.set(d.x,y+3.1,d.z); A.scene.add(lb);
    d.ring=m1; d.disc=m2; d.label=lb; NL.doors.push(d); });
}
/* 들어갈 때 · 나갈 때 */
function noeulReset(){
  const A=NL.api; NL.on=true; TG.k0='';
  scene.remove(pg); A.scene.add(pg);
  // 지도는 그림자를 가끔만 다시 그려요 → 움직이는 내 캐릭터 · 펫은 발밑 동그란 그림자로
  NL.shadowOff=[]; pg.traverse(o=>{ if (o.isMesh&&o.castShadow){ o.castShadow=false; NL.shadowOff.push(o); } });
  if (!pg.userData.nlBlob){ const b=blobShadow(.55); pg.add(b); pg.userData.nlBlob=b; } pg.userData.nlBlob.visible=true;
  A.enter(); CH_U.uChG.value=.96;
  const b=NL.back&&NL.doors.find(d=>d.id===NL.back); NL.back=null;
  if (b){ const a=(b.yaw||0); A.spawnAt(b.x-Math.sin(a)*2.6,b.z-Math.cos(a)*2.6,a); } else A.spawn('시계탑 광장');
  if (VL.rays) VL.rays.enabled=false;
  const bar=$('#nmBar'); if (bar){ bar.hidden=false; const q=$('#nmQ'); if (q) q.hidden=!isAdmin; const g=$('#nmPlay'); if (g) g.hidden=!isAdmin; }
  NL.me=null; NL.act=''; NL.wave=0; NL.arrive=.9; NL.actT=6;
  hurtT=0; if (typeof EL_HURT!=='undefined'&&EL_HURT) EL_HURT.style.opacity='0';   // 마을에는 맞는 일이 없어요: 앞 판에서 남은 붉은 화면 지우기
  NL.q=''; document.body.classList.add('nl'); noeulIcons(); noeulGuests(); NL.npc=null; NL.npcKey=''; NL.hudKey=''; noeulSync(); noeulNetOn();
}
function noeulRestore(){
  if (!NL.on) return; const A=NL.api; tgQuit(); TG.k0=''; NL.on=false; { const t=$('#tgPanel'); if (t) tgPanel(false); }
  noeulNetOff(); try{ A.leave(); }catch(e){}
  if (!SH_PAUSED) renderer.shadowMap.autoUpdate=!IDLE_SH.on;   // 마을에서 꺼 둔 '매 프레임 그림자'를 다른 모드에서 다시 쓰게
  if (knight) noeulPoseOff(knight); noeulPutDown(knight);
  A.scene.remove(pg); scene.add(pg); pg.position.y=0;
  NL.shadowOff.forEach(o=>{ o.castShadow=true; }); NL.shadowOff=[]; if (pg.userData.nlBlob) pg.userData.nlBlob.visible=false;
  const bar=$('#nmBar'); if (bar) bar.hidden=true; document.body.classList.remove('nl'); const qp=$('#nm-qpanel'); if (qp) qp.hidden=true; NL.npc=null; nlRenderFree(); noeulShadeOff(); CH_U.uChG.value=1.2;
}
/* 매 프레임 */
function noeulSync(){ const A=NL.api, p=A.pos(), ry=A.yaw(); P.x=p.x; P.z=p.z; P.fx=Math.sin(ry); P.fz=Math.cos(ry); pg.position.set(p.x,p.y,p.z); pg.rotation.y=ry; }
function noeulFrame(dt,real,now){
  const A=NL.api;
  if (knight && (knight.anim.dead||endPose)){ knight.anim.revive(); endPose=false; }
  if (!W.paused) W.t+=dt;
  lobbyTick(real,dt);
  tgTick(dt);   // 마을 놀이 (04p-play.js)
  let inp={hold:true};
  if (!W.paused&&!tgHold()){
    const am=arrowsMove();
    let ix=(keys.KeyD||am&&keys.ArrowRight?1:0)-(keys.KeyA||am&&keys.ArrowLeft?1:0)+joy.x, iz=(keys.KeyS||am&&keys.ArrowDown?1:0)-(keys.KeyW||am&&keys.ArrowUp?1:0)+joy.y;
    const L=Math.hypot(ix,iz); if (L>1){ ix/=L; iz/=L; }
    inp={x:L>.12?ix:0,z:L>.12?iz:0,fast:!!VL.run||Math.hypot(joy.x,joy.y)>.95};
  }
  A.setBodies(tgBodies());
  const sp=A.tick(dt,inp); noeulSync(); const air=noeulAir(A), up=air==='jump'||air==='fall';   // 뛰는 중 · 떨어지는 중 · 벽 타는 중
  noeulBlob(pg.userData.nlBlob,air,pg.position);
  // 걷기 · 달리기 동작: 실제로 움직인 빠르기에 맞춰요 (루미 · 목도리 기사는 천천히 걷기)
  const moving=sp>.3&&air!=='climb', walkS=noeulWalkSp(), runNow=moving&&sp>walkS*1.3;
  if (knight){ const own=knight.runRef&&knight.own, jog=own&&!runNow&&knight.walkRef&&knight.anim.actions.walk;
    const slowRun=own&&!jog&&!runNow&&knight.walkH;
    const ts=own?Math.min(knight.runMax||2,Math.max(slowRun||(jog&&knight.walkH)?.3:.8,sp/((jog?knight.walkRef:knight.runRef)*(VL.ks||1)))):(runNow?1.25:.9);
    noeulPoseOff(knight); noeulAct(moving||!!air,W.paused?0:dt); setBaseSynced(knight.anim,!moving&&NL.arrive>0?'idle':noeulClip(knight,moving?(jog?'walk':'run'):'idle'),moving?(up?ts*.35:ts):1); knight.mixer.update(W.paused||tgStill()?0:dt); charBob(knight,W.paused?0:dt,moving&&!up);
    if (air&&knight.root.visible){ NL.climbT=(NL.climbT||0)+(air==='climb'?Math.min(3.4,sp)*dt*2.6:0); noeulPose(knight,air,NL.climbT,pg.rotation.y); } }
  NL.anim=air?NL_AIR[air]:NL.wave>0?3:moving?(runNow?2:1):0;
  // 장소 발판
  const pulse=1+.06*Math.sin(real*3.2);
  NL.doors.forEach(d=>{ d.ring.scale.setScalar(pulse); d.label.visible=Math.hypot(P.x-d.x,P.z-d.z)>4.5; });
  const play=tgLock()||SPEC.on; let near=null; if (!play) for (const d of NL.doors) if (Math.hypot(P.x-d.x,P.z-d.z)<1.9) near=d;
  // 아래쪽 안내: 발판 앞이면 들어가기, 주민 앞이면 이야기하기
  VL.door=near; const npc=near||play||A.modalOpen()?null:A.near(); NL.npc=npc; const key=near?'d'+near.id+vlGameOpen():npc?'n'+npc.label:'';
  if (key!==NL.npcKey){ NL.npcKey=key; const pe=$('#vlPrompt'); pe.hidden=!key; document.body.classList.toggle('nl-near',!!key);
    if (near){ const [a,b]=vlDoorText(near); pe.innerHTML=`<button class="nm-enter" id="vlGo"><kbd>E</kbd><b>${a}</b><span>${esc(b)}</span></button>`; $('#vlGo').onclick=vlEnterDoor; }
    else if (npc){ pe.innerHTML=`<button class="nm-enter" id="vlGo"><kbd>E</kbd><b>💬 ${esc(npc.label)}</b></button>`; $('#vlGo').onclick=()=>{ if (NL.npc) NL.npc.doIt(); }; } }
  noeulHud();
  vlCallTick(dt);
  noeulRemoteTick(dt); noeulSend(dt);
  fx.update(dt); updateDreamy(real); qualityTick(now);
  renderFrame(); vlMini(real);
}
/* ---------- 점프 · 벽 타기 모습 ----------
   캐릭터마다 뼈대가 달라서, 서 있는 동작 위에 팔 · 다리만 정한 각도로 돌려요 (다음 프레임에 원래대로 돌려놓고 다시 정해요) */
const NL_AIR={jump:4,climb:5,fall:6}, NL_AIRN={4:'jump',5:'climb',6:'fall'};
function noeulAir(A){ const a=A.air(); return a.pull||a.climb?'climb':a.on&&!a.g?(a.k==='fall'?'fall':'jump'):''; }
function noeulLimbs(c){ if (c.limbs) return c.limbs; const L={}, key={leftarm:'La',upperarml:'La',rightarm:'Ra',upperarmr:'Ra',leftforearm:'Lb',lowerarml:'Lb',rightforearm:'Rb',lowerarmr:'Rb',leftupleg:'Lc',upperlegl:'Lc',rightupleg:'Rc',upperlegr:'Rc',leftleg:'Ld',lowerlegl:'Ld',rightleg:'Rd',lowerlegr:'Rd'};
  c.root.traverse(o=>{ if (!o.isBone) return; const k=key[o.name.replace(/^(mixamorig|Knight_)/,'').replace(/[.:_]/g,'').toLowerCase()]; if (k&&!L[k]) L[k]=o; }); return c.limbs=L; }
const _nlQ=new THREE.Quaternion(), _nlW=new THREE.Quaternion(), _nlY=new THREE.Quaternion(), _nlV=new THREE.Vector3();
function noeulPoseOff(c){ if (c.poseQ){ for (const [b,q] of c.poseQ) b.quaternion.copy(q); c.poseQ=null; } }
function noeulPose(c,kind,t,yaw){
  const L=noeulLimbs(c), out=c.poseQ=[]; _nlY.setFromAxisAngle(_nlV.set(0,1,0),yaw);
  const turn=(k,x,z)=>{ const b=L[k]; if (!b) return; out.push([b,b.quaternion.clone()]); b.parent.getWorldQuaternion(_nlW); const iw=_nlW.clone().invert();
    b.quaternion.premultiply(_nlW); if (z) b.quaternion.premultiply(_nlQ.setFromAxisAngle(_nlV.set(0,0,1).applyQuaternion(_nlY),z*Math.PI/180)); b.quaternion.premultiply(_nlQ.setFromAxisAngle(_nlV.set(1,0,0).applyQuaternion(_nlY),x*Math.PI/180)); b.quaternion.premultiply(iw); };
  if (kind==='climb'){ const s=Math.sin(t); turn('La',-128+30*s,10); turn('Ra',-128-30*s,-10); turn('Lb',-18-14*s); turn('Rb',-18+14*s); turn('Lc',-46-26*s); turn('Rc',-46+26*s); turn('Ld',62+16*s); turn('Rd',62-16*s); }
  else { const f=kind==='fall'; turn('La',f?-62:-34,f?34:24); turn('Ra',f?-62:-34,f?-34:-24); turn('Lc',f?-16:-42); turn('Rc',f?6:-10); turn('Ld',f?20:58); turn('Rd',f?22:34); }
}
function noeulBlob(b,air,p){ if (!b) return; if (b._y==null) b._y=b.position.y; b.position.y=air==='climb'?-60:b._y+(air?NL.api.floorAt(p.x,p.z,p.y)-p.y:0); }   // 발밑 그림자: 뛰는 동안에는 바닥에 그대로, 벽에 붙어 있을 때는 없어요
/* 왼쪽 위 이름표: 지금 있는 곳 · 같이 있는 우리 반 친구 수 */
function noeulHud(){
  const n=Object.keys(NL.rp).length, k=NL.zone+'|'+n+'|'+NL.cid; if (k===NL.hudKey) return; NL.hudKey=k;
  const z=$('#nmZone'), c=$('#nmCount'); if (z) z.textContent=NL.zone||'마을 산책길'; if (c){ c.hidden=!NL.cid; c.lastElementChild.textContent=n?`우리 반 ${n+1}명이 함께 있어요`:'지금은 나 혼자예요'; }
}
/* ---------- 마을에서 쉬는 동작 ----------
   칼은 등에 메고, 가만히 있으면 기지개 · 멀리 보기 · 칼끈 고쳐 메기를 가끔 해요. 움직이기 시작하면 바로 그만둬요
   마을용 동작이 없는 캐릭터는 원래 동작 그대로예요 (인사는 만세로) */
const NL_FID=['vlook','vstretch','vstrap'];
function noeulClip(c,k){ const v='v'+k; return c.anim.actions[v]?v:k; }
function noeulStop(c){ const A=c.anim; if (A.lock&&!A.dead){ A.lock=false; A.baseKey=null; } }
function noeulPutDown(c){ if (!c) return; noeulStop(c); if (!c.anim.dead) c.anim.setBase('idle',1); swordStow(c,0); }   // 마을을 나가면 칼은 다시 손에
function noeulOnce(c,k,f){ const A=c.anim, p=A.cur; if (!A.once(k,1,true)) return false; if (p&&p!==A.cur) p.fadeOut(f); A.cur.fadeIn(f); return true; }   // 부드럽게 넘어가는 한 번짜리 동작
function noeulFidget(c,last){ const L=NL_FID.filter(k=>c.anim.actions[k]&&k!==last); if (!L.length) return ''; const k=L[Math.random()*L.length|0]; return noeulOnce(c,k,.35)?k:''; }
function noeulAct(moving,dt){
  const k=knight, A=k.anim;
  if (NL.me!==k){ NL.me=k; NL.act=''; if (NL.arrive>0) swordStow(k,2,0); else swordStow(k,1); }   // 마을에 있는 동안 캐릭터가 바뀌어도
  if (NL.act&&!A.lock) NL.act='';
  if (NL.wave>0){ NL.wave-=dt; if (moving||NL.wave<=0) NL.wave=0; }
  if (moving){ if (A.lock) noeulStop(k); if (NL.act==='vsheathe'||NL.arrive>0) swordStow(k,1); NL.act=''; NL.arrive=0; NL.actT=7+Math.random()*6; return; }
  if (NL.arrive>0){ NL.arrive-=dt; if (NL.arrive<=0){ if (k.stow&&noeulOnce(k,'vsheathe',.15)) NL.act='vsheathe'; else swordStow(k,1); } return; }   // 도착: 칼을 등에 넣어요
  if (NL.act==='vsheathe'){ const a=A.actions.vsheathe; swordStow(k,2,a.time); return; }
  if (k.stow&&k.stow.gear.length&&k.stow.hand.visible) swordStow(k,1);
  if (A.lock||NL.api.modalOpen()) return;
  if ((NL.actT-=dt)<=0){ NL.actT=9+Math.random()*8; NL.fid=NL.act=noeulFidget(k,NL.fid); }
}
/* 인사: 손을 흔들고 머리 위에 👋 (같은 반 친구 화면에도 보여요) */
let NL_HI=null;
function noeulHi(par,y){ if (!NL_HI){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.font='96px "Segoe UI Emoji","Noto Color Emoji","Apple Color Emoji",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('👋',64,70); NL_HI=new THREE.CanvasTexture(c); NL_HI.encoding=THREE.sRGBEncoding; }
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:NL_HI,transparent:true,depthWrite:false,fog:false,toneMapped:false})); s.position.y=y/par.scale.y; s.scale.setScalar(.46/par.scale.x); s.renderOrder=9; par.add(s); setTimeout(()=>{ if (s.parent) s.parent.remove(s); s.material.dispose(); },1900); }
function noeulWave(){
  if (!knight||NL.wave>0||W.paused||NL.api.modalOpen()||SPEC.on||tgLock()&&(TG.ex||TG.st==='ice')) return; const A=knight.anim;
  if (NL.anim===1||NL.anim===2){ if (NL.api.routeOn()) NL.api.stop(); else return; }   // 자동 이동 중이면 멈춰서 인사해요
  noeulStop(knight); swordStow(knight,1); NL.arrive=0; NL.act=A.actions.vwave?'vwave':'cheer'; if (!noeulOnce(knight,NL.act,.2)) NL.act=''; NL.wave=2.1; NL.actT=8; noeulHi(pg,2.45);
}
function noeulWalkSp(){ const r=VL.run; VL.run=false; VL.slow=1; const s=vlMoveSp(); VL.run=r; return s; }
function noeulMiniDraw(cv){
  const g=cv.getContext('2d'), S=160, R=80;
  g.clearRect(0,0,S,S); g.save(); g.beginPath(); g.arc(R,R,R-6,0,7); g.clip(); g.fillStyle='#29443a'; g.fillRect(0,0,S,S);
  NL.api.mini(g,S,64);
  const toM=(x,z)=>[R+(x-P.x)/64*S,R+(z-P.z)/64*S];
  NL.doors.forEach(d=>{ const [x,y]=toM(d.x,d.z); g.font='15px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(d.sign.split(' ')[0],x,y); });
  for (const u in NL.rp){ const F=NL.rp[u]; if (!F||!F.st) continue; const col=tgDot(u); if (!col) continue; const [x,y]=toM(F.x,F.z); g.fillStyle=col; g.strokeStyle='#14532d'; g.lineWidth=1.5; g.beginPath(); g.arc(x,y,3.6,0,7); g.fill(); g.stroke(); }
  g.restore();
  g.lineWidth=5; g.strokeStyle='#162e37'; g.beginPath(); g.arc(R,R,R-4,0,7); g.stroke(); g.lineWidth=2; g.strokeStyle='#f7d08a'; g.beginPath(); g.arc(R,R,R-1.2,0,7); g.stroke();
  g.save(); g.translate(R,R); g.rotate(Math.atan2(P.fx,P.fz)*-1+Math.PI); g.fillStyle='#ff4d6d'; g.strokeStyle='#fff'; g.lineWidth=2; g.beginPath(); g.moveTo(0,-9); g.lineTo(6.5,7); g.lineTo(0,3.5); g.lineTo(-6.5,7); g.closePath(); g.fill(); g.stroke(); g.restore();
}

/* ---------- 같은 반 친구들 (village/$반) ----------
   pi: 이름 · 직업 · 캐릭터 · 옷 (들어올 때 한 번) · pl: "시각,x,z,방향,동작" (꼭 필요할 때만 · noeulSend)
   z/$구역: pl과 같은 글을 24m 네모 구역별로. 친구들이 흩어져 있으면 자세한 위치는 여기로 보내고 pl에는 4초에 한 번만 보내요.
   받는 쪽은 pl 전부 + 내 둘레 구역만 들어서, 마을 반대편 친구의 자세한 위치까지 받느라 쓰던 데이터를 아껴요 */
const NL_CELL=24, NL_NEAR=32, NL_FAR=42, NL_SLOW=4, NL_LAX=.012;   // 구역 크기 · 이 안의 구역은 듣기 시작 · 이보다 멀면 그만 듣기 (m) · 먼 친구에게 보내는 간격 (초) · 떨어진 만큼 봐주는 정도
function noeulCellGap(c,x,z){ const [i,j]=c.split('_').map(n=>(+n-8)*NL_CELL); return Math.hypot(Math.max(i-x,0,x-i-NL_CELL),Math.max(j-z,0,z-j-NL_CELL)); }   // 그 구역까지의 거리 (안에 있으면 0)
function noeulCell(x,z){ const f=v=>Math.max(0,Math.min(15,Math.floor(v/NL_CELL)+8)); return f(x)+'_'+f(z); }
/* 내 둘레 구역 듣기 (0.5초마다 살펴봐요). 친구는 pl로만 생기고 사라지고, 여기서는 위치만 고쳐요 */
function noeulCells(now){
  if (!NL.cid||!fbDb||now<(NL.cellT||0)) return; NL.cellT=now+500; const L=NL.cells, c=NL.cid, me=myUid();
  for (const k in L) if (noeulCellGap(k,P.x,P.z)>NL_FAR){ L[k](); delete L[k]; }
  for (let dx=-2;dx<=2;dx++) for (let dz=-2;dz<=2;dz++){ const k=noeulCell(P.x+dx*NL_CELL,P.z+dz*NL_CELL); if (L[k]||noeulCellGap(k,P.x,P.z)>NL_NEAR) continue;
    const r=fbDb.ref(`village/${c}/z/${k}`), cb=s=>{ if (s.key!==me&&NL.rp[s.key]) noeulRemoteNet(s.key,s.val()); }; r.on('child_added',cb,()=>{}); r.on('child_changed',cb,()=>{}); L[k]=()=>{ try{ r.off('child_added',cb); r.off('child_changed',cb); }catch(e){} }; }
}
function noeulZone(k){   // 내 자세한 위치를 둘 구역 바꾸기 (k가 없으면 거두기)
  if (NL.zc===k) return; const p=c=>fbDb.ref(`village/${NL.cid}/z/${c}/${myUid()}`);
  try{ if (NL.zc){ const r=p(NL.zc); r.onDisconnect().cancel().catch(()=>{}); r.remove().catch(()=>{}); } NL.zc=k; if (k) p(k).onDisconnect().remove().catch(()=>{}); }catch(e){ NL.zc=k; }
}
function noeulCid(){ return typeof stgCidNow==='function'?stgCidNow():''; }
function noeulPi(){ const k=knight&&knight.pkey||JOB; return {n:myName().slice(0,12),job:JOB,pk:String(k||JOB).slice(0,12),look:equippedLook(JOB)||{},...(isAdmin&&!STUDENT?{tc:1}:{})}; }
function noeulNetOn(){
  noeulNetOff(); const c=noeulCid(), me=myUid(); if (!fbDb||!c||!me) return;
  NL.cid=c; NL.lastSent=''; NL.sent=null; NL.sendT=0; NL.piWait={}; NL.cells={}; NL.cellT=0; NL.zc=''; NL.spread=false; NL.plAt=-1e9; NL.plBody='';
  const L=(path,ev,cb)=>{ const r=fbDb.ref(path); r.on(ev,cb,()=>{}); NL.refs.push([r,ev,cb]); };
  const pi=noeulPi(); NL.lastPi=JSON.stringify(pi);
  fbDb.ref(`village/${c}/pi/${me}`).set(pi).catch(()=>{});
  const onPi=s=>{ if (s.key===me) return; const prev=NL.pi[s.key]; NL.pi[s.key]=s.val()||{};
    const w=NL.piWait[s.key]; if (w){ delete NL.piWait[s.key]; noeulRemoteNet(s.key,w); }
    else if (prev&&NL.rp[s.key]&&JSON.stringify(prev)!==JSON.stringify(NL.pi[s.key])){ const st=NL.rp[s.key].raw; noeulRemoveOne(s.key); if (st) noeulRemoteNet(s.key,st); } };   // 옷 · 캐릭터를 바꾸면 다시 만들어요
  L(`village/${c}/pi`,'child_added',onPi); L(`village/${c}/pi`,'child_changed',onPi);
  const onP=s=>{ if (s.key===me) return; noeulRemoteNet(s.key,s.val()); };
  L(`village/${c}/pl`,'child_added',onP); L(`village/${c}/pl`,'child_changed',onP); L(`village/${c}/pl`,'child_removed',s=>noeulRemoveOne(s.key));
  const cr=fbDb.ref('.info/connected'), ccb=s=>{ if (s.val()===true&&NL.on&&NL.cid===c){ try{ fbDb.ref(`village/${c}/pl/${me}`).onDisconnect().remove(); fbDb.ref(`village/${c}/pi/${me}`).onDisconnect().remove(); fbDb.ref(`village/${c}/pi/${me}`).set(noeulPi()).catch(()=>{}); }catch(e){} NL.lastSent=''; NL.sent=null; NL.zc=''; NL.plAt=-1e9; NL.plBody=''; } };
  cr.on('value',ccb,()=>{}); NL.connRef=[cr,ccb,c,me];
}
function noeulNetOff(){
  NL.refs.forEach(([r,ev,cb])=>{ try{ r.off(ev,cb); }catch(e){} }); NL.refs=[]; NL.piWait={};
  for (const k in NL.cells||{}) NL.cells[k](); NL.cells={}; if (NL.cid&&NL.zc&&fbDb) noeulZone('');
  if (NL.connRef){ const [cr,ccb,c,me]=NL.connRef; cr.off('value',ccb); NL.connRef=null;
    try{ ['pl','pi'].forEach(k=>{ const r=fbDb.ref(`village/${c}/${k}/${me}`); r.onDisconnect().cancel(); r.remove().catch(()=>{}); }); }catch(e){} }
  for (const u in NL.rp) noeulRemoveOne(u); NL.rp={}; NL.pi={}; NL.cid='';
}
/* 위치 보내기: 0.15초마다 살펴보되, 꼭 필요할 때만 보내요 (데이터 아끼기)
   - 똑바로 가는 동안은 친구 화면이 스스로 이어서 그려요(noeulGuess) → 어긋나기 시작할 때만, 늦어도 0.6초에 한 번
   - 가까이(30m)에 친구가 없으면 0.6초에 한 번 · 마을에 나 혼자면 2초에 한 번 · 가만히 있으면 30초에 한 번 */
const NL_GUESS=.75;   // 새 소식이 없어도 이만큼(초)은 가던 대로 이어 그려요
function noeulGuess(s,v,age,o){ const k=Math.max(0,Math.min(NL_GUESS,age)); o.x=s.x+v.vx*k; o.z=s.z+v.vz*k; o.y=s.y==null?null:s.y+(v.vy||0)*k; return o; }
function noeulVel(a,b,o){   // 받은 두 소식 a → b 로 빠르기 짐작하기 (받는 쪽과 보내는 쪽이 같은 셈을 써요)
  let dts=a?(b.t-a.t)/100:9; if (dts<0) dts+=600; o.vy=b.an===5&&a&&a.an===5&&a.y!=null&&b.y!=null&&dts>.03&&dts<1.5?Math.max(-4,Math.min(4,(b.y-a.y)/dts)):0; if (b.an===0||b.an===3||!(dts>.03&&dts<1.5)){ o.vx=o.vz=0; return o; }
  o.vx=(b.x-a.x)/dts; o.vz=(b.z-a.z)/dts; const sp=Math.hypot(o.vx,o.vz); if (sp>12){ o.vx*=12/sp; o.vz*=12/sp; } return o; }
const _nlG={x:0,z:0};
function noeulSend(dt){
  if (!NL.cid||!fbDb) return; NL.sendT-=dt; if (NL.sendT>0) return; NL.sendT=.15;
  const now=performance.now(), f=Math.round(Math.atan2(P.fx,P.fz)*100), an=NL.anim|0, hi=noeulHigh(an), body=[Math.round(P.x*10),Math.round(P.z*10),f,an].join(',')+(hi==null?'':','+Math.round(hi*10)), S=NL.sent, age=(now-NL.lastAt)/1000, t=Math.round(now/10)%60000;
  let d=1e9, n=0, away=0; for (const u in NL.rp){ const R=NL.rp[u]; if (!R||!R.st) continue; n++; const g=Math.hypot(R.st.x-P.x,R.st.z-P.z); d=Math.min(d,g); if (g>58) away++; }
  // 흩어져 있을 때만 구역으로 나눠 보내요 (모여 있으면 나눌수록 두 번 받게 되니 pl로만)
  NL.spread=NL.zOk!==false&&n>=3&&away/n>(NL.spread?.22:.34);
  const pl=()=>{ NL.plAt=now; NL.plBody=body; fbDb.ref(`village/${NL.cid}/pl/${myUid()}`).set(t+','+body).catch(()=>{}); };
  if (NL.spread&&body!==NL.plBody){ const g=(now-NL.plAt)/1000; if (g>=NL_SLOW-.02||g>1&&an===0) pl(); }   // 먼 친구들에게: 4초에 한 번, 멈췄으면 조금 일찍
  if (NL.lastSent&&S){
    if (body===NL.lastSent&&age<30) return;
    if (an===S.an&&(hi==null)===(S.y==null)){
      const slow=!n?2:d>30?.6:0; if (age<slow-.02) return;
      let df=(f-Math.round(S.f*100))/100; df=Math.abs(Math.atan2(Math.sin(df),Math.cos(df))); const g=noeulGuess(S,S,age,_nlG), far=Math.max(0,Math.min(28,d-6));   // 가장 가까운 친구가 멀수록 조금 덜 까다롭게 (6m 안에서는 16cm · 9도까지만 봐줘요)
      if (age<.58&&df<.16+far*NL_LAX&&Math.hypot(g.x-P.x,g.z-P.z)<.16+far*NL_LAX&&(hi==null||Math.abs(g.y-hi)<.22+far*NL_LAX)) return;   // 친구 화면에서도 거의 같은 자리예요
    }
  }
  const still=body===NL.lastSent, b=noeulDec(t+','+body); noeulVel(S,b,b); NL.sent=b;
  NL.lastSent=body; NL.lastAt=now;
  if (!NL.spread||still){ if (!NL.spread) noeulZone(''); if (NL.plAt!==now) pl(); }
  else {
    if (!NL.zc||noeulCellGap(NL.zc,P.x,P.z)>3) noeulZone(noeulCell(P.x,P.z));   // 경계에서 왔다 갔다 하지 않게 3m 여유
    fbDb.ref(`village/${NL.cid}/z/${NL.zc}/${myUid()}`).set(t+','+body).catch(()=>{ if (NL.zOk!==false){ NL.zOk=false; NL.zc=''; NL.lastSent=''; NL.sent=null; } });   // 새 규칙이 아직 게시되지 않았으면 예전처럼 pl로만 보내요
  }
  const pi=noeulPi(), ps=JSON.stringify(pi); if (ps!==NL.lastPi){ NL.lastPi=ps; fbDb.ref(`village/${NL.cid}/pi/${myUid()}`).set(pi).catch(()=>{}); }   // 캐릭터 · 옷을 바꿨어요
}
function noeulDec(v){ const a=String(v).split(','); return {t:+a[0],x:+a[1]/10,z:+a[2]/10,f:+a[3]/100,an:+a[4]|0,y:a[5]==null||a[5]===''?null:+a[5]/10}; }
/* 높이는 땅보다 높이 있을 때만 보내요. 뛰거나 떨어지는 동안은 뛰기 시작한 높이만 보내고, 포물선은 친구 화면이 스스로 그려요 */
function noeulHigh(an){ const A=NL.api, a=A.air(), y=A.pos().y; return an===4||an===6?a.y0:a.on&&y>A.groundY(P.x,P.z)+.12?y:null; }
function noeulRemoteNet(u,v){
  if (v==null||!NL.on||!NL.api) return; const st=noeulDec(v); if (!isFinite(st.x)||!isFinite(st.z)) return; let R=NL.rp[u];
  if (!R){ const info=NL.pi[u]; if (!info){ NL.piWait[u]=v; return; }   // 이름표가 아직 안 왔어요: 오면 만들어요
    R=noeulMakeRemote(u,info,st); if (!R) return; NL.rp[u]=R; }
  const now=performance.now(), gap=R.netAt?(now-R.netAt)/1000:0;
  if (R.st&&gap<1.5){ const k=(st.t-R.st.t+60000)%60000; if (!k||k>30000) return; }   // 같은 소식이 pl과 구역에서 두 번 왔거나, 더 옛날 소식이에요
  noeulVel(R.st,st,R);
  // 멀리 있는 친구는 4초에 한 번만 소식이 와요 → 그동안 멈춰 있다 튀지 않게, 다음 소식이 올 때까지 천천히 걸어가게 그려요
  const far=Math.hypot(st.x-R.x,st.z-R.z); R.gl=gap>1.2&&far>1.2&&far<30?{x:R.x,z:R.z,at:now,T:st.an===0?Math.min(1.5,far/5):Math.min(NL_SLOW+.2,gap),f:Math.atan2(st.x-R.x,st.z-R.z)}:null;
  if ((st.an===4||st.an===6)&&!(R.st&&R.st.an===st.an&&R.st.y===st.y)) R.airAt=now;
  R.st=st; R.raw=v; R.netAt=now;
}
function noeulRemoteMove(R,dt,now){   // 이번 프레임의 친구 자리 · 방향 (돌려주는 값: 빠르기)
  const s=R.st, ox=R.x, oz=R.z; let f=s.f;
  if (R.gl){ const g=R.gl, k=Math.min(1,(now-g.at)/1000/g.T); R.x=g.x+(s.x-g.x)*k; R.z=g.z+(s.z-g.z)*k; if (k<1) f=g.f; else R.gl=null; }
  else { const T=noeulGuess(s,R,R.netAt?(now-R.netAt)/1000:0,_nlG), dx=T.x-R.x, dz=T.z-R.z, d=Math.hypot(dx,dz), k=d>20?1:Math.min(1,dt*12,d>0?22*dt/d:1); R.x+=dx*k; R.z+=dz*k; }   // 순간이동은 바로, 그 밖에는 뛰어서 따라잡는 정도로
  const df=f-R.f; R.f+=Math.atan2(Math.sin(df),Math.cos(df))*Math.min(1,dt*12);
  const A=NL.api, gy=A.groundY(R.x,R.z), y0=R.y==null?gy:R.y;   // 높이
  if ((s.an===4||s.an===6)&&s.y!=null){ const t=(now-(R.airAt||now))/1000; R.y=Math.max(A.floorAt(R.x,R.z,y0),s.y+(s.an===4?7.6*t:0)-11*t*t); }
  else { let y=gy; if (s.y!=null){ y=s.y+(R.vy||0)*Math.min(NL_GUESS,(now-R.netAt)/1000); if (s.an!==5){ const f=A.floorAt(R.x,R.z,s.y+.7); if (Math.abs(f-s.y)<1.4) y=f; } }
    const d=y-y0; R.y=Math.abs(d)>9||s.y==null&&Math.abs(d)<.35?y:y0+d*Math.min(1,dt*13); }
  return Math.hypot(R.x-ox,R.z-oz)/Math.max(dt,1e-3);
}
function noeulMakeRemote(u,info,st){
  const job=JOBS[info.job]?info.job:'knight', look={...DEFAULTS[job],...(info.look||{})}, own=typeof info.pk==='string'&&Object.prototype.hasOwnProperty.call(P2,info.pk)&&P2[info.pk].own&&P2[info.pk].base===job; let pk=own?info.pk:job, ch=null, R=null;
  const g=new THREE.Group(), body=new THREE.Group(), fit=()=>{ const D=P2[pk], h=D.own?(D.vh||D.h):charHeight(ch.root), k=h>.3?1.75/h:1; body.scale.setScalar(k); return k; };
  if (own&&P2[pk].open){ look.skin=pk; const want=pk; if (!GL[P2[pk].lite]) pk=job;   // 학생도 쓰는 캐릭터: 가벼운 모델로 (받는 동안은 기본 모습)
    try{ ch=friendChar(job,look,()=>{ pk=want; swordStow(ch,1); const k=fit(); if (R){ R.pk=pk; R.ks=k; } }); }catch(e){ return null; } }
  else { if (own&&!GL[P2[pk].model]){ try{ if (pk==='lumi') lumiLoad(); else if (pk==='rsk') rskLoad(); }catch(e){} pk=job; NL.reTry=NL.reTry||{}; NL.reTry[u]=performance.now()+2500; }   // 친구 캐릭터 모델을 받는 동안은 기본 모습 → 받으면 바꿔요
    try{ ch=makePlayerChar(pk); }catch(e){ try{ ch=makePlayerChar(job); pk=job; }catch(e2){ return null; } } }
  body.add(ch.root); g.add(body); NL.api.scene.add(g); remoteLite(ch,g);
  dressP2(ch,look).catch(()=>{});   // 따로 만든 캐릭터는 펫만 붙어요
  const ks=fit(); swordStow(ch,1);
  const tag=twTag(info.n||'친구',null); tag.position.y=1.75*1.18+.35; g.add(tag);
  ch.anim.setBase('idle'); g.position.set(st.x,NL.api.groundY(st.x,st.z),st.z);
  return R={u,info,job,pk,ch,g,body,ks,tag,st:null,raw:null,x:st.x,z:st.z,f:st.f,vx:0,vz:0,netAt:0};
}
function noeulRemoveOne(u){ delete NL.piWait[u]; const R=NL.rp[u]; if (R){ if (R.g.parent) R.g.parent.remove(R.g); charDispose(R.ch.root,R.ch.mixer,R.g); } delete NL.rp[u]; }
function noeulRemoteTick(dt){
  const now=performance.now(); noeulCells(now);
  for (const u in NL.rp){ const R=NL.rp[u]; if (!R||!R.st) continue; const s=R.st;
    if (NL.reTry&&NL.reTry[u]&&now>NL.reTry[u]){ const want=NL.pi[u]&&NL.pi[u].pk; if (want&&P2[want]&&GL[P2[want].model]){ delete NL.reTry[u]; const raw=R.raw; noeulRemoveOne(u); noeulRemoteNet(u,raw); continue; } NL.reTry[u]=now+2500; }
    const mv=noeulRemoteMove(R,dt,now);
    R.g.position.set(R.x,R.y,R.z); R.ch.root.rotation.y=R.f; const air=NL_AIRN[s.an]||''; noeulBlob(R.g.userData.blob,air,R.g.position);
    R.g.visible=Math.hypot(R.x-P.x,R.z-P.z)<70; if (TG.on||R.tgK) tgDecor(R);
    if (!R.g.visible) continue;
    if (now>(R.fuT||0)){ R.fuT=now+600+Math.random()*300; noeulFuse(R.ch.root,R.fu||(R.fu={})); }   // 옷을 다 입었는지 · 바뀌었는지 가끔 보고 합쳐요
    const hi=s.an===3; if (hi&&!R.hi&&mv<.6){ noeulOnce(R.ch,R.ch.anim.actions.vwave?'vwave':'cheer',.2); noeulHi(R.g,2.45); } R.hi=hi;
    const an=hi||air==='climb'||(mv<.25&&(s.an===0||air))?0:(air?2:s.an||1), D=P2[R.pk], own=D&&D.own, jog=an===1&&own&&D.walkRef&&R.ch.anim.actions&&R.ch.anim.actions.walk;
    const ref=own?((jog?D.walkRef:D.runRef)*R.ks):0, ts=(own&&ref?Math.min(D.runMax||2,Math.max(.3,Math.max(mv,.5)/ref)):(an===2?1.25:.9))*(air&&an?.35:1);
    if (an||air){ if (R.ch.anim.lock) noeulStop(R.ch); R.fT=5+Math.random()*9; }
    else if (!R.ch.anim.lock&&(R.fT=(R.fT==null?8:R.fT)-dt)<=0){ R.fT=9+Math.random()*10; R.fid=noeulFidget(R.ch,R.fid); }   // 친구도 가만히 있으면 가끔 움직여요
    setBaseSynced(R.ch.anim,noeulClip(R.ch,an?(jog?'walk':'run'):'idle'),an?ts:1);
    if (!R.ice){ noeulPoseOff(R.ch); R.ch.mixer.update(dt); if (air&&R.ch.root.visible){ R.climbT=(R.climbT||0)+(air==='climb'?Math.max(Math.abs(R.vy||0),Math.min(3,mv))*dt*2.6:0); noeulPose(R.ch,air,R.climbT,R.f); } }
  }
}

/* ---------- 화면 단추 · 키 ---------- */
function noeulJump(){ if (!NL.on||!NL.api||W.paused||W.state!=='play'||SPEC.on||tgHold()||NL.api.modalOpen()) return; if (NL.api.jump()){ NL.wave=0; try{ SFX.dodge(); }catch(e){} } }
function noeulKey(e){
  const A=NL.api; if (!A) return false;
  if (A.modalOpen()) return e.code!=='Escape';
  if (tgKey(e)) return true;
  if (e.code==='Space'){ noeulJump(); return true; }
  if (e.code==='KeyM'){ A.openMap(); return true; }
  if (e.code==='KeyV'){ A.toggleView(); return true; }
  if (e.code==='KeyT'){ A.tour(); return true; }
  if (e.code==='KeyR'){ A.home(); vlToast('🕰️ 시계탑 광장으로 왔어요'); return true; }
  if (e.code==='KeyG'){ if (!e.repeat) noeulWave(); return true; }
  if (e.code==='KeyQ'){ A.scenery(); return true; }
  if (e.code==='KeyJ'){ if (A.fest.ready()) A.quest(); else vlToast('축제 주민들이 오고 있어요. 잠시만요'); return true; }
  if (e.code==='Escape'){ if (A.view()) A.toggleView(); A.stop(); return true; }
  return false;
}
(()=>{ const on=(id,fn)=>{ const b=document.getElementById(id); if (b) b.addEventListener('click',e=>{ e.stopPropagation(); if (NL.on&&NL.api) fn(NL.api); }); };
  { const b=document.getElementById('nlJump'); if (b) b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); noeulJump(); }); }
  on('nmMap',A=>A.openMap()); on('nmView',A=>A.toggleView()); on('nmTour',A=>A.tour()); on('nmHome',A=>{ A.home(); vlToast('🕰️ 시계탑 광장으로 왔어요'); }); on('nmHi',()=>noeulWave()); on('nmQ',A=>A.scenery()); on('nmQuest',A=>{ if (A.fest.ready()) A.quest(); else vlToast('축제 주민들이 오고 있어요. 잠시만요'); });
  const mini=document.getElementById('vlMini'); if (mini) mini.addEventListener('click',()=>{ if (NL.on&&NL.api) NL.api.openMap(); });
  // 손가락: 화면을 끌면 둘러보기 · 톡 누르면 그곳까지 걸어가요 · 두 손가락을 벌리거나 오므리면 가까이 · 멀리
  let tp=null, gap=0; const tps=new Map(), cv=renderer.domElement, far2=()=>{ const [a,b]=[...tps.values()]; return Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)); };
  cv.addEventListener('pointerdown',e=>{ if (e.pointerType==='mouse'||!NL.on||W.state!=='play') return; tps.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if (tps.size===2){ tp=null; gap=far2(); } else if (tps.size===1) tp={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}; },true);
  cv.addEventListener('pointermove',e=>{ const q=tps.get(e.pointerId); if (!q||!NL.on) return; q.x=e.clientX; q.y=e.clientY;
    if (tps.size===2&&gap){ const g=far2(); if (!W.paused&&Math.abs(g-gap)>1){ NL.api.zoom(gap/g); gap=g; } return; }
    if (!tp||e.pointerId!==tp.id) return; const dx=e.clientX-tp.x, dy=e.clientY-tp.y; tp.d+=Math.abs(dx)+Math.abs(dy); tp.x=e.clientX; tp.y=e.clientY; if (tp.d>8) NL.api.drag(dx,dy); },true);
  const lift=e=>{ tps.delete(e.pointerId); if (tps.size<2) gap=0; };
  cv.addEventListener('pointerup',e=>{ lift(e); if (!tp||e.pointerId!==tp.id) return; const t=tp; tp=null; if (NL.on&&t.d<9&&!W.paused) NL.api.click(e); },true);
  cv.addEventListener('pointercancel',e=>{ lift(e); if (tp&&tp.id===e.pointerId) tp=null; },true);
})();
/* ---------- 내 캐릭터의 진짜 그림자 (노을 마을) ----------
   해가 있는 쪽에서 내 캐릭터만 작은 그림(512)에 그려 두고, 그 그림으로 ① 바닥에 몸 모양 그림자 ② 몸에 지는 그늘(턱 밑 · 팔 안쪽)을 만들어요
   지도의 큰 그림자는 가끔만 다시 그려서, 움직이는 캐릭터는 이렇게 따로 그려요 */
const NS={rt:null}, NS_N=512, NS_R=1.27, NS_GX=9, NS_GY=15;
function noeulShadeMake(){
  const pack=sk=>{ const m=new THREE.MeshDepthMaterial({skinning:sk,side:THREE.DoubleSide,blending:THREE.NoBlending}); m.onBeforeCompile=s=>{ s.fragmentShader=s.fragmentShader.replace('#include <logdepthbuf_fragment>','#include <logdepthbuf_fragment>\nfloat chZ=gl_FragCoord.z*255.; gl_FragColor=vec4(floor(chZ)/255.,fract(chZ),0.,1.); return;'); }; m.customProgramCacheKey=()=>'nsdepth'; return m; };
  NS.rt=new THREE.WebGLRenderTarget(NS_N,NS_N,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,generateMipmaps:false});
  NS.cam=new THREE.OrthographicCamera(-NS_R,NS_R,NS_R,-NS_R,.1,3.9); NS.sk=pack(true); NS.rg=pack(false); NS.dir=new THREE.Vector3(); NS.list=[]; NS.col=new THREE.Color(); CH_U.uCST.value=NS.rt.texture;
  const g=new THREE.BufferGeometry(), n=NS_GX*NS_GY, ix=[]; g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===1?1:0),3)); g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
  for (let j=0;j<NS_GY-1;j++) for (let i=0;i<NS_GX-1;i++){ const a=j*NS_GX+i; ix.push(a,a+NS_GX,a+1,a+1,a+NS_GX,a+NS_GX+1); } g.setIndex(ix);
  const m=new THREE.ShadowMaterial({color:0x1a1b3a,opacity:.6,transparent:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,toneMapped:false,fog:false});
  m.onBeforeCompile=s=>{ s.uniforms.uCST=CH_U.uCST; s.uniforms.uCSM=CH_U.uCSM;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uCSM; varying vec2 vQ; varying vec2 vT;').replace('#include <fog_vertex>','#include <fog_vertex>\nvQ=(uCSM*vec4(position,1.)).xy; vT=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uCST; varying vec2 vQ; varying vec2 vT;')
      .replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',`float r=mix(.0022,.016,vT.y), a=0.;   // 발에서 멀어질수록 가장자리가 부드러워져요
      for (int i=0;i<12;i++){ float k=sqrt((float(i)+.5)/12.), t=float(i)*2.39996; vec2 q=vQ+vec2(cos(t),sin(t))*k*r; a+=(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)?texture2D(uCST,q).a:0.; }
      gl_FragColor=vec4(color,opacity*smoothstep(.12,.88,a/12.)*(1.-.45*vT.y)*getShadowMask());`); };
  m.customProgramCacheKey=()=>'nsdecal'; NS.m=m; NS.g=g; NS.mesh=new THREE.Mesh(g,m); NS.mesh.frustumCulled=false; NS.mesh.receiveShadow=true; NS.mesh.renderOrder=1;   // 땅 다음, 캐릭터(2)보다 먼저 그려서 신발 밑창에 그림자가 묻지 않게
   NS.mesh.matrixAutoUpdate=false;
}
function noeulShade(sc){
  const on=QCUR!=='low'&&renderer.capabilities.isWebGL2&&knight&&knight.root.parent&&pg.visible&&!noeulAloft(), blob=pg.userData.nlBlob;
  if (!on){ noeulShadeOff(); return; }
  if (!NS.rt) noeulShadeMake(); if (NS.mesh.parent!==sc) sc.add(NS.mesh);
  if (!NS.sun||NS.sc!==sc){ NS.sc=sc; NS.sun=null; sc.traverse(o=>{ if (o.isDirectionalLight&&o.shadow&&o.shadow.camera&&o.shadow.camera.right>20) NS.sun=o; }); if (!NS.sun) return; }
  const S=NS.sun, d=NS.dir.copy(S.position).sub(S.target.position).normalize(), p=pg.position, C=NS.cam; if (d.y<.34){ const h=Math.hypot(d.x,d.z)||1, k=Math.sqrt(1-.34*.34)/h; d.set(d.x*k,.34,d.z*k); }
  C.position.set(p.x+d.x*2,p.y+.92+d.y*2,p.z+d.z*2); C.lookAt(p.x,p.y+.92,p.z); C.updateMatrixWorld(true);
  CH_U.uCSM.value.set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse);
  // 캐릭터만 깊이로 그리기
  pg.updateMatrixWorld(true); const L=NS.list; L.length=0; const see=o=>{ if (!o.visible) return; if (o.isMesh&&!o.userData.noFlash&&!o.material.transparent){ if (!o.renderOrder) o.renderOrder=2; L.push(o,o.material); o.material=o.isSkinnedMesh?NS.sk:NS.rg; } else if (o.isMesh||o.isSprite||o.isPoints){ L.push(o,null); o.visible=false; } o.children.forEach(see); };
  see(knight.root); const rt=renderer.getRenderTarget(), ca=renderer.getClearAlpha(); renderer.getClearColor(NS.col); renderer.setRenderTarget(NS.rt); renderer.setClearColor(0,0); renderer.clear(); renderer.render(knight.root,C); renderer.setRenderTarget(rt); renderer.setClearColor(NS.col,ca);
  for (let i=0;i<L.length;i+=2) if (L[i+1]) L[i].material=L[i+1]; else L[i].visible=true;
  // 바닥 그림자 자리: 발밑에서 해 반대쪽으로, 땅 높이를 따라
  const h=Math.hypot(d.x,d.z)||1e-4, ux=-d.x/h, uz=-d.z/h, len=1.95*h/d.y, P=NS.g.attributes.position, U=NS.g.attributes.uv, key=p.x.toFixed(2)+p.z.toFixed(2)+ux.toFixed(2)+len.toFixed(2);
  if (key!==NS.key){ NS.key=key; const w=.95; for (let j=0,k=0;j<NS_GY;j++){ const t=j/(NS_GY-1), s=-.62+t*(len+1.0); for (let i=0;i<NS_GX;i++,k++){ const e=(i/(NS_GX-1)*2-1)*w, x=p.x+ux*s-uz*e, z=p.z+uz*s+ux*e; P.setXYZ(k,x,NL.api.groundY(x,z)+.022,z); U.setXY(k,i/(NS_GX-1),Math.max(0,Math.min(1,s/Math.max(.4,len)))); } } P.needsUpdate=U.needsUpdate=true; }
  const k=Math.min(1,S.intensity/1.3); NS.m.opacity=.62*k; NS.mesh.visible=k>.05; CH_U.uCSK.value=1; if (blob) blob.scale.setScalar(.36);
}
function noeulAloft(){ const A=NL.api; if (!NL.on||!A) return false; const a=A.air(); return a.on&&(!!a.climb||!!a.pull||A.pos().y>A.groundY(P.x,P.z)+1.5||a.g&&A.pos().y>A.groundY(P.x,P.z)+.15); }
function noeulShadeOff(){ CH_U.uCSK.value=0; if (NS.mesh&&NS.mesh.parent) NS.mesh.parent.remove(NS.mesh); NS.key=''; NS.sun=null; if (pg.userData.nlBlob) pg.userData.nlBlob.scale.setScalar(.55); }
