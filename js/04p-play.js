/* 사회 게임 RPG · 노을 마을 놀이 (얼음땡 · 숨바꼭질)
   선생님이 시작하면 같은 반 모두가 마을에서 같이 해요. 데이터: village/$반/g
     meta: {st:'open'|'run'|'end', k:'ice'|'hide', t0:시작 시각, prep, len, sp:빠르기, r:범위(m, 0=전체), it:{술래들}, w:이긴 편}
     s/$나: "판|역할(it·run)|상태(ok·ice·late)|변신|점수" — 내 상태는 내가 적어요
     c/$나: "판|번호|종류(f 얼리기·u 풀기·c 찾기)|상대" — 상대가 보고 자기 상태를 바꿔요
   파일은 01 → 16 순서로 불러와요. 모든 파일이 같은 전역 공간을 함께 써요. */
const TG={ref:null,cid:'',meta:null,on:false,starting:false,k0:'',kind:'',role:'',st:'ok',ex:'',sc:0,cn:0,s:{},refs:[],pend:{},mine:{},safeU:{},hold:{},safe:0,stun:0,done:null,endT:0,hud:'',chkT:0,hintN:0,wall:null,meK:'',meO:null,proto:{},swapT:0};
const TG_SPD={1:5,2:6.4,3:7.5}, TG_SPDX={1:2.6,2:3,3:3.4};   // 느림 · 보통(평소 달리기) · 빠름 / 변신한 채로 움직일 때
const TG_PROP={barrel:['🛢️','나무통'],crate:['📦','상자'],crates:['🗃️','상자 더미'],pot:['🪴','화분'],planter:['🌷','화단'],bush:['🌳','덤불'],flower:['💐','꽃 덤불'],rock:['🪨','바위']};
const tgNow=()=>stgNow(), tgBody=c=>document.body.classList.contains(c);
function tgT(){ return TG.meta?(tgNow()-TG.meta.t0)/1000:0; }
function tgPhaseOf(m){ if (!m||m.st!=='run'||!m.t0) return ''; const t=(tgNow()-m.t0)/1000; return t<0?'count':t<m.prep?'prep':t<m.prep+m.len?'play':'over'; }
function tgPhase(){ return TG.on?(TG.done?'done':tgPhaseOf(TG.meta)):''; }
function tgLock(){ const p=tgPhase(); return !!p&&p!=='done'&&TG.role!=='spec'; }   // 놀이 중: 순간이동 · 위에서 보기 · 문 · 주민 대화를 막아요
function tgSpeed(){ const k=TG.meta&&TG.meta.sp, b=TG_SPD[k]||6.4; return TG.role==='it'?b*(TG.kind==='ice'?1.08:1.05):TG.ex?TG_SPDX[k]||3:b; }
function tgClimb(){ return TG.on&&!TG.done&&TG.kind==='hide'&&TG.role!=='spec'; }   // 벽 타기는 숨바꼭질에서만 (술래 · 숨는 친구 모두)
function tgHold(){ const p=tgPhase(); if (!p||p==='done'||TG.role==='spec') return false; if (p==='count') return true; if (p==='prep') return TG.role==='it'; return TG.st==='ice'||TG.stun>0; }
function tgStill(){ return TG.on&&!TG.done&&TG.st==='ice'; }   // 얼어 있으면 동작도 멈춰요
function tgDec(v){ const a=String(v==null?'':v).split('|'); return a.length<4?null:{k:a[0],role:a[1]==='it'?'it':'run',st:a[2]||'ok',ex:TG_PROP[a[3]]?a[3]:'',sc:+a[4]||0}; }
function tgOf(u){ if (u===myUid()) return {role:TG.role,st:TG.st,ex:TG.ex,sc:TG.sc}; const v=TG.s[u]; if (v&&v.k===TG.k0) return v; const m=TG.meta; return {role:m&&m.it&&m.it[u]?'it':'run',st:'ok',ex:'',sc:0}; }
function tgName(u){ if (u===myUid()) return '나'; const p=NL.pi[u]; return p&&p.n||'친구'; }
function tgSave(){ if (!NL.cid||!fbDb||TG.role==='spec') return; fbDb.ref(`village/${NL.cid}/g/s/${myUid()}`).set([TG.k0,TG.role,TG.st,TG.ex,TG.sc].join('|')).catch(()=>tgDenied()); }
function tgDenied(){ if (TG.denied) return; TG.denied=true; vlToast(isAdmin?'새 보안 규칙을 Firebase에 게시해야 놀이가 제대로 돼요':'놀이 상태를 보내지 못했어요. 선생님께 알려 주세요'); }
function tgClaim(k,u){ const now=performance.now(); if (now<(TG.claimT||0)) return false; TG.claimT=now+220; TG.cn++; TG.pend[u]=now+1500; TG.mine[u]={k,t:now};
  fbDb.ref(`village/${NL.cid}/g/c/${myUid()}`).set([TG.k0,TG.cn,k,u].join('|')).catch(()=>tgDenied()); return true; }

