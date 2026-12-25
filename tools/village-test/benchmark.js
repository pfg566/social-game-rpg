/* Offline only. The original villageFrame still updates and renders the real village. */
const vbtFrame = (() => {
  'use strict';
  const el = id => document.getElementById('vt-' + id);
  const WARM = 3000, SAMPLE = 15000;
  const scenes = [
    {n:1, pets:false, title:'나 혼자'},
    {n:25, pets:false, title:'25명'},
    {n:25, pets:true, title:'25명 + 펫 25마리'}
  ];
  const party = [], pets = new Map(), dialog = el('summary');
  let total = 25, fox = false, running = null, report = '', ready = false;
  let prev = 0, liveTime = 0, frames = 0, phaseStart = 0, lastUI = 0;
  let noticeUntil = 0;
  const controls = [['one',1],['half',13],['all',25]];
  const heroes = {
    lumi: {name:'루미', file:'models/p2/Lumi9.glb'},
    rsk: {name:'빨간 목도리 기사', file:'models/p2/RedScarfKnight5.glb'}
  };
  // Match villageReset's nominal height, excluding staff, hair tip and sword trail.
  const villageHeight = key => P2[key].vh || P2[key].h;
  const normalGuide = 'WASD 이동 · Shift 달리기 · 드래그 시점 · 휠 거리   /   이 기기에서만 실행';
  const quality = () => QUALITY[QCUR].label + ' · ' + canvas.width + ' × ' + canvas.height;

  function notice(text) {
    el('guide').textContent = text;
    noticeUntil = performance.now() + 4200;
  }
  function guide() {
    el('guide').textContent = running ? '자동 비교 중 · 이 탭과 창 크기를 유지해 주세요.' : normalGuide;
    noticeUntil = 0;
  }
  function clearInput() {
    Object.keys(keys).forEach(key => keys[key]=false);
    VL.drag=null; VL.run=false;
  }
  function home() {
    clearInput();
    Object.assign(P, {x:5.6,z:8.2,fx:0,fz:-1});
    Object.assign(VL, {dist:7.8,camD:null,pitch:.48,yaw:0,slow:1});
    pg.rotation.y = Math.PI;
    W.snapCam = true;
    canvas.focus({preventScroll:true});
  }

  // Four lanes in front of the entrance. Stagger the motions so the 24 students
  // take turns walking across the path and all stay in the default camera view.
  function point(i, seconds) {
    const row = Math.floor(i/6), col = i%6;
    const t = seconds * (1.27 + row*.068) + row*1.37 + .36*Math.sin(i*1.43);
    return {x: 5.6 + (col-2.5)*1.79 + 1.16*Math.sin(t) + .24*Math.sin(t*2+i),
            z: 5.45 - row*2.38 + .46*Math.cos(t*1.72+i*1.3)};
  }

  async function makeStudent(i) {
    const key = (i + Math.floor(i/6)) % 2 ? 'rsk' : 'lumi';
    const ch = makePlayerChar(key), g = new THREE.Group();
    g.add(ch.root);
    remoteLite(ch,g);
    await dressOwn(ch, DEFAULTS[ch.job]);
    const h = villageHeight(key);
    g.scale.setScalar(1.75/h);
    const tag = nameTag('학생 ' + String(i+1).padStart(2,'0'));
    tag.position.y = h + .36;
    tag.scale.set(1.48,.37,1);
    g.add(tag);
    ch.anim.setBase('walk', .8);
    ch.mixer.update((i*.107)%1);
    return {i, g, ch, queue:null, next:0, angle:Math.PI, speed:0};
  }

  function move(dt, now) {
    for (let i=0; i<total-1; ++i) {
      const a = party[i];
      if (now >= a.next || !a.queue) {
        // The live class sends tenths of a metre at most five times per second.
        const pos = point(i, (now-phaseStart)/1000);
        a.queue = netPush(a.queue, Math.round(pos.x*10)/10, Math.round(pos.z*10)/10);
        a.next = now+200;
      }
      const p = netSample(a.queue, now);
      const dx = p.x-a.g.position.x, dz = p.z-a.g.position.z;
      if (Math.abs(dx)+Math.abs(dz)>.0001) {
        const delta = Math.atan2(dx,dz)-a.angle;
        a.angle += Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1, dt*12);
      }
      a.g.position.set(p.x,0,p.z);
      a.ch.root.rotation.y = a.angle;
      const spec = P2[a.ch.pkey];
      const speed = Math.hypot(dx,dz) / Math.max(.001,dt);
      a.speed += (speed-a.speed)*Math.min(1,dt*7);
      // Hysteresis keeps Lumi from switching gait on every quantized position update.
      const run = a.speed > spec.walkRef * a.g.scale.x * (a.ch.anim.baseKey==='run' ? 1.45 : 1.85);
      const ref = (run ? spec.runRef : spec.walkRef) * a.g.scale.x;
      const gait = a.speed < .16 ? 'idle' : run ? 'run' : 'walk';
      setBaseSynced(a.ch.anim, gait, gait==='idle' ? 1 : Math.max(.3, Math.min(spec.runMax, a.speed/ref)));
      a.ch.mixer.update(dt);
    }
  }

  // Keep one rig per character and pet. Remove disabled rigs from the scene and
  // the pet update list, so 1-player measurements don't animate 24 invisible peers.
  function pet(ch,on) {
    let entry = pets.get(ch);
    if (on && !entry) {
      const root = attachPet(ch,'mfox');
      entry = PETS.find(p => p.R.g===root);
      if (!entry || !entry.R.model) throw Error('단풍 여우 모델을 확인해 주세요.');
      if (ch.noShadow) root.traverse(o => {if(o.isMesh) o.castShadow=false;});
      pets.set(ch,entry);
    }
    if (!entry) return;
    if (!on) {
      const at = PETS.indexOf(entry);
      if (at!==-1) PETS.splice(at,1);
      ch.root.remove(entry.R.g);
    } else {
      if (!entry.R.g.parent) {ch.root.add(entry.R.g); PETS.push(entry);}
      entry.st.pos = null;
      entry.st.still = entry.st.ov = 0;
    }
  }

  function chooseHero(key) {
    if (running || !heroes[key]) return;
    clearInput();
    pet(knight,false);
    JOB=P2[key].base;
    usePlayer(key);
    VL.ks=1.75/villageHeight(key);
    pg.scale.setScalar(VL.ks);
    for (const id of Object.keys(heroes)) el(id).setAttribute('aria-pressed',String(id===key));
    setScene(total,fox);
    canvas.focus({preventScroll:true});
  }

  function setScene(n, withPet) {
    total=n; fox=withPet;
    phaseStart=performance.now();
    for (const a of party) {
      const active = a.i<n-1;
      if (active) {
        if (!a.g.parent) scene.add(a.g);
        const pos=point(a.i,0);
        a.g.position.set(pos.x,0,pos.z);
        a.queue=null; a.angle=Math.PI; a.next=0; a.speed=0;
      } else if (a.g.parent) scene.remove(a.g);
      pet(a.ch, active && fox);
    }
    pet(knight,fox);
    controls.forEach(([id,m]) => el(id).setAttribute('aria-pressed',String(n===m)));
    el('fox').setAttribute('aria-pressed',String(fox));
    el('scene').textContent = (n===1 ? '나 혼자' : n+'명') + (fox ? ' + 펫 '+n+'마리' : '');
    el('info').textContent = quality() + (n>1 ? ' · 가상 '+(n-1)+'명' : '');
    el('cast').textContent = n===1 ? '가상 학생 없음' : '루미 '+((n-1)/2)+'명 · 빨간 목도리 기사 '+((n-1)/2)+'명';
    liveTime=frames=prev=0;
    el('current').textContent='–';
  }

  function startStep() {
    const step = scenes[running.index];
    home();
    setScene(step.n,step.pets);
    running.warmUntil = null;
    running.measureFrom = null;
    running.times=[];
    el('step').textContent=(running.index+1)+' / 3   ·   '+step.title;
    el('timer').textContent='준비 중';
    lastUI=0;
  }
  function start() {
    if (running || !ready || document.hidden) return;
    if (dialog.open) dialog.close();
    running = {index:0, rows:[], config:quality(), hero:heroes[knight.pkey].name, restore:[total,fox]};
    for (const id of Object.keys(heroes)) el(id).disabled=true;
    el('tools').hidden=true;
    el('timing').hidden=false;
    guide();
    startStep();
  }
  function stop(message) {
    if (!running) return;
    const [n,withPet]=running.restore;
    running=null;
    for (const id of Object.keys(heroes)) el(id).disabled=false;
    el('timing').hidden=true;
    el('tools').hidden=false;
    setScene(n,withPet);
    home();
    guide();
    if (message) notice(message);
  }
  function step(now) {
    const t=running;
    if (t.config!==quality()) {stop('화면 설정이 바뀌어 멈췄어요. 다시 시작해 주세요.'); return;}
    if (t.warmUntil===null) t.warmUntil=now+WARM;
    if (t.measureFrom===null && now>=t.warmUntil) {
      t.measureFrom=now;
      t.last=now;
    } else if (t.measureFrom!==null && now>t.last) {
      // Use unmodified requestAnimationFrame timestamps, never the game's capped dt.
      t.times.push(now-t.last);
      t.last=now;
      if (now-t.measureFrom>=SAMPLE) {
        const ms=now-t.measureFrom, sorted=[...t.times].sort((a,b)=>a-b);
        t.rows.push({title:scenes[t.index].title, ms, frames:sorted.length,
          fps:sorted.length*1000/ms, p95:sorted[Math.ceil(sorted.length*.95)-1],
          stalls:sorted.filter(v=>v>=100).length, longest:sorted[sorted.length-1]});
        if (++t.index<scenes.length) startStep();
        else {stop(); present(t);}
        return;
      }
    }
    if (now-lastUI<150) return;
    lastUI=now;
    const warm=t.measureFrom===null;
    const left=warm?t.warmUntil-now:SAMPLE-(now-t.measureFrom);
    el('timer').textContent=(warm?'준비 ':'측정 ') + Math.ceil(left/1000)+'초';
    const progress=t.index+(WARM+SAMPLE-left-(warm?SAMPLE:0))/(WARM+SAMPLE);
    el('track').style.width=100*progress/scenes.length+'%';
  }

  function advice(rows) {
    const ok = r => Math.round(r.fps*10)>=300 && Math.round(r.p95*10)<=400 && r.stalls===0;
    if (rows.some(r=>r.frames<10)) return '표본이 적습니다. 다른 프로그램을 닫고 가벼움으로 다시 측정해 보세요.';
    if (!ok(rows[0])) return '혼자 있을 때도 30 FPS 유지가 불안정해요. '+(QCUR==='low'?'충전기 연결과 브라우저 그래픽 가속을 확인해 보세요.':'화질을 가벼움으로 바꿔 다시 비교해 보세요.');
    if (!ok(rows[1])) return '25명일 때 화면 갱신이 불안정해요. '+(QCUR==='low'?'다른 학생의 모델이나 동작을 더 간소화하는 편이 좋아요.':'화질을 가벼움으로 바꿔 다시 비교해 보세요.');
    if (!ok(rows[2])) return '25명 장면은 목표를 충족했어요. 펫을 모두 표시할 때는 끊김이 있어 다른 학생의 펫을 줄이는 편이 좋아요.';
    return '이 설정에서는 세 장면 모두 화면 속도 목표를 충족했어요. 실제 수업 전에는 교실에서 통신 상태도 확인해 주세요.';
  }
  function present(t) {
    const summary=advice(t.rows);
    const info=t.config+' · '+(GPU_SHORT||'그래픽 장치 정보 없음');
    const models='내 캐릭터는 '+t.hero+' · 가상 학생은 루미 12명과 빨간 목도리 기사 12명';
    el('details').textContent=info+'\n'+models;
    el('rows').replaceChildren();
    for (const r of t.rows) {
      const tr=document.createElement('tr');
      for (const text of [r.title, r.fps.toFixed(1), r.p95.toFixed(1)+' ms', r.stalls+'회']) {
        const td=document.createElement('td'); td.textContent=text; tr.append(td);
      }
      el('rows').append(tr);
    }
    el('advice').textContent=summary;
    const lines=['노을 마을 · 25인 그래픽 성능 테스트',new Date().toLocaleString('ko-KR'),info,
      '그래픽 장치  '+(GPU_NAME||'알 수 없음'),'화면  '+innerWidth+' × '+innerHeight+'  /  기기 픽셀 비율 '+devicePixelRatio,
      '고정 시점 · 맑은 노을 · 장면당 3초 준비 후 15초 측정',
      models,
      '로컬에서 이동을 모의 실행했습니다. 실제 접속, 서버 및 Wi-Fi 성능은 측정하지 않습니다.',''];
    for (const r of t.rows) lines.push('['+r.title+']',
      '평균 '+r.fps.toFixed(1)+' FPS   /   P95 '+r.p95.toFixed(1)+' ms   /   최장 '+r.longest.toFixed(1)+' ms',
      '100 ms 이상 '+r.stalls+'회   /   '+r.frames+' 프레임   /   '+(r.ms/1000).toFixed(2)+'초','');
    lines.push('참고 목표  평균 30 FPS 이상, P95 40 ms 이하, 100 ms 이상 지연 0회',summary);
    report=lines.join('\r\n');
    el('last').hidden=false;
    dialog.showModal();
  }
  function save() {
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff',report],{type:'text/plain;charset=utf-8'}));
    a.download='Noeul_25_'+Date.now()+'.txt';
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function frameTick(dt,real,now) {
    if (GL_LOST) return;
    if (ready) move(dt,now);
    villageFrame(dt,real,now);
    if (!ready || dialog.open) {prev=0; return;}
    if (prev && now>prev) {liveTime+=now-prev; frames++;}
    prev=now;
    if (liveTime>=700) {
      el('current').textContent=(1000*frames/liveTime).toFixed(1);
      liveTime=frames=0;
    }
    if (running) step(now);
    else if (noticeUntil && now>noticeUntil) guide();
  }

  function wire() {
    for (const id of Object.keys(heroes)) el(id).onclick=()=>chooseHero(id);
    for (const [id,n] of controls) el(id).onclick=()=>{setScene(n,fox);canvas.focus();};
    el('fox').onclick=()=>{setScene(total,!fox);canvas.focus();};
    el('home').onclick=home;
    el('quality').onchange=()=>{
      QSET=el('quality').value;
      applyQuality(QSET);
      qPointsSet(QUALITY[QSET].points);
      // Village-only grass, clouds and flower LOD are initialized on map entry.
      villageReset();
      home();
      setScene(total,fox);
    };
    el('start').onclick=el('again').onclick=start;
    el('stop').onclick=()=>stop('비교를 중지했어요.');
    el('last').onclick=()=>dialog.showModal();
    el('back').onclick=()=>dialog.close();
    dialog.onclose=()=>{clearInput();prev=0;canvas.focus({preventScroll:true});};
    el('save').onclick=save;
    document.addEventListener('visibilitychange', ()=>{
      prev=0;
      if (document.hidden) {clearInput();stop('다른 탭으로 이동해 멈췄어요. 다시 시작해 주세요.');}
    });
    addEventListener('resize',()=>{
      stop('창 크기가 바뀌어 멈췄어요. 다시 시작해 주세요.');
      el('info').textContent=quality() + (total>1?' · 가상 '+(total-1)+'명':'');
    });
    canvas.addEventListener('webglcontextlost',()=>stop('그래픽 연결이 끊겨 측정을 멈췄어요.'));
    canvas.addEventListener('webglcontextrestored',()=>notice('그래픽 연결을 복구했어요. 다시 측정해 주세요.'));
    addEventListener('keydown', e=>{
      if (e.key==='Escape' && running) stop('비교를 중지했어요.');
      if (running || dialog.open || (e.target.closest && e.target.closest('#vt-ui')) || e.key==='Escape' || e.code==='KeyE' || e.code==='Enter') {
        e.stopImmediatePropagation();
      }
    },true);
    for (const evt of ['mousedown','wheel']) addEventListener(evt,e=>{
      if (running || dialog.open || e.target!==canvas) e.stopImmediatePropagation();
    },true);
  }
  async function boot() {
    await assetsPromise;
    if (!assetsReady) throw Error('마을 준비에 실패했어요.');
    const nature=vlLoadNature();
    const petReady=new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('단풍 여우 불러오기 지연')),60000);
      petGlbLoad('maple_fox_v10',()=>{clearTimeout(timeout);resolve();});
    });
    const models=Object.entries(heroes).map(([key,hero])=>loadGLB(P2[key].model,hero.file));
    await Promise.all([nature,petReady,...models,loadImg('knight_texture'),loadImg('ranger_texture'),loadImg('mage_texture')]);
    if (Object.keys(VL.nat).length!==VL_NAT.length) throw Error('마을의 자연물 모델을 확인해 주세요.');
    el('loading').textContent='루미 12명과 빨간 목도리 기사 12명을 배치하고 있어요.';
    vlEnvSet({time:'sunset',weather:'clear'});
    AUTHMODE='guest';
    $('#nick').value='테스트';
    $('#pkCls').value='n:1';
    villageJoin();
    if (!VL.on || MAPK!=='village' || !knight) throw Error('마을 입장에 실패했어요.');
    const chars=await Promise.all(Array.from({length:24},(_,i)=>makeStudent(i)));
    party.push(...chars);
    wire();
    home();chooseHero('lumi');guide();
    const show=()=>{
      if (W.prewarm || !VL.camD) { requestAnimationFrame(show); return; }
      clearTimeout(watchdog);
      ready=true;
      if (!el('retry').hidden) return;
      el('load').hidden=true;
      el('bottom').hidden=el('live').hidden=false;
      home();
    };
    requestAnimationFrame(show);
  }
  const watchdog=setTimeout(()=>{if(!ready) vbtError(Error('3D 화면 준비 시간이 초과됐어요.'));},120000);
  boot().catch(vbtError);
  return frameTick;
})();
