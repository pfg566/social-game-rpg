/* 사회 게임 RPG · 선생님 참여 (직접 참여 · 구경)
   선생님 계정으로 반을 골라 들어온 뒤, 수업 모드 · 발판 서바이벌 · 조별 점령전 · 보스 레이드 · 노을 마을에 들어갈 때
     직접 참여: 학생들과 똑같이 보이고 같이 해요 (번호가 0번이라 순위에서는 빠져요)
     구경만: 내 모습 · 점수 · 답을 하나도 보내지 않아서 학생에게 안 보여요. 날아다니거나 학생을 따라가며 봐요
   ※ 키 · 마우스를 다른 파일보다 먼저 받아야 해서 앞쪽에서 불러와요 */
const SPEC={want:'play',on:false,u:'',x:0,y:14,z:16,yaw:0,pitch:.55,dist:9,k:{},drag:null,t:0,look:null,bar:'',listT:0};
try{ SPEC.want=localStorage.getItem('gsd-tcrole')==='watch'?'watch':'play'; }catch(e){}
const specTeacher=()=>!!isAdmin&&!STUDENT;
/* 구경하는 동안 이 반 놀이 자리에 쓰는 것을 모두 막아요 (읽기만 돼요). 마을 놀이 시작 · 끝(g)은 조작판이 쓰니까 열어 둬요 */
function specMute(){
  if (!fbDb||fbDb.__spec) return; const orig=fbDb.ref.bind(fbDb), ok=()=>Promise.resolve(), no={remove:ok,cancel:ok,set:ok,update:ok}; fbDb.__spec=true;
  fbDb.ref=function(p){ const r=p===undefined?orig():orig(p); if (!SPEC.on||typeof p!=='string'||!/^(stage|live|tw|raid|village)\//.test(p)||/^village\/[^/]+\/g(\/meta|$)/.test(p)) return r;
    const m=Object.create(r); m.set=m.update=m.remove=m.transaction=ok; m.push=()=>Object.assign(Promise.resolve(),{key:'x'}); m.onDisconnect=()=>no; return m; };
}
/* 지금 모드에 있는 친구들: [{u,n,x,y,z}] */
function specList(){
  const out=[], add=(u,n,g)=>{ if (g&&g.visible!==false) out.push({u,n:n||'친구',x:g.position.x,y:Math.max(-3,g.position.y),z:g.position.z}); };
  if (MAPK==='village'&&NL.on){ for (const u in NL.rp){ const R=NL.rp[u]; if (R&&R.st) out.push({u,n:R.info.n||'친구',x:R.g.position.x,y:R.g.position.y,z:R.g.position.z}); } }
  else if (MAPK==='stage'){ for (const u in STG.av) add(u,(STG.names[u]||{}).n,STG.av[u].g); }
  else if (MAPK==='live'){ for (const u in LIVE.av) add(u,(LIVE.names[u]||{}).n,LIVE.av[u].g); }
  else if (MAPK==='teamwar'){ for (const u in TWC.rp){ const R=TWC.rp[u]; if (R&&R.st) add(u,R.info.n,R.g); } }
  else if (MAPK==='raid'){ for (const u in RAID.rp){ const R=RAID.rp[u]; if (R&&R.st) add(u,R.info.n,R.g); } }
  return out.sort((a,b)=>a.n.localeCompare(b.n,'ko')||(a.u<b.u?-1:1));
}
function specNext(d){ const L=specList(); if (!L.length){ SPEC.u=''; return; } const i=L.findIndex(p=>p.u===SPEC.u); SPEC.u=L[i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length].u; }
function specFree(){ if (!SPEC.u) return; SPEC.u=''; SPEC.x=camera.position.x; SPEC.y=camera.position.y; SPEC.z=camera.position.z; }
function specBegin(){ SPEC.on=true; SPEC.u=''; SPEC.k={}; SPEC.drag=null; SPEC.t=performance.now(); specMute(); const V=MAPK==='village'||VL.joining; Object.assign(SPEC,V?{x:3,y:9,z:32,yaw:0,pitch:.22,dist:8}:{x:0,y:17,z:19,yaw:0,pitch:.72,dist:11}); }
function specEnd(){ if (!SPEC.on) return; SPEC.on=false; pg.visible=true; document.body.classList.remove('spec'); const b=$('#specBar'); if (b) b.hidden=true; }
function specLeave(){
  if (MAPK==='village'){ villageLeave(); return; } if (MAPK==='live'){ liveLeave(); return; }
  try{ if (MAPK==='stage') stgEndUI(); else if (MAPK==='teamwar') twEndUI(); else if (MAPK==='raid') raidEndUI(); }catch(e){}
  W.state='end'; W.paused=true; try{ $('#homeBtn').click(); }catch(e){}
}
/* 그리기 바로 전: 카메라를 내가 정한 자리로 (renderFrame이 불러요) */
function specFrame(){
  if (W.state!=='play'){ specEnd(); return; }
  const now=performance.now(), dt=Math.min(.06,(now-SPEC.t)/1000); SPEC.t=now; const k=SPEC.k, p=SPEC.u?specList().find(q=>q.u===SPEC.u):null; if (SPEC.u&&!p&&now-(SPEC.lostT||now)>2500) specFree(); SPEC.lostT=p?0:(SPEC.lostT||now);
  document.body.classList.add('spec'); pg.visible=false; for (const S of [STG,LIVE]) if (S.mark) S.mark.visible=false; W.snapCam=false; const vil=MAPK==='village';
  const cy=Math.cos(SPEC.yaw), sy=Math.sin(SPEC.yaw), cp=Math.cos(SPEC.pitch), sp=Math.sin(SPEC.pitch);
  let fx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+joy.x, fz=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0)+joy.y; const up=(k.Space||k.KeyE?1:0)-(k.KeyC||k.KeyQ?1:0);
  if ((Math.hypot(fx,fz)>.2||up)&&SPEC.u){ specFree(); }
  if (p){ const T=SPEC.look||(SPEC.look=new THREE.Vector3(p.x,p.y+1.4,p.z)); if (T.distanceTo(new THREE.Vector3(p.x,p.y+1.4,p.z))>14) T.set(p.x,p.y+1.4,p.z); else T.lerp(new THREE.Vector3(p.x,p.y+1.4,p.z),Math.min(1,dt*8));
    camera.position.set(T.x+sy*cp*SPEC.dist,T.y+sp*SPEC.dist,T.z+cy*cp*SPEC.dist); if (vil) camera.position.y=Math.max(camera.position.y,NL.api.groundY(camera.position.x,camera.position.z)+.5); camera.lookAt(T); }
  else { SPEC.look=null; const v=(k.ShiftLeft||k.ShiftRight?26:11)*dt; SPEC.x+=(fx*cy+fz*sy)*v; SPEC.z+=(-fx*sy+fz*cy)*v; SPEC.y+=up*v*.8; const lim=vil?116:45; SPEC.x=Math.max(-lim,Math.min(lim,SPEC.x)); SPEC.z=Math.max(-lim,Math.min(lim,SPEC.z)); SPEC.y=Math.max(vil?NL.api.groundY(SPEC.x,SPEC.z)+1:1.2,Math.min(vil?60:42,SPEC.y));
    camera.position.set(SPEC.x,SPEC.y,SPEC.z); camera.lookAt(SPEC.x-sy*cp,SPEC.y-sp,SPEC.z-cy*cp); }
  camera.updateMatrixWorld(true);
  // 둘레 풍경 · 그림자가 보는 곳에 맞게: 보이지 않는 내 자리도 같이 옮겨요 (학생에게는 보내지 않아요)
  const gx=p?p.x:SPEC.x-sy*cp*8, gz=p?p.z:SPEC.z-cy*cp*8; if (vil) NL.api.ghost(gx,gz); else { P.x=gx; P.z=gz; }
  if (now-SPEC.listT>300){ SPEC.listT=now; const n=specList().length, h=(p?`<b>👀 ${esc(p.n)}</b> 따라가는 중`:'<b>🕊️ 자유롭게 보는 중</b>')+`<small>${matchMedia('(pointer:coarse)').matches?'화면을 끌어 둘러봐요':p?'끌기 시점 · 휠 거리 · WASD를 누르면 자유 시점':'WASD 이동 · E/C 위아래 · Shift 빠르게 · 끌기 시점'}</small>`; let b=$('#specBar');
    if (!b){ b=document.createElement('div'); b.id='specBar'; b.innerHTML='<button data-s="-1" title="이전 학생">◀</button><div></div><button data-s="1" title="다음 학생">▶</button><button data-s="free">자유 시점</button><button data-s="out">나가기</button>'; document.body.appendChild(b);
      b.addEventListener('click',e=>{ const t=e.target.closest('button'); if (!t) return; const s=t.dataset.s; if (s==='free') specFree(); else if (s==='out') specLeave(); else specNext(+s); t.blur(); }); }
    b.hidden=false; if (SPEC.bar!==h+n){ SPEC.bar=h+n; b.children[1].innerHTML=h; b.children[0].disabled=b.children[2].disabled=!n; } }
}
/* 키 · 마우스: 구경 중에는 여기서만 받아요 */
const specUi=e=>!!(e.target&&e.target.closest&&e.target.closest('input,textarea,select,button,.card,#nm-curtain,#tgPanel,#setPop'));
addEventListener('keydown',e=>{ if (!SPEC.on||W.state!=='play') return; if (e.target.closest&&e.target.closest('input,textarea,select')) return; if (MAPK==='village'&&NL.api&&NL.api.modalOpen()) return; if (/^(F\d+|Escape)$/.test(e.code)||e.ctrlKey||e.metaKey||e.altKey) return;
  e.stopImmediatePropagation(); if (e.code==='KeyM'&&MAPK==='village'){ NL.api.openMap(); return; } if (/^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); if (e.code==='Tab'){ if (!e.repeat) specNext(e.shiftKey?-1:1); return; } SPEC.k[e.code]=true; },true);
