// All three samples use one fixed camera and the same local scene settings.
const trials=[['혼자',1,false],['25명 광장',25,false],['25명 분산',25,true]];
let bench=null,report=null;
function testPanel(){
 const show=(count,scatter)=>{
  dismiss();settings.party=count;settings.scatter=scatter;arrangement();
  if(count===25)positionAt(origin.x,origin.z);
  toast(count===25?(scatter?'가상 학생들이 여섯 곳에 흩어졌어.':'시계탑 광장에 25명이 모였어.'):'탐험 인원을 바꿨어.')
 };
 modal('성능 측정  /  B','25인 성능 테스트',()=>
  '<p>루미 12명과 기사 12명을 기기 안에서 움직여요. 학생 25명의 실제 인터넷 접속과 서버 부하는 측정하지 않아요.</p>'+
  '<h3>직접 걸어 보기</h3>'+gridButtons([[1,false,'혼자'],[2,false,'둘이'],[25,false,'25명 광장'],[25,true,'25명 분산']].map(([count,s,label])=>button(label,()=>show(count,s),activeClass(count===settings.party&&(count!==25||s===settings.scatter)))))+
  '<hr><h3>같은 자리에서 자동 비교</h3><p>광장에서 혼자, 25명 밀집, 25명 분산 순으로 비교해요. 각 구간은 준비 2초와 측정 10초로 구성돼요.</p>'+
  row('그래픽',qualityNames.map((n,i)=>[i,n]),settings.detail,n=>{settings.detail=n;quality();testPanel()})+
  button('36초 비교 시작',startRun,'cta','users')+(report?button('최근 측정 결과 보기',resultPanel,'subtle'):'')+
  '<p class="hint">측정 중 창 크기를 바꾸거나 탭을 떠나면 취소돼요. Esc 키로도 중단할 수 있어요.</p>')
}
function startRun(){
 if(bench)return;
 dismiss();if(photograph)photo();
 bench={index:0,rows:[],old:{party:settings.party,scatter:settings.scatter,x:P.x,z:P.z,angle:leader.rotation.y,ctl:{...ctl}},
  info:[qualityNames[settings.detail],canvas.width+' × '+canvas.height,VL_ENV.time,VL_ENV.weather,settings.hero,settings.pet?'동행':'없음']};
 $('game').classList.add('testing');$('run').hidden=false;press=null;stickPointer=null;
 prepareTrial();
}
function prepareTrial(){
 const b=bench,[name,count,scatter]=trials[b.index];
 settings.party=count;settings.scatter=scatter;
 arrangement();positionAt(origin.x,origin.z,0,.26,9.1);
 b.warm=null;b.times=[];b.duration=0;b.calls=0;b.faces=0;b.visible=0;b.tick=0;
 $('runTitle').textContent=(b.index+1)+' / 3   '+name+' 준비 중';
 $('runProg').value=b.index*12;
}
function summary(b){
 const n=b.times.length,times=b.times.slice().sort((a,b)=>a-b);
 const p=q=>times[Math.max(0,Math.ceil(n*q)-1)];
 return [trials[b.index][0],(1000*n/b.duration).toFixed(1),p(.95).toFixed(1),p(1).toFixed(1),
  (b.visible/n).toFixed(1),Math.round(b.calls/n),Math.round(b.faces/n),n];
}
function measure(now,elapsed){
 if(!bench)return;
 const b=bench;
 if(b.warm==null){b.warm=now;return}
 const span=now-b.warm;
 if(span<2000){$('runProg').value=b.index*12+span*.001;return}
 if(!b.tick){b.tick=now;return}
 if(elapsed<=0)return;
 b.times.push(elapsed);b.duration+=elapsed;
 b.calls+=renderer.info.render.calls;b.faces+=renderer.info.render.triangles;
 b.visible+=students.reduce((s,o)=>s+Number(o.visible),0)+(buddy.visible?1:0)+1;
 if(now-b.tick>170){
  b.tick=now;
  $('runTitle').textContent=(b.index+1)+' / 3   '+trials[b.index][0]+'  ·  '+(b.times.length*1000/b.duration).toFixed(1)+' FPS';
  $('runProg').value=b.index*12+2+b.duration*.001;
 }
 if(b.duration>=10000){
  b.rows.push(summary(b));
  if(++b.index<trials.length)prepareTrial();
  else{
   report={rows:b.rows,info:b.info,date:new Date().toLocaleString('ko-KR')};
   restoreRun();resultPanel();
  }
 }
}
function restoreRun(){
 const s=bench.old;bench=null;
 $('run').hidden=true;$('game').classList.remove('testing');
 settings.party=s.party;settings.scatter=s.scatter;arrangement();
 positionAt(s.x,s.z,s.ctl.yaw,s.ctl.pitch,s.ctl.dist);leader.rotation.y=s.angle;Object.assign(ctl,s.ctl);resize();
}
function cancelRun(){if(bench){restoreRun();toast('측정을 중단하고 원래 위치로 돌아왔어.')}}
const headers=['장면','평균 FPS','P95 (ms)','최장 (ms)','화면 내 인원 평균','평균 그리기 호출','평균 삼각형 수','프레임 수'];
function resultPanel(){
 modal('성능 측정  /  광장','측정 결과',()=>{
  const r=report,[detail,res]=r.info;
  const tr=cells=>'<tr>'+cells.slice(0,4).map(v=>'<td>'+v+'</td>').join('')+'</tr>';
  return '<p>'+r.date+'<br><b>'+detail+'</b> · '+res+' 픽셀</p><table><thead>'+tr(headers)+'</thead><tbody>'+r.rows.map(tr).join('')+'</tbody></table>'+
   '<p class="hint">평균 FPS는 높을수록, P95와 최장 프레임 시간은 낮을수록 부드러워요. P95는 전체 프레임 중 95%가 이 시간 안에 그려졌다는 뜻이에요. 30 FPS는 프레임당 약 33.3ms예요.</p>'+
   '<p class="record">'+(+r.rows[1][1]<30||+r.rows[1][2]>50?(detail==='절약'?'광장에 모였을 때 끊김이 생길 수 있어요. 창을 작게 해서 다시 비교해 보세요.':'광장에 모였을 때 끊김이 생길 수 있어요. 절약 모드에서도 비교해 보세요.'):'광장 밀집 장면이 평균 30 FPS 이상이에요. 실제 수업 환경의 통신 지연은 별도로 확인해야 해요.')+'</p>'+
   gridButtons([button('결과 저장 · CSV',downloadCSV,'cta'),button('다시 비교',testPanel)]);
 });
}
function downloadCSV(){
 const labels=['그래픽','해상도','시간대','날씨','캐릭터','단풍 여우'];
 const rows=[['측정 시각',...labels,...headers],...report.rows.map(r=>[report.date,...report.info,...r])];
 const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'}));
 a.download='Noeul_25_'+Date.now()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),7500)
}
