/* 사회 게임 RPG · 주인공 캐릭터 (KayKit 2.0: 기사 · 레인저 궁수 · 마법사)
   파일은 01 → 13 순서로 불러와요. 모든 파일이 같은 전역 공간을 함께 써요. */
/* ---------- 직업마다 다른 모델 · 무기 · 동작 ---------- */
// 동작은 models/pclips.glb 하나에 모았어요 (예전 기사 동작 + 새 동작 팩의 활 · 마법 · 점프 내려찍기)
const P2={
  knight:{model:'p_knight',tex:'knight',
    map:{idle:'Idle',run:'Running_A',slashH:'1H_Melee_Attack_Slice_Horizontal',slashD:'1H_Melee_Attack_Slice_Diagonal',chop:'1H_Melee_Attack_Chop',
         dodge:'Dodge_Forward',dodgeB:'Dodge_Backward',hit:'Hit_A',death:'Death_A',cheer:'Cheer',block:'Block',blocking:'Blocking',blockAtk:'Block_Attack',
         stab:'Melee_1H_Attack_Jump_Chop',whirl:'2H_Melee_Attack_Spinning'}},
  archer:{model:'p_ranger',tex:'ranger',
    map:{idle:'Ranged_Bow_Idle',run:'Running_HoldingBow',shoot:'Ranged_Bow_Release',ult:'Ranged_Bow_Release_Up',
         dodge:'Dodge_Forward',dodgeB:'Dodge_Backward',hit:'Hit_A',death:'Death_A',cheer:'Cheer'}},
  mage:{model:'p_mage',tex:'mage',
    map:{idle:'Idle',run:'Running_A',cast:'Ranged_Magic_Shoot',castBig:'Ranged_Magic_Raise',ult:'Ranged_Magic_Summon',
         dodge:'Dodge_Forward',dodgeB:'Dodge_Backward',hit:'Hit_A',death:'Death_A',cheer:'Cheer'}},
  // 새 마법사 루미 (시험 · 선생님만): 몸 · 옷 · 머리 · 신발 · 허리띠 부품을 원래 루미 뼈대에 맞춰 붙인 모델 (Lumi9.glb = Lumi7_Walk_Polished: 보폭 넓은 달리기 0.6초 · 마을용 가볍게 뛰기 0.7초 · 다듬은 걷기 1초(노을 마을에서 걸을 때) · 최적화 v4 · 머리 0.786배 · 목 보이게 · 삼각형 약 1만 개 · 눈 깜빡임 · 눕기 때 치마 내림)
  //  own: 꾸미기(옷 갈아입기) 없음 · base: 싸우는 방법은 마법사 · h: 키(머리카락 꼭대기까지) · runRef: 빠르기 1일 때 발이 땅을 미는 빠르기 · walkRef: 걷기 동작의 발 빠르기 · walkH: 노을 마을 걷기 빠르기(1초에 키의 몇 배)
  //  구르기(dodge) · 만세(cheer) 동작은 없어요 → 순간이동은 원래 동작 없이 · 이기면 가만히 서 있어요
  //  spd: 노을 마을에서 움직이는 빠르기 배율 (전투는 직업 빠르기를 따라요) · bob: 달릴 때 몸을 살짝 숙이고 통통 튀게 (새 달리기 동작에 이미 들어 있어서 루미는 꺼 둬요)
  lumi:{model:'p_lumi',own:true,base:'mage',h:2.15,runRef:5.08,walkRef:.88,walkH:.44,runMax:1.6,spd:.75,
    map:{idle:'Staff_Idle',walk:'Staff_Walk',jog:'Staff_Jog',run:'Staff_Run',cast:'Staff_Cast',castBig:'Staff_Cast',ult:'Staff_Cast',hit:'Staff_Hit',death:'Staff_LieDown'}},
  // 새 기사 '빨간 목도리 기사' (시험 · 선생님만, RedScarfKnight5.glb = Red_Scarf_Swordsman_v5 (전체 ×1.10 · 머리 ×0.905) · 키는 바보털을 빼고 두상 꼭대기를 루미와 같게(2.10) 맞춰서 h 2.19 · 텍스처 1024로 줄임 · 베기 때 금빛 칼 궤적)
  //  전력질주(Knight_Sprint 0.48초, 1초에 키의 2.1배)를 평소 달리기로 · 예전 달리기(Knight_Run, 키의 1.1배)는 노을 마을에서 천천히 걸을 때
  //  동작: 서 있기 · 달리기 · 3단 베기 · 막기 · 무릎 꿇기 → 베기 3개는 기사 연속 베기에, 돌진 · 회전 베기 · 반격도 베기 동작으로, 쓰러질 때 무릎 꿇기
  //  구르기 · 맞기 · 만세 동작은 없어요 (원래 동작 없이 넘어가요) · runRef: 달리기 발 빠르기(키 1.046 → 2.15)
  //  walkH: 노을 마을에서 루미처럼 1초에 키의 0.44배로 천천히 (걷기 동작이 없어서 Knight_Run을 천천히 돌려요)
    //  vh: 노을 마을 크기 맞춤용 키 (바보털을 빼면 루미와 같아서 루미의 h 2.15) · spd: 마을에서 루미처럼 0.75배 빠르기
  rsk:{model:'p_rsk',own:true,base:'knight',h:2.19,vh:2.15,spd:.75,fitSkin:true,runRef:4.91,walkRef:2.64,runMax:2.0,walkH:.44,
    map:{idle:'Knight_Idle',run:'Knight_Sprint',walk:'Knight_Run',slashH:'Knight_Attack_1',slashD:'Knight_Attack_2',chop:'Knight_Attack_3',block:'Knight_Block',blocking:'Knight_Block',
         blockAtk:'Knight_Attack_2',stab:'Knight_Attack_3',whirl:'Knight_Attack_1',death:'Knight_Kneel'}}
};
/* 다른 모델의 동작이 원래 마법사 동작보다 길거나 짧으면, 같은 시간에 끝나도록 빠르기를 맞춰요 (너무 빠르거나 느리지 않게 0.35~2.2배) */
function ownSpeeds(D,clips){ const M=P2[D.base||'mage'].map, out={};
  for (const k in D.map){ if (k==='idle'||k==='run'||k==='walk') continue; const a=clips.find(c=>c.name===D.map[k]), b=M[k]&&GL.pclips.animations.find(c=>c.name===M[k]);
    if (a&&b) out[k]=Math.max(.35,Math.min(2.2,a.duration/b.duration)); }
  return out; }