/* ---------- 지켜보기: 로비에서도 '놀이가 열렸어요'를 알려요 ---------- */
function tgWatch(){
  const c=fbDb&&typeof stgCidNow==='function'?stgCidNow():''; if (c===TG.cid) return;
  if (TG.ref){ TG.ref.off(); TG.ref=null; } TG.cid=c; TG.meta=null; tgBtn(); if (!c) return;
  TG.ref=fbDb.ref(`village/${c}/g/meta`); TG.ref.on('value',s=>{ TG.meta=s.val(); tgBtn(); },()=>{});
}
function tgOpen(){ const m=TG.meta; return !!m&&!!TG_KIND[m.k]&&(m.st==='open'?tgNow()-(+m.at||0)<20*60e3:tgPhaseOf(m)!==''&&tgPhaseOf(m)!=='over'); }
function tgBtn(){ const b=$('#tgBtn'); if (!b) return; const on=tgOpen()&&W.state!=='play'&&!(typeof PARTY!=='undefined'&&PARTY.rid); b.hidden=!on;
  if (on){ const K=TG_KIND[TG.meta.k]; b.textContent=`${K.e} ${K.n} ${TG.meta.st==='open'?'모여요!':'진행 중'} · 마을로 들어가기`; b.disabled=!!VL.loading; } }
setInterval(()=>{ try{ tgWatch(); tgBtn(); }catch(e){} },1500);

/* ---------- 시작 · 끝 ---------- */
async function tgBegin(m,key){
  TG.starting=true; const c=NL.cid, me=myUid(); let v=null;
  try{ v=tgDec((await withTimeout(fbDb.ref(`village/${c}/g/s/${me}`).once('value'),3000)).val()); }catch(e){}
  TG.starting=false; if (!NL.on||NL.cid!==c||!TG.meta||tgKey0(TG.meta.t0||0)!==key) return;
  tgQuit(); const A=NL.api, late=tgNow()>m.t0+m.prep*1000, spec=typeof SPEC!=='undefined'&&SPEC.on;
  Object.assign(TG,{on:true,k0:key,kind:m.k,done:null,s:{},pend:{},mine:{},safeU:{},hold:{},stun:0,safe:performance.now()+(late?3000:0),st:'ok',ex:'',sc:0,cn:Math.floor(Math.random()*1e6),hud:'',hintN:0,endT:0,denied:false});
  if (spec) TG.role='spec';
  else if (v&&v.k===key){ TG.role=v.role; TG.st=v.st; TG.ex=v.ex; TG.sc=v.sc; }   // 나갔다 들어와도 이어서
  else { TG.role=m.it&&m.it[me]?'it':'run'; if (m.k==='hide'&&late&&TG.role==='run'){ TG.role='it'; TG.st='late'; } }
  A.stop(); if (A.modalOpen()) A.dismiss(); if (A.view()) A.ctl.view=false;
  const R=+m.r||0, q=A.plaza; if (R){ A.setBound(spec?null:{x:q.x,z:q.z,r:R}); tgWall(q,R); }
  if (m.k==='hide'){ try{ TG.dec=A.decoys(m.t0,R); }catch(e){ console.error(e); TG.dec=null; } }   // 가짜 물건: 시작 시각이 같으면 모두 같은 자리
  if (!spec){ const s=TG.role==='it'&&TG.st!=='late'?A.freeSpot(q.x,q.z+8,0,4):A.freeSpot(q.x,q.z,m.k==='ice'?11:8,Math.min(R?R-4:22,22)); A.spawnAt(s.x,s.z,Math.atan2(s.x-q.x,s.z-q.z)); }
  const L=(p,ev,cb)=>{ const r=fbDb.ref(`village/${c}/g/${p}`); r.on(ev,cb,()=>{}); TG.refs.push([r,ev,cb]); };
  L('s','child_added',tgOnS); L('s','child_changed',tgOnS); L('c','child_added',tgOnC); L('c','child_changed',tgOnC);
  if (!spec) tgSave(); tgUI(true); try{ SFX.wave(); }catch(e){}
  if (m.k==='hide'&&!spec) setTimeout(()=>{ if (TG.on&&TG.k0===key&&!TG.done) vlToast(matchMedia('(pointer:coarse)').matches?'🧗 벽 쪽으로 가면서 ‘점프’를 누르면 벽을 타고 올라가요':'🧗 벽 쪽으로 가면서 스페이스를 누르면 벽을 타고 올라가요'); },4200);
}
function tgDecOff(){ if (TG.dec){ try{ TG.dec.off(); }catch(e){ console.error(e); } TG.dec=null; } (TG.marks||[]).forEach(o=>{ if (o.parent) o.parent.remove(o); o.material.dispose(); }); TG.marks=[]; tgSparkOff(); }
function tgQuit(){   // 화면 · 모습을 모두 되돌려요
  TG.refs.forEach(([r,ev,cb])=>{ try{ r.off(ev,cb); }catch(e){} }); TG.refs=[]; TG.on=false; TG.role=''; TG.st='ok'; TG.ex=''; TG.stun=0; TG.done=null; TG.s={};
  tgDecOff(); if (NL.api){ NL.api.setBound(null); NL.api.setBodies([]); } if (TG.wall){ if (TG.wall.parent) TG.wall.parent.remove(TG.wall); TG.wall.geometry.dispose(); TG.wall=null; }
  tgMine(); for (const u in NL.rp) if (NL.rp[u]) tgDecor(NL.rp[u]); ['#tgHud','#tgProps','#tgFind','#tgBlind','#tgEnd','#tgCount','#tgEdge'].forEach(s=>{ const e=$(s); if (e) e.hidden=true; }); document.body.classList.remove('tgon');
}
function tgFinish(w){
  if (!TG.on||TG.done) return; TG.done={w}; TG.stun=0; NL.api.setBound(null); if (TG.wall) TG.wall.visible=false; tgDecOff();
  if (isAdmin&&TG.meta&&TG.meta.st==='run'&&w!=='stop'){ fbDb.ref(`village/${NL.cid}/g/meta/w`).set(w).catch(()=>{}); fbDb.ref(`village/${NL.cid}/g/meta/st`).set('end').catch(()=>{}); }
  tgMine(); tgUI(true); tgEndShow(w); try{ SFX.cheer(); }catch(e){}
}
/* 빛나는 울타리: 이 안에서만 놀아요 */
function tgWall(q,r){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,7,96,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(0x35d6c0).convertSRGBToLinear(),map:noeulBeamTex(),transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));
  m.position.set(q.x,NL.api.groundY(q.x,q.z)+2.6,q.z); m.renderOrder=4; NL.api.scene.add(m); TG.wall=m;
}

