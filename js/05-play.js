/* 사회 게임 RPG · 게임 상태 · 몬스터 · 입력 · 걷기 동작 · 효과음 · 칼 궤적 · 콤보
   파일은 01 → 13 순서로 불러와요. 모든 파일이 같은 전역 공간을 함께 써요. */
/* ---------- 상태 ---------- */
const P={x:0,z:4,hp:100,max:100,fx:0,fz:-1,atkCd:0,swingT:0,combo:0,lastAtk:-9,buffer:false,pendingHit:null,lunge:0,dodgeT:0,dodgeCd:0,ddx:0,ddz:0,spinT:0,spinCd:0,spinHits:[]};
const W={t:0,paused:true,state:'title',wave:-1,nextWaveAt:-1,gate:false,nextQuiz:TIMED_EVERY,timedFlip:0,kills:0,correct:0,asked:0,effects:[],used:new Set(),wrong:[],loc:null};
let mobs=[];

function atkMult(){ return W.effects.filter(e=>e.k==='atk').reduce((a,e)=>a*e.mult,1)*(W.up?W.up.atk:1)*(1+Math.min(5,W.qs||0)*(W.up?W.up.qpow||0:0)); }
const PLAYER_SPD=6;   // 전투 기본 이동 빠르기 (전에는 7) × 직업 빠르기(기사 1 · 궁수 1.1 · 마법사 .75) × 버프
function spdMult(){ return W.effects.filter(e=>e.k==='spd').reduce((a,e)=>a*e.mult,1)*(W.up?W.up.spd:1); }
function critChance(){ return Math.min(.85,CRIT_CHANCE+(W.up?W.up.crit||0:0)); }
function cdMult(){ return (W.up&&W.up.cd)||1; }

function resolve(p,r){
  for (const b of colliders){
    const cx=Math.min(Math.max(p.x,b.x0),b.x1), cz=Math.min(Math.max(p.z,b.z0),b.z1);
    const dx=p.x-cx, dz=p.z-cz, d2=dx*dx+dz*dz;
    if (d2<r*r){
      if (d2>1e-6){ const d=Math.sqrt(d2); p.x=cx+dx/d*r; p.z=cz+dz/d*r; }
      else { const l=p.x-b.x0, rr=b.x1-p.x, t=p.z-b.z0, bt=b.z1-p.z, m=Math.min(l,rr,t,bt);
        if (m===l) p.x=b.x0-r; else if (m===rr) p.x=b.x1+r; else if (m===t) p.z=b.z0-r; else p.z=b.z1+r; }
    }
  }
  p.x=Math.max(-34,Math.min(34,p.x)); p.z=Math.max(-34,Math.min(34,p.z));
  if (MAPK==='island') islClamp(p,1);   // 섬 해안선 안쪽 (자연스러운 모양)
  if (MAPK==='glacier'){ const d=Math.hypot(p.x,p.z); if (d>GL_R){ p.x*=GL_R/d; p.z*=GL_R/d; } }
}

/* ---------- 몬스터 길 찾기 ----------
   몬스터는 원래 플레이어를 향해 곧장 걸어서, 사이에 벽 · 집 · 울타리가 있으면 그 앞에 붙어 못 나왔어요.
   맵을 1m 칸으로 나눠 '목표까지 몇 칸인지'를 미리 세어 두고(목표 칸이 바뀔 때만 다시), 곧장 갈 수 없으면 숫자가 줄어드는 칸으로 돌아가요. */
const NAV={key:'',N:69,O:34,walk:null,fields:new Map(),out:{x:0,z:0}};
const NAV_PAD=.95;
function navWalkAt(x,z){
  if (Math.abs(x)>33.2||Math.abs(z)>33.2) return false;
  if (MAPK==='island' && typeof islIn==='function' && !islIn(x,z,1.1)) return false;
  if (MAPK==='glacier' && typeof GL_R!=='undefined' && Math.hypot(x,z)>GL_R-.4) return false;
  for (const b of colliders){ if (x>b.x0-NAV_PAD&&x<b.x1+NAV_PAD&&z>b.z0-NAV_PAD&&z<b.z1+NAV_PAD) return false; }
  return true;
}
function navGrid(){
  const key=MAPK+'|'+colliders.length+'|'+(colliders[0]?colliders[0].x0+','+colliders[colliders.length-1].z1:'');
  if (NAV.key===key && NAV.walk) return NAV;
  const N=NAV.N, w=new Uint8Array(N*N);
  for (let j=0;j<N;j++) for (let i=0;i<N;i++) w[j*N+i]=navWalkAt(i-NAV.O,j-NAV.O)?1:0;
  NAV.walk=w; NAV.key=key; NAV.fields.clear(); return NAV;
}
const navCell=v=>Math.max(0,Math.min(NAV.N-1,Math.round(v+NAV.O)));
function navField(tx,tz){
  const G=navGrid(), N=G.N, w=G.walk; let ci=navCell(tx), cj=navCell(tz);
  if (!w[cj*N+ci]){ let best=-1, bd=1e9; for (let r=1;r<=4&&best<0;r++) for (let j=cj-r;j<=cj+r;j++) for (let i=ci-r;i<=ci+r;i++){ if (i<0||j<0||i>=N||j>=N||!w[j*N+i]) continue; const d=(i-ci)**2+(j-cj)**2; if (d<bd){ bd=d; best=j*N+i; } } if (best<0) return null; ci=best%N; cj=(best/N)|0; }
  const k=cj*N+ci; let f=G.fields.get(k); if (f){ G.fields.delete(k); G.fields.set(k,f); return f; }
  f=new Int16Array(N*N).fill(-1); const q=new Int32Array(N*N); let h=0, t=0; f[k]=0; q[t++]=k;
  while (h<t){ const c=q[h++], i=c%N, j=(c/N)|0, d=f[c]+1;
    if (i>0&&w[c-1]&&f[c-1]<0){ f[c-1]=d; q[t++]=c-1; } if (i<N-1&&w[c+1]&&f[c+1]<0){ f[c+1]=d; q[t++]=c+1; }
    if (j>0&&w[c-N]&&f[c-N]<0){ f[c-N]=d; q[t++]=c-N; } if (j<N-1&&w[c+N]&&f[c+N]<0){ f[c+N]=d; q[t++]=c+N; } }
  G.fields.set(k,f); if (G.fields.size>10) G.fields.delete(G.fields.keys().next().value); return f;
}
// 두 점 사이에 벽(몬스터 몸 크기만큼 넓힌)이 없나요?
function navClear(x0,z0,x1,z1,r){
  const dx=x1-x0, dz=z1-z0;
  for (const b of colliders){ const ax=b.x0-r, bx=b.x1+r, az=b.z0-r, bz=b.z1+r; let t0=0, t1=1;
    if (Math.abs(dx)<1e-9){ if (x0<=ax||x0>=bx) continue; } else { let u=(ax-x0)/dx, v=(bx-x0)/dx; if (u>v){ const s=u; u=v; v=s; } t0=Math.max(t0,u); t1=Math.min(t1,v); if (t0>=t1) continue; }
    if (Math.abs(dz)<1e-9){ if (z0<=az||z0>=bz) continue; } else { let u=(az-z0)/dz, v=(bz-z0)/dz; if (u>v){ const s=u; u=v; v=s; } t0=Math.max(t0,u); t1=Math.min(t1,v); if (t0>=t1) continue; }
    return false; }
  return true;
}
// 몬스터 m이 (tx,tz)로 갈 때 걸어갈 방향(길이 1). 곧장 갈 수 있으면 곧장, 아니면 칸 숫자를 따라 돌아가요
function navDir(m,tx,tz){
  const o=NAV.out, dx=tx-m.x, dz=tz-m.z, d=Math.hypot(dx,dz)||1;
  o.x=dx/d; o.z=dz/d;
  if (!colliders.length || d<1.5) return o;
  if ((m.navT=(m.navT||0)-1)<=0){ m.navT=6+((Math.random()*4)|0); m.navLos=navClear(m.x,m.z,tx,tz,m.r*.9); }   // 6~9프레임마다 한 번 확인
  if (m.navLos) return o;
  const f=navField(tx,tz); if (!f) return o;
  const N=NAV.N, w=NAV.walk, ci=navCell(m.x), cj=navCell(m.z);
  let best=-1, bv=f[cj*N+ci]>=0?f[cj*N+ci]:32767;
  for (let j=cj-1;j<=cj+1;j++) for (let i=ci-1;i<=ci+1;i++){ if (i<0||j<0||i>=N||j>=N||(i===ci&&j===cj)) continue; const c=j*N+i, v=f[c]; if (v<0) continue;
    if (i!==ci&&j!==cj && !(w[cj*N+i]&&w[j*N+ci])) continue;   // 모서리를 비스듬히 끼어 가지 않게
    if (v<bv){ bv=v; best=c; } }
  if (best<0){ // 벽 쪽으로 밀려 칸 밖에 있으면 2칸 안의 가장 가까운 길로
    for (let j=cj-2;j<=cj+2;j++) for (let i=ci-2;i<=ci+2;i++){ if (i<0||j<0||i>=N||j>=N) continue; const v=f[j*N+i]; if (v>=0&&v<bv){ bv=v; best=j*N+i; } }
    if (best<0) return o; }
  const nx=best%N-NAV.O-m.x, nz=((best/N)|0)-NAV.O-m.z, nd=Math.hypot(nx,nz)||1; o.x=nx/nd; o.z=nz/nd; return o;
}
// 플레이어(목표)까지 걸어서 갈 수 있는 자리인가요? (벽 안쪽 막힌 곳에서 생겨나지 않게)
function navReach(x,z,tx,tz){ if (!colliders.length) return true; const f=navField(tx,tz); if (!f) return true; return f[navCell(z)*NAV.N+navCell(x)]>=0; }

