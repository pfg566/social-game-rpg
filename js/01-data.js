/* 사회 게임 RPG · 문제은행 기본 문제 · 맵 · 웨이브 · 난이도 설정
   파일은 01 → 13 순서로 불러와요. 모든 파일이 같은 전역 공간을 함께 써요. */
const $ = s => document.querySelector(s);
if (!window.THREE) {
  $('#title .panel').innerHTML = '<h1>3D를 불러오지 못했어요</h1><p>이 네트워크에서 3D 라이브러리(cdnjs.cloudflare.com)가 차단된 것 같아요. 학교망 관리자에게 이 주소 허용을 요청해 보세요.</p>';
  throw new Error('THREE를 불러오지 못했어요');
}

/* =========================================================
   문제은행
   mc  : 4지선다 (첫 번째 보기가 정답), z = 거점 구분
   ox  : O/X (a: true면 O가 정답)
   cls : 공장이 들어선 지역(0) / 빠져나간 지역(1)
   loc : 위치 퀴즈 (a: 달려가야 할 거점)
   ========================================================= */
const DEF_MC = [
 {z:'any', q:'두 개 이상의 나라에 본사, 연구소, 생산 공장 등을 두고 세계적으로 활동하는 기업을 무엇이라고 할까?', o:['다국적 기업','공기업','사회적 기업','협동조합'], e:'다국적 기업은 여러 나라에 생산·판매 거점을 두고 국경을 넘어 활동하는 기업이에요.'},
 {z:'any', q:'다국적 기업이 본사, 연구소, 생산 공장을 각각 유리한 지역에 나누어 두는 것을 무엇이라고 할까?', o:['공간적 분업','산업 공동화','지역 브랜드화','도시 재생'], e:'기업의 기능별로 가장 알맞은 곳에 따로 자리 잡는 것을 공간적 분업이라고 해요.'},
 {z:'hq', q:'다국적 기업의 본사가 주로 자리 잡는 곳은?', o:['자본과 정보를 얻기 쉬운 선진국의 대도시','임금이 저렴한 개발도상국의 농촌','원료가 나는 광산 근처','인구가 적은 산간 지역'], e:'본사는 기업 전체를 관리하고 중요한 결정을 내려요. 그래서 자본·정보·우수한 인재가 모인 선진국 대도시에 주로 있어요.'},
 {z:'hq', q:'다국적 기업에서 본사가 주로 맡는 일은?', o:['기업 전체의 경영 전략을 세우고 관리한다','공장에서 제품을 대량으로 조립한다','원료를 직접 캐낸다','완성된 제품을 포장한다'], e:'본사는 경영 전략 수립, 자금 관리 같은 핵심 관리 기능을 맡아요.'},
 {z:'lab', q:'연구소가 자리 잡기에 가장 유리한 조건은?', o:['고급 기술 인력이 많고 대학·연구 기관이 모여 있는 곳','땅값이 가장 싼 곳','임금이 가장 낮은 곳','원료 산지와 가까운 곳'], e:'연구소는 새 기술과 제품을 개발하는 곳이라 기술 수준이 높고 고급 인력을 구하기 쉬운 선진국에 주로 있어요.'},
 {z:'lab', q:'다음 중 연구소의 역할로 알맞은 것은?', o:['새로운 기술과 제품을 개발한다','제품을 대량 생산한다','원료를 캐서 공급한다','매장에서 물건을 판매한다'], e:'연구소는 연구·개발(R&D)을 담당해요. 대량 생산은 생산 공장의 역할이에요.'},
 {z:'fac', q:'생산 공장이 개발도상국에 많이 세워지는 가장 큰 까닭은?', o:['임금이 낮고 넓은 땅을 구하기 쉬워서','연구 인력이 가장 많아서','본사와 같은 건물을 써야 해서','자본과 정보가 가장 많아서'], e:'생산 공장은 생산비를 줄이는 게 중요해서 노동력이 풍부하고 임금과 땅값이 낮은 개발도상국에 많이 들어서요.'},
 {z:'fac', q:'다국적 기업이 선진국에도 생산 공장을 세우는 까닭으로 알맞은 것은?', o:['무역 장벽을 피하고 현지 시장을 넓히기 위해','임금이 가장 낮아서','땅값이 가장 싸서','공장을 지을 땅이 남아돌아서'], e:'시장이 큰 선진국에 공장을 세우면 관세 같은 무역 장벽을 피하고 소비자에게 더 가까이 다가갈 수 있어요.'},
 {z:'fac', q:'생산 공장이 새로 들어선 지역에서 나타날 수 있는 긍정적인 변화는?', o:['일자리가 늘고 기술이 전해진다','산업 공동화가 나타난다','일자리가 크게 줄어든다','인구가 빠르게 빠져나간다'], e:'공장이 들어서면 일자리가 생기고 기술 이전이 이루어져 지역 경제가 활기를 띨 수 있어요.'},
 {z:'fac', q:'생산 공장이 들어선 지역에서 나타날 수 있는 문제점은?', o:['환경 오염과 이윤의 해외 유출','고급 인력의 증가','일자리의 증가','기술의 이전'], e:'공장 때문에 환경이 오염될 수 있고, 기업이 번 이윤이 본사가 있는 나라로 빠져나가기도 해요.'},
 {z:'any', q:'생산 공장이 다른 나라로 옮겨 가면서 원래 지역의 일자리가 줄고 산업이 쇠퇴하는 현상은?', o:['산업 공동화','공간적 분업','경제의 세계화','지역화'], e:'공장이 빠져나간 지역에서는 실업이 늘고 관련 산업이 함께 쇠퇴하는 산업 공동화가 나타날 수 있어요.'},
 {z:'any', q:'다국적 기업이 늘어난 배경으로 옳지 않은 것은?', o:['나라 사이의 무역이 줄어들었다','교통과 통신이 발달했다','세계 무역 기구(WTO) 출범으로 무역 장벽이 낮아졌다','자유 무역 협정(FTA)이 늘어났다'], e:'교통·통신의 발달과 WTO·FTA로 무역 장벽이 낮아지면서 나라 사이 교류가 활발해졌고 다국적 기업도 늘어났어요.'},
 {z:'any', q:'같은 상표의 제품을 세계 여러 나라에서 쉽게 볼 수 있게 된 것과 가장 관련 깊은 현상은?', o:['경제의 세계화','산업 공동화','도시의 교외화','인구 고령화'], e:'다국적 기업이 세계 곳곳에서 생산·판매하면서 경제의 세계화가 빨라졌어요.'}
];