const tgDy=R=>Math.abs((R.y==null?NL.api.groundY(R.x,R.z):R.y)-NL.api.pos().y);   // 나와의 높이 차이
/* 변신한 채 가만히 있는 친구는 진짜 물건처럼 부딪혀요 (덤불은 진짜처럼 지나갈 수 있어요) */
function tgBodies(){ const L=[]; if (!TG.on||TG.done||TG.kind!=='hide'||TG.role==='spec') return L; for (const u in NL.rp){ const R=NL.rp[u]; if (!R||!R.st||R.st.an) continue; const v=tgOf(u), q=v.role==='run'&&v.ex&&NL.api.PROP_R[v.ex]; if (q) L.push({x:R.x,z:R.z,r:q[0],h:q[1],y:R.y==null?NL.api.groundY(R.x,R.z):R.y}); } return L; }

/* ---------- 소식 받기 ---------- */
function tgOnS(s){
  const u=s.key, v=tgDec(s.val()); if (!v||u===myUid()) return; const o=tgOf(u), had=!!TG.s[u]; TG.s[u]=v; if (v.k!==TG.k0||!TG.on||TG.done) return;
  const now=performance.now(), mine=TG.mine[u]&&now-TG.mine[u].t<4000?TG.mine[u].k:'', n=tgName(u);
  if (TG.kind==='ice'&&v.role==='run'&&o.st!==v.st&&(had||v.st==='ice')){
    if (v.st==='ice'){ tgFeed(`🧊 ${n} 얼었어요`); if (mine==='f'){ TG.sc++; tgSave(); vlToast(`🧊 ${n} 얼렸어요!`); } }
    else { TG.safeU[u]=now+2500; tgFeed(`💧 ${n} 풀렸어요`); if (mine==='u'){ TG.sc++; tgSave(); vlToast(`💧 ${n} 구했어요!`); try{ SFX.correct(); }catch(e){} } }
    if (mine) delete TG.mine[u]; }
  if (TG.kind==='hide'&&o.role==='run'&&v.role==='it'){ tgFeed(`🔍 ${n} 찾았어요 · 이제 술래 편`); if (mine==='c'){ TG.sc++; tgSave(); vlToast(`🔍 찾았다! ${n}`); try{ SFX.correct(); }catch(e){} delete TG.mine[u]; } }
}
function tgOnC(s){
  const from=s.key, a=String(s.val()||'').split('|'), me=myUid(); if (from===me||a[0]!==TG.k0||a[3]!==me||!TG.on||TG.done||tgPhase()!=='play') return;
  const R=NL.rp[from], F=tgOf(from); if (R&&Math.hypot(R.x-P.x,R.z-P.z)>7) return; const now=performance.now(), n=tgName(from);
  if (a[2]==='f'&&TG.kind==='ice'&&TG.role==='run'&&TG.st==='ok'&&now>TG.safe&&F.role==='it'){ TG.st='ice'; NL.api.stop(); tgSave(); tgMine(); vlToast(`🧊 ${n}에게 잡혀 얼었어요! 친구가 닿으면 풀려요`); try{ SFX.wrong(); }catch(e){} }
  else if (a[2]==='u'&&TG.kind==='ice'&&TG.st==='ice'&&F.role==='run'){ TG.st='ok'; TG.safe=now+2500; tgSave(); tgMine(); vlToast(`💧 ${n} 덕분에 풀렸어요! 달려요`); try{ SFX.correct(); }catch(e){} }
  else if (a[2]==='c'&&TG.kind==='hide'&&TG.role==='run'&&F.role==='it'){ TG.role='it'; TG.st='late'; TG.ex=''; TG.sc=0; tgSave(); tgMine(); tgUI(true); vlToast(`🔍 ${n}에게 들켰어요! 이제 술래 편이에요`); try{ SFX.wrong(); }catch(e){} }
}