/* ---------- 몬스터 ---------- */
const BAR_BG_MAT=new THREE.MeshBasicMaterial({color:0x18213a,toneMapped:false});
const BAR_FG_MAT=new THREE.MeshBasicMaterial({color:0xe0434a,toneMapped:false});
const BAR_GEO_CACHE={};
function barGeos(w){ const k=String(w); let g=BAR_GEO_CACHE[k]; if (!g){ g={bg:new THREE.PlaneGeometry(w+.1,0.24),fg:new THREE.PlaneGeometry(w,0.14)}; BAR_GEO_CACHE[k]=g; } return g; }
function makeBar(w){
  const g=new THREE.Group(), geo=barGeos(w);
  const bg=new THREE.Mesh(geo.bg, BAR_BG_MAT);
  const fg=new THREE.Mesh(geo.fg, BAR_FG_MAT);
  fg.position.z=.01; g.add(bg,fg); scene.add(g); return {g,fg,w};
}
const MOB_MODEL={0xe0434a:'sk_minion',0x8b5cf6:'sk_rogue'};
/* 셰이더 미리 만들기(qPrewarm)에 넣는 보이지 않는 몹 세트: 판이 시작될 때는 몹이 아직 없어서
   첫 몹 · 첫 보스 · 첫 피해 숫자가 나올 때 셰이더를 만드느라 잠깐 멈칫했어요. 재질은 버리지 않고 둬요(셰이더를 계속 써요) */
function prewarmKit(){
  if (/^(raid|stage|live|teamwar|village|runner|cafe)$/.test(MAPK)) return null;   // 해골 몹이 안 나오는 판
  const k=new THREE.Group(); k.visible=false; k.userData.mix=[];
  const add=(key,sc,map,w)=>{ if (!GL[key]) return; const c=makeChar(key,sc,map);
    if (w==='xbow'){ if (typeof armXbow==='function') armXbow(c); } else if (w) arm(c,w);
    if (typeof glTintMob==='function') glTintMob(c); k.add(c.root); k.userData.mix.push(c.mixer); };
  try{
    add('sk_minion',1,SK_MAP,'blade'); add('sk_rogue',1,SKR_MAP,'xbow'); add('sk_warrior',2.05,BOSS_MAP,'axe');
    const bar=makeBar(1.2); k.add(bar.g);   // 체력 막대 (파편 효과도 같은 셰이더)
    const sh=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({color:0x7fd6ff,emissive:0x2a9fe0,emissiveIntensity:.9,transparent:true,opacity:.28,roughness:.1,metalness:.2,depthWrite:false})); sh.userData.tempGeo=true; k.add(sh);   // 보스 방패
    const cv=document.createElement('canvas'); cv.width=cv.height=4; const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false})); sp.userData.ownTex=true; k.add(sp);   // 피해 숫자
  }catch(e){}
  return k;
}
function prewarmKitDrop(k){ scene.remove(k); k.children.forEach(c=>{ charDispose(c,null,c); if (c.userData&&c.userData.tempGeo&&c.geometry) c.geometry.dispose(); }); k.userData.mix.forEach(m=>{ try{ m.stopAllAction(); m.uncacheRoot(m.getRoot()); }catch(e){} }); }
const SK_MAP={idle:'Idle_Combat',run:'Running_C',attack:'1H_Melee_Attack_Chop',hit:'Hit_A',death:'Death_A',spawn:'Spawn_Ground_Skeletons'};
const BOSS_MAP={idle:'Idle_Combat',run:'Walking_A',slam:'2H_Melee_Attack_Chop',attack:'2H_Melee_Attack_Chop',hit:'Hit_B',death:'Death_A',taunt:'Taunt',summon:'Spellcast_Summon',spawn:'Spawn_Ground_Skeletons'};
function arm(c,key,scale){ const hand=c.root.getObjectByName('handslotr')||c.root.getObjectByName('handslot.r'); if (!hand||!GL[key]) return;
  const w=GL[key].scene.clone(true); w.traverse(o=>{ if (o.isMesh){ o.castShadow=true; o.material=toToon(o.material,.4,0xfff2dc); c.mats.push(o.material); } }); if (scale) w.scale.setScalar(scale); hand.add(w); }
