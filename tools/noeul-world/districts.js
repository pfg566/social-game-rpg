const symbols=['flag','leaf','market','stage'];
const themes=[
 {name:'학년 초',west:'우리 반 박람회',east:'개울 마을',short:'박람회',desc:'다섯 모둠이 여행지의 생활 모습을 소개해. 전시가 끝난 자리에 어떤 시설을 만들면 좋을까?',issue:'탐험에서 찾은 단서를 누구에게 어떤 방식으로 소개할까?'},
 {name:'생태 마을',west:'습지 공원',east:'공동 온실',short:'생태',desc:'연못과 박람회 터를 연결해 습지를 복원했어. 관찰로 건너편에는 온실과 공동 텃밭을 만들었지.',issue:'새들이 둥지를 틀었어. 관찰하려는 사람과 새를 함께 배려하려면 출입 시간을 어떻게 정할까?'},
 {name:'교역 마을',west:'상설 시장',east:'화물 선착장',short:'교역',desc:'탐험역과 선착장에서 물건을 받아 상설 시장에 공급해. 광장에도 물건을 나르는 수레가 오가게 됐어.',issue:'물건을 배달하는 수레와 광장에 놀러 온 학생이 자주 마주쳐. 통행 시간과 경로를 어떻게 정할까?'},
 {name:'축제 마을',west:'별빛 공연장',east:'강변 여관',short:'축제',desc:'야외 무대를 열고 광장에 축제 등을 걸었어. 강 건너엔 관람객이 묵을 여관과 강변 산책길이 생겼지.',issue:'야간 공연을 더 보고 싶은 관객과 일찍 쉬고 싶은 주민이 있어. 공연을 몇 시까지 허용할까?'}
];
const colors=['#9663c5','#3a90de','#e99b23','#df4f4e','#34a586'];
function stringLights(g,a,b,h,fest=false){
 const [x,z]=a,[X,Z]=b,t=fest?14:11;
 for(let k=0;k<=t;k++){
  const p=k/t,v=x+(X-x)*p,u=z+(Z-z)*p,H=h-3.15*p*(1-p);
  if(k===0||k===t){post(g,v,h/2,u,.07,h+.25,wood);ball(g,v,h+.25,u,.135,.135,.135,gold)}
  if(k>0){
   const f=(k-1)/t;rod(g,v,H,u,x+(X-x)*f,h-3.15*f*(1-f),z+(Z-z)*f,.022,wood,4);
   const c=fest?['!#ff8672','!#ffef9c','!#f8af36','!#ffafd2'][k%4]:colors[k%5];
   if(fest){ball(g,v,H-.26,u,.2,.25,.2,c,2);post(g,v,H-.03,u,.13,.08,gold);post(g,v,H-.52,u,.1,.09,red);post(g,v,H-.65,u,.035,.21,red)}
   else scaled(tube(g,v,H-.22,u,.235,0,.446,c,4,0,Math.atan2(x-X,z-Z)),1,1,.22);
  }
 }
}
function stall(g,x,z,a,c,type=0){
 const h=group(g,x,0,z,a);
 box(h,0,.43,0,2.17,.8,.95,wood);box(h,0,.87,0,2.38,.11,1.08,oak);
 for(const s of [-1,1])post(h,s*1.05,1.18,-.36,.061,2.37,bark,6);
 for(let j=0;j<9;j++){
  box(h,(j-4)*.294,2.27,0,.297,.058,1.73,j%2?cream:c,.28);
  box(h,(j-4)*.294,1.925,.813,.296,.23,.056,j%2?cream:c);
 }
 for(let j=0;j<3;j++){
  box(h,(j-1)*.72,1,0,.69,.18,.9,oak);
  for(let k=0;k<12;k++){
   const X=(j-1)*.72+(k%3-1)*.195,Z=(Math.floor(k/3)-1.45)*.205;
   ball(h,X,1.14+rand()*.07,Z,.11,.105,.11,['#ed5637','#ecab1d','#87be3a','#875376'][((j+type)%4)]);
  }
 }
}
function gardenHouse(w){
 const g=group(w.land,22.6,0,12,-1.45);
 box(g,0,.28,0,8,.56,6.1,'#c89f77');
 const glass=new T.MeshLambertMaterial({color:VL_LIN('#79dddf'),transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
 const roof=new T.SphereGeometry(1,20,9,0,TAU,0,PI/2);
 scaled(shape(g,roof,glass,0,3.2,0),4.16,3.32,3.14);
 for(let i=0;i<7;i++){
  const x=-3.9+1.3*i;for(const z of [-3,3])post(g,x,1.85,z,.08,2.95,darkTeal,8);
  const f=Math.sqrt(1-(x/4.16)**2);
  scaled(ring(g,x,3.2,0,1,.025,gold,0,PI/2,0,PI,20),3.14*f,3.32*f,3.14*f);
 }
 for(const s of [-1,1]){
  for(const y of [.65,3.17]){box(g,0,y,s*3,8.04,.18,.15,teal);box(g,s*3.94,y,0,.15,.18,6.06,teal)}
  plane(g,0,1.89,s*3,7.8,2.5,glass);plane(g,s*3.95,1.89,0,6,2.5,glass,0,PI/2);
 }
 post(g,0,6.55,0,.7,.21,teal);ball(g,0,6.81,0,.24,.24,.24,gold,2);
 for(const x of [-2.7,-1.6,1.6,2.7])for(const z of [-1.3,1.2,4.45]){
  box(g,x,.33,z,1,.66,1.97,wood);
  for(let i=0;i<5;i++){
   const top=between(1.2,z>4?1.75:3);post(g,x,top/2,z-.73+i*.36,.033,top,'#3d7f43',5);
   for(let s of [-1,1])ball(g,x+s*.18,top-.2,z-.73+i*.36,.23,.19,.18,'#68a848');
   ball(g,x,top,z-.73+i*.36,.14,.16,.14,i%2?'#ee6945':gold);
  }
 }
 w.rect(22.42,12,7.55,8.95,5.9);
}
function marsh(w){
 // Broad timber trail with open entrances into a wetland overlook.
 const x=-14.9,z=13.6,g=group(w.land,x,0,z);
 w.water(x,z,6.9,6.68,true);
 for(let i=0;i<52;i++){
  let a=i*.421, r=between(3,6.1),u=Math.cos(a)*r,v=Math.sin(a)*r;
  if(u>0&&Math.abs(v)<2)continue;
  post(g,u,.084,v,.35,.028,'#529253',8);
  if(i%3===0){for(let j=0;j<6;j++){const f=j*PI/3;ball(g,u+Math.sin(f)*.12,.17,v+Math.cos(f)*.12,.086,.112,.086,'#ffa1b7')}ball(g,u,.19,v,.1,.09,.1,gold)}
 }
 for(let i=0;i<22;i++){
  const X=i*.31+.3,Z=Math.sin(i*.28)*.44;
  box(g,X,.088,Z,.306,.14,2.21,i%2?'#b1784c':'#c08a5b');
  if(i%3===2){for(const s of [-1,1]){post(g,X,.525,Z+s*1.035,.074,.97,wood,6);
   if(i<20)rod(g,X,.92,Z+s*1.035,X+.93,.92,Math.sin((i+3)*.28)*.44+s*1.035,.07,oak)}}
 }
 post(g,0,.09,0,2.45,.2,oak,8);
 for(let i=0;i<8;i++){
  const a=TAU*(i+.5)/8;
  post(g,2.1*Math.cos(a),1.69,2.1*Math.sin(a),.092,3.14,bark,8);
 }
 for(let j=0;j<4;j++)tube(g,0,3.37+j*.4,0,1.8-.55*j,2.89-.6*j,.68,['#a87335','#eaba63','#d8913c','#eabd69'][j],8);
 ball(g,0,4.97,0,.16,.2,.16,gold);
 for(let i=0;i<2;i++){
  const b=group(g,2+i*.95,0,-2.1-i*.6,-.7);
  ball(b,0,.27,0,.21,.14,.36,ivory,2);ball(b,0,.43,.21,.137,.13,.135,teal,2);box(b,0,.41,.34,.12,.053,.16,gold);
 }
 w.rules.push((X,Z)=>{const a=X-x,b=Z-z;return (a/7.12)**2+(b/6.89)**2<1&&Math.hypot(a,b)>1.95&&(a<0||Math.abs(b-.44*Math.sin((a-.3)*.904))>.74)});
 gardenHouse(w);
 for(const s of [-1,1]){
  const a=group(w.land,5.84*s,0,-1.48,-s*.7);
  box(a,0,.55,0,2.45,.15,.62,oak);box(a,0,.99,-.35,2.4,.5,.11,oak);
  for(const i of [-1,1])box(a,i*.88,.3,0,.14,.55,.5,iron);
  w.rect(5.84*s,-1.48,2.2,.9,1);
 }
}
function exhibit(w){
 const g=w.land;
 for(let i=0;i<5;i++){
  const a=(i-2)*.685-.75,x=-14+Math.sin(a)*5.37,z=13.5-Math.cos(a)*5.37;
  const hut=group(g,x,0,z,-a);
  for(let j=0;j<8;j++){
   const c=j%2?ivory:colors[i];
   shape(hut,new T.CylinderGeometry(.06,1.94,1.66,1,1,true,j*PI/4,PI/4),c,0,3.16,0);
   shape(hut,new T.CylinderGeometry(1.94,1.91,.3,1,1,true,j*PI/4,PI/4),c,0,2.19,0);
   const ang=j*PI/4;post(hut,1.77*Math.sin(ang),1.13,1.77*Math.cos(ang),.041,2.26,wood,5);
  }
  post(hut,0,4.14,0,.037,.77,ochre,6);box(hut,.32,4.35,0,.64,.33,.04,colors[i]);
  box(hut,0,.49,.59,2.22,.98,.67,oak);box(hut,0,.98,.59,2.36,.09,.77,cream);
  sign(hut,0,1.45,.09,['아시아','유럽','아프리카','아메리카','오세아니아·극지'][i],2.39,.58,darkTeal);
  for(let j=-2;j<=2;j++)box(hut,j*.38,1.045,.81,.32,.045,.39,(j%2===0)?colors[i]:ivory);
  w.circle(x,z,1.47,3.85);
 }
 const globe=group(g,-14,1.59,13.55);
 post(g,-14,.48,13.55,.39,.96,ochre);post(g,-14,.12,13.55,.77,.23,wood);
 ball(globe,0,0,0,.79,.79,.79,'#227eb4',3);
 ring(globe,0,0,0,.92,.044,gold,.94,.4,0);
 ring(globe,0,0,0,.87,.047,gold,0,0,0);
 for(let i=0;i<9;i++){const a=i*2.4,b=between(-1,1),s=Math.cos(b);
  const m=ball(globe,.745*Math.sin(a)*s,.745*Math.sin(b),.745*Math.cos(a)*s,.245,.18,.105,i%2?'#bcca5d':'#4da36c',1);m.rotation.set(-b,a,0,'YXZ')}
 batch(globe);animate(w,globe,t=>globe.rotation.y=t*.4);w.circle(-14,13.55,.8,2);
 stringLights(g,[-19.4,7.9],[-9.6,9.81],4.8);
}
function cottage(g,x,z,a,col,s=1){
 const h=group(g,x,0,z,a);h.scale.setScalar(s);
 box(h,0,1.48,0,4.4,2.95,3.5,cream);box(h,0,.3,0,4.54,.6,3.6,'#a9836b');
 for(let i=0;i<2;i++){
  const d=i?1:-1;
  box(h,d*1.22,3.64,0,3.04,.21,4.2,col,0,0,-d*.61);
  box(h,d*1.33,1.79,1.8,.99,1.22,.16,vlMats().win);
  box(h,d*1.33,1.77,1.915,.055,1.24,.08,bark);
  for(const z of [-1.76,1.76])box(h,d*2.16,1.55,z,.18,3.1,.18,bark);
 }
 const tri=new T.Shape();tri.moveTo(-2.2,0);tri.lineTo(2.2,0);tri.lineTo(0,1.53);tri.closePath();
 shape(h,new T.ExtrudeGeometry(tri,{depth:3.5,bevelEnabled:false}),ivory,0,2.94,-1.75);
 box(h,0,2.95,1.79,4.5,.16,.14,bark);box(h,0,1.04,1.8,1.02,2.07,.15,vlMats().door);box(h,1.46,4.3,-.65,.54,1.52,.6,bark);
}
function bazaar(w){
 const g=w.land;
 const hall=group(g,-16,0,13,.99);
 for(const s of [-1,1]){
  box(hall,0,4.27,1.59*s,10.93,.25,3.96,'#ba4733',s*.52);
  box(hall,0,3.39,3.25*s,11,.18,.16,gold);
  for(let i=-2;i<=2;i++)post(hall,2.54*i,1.74,s*2.65,.138,3.45,wood,8);
 }
 box(hall,0,5.24,0,11.2,.25,.26,ochre);
 for(let i=-1;i<=1;i++)stall(hall,i*3.27,1.7,0,['#3a67a9','#b93528','#208880'][i+1],i+1);
 sign(hall,0,3.68,3.4,'노을 교역소',3.7,.85);w.rect(-16,13,8,9,5.24);
 const boat=group(g,13.17,0,17.8,.17);
 tube(boat,0,.49,0,1.35,.94,.76,wood,12).scale.z=2.63;
 tube(boat,0,.87,0,1.36,1.4,.17,ochre,12).scale.z=2.64;
 post(boat,0,2.44,0,.062,3.4,bark);box(boat,.57,3.7,0,1.12,.66,.06,red);
 for(let i=0;i<7;i++)box(boat,between(-.68,.65),1.22+(i===6?.6:0),between(-1.5,1.51),.7,.7,.76,vlMats().crate);
 batch(boat);animate(w,boat,t=>{boat.position.y=.029+.055*Math.sin(t*1.45);boat.rotation.z=.025*Math.cos(t)});
 const dock=group(g,18.26,0,17);
 for(let i=0;i<15;i++)box(dock,0,.16,i*.38-2.67,4.9,.31,.36,i%2?wood:oak);
 for(let i=0;i<8;i++)box(dock,between(-.4,1.83),.74,between(-2,2),.83,.86,.86,vlMats().crate);
 post(dock,-1.8,1.86,1,.18,3.71,wood);box(dock,-2.91,3.68,1,3.44,.26,.29,oak);rod(dock,-1.8,2.2,1,-3.8,3.66,1,.096,bark);
 post(dock,-4.26,3.01,1,.039,1.21,iron);box(dock,-4.26,2.25,1,.75,.74,.75,vlMats().crate);
 cottage(g,22,10.5,-1.37,'#a74933',1.3);w.rect(22,10.5,4.7,6.1,6);w.rect(18.8,17,3.3,4.7,2);
 const cart=group(g,5.19,0,5.36,.82);
 for(let i=0;i<2;i++){const s=i?1:-1;ring(cart,s*.83,.55,0,.49,.088,bark,0,PI/2,0,TAU,18);for(let j=0;j<4;j++)box(cart,s*.83,.55,0,.08,1,.05,oak,j*.78);box(cart,s*.6,.77,1.05,.076,.091,3.1,wood)}
 box(cart,0,.8,0,1.61,.57,1.82,oak);for(let i=0;i<4;i++)box(cart,(i%2-.5)*.65,1.36,(Math.floor(i/2)-.5)*.7,.64,.62,.63,vlMats().crate);
 w.circle(5.19,5.36,1.38,1.7);
}
function festival(w){
 const g=w.land,h=group(g,-15.4,0,14.2,1.46);
 post(h,0,.42,0,4.6,.83,'#88432e',36);post(h,0,.84,0,4.66,.11,'#df9955',36);
 box(h,0,3.17,-1.86,7.1,4.8,.28,'#312355');box(h,0,5.63,-.95,9.48,.56,3.96,'#922238');
 for(let s of [-1,1]){
  for(let j=0;j<5;j++)post(h,s*(2.76+j*.27),3.05,-.23,.26,5.22,j%2?'#a21a45':'#d33348');
  post(h,s*3.58,2.74,-.22,.91,.21,gold);post(h,s*4.34,2.89,-.33,.14,5.61,gold);
  for(let j=0;j<4;j++)ball(h,s*(j+.5),5.16,.99,.69,.58,.18,j%2?'#df314a':'#b31843',2);
 }
 for(let i=-3;i<=3;i++)ball(h,i,.98,3.91-.15*i*i,.13,.13,.13,amber,2);
 for(let i=0;i<24;i++)ball(h,between(-2.5,2.5),between(1.4,5.27),-1.68,.055,.055,.055,amber);
 ring(h,0,5.66,1.1,.72,.09,gold,0);sign(h,0,5.53,1.26,'별빛 공연장',3.1,.67,'#581132');
 for(let j=-1;j<=1;j++){
  const instrument=group(h,j*1.92,1.54,j===0?1.49:.37);
  if(j){post(instrument,0,0,0,.49,.91,red,16);post(instrument,0,.45,0,.5,.04,ivory);ring(instrument,0,.41,0,.5,.046,gold)}
  else {post(instrument,0,.09,0,.04,1.46,iron);ball(instrument,0,.88,0,.117,.15,.129,iron,2)}
 }
 w.circle(-15.4,14.2,4.66,5.4);
 stringLights(g,[-8.6,8],[-8,-2],5.41,true);stringLights(g,[8.6,8],[8,-2],5.41,true);stringLights(g,[-8.6,8],[8.6,8],6.38,true);
 cottage(g,22,11.88,-1.4,'#7e2e53',1.56);w.rect(22,11.88,5.55,6.92,7);
 stringLights(g,[18.2,8.3],[18.2,16.6],3.6,true);
 for(let i=0;i<20;i++){
  const z=between(7.8,21.4);if(Math.abs(z-12.8)<1.65)continue;
  const x=creek(z)+between(-1.65,1.65);
  box(g,x,.19,z,.26,.34,.26,i%3?amber:'!#fe928c');box(g,x,.05,z,.32,.065,.32,red);
 }
}

// A single emblem ties the plaza paving, entrance banners and the chosen project together.
function plazaDecor(w,t){
 const g=w.land,palette=[null,['#147261','#72c89a'],['#ae4029','#ef9751'],['#522a65','#bd4983']][t];
 function crest(c){
  c.save();c.translate(64,64);
  c.strokeStyle='#ffe5a0';c.fillStyle='#ffe5a0';c.lineWidth=4;c.lineCap='round';
  if(t===1){
   c.beginPath();c.moveTo(-17,17);c.quadraticCurveTo(-31,-14,23,-24);c.quadraticCurveTo(25,19,-17,17);c.fill();
   path(c,[[-22,23],[-8,5],[7,-6]],palette[0],4);
  }else if(t===2){
   c.beginPath();c.arc(0,0,21,0,TAU);c.stroke();
   path(c,[[0,-13],[9,0],[0,13],[-9,0]]);
  }else{
   path(c,Array.from({length:10},(_,j)=>[Math.sin(j*PI/5)*(j%2?11:27),-Math.cos(j*PI/5)*(j%2?11:27)]));
  }
  c.restore();
 }
 const inlay=picture(512,512,c=>{
  for(const [r,col] of [[255,'#7a4631'],[250,'#ffdb85'],[244,palette[0]],[226,palette[1]],[221,'#ffe39c'],[217,palette[0]]])disc(c,256,256,r,col);
  for(let j=0;j<24;j++){
   c.save();c.translate(256,256);c.rotate(j*TAU/24);c.translate(-25.6,-261);c.scale(.4,.4);crest(c);c.restore()
  }
 });
 shape(g,new T.RingGeometry(.851,1,80),inlay,0,.006,2.5,-PI/2).scale.setScalar(5.63);
 const cloth=picture(128,192,c=>{
  c.fillStyle=palette[0];c.fillRect(0,0,128,192);
  c.lineWidth=3;c.strokeStyle='#ffcf7b';c.strokeRect(6,5,116,181);
  crest(c);
  for(const s of [-1,0,1])path(c,[[64+s*24,116],[64+s*24,166-Math.abs(s)*18]],'#ffd498',5);
 });
 for(const s of [-1,1]){
  const a=group(g,s*4.6,0,9.3,-s*.3);
  post(a,0,2.18,0,.085,4.32,wood);post(a,0,.36,0,.29,.72,ochre);
  post(a,0,4.12,0,.065,1.94,gold,10,0,0,PI/2);
  ball(a,0,4.56,0,.18,.18,.18,amber);
  plane(a,0,2.97,.1,1.46,2.19,cloth);
  w.circle(4.6*s,9.3,.28,4.28);
  if(t===1){
   for(let j=0;j<6;j++){
    const x=s*(5.09+.52*j),z=8.67-j*.33;
    ball(g,x,.37,z,.67,.54,.64,j%2?'#2a7948':'#468a42');
    for(let k=0;k<7;k++)ball(g,x+between(-.49,.49),between(.62,1.11),z+between(-.5,.5),.17,.14,.15,k%2?'#ffe8ec':'#f58ab1');
   }
  }
  if(t===3){
   for(const [x,z] of [[4.6,9.3],[7.12,-.6],[3.4,-3.6],[5.5,6.48]]){
    post(g,x*s,.33,z,.31,.66,wood,6);post(g,x*s,.92,z,.31,.62,amber,6);tube(g,x*s,1.39,z,.036,.46,.4,'#c03a4c',6);
    w.circle(x*s,z,.26,1.48);
   }
  }
 }
 if(t===1){
  for(const s of [-1,1]){
   for(let i=0;i<9;i++){
    const x=4.6*s,z=8.37-i*.31;
    post(g,x,.19,z,.34,.38,wood,9);
    ball(g,x,.58,z,.44,.47,.43,i%2?'#52a55b':'#32986a');ball(g,x,.98,z,.19,.19,.19,i%2?'#ffb9ba':'#fff9e4');
   }
   w.rect(4.6*s,7.1,.6,2.88,.95);
  }
 }else if(t===2){
  stringLights(g,[-7.85,5.5],[7.85,5.5],5.21);
  for(const [x,z,a,col] of [[-19.85,14.9,1.3,teal],[-15,18.5,2.48,red],[-10.45,18.56,-2.84,'#357bb1'],[22.12,17,-1.48,teal]]){
   stall(g,x,z,a,col);w.rect(x,z,2.58,1.96,2.42);
  }
  for(const [x,z] of [[-5.56,7.27],[-6.6,6.8],[-6.4,7.69]]){
   box(g,x,.48,z,.92,.96,.92,vlMats().crate);w.rect(x,z,.94,.94,1.03);
  }
 }else{
  stringLights(g,[-5.75,-3.35],[5.75,-3.35],5.95,true);
  for(const [x,z] of [[-5,6],[-5.3,-.79],[5.3,-.79],[6,5.88]]){
   const h=group(g,x,0,z,Math.atan2(-x,2.5-z));
   post(h,0,.32,0,.6,.65,red);post(h,0,.67,0,.6,.06,ivory);ring(h,0,.59,0,.59,.047,gold);
   rod(h,-.42,.71,-.28,.35,.75,.31,.036,bark);rod(h,.42,.71,-.28,-.35,.75,.31,.036,bark);
   w.circle(x,z,.6,.78);
  }
 }
}