const DEF_OX = [
 {q:'다국적 기업의 본사는 주로 개발도상국의 농촌에 자리 잡는다.', a:false, e:'본사는 자본과 정보를 얻기 쉬운 선진국의 대도시에 주로 있어요.'},
 {q:'연구소는 고급 인력이 풍부하고 연구 시설이 모인 곳에 자리 잡는다.', a:true, e:'새 기술을 개발하려면 고급 인력과 대학·연구 기관이 가까이 있어야 해요.'},
 {q:'다국적 기업의 생산 공장은 개발도상국에만 세워진다.', a:false, e:'무역 장벽을 피하고 시장을 넓히려고 선진국에 공장을 세우기도 해요.'},
 {q:'공장이 빠져나간 지역에서는 산업 공동화가 나타날 수 있다.', a:true, e:'일자리가 줄고 관련 산업이 함께 쇠퇴할 수 있어요.'},
 {q:'생산 공장이 새로 들어선 지역은 일자리가 줄어든다.', a:false, e:'공장이 들어서면 보통 일자리가 늘어나요.'},
 {q:'교통과 통신의 발달은 다국적 기업이 성장하는 데 도움을 주었다.', a:true, e:'먼 거리의 거점끼리도 빠르게 연락하고 물건을 옮길 수 있게 되었어요.'},
 {q:'공간적 분업은 기업의 모든 기능을 한곳에 모으는 것이다.', a:false, e:'공간적 분업은 기능별로 유리한 곳에 나누어 두는 거예요.'},
 {q:'생산 공장이 들어선 지역에서는 환경 오염 문제가 생길 수 있다.', a:true, e:'공장의 폐수나 매연으로 환경이 오염될 수 있어요.'},
 {q:'다국적 기업이 번 이윤은 모두 공장이 있는 나라에 남는다.', a:false, e:'이윤의 상당 부분이 본사가 있는 나라로 빠져나가기도 해요.'},
 {q:'자유 무역 협정(FTA)이 늘어나면서 나라 사이의 무역 장벽이 낮아졌다.', a:true, e:'관세가 낮아지거나 없어지면서 나라 사이 교역이 활발해졌어요.'},
 {q:'본사는 기업 전체의 경영 전략을 세우고 관리한다.', a:true, e:'본사는 기업의 두뇌 같은 역할을 해요.'},
 {q:'연구소는 제품을 대량으로 생산하는 곳이다.', a:false, e:'대량 생산은 생산 공장의 역할이고, 연구소는 기술과 제품을 개발해요.'}
];

const DEF_CLS = [
 {q:'일자리가 새로 많이 생겼다.', a:0, e:'공장이 들어서면 그 지역에 일자리가 늘어나요.'},
 {q:'실업자가 늘고 주변 상점들이 문을 닫았다.', a:1, e:'공장이 떠나면 일자리가 사라지고 지역 경제가 침체돼요.'},
 {q:'외국 기업의 선진 기술이 지역 기업에 전해졌다.', a:0, e:'공장이 들어선 지역은 기술 이전 효과를 얻을 수 있어요.'},
 {q:'공장 매연 때문에 대기 오염 문제가 생겼다.', a:0, e:'공장이 들어선 지역에서 나타날 수 있는 문제점이에요.'},
 {q:'부품을 납품하던 관련 산업도 함께 쇠퇴했다.', a:1, e:'공장이 빠져나가면 관련 산업까지 함께 쇠퇴하는 산업 공동화가 나타나요.'},
 {q:'일자리를 찾아 젊은 사람들이 지역을 떠났다.', a:1, e:'일자리가 줄어든 지역에서는 인구가 빠져나가기도 해요.'}
];

const DEF_LOC = [
 {q:'배터리 신기술을 대학과 함께 연구할 사람들이 필요해요. 어디로 가야 할까요?', a:'lab', e:'고급 인력과 대학·연구 기관이 모인 곳에 있는 연구소의 일이에요.'},
 {q:'회사 전체의 내년 경영 전략을 세우는 회의가 열려요. 어디로 가야 할까요?', a:'hq', e:'경영 전략 수립은 선진국 대도시에 있는 본사의 핵심 기능이에요.'},
 {q:'운동화를 싼 비용으로 대량 생산해야 해요. 어디로 가야 할까요?', a:'fac', e:'임금이 낮고 땅이 넓은 곳의 생산 공장에서 대량 생산을 해요.'},
 {q:'세계 여러 지사에서 올라온 자금을 관리해야 해요. 어디로 가야 할까요?', a:'hq', e:'자금 관리 같은 관리 기능은 본사가 맡아요.'},
 {q:'넓은 땅이 필요한 새 조립 라인을 지어야 해요. 어디로 가야 할까요?', a:'fac', e:'넓고 값싼 땅이 필요한 시설은 생산 공장 쪽에 들어서요.'},
 {q:'특허를 낼 신제품을 설계하고 시험해야 해요. 어디로 가야 할까요?', a:'lab', e:'새 제품을 개발하고 시험하는 것은 연구소의 역할이에요.'},
 {q:'금융 기관을 만나 투자를 받아 와야 해요. 어디로 가야 할까요?', a:'hq', e:'자본과 정보가 모인 선진국 대도시, 즉 본사가 유리해요.'},
 {q:'노동력이 풍부한 곳에서 옷을 많이 만들어야 해요. 어디로 가야 할까요?', a:'fac', e:'노동력이 풍부하고 임금이 낮은 곳의 생산 공장이 알맞아요.'},
 {q:'새로 진출할 나라를 결정해야 해요. 어디로 가야 할까요?', a:'hq', e:'기업의 중요한 의사 결정은 본사에서 이루어져요.'},
 {q:'반도체 공정을 개선할 고급 기술자가 필요해요. 어디로 가야 할까요?', a:'lab', e:'기술 수준이 높은 고급 인력은 연구소가 있는 곳에 많아요.'}
];