function spawnMob(def,isBoss,at){
  const color=isBoss?def.boss.color:def.color;
  const c=makeChar(isBoss?'sk_warrior':def.ranged?'sk_rogue':(MOB_MODEL[color]||'sk_minion'),isBoss?2.05:1,isBoss?BOSS_MAP:def.ranged?SKR_MAP:SK_MAP);
  if (def.ranged) armXbow(c); else if (!PEACE_RUN) arm(c,isBoss?'axe':'blade');
  if (!isBoss && def.ranged) c.mats.forEach(m=>{ if (m.color) m.color.multiply(new THREE.Color(0xb8f0c0)); });
  if (!isBoss && color===0x8b5cf6 && !def.runner && !def.ranged) c.mats.forEach(m=>{ if (m.color) m.color.multiply(new THREE.Color(0xd9c8ff)); });
  if (!isBoss && def.leaper){ c.mats.forEach(m=>{ if (m.color) m.color.multiply(new THREE.Color(0xffe27a)); }); c.root.scale.setScalar(.92); }
  if (!isBoss && def.runner){ c.mats.forEach(m=>{ if (m.color) m.color.multiply(new THREE.Color(0xffa060)); }); c.root.scale.setScalar(.88); }
  glTintMob(c);
  const g=new THREE.Group(); g.add(c.root);
  let shieldMesh=null, slamMesh=null, eyeLight=null;
  if (isBoss){
    slamMesh=new THREE.Mesh(new THREE.CircleGeometry(def.boss.slamR,48),new THREE.MeshBasicMaterial({color:0xe0434a,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
    slamMesh.rotation.x=-Math.PI/2; slamMesh.position.y=.07; slamMesh.visible=false; scene.add(slamMesh);
    shieldMesh=new THREE.Mesh(new THREE.SphereGeometry(3.1,40,24),new THREE.MeshStandardMaterial({color:0x7fd6ff,emissive:0x2a9fe0,emissiveIntensity:.9,transparent:true,opacity:.28,roughness:.1,metalness:.2,depthWrite:false}));
    shieldMesh.position.y=2.3; g.add(shieldMesh);
    eyeLight=BOSS_EYE;   // 늘 있는 불빛 하나를 빌려 써요 (새로 만들면 불빛 개수가 바뀌어 모든 셰이더를 다시 만들며 멈칫해요)
  }
  let x,z,tries=0;
  if (MAPK==='glacier' && !at){
    do { const a=Math.random()*Math.PI*2, r=rnd(21,25.5); x=Math.cos(a)*r; z=Math.sin(a)*r; tries++; } while ((colliders.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2)||Math.hypot(x-P.x,z-P.z)<9) && tries<40);
  } else if (MAPK==='defense' && !at){
    do { x=rnd(-26,26); z=rnd(21,32); tries++; } while (colliders.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2) && tries<40);
  } else do { const a=Math.random()*Math.PI*2, r=at?3+Math.random()*2:14+Math.random()*16, cx=at?at.x:P.x, cz=at?at.z:P.z; x=cx+Math.cos(a)*r; z=cz+Math.sin(a)*r; tries++; }
  while ((Math.abs(x)>32||Math.abs(z)>32||(MAPK==='island'&&!islIn(x,z,1.5))||colliders.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2)||(tries<45&&!navReach(x,z,P.x,P.z))) && tries<60);   // 플레이어까지 걸어갈 수 없는 막힌 곳에는 안 생겨요
  x=Math.max(-32,Math.min(32,x)); z=Math.max(-32,Math.min(32,z));
  if (MAPK==='island'){ const q={x,z}; islClamp(q,1.5); x=q.x; z=q.z; }
  if (MAPK==='glacier'){ const dd=Math.hypot(x,z); if (dd>GL_R-1){ x*=(GL_R-1)/dd; z*=(GL_R-1)/dd; } }
  g.position.set(x,0,z); g.rotation.y=Math.atan2(P.x-x,P.z-z); scene.add(g);
  fx.burst(x,.4,z,isBoss?0x8a8f99:0xc9c2b0,isBoss?30:12,isBoss?6:3);
  const K=MODE==='hero'?{hp:HERO.hp,dmg:HERO.dmg,spd:HERO.spd}:(()=>{ const LV=LEVELS[LEVEL], L=(isBoss&&LV.bk)||LV.k||{hp:1,dmg:1,spd:1}; return {hp:DIFF*EASEF.hp*L.hp,dmg:DIFF*EASEF.dmg*L.dmg,spd:(.9+.1*DIFF)*EASEF.spd*L.spd}; })();
  if (PARTY.on){ const PK=partyK(); K.hp*=PK.hp; K.dmg*=PK.dmg; K.spd*=PK.spd; }   // 파티 판: 영웅 모드보다 더 세요
  const hp=Math.round((isBoss?def.boss.hp:def.hp)*K.hp*MOB_HP);
  const mats=c.mats; let em=-1;
  const m={g,body:c.root,parts:{},color,boss:isBoss,r:isBoss?1.6:.8,x,z,hp,max:hp,spd:(isBoss?def.boss.spd:def.spd)*K.spd,dmg:Math.round((isBoss?def.boss.dmg:def.dmg)*K.dmg),
    mat:{emissive:{setHex(h){ if (h===em) return; em=h; mats.forEach(mt=>{ if (mt.emissive) mt.emissive.setHex(h); }); }}},
    anim:c.anim, mixer:c.mixer, sink:0, spawnT:1.6,
    shield:isBoss?def.boss.shield:0,shieldMax:isBoss?def.boss.shield:0,shieldMesh,slamMesh,eyeLight,def,recover:0,hop:0,
    slamCd:isBoss?4:0,slamT:0,slamX:0,slamZ:0,summonCd:isBoss?def.boss.summonEvery:0,
    atkCd:0,flash:0,kbx:0,kbz:0,phase:Math.random()*6,bar:makeBar(isBoss?2.6:1.2),barY:isBoss?5.4:2.75,shadow:blob(),dying:-1};
  m.runner=!isBoss&&!!def.runner; m.leaper=!isBoss&&!!def.leaper; if (m.leaper){ m.leapCd=1.5; m.leapS=0; }
  if (!isBoss && def.ranged){ m.ranged=true; m.aimLine=makeAimLine(); }
  m.onDying=()=>{ m.sink=Math.max(0,.7-m.dying)*1.6; };
  if (PEACE_RUN){ c.mats.forEach(mt=>{ if (mt.color) mt.color.lerp(new THREE.Color(0xa9d4ff),.82); mt.transparent=true; mt.opacity=.72; }); m.onDying=()=>{ m.sink=-(1.6-m.dying)*1.8; const o=Math.max(0,m.dying/1.6)*.72; mats.forEach(mt=>{ mt.opacity=o; }); }; }
  c.anim.once('spawn',2.2,true);
  if (isBoss){ m.spawnT=1.8; setTimeout(()=>{ if (m.dying<0) m.anim.once('taunt',1,true); },1700); }
  mobs.push(m);
  return m;
}
let lastSlam=new WeakMap(), lastSummonCd=new WeakMap();
function animMob(m,real,dt){
  if (m.dying>=0) return;
  if (m.boss){
    if (m.slamT>0 && !lastSlam.get(m)){ m.anim.once('slam',.8,true); }
    lastSlam.set(m,m.slamT>0);
    const prev=lastSummonCd.get(m); if (prev!==undefined && m.summonCd>prev+1) m.anim.once('summon',2.4,true); lastSummonCd.set(m,m.summonCd);
    m.anim.setBase(m.atDoor?'idle':'run',Math.max(.6,m.spd*(W.loc?.5:1)/RUN_SPEED.boss));
  } else m.anim.setBase(m.atDoor||m.stun>0||(m.ranged&&!m.moving)?'idle':'run',Math.max(.6,m.spd*(W.loc?.5:1)/RUN_SPEED.minion));
}
function removeMob(m){
  if (m.ram&&m.ram.g){ m.ram.g.traverse(o=>{ if (o.isMesh){ if (o.geometry) o.geometry.dispose(); const ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(mt=>{ if (mt&&mt.userData&&mt.userData.ownRamMat){ if (mt.map) mt.map.dispose(); mt.dispose(); } }); } }); }
  if (m.leapRing){ scene.remove(m.leapRing); if (m.leapRing.material) m.leapRing.material.dispose(); }
  if (m.aimLine){ scene.remove(m.aimLine); if (m.aimLine.material) m.aimLine.material.dispose(); }
  if (m.slamMesh){ scene.remove(m.slamMesh); if (m.slamMesh.geometry) m.slamMesh.geometry.dispose(); if (m.slamMesh.material) m.slamMesh.material.dispose(); }
  if (m.shieldMesh){ if (m.shieldMesh.geometry) m.shieldMesh.geometry.dispose(); if (m.shieldMesh.material) m.shieldMesh.material.dispose(); }
  if (m.ansRing && m.ansRing.material) m.ansRing.material.dispose();
  if (m.bar){ scene.remove(m.bar.g); if (m.bar.fg&&m.bar.fg.userData&&m.bar.fg.userData.ownMat&&m.bar.fg.material) m.bar.fg.material.dispose(); }
  scene.remove(m.g); if (m.mixer) m.mixer.stopAllAction();
  charDispose(m.g,m.mixer,m.g); }   // 뼈 텍스처 · 정답 깃발 · 보스 장판 재질을 지워요 (안 지우면 판마다 쌓여요)