function makePlayerChar(job){
  const D=P2[job], src=GL[D.model]; let root=THREE.SkeletonUtils.clone(src.scene);
  if (D.own){ const bb=src.userData.bb||(src.userData.bb=(()=>{ const b=new THREE.Box3(); src.scene.updateMatrixWorld(true);   // 칼 궤적처럼 보이지 않는 효과 조각은 키 재기에서 빼요
      const skip=o=>/Trail|afterimage/i.test(o.name+' '+(o.material&&o.material.name||''));
      if (D.fitSkin){ const v=new THREE.Vector3();   // fitSkin: 뼈 크기까지 반영한 실제 모습으로 재요 (머리 뼈를 줄인 모델은 상자로 재면 실제보다 크게 나와요)
        src.scene.traverse(o=>{ if (!o.isMesh||skip(o)) return; const n=o.geometry.attributes.position.count;
          for (let i=0;i<n;i+=3){ if (o.isSkinnedMesh) o.boneTransform(i,v); else v.fromBufferAttribute(o.geometry.attributes.position,i); v.applyMatrix4(o.matrixWorld); b.expandByPoint(v); } }); return b; }
      src.scene.traverse(o=>{ if (o.isMesh&&!skip(o)) b.expandByObject(o); }); return b; })()), inner=root;   // 키를 맞추는 크기는 안쪽에 (로비 등에서 root 크기를 바꿔도 그대로)
    inner.scale.setScalar(D.h/Math.max(.01,bb.max.y-bb.min.y)); root=new THREE.Group(); root.add(inner); root.userData.inner=inner; }
  const mats=[], native=[]; let head=null, skel=null;
  root.traverse(o=>{ if (o.isMesh&&/Trail|afterimage/i.test(o.name+' '+(o.material&&o.material.name||''))){   // 칼 궤적(목도리 기사): 툰 재질 대신 빛나는 반투명, 그림자 없음
      o.material=new THREE.MeshBasicMaterial({color:0xffe08a,vertexColors:!!o.geometry.attributes.color,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,skinning:!!o.isSkinnedMesh,morphTargets:!!o.geometry.morphAttributes.position,toneMapped:false});
      o.castShadow=o.receiveShadow=false; o.frustumCulled=false; o.renderOrder=3; o.userData.noFlash=true; return; }
    if (o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false;
    o.material=toToon(o.material,.5,0xfff2dc); mats.push(o.material); native.push(o);
    if (/_Head$/.test(o.name)) head=o; if (!skel && o.isSkinnedMesh) skel=o.skeleton; } });
  skShare(root,skel);   // 조각들이 뼈대 하나를 같이 써요 (04-island.js)
  // 상점 차림(옷 · 모자 · 무기)은 10-shop.js의 dressP2가 입혀요. 원래 몸은 숨기고 머리만 남겨요
  const mixer=new THREE.AnimationMixer(root), clips=D.own?src.animations:GL.pclips.animations;
  return {root,mixer,mats,native,nativeHead:head,skel,host:head?head.parent:root,job:D.base||job,pkey:job,own:!!D.own,clips,wardParts:[],spdK:D.spd||1,bob:!!D.bob,inner:root.userData.inner||null,
    anim:new Anim(mixer,clips,D.map,D.own?ownSpeeds(D,clips):null)};
}
/* 루미 모델은 선생님이 고를 때만 불러와요 (학생들은 내려받지 않아요) */
const LUMI={loading:false,err:false};
function lumiOn(){ return typeof lumiPicked==='function'&&lumiPicked()&&!(typeof SHOP!=='undefined'&&SHOP.open); }   // 상점에서는 꾸미기를 볼 수 있게 원래 마법사로
function lumiLoad(){ if (GL.p_lumi||LUMI.loading||LUMI.err) return; LUMI.loading=true; if (typeof renderJobPick==='function') renderJobPick();
  new THREE.GLTFLoader().load('models/p2/Lumi9.glb?v=20261129',g=>{ GL.p_lumi=g; LUMI.loading=false;
    if (typeof lobbyAddLumi==='function') lobbyAddLumi();
    if (typeof renderJobPick==='function') renderJobPick();
    if (WORLD_READY && W.state!=='play') applyLook(); },
    undefined,()=>{ LUMI.loading=false; LUMI.err=true; if (typeof renderJobPick==='function') renderJobPick(); }); }