/* ---------- 매 프레임 (noeulFrame이 불러요) ---------- */
function tgTick(dt){
  const m=TG.meta, ph0=tgPhaseOf(m), key=ph0&&NL.cid===TG.cid&&NL.cid?tgKey0(m.t0):'';
  if (key&&key!==TG.k0&&!TG.starting&&ph0!=='over'){ tgBegin(m,key); return; }
  if (!TG.on) return;
  if (!m||m.st==='open'){ tgQuit(); TG.k0=''; return; }
  if (!TG.done&&m.st==='end') tgFinish(m.w||'stop');
  const ph=tgPhase(); if (ph==='over') tgFinish('run');
  TG.stun=Math.max(0,TG.stun-dt); if (TG.stunK&&!TG.stun){ TG.stunK=0; TG.hud=''; }
  if (ph==='play') tgPlay(dt);
  if (TG.wall) TG.wall.material.opacity=.55+.25*Math.sin(performance.now()/600);
  tgMine(); if (TG.ex) tgShade(TG,P.x,P.z); tgSparkTick(); tgUI(false);
}
function tgPlay(dt){
  const now=performance.now(), A=NL.api;
  if (TG.kind==='ice'&&TG.role!=='spec'&&TG.st==='ok') for (const u in NL.rp){ const R=NL.rp[u]; if (!R||!R.st||TG.pend[u]>now) continue; const v=tgOf(u); if (v.role!=='run') continue; const d=Math.hypot(R.x-P.x,R.z-P.z)+Math.max(0,tgDy(R)-1.9);
    if (TG.role==='it'){ if (v.st==='ok'&&d<1.3&&!(TG.safeU[u]>now)&&tgClaim('f',u)){ try{ SFX.hit(); }catch(e){} } }
    else if (v.st==='ice'){ if (d<1.55){ TG.hold[u]=(TG.hold[u]||0)+dt; if (TG.hold[u]>.35&&tgClaim('u',u)) TG.hold[u]=0; } else TG.hold[u]=0; } }
  // 힌트: 시작하고 45초 뒤부터 30초마다, 숨은 친구 자리에 빛기둥이 서요 (술래 · 구경하는 선생님에게 보여요)
  if (TG.kind==='hide'){ const h=Math.floor((tgT()-TG.meta.prep-15)/30); if (h>TG.hintN){ TG.hintN=h; if (h>=1&&TG.role!=='run'){ tgSparkOff(); vlToast('✨ 숨은 친구들 자리에 빛기둥이 섰어요! 얼른 둘러봐요'); try{ SFX.correct(); }catch(e){} for (const u in NL.rp){ const R=NL.rp[u]; if (R&&R.st&&tgOf(u).role==='run') tgSpark(R.x,R.y==null?NL.api.groundY(R.x,R.z):R.y,R.z,u); } } else if (h>=1){ tgSparkOff(); const q=NL.api.pos(); tgSpark(q.x,q.y,q.z,''); try{ SFX.zap(); }catch(e){} vlToast('✨ 술래에게 내 자리가 4초 동안 보여요! 들키기 전에 옮길까요?'); } } }
  if ((TG.chkT-=dt)>0) return; TG.chkT=.5;
  const L=[...(TG.role==='spec'?[]:[myUid()]),...Object.keys(NL.rp).filter(u=>NL.rp[u]&&NL.rp[u].st)].map(tgOf), run=L.filter(v=>v.role==='run'), it=L.filter(v=>v.role==='it');
  const end=TG.kind==='ice'?(run.length&&it.length&&run.every(v=>v.st==='ice')?'it':''):(!run.length&&it.length&&tgT()>TG.meta.prep+2?'it':''), gone=!it.length&&run.length?'run':'';
  if (end||gone){ TG.endT+=.5; if (TG.endT>=(end?1:6)) tgFinish(end||gone); } else TG.endT=0;
}
/* 힌트: 숨은 친구 자리에 노란 빛기둥이 4초 동안 서요. 벽 뒤에서도 보이고, 화면 밖이면 가장자리에 ✨로 방향을 알려 줘요 */
const TG_HINT=4;
function tgHintTex(){ if (TG.hintT) return TG.hintT; const c=document.createElement('canvas'); c.width=32; c.height=128; const g=c.getContext('2d'), v=g.createLinearGradient(0,0,0,128); v.addColorStop(0,'rgba(255,255,255,0)'); v.addColorStop(.35,'rgba(255,255,255,.55)'); v.addColorStop(1,'rgba(255,255,255,1)'); g.fillStyle=v; g.fillRect(0,0,32,128); return TG.hintT=new THREE.CanvasTexture(c); }
function tgSpark(x,y,z,u){
  const M=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).convertSRGBToLinear(),map:tgHintTex(),transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}), G=TG.hintG||(TG.hintG=new THREE.CylinderGeometry(1,1,1,20,1,true).translate(0,.5,0));
  const g=new THREE.Group(), a=new THREE.Mesh(G,M('#ffb300')), b=new THREE.Mesh(G,M('#fff6c2')), e=new THREE.Sprite(new THREE.SpriteMaterial({map:tgEmo('✨'),transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false})); a.renderOrder=9; b.renderOrder=10; e.renderOrder=11; g.add(a,b,e); g.position.set(x,y-.05,z); NL.api.scene.add(g);
  (TG.hints=TG.hints||[]).push({g,a,b,e,u,t:performance.now()});
}
function tgSparkOff(){ (TG.hints||[]).forEach(h=>{ if (h.g.parent) h.g.parent.remove(h.g); [h.a,h.b,h.e].forEach(o=>o.material.dispose()); if (h.d) h.d.remove(); }); TG.hints=[]; }
function tgSparkTick(){
  const L=TG.hints; if (!L||!L.length) return; const now=performance.now(), box=tgEl('tgEdge','tg-edge'), v=new THREE.Vector3(); box.hidden=false; let alive=false;
  for (const h of L){ const k=(now-h.t)/1000/TG_HINT; if (k>=1){ h.g.visible=false; if (h.d) h.d.hidden=true; continue; } alive=true;
    const R=h.u&&NL.rp[h.u]; if (R&&R.st) h.g.position.set(R.x,(R.y==null?h.g.position.y:R.y)-.05,R.z);
    const d=camera.position.distanceTo(h.g.position), up=Math.min(1,k*7), op=Math.min(1,(1-k)*3)*(.78+.22*Math.sin(now/90))*Math.max(.12,Math.min(1,(d-2)/6)), w=Math.max(.34,d*.011), H=(9+d*.12)*up;
    h.a.scale.set(w*1.9,H,w*1.9); h.b.scale.set(w*.8,H*.92,w*.8); h.a.material.opacity=op*.62; h.b.material.opacity=op*.95; h.e.material.opacity=op; h.e.position.y=1.7+Math.max(.6,d*.03); h.e.scale.setScalar(Math.max(1.3,d*.055)*(1+.18*Math.sin(now/110)));
    // 화면 밖이면 가장자리 표시
    v.copy(h.g.position); v.y+=1.5; v.project(camera); const off=v.z>1||Math.abs(v.x)>.96||Math.abs(v.y)>.94; if (off&&!h.d){ h.d=document.createElement('i'); h.d.textContent='✨'; box.appendChild(h.d); }
    if (h.d){ h.d.hidden=!off; if (off){ let x=v.x, y=v.y; if (v.z>1){ x=-x; y=-y; } const m=Math.max(Math.abs(x)/.9,Math.abs(y)/.7,1e-3); if (v.z>1||m>1){ x/=m; y/=m; } h.d.style.left=(50+x*50).toFixed(1)+'%'; h.d.style.top=(50-y*50).toFixed(1)+'%'; } } }
  if (!alive) tgSparkOff();
}
/* 술래가 살펴보기: 바로 앞 물건이 친구면 찾은 것, 아니면 잠깐 멈춰요 (아무거나 막 누르지 않게) */
function tgFind(){
  if (tgPhase()!=='play'||TG.kind!=='hide'||TG.role!=='it'||TG.stun>0) return; let best=null, bd=2.5;
  for (const u in NL.rp){ const R=NL.rp[u]; if (!R||!R.st||tgOf(u).role!=='run'||tgDy(R)>2.1) continue; const dx=R.x-P.x, dz=R.z-P.z, d=Math.hypot(dx,dz); if (d<bd&&(d<1.15||(dx*P.fx+dz*P.fz)/d>.25)){ bd=d; best=u; } }
  if (best){ if (tgClaim('c',best)){ try{ SFX.hit(); }catch(e){} } return; }
  // 확인해 본 가짜 물건에는 나만 보이는 ✖를 달아요 (같은 걸 또 찌르지 않게)
  let dc=null, dd=2.6; if (TG.dec) for (const q of TG.dec.list){ const dx=q.x-P.x, dz=q.z-P.z, d=Math.hypot(dx,dz); if (!q.seen&&d<dd&&Math.abs(q.y-NL.api.pos().y)<2.1&&(dx*P.fx+dz*P.fz)/(d||1)>.25){ dd=d; dc=q; } }
  if (dc){ dc.seen=true; const o=new THREE.Sprite(new THREE.SpriteMaterial({map:tgEmo('❌'),transparent:true,depthWrite:false,fog:false,toneMapped:false})); o.position.set(dc.x,dc.y+1.55,dc.z); o.scale.setScalar(.42); o.renderOrder=8; NL.api.scene.add(o); TG.marks.push(o); }
  TG.stun=2.2; TG.stunK=1; TG.hud=''; NL.api.stop(); vlToast(dc?'🙅 진짜 물건이에요! 2초 동안 멈춰요':'🙅 아무도 없어요! 2초 동안 멈춰요'); try{ SFX.wrong(); }catch(e){}
}
function tgBe(k){   // 변신 · 풀기 (숨는 친구만)
  const p=tgPhase(); if (TG.kind!=='hide'||TG.role!=='run'||(p!=='prep'&&p!=='play')) return; const now=performance.now(); if (now<TG.swapT) return; TG.swapT=now+500;
  TG.ex=TG.ex===k?'':k; tgSave(); tgMine(); TG.hud=''; try{ SFX.card(); }catch(e){}
}
function tgKey(e){
  if (!TG.on||TG.done) return false; const p=tgPhase();
  if (tgLock()&&/^Key[RVTGJ]$/.test(e.code)&&!(e.code==='KeyG'&&!TG.ex&&TG.st!=='ice')){ if (e.code!=='KeyG') vlToast('🏃 놀이가 끝난 뒤에 쓸 수 있어요'); return true; }
  if (TG.kind==='hide'&&TG.role==='it'&&(e.code==='KeyF'||e.code==='KeyE')){ tgFind(); return true; }
  const n=/^Digit([1-8])$/.exec(e.code); if (n&&TG.kind==='hide'&&TG.role==='run'){ tgBe(Object.keys(TG_PROP)[+n[1]-1]); return true; }
  return false;
}