function liveBoss(){ return mobs.find(m=>m.boss&&m.dying<0); }

function startWave(i){
  if (W.stats) W.stats.ws[i]=Math.round(W.t);
  W.wave=i; W.nextWaveAt=-1; W.gate=false;
  const d=WAVES[i];
  for (let k=0;k<d.n;k++) spawnMob(d,false);
  // 무리마다 길을 바꿔 가며 와요 (성벽 디펜스: 2.6초 먼저 빨간 화살표 · 북소리로 알려 줘요)
  if (d.groups){ const lanes=[-20,0,20]; let li=Math.floor(Math.random()*3); d.groups.forEach((g,gi)=>{ if (gi) li=(li+1+Math.floor(Math.random()*2))%3; W.spawnQ.push({at:W.t+g.at+(MAPK==='defense'?2.6:0),n:g.n,runner:!!g.runner,lane:lanes[li],def:d,first:gi===0}); }); }
  if (d.boss && typeof FUN!=='undefined' && FUN.am && !FUN.am.done){ amClear(true); W.nextQuiz=W.t+25; flashPrompt('보스가 나타나 정답 몬스터가 물러났어요',2); }
  if (d.boss){ spawnMob(d,true); if (MAPK==='general') gfBossRise(liveBoss()); if (MAPK==='defense' && !PEACE_RUN && !PARTY.on) dfRam(liveBoss()); if (NEWQ()) bgBossSpawned(liveBoss()); else stations.forEach(s=>s.readyAt=Math.min(s.readyAt,W.t)); }
  if (W.up && W.up.turret && MAPK==='defense'){ TURRETS.forEach(t=>{ t.until=W.t+W.up.turret; t.cd=.3; }); W.up.turret=0; setTimeout(()=>flashPrompt('강화 카드: 포탑 3개가 자동으로 쏴요!',2.5),1200); }
  const nr=rangedCount(i); for (let k=0;k<nr;k++) spawnRanged(d);
  const nl=leapCount(i); for (let k=0;k<nl;k++) spawnMob({...d,leaper:true,hp:Math.round(d.hp*.8)},false);
  if (nl && !W.leapSeen){ W.leapSeen=true; setTimeout(()=>flashPrompt('노란 도약 해골은 가까이 오면 뛰어들어요! 빨간 원이 보이면 구르기로 피하세요',3.5),nr?5200:1800); }
  if (MAPK==='island') islWaveStart(d);
  showBanner(`웨이브 ${i+1} · ${d.name}`); SFX.wave();
  if (nr && !W.rangedSeen){ W.rangedSeen=true; setTimeout(()=>flashPrompt('석궁 든 해골은 멀리서 쏴요! 빨간 조준선이 보이면 옆으로 피하세요',3.5),1800); }
}

/* 도약 해골: 6칸 안에 들어오면 0.55초 동안 웅크린 뒤(빨간 원) 그 자리로 훌쩍 뛰어들어요 */
const LEAP={range:6.5,warn:.55,fly:.45,cd:4,r:1.7};
function leapCount(i){ if (PEACE_RUN || i<1) return 0; let n=i>=2?2:1; const e=easeIdx(); if (e<0) n++; else if (e===2) n=Math.max(0,n-1); return n; }
const leapRingGeo=new THREE.RingGeometry(LEAP.r-.25,LEAP.r,40);
function leapAI(m,dt){
  m.leapCd-=dt;
  if (m.leapS===0){
    const pd=Math.hypot(P.x-m.x,P.z-m.z);
    if (m.leapCd>0 || pd>LEAP.range || (MAPK==='defense' && pd>7)) return false;
    m.leapS=1; m.leapT=LEAP.warn; m.lx=m.x; m.lz=m.z; m.tx=P.x; m.tz=P.z;
    if (!m.leapRing){ m.leapRing=new THREE.Mesh(leapRingGeo,new THREE.MeshBasicMaterial({color:0xe0434a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,toneMapped:false})); m.leapRing.rotation.x=-Math.PI/2; scene.add(m.leapRing); }
    m.leapRing.position.set(m.tx,.07,m.tz); m.leapRing.visible=true; if (m.anim) m.anim.once('hit',1,true);
  }
  m.g.rotation.y=Math.atan2(m.tx-m.x,m.tz-m.z);
  if (m.leapS===1){ m.leapT-=dt; m.leapRing.material.opacity=.45+.4*Math.abs(Math.sin(W.t*18)); m.leapRing.scale.setScalar(1+(1-m.leapT/LEAP.warn)*.15);
    if (m.leapT<=0){ m.leapS=2; m.leapT=LEAP.fly; if (m.anim) m.anim.once('attack',1.2,true); } return true; }
  if (m.leapS===2){ m.leapT-=dt; const k=1-Math.max(0,m.leapT)/LEAP.fly;
    m.x=m.lx+(m.tx-m.lx)*k; m.z=m.lz+(m.tz-m.lz)*k; m.ay=Math.sin(k*Math.PI)*2.2;
    if (m.leapT<=0){ m.ay=0; m.leapS=0; m.leapCd=LEAP.cd; m.leapRing.visible=false; resolve(m,m.r);
      fx.shock(m.x,m.z,LEAP.r+.3); fx.burst(m.x,.3,m.z,0xc9b48a,14,4); shake=Math.max(shake,.15);
      if (Math.hypot(P.x-m.x,P.z-m.z)<LEAP.r && W.t>W.invuln) hurtPlayer(Math.round(m.dmg*1.4),{x:m.x,z:m.z,mob:m}); }
    return true; }
  return false;
}