/* 루미처럼 bob이 있는 캐릭터: 달리기 동작 박자에 맞춰 몸을 앞으로 살짝 숙이고 한 걸음마다 통통 (팔이 고정된 동작이라 덜 딱딱해 보이게) */
function charBob(c,dt,moving){
  if (!c||!c.bob||!c.inner) return; const a=c.anim.actions.run, on=moving&&a&&a.getEffectiveWeight()>.3;
  c.bobK=(c.bobK||0)+((on?1:0)-(c.bobK||0))*Math.min(1,dt*10);
  const ph=a?a.time/a.getClip().duration*Math.PI*4:0;   // 한 번 돌 때 두 걸음
  c.inner.position.y=Math.abs(Math.sin(ph))*.045*c.bobK; c.inner.rotation.x=.11*c.bobK; c.inner.rotation.z=Math.sin(ph/2)*.035*c.bobK; }
/* 따로 정한 빠르기로 움직이는 모드(레이드 · 점령전 · 발판 · 카페 · 수업)의 달리기 동작 배속:
   기존 캐릭터는 원래대로 1.15, 루미처럼 보폭을 잰 캐릭터는 실제 움직이는 빠르기에 맞춰요 (발이 덜 미끄러지게) */
function modeRunTs(c,sp){ return c&&c.own&&c.runRef?Math.min(c.runMax||2,Math.max(.8,sp/c.runRef)):1.15; }
/* 빨간 목도리 기사도 루미처럼 선생님이 고를 때만 불러와요 */
const RSK={loading:false,err:false};
function rskOn(){ return typeof rskPicked==='function'&&rskPicked()&&!(typeof SHOP!=='undefined'&&SHOP.open); }
function rskLoad(){ if (GL.p_rsk||RSK.loading||RSK.err) return; RSK.loading=true; if (typeof renderJobPick==='function') renderJobPick();
  new THREE.GLTFLoader().load('models/p2/RedScarfKnight5.glb?v=20261203',g=>{ GL.p_rsk=g; RSK.loading=false;
    if (typeof lobbyAddSkin==='function') lobbyAddSkin('rsk');
    if (typeof renderJobPick==='function') renderJobPick();
    if (WORLD_READY && W.state!=='play') applyLook(); },
    undefined,()=>{ RSK.loading=false; RSK.err=true; if (typeof renderJobPick==='function') renderJobPick(); }); }