/* ---------- 모습: 얼음 · 변신 · 술래 표시 ---------- */
const TG_EMO={};
function tgEmo(c){ if (TG_EMO[c]) return TG_EMO[c]; const cv=document.createElement('canvas'); cv.width=cv.height=128; const g=cv.getContext('2d'); g.font='96px "Segoe UI Emoji","Noto Color Emoji","Apple Color Emoji",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(c,64,70); const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return TG_EMO[c]=t; }
function tgProp(k,v){ const q=k+v; if (!TG.proto[q]) TG.proto[q]=NL.api.disguise(k,v); return TG.proto[q].clone(true); }
function tgVar(u){ let h=7; const t=String(u)+TG.k0; for (let i=0;i<t.length;i++) h=(h*31+t.charCodeAt(i))%9973; return h%4; }   // 사람마다 · 판마다 크기와 색이 조금씩 달라요
function tgIce(){ const g=new THREE.Group(), M=TG.iceM||(TG.iceM=new THREE.MeshPhongMaterial({color:0x9fdcff,emissive:0x1c5f8c,specular:0xffffff,shininess:90,transparent:true,opacity:.52,depthWrite:false,flatShading:true})), put=(r,h,x,z,a)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.72,r,h,6),M); m.position.set(x,h/2,z); m.rotation.y=a; m.renderOrder=6; g.add(m); };
  put(.72,2.05,0,0,.3); put(.3,.8,.62,.3,.9); put(.26,.62,-.6,.38,.2); put(.28,.7,.1,-.7,1.4); return g; }