addEventListener('keyup',e=>{ delete SPEC.k[e.code]; },true); addEventListener('blur',()=>{ SPEC.k={}; SPEC.drag=null; });
const specPtr=e=>SPEC.on&&W.state==='play'&&e.target===renderer.domElement;
['mousedown','click','dblclick'].forEach(t=>addEventListener(t,e=>{ if (specPtr(e)) e.stopImmediatePropagation(); },true));
addEventListener('pointerdown',e=>{ if (!specPtr(e)) return; e.stopImmediatePropagation(); if (document.activeElement&&document.activeElement.blur) document.activeElement.blur(); SPEC.drag={id:e.pointerId,x:e.clientX,y:e.clientY}; },true);
addEventListener('pointermove',e=>{ const d=SPEC.drag; if (!SPEC.on||!d||d.id!==e.pointerId) return; e.stopImmediatePropagation(); SPEC.yaw-=(e.clientX-d.x)*.005; SPEC.pitch=Math.max(-.6,Math.min(1.45,SPEC.pitch+(e.clientY-d.y)*.004)); d.x=e.clientX; d.y=e.clientY; },true);
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{ if (SPEC.drag&&SPEC.drag.id===e.pointerId){ SPEC.drag=null; if (SPEC.on) e.stopImmediatePropagation(); } },true));
addEventListener('wheel',e=>{ if (!specPtr(e)) return; e.stopImmediatePropagation(); if (SPEC.u) SPEC.dist=Math.max(3,Math.min(26,SPEC.dist+Math.sign(e.deltaY)*1.1)); else { const v=Math.sign(e.deltaY)*1.6, cp=Math.cos(SPEC.pitch); SPEC.x+=Math.sin(SPEC.yaw)*cp*v; SPEC.y+=Math.sin(SPEC.pitch)*v; SPEC.z+=Math.cos(SPEC.yaw)*cp*v; } },{capture:true,passive:true});