let MC=[],OX=[],CLS=[],LOC=[];
function applyBank(b){
  MC=b.mc.map(x=>({...x,kind:'mc'})).concat(qxDerive(b)); OX=b.ox.map(x=>({...x,kind:'ox'}));
  CLS=b.cls.map(x=>({...x,kind:'cls'})); LOC=b.loc.map(x=>({...x,kind:'loc'}));
}
function rawBank(){ const strip=a=>a.filter(x=>!x.src).map(({kind,...r})=>r); return {mc:strip(MC),ox:strip(OX),cls:strip(CLS),loc:strip(LOC)}; }
/* ---------- 새 문제 방식: 단답형(초성 힌트) · 순서 맞히기 · 보기 조합형(ㄱㄴㄷ) ----------
   팝업 퀴즈 창에서는 직접 입력 · 순서대로 누르기 · 모두 고르기로 풀고,
   러너 · 카페처럼 몸으로 고르는 모드에서는 아래에서 자동으로 만든 4지선다(o[0]이 정답)로 나와요. */
const QX_LET='ㄱㄴㄷㄹㅁ';
const qxNorm=s=>String(s||'').replace(/\s+/g,'').toLowerCase();
function qxCho(s){ const C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; return [...String(s)].map(ch=>{ const c=ch.charCodeAt(0)-0xAC00; return c>=0&&c<11172?C[Math.floor(c/588)]:ch; }).join(''); }
function qxShuffle(a){ a=[...a]; for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function qxCmbAns(a){ return [...new Set([...String(a||'')].map(ch=>QX_LET.indexOf(ch)).filter(i=>i>=0))].sort(); }
function qxDerive(b){
  const out=[], sa=b.sa||[], ord=b.ord||[], cmb=b.cmb||[];
  const pool=[]; sa.forEach(x=>pool.push(String(x.a||'').split('|')[0].trim())); (b.mc||[]).forEach(x=>(x.o||[]).forEach(o=>pool.push(String(o).trim())));
  sa.forEach(x=>{ const ans=String(x.a||'').split('|').map(s=>s.trim()).filter(Boolean); if (!x.q||!ans.length) return;
    const bad=new Set(ans.map(qxNorm)), seen=new Set(), ds=[];
    for (const p of qxShuffle(pool)){ const k=qxNorm(p); if (!p||bad.has(k)||seen.has(k)||p.length>24) continue; seen.add(k); ds.push(p); if (ds.length===3) break; }
    if (ds.length<3) return;
    out.push({kind:'mc',src:'sa',z:'any',q:x.q,o:[ans[0],...ds],e:x.e||'',sa:{ans,cho:qxCho(ans[0]),h:x.h||''}}); });
  ord.forEach(x=>{ const it=(x.it||[]).map(s=>String(s).trim()).filter(Boolean); if (!x.q||it.length<3) return;
    const key=a=>a.join(' → '), right=key(it), seen=new Set([right]), ds=[];
    for (let t=0;t<60&&ds.length<3;t++){ const p=key(qxShuffle(it)); if (!seen.has(p)){ seen.add(p); ds.push(p); } }
    if (ds.length<3) return;
    out.push({kind:'mc',src:'ord',z:'any',q:`[순서] ${x.q}`,o:[right,...ds],e:x.e||'',ord:{it}}); });
  cmb.forEach(x=>{ const s=(x.s||[]).map(v=>String(v).trim()).filter(Boolean), a=qxCmbAns(x.a).filter(i=>i<s.length); if (!x.q||s.length<3||!a.length) return;
    const lab=ids=>ids.map(i=>QX_LET[i]).join(', '), right=lab(a), subs=[];
    for (let m=1;m<(1<<s.length);m++){ const ids=[...Array(s.length).keys()].filter(i=>m&(1<<i)); const l=lab(ids); if (l!==right) subs.push({l,n:ids.length}); }
    const ds=qxShuffle(subs).sort((p,q)=>Math.abs(p.n-a.length)-Math.abs(q.n-a.length)).slice(0,3).map(v=>v.l);
    const q=`${x.q}\n`+s.map((v,i)=>`${QX_LET[i]}. ${v}`).join('\n');
    out.push({kind:'mc',src:'cmb',z:'any',q,o:[right,...qxShuffle(ds)],e:x.e||'',cmb:{s,a,q0:x.q}}); });
  return out;
}
function looksLikeBank(d){ return d && ['mc','ox','cls','loc'].every(k=>Array.isArray(d[k]) && d[k].length>0); }
applyBank({mc:DEF_MC,ox:DEF_OX,cls:DEF_CLS,loc:DEF_LOC});
const ZINFO = {hq:{name:'본사',color:'#3b6fd9'}, lab:{name:'연구소',color:'#21966f'}, fac:{name:'생산 공장',color:'#ea7d1f'}};
const CLS_OPTS = ['공장이 들어선 지역','공장이 빠져나간 지역'];
/* 세 거점 맵: 단원마다 거점 이름·설명·분류 이름을 바꿀 수 있어요 */
const ZCFG_DEFAULT={n:['본사','연구소','생산 공장'],s:['선진국 대도시 · 경영·관리','고급 인력 · 기술 개발','낮은 임금 · 넓은 땅'],c:['공장이 들어선 지역','공장이 빠져나간 지역'],q:'이런 변화는 어느 지역에서 나타날까?'};
const ZCFG_PRESETS={
  spatial:{label:'공간적 분업 (기본)',cfg:ZCFG_DEFAULT},
  welfare:{label:'사회 복지 제도',cfg:{n:['사회 보험','공공 부조','사회 서비스'],s:['고용 보험 · 국민연금 · 건강 보험','기초 생활 보장 · 기초 연금','노인 돌봄 · 가사·간병'],c:['금전적 지원','비금전적 지원'],q:'이 제도는 어떤 지원일까?'}},
  climate:{label:'기후 변화 · 공해 산업',cfg:{n:['기후 변화 원인','기후 변화 영향','해결 노력'],s:['온실가스 · 화석 연료 · 삼림 파괴','빙하 · 해수면 · 가뭄 · 홍수','국가 제도 · 국제 협약'],c:['선진국','개발 도상국'],q:'선진국일까, 개발 도상국일까?'}}
};
function zcfgOf(u){ const z=(u&&u.zcfg)||{}; const pick=(a,d,n,max)=>Array.from({length:n},(_,i)=>{ const arr=Array.isArray(a)?a:(a&&typeof a==='object'?Object.values(a):null); const v=arr?String(arr[i]??'').trim().slice(0,max):''; return v||d[i]; });
  return {n:pick(z.n,ZCFG_DEFAULT.n,3,10),s:pick(z.s,ZCFG_DEFAULT.s,3,22),c:pick(z.c,ZCFG_DEFAULT.c,2,14),q:(typeof z.q==='string'&&z.q.trim().slice(0,30))||(z.n?'어느 쪽에 해당할까?':ZCFG_DEFAULT.q)}; }
const isDefaultZ=c=>c.n.join()===ZCFG_DEFAULT.n.join()&&c.c.join()===ZCFG_DEFAULT.c.join();
let ZCFG=ZCFG_DEFAULT, ZLAB={};
const ZDIR=['북쪽','서쪽','동쪽'], ZK=['hq','lab','fac'];
function applyZoneCfg(c){
  ZCFG=c;
  ZK.forEach((k,i)=>{ ZINFO[k].name=c.n[i]; if (ZLAB[k]) ZLAB[k].set(c.n[i],c.s[i]); });
  CLS_OPTS[0]=c.c[0]; CLS_OPTS[1]=c.c[1];
  document.querySelectorAll('#mapZones .zone').forEach((el,i)=>{ el.querySelector('b').textContent=`${c.n[i]} · ${ZDIR[i]}`; el.querySelector('span').textContent=c.s[i]; });
  document.querySelectorAll('#locCard .legend span').forEach((el,i)=>{ el.textContent=`${c.n[i]} · ${ZDIR[i]}`; });
  ['#dirHq','#dirLab','#dirFac'].forEach((id,i)=>{ const el=$(id); if (el&&el.parentNode.firstChild.nodeType===3) el.parentNode.firstChild.nodeValue=c.n[i]; });
  const def=isDefaultZ(c);
  MAPS.zones.desc=def?'다국적 기업의 세 거점을 지키세요. 정비 시간과 퀴즈로 강해지고, 웨이브를 열고, 보스의 힘을 끊어요.':`${c.n.join(', ')} 세 거점을 지키세요. 정비 시간과 퀴즈로 강해지고, 웨이브를 열고, 보스의 힘을 끊어요.`;
  MAPS.zones.winMsg=def?'공간적 분업의 핵심을 잘 알고 있네요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.':'이번 단원의 핵심을 잘 알고 있네요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.';
  MAPS.zones.waves=def?'zones':'general';
}
const GOOD = [{k:'atk',label:'공격력 1.6배',mult:1.6,dur:20},{k:'spd',label:'이동속도 1.4배',mult:1.4,dur:20},{k:'heal',label:'체력 +25',amount:25}];
const BAD  = [{k:'atk',label:'공격력 0.6배',mult:0.6,dur:15},{k:'spd',label:'이동속도 0.6배',mult:0.6,dur:15}];   // 오답이라고 체력을 깎지는 않아요 (퀴즈를 겁내지 않게)
const BOSS_BASE={hp:700, spd:2.3, dmg:22, color:0x4b5563, shield:4, slamEvery:6, slamWarn:1.2, slamR:5.5, slamDmg:15, summonEvery:14};
const WAVESETS = {
 zones:[
  {name:'관세 해골병', n:4, hp:80, spd:3.0, dmg:11, color:0xe0434a},
  {name:'물류 지연 해골 도적', n:6, hp:120, spd:3.5, dmg:14, color:0x8b5cf6},
  {name:'산업 공동화 해골 장군', n:3, hp:120, spd:3.4, dmg:14, color:0x8b5cf6, boss:{...BOSS_BASE}}],
 general:[
  {name:'해골 병사', n:4, hp:80, spd:3.0, dmg:11, color:0xe0434a},
  {name:'해골 도적단', n:6, hp:120, spd:3.5, dmg:14, color:0x8b5cf6},
  {name:'해골 장군', n:3, hp:120, spd:3.4, dmg:14, color:0x8b5cf6, boss:{...BOSS_BASE}}],
 glacier:[
  {name:'매연 해골', n:4, hp:75, spd:2.8, dmg:10, color:0xe0434a},
  {name:'온실가스 해골 무리', n:5, hp:105, spd:3.2, dmg:12, color:0x8b5cf6},
  {name:'온실가스 해골 대왕', n:2, hp:105, spd:3.2, dmg:12, color:0x8b5cf6, boss:{...BOSS_BASE, hp:620}}],
 teamwar:[{name:'조별 점령전', n:0, hp:1, spd:1, dmg:0, color:0xe0434a}],
 stage:[{name:'발판 서바이벌', n:0, hp:1, spd:1, dmg:0, color:0xe0434a}],
 live:[{name:'수업 모드', n:0, hp:1, spd:1, dmg:0, color:0xe0434a}],
 runner:[{name:'정답 러너', n:0, hp:1, spd:1, dmg:0, color:0xe0434a}],
 cafe:[{name:'디저트 카페', n:0, hp:1, spd:1, dmg:0, color:0xe0434a}],
 village:[{name:'노을 마을', n:0, hp:1, spd:1, dmg:0, color:0xe0434a}],
 island_peace:[
  {name:'1단계 · 아침 배송', n:0, hp:60, spd:2, dmg:0, color:0xe0434a, parcels:2},
  {name:'2단계 · 점심 배송', n:0, hp:60, spd:2, dmg:0, color:0xe0434a, parcels:3},
  {name:'마지막 단계 · 급행 배송', n:0, hp:60, spd:2, dmg:0, color:0xe0434a, parcels:3}],
 defense_peace:[
  {name:'안개 정령 선발대', n:0, hp:55, spd:1.9, dmg:8, color:0xe0434a, groups:[{n:4,at:0},{n:4,at:12}]},
  {name:'짙은 안개 정령 무리', n:0, hp:80, spd:2.1, dmg:10, color:0x8b5cf6, groups:[{n:5,at:0},{n:4,at:10},{n:5,at:22}]},
  {name:'거대한 안개 정령', n:0, hp:75, spd:2.0, dmg:10, color:0x8b5cf6, boss:{...BOSS_BASE, hp:700, spd:1.8, summonEvery:18}, groups:[{n:5,at:0},{n:4,at:20}]}],
 island:[
  {name:'배송 방해 해골', n:3, hp:80, spd:3.0, dmg:11, color:0xe0434a, parcels:2},
  {name:'상자 도둑 해골단', n:3, hp:105, spd:3.3, dmg:12, color:0x8b5cf6, parcels:3, thieves:[{at:5,n:1},{at:16,n:2}]},
  {name:'해적 해골 선장', n:2, hp:120, spd:3.4, dmg:14, color:0x8b5cf6, boss:{...BOSS_BASE, hp:760}}],
 defense:[
  {name:'해골 선봉대', n:0, hp:75, spd:2.6, dmg:10, color:0xe0434a, groups:[{n:5,at:0},{n:5,at:9}]},
  {name:'해골 돌격대', n:0, hp:100, spd:2.9, dmg:12, color:0x8b5cf6, groups:[{n:5,at:0},{n:4,at:6,runner:true},{n:5,at:14}]},
  {name:'공성 해골 장군', n:0, hp:100, spd:2.9, dmg:13, color:0x8b5cf6, boss:{...BOSS_BASE, hp:800, spd:2.0, summonEvery:16}, groups:[{n:6,at:0},{n:4,at:16,runner:true},{n:5,at:28},{n:4,at:40,runner:true}]}]
};
let WAVES = WAVESETS.zones;
const BOSS_RULE='<b>보스 결투:</b> 보스는 처음 나올 때와 체력이 50%가 될 때 지식 방패를 세워요. 그때마다 보스가 직접 문제를 내거나, 보라색 빛줄기로 수정의 힘을 끌어와요(그 수정으로 달려가 퀴즈로 끊어요). 맞히면 방패가 깨지고 보스가 5초 휘청여요(이때 피해 1.5배). 틀리거나 늦으면 보스가 체력을 조금 회복하고 다시 시도해요';
const AM_RULE='<b>⚔️ 정답 몬스터:</b> 45초쯤마다 보기 깃발(1~4번 · O/X)을 든 큰 몬스터들이 나타나요. 나타날 때 3초 동안 다른 몬스터가 멈추니 문제를 먼저 읽어요. 30초 안에 정답 깃발 몬스터를 잡아요(2~3대면 쓰러져요). 빨리 잡을수록 점수가 커요. 틀린 깃발을 잡으면 오답';
const LV_RULE='<b>⭐ 레벨업 카드:</b> 몬스터를 잡으면 경험치가 쌓여요. 레벨업하면 카드 3장(⬜ 일반 O/X · 🟦 희귀 4지선다 · 🟨 전설 = 내가 틀렸던 문제) 중 하나를 골라 맞히면 강화를 받아요. 카드는 쌓아 뒀다가 주변에 몬스터가 없을 때 열리고, F 키로 바로 열 수도 있어요';
const QS_RULE='<b>🔥 연속 정답:</b> 어디서 맞히든 이어져요. 3연속 🥈 은빛, 5연속 🥇 금빛이 되면 경험치가 더 들어오고 지식 폭발이 커져요. 맞힌 문제는 지식 도감에 모여요';
const END_RULE='정답은 강화, 오답은 약화 · 틀린 문제는 다시 나와요 · 체력 0이면 게임 오버';
const MAPS = {
 zones:{name:'세 거점 맵', need:['mc','ox','cls','loc'], start:[0,8.4], recharge:30,
  desc:'다국적 기업의 세 거점을 지키세요. 정비 시간과 퀴즈로 강해지고, 웨이브를 열고, 보스의 힘을 끊어요.',
  rules:['<b>정비 시간:</b> 웨이브가 끝나면 위치 퀴즈 1개를 풀어요. 맞히면 강화 카드를 하나 골라요','<b>거점 기둥:</b> 정비가 끝나면 빛나는 거점 기둥의 퀴즈를 맞혀 다음 웨이브를 열어요',AM_RULE,LV_RULE,QS_RULE,BOSS_RULE,END_RULE],
  gateText:'잠김 · 빛나는 거점 기둥의 퀴즈를 맞히면 다음 웨이브가 열려요', clearText:'웨이브 클리어! 거점 퀴즈로 다음 웨이브를 여세요',
  winTitle:'세 거점을 모두 지켰어요!', winMsg:'공간적 분업의 핵심을 잘 알고 있네요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'},
 general:{name:'들판 마을 맵', need:['mc','ox'], start:[0,4], recharge:30,
  desc:'종탑 · 풍차 · 물레방아가 있는 들판 마을을 해골 군단이 습격했어요. 수정 퀴즈로 웨이브를 열고, 묘지에서 깨어난 보스를 물리치세요.',
  rules:['<b>정비 시간:</b> 웨이브가 끝나면 문제 1개를 풀어요. 맞히면 강화 카드(공격력·체력·방어막 등)를 하나 골라요','<b>수정 3개:</b> 정비가 끝나면 원하는 수정을 골라 퀴즈를 맞혀 다음 웨이브를 열어요. 🌾 풍차 = O/X · 🔔 종탑 = 4지선다 + 체력 회복 · 🌉 다리 = 도전 문제(단답 · 순서 · 조합) + 보너스 강화 카드','<b>마을 사람 부탁:</b> 머리 위에 ❗가 뜬 사람에게 가까이 가면 O/X 문제를 내요. 맞히면 방어막이나 필살기 한 칸 (안 해도 돼요)','<b>짚단 · 나무통:</b> 때려서 부수면 사과가 나와요. 주우면 체력이 조금 차요','<b>시냇물:</b> 얕아서 걸어서 건널 수 있어요',AM_RULE,LV_RULE,QS_RULE,BOSS_RULE+' · 보스는 남동쪽 오래된 묘지에서 깨어나요',END_RULE],
  gateText:'잠김 · 수정 3개 중 하나를 골라 퀴즈를 맞히면 다음 웨이브가 열려요', clearText:'웨이브 클리어! 원하는 수정에서 다음 웨이브를 여세요',
  winTitle:'마을을 지켜 냈어요!', winMsg:'이번 단원의 핵심을 잘 알고 있네요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'},
 island:{name:'서비스업 섬 맵', need:['mc','ox'], start:[0,7], recharge:30,
  desc:'섬 가게들이 인터넷으로 주문한 택배를 배달하고, 여객선으로 온 관광객을 마을 가게로 안내하세요. 상자를 노리는 도둑 해골을 막고, 마지막에는 해적 해골 선장을 물리쳐요.',
  rules:['<b>📱 온라인 주문:</b> 카페 · 민박 · 전통 시장 · 병원 · 체험 공방 · 편의점이 인터넷으로 주문하면 북쪽 물류 센터에 상자가 와요. 다가가면 집어 들고 4지선다나 O/X 문제가 나와요','<b>배달:</b> 주황 화살표와 빛기둥을 따라 가게 앞 깔개에 서면 배달 완료. 체력도 조금 회복돼요. 가게 이름표는 배달지와 가까운 곳만 보여요','<b>⚡ 빠른 배송:</b> 반짝이는 금빛 상자는 24초 안에 배달하면 보너스(+20점 · 체력 회복)','<b>🧳 공정 여행:</b> 여객선이 오면 부두의 관광객에게 가요. 퀴즈를 맞히면 관광객이 따라와요. 초록 화살표를 따라 민박 · 전통 시장 · 체험 공방으로 안내하면 팁 +40 (틀리면 대형 리조트로 가 버려요)','<b>도둑 해골:</b> 주황색 해골은 바닥의 상자를 훔쳐 바다로 달아나요. 쓰러뜨리면 상자를 되찾아요','<b>정비 시간:</b> 웨이브가 끝나면 문제 1개를 풀고 강화 카드를 골라요. 그다음 빛나는 지식의 수정 퀴즈로 다음 웨이브를 열어요',AM_RULE,LV_RULE,QS_RULE,BOSS_RULE,END_RULE],
  gateText:'잠김 · 빛나는 지식의 수정에서 퀴즈를 맞히면 다음 웨이브가 열려요', clearText:'웨이브 클리어! 지식의 수정에서 다음 웨이브를 여세요',
  winTitle:'섬 마을 배송 완료!', winMsg:'전자 상거래와 택배 산업이 섬 마을을 세계와 이어 줬어요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'},
 teamwar:{name:'조별 점령전', need:['mc','ox'], start:[0,12], recharge:30, desc:'선생님이 연 조별 점령전이에요.', rules:[], gateText:'', clearText:'', winTitle:'우리 조 승리!', winMsg:'조별 점령전을 마쳤어요. 함께 싸운 조원들에게 박수!'},
 live:{name:'수업 모드', need:[], start:[0,6.6], recharge:30, desc:'선생님이 연 수업 방이에요.', rules:[], gateText:'', clearText:'', winTitle:'수업 끝!', winMsg:'수업에 참여했어요.'},
 stage:{name:'발판 서바이벌', need:['mc','ox'], start:[0,0], recharge:30, desc:'선생님이 연 반 전체 퀴즈 게임이에요.', rules:[], gateText:'', clearText:'', winTitle:'끝까지 살아남았어요!', winMsg:'발판 서바이벌을 마쳤어요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'},
 village:{name:'노을 마을', need:[], start:[5.6,8.2], recharge:30, desc:'친구들과 돌아다니는 마을이에요.', rules:[], gateText:'', clearText:'', winTitle:'', winMsg:''},
 cafe:{name:'디저트 카페', need:['mc'], start:[0,3], recharge:30, desc:'손님의 주문서(문제)를 보고 정답 재료와 토핑으로 디저트를 만들어 서빙해요. 몬스터 없이 편하게 해요.',
  rules:['<b>재료:</b> 4지선다는 뒤쪽 선반 ①~④ 중 정답 재료 발판에 서요','<b>토핑:</b> O/X는 왼쪽 토핑대 — 맞으면 O(체리), 틀리면 X(민트) 발판','<b>오븐 → 서빙:</b> 오븐 앞에서 굽고, 카운터 앞 노란 발판에서 손님에게 드려요. 맞혔는지는 손님 반응으로 알 수 있어요','<b>손님:</b> 기다리는 시간 게이지가 다 닳으면 손님이 떠나요. 연달아 완벽하게 만들면 팁이 늘어요'],
  gateText:'', clearText:'', winTitle:'오늘 영업 끝!', winMsg:'아래 틀린 주문을 한 번 더 읽어 보고 마무리해요.'},
 runner:{name:'정답 러너', need:['mc','ox'], start:[-1.5,0], recharge:30,
  desc:'앞으로 달리며 문제를 읽고, 정답 색깔 문이 있는 줄로 옮겨 통과하세요. 들판 마을 → 단풍 숲 → 바닷가 절벽 → 성곽 도시를 지나 결승선까지 달려요. 몬스터와 싸우지 않아요.',
  rules:['<b>조작:</b> ← → (A D) 또는 숫자 1~4로 줄 바꾸기 · 스페이스(↑ W) 점프 · S(↓)를 누르고 있으면 천천히 달려요',
   '<b>정답 문:</b> 4지선다는 4줄(빨강 1 · 파랑 2 · 초록 3 · 노랑 4), O/X는 왼쪽 두 줄이 O(1), 오른쪽 두 줄이 X(2)예요. 줄마다 그 색 카펫이 문까지 이어져요',
   '<b>읽는 시간:</b> 새 문제는 처음 몇 초 동안 화면 가운데에 크게 떠요(그동안 천천히 달리고 장애물이 없어요). 문제가 길수록 문이 더 멀리 있어요',
   '<b>빠른 결정:</b> 정답 줄에 일찍 들어가서 문까지 있을수록 점수가 커요. 천천히 달리면 그만큼 줄어요',
   '<b>하트 3개:</b> 틀리면 하트가 하나 줄고, 해설을 크게 보여 줘요. 5연속 정답이면 하트가 하나 돌아와요. 하트를 모두 잃으면 끝',
   '<b>장애물:</b> 상자 · 통 · 허들 · 통나무 · 굴러오는 통에 부딪히면 코인을 흘려요. 웅덩이를 밟으면 느려져요. 스페이스로 뛰어넘어요',
   '<b>⭐ 힌트 별:</b> 길 위의 별을 먹으면 4지선다에서 오답 문 하나가 무너져요',
   '정해진 문제를 모두 지나 결승선을 통과하면 승리 · 연속 정답이 길수록 점수가 커요'],
  gateText:'', clearText:'', winTitle:'결승선 통과!', winMsg:'정답 문을 모두 지나왔어요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'},
 glacier:{name:'녹는 빙하 맵', need:['mc','ox'], start:[0,3.5], recharge:30,
  desc:'북극곰이 사는 빙하가 녹고 있어요. 매연 해골을 막고, 퀴즈를 맞혀 빙하를 다시 얼려 북극곰을 지키세요.',
  rules:['<b>빙하 6개:</b> 북극곰이 사는 빙하는 시간이 지나면 조금씩 녹아요. 매연 해골이 닿으면 더 빨리 녹아요. 웨이브를 막으면 다시 15% 얼어요. 6개가 모두 녹으면 게임 오버','<b>다시 얼리기:</b> 퀴즈를 맞히면 모든 빙하가 조금씩 다시 얼어요. 냉각 수정에서 맞히면 가장 많이 녹은 빙하가 크게 얼어요. 틀리면 잠깐 더 빨리 녹아요','<b>정비 시간:</b> 웨이브가 끝나면 문제 1개를 풀고 강화 카드를 골라요(빙하 다시 얼리기 카드도 나와요). 그다음 냉각 수정 퀴즈로 다음 웨이브를 열어요',AM_RULE,LV_RULE,QS_RULE,BOSS_RULE,'남은 빙하가 많을수록 점수를 더 받아요'],
  gateText:'잠김 · 빛나는 냉각 수정의 퀴즈를 맞히면 다음 웨이브가 열려요', clearText:'웨이브 클리어! 냉각 수정에서 다음 웨이브를 여세요',
  winTitle:'북극곰을 지켜 냈어요!', winMsg:'빙하가 녹지 않게 끝까지 지켜 냈어요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'},
 defense:{name:'성벽 디펜스 맵', need:['mc','ox'], start:[0,-1], recharge:22,
  desc:'해골 군단이 남쪽 세 갈래 길로 해자 건너 성문에 몰려와요. 퀴즈로 포탑을 깨우고, 성문이 무너지지 않게 지키세요.',
  rules:['<b>성문:</b> 해골이 도개교를 건너 성문을 부숴요. 성문 체력이 0이 되면 게임 오버','<b>포탑 수정 3개:</b> 맞히면 그 포탑이 20초 동안 자동으로 쏴요. ❄️ 얼음 = 맞은 해골이 느려져요 · 🔥 불꽃 = 터져서 둘레 해골도 맞아요 · ⚡ 번개 = 해골 3마리까지 이어져요. 정비가 끝난 뒤에는 다음 웨이브도 열려요','<b>길 미리보기:</b> 무리가 오기 조금 전에 북소리와 함께 그 길에 빨간 화살표가 떠요. 주황색 돌격병은 나를 무시하고 성문으로만 달려가요','<b>🔨 성문 수리대:</b> 바깥 성문 옆 작업대에 서면 O/X 문제가 나와요. 맞히면 성문 +15% (조금 기다렸다가 다시 할 수 있어요)','<b>정비 시간:</b> 웨이브가 끝나면 문제 1개를 풀고 강화 카드를 골라요. 성문 수리·포탑 가동 카드도 나와요',AM_RULE+' · 맞히면 성문 수리 +10%',LV_RULE,QS_RULE,BOSS_RULE+' 마지막 해골 장군은 🐏 공성 망치를 밀고 와요. 성문에 닿으면 망치로 쿵 들이받으니 성문에서 떼어 내세요','성문에 붙은 몬스터는 가까이 가면 나를 쫓아와요. 끌어내서 처치하세요'],
  gateText:'잠김 · 빛나는 포탑 수정의 퀴즈를 맞히면 다음 웨이브가 열려요', clearText:'웨이브 클리어! 포탑 수정 퀴즈로 다음 웨이브를 여세요',
  winTitle:'성문을 끝까지 지켰어요!', winMsg:'이번 단원의 핵심을 잘 알고 있네요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'}
};
const mapOf=u=>u&&MAPS[u.map]?u.map:'zones';
const TIMED_EVERY = 30, TIMED_NEW = 50, STATION_RECHARGE = 30, CARD_CHANCE = .5;
/* 평화 모드: 직접 싸우지 않고 퀴즈와 맵의 일(배달 · 포탑 지휘)로 진행해요 */
let PEACE=false, PEACE_RUN=false;
try{ PEACE=localStorage.getItem('gsd-peace')==='1'; }catch(e){}
const PEACE_MAPS=['island','defense'], PARCEL_TIME=30, PEACE_TURRET=26, PEACE_RECHARGE=14;
const PEACE_TXT={
 island:{short:'몬스터 없이 택배 배달만 해요. 제한 시간 안에 배달하면 별을 받아요.',
  desc:'몬스터 없는 평화로운 섬이에요. 물류 센터의 택배를 마을로 배달하세요. 상자를 집으면 퀴즈가 나오고, 30초 안에 배달하면 별을 받아요.',
  rules:['<b>택배:</b> 북쪽 부두 물류 센터에 상자가 와요. 다가가면 집어 들고 4지선다나 O/X 문제가 나와요. 맞히면 빨리 달려요','<b>제한 시간:</b> 상자를 든 뒤 30초 안에 배달 깔개에 서면 ★ 별을 받아요. 늦어도 배달은 돼요','<b>단계 4개:</b> 단계마다 배달할 상자가 늘어나요. 다 배달하면 지식의 수정 퀴즈로 다음 단계를 열어요','<b>점수:</b> 정답 · 배달 · 별이 많을수록 높아요. 게임 오버는 없어요'],
  winTitle:'오늘 배송 끝!',winMsg:'섬 마을 사람들이 택배를 모두 받았어요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'},
 defense:{short:'직접 싸우지 않아요. 퀴즈로 포탑을 깨워 안개 정령을 막는 지휘관이 돼요.',
  desc:'나는 성의 지휘관! 직접 싸우지 않아요. 성문 앞 수정의 퀴즈를 맞혀 포탑을 깨우면, 포탑이 다가오는 안개 정령을 정화해요.',
  rules:['<b>지휘관:</b> 공격 대신 수정 3개를 오가며 퀴즈를 풀어요. 맞히면 그 포탑이 26초 동안 빛을 쏴요. ❄️ 얼음 = 정령이 느려져요 · 🔥 불꽃 = 둘레 정령도 함께 · ⚡ 번개 = 3마리까지 이어져요','<b>안개 정령:</b> 나는 공격하지 않고 성문으로만 가요. 오기 전에 북소리와 빨간 화살표로 어느 길인지 알려 줘요. 성문 체력이 0이 되면 끝나요','<b>🔨 성문 수리대:</b> 바깥 성문 옆 작업대에 서면 O/X 문제. 맞히면 성문 +15%','<b>돌발 퀴즈:</b> 맞히면 성문 수리 +10%','<b>지식 카드:</b> 정화된 정령이 떨어뜨려요. 주우면 O/X 문제','<b>마지막 단계:</b> 거대한 안개 정령의 보호막 4개는 퀴즈 정답으로만 깨져요'],
  winTitle:'안개를 모두 걷어 냈어요!',winMsg:'퀴즈로 포탑을 지휘해 성을 지켰어요. 아래 틀린 문제를 한 번 더 읽어 보고 마무리해요.'}
};
let LOC_TIME = 25;
const HERO={hp:1.5,dmg:1.45,spd:1.12,quiz:.75,loc:18,score:1.5};
/* 난이도: 쉬움·보통은 3웨이브, 어려움·영웅은 4웨이브 (평화 모드·파티는 따로) */
const LEVELS={
 easy:  {name:'쉬움',  k:{hp:.62,dmg:.55,spd:.72}, bk:{hp:.8,dmg:.75,spd:.93}, score:.8, waves:3, desc:'3웨이브 · 약한 몬스터 · 모드 기록 ×0.8'},   // 잡몹 상향(체력 +33% · 피해 +40% · 빠르기 +35%) 전과 비슷하게 · bk: 보스는 원래대로
 normal:{name:'보통',  k:{hp:1,dmg:1,spd:1},      score:1,  waves:3, desc:'3웨이브 · 내 실력에 맞춰요'},
 hard:  {name:'어려움',k:{hp:1.2,dmg:1.2,spd:1.05},score:1.2,waves:4, desc:'4웨이브 · 강한 몬스터 · 모드 기록 ×1.2'},
 hero:  {name:'영웅',  k:null,                     score:1.5,waves:4, desc:'4웨이브 · 아주 강함 · 모드 기록 ×1.5'}};
let LEVEL='normal'; try{ const l=localStorage.getItem('gsd-level'); if (LEVELS[l]) LEVEL=l; }catch(e){}
/* 어려움·영웅에서 보스 앞에 끼워 넣는 웨이브 */
const EXTRA_WAVE={
 zones:{name:'무역 장벽 해골 대부대', n:7, hp:125, spd:3.5, dmg:15, color:0x8b5cf6},
 general:{name:'해골 대부대', n:7, hp:125, spd:3.5, dmg:15, color:0x8b5cf6},
 glacier:{name:'매연 해골 대부대', n:7, hp:115, spd:3.3, dmg:14, color:0x8b5cf6},
 island:{name:'해적 해골 습격', n:4, hp:120, spd:3.4, dmg:14, color:0x8b5cf6, parcels:5, thieves:[{at:4,n:2},{at:18,n:2}]},
 defense:{name:'해골 대군세', n:0, hp:115, spd:3.0, dmg:13, color:0x8b5cf6, groups:[{n:6,at:0},{n:5,at:8,runner:true},{n:6,at:16},{n:4,at:24,runner:true}]}};
function wavesFor(key){ const base=WAVESETS[key]; const ex=EXTRA_WAVE[key]; if (!base||!ex||LEVELS[LEVEL].waves<4) return base; return base.slice(0,-1).concat([ex],base.slice(-1)); }
let MODE='normal', HERO_OPEN=false, DIFF=1;
/* 학교별 난이도: 0 보통 · 1 쉬움 · 2 아주 쉬움 (영웅 모드에는 적용 안 해요) */
const EASES=[{hp:1,dmg:1,spd:1,quiz:1,loc:0},{hp:.8,dmg:.75,spd:.92,quiz:1.25,loc:5},{hp:.65,dmg:.6,spd:.85,quiz:1.5,loc:10}];
let EASEF=EASES[0];
const TIME_BY_KIND = {mc:20, ox:10, cls:10};