function tgMark(own,kind){ const g=new THREE.Group(), s=own?new THREE.Object3D():new THREE.Sprite(new THREE.SpriteMaterial({map:tgEmo(kind==='ice'?'👹':'🔍'),transparent:true,depthWrite:false,fog:false,toneMapped:false})); s.position.y=2.75; s.scale.setScalar(.62); s.renderOrder=9; g.add(s);
  const r=new THREE.Mesh(TG.ringG||(TG.ringG=new THREE.RingGeometry(.52,.72,36)),TG.ringM||(TG.ringM=new THREE.MeshBasicMaterial({color:new THREE.Color(0xff3b2f).convertSRGBToLinear(),transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}))); r.rotation.x=-Math.PI/2; r.position.y=.07; r.renderOrder=3; g.add(r); return g; }
function tgLook(v){ if (!TG.on||TG.done) return ''; return v.role==='it'?'it':TG.kind==='ice'?(v.st==='ice'?'ice':''):v.ex?'p:'+v.ex:'hid'; }
function tgWear(k,u){ const own=u===myUid(); return k==='it'?tgMark(own,TG.kind):k==='ice'?tgIce():k.startsWith('p:')?tgProp(k.slice(2),tgVar(u)):null; }   // 내 머리 위에는 술래 그림을 띄우지 않아요 (시야를 가려서) · 발밑 빨간 고리만
/* 변신한 물건의 그림자: 진짜 물건처럼 땅에 그림자가 지게, 옮겨 갔으면 큰 그림자를 다시 그려요 (0.5초에 한 번까지) */
function tgShade(o,x,z){ const now=performance.now(); if (now<(TG.shT||0)||Math.hypot(x-(o.shx==null?1e9:o.shx),z-(o.shz||0))<.25) return; TG.shT=now+500; o.shx=x; o.shz=z; NL.api.shade(); }
/* 친구 (noeulRemoteTick이 불러요) */
function tgDecor(R){
  const v=tgOf(R.u), k=tgLook(v), key=k+(TG.on&&!TG.done?'|'+TG.kind+TG.role:''); if (R.tgO&&k.startsWith('p:')){ R.tgO.rotation.y=R.f; tgShade(R,R.x,R.z); }
  if (key===(R.tgK||'')) return; R.tgK=key; if (R.tgO){ R.g.remove(R.tgO); R.tgO=null; }
  const prop=k.startsWith('p:'); R.shx=null; NL.api.shade(); if (R.g.userData.blob) R.g.userData.blob.visible=!prop; R.ice=k==='ice'; R.ch.root.visible=!prop; R.ch.tgHide=prop; R.tgO=tgWear(k,R.u); if (R.tgO){ if (prop) R.tgO.rotation.y=R.f; R.g.add(R.tgO); }
  // 이름표: 술래에게는 숨은 친구 이름이 안 보여요 · 구경하는 선생님께는 다 보여요
  R.tag.visible=!(TG.on&&!TG.done&&TG.kind==='hide'&&v.role==='run'&&TG.role!=='spec'&&(TG.role==='it'||prop));
}
/* 나 */
function tgMine(){
  if (!knight||typeof pg==='undefined') return; const k=TG.role==='spec'||!TG.on?'':tgLook({role:TG.role,st:TG.st,ex:TG.ex}), key=k+'|'+knight.root.uuid; if (key===TG.meK) return; TG.meK=key;
  if (TG.meO){ pg.remove(TG.meO); TG.meO=null; } const prop=k.startsWith('p:'); TG.shx=null; if (NL.api) NL.api.shade(); if (pg.userData.nlBlob) pg.userData.nlBlob.visible=!prop&&NL.on; knight.root.visible=!prop; knight.tgHide=prop; const o=tgWear(k,myUid()); if (o){ pg.add(o); TG.meO=o; }
}
/* 미니맵에 친구 점을 찍을까요? (숨바꼭질에서는 숨은 친구도 술래도 안 보여요 · 술래끼리는 보여요) */
function tgDot(u){ if (!TG.on||TG.done) return '#4ade80'; const v=tgOf(u); if (TG.kind==='ice') return v.role==='it'?'#ff5a4a':v.st==='ice'?'#8fd8ff':'#4ade80'; if (TG.role==='spec') return v.role==='it'?'#ff5a4a':'#4ade80'; return v.role==='it'&&TG.role==='it'?'#ff5a4a':''; }

