// Landmark architecture. All bearings use north = -Z; +Z is the front of each model.
const artCache={};
function clock(g,x,y,z,r){
 if(!artCache.dial)artCache.dial=picture(256,256,c=>{
   c.fillStyle='#ffe0a0';c.fillRect(0,0,256,256);
   for(let i=0;i<60;i++){
    const a=i*PI/30,f=i%5?106:88;
    path(c,[[128+f*Math.sin(a),128-f*Math.cos(a)],[128+115*Math.sin(a),128-115*Math.cos(a)]],'#5b2e1a',i%5?2:6);
   }
   c.lineCap='round';path(c,[[76,90],[128,128],[192,69]],'#45251a',9);disc(c,128,128,9,'#c07120');
 });
 post(g,x,y,z,r*1.12,.22,bark,44,PI/2);
 shape(g,new T.CircleGeometry(r,48),artCache.dial,x,y,z+.13);
 ring(g,x,y,z+.13,r,.067,gold,0);
}
function arched(g,x,y,z,w,h,col){
 const r=w/2,curve=new T.Shape();curve.moveTo(-r,0);curve.lineTo(r,0);curve.lineTo(r,h-r);curve.absarc(0,h-r,r,0,PI,false);curve.lineTo(-r,0);
 const geo=new T.ShapeGeometry(curve,18),uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h);
 return shape(g,geo,col,x,y,z);
}
function archFrame(g,x,y,z,w,h,r,c){
 const ht=h-w/2;
 for(const s of [-1,1]){
  post(g,x+s*w/2,y+ht/2,z,r,ht,c);
  for(const Y of [y+.1,y+ht])post(g,x+s*w/2,Y,z,r*1.36,.18,c);
 }
 ring(g,x,y+ht,z,w/2,r,c,0,0,0,PI,24);
}
function portalArt(){
 return picture(512,640,c=>{
  c.fillStyle=twoTone(c,0,640,'#378dde','#c8fbff');c.fillRect(0,0,512,640);
  for(let i=0;i<18;i++)disc(c,between(0,512),between(70,320),between(14,45),'#ffffff54');
  path(c,[[0,390],[70,325],[110,330],[170,296],[226,314],[336,228],[410,286],[500,270],[512,535],[0,535]],'#63a489');
  c.fillStyle='#f9f4df';c.fillRect(328,145,8,99);c.fillRect(315,158,34,21);c.fillRect(331,90,3,69);
  disc(c,332,90,6,'#fe9061');
  for(let i=0;i<42;i++){
   const x=between(-20,512),v=between(258,424),w=between(14,46);c.fillStyle=choose(['#2c6684','#eefbff','#547f9d','#7fa4be']);c.fillRect(x,v,w,480-v);
   for(let a=v+6;a<480;a+=9){c.fillStyle='#fff6c8af';c.fillRect(x+3,a,w-7,3)}
  }
  c.fillStyle=twoTone(c,460,640,'#68b4e5','#d1f5f0');c.fillRect(0,460,512,180);
  c.fillStyle='#b9432a';c.fillRect(0,453,512,12);
  for(let x=-60;x<550;x+=130){c.fillRect(x,461,14,44);c.beginPath();c.arc(x+65,453,65,PI,TAU);c.strokeStyle='#d75e41';c.lineWidth=7;c.stroke()}
  for(let i=0;i<85;i++){c.fillStyle='#fff5c0a0';c.fillRect(rand()*512,between(477,640),between(10,60),2)}
 });
}
function book(g,x,y,z,sc){
 const t=group(g,x,y,z);t.scale.setScalar(sc);t.rotation.x=.41;
 for(const d of [-1,1]){
  const p=group(t);p.rotation.z=d*.23;
  box(p,d*.68,0,0,1.4,.12,1.7,wood);box(p,d*.68,.07,0,1.39,.045,1.69,gold);
  for(let i=0;i<5;i++)box(p,d*.65,.1+i*.035,0,1.31-i*.014,.034,1.57,i%2?'!#ffdb86':'!#fffae2');
  for(let i=0;i<8;i++)box(p,d*.62,.264,-.6+i*.15,i%3===0?.67:.98,.012,.024,ochre);
 }
 post(t,0,.04,0,.12,1.74,gold,12,PI/2);
}
function library(w){
 const lib=group(w.land,0,0,-13);
 const r=5.68, C='#f4ce95';
 post(lib,0,4,0,r,7.3,C,64);
 for(const [h,a,H,c] of [[.19,6.85,.38,'#bd8c68'],[.49,6.55,.25,cream],[.72,6.23,.23,ivory],[1,5.85,.42,ochre],[4.23,5.98,.26,cream],[4.42,6,.14,gold],[7.44,5.95,.38,ivory],[7.8,6.09,.26,ochre],[8,6,.21,gold]])post(lib,0,h,0,a,H,c,64);
 const windowTex=picture(96,192,c=>{
   c.fillStyle=twoTone(c,0,192,'#ffb845','#622e29');c.fillRect(0,0,96,192);
   for(let f=0;f<4;f++){
    for(let i=3;i<90;i+=9){let h=between(13,30);c.fillStyle=choose(['#ffde71','#ad5144','#ffe09b','#147e7c','#853530']);c.fillRect(i,45+f*46-h,8,h)}
    c.fillStyle='#69352b';c.fillRect(0,44+f*46,96,5);
   }
   const grd=c.createLinearGradient(0,0,69,173);grd.addColorStop(0,'#fff6c094');grd.addColorStop(1,'#ff792f00');c.fillStyle=grd;c.fillRect(0,0,96,192);
 });
 for(let i=0;i<16;i++){
  const p=group(lib,0,0,0,(i+.5)*PI/8);
  post(p,0,4.38,5.69,.195,6.67,ivory,10);
  for(const y of [1.36,4.04,4.75,7.14])post(p,0,y,5.69,.27,.21,gold,10);
  const a=group(lib,0,0,0,i*PI/8);
  if(i===0)continue;
  for(const Y of [1.32,4.76]){
   if(Y<3&&(i===1||i===15))continue;
   arched(a,0,Y,r+.035,1.37,2.41,windowTex);
   archFrame(a,0,Y,r+.08,1.47,2.48,.093,wood);
   box(a,0,Y+.99,r+.11,.065,1.97,.07,wood);
   box(a,0,Y+1.65,r+.12,1.43,.065,.07,wood);
   box(a,0,Y,r+.12,1.75,.15,.32,ivory);
  }
 }
 // Ribbed, turquoise enamel dome and rotating brass astronomy instrument.
 const dome=new T.SphereGeometry(1,48,16,0,TAU,0,PI/2);
 scaled(shape(lib,dome,teal,0,8.08,0),5.66,3.78,5.66);
 for(let i=0;i<20;i++){
  const rib=group(lib,0,8.08,0,TAU*i/20);
  scaled(ring(rib,0,0,0,1,.012,i%5===0?gold:'#56a49b',0,0,0,PI/2,16),5.69,3.82,5.69);
  const a=i*TAU/20;post(lib,5.94*Math.cos(a),8.48,5.94*Math.sin(a),.063,.82,ochre);
  ball(lib,5.94*Math.cos(a),8.94,5.94*Math.sin(a),.11,.11,.11,gold);
 }
 for(const f of [.22,.44,.66])ring(lib,0,8.08+3.78*f,0,5.67*Math.sqrt(1-f*f),.045,'#529488');
 for(const y of [8.27,8.74])ring(lib,0,y,0,5.94,.051,gold);
 post(lib,0,11.9,0,.92,.29,gold,32);post(lib,0,12.32,0,.13,.72,ochre);
 const orb=group(lib,0,13.56,0);ball(orb,0,0,0,.4,.4,.4,amber,2);
 for(const [x,y,z,rr] of [[0,0,0,1.27],[1.16,0,.05,1.66],[.55,.69,0,1.46],[-.68,.17,0,1.22]])ring(orb,0,0,0,rr,.069,gold,x,y,z);
 rod(orb,-.55,-1.43,0,.55,1.43,0,.044,amber);batch(orb);animate(w,orb,t=>{orb.rotation.y=t*.26});
 // Front room around the arch.
 for(let i=0;i<4;i++)box(lib,0,.106+i*.205,6.88-i*.44,6.7-i*.31,.212,2.42, i%2?cream:'#d7a976');
 archFrame(lib,0,.82,5.94,5.05,5.15,.32,ivory);
 archFrame(lib,0,.82,6.11,4.63,4.96,.105,gold);
 arched(lib,0,.8,6.05,4.59,4.94,portalArt());archFrame(lib,0,.82,6.12,4.42,4.89,.048,amber);
 for(let i=-1;i<=1;i+=2){
  const side=group(lib,i*3.32,0,4.87,i*.5);
  box(side,0,2.44,0,1.01,2.68,.1,darkTeal);box(side,0,2.4,.08,.82,2.46,.08,teal);
  ring(side,0,2.55,.162,.28,.035,gold,0);box(side,0,2.56,.18,.4,.4,.05,amber,0,0,.785);
  vlLantern(lib,i*2.72,3.54,6.02);
 }
 clock(lib,0,7.34,6.1,1.06);
 book(lib,0,1,7.14,1.31);
 for(let i=0;i<12;i++){
  const a=box(lib,0,0,0,.22,.3,.009,i%3===0?amber:'!#fff9ce');
  animate(w,a,t=>{const m=(t*.21+i*.129)%1;
   a.position.set((i%2?1:-1)*(.74+1.11*Math.sin(m*PI)),1.6+m*3.6,7.42-m*1.5);a.rotation.set(t+i,t*.6+i,m*3);a.scale.x=.23*Math.sin(PI*m);a.scale.y=.3*Math.sin(PI*m)});
 }
 w.rect(0,-13,12.4,11.7,10);w.rect(0,-6.15,6.72,2.28,1.35);
 w.spot('library','시간의 도서관',0,-3.75,0,-5.55,5.66,'사탐시의 책 열기','book');
}
function railway(w){
 const g=group(w.land,-16,0,-20);
 for(const x of [-7.5,-4.5,-1.5,1.5,4.5,7.5]){
  post(g,x,2.05,2.35,.14,4.1,darkTeal);
  for(const y of [.34,3.64])post(g,x,y,2.35,.22,.3,gold);
  archFrame(g,x,1.1,1.1,2.74,2.6,.12,teal);
  box(g,x,2.5,-.5,2.98,4,3,cream);
  for(const s of [-1,1]){box(g,x+s*.53,2.16,1.06,.96,1.85,.1,vlMats().win);box(g,x+s*.53,2.14,1.14,.067,1.9,.11,bark)}
 }
 for(const s of [-1,1]){box(g,0,4.65,s*1.51,19.56,.36,3.54,teal,.4*s);box(g,0,4.03,s*3.13,19.55,.17,.24,gold)}
 post(g,0,5,0,2,2.9,cream,8);tube(g,0,7.5,0,.04,2.4,2.63,teal,8);clock(g,0,5.88,2.06,.78);ball(g,0,8.91,0,.19,.19,.19,gold,1);
 sign(g,0,3.47,2.65,'세계 탐험역',3.9,.85);box(g,0,.12,1.3,19,.24,4.56,'#c5a98e');
 const viaduct=group(w.land,0,0,-25.5);
 for(let j=-6;j<=6;j++){const a=j*7;
  box(viaduct,a,1.51,0,1.45,3.02,2.54,'#977765');
  box(viaduct,a,4.82,0,7.03,1.21,2.5,'#ba8971');
  for(const z of [.93,-.93])ring(viaduct,a+3.5,1.83,z,3.05,.49,'#e9bf92',0,0,0,PI,16);
 }
 for(let i=0;i<2;i++)box(viaduct,0,5.53,i?.69:-.69,91,.19,.17,iron);
 const train=group(w.land,0,6.19,-25.5);
 for(let j=0;j<4;j++){
  let x=-6.16*j;
  box(train,x,0,0,5.98,.35,2.13,'#34313a');box(train,x,.23,0,5.85,.16,2.14,gold);
  if(j){
   box(train,x,1.25,0,5.77,1.91,2.03,j===1?'#7b2532':darkTeal);
   for(let s of [-1,1])for(let v=-2;v<=2;v++)box(train,x+v,1.5,s*1.023,.82,.88,.05,amber);
   box(train,x,2.32,0,5.92,.29,2.35,teal);
  }else{
   box(train,-1.98,1.35,0,1.77,2.44,2.07,teal);
   box(train,-1.98,2.57,0,2.25,.24,2.44,darkTeal);
   for(const s of [-1,1])box(train,-1.98,1.85,s*1.06,1.23,1,.044,amber);
   post(train,.63,1.09,0,.89,3.84,darkTeal,20,0,0,PI/2);
   for(const v of [-.96,1.7,2.48])post(train,v,1.09,0,.925,.12,gold,20,0,0,PI/2);
   tube(train,1.52,2.53,0,.51,.27,1.35,iron);post(train,1.52,3.22,0,.53,.11,gold);
   ball(train,2.62,1.19,0,.2,.39,.39,amber,2);
  }
  for(const d of [-1,1])for(const k of [-2,-.88,.88,2]){
   post(train,x+k,-.14,d*.94,.47,.19,iron,12,PI/2);
   post(train,x+k,-.14,d*1.06,.25,.05,red,10,PI/2);
  }
 }
 batch(train);animate(w,train,t=>train.position.x=((t*4.5+32)%114)-44);
 for(let j=0;j<10;j++){const puff=ball(w.land,0,0,0,1,1,1,'#fff4ea');
  animate(w,puff,t=>{const f=(j*.1+t*.48)%1;puff.position.set(train.position.x+1.4-f*4.7,9.39+f*3.8,-25.55+.25*Math.cos(t+j));puff.scale.setScalar(.1+.68*Math.sin(f*PI))})}
 w.rect(-16,-20.5,18.5,4.9,5);w.spot('rail','세계 탐험역',-16,-15.14,-16,-16.83,4.05,'탐험지 고르기','train');
}
function dungeon(w){
 const g=group(w.land,17,0,-19,-.17);
 for(let i=0;i<21;i++){
  const a=i*2.399,r=between(3,6),h=between(1,4.3);
  ball(g,Math.cos(a)*r,h*.35,-2.4+Math.sin(a)*1.9,between(2.2,3.65),h*1.32,2.65,choose(['#746684','#705873','#806c78','#594f6b'])).rotation.z=rand();
 }
 for(const s of [-1,1]){
  box(g,s*2.4,1.89,2,1.01,3.78,1.34,'#645c77');
  for(let j=0;j<5;j++)box(g,s*2.4,.45+j*.8,2.12,1.24,.725,1.55,j%2?'#a18a90':'#937682');
  for(let j=0;j<6;j++){const x=s*between(2.95,5),z=between(1.94,3.69),h=between(.85,2.6);tube(g,x,.43*h,z,.31,.21,.86*h,'#965ad4',5);tube(g,x,h,z,0,.31,h*.28,'!#df96ff',5)}
  post(g,s*3,1.12,3.65,.13,2.24,iron);tube(g,s*3,2.18,3.65,.4,.13,.47,gold,8);ball(g,s*3,2.61,3.65,.26,.49,.26,amber);
 }
 for(let i=0;i<=12;i++){const a=i*PI/12;box(g,2.4*Math.cos(a),3.62+2.4*Math.sin(a),2.1,1.15,.57,1.55,i===6?gold:'#a491a2',0,0,a)}
 arched(g,0,.04,2.91,4.15,5.86,paint('!#412161'));archFrame(g,0,0,2.99,4.05,5.84,.085,'!#e3a5fd');
 const vortex=group(g,0,2.5,3);
 for(let j=1;j<=6;j++)ring(vortex,0,0,0,.28*j,.045,j%2?'!#bd67ea':'!#7841cd',0,0,j*1.2,PI*1.6,28);
 ball(vortex,0,0,0,.23,.23,.23,'!#ffddff');batch(vortex);animate(w,vortex,t=>vortex.rotation.z=t*.67);
 for(let j=0;j<4;j++)box(g,0,.07+j*.15,4.42-j*.42,5.7-j*.44,.16,1.12,'#98848a');
 w.rect(17,-19,11.5,8,6);
 w.spot('quiz','복습 던전',16,-13.35,16.32,-15.29,5.45,'도전하기','sword');
}
