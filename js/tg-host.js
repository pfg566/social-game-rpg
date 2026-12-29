/* 사회 게임 RPG · 마을 놀이 조작판 (얼음땡 · 숨바꼭질)
   게임(선생님 계정으로 들어온 마을)과 선생님 화면(teacher.html)이 같이 써요.
   tagHost(상자, {db, cid:()=>학급, now:()=>서버 시각, say:알림}) → {refresh, off} */
(()=>{
const KIND={ice:{e:'🧊',n:'얼음땡',prep:8,d:'술래가 닿으면 얼고, 친구가 다가가 닿으면 풀려요. 모두 얼면 술래가 이겨요.'},
            hide:{e:'🙈',n:'숨바꼭질',prep:35,d:'35초 동안 통 · 상자 · 덤불로 변신해 숨어요. 들키면 술래 편이 돼요. 벽 쪽으로 가면서 점프하면 모두 벽을 타고 지붕에 올라갈 수 있어요.'}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key0=t=>Math.round(t%1e10).toString(36);
const CSS=`.tgh{display:flex;flex-direction:column;gap:10px;font-size:14px;line-height:1.5}
.tgh .r{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tgh .r>span{min-width:64px;font-weight:700}
.tgh button{font:inherit;font-weight:700;cursor:pointer;border-radius:10px;border:2px solid #b9c3d6;background:#fff;color:#23304a;padding:6px 12px}
.tgh button[aria-pressed=true]{background:#23406e;border-color:#23406e;color:#fff}.tgh button:disabled{opacity:.45;cursor:default}
.tgh .go{background:#ffc93c;border-color:#a87400;color:#3a2a00;padding:9px 20px;font-size:16px}.tgh .stop{background:#fff0ef;border-color:#d06a60;color:#8f2b22}
.tgh .k button{font-size:16px;padding:8px 16px}.tgh .who{max-height:150px;overflow:auto;gap:5px}.tgh .who button{padding:4px 10px;font-size:13px}.tgh .who button.it{background:#d9483a;border-color:#8f2b22;color:#fff}
.tgh p{margin:0;opacity:.85}.tgh .st{padding:8px 12px;border-radius:10px;background:#eef3fb;color:#23304a;font-weight:700}.tgh .st.warn{background:#fdeceb;color:#8f2b22}`;
window.TG_KIND=KIND; window.tgKey0=key0;
window.tagHost=function(box,o){
  if (!document.getElementById('tghCss')){ const s=document.createElement('style'); s.id='tghCss'; s.textContent=CSS; document.head.appendChild(s); }
  const S={k:'ice',n:0,len:300,sp:2,r:60,pick:new Set(),pi:{},s:{},meta:null,cid:'',refs:[],msg:'',warn:false};
  const ref=p=>o.db().ref(`village/${S.cid}/${p}`);
  const chip=(name,v,t)=>`<button type="button" data-${name}="${v}" aria-pressed="${String(S[name])===String(v)}">${t}</button>`;
  const people=()=>Object.entries(S.pi).filter(([u,p])=>p&&p.n).map(([u,p])=>({u,n:p.n,tc:+p.tc===1})).sort((a,b)=>(a.tc-b.tc)||a.n.localeCompare(b.n,'ko'));
  const live=()=>{ const m=S.meta; return !!(m&&m.st==='run'&&m.t0&&o.now()<m.t0+(m.prep+m.len)*1000+1500); };
  function status(){
    const m=S.meta, L=people(); if (S.msg) return [S.msg,S.warn];
    if (!S.cid) return ['학급을 고르세요.',false];
    if (live()){ const k=key0(m.t0), t=(o.now()-m.t0)/1000, left=Math.max(0,Math.ceil(t<m.prep?m.prep-t:m.prep+m.len-t)), D={}; for (const u in S.s){ const a=String(S.s[u]).split('|'); if (a[0]===k) D[u]=a; }
      const run=L.filter(p=>D[p.u]&&D[p.u][1]==='run'), ice=run.filter(p=>D[p.u][2]==='ice').length, c=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
      return [`${KIND[m.k].e} ${KIND[m.k].n} ${t<m.prep?(m.k==='hide'?'숨는 중':'준비'):'진행 중'} · 남은 시간 ${c} · `+(m.k==='ice'?`도망 ${run.length-ice}명 · 얼음 ${ice}명`:`아직 숨은 친구 ${run.length}명`),false]; }
    if (m&&m.st==='open') return [`📣 ${KIND[m.k]?KIND[m.k].n:'놀이'} 모이는 중 · 지금 마을에 ${L.length}명`,false];
    if (m&&(m.st==='end'||m.st==='run')) return [`지난 판: ${KIND[m.k]?KIND[m.k].n:''} ${m.w==='it'?'술래 승리':m.w==='run'?(m.k==='ice'?'도망팀 승리':'숨은 팀 승리'):'끝'} · 지금 마을에 ${L.length}명`,false];
    return [`지금 마을에 ${L.length}명 있어요.`,false];
  }
  function draw(){
    const L=people(), on=live(), [msg,warn]=status(), auto=Math.max(1,Math.round(L.length/8));
    box.className='tgh'; box.innerHTML=`<div class="r k">${chip('k','ice','🧊 얼음땡')}${chip('k','hide','🙈 숨바꼭질')}</div><p>${KIND[S.k].d}</p>
      <div class="r"><span>술래</span>${chip('n',0,`자동 (${auto}명)`)}${[1,2,3,4,5].map(i=>chip('n',i,i+'명')).join('')}</div>
      <div class="r"><span>시간</span>${[180,300,420].map(v=>chip('len',v,v/60+'분')).join('')}</div>
      <div class="r"><span>빠르기</span>${chip('sp',1,'느림')}${chip('sp',2,'보통')}${chip('sp',3,'빠름')}</div>
      <div class="r"><span>범위</span>${chip('r',35,'광장 둘레')}${chip('r',60,'보통')}${chip('r',0,'마을 전체')}</div>
      <p>술래는 무작위로 뽑아요. 직접 정하려면 아래 이름을 누르세요${S.pick.size?` · <b>${S.pick.size}명 정함</b>`:''}.</p>
      <div class="r who">${L.map(p=>`<button type="button" data-u="${esc(p.u)}" class="${S.pick.has(p.u)?'it':''}">${p.tc?'👩‍🏫 ':''}${esc(p.n)}</button>`).join('')||'<p>아직 마을에 들어온 사람이 없어요.</p>'}</div>
      <div class="r"><button type="button" data-a="open" ${on?'disabled':''}>① 마을로 부르기</button><button type="button" class="go" data-a="go">${on?'처음부터 다시':'② 시작'}</button><button type="button" class="stop" data-a="stop" ${on||S.meta&&S.meta.st==='open'?'':'disabled'}>끝내기</button></div>
      <div class="st${warn?' warn':''}">${msg}</div>`;
    S.key=sig();
  }
  const sig=()=>JSON.stringify([S.k,S.n,S.len,S.sp,S.r,[...S.pick],people().map(p=>p.u+p.n),live(),status(),S.cid]);
  function say(t,w){ S.msg=t; S.warn=!!w; draw(); clearTimeout(S.mt); S.mt=setTimeout(()=>{ S.msg=''; draw(); },6000); }
  const fail=()=>say('시작하지 못했어요. 새 보안 규칙(database.rules.json)을 Firebase에 게시했는지 확인해 주세요.',true);
  async function open(){ if (!S.cid) return say('학급을 먼저 골라 주세요.',true); try{ await ref('g').set({meta:{st:'open',k:S.k,at:Math.round(o.now())}}); }catch(e){ fail(); } }
  async function go(){
    if (!S.cid) return say('학급을 먼저 골라 주세요.',true); const L=people(); if (L.length<2) return say('마을에 두 명 이상 있어야 시작할 수 있어요. 먼저 ① 마을로 부르기를 눌러 주세요.',true);
    if (live()&&!confirm('지금 하고 있는 놀이를 처음부터 다시 시작할까요?')) return;
    const want=Math.min(L.length-1,S.pick.size?S.pick.size:(S.n||Math.max(1,Math.round(L.length/8)))), P=L.filter(p=>S.pick.has(p.u)), rest=(S.pick.size?[]:L.filter(p=>!p.tc)).map(p=>[Math.random(),p]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
    const it={}; [...P,...rest,...L].forEach(p=>{ if (Object.keys(it).length<want&&!it[p.u]) it[p.u]=1; });
    try{ await ref('g').set({meta:{st:'run',k:S.k,t0:Math.round(o.now())+3500,len:S.len,prep:KIND[S.k].prep,sp:S.sp,r:S.r,it}}); S.pick.clear(); draw(); if (o.started) o.started(); }catch(e){ fail(); }
  }
  async function stop(){ if (!S.cid) return; try{ await ref('g/meta/st').set('end'); }catch(e){ fail(); } }
  box.addEventListener('click',e=>{ const b=e.target.closest('button'); if (!b||b.disabled) return; const d=b.dataset;
    if (d.a){ S.msg=''; clearTimeout(S.mt); d.a==='open'?open():d.a==='go'?go():stop(); return; }
    if (d.u){ S.pick.has(d.u)?S.pick.delete(d.u):S.pick.add(d.u); draw(); return; }
    for (const k of ['k','n','len','sp','r']) if (d[k]!=null){ S[k]=k==='k'?d[k]:+d[k]; if (k==='n') S.pick.clear(); draw(); return; } });
  function off(){ S.refs.forEach(([r,ev,cb])=>{ try{ r.off(ev,cb); }catch(e){} }); S.refs=[]; clearInterval(S.iv); S.iv=0; S.cid=''; }
  function refresh(){
    const c=o.db()?o.cid()||'':''; if (c!==S.cid||!S.iv){ off(); S.cid=c; S.pi={}; S.s={}; S.meta=null; S.pick.clear();
      if (c){ const on=(p,ev,cb)=>{ const r=ref(p); r.on(ev,cb,()=>{}); S.refs.push([r,ev,cb]); };
        on('g/meta','value',s=>{ S.meta=s.val(); });
        on('pi','child_added',s=>{ S.pi[s.key]=s.val(); }); on('pi','child_changed',s=>{ S.pi[s.key]=s.val(); }); on('pi','child_removed',s=>{ delete S.pi[s.key]; S.pick.delete(s.key); });
        on('g/s','child_added',s=>{ S.s[s.key]=s.val(); }); on('g/s','child_changed',s=>{ S.s[s.key]=s.val(); }); on('g/s','child_removed',s=>{ delete S.s[s.key]; }); }
      S.iv=setInterval(()=>{ if (o.cid()!==S.cid&&(o.cid()||'')!==S.cid) refresh(); else if (box.offsetParent&&sig()!==S.key) draw(); },500); }
    draw();
  }
  return {refresh,off,live,state:S};
};
})();
