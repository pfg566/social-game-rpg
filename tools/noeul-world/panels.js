const glyphs={
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 5-1.4 8.8L8 19l1.8-9Z" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14M6 9l3 1m6 0 3-1"/>',
 house:'<path d="M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 5 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8m2 3q5 1 4 6"/>',
 vote:'<path d="M2 12h20v9H2ZM6 12 3 8l9-6 6 8-3 2M9 9l2 1 2-4M7 16h10"/>',
 leaf:'<path d="M20 3C10 6 1 4 4 18c8 4 17 1 16-15ZM3 22 16 9m-6 6-1-5m1 5 5 1"/>',
 market:'<path d="M4 10v11h16V10M2 9l2-6h16l2 6q-2 5-5 1-3 4-5 0-3 4-5 0-3 4-5-1ZM9 21v-6h6v6"/>',
 stage:'<path d="m12 2 3 6.4 7 1-5 4.9 1.2 7-6.2-3.4-6.2 3.4L7 14 2 9.4l7-1Z"/>',
 train:'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 10h14m-7-7v7m-4 8-3 4m11-4 3 4M8 14h1m6 0h1"/>',
 bridge:'<path d="M2 19v-8q10-13 20 0v8M2 15h20M7 15V7m10 8V7M3 21h18"/>',
 sword:'<path d="M9 14 10 9 18 2l4 .1-.1 4-8 8-4 1M5 12l8 8m-5-4-6 6M3 18l3 3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M9 3h6l.6 2.4 2.1 1.2 2.4-.6 2.3 5-1.9 1.7.3 2.6 1 2-4.6 3.4-2.1-1.5-2.1.4-1 2.2-5.2-1.5-.2-2.5-1.6-1.5-2.6-.1-.8-5.6 2.4-1.2.9-2.1-.9-2.1Z"/>',
 close:'<path d="M5 5 19 19M5 19 19 5"/>',
 view:'<path d="m2 7 6-4 8 4 6-4v14l-6 4-8-4-6 4ZM8 3v14m8-10v14"/>',
 flag:'<path d="M5 22V4q4-3 8 0t8 0v10q-5 3-9 0t-7 0"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
};
function ico(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[name]||glyphs.compass)+'</svg>'}
const tutorial=[
 ['탐험 준비','지리의 힘','기사가 루미의 왼쪽에서 오른쪽으로 이동했어. 루미가 그대로라면 어떤 설명이 바뀔까?',['루미의 위도와 경도','기사를 기준으로 본 루미의 위치'],1,'자리는 그대로여도 다른 대상과의 관계에 따라 상대적 위치는 달라져.'],
 ['아시아','아시아','강수량이 많은 시기와 적은 시기가 뚜렷한 곳에서 농사 계획을 세울 때 가장 먼저 볼 자료는?',['월별 강수량 그래프','철도 노선도'],0,'비가 집중되는 시기를 파악하면 물을 확보할 때와 필요한 때를 비교할 수 있어.'],
 ['유럽','유럽','시내의 자동차 통행을 줄이려는 도시가 선택하면 좋을 정책은?',['도심에 주차장 늘리기','자전거 도로와 대중교통 연결하기'],1,'여러 교통수단을 편리하게 이용할 수 있다면 자동차를 대신할 선택지가 늘어나.'],
 ['아프리카','아프리카','아프리카의 다양성을 보여 줄 전시를 기획해 보자. 어떤 자료가 좋을까?',['여러 지역의 자연환경과 도시 생활 사진','초원 한 곳에서만 촬영한 동물 사진'],0,'대륙 전체를 한 모습으로 일반화하지 않으려면 다양한 지역과 생활 모습을 함께 살펴야 해.'],
 ['아메리카','아메리카','아메리카에 본사를 두고 여러 국가에 생산 시설을 운영하는 기업의 활동을 살피려면?',['본사가 있는 도시 이름만 표시하기','본사와 생산 시설 사이의 연결을 지도에 표시하기'],1,'초국적 기업의 활동은 여러 지역의 생산과 소비를 연결해.'],
 ['오세아니아와 극지방','오세아니아와 극지방','낮은 태평양 섬에 해수면 상승이 미칠 영향을 살피려면 어떤 자료가 중요할까?',['해안의 높이와 주민 거주지 분포','인근 국가의 공용어 목록'],0,'지대가 낮은 해안과 생활 공간이 얼마나 겹치는지 확인해 봐.'],
 ['사탐중학교','인간과 사회생활','기사는 학급 대표로서 회의에 참석해야 하는데, 같은 시간에 가족의 가게 일도 돕기로 했어. 어떤 상황일까?',['역할 갈등','문화 전파'],0,'서로 다른 지위에서 기대되는 역할을 동시에 수행하기 어려워 생기는 갈등이야.'],
 ['문화 거리','다양한 문화의 이해','빈 행사장 사진에 “박람회 취소”라는 글이 붙었어. 무엇부터 할까?',['사진만 보고 친구들에게 공유하기','사진을 찍은 시각과 공식 공지 확인하기'],1,'사실인 사진도 게시한 맥락에 따라 다른 뜻으로 전달될 수 있어.'],
 ['시민 광장','민주주의와 시민','공연장에 찬성하는 주민이 더 많아. 반대 의견은 어떻게 다룰까?',['표결 전에 반대 이유를 듣고 수정안 검토하기','찬성하는 주민만 토론에 참여시키기'],0,'다수결과 함께 소수 의견을 존중하는 태도도 중요해.'],
 ['사탐시청','정치과정과 시민 참여','선거 뒤에 주민이 이어 갈 수 있는 참여는?',['다음 선거까지 관심 끊기','공약 이행을 살피고 의견 제안하기'],1,'주민은 정책이 실행되는 과정도 지켜보고 평가할 수 있어.'],
 ['법원','일상생활과 법','시장 전시대가 무너졌어. 공정한 모의 재판을 위해 무엇이 필요할까?',['먼저 도착한 사람의 말만 듣기','양쪽의 주장과 사진 등 증거 확인하기'],1,'각자 의견을 말할 기회를 주고 자료를 토대로 판단해야 해.'],
 ['인권 센터','인권과 기본권','계단만 있는 공연장에 휠체어를 이용하는 시민이 오고 싶대. 어떻게 바꿀까?',['경사로와 이동 공간 마련하기','입구에 계단을 한 단 더 추가하기'],0,'모두가 공연을 즐길 수 있도록 이동을 막는 장벽이 무엇인지 살펴보자.']
];
const card=$('body'),pop=$('curtain');
let toastTimer,panelActions=[];
function toast(s,ms=2850){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function dismiss(){pop.hidden=true;stopInput();$('screen').focus({preventScroll:true})}
function button(text,fn,cls='select',symbol){
 const i=panelActions.push(fn)-1;
 return '<button class="'+cls+'" data-choice="'+i+'">'+(symbol?ico(symbol):'')+text+'</button>';
}
function modal(category,title,make){
 stopInput();stopPath();$('toast').hidden=true;$('category').textContent=category;$('title').textContent=title;panelActions=[];
 card.innerHTML=make();card.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=panelActions[b.dataset.choice]);
 pop.hidden=false;$('modal').scrollTop=0;$('close').focus({preventScroll:true});
}
function gridButtons(items,n=2){return '<div class="grid '+(n===3?'col3':'')+'">'+items.join('')+'</div>'}
const activeClass=b=>'select'+(b?' active':'');
function meeting(n=room||1){
 const k=record.plans[n],a=record.answers[n]||[0,0,0];
 modal('노을 광장  /  마을 회의','박람회 터에 무엇을 만들까?',()=>
  gridButtons([1,2,3].map(i=>button(i+'반',()=>meeting(i),activeClass(i===n))),3)+
  '<p>'+n+'반이 선택한 1년 뒤 모습은 <b>'+themes[k].name+'</b>이야. 아래 안을 누르면 이 반의 마을에 바로 반영돼.</p>'+
  '<div class="stack">'+[1,2,3].map(i=>button(themes[i].west+' + '+themes[i].east+(k===i?'<span class="right">현재</span>':''),()=>decide(n,i,null),'select left',['','leaf','market','stage'][i])).join('')+'</div>'+
  '<hr><h3>교실 투표 결과로 정하기</h3><p class="hint">교실에서 손을 들어 투표한 뒤 각 안의 득표수를 입력해. 최다 득표 안으로 바뀌고, 동점이면 다시 투표해.</p>'+
  '<div class="grid col3">'+[1,2,3].map(i=>'<label>'+['','습지','시장','공연장'][i]+'<input aria-label="'+themes[i].west+' 득표수" id="vote'+i+'" type="number" inputmode="numeric" min="0" step="1" value="'+a[i-1]+'"></label>').join('')+'</div>'+
  '<div id="warn" role="status" class="issue"></div>'+
  button('득표 결과 적용',()=>tally(n),'cta','vote')+
  '<p class="hint">첫 실행 시 1반은 생태, 2반은 교역, 3반은 축제 예시로 시작해. 변경 내용은 이 기기의 브라우저에만 저장해.</p>');
}
function tally(n){
 const vals=[1,2,3].map(i=>$('vote'+i).value.trim());
 const a=vals.map(Number),top=Math.max(...a);
 if(vals.some(s=>s==='')||a.some(s=>!Number.isSafeInteger(s)||s<0)||!(top>0)){$('warn').textContent='득표수를 확인해 줘. 0 이상의 정수만 입력할 수 있어.';return}
 if(a.filter(q=>q===top).length>1){$('warn').textContent='최다 득표가 같아. 결선 투표를 해 보자.';return}
 decide(n,a.indexOf(top)+1,a);
}
function decide(n,id,a){
 record.plans[n]=id;record.answers[n]=a;remember();dismiss();changeRoom(n,true);
 toast(n+'반 · '+themes[id].west+' 결정'+(a?'  /  '+a.join(' · ')+'표':'')+(stored?'':'  /  이번 창에서만 유지돼요.'),4300)
}
function mapPanel(){
 modal('여행 지도  /  '+(room?room+'반 · ':'')+themes[district].name,'어디로 갈까?',()=>
 '<p>장소를 누르면 길을 따라 걸어가고, 도착하면 활동이 열려. 바로 이동하려면 오른쪽 화살표를 눌러 봐.</p>'+
 '<div class="stack">'+pois.map(p=>'<div class="flex">'+button(p.title+'<span class="right">'+Math.round(flatDist(leader.position.x,leader.position.z,p.x,p.z))+' m</span>',()=>walkTo(p.x,p.z,p),'select left',p.symbol)+
 button('<span>바로</span>',()=>jump(p),'select warp','arrow')+'</div>').join('')+'</div>'+
 button('광장 입구로 돌아가기',()=>{dismiss();positionAt(origin.x,origin.z)},'subtle','house'));
}
function lessons(start,end){
 const city=start===7;
 modal(city?'시간의 도서관  /  사회탐구':'세계 탐험역  /  출발 안내',city?'사탐시로 통하는 책':'탐험 열차의 목적지',()=>
 '<p>'+(city?'책에서 사탐시의 여섯 장소를 만날 수 있어. 장소를 골라 단원별 문제를 풀어 보자.':'여행지를 선택하고 탐험 문제를 풀어 봐. 정답을 맞히면 내 여권에 도장이 찍혀.')+'</p>'+
 '<div class="stack">'+tutorial.slice(start-1,end).map((r,j)=>button((start+j)+'단원 · '+r[0]+'<span class="right">'+(record.stamps.includes(start+j)?'완료':'도전')+'</span>',()=>quiz(start+j,false),'select left')).join('')+'</div>'+
 button('내 여권 보기',passport,'subtle','book'))
}
let run=[],correct=0,answered=false;
function enterDungeon(){
 modal('복습 던전  /  세 개의 방','어느 문을 열까?',()=>'<p>문 하나를 고르면 해당 단원에서 세 문제가 나와. 정답을 맞힌 단원은 여권에 기록돼.</p>'+
  '<div class="stack">'+[[1,6,'세계 탐험'],[7,12,'사탐시'],[1,12,'모든 단원']].map(([a,b,s])=>button(s+'  ·  '+a+'~'+b+'단원',()=>{
   const ids=Array.from({length:b-a+1},(_,i)=>i+a);run=[];
   for(let i=0;i<3;i++)run.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
   correct=0;quiz(run[0],true);
  },'select left','sword')).join('')+'</div>');
}
function quiz(n,raid){
 answered=false;const q=tutorial[n-1];
 modal((raid?'복습 던전 · '+(4-run.length)+'/3   /   ':'')+n+'단원 · '+q[1],q[0],()=>
  '<p>'+q[2]+'</p><div class="stack">'+q[3].map((s,i)=>button((i?'② ':'① ')+s,()=>answer(i),'select left answer')).join('')+'</div><div id="result" role="status"></div>');
 function answer(i){
  if(answered)return;answered=true;const ok=i===q[4];
  if(ok&&!record.stamps.includes(n)){record.stamps.push(n);remember()}
  if(raid&&ok)correct++;
  card.querySelectorAll('.answer').forEach((b,j)=>{b.disabled=true;if(j===q[4])b.classList.add('ok');else if(i===j)b.classList.add('bad')});
  const r=$('result');
  r.innerHTML='<div class="record"><b>'+(ok?'정답이야! · '+n+'단원 도장':'정답은 '+(q[4]+1)+'번이야.')+'</b><p>'+q[5]+'</p></div>'+
   '<button class="cta">'+(raid?(run.length>1?'다음 방으로':'도전 결과 보기'):ok?'다른 단원 보기':'다시 풀기')+'</button>';
  r.querySelector('button').onclick=()=>{
   if(raid){
    run.shift();if(run.length){quiz(run[0],true);return}
    modal('복습 던전  /  탐험 결과','세 문제 중 '+correct+'개 정답',()=>'<p>내 여권에 '+record.stamps.length+'개 단원 도장이 있어.</p>'+button('다시 도전',enterDungeon,'cta')+button('여권 확인',passport,'subtle'));return
   }
   if(!ok)quiz(n,false);else if(n<7)lessons(1,6);else lessons(7,12);
  };
  r.querySelector('button').focus({preventScroll:true});$('modal').scrollTop=$('modal').scrollHeight;
 }
}
function passport(){
 modal('내 집  /  나의 탐험 기록','단원 도장 '+record.stamps.length+' / 12',()=>
  gridButtons(tutorial.map((q,i)=>button((i+1)+'단원'+(record.stamps.includes(i+1)?' ✓':''),()=>quiz(i+1,false),activeClass(record.stamps.includes(i+1)))),3)+
  '<p class="hint">단원을 누르면 문제를 다시 풀 수 있어. 여권은 이 브라우저에서 공유해.</p><hr>'+
  '<h3>내 캐릭터</h3>'+gridButtons(['lumi','knight'].map((k,i)=>button(i?'빨간 목도리 기사':'루미',()=>{setPref('hero',k);passport()},activeClass(settings.hero===k))))+
  button('단풍 여우 · '+(settings.pet?'함께 걷는 중':'쉬는 중'),()=>{setPref('pet',!settings.pet);passport()},'subtle','leaf'));
}
function localStory(id){
 const d=themes[district],k=room;
 const heading=id==='project'?d.west:id==='bank'?d.east:'마을 시장';
 const prompt=id==='shop'?[
  '박람회에 쓸 천막 천과 과일은 어디에서 왔을까? 상품 하나를 골라 생산지에서 우리 마을까지의 길을 그려 봐.',
  '공동 텃밭에서 수확한 채소를 팔고 싶어. 수확량이 적을 때는 어떻게 나누면 좋을까?',
  '배와 기차가 동시에 도착했어. 어떤 물건부터 옮길지 기준을 세워 봐.',
  '공연 날엔 손님이 많지만 평일엔 한산해. 축제가 없는 날에도 찾고 싶은 가게를 제안해 봐.'
 ][district]:d.issue;
 modal((k?k+'반 · ':'')+d.name+'  /  주민의 의뢰',heading,()=>'<p>'+d.desc+'</p><div class="record"><b>모둠에서 의논해 봐</b><p>'+prompt+'</p></div>'+
  (!k&&id==='project'?button('다섯 지역 문제 보기',()=>lessons(2,6),'cta','train'):'')+
  button('광장 회의 열기',()=>meeting(),'cta','vote')+button('마을로 돌아가기',dismiss,'subtle'));
}
function interact(id){
 if(id==='vote')meeting();else if(id==='home')passport();else if(id==='quiz')enterDungeon();else if(id==='rail')lessons(1,6);else if(id==='library')lessons(7,12);else localStory(id);
}
function setPref(id,v){settings[id]=v;if(id==='detail')resize();if(['hero','pet','party'].includes(id))arrangement()}
function pref(){
 const row=(label,id,opts)=>'<div class="row">'+label+'<div>'+opts.map(([v,s])=>button(s,()=>{setPref(id,v);pref()},activeClass(settings[id]===v))).join('')+'</div></div>';
 modal('환경 설정  /  조작법','마을 둘러보기',()=>
 row('캐릭터','hero',[['lumi','루미'],['knight','기사']])+row('총인원','party',[[1,'1명'],[2,'2명'],[25,'25명']])+
 row('단풍 여우','pet',[[true,'동행'],[false,'쉬기']])+row('화질','detail',[[0,'가벼움'],[1,'보통'],[2,'높음']])+
 row('장소 이름','pins',[[true,'표시'],[false,'숨김']])+
 '<div class="record"><b>걷기와 시점</b><p>WASD·방향키로 이동하고 Shift로 달려. 마우스 드래그로 둘러보고 휠로 거리를 바꿔. 바닥이나 지명을 눌러도 걸어갈 수 있어.</p><p>E 활동 · M 지도 · V 전경 · R 처음 위치 · Q 마을 회의<br>0 학년 초 · 1~3 반 선택 · Esc 닫기</p></div>'+
 '<p class="hint">한 기기에서 실행하는 체험판이야. 25명은 나와 가상 학생 24명이야. '+(stored?'학급별 결정과 도장은 이 브라우저에 저장돼.':'이 브라우저에선 창을 닫으면 기록이 사라져.')+'</p>');
}