function pkeyFor(job){ if (job==='mage'&&lumiOn()){ if (GL.p_lumi) return 'lumi'; lumiLoad(); } if (job==='knight'&&rskOn()){ if (GL.p_rsk) return 'rsk'; rskLoad(); } return job; }
/* ---------- 여럿이 하는 판의 친구 캐릭터: 진짜 그림자 대신 발밑 동그란 그림자 ----------
   진짜 그림자는 그림자 지도에 캐릭터를 한 번 더 그려요 (친구 20명이면 조각 150개를 더). 동그란 그림자는 판 하나라 거의 공짜예요. */
const BLOB={geo:null,mat:null};
function blobShadow(r){
  if (!BLOB.geo){ BLOB.geo=new THREE.CircleGeometry(1,28); BLOB.geo.rotateX(-Math.PI/2);
    const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32);
    // 화면은 밝기를 곡선으로 바꿔 보여 줘서(감마) 옅은 검정은 거의 안 보여요 → 진하게 칠하고 끝만 부드럽게
    gr.addColorStop(0,'rgba(0,0,0,.66)'); gr.addColorStop(.5,'rgba(0,0,0,.58)'); gr.addColorStop(.78,'rgba(0,0,0,.3)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64);
    BLOB.mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false}); }
  const m=new THREE.Mesh(BLOB.geo,BLOB.mat); m.scale.setScalar(r||.7); m.position.y=.03; m.renderOrder=1; m.castShadow=false; m.receiveShadow=false; m.userData.noFlash=true; return m;
}
function remoteLite(ch,g){
  ch.noShadow=true; ch.root.traverse(o=>{ if (o.isMesh) o.castShadow=false; });   // 옷을 입힌 뒤(dressP2)에도 그림자 없이 (10-shop.js)
  if (g&&!g.userData.blob){ const b=blobShadow(); g.add(b); g.userData.blob=b; }
}
/* 게임 속 주인공: 직업마다 하나씩 만들어 두고 고른 직업만 무대(pg)에 올려요 */
const PCH={};
function playerFor(job){ const k=pkeyFor(job); if (!PCH[k]){ const c=makePlayerChar(k); setupKnightLayers(c); PCH[k]=c; } return PCH[k]; }
function usePlayer(job){
  if (!WORLD_READY) return null;
  const c=playerFor(job);
  if (knight!==c){ if (knight) pg.remove(knight.root); pg.add(c.root); knight=c; c.anim.revive(); if (c.upper) c.upper.cur=null; }
  return c;
}