/* ---------- 입력 ---------- */
const keys={};
let UI_LOCK=0; const QUIZ_LOCK_MS=800;
function blurAll(){ const a=document.activeElement; if (a&&a!==document.body&&a.blur) a.blur(); }
addEventListener('keydown',e=>{
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  // 퀴즈·안내 창이 떠 있을 때 스페이스바(공격 키)는 무시해요. 공격하다가 실수로 답이 눌리지 않게요.
  const overlay=!$('#locIntro').hidden||!$('#reviveIntro').hidden||!$('#reviewIntro').hidden||!$('#quiz').hidden;
  if (overlay){ if (e.code==='Space'||e.code==='KeyJ'||e.code==='KeyE'||e.code==='KeyL'||e.code==='KeyQ'||e.key==='Shift'){ e.preventDefault(); return; } for (const k in keys) keys[k]=false; }
  const nowMs=performance.now();
  if (!$('#locIntro').hidden){ if (e.key==='Enter' && nowMs>=UI_LOCK){ e.preventDefault(); goLoc(); } return; }
  if (!$('#reviveIntro').hidden){ if (e.key==='Enter' && nowMs>=UI_LOCK){ e.preventDefault(); reviveStart(); } return; }
  if (!$('#reviewIntro').hidden){ if (e.key==='Enter' && nowMs>=UI_LOCK){ e.preventDefault(); reviewStart(); } return; }
  if (!$('#quiz').hidden){
    if (Q.answered){ if (e.key==='Enter' && nowMs>=Q.closeAt){ e.preventDefault(); closeQuiz(); } }
    else if (nowMs<Q.lockUntil) {}
    else if (/^[1-4]$/.test(e.key) && +e.key<=Q.nOpts) answer(+e.key-1);
    else if (Q.item && Q.item.kind==='ox' && /^[oOxX]$/.test(e.key)) answer(/[oO]/.test(e.key)?0:1);
    return;
  }
  if (/^Key[WASD]$|^Arrow/.test(e.code)) MOUSE.kbT=performance.now();
  keys[e.code]=true;
  if (/^Arrow/.test(e.code) && W.state==='play') e.preventDefault();
  if (e.code==='Space'||e.code==='KeyJ'){ e.preventDefault(); MOUSE.kbT=performance.now(); attack(); }
  else if (e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyK'){ e.preventDefault(); dodge(); }
  else if (e.code==='KeyE'||e.code==='KeyL'){ e.preventDefault(); spinSkill(); }
  else if (e.code==='KeyQ'||e.code==='KeyU'){ e.preventDefault(); ultimate(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ for (const k in keys) keys[k]=false; });

const joy={x:0,y:0,id:null};
const joyEl=$('#joy'), knob=$('#knob');
joyEl.addEventListener('pointerdown',e=>{ joy.id=e.pointerId; joyEl.setPointerCapture(e.pointerId); moveJoy(e); });
joyEl.addEventListener('pointermove',e=>{ if (e.pointerId===joy.id) moveJoy(e); });
const endJoy=e=>{ if (e.pointerId!==joy.id) return; joy.id=null; joy.x=joy.y=0; knob.style.transform=''; };
joyEl.addEventListener('pointerup',endJoy); joyEl.addEventListener('pointercancel',endJoy);
function moveJoy(e){
  const r=joyEl.getBoundingClientRect(); let dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
  const L=Math.hypot(dx,dy), max=42; if (L>max){ dx=dx/L*max; dy=dy/L*max; }
  joy.x=dx/max; joy.y=dy/max; knob.style.transform=`translate(${dx}px,${dy}px)`;
}
$('#atkBtn').addEventListener('pointerdown',e=>{ e.preventDefault(); attack(); });

let promptUntil=0, promptMsg='';
function flashPrompt(msg,sec){ promptMsg=msg; promptUntil=W.t+sec; }


/* ---------- 걷기·공격 동작 다듬기: 발 미끄러짐 없애기, 움직이며 베면 하체는 달리고 상체만 베기 ---------- */
const RUN_SPEED={knight:3.43, minion:2.42, boss:.72*2.05};   // 각 달리기 동작이 원래 내는 속도(발이 땅에 닿아 있는 동안)
const UPPER_BONES=new Set(['spine','chest','upperarml','lowerarml','wristl','handl','handslotl','upperarmr','lowerarmr','wristr','handr','handslotr','head','elbowIKl','handIKl','elbowIKr','handIKr',
  // Mixamo 뼈대(루미 등): 이름의 ':'는 three.js가 지워요
  'mixamorigSpine','mixamorigSpine1','mixamorigSpine2','mixamorigNeck','mixamorigHead','mixamorigLeftShoulder','mixamorigLeftArm','mixamorigLeftForeArm','mixamorigLeftHand',
  'mixamorigRightShoulder','mixamorigRightArm','mixamorigRightForeArm','mixamorigRightHand',
  // 빨간 목도리 기사 뼈대
  'Knight_Spine','Knight_Chest','Knight_Neck','Knight_Head','Knight_Cape','Knight_Pauldron_R','Knight_LeftShoulder','Knight_LeftArm','Knight_LeftForeArm','Knight_LeftHand',
  'Knight_RightShoulder','Knight_RightArm','Knight_RightForeArm','Knight_RightHand',
  // 캐릭터 1 뼈대
  'Spine','Spine1','Spine2','Neck','Head',...['Left','Right'].flatMap(s=>['Shoulder','Arm','Deltoid','ArmRoll','ForeArm','Hand','HandThumb1','HandThumb2','HandIndex1','HandIndex2','HandMiddle1','HandMiddle2'].map(b=>s+b))]);
const ATK_KEYS=['slashH','slashD','chop','shoot','cast'];
// 칼 궤적 모양 키(목도리 기사)도 윗몸 쪽: 달리며 벨 때 윗몸 베기 동작이 궤적을 켜요 (아랫몸 달리기의 0이 덮어쓰지 않게)
function partClip(clip,upper,name){ return new THREE.AnimationClip(name,clip.duration,clip.tracks.filter(t=>{ const n=t.name.split('.')[0]; return (UPPER_BONES.has(n)||/Trail/.test(n))===upper; })); }
function setupKnightLayers(k){
  const D=P2[k.pkey||k.job||'knight'], clips=k.clips||GL.pclips.animations, A=k.anim, by=n=>clips.find(c=>c.name===n), M=D.map;
  k.runRef=D.runRef||RUN_SPEED.knight; k.crunRef=D.crunRef||0; k.runMax=D.runMax||2.6; k.walkRef=D.walkRef||0; k.walkH=D.walkH||0;   // 달리기 동작마다 발 빠르기가 달라요
  if (by(M.run)) A.actions.runLow=k.mixer.clipAction(partClip(by(M.run),false,'runLow'));
  if (by(M.idle)) A.actions.idleLow=k.mixer.clipAction(partClip(by(M.idle),false,'idleLow'));
  const src={}; ATK_KEYS.forEach(key=>{ if (M[key]) src[key]=M[key]; });
  k.upper={acts:{},cur:null,left:0};
  for (const key in src){ const c0=by(src[key]); if (!c0) continue; const c=partClip(c0,true,'up_'+key); k.upper.acts[key]=k.mixer.clipAction(c); k.upper.acts[key].dur=c.duration; }
  k.runScale=1;
}
function playUpper(key,speed,from){
  const U=knight.upper, a=U.acts[key]; if (!a) return;
  if (U.cur && U.cur!==a) U.cur.fadeOut(.06);
  a.reset(); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.timeScale=from?speed:speed*knight.anim.mul(key); a.setEffectiveWeight(1); a.fadeIn(from?.1:.05); a.play();
  if (from) a.time=from;
  U.cur=a; U.left=(a.dur-(from||0))/a.timeScale;
  if (!from && knight.anim.onAct) knight.anim.onAct(key,speed);
}
function knightAttackAnim(key,speed){
  if (!knight) return;
  if (inputDir() && knight.upper.acts[key]) playUpper(key,speed); else knight.anim.once(key,speed,true);
}
function setBaseSynced(A,key,scale){
  if (A.baseKey===key){ A.setBase(key,scale); return; }
  const t=A.cur&&A.baseKey?A.cur.time:0; A.setBase(key,scale);
  if (A.baseKey===key && A.cur && t) A.cur.time=t%(A.cur.getClip().duration||1);
}

/* ---------- 타격감: 효과음 (파일 없이 브라우저에서 바로 만들어요) ---------- */
const SFX=(()=>{
  let ctx=null, master=null, muted=false, nb=null; const last={};
  try{ muted=localStorage.getItem('gsd-mute')==='1'; }catch(e){}
  function init(){
    if (ctx){ if (ctx.state==='suspended') ctx.resume().catch(()=>{}); return; }
    try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); master=ctx.createGain(); master.gain.value=muted?0:.5; master.connect(ctx.destination); }catch(e){ ctx=null; }
  }
  function noiseBuf(){ if (!nb){ nb=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.8),ctx.sampleRate); const d=nb.getChannelData(0); for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } return nb; }
  function env(g,t,vol,dur){ g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,dur*.2)); g.gain.exponentialRampToValueAtTime(.0001,t+dur); }
  function nz(dur,f0,f1,q,vol,delay){ const t=ctx.currentTime+(delay||0); const s=ctx.createBufferSource(); s.buffer=noiseBuf();
    const f=ctx.createBiquadFilter(); f.type='bandpass'; f.Q.value=q; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const g=ctx.createGain(); env(g,t,vol,dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+dur+.05); }
  function tone(type,f0,f1,dur,vol,delay){ const t=ctx.currentTime+(delay||0); const o=ctx.createOscillator(); o.type=type;
    o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    const g=ctx.createGain(); env(g,t,vol,dur); o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+.05); }
  const ok=(k,gap)=>{ if (!ctx||muted) return false; const n=performance.now(); if (last[k]&&n-last[k]<gap) return false; last[k]=n; return true; };
  return {
    init,
    get muted(){ return muted; },
    setMuted(v){ muted=!!v; try{ localStorage.setItem('gsd-mute',muted?'1':'0'); }catch(e){} if (master) master.gain.value=muted?0:.5; },
    swing(step){ if (!ok('sw',40)) return; nz(.14+step*.04,700+step*250,3800,1.1,.32); },
    hit(big){ if (!ok('hit',35)) return; tone('sine',170,48,.13,.55); nz(.07,2600,700,.9,.35); if (big){ tone('square',95,38,.2,.2); nz(.18,900,200,.6,.3); } },
    block(){ if (!ok('blk',90)) return; tone('triangle',1500,1300,.09,.16); tone('triangle',2200,1900,.07,.08,.02); },
    kill(){ if (!ok('kill',60)) return; tone('triangle',520,110,.28,.22); nz(.22,1200,300,.7,.18); },
    dodge(){ if (!ok('dg',100)) return; nz(.22,350,1900,.8,.28); },
    spin(){ if (!ok('spin',200)) return; nz(.5,500,3000,.9,.32); nz(.35,2500,600,.9,.22,.18); },
    hurt(){ if (!ok('hurt',150)) return; tone('sawtooth',190,85,.15,.13); nz(.08,500,200,1,.18); },
    correct(){ if (!ok('cor',100)) return; tone('sine',660,660,.12,.26); tone('sine',990,990,.24,.26,.1); },
    wrong(){ if (!ok('wr',100)) return; tone('square',220,150,.28,.1); },
    shield(){ if (!ok('sh',150)) return; tone('triangle',1400,300,.35,.22); nz(.3,4000,800,.7,.22); },
    door(){ if (!ok('door',250)) return; tone('sine',95,55,.18,.4); nz(.12,700,250,2,.25); },
    zap(){ if (!ok('zap',120)) return; tone('sine',900,1600,.1,.07); },
    card(){ if (!ok('card',100)) return; tone('sine',880,1320,.14,.18); },
    wave(){ if (!ok('wave',500)) return; tone('triangle',330,330,.18,.18); tone('triangle',440,440,.18,.18,.16); tone('triangle',660,660,.3,.18,.32); },
    drum(){ if (!ok('drum',600)) return; for (let i=0;i<3;i++){ tone('sine',96,42,.34,.55,i*.27); nz(.12,320,90,1.2,.3,i*.27); } },
    boom(){ if (!ok('boom',300)) return; tone('sine',72,30,.55,.6); nz(.42,600,80,.8,.45); tone('square',120,40,.25,.1); },
    ice(){ if (!ok('ice',120)) return; tone('triangle',1800,2600,.08,.07); nz(.12,6000,3000,2,.07); },
    fire(){ if (!ok('fire',150)) return; nz(.35,900,250,.7,.2); tone('sine',180,90,.2,.1); },
    thunder(){ if (!ok('thu',150)) return; nz(.16,3500,600,.6,.28); nz(.5,500,90,.5,.22,.05); tone('sawtooth',90,40,.25,.07); },
    repair(){ if (!ok('rep',200)) return; for (let i=0;i<3;i++){ tone('square',880,620,.06,.1,i*.16); nz(.05,4000,2000,3,.1,i*.16); } },
    // 정답 러너: 문 앞 삑 · 문 통과 · 결승선 환호 · 힌트로 문 무너짐 · 별 · 코인 흘림 · 문에 튕김 · 웅덩이
    tick(n){ if (!ok('tick',150)) return; const f=[660,780,990][Math.max(0,Math.min(2,n|0))]; tone('sine',f,f,.09,.22); },
    whoosh(){ if (!ok('wh',200)) return; nz(.35,300,2400,.9,.3); },
    cheer(){ if (!ok('cheer',1200)) return; for (let i=0;i<16;i++) nz(.08+Math.random()*.08,1200+Math.random()*1800,900+Math.random()*900,1.4,.07+Math.random()*.06,i*.05+Math.random()*.6); [523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,i<3?.2:.5,.15,.05+i*.17)); },
    crumble(){ if (!ok('crm',200)) return; nz(.4,1800,250,.7,.3); tone('square',180,60,.25,.08); },
    star(){ if (!ok('star',150)) return; [880,1109,1319,1760].forEach((f,i)=>tone('sine',f,f,.12,.16,i*.06)); },
    coinDrop(){ if (!ok('cdrop',200)) return; [1320,990,740].forEach((f,i)=>tone('square',f,f*.9,.07,.07,i*.07)); },
    bounce(){ if (!ok('bnc',200)) return; tone('sine',220,90,.22,.4); nz(.15,900,300,1,.25); },
    splash(){ if (!ok('spl',250)) return; nz(.3,2400,500,.8,.22); }
  };
})();
addEventListener('pointerdown',()=>SFX.init(),{passive:true});
addEventListener('keydown',()=>SFX.init());