/* 로비: 반 고르기 + 직접 참여 · 구경만 */
function specBox(){
  const b=$('#tcBox'); if (!b) return; const on=typeof isAdmin!=='undefined'&&specTeacher()&&W.state==='title'; b.hidden=!on; if (!on) return;
  const src=$('#pkCls'), sel=$('#tcCls'); if (sel._n!==src.innerHTML){ sel._n=src.innerHTML; sel.innerHTML=src.innerHTML; } if (document.activeElement!==sel&&sel.value!==src.value) sel.value=src.value;
  b.querySelectorAll('[data-r]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.r===SPEC.want)));
  const t=SPEC.want==='watch'?'👀 학생에게 안 보여요. 수업 모드나 마을에 들어가면 날아다니며 볼 수 있어요.':'🙋 학생들과 함께 보여요. 선생님 점수는 순위에 들어가지 않아요.', n=$('#tcNote'); if (n.textContent!==t) n.textContent=t;
}
addEventListener('DOMContentLoaded',()=>{
  const sel=$('#tcCls'); if (sel) sel.addEventListener('change',()=>{ const s=$('#pkCls'); s.value=sel.value; s.dispatchEvent(new Event('change',{bubbles:true})); });
  const b=$('#tcBox'); if (b) b.addEventListener('click',e=>{ const x=e.target.closest('[data-r]'); if (!x) return; SPEC.want=x.dataset.r; try{ localStorage.setItem('gsd-tcrole',SPEC.want); }catch(_){} specBox(); });
  setInterval(()=>{ try{ specBox(); }catch(e){} },700);
  // 시작할 때 구경인지 정하고, 그리기 직전에 카메라를 바꿔요
  const start=startGame; startGame=function(){ specEnd(); if (specTeacher()&&SPEC.want==='watch'&&(STG.joining||LIVE.joining||TWC.joining||RAID.joining||VL.joining)) specBegin(); return start.apply(this,arguments); };
  const draw=renderFrame; renderFrame=function(){ if (SPEC.on) specFrame(); draw(); };
  const end=endGame; endGame=function(){ if (SPEC.on){ specLeave(); return; } return end.apply(this,arguments); };
});