/* ---------- 화면 ---------- */
function tgEl(id,cls,par){ let e=$('#'+id); if (!e){ e=document.createElement('div'); e.id=id; e.className=cls; e.hidden=true; (par||document.body).appendChild(e); } return e; }
function tgClock(s){ s=Math.max(0,Math.ceil(s)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; }
function tgUI(){
  const H=tgEl('tgHud','tg-hud'), Pp=tgEl('tgProps','tg-props'), F=tgEl('tgFind','tg-find'), B=tgEl('tgBlind','tg-blind'), C=tgEl('tgCount','tg-count'), ph=tgPhase(), m=TG.meta;
  document.body.classList.toggle('tgon',tgLock()); if (!TG.on||!m||ph==='done'){ [H,Pp,F,B,C].forEach(e=>e.hidden=true); return; }
  const t=tgT(), left=ph==='count'?-t:ph==='prep'?m.prep-t:m.prep+m.len-t, K=TG_KIND[m.k], L=[...(TG.role==='spec'?[]:[myUid()]),...Object.keys(NL.rp)].map(tgOf), run=L.filter(v=>v.role==='run'), ice=run.filter(v=>v.st==='ice').length, touch=matchMedia('(pointer:coarse)').matches;
  let me='', tip='';
  if (TG.role==='spec'){ me='👀 구경 중'; tip=ph==='prep'?(m.k==='hide'?'숨는 시간이에요':'곧 술래가 출발해요'):''; }
  else if (m.k==='ice'){ if (TG.role==='it'){ me='👹 나는 술래'; tip=ph==='play'?'친구에게 닿으면 얼어요!':`${Math.ceil(left)}초 뒤 출발해요`; } else if (TG.st==='ice'){ me='🧊 얼었어요'; tip='친구가 다가와 닿으면 풀려요'; } else { me='🏃 도망쳐요'; tip=ph==='play'?(ice?'얼어 있는 친구에게 닿아 구해 줘요':'빨간 고리가 있는 술래를 피해요'):'술래가 출발하기 전에 멀리 도망가요!'; } }
  else if (TG.role==='it'){ me=TG.st==='late'?'🔍 술래 편이 됐어요':'🔍 나는 술래'; tip=TG.stun>0?'멈춤! 잠깐 기다려요':touch?'수상한 물건 앞에서 ‘찾기’를 눌러요':'수상한 물건 앞에서 F'; }
  else { me=TG.ex?`${TG_PROP[TG.ex][0]} ${TG_PROP[TG.ex][1]}${/[통분단]$/.test(TG_PROP[TG.ex][1])?'으로':'로'} 변신 중`:'🙈 숨어요!'; tip=TG.ex?'가만히 있으면 안 들켜요 · 움직이면 느려요':touch?'아래에서 변신할 물건을 골라요':'아래 물건을 누르거나 숫자 1~8로 변신해요'; }
  // 역할 안내(나는 술래 …)는 바뀌었을 때 5초만 보여 주고 접어요. 멈춤 · 얼음 · 출발 전처럼 꼭 알아야 할 때만 남겨요
  const mk=[ph,TG.role,TG.st,TG.ex].join(); if (mk!==TG.meKey){ TG.meKey=mk; TG.meAt=performance.now(); } const fold=performance.now()-TG.meAt>5000&&!(TG.stun>0)&&TG.st!=='ice'&&ph==='play'||TG.role==='spec'&&ph==='play';
  const html=`<div class="t"><b>${K.e} ${K.n}</b><strong class="${left<=20&&ph==='play'?'hot':''}">${tgClock(left)}</strong><span>${m.k==='ice'?`🏃 ${run.length-ice} · 🧊 ${ice}`:`🙈 숨은 친구 ${run.length}`}</span></div><div class="m${fold?' off':''}"><b>${me}</b>${tip?`<span>${tip}</span>`:''}</div>`;
  if (html!==TG.hud){ const m0=H.querySelector('.m'), o=m0&&TG.hudT; TG.hud=html; const q=document.createElement('div'); q.innerHTML=html; if (o&&H.children.length===2){ if (H.children[0].innerHTML!==q.children[0].innerHTML) H.children[0].innerHTML=q.children[0].innerHTML; if (m0.innerHTML!==q.children[1].innerHTML) m0.innerHTML=q.children[1].innerHTML; m0.className=q.children[1].className; } else H.innerHTML=html; TG.hudT=true; } H.hidden=false;
  const hid=m.k==='hide'&&TG.role==='run'&&(ph==='prep'||ph==='play'); if (hid&&Pp.dataset.k!==TG.k0+TG.ex){ Pp.dataset.k=TG.k0+TG.ex; Pp.innerHTML=Object.entries(TG_PROP).map(([k,[e,n]],i)=>`<button data-p="${k}" aria-pressed="${TG.ex===k}"><i>${e}</i><small><em>${i+1} </em>${n}</small></button>`).join(''); }
  Pp.hidden=!hid; const fd=m.k==='hide'&&TG.role==='it'&&ph==='play'; if (fd&&!F.firstChild) F.innerHTML='<button>🔍 찾기 <kbd>F</kbd></button>'; F.hidden=!fd; F.classList.toggle('off',TG.stun>0);
  const blind=m.k==='hide'&&TG.role==='it'&&ph==='prep', bt=blind?`<div><i>🙈</i><b>눈을 감고 세는 중…</b><strong>${Math.ceil(left)}</strong><span>친구들이 숨고 있어요. 끝나면 찾으러 가요!</span></div>`:''; if (blind&&B._h!==bt){ B._h=bt; B.innerHTML=bt; } B.hidden=!blind;
  const ct=ph==='count'?`<b>${Math.max(1,Math.ceil(left))}</b><span>${K.e} ${K.n} 시작! · ${TG.role==='it'?'내가 술래예요':TG.role==='spec'?'구경해요':m.k==='ice'?'도망갈 준비':'숨을 준비'}</span>`:''; if (ct&&C._h!==ct){ C._h=ct; C.innerHTML=ct; } C.hidden=!ct;
}
function tgFeed(t){ const b=tgEl('tgFeed','tg-feed'); b.hidden=false; const d=document.createElement('div'); d.textContent=t; b.appendChild(d); while (b.children.length>4) b.firstChild.remove(); setTimeout(()=>d.remove(),5000); }
function tgEndShow(w){
  const E=tgEl('tgEnd','tg-end'), K=TG_KIND[TG.kind], me=myUid(), all=[...(TG.role==='spec'?[]:[me]),...Object.keys(NL.rp)].map(u=>({u,n:u===me?myName():tgName(u),tc:u===me?!STUDENT&&isAdmin:!!(NL.pi[u]&&+NL.pi[u].tc===1),it0:!!(TG.meta&&TG.meta.it&&TG.meta.it[u]),...tgOf(u)})), S=all.filter(p=>!p.tc);   // 선생님은 순위에서 빼요
  const top=(L,f)=>L.filter(p=>p.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,3).map((p,i)=>`<li${p.u===me?' class="me"':''}><b>${['🥇','🥈','🥉'][i]}</b><span>${esc(p.n)}</span><em>${f(p.sc)}</em></li>`).join('');
  const it=S.filter(p=>p.role==='it'), run=S.filter(p=>p.role==='run'), alive=run.filter(p=>p.st!=='ice'), names=L=>L.slice(0,12).map(p=>esc(p.n)).join(', ')+(L.length>12?` 외 ${L.length-12}명`:'');
  const box=(t,h)=>h?`<section><h4>${t}</h4>${h}</section>`:'';
  E.innerHTML=`<div class="card"><h3>${w==='stop'?`${K.e} ${K.n} 끝!`:w==='it'?(TG.kind==='ice'?'👹 술래 팀 승리!':'🔍 술래 팀 승리!'):(TG.kind==='ice'?'🏃 도망 팀 승리!':'🙈 숨은 팀 승리!')}</h3>`
    +(TG.kind==='ice'?box('👹 많이 얼린 술래',top(it,s=>s+'번')&&`<ol>${top(it,s=>s+'번')}</ol>`)+box('💧 친구를 많이 구한 사람',top(run,s=>s+'번')&&`<ol>${top(run,s=>s+'번')}</ol>`)+box('🏃 끝까지 안 얼어붙은 친구',alive.length&&`<p>${names(alive)}</p>`)
      :box('🔍 많이 찾은 사람',top(it,s=>s+'명')&&`<ol>${top(it,s=>s+'명')}</ol>`)+box('🙈 끝까지 안 들킨 친구',run.length&&`<p>${names(run)}</p>`))
    +`<button>확인</button></div>`; E.hidden=false; clearTimeout(TG.endTo); TG.endTo=setTimeout(()=>{ E.hidden=true; },20000);
}
document.addEventListener('click',e=>{ const p=e.target.closest('#tgProps [data-p]'); if (p){ tgBe(p.dataset.p); p.blur(); return; } const f=e.target.closest('#tgFind button'); if (f){ tgFind(); f.blur(); return; } if (e.target.closest('#tgEnd button')) $('#tgEnd').hidden=true; });
$('#tgBtn')&&$('#tgBtn').addEventListener('click',()=>{ if (tgOpen()) villageJoin(); });

/* ---------- 선생님 조작판 (마을 안에서) ---------- */
let TG_HOST=null;
function tgPanel(on){
  if (!isAdmin) return; const w=tgEl('tgPanel','tg-panel'); if (!TG_HOST){ w.innerHTML='<div class="card"><h3>🎈 마을 놀이<button aria-label="닫기">✕</button></h3><div></div></div>'; w.querySelector('h3 button').onclick=()=>tgPanel(false); w.addEventListener('click',e=>{ if (e.target===w) tgPanel(false); });
    TG_HOST=tagHost(w.querySelector('.card>div'),{db:()=>fbDb,cid:()=>NL.cid,now:tgNow,started:()=>tgPanel(false)}); }
  w.hidden=!on; if (on) TG_HOST.refresh(); else TG_HOST.off();
}
$('#nmPlay')&&$('#nmPlay').addEventListener('click',e=>{ e.stopPropagation(); tgPanel(true); });