/* ---------- 타격감: 칼 궤적 · 타격 섬광 ---------- */
const slashTex=(()=>{ const cv=document.createElement('canvas'); cv.width=256; cv.height=64; const g=cv.getContext('2d');
  const v=g.createLinearGradient(0,0,0,64); v.addColorStop(0,'rgba(255,255,255,0)'); v.addColorStop(.1,'rgba(255,255,255,1)'); v.addColorStop(.35,'rgba(255,255,255,.55)'); v.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=v; g.fillRect(0,0,256,64);
  g.globalCompositeOperation='destination-in'; const u=g.createLinearGradient(0,0,256,0); u.addColorStop(0,'rgba(0,0,0,0)'); u.addColorStop(.65,'rgba(0,0,0,.75)'); u.addColorStop(1,'rgba(0,0,0,1)');
  g.fillStyle=u; g.fillRect(0,0,256,64); return new THREE.CanvasTexture(cv); })();
const glowTex=(()=>{ const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d'); const r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(.25,'rgba(255,255,255,.8)'); r.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(cv); })();
function arcGeo(r0,r1,a0,a1,seg){
  const pos=[],uv=[],idx=[];
  for (let i=0;i<=seg;i++){ const t=i/seg, a=a0+(a1-a0)*t, c=Math.cos(a), s=Math.sin(a);
    pos.push(c*r0,s*r0,0, c*r1,s*r1,0); uv.push(t,0, t,1); if (i<seg){ const k=i*2; idx.push(k,k+1,k+2, k+1,k+3,k+2); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); return g;
}
const SLASH_TYPES=[
  {tilt:0,    y:1.05, geo:arcGeo(.8,2.7,-Math.PI/2-1.45,-Math.PI/2+1.25,28), color:0xfff1c4, life:.2,  sweep:-.9},
  {tilt:-.8,  y:1.15, geo:arcGeo(.8,2.7,-Math.PI/2+1.45,-Math.PI/2-1.25,28), color:0xfff1c4, life:.2,  sweep:.9},
  {tilt:Math.PI/2, y:1.25, geo:arcGeo(.6,3.0,-Math.PI/2-1.6,-Math.PI/2+.5,28), color:0xffd76a, life:.26, sweep:-1.0},
  {tilt:0,    y:.7,  geo:arcGeo(2.6,4.4,0,Math.PI*1.5,64), color:0x6fc8f0, life:.5, spin:true, op:.5}
];
const slashes=[], flashes=[];
function slashFx(type){
  const T=SLASH_TYPES[type];
  const holder=new THREE.Group(); holder.position.set(P.x,T.y,P.z); holder.rotation.y=Math.atan2(P.fx,P.fz);
  const tilt=new THREE.Group(); tilt.rotation.z=T.tilt; holder.add(tilt);
  const mat=new THREE.MeshBasicMaterial({map:slashTex,color:trailColor(type),transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const mesh=new THREE.Mesh(T.geo,mat); mesh.rotation.x=-Math.PI/2; tilt.add(mesh);
  scene.add(holder); slashes.push({holder,mesh,mat,T,t:0});
}
function impactFx(x,y,z,color,size){
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,toneMapped:false}));
  sp.position.set(x,y,z); sp.renderOrder=9; scene.add(sp); flashes.push({sp,size,t:0});
}
function updateCombatFx(dt){
  for (let i=slashes.length-1;i>=0;i--){ const s=slashes[i]; s.t+=dt; const k=Math.min(1,s.t/s.T.life);
    if (s.T.spin){ s.holder.position.set(P.x,s.T.y,P.z); s.mesh.rotation.z=-k*Math.PI*2.2; s.mat.opacity=(s.T.op||1)*(k<.7?1:1-(k-.7)/.3); }
    else { s.mesh.rotation.z=s.T.sweep*(1-Math.min(1,k*2.2)); s.mat.opacity=1-k*k; const sc=1+k*.12; s.mesh.scale.set(sc,sc,1); }
    if (k>=1){ scene.remove(s.holder); s.mat.dispose(); slashes.splice(i,1); } }
  for (let i=flashes.length-1;i>=0;i--){ const f=flashes[i]; f.t+=dt; const k=Math.min(1,f.t/.14);
    f.sp.scale.setScalar(f.size*(.4+k)); f.sp.material.opacity=1-k;
    if (k>=1){ scene.remove(f.sp); f.sp.material.dispose(); flashes.splice(i,1); } }
}

/* ---------- 3단 콤보 · 구르기 · 회전 베기 ---------- */
const COMBO=[
  {a:'slashH',sp:2.6,dmg:30,cd:.30,r:2.7,kb:1,  stun:.15,trail:0},
  {a:'slashD',sp:2.6,dmg:30,cd:.30,r:2.7,kb:1,  stun:.15,trail:1},
  {a:'chop',  sp:2.3,dmg:45,cd:.55,r:3.2,kb:2.1,stun:.35,trail:2,fin:true}
];
const CRIT_CHANCE=.12, CRIT_MULT=1.8, DODGE_CD=1.1, DODGE_TIME=.3, SPIN_CD=8, SPIN_DMG=26, SPIN_R=4.3, MOB_HP=1.3;
let hitStop=0;
function inputDir(){
  const am=arrowsMove(); let ix=(keys.KeyD||am&&keys.ArrowRight?1:0)-(keys.KeyA||am&&keys.ArrowLeft?1:0)+joy.x, iz=(keys.KeyS||am&&keys.ArrowDown?1:0)-(keys.KeyW||am&&keys.ArrowUp?1:0)+joy.y;
  const L=Math.hypot(ix,iz); return L>.12?{x:ix/L,z:iz/L}:null;
}
function aimAssist(){
  if (mouseAiming() && mouseAimAt(4.6)!==undefined) return;   // 마우스를 쓰면 마우스 방향으로 휘둘러요
  let best=null, bd=4.6;
  for (const m of mobs){ if (m.dying>=0||m.spawnT>0) continue; const d=Math.hypot(m.x-P.x,m.z-P.z); if (d<bd){ bd=d; best=m; } }
  if (best){ const dx=best.x-P.x, dz=best.z-P.z, d=Math.hypot(dx,dz)||1; P.fx=dx/d; P.fz=dz/d; }
}
function attack(){
  if (P.down) return;
  if (W.paused || W.state!=='play' || PEACE_RUN) return;
  if (P.dodgeT>0 || P.spinT>0 || P.dashT>0 || P.ultT>0){ P.buffer=true; return; }
  if (JOB!=='knight'){ jobAttack(); return; }
  P.blockT=0;
  if (P.atkCd>0){ if (P.atkCd<.22) P.buffer=true; return; }
  P.buffer=false;
  if (W.t-P.lastAtk>.8) P.combo=0;
  const c=COMBO[P.combo]; const step=P.combo; P.combo=(P.combo+1)%COMBO.length; P.lastAtk=W.t;
  P.atkCd=c.cd; P.swingT=.22; P.lunge=c.fin?.12:.08;
  aimAssist();
  knightAttackAnim(c.a,c.sp);
  SFX.swing(step); slashFx(c.trail);
  P.pendingHit={t:W.t+.09,c};
}
function doHit(c){
  let n=0, big=false;
  for (const m of mobs){
    if (m.dying>=0) continue;
    const d=Math.hypot(m.x-P.x,m.z-P.z);
    if (d<c.r+m.r*.6){
      const crit=Math.random()<critChance(); big=big||crit||!!c.fin;
      const dmg=c.dmg*atkMult()*(crit?CRIT_MULT:1);
      hitMob(m,dmg,P.x,P.z,c.kb,atkMult()>1?'#ffc531':'#ffffff',true,{crit,fin:c.fin,launch:c.fin,stun:c.stun});
      n++;
    }
  }
  if (n){ hitStop=Math.max(hitStop,big?.09:.055); SFX.hit(big); if (big) shake=Math.max(shake,.16); }
  gfBrkHit(P.x,P.z,c.r);   // 들판 마을: 짚단 · 나무통
}
function dodge(){
  if (P.down) return;
  if (W.paused || W.state!=='play' || P.dodgeCd>0 || P.dodgeT>0 || P.dashT>0) return;
  if (W.stats) W.stats.dodges++;
  if (JOB==='knight'){ knightBlock(); P.dodgeCd=Math.max(P.blockT,P.dodgeCd*cdMult()); P.dodgeMax=P.dodgeCd; return; }
  if (JOB==='mage'){ mageBlink(); P.dodgeCd*=cdMult(); P.dodgeMax=P.dodgeCd; return; }
  P.backstep=false;
  const dir=inputDir()||{x:P.fx,z:P.fz};
  P.ddx=dir.x; P.ddz=dir.z; P.fx=dir.x; P.fz=dir.z;
  P.dodgeT=DODGE_TIME; P.dodgeCd=jobInfo().dodgeCd*cdMult(); P.dodgeMax=P.dodgeCd; P.pendingHit=null; P.atkCd=0; P.buffer=false; P.combo=0;
  W.invuln=Math.max(W.invuln||0,W.t+DODGE_TIME+.12);
  if (knight) knight.anim.once('dodge',.95,true);
  SFX.dodge(); fx.burst(P.x,.2,P.z,0xd8c9a8,8,2.5);
}
function spinSkill(){
  if (PEACE_RUN || P.down) return;
  if (W.paused || W.state!=='play' || P.spinCd>0 || P.ultT>0 || P.dashT>0) return;
  if (P.dodgeT>0){ P.spinBuf=true; return; }
  P.blockT=0;
  if (JOB==='knight'){ knightDash(); P.spinCd*=cdMult(); P.spinMax=P.spinCd; return; }
  if (JOB==='archer'){ archerVolley(); P.spinCd*=cdMult(); P.spinMax=P.spinCd; return; }
  if (JOB==='mage'){ mageSkill(); P.spinCd*=cdMult(); P.spinMax=P.spinCd; return; }
  P.spinCd=SPIN_CD*cdMult(); P.spinT=.62; P.atkCd=.62; P.combo=0; P.buffer=false; P.pendingHit=null;
  if (knight) knight.anim.once('spin',3.7,true);
  SFX.spin(); slashFx(3); fx.shock(P.x,P.z,SPIN_R);
  P.spinHits=[{t:W.t+.14,kb:1},{t:W.t+.36,kb:1.9,last:true}];
}
function spinHit(h){
  let n=0;
  for (const m of mobs){
    if (m.dying>=0) continue;
    if (Math.hypot(m.x-P.x,m.z-P.z)<SPIN_R+m.r*.5){
      const crit=Math.random()<critChance();
      hitMob(m,SPIN_DMG*atkMult()*(crit?CRIT_MULT:1),P.x,P.z,h.kb,'#9fe3ff',n===0,{crit,launch:!!h.last,stun:.35}); n++;
    }
  }
  if (n){ hitStop=Math.max(hitStop,h.last?.08:.04); SFX.hit(!!h.last); if (h.last) shake=Math.max(shake,.2); }
  if (h.last) fx.shock(P.x,P.z,SPIN_R+.5);
  gfBrkHit(P.x,P.z,SPIN_R);
}

/* ---------- 부활 무적 보호막 ----------
   부활 · 다시 일어서기 뒤 몇 초 동안 무적인데, 눈에 안 보여서 학생들이 언제 끝나는지 몰랐어요.
   무적인 동안 캐릭터를 감싸는 빛 방울과 머리 위 남은 초(3·2·1)를 보여 주고, 끝나기 1초 전부터 깜빡여요. */
const GUARD={g:null,mat:null,lab:null,tex:{},last:-1};
function guardStart(sec){ W.guardUntil=W.t+sec; W.guardLen=sec; W.invuln=Math.max(W.invuln||0,W.t+sec); }
function guardNumTex(n){ if (GUARD.tex[n]) return GUARD.tex[n];
  const cv=document.createElement('canvas'); cv.width=cv.height=128; const g=cv.getContext('2d');
  g.fillStyle='rgba(20,40,80,.55)'; g.beginPath(); g.arc(64,64,54,0,7); g.fill(); g.lineWidth=7; g.strokeStyle='#bfe9ff'; g.stroke();
  g.fillStyle='#fff'; g.font='bold 76px Jua, "Malgun Gothic", sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(n),64,70);
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return GUARD.tex[n]=t; }
function guardBuild(){
  GUARD.mat=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:1},uCol:{value:new THREE.Color(0x3aa6ff)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,
    vertexShader:'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vY=position.y; gl_Position=projectionMatrix*mv; }',
    fragmentShader:'uniform float uT,uA; uniform vec3 uCol; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f=pow(1.-abs(dot(vN,vV)),2.2); float band=.5+.5*sin(vY*9.-uT*5.); float a=(f*.7+.015+band*.03*f)*uA; gl_FragColor=vec4(uCol*(.45+f*.9),a); }'});
  const s=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),GUARD.mat); s.scale.set(1.05,1.2,1.05); s.position.y=1.05; s.renderOrder=5;
  const ring=new THREE.Mesh(new THREE.RingGeometry(.95,1.2,40),new THREE.MeshBasicMaterial({color:0x5cc0ff,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2; ring.position.y=.06;
  const lab=new THREE.Sprite(new THREE.SpriteMaterial({map:guardNumTex(3),transparent:true,depthTest:false,toneMapped:false})); lab.scale.set(.95,.95,1); lab.position.y=3.15; lab.renderOrder=20;
  const g=new THREE.Group(); g.add(s,ring,lab); g.visible=false; pg.add(g); GUARD.g=g; GUARD.lab=lab; GUARD.ring=ring;
}
function guardTick(){
  const left=(W.state==='play'&&W.guardUntil)?W.guardUntil-W.t:0;
  if (left<=0){ if (GUARD.g&&GUARD.g.visible){ GUARD.g.visible=false; if (W.guardUntil){ W.guardUntil=0; try{ fx.burst(P.x,1.2,P.z,0x8fdcff,14,4); }catch(e){} } } return; }
  if (!GUARD.g) guardBuild();
  const g=GUARD.g; g.visible=true; const t=performance.now()/1000;
  const blink=left<1?(Math.sin(t*22)>0?1:.25):1, pop=Math.min(1,(W.guardLen-left)/.18);   // 끝나기 1초 전부터 깜빡
  GUARD.mat.uniforms.uT.value=t; GUARD.mat.uniforms.uA.value=blink*(.6+.4*pop);
  g.scale.setScalar(.6+.4*pop+Math.sin(t*4)*.02); GUARD.ring.rotation.z=t*1.5; GUARD.ring.material.opacity=.4*blink;
  const n=Math.ceil(left); if (n!==GUARD.last){ GUARD.last=n; GUARD.lab.material.map=guardNumTex(n); GUARD.lab.material.needsUpdate=true; }
  GUARD.lab.material.opacity=blink; g.rotation.y=-pg.rotation.y;   // 숫자는 캐릭터가 돌아도 그대로
}
/* ---------- 내 위치 화살표 ----------
   여럿이 함께하는 판(보스 레이드 · 조별 점령전 · 발판 서바이벌 · 수업 모드 · 파티)에서는 친구 캐릭터가 많아서 내가 어디 있는지 헷갈려요.
   내 머리 위에만 작은 노란 화살표를 띄워요 (나에게만 보여요). */
const MYMARK=(()=>{
  const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d');
  g.beginPath(); g.moveTo(8,14); g.lineTo(56,14); g.lineTo(32,54); g.closePath();
  g.lineJoin='round'; g.lineWidth=9; g.strokeStyle='#18213a'; g.stroke(); g.fillStyle='#ffd34d'; g.fill();
  g.beginPath(); g.moveTo(19,20); g.lineTo(32,20); g.lineTo(26,31); g.closePath(); g.fillStyle='rgba(255,255,255,.7)'; g.fill();
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));
  sp.scale.set(.62,.62,1); sp.renderOrder=21; sp.visible=false; pg.add(sp); return sp;
})();
function myMarkTick(){
  const on=W.state==='play'&&typeof isMultiMode==='function'&&isMultiMode();
  MYMARK.visible=on; if (!on) return;
  const up=(GUARD.g&&GUARD.g.visible)||(typeof RAID!=='undefined'&&RAID.chainFx&&RAID.chainFx.visible);   // 보호막 숫자 · 사슬 표시가 있으면 그 위로
  MYMARK.position.y=(up?4.6:3.2)+Math.sin(performance.now()/260)*.09;
}
