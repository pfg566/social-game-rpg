const apartmentSkin=['#ecc99d','#eecfa7','#eee1b8','#eac8a1','#f4daa2'];

function home(i){
 const [x,z,a,w,d,p,label]=streets[i],col=rooftops[p],M=vlMats();
 const g=section(x,z,a,9),floor=g.position.y;
 const entry=zones[zones.length-1];
 // Reuse the detailed timber house including its side façades, dormers, flowers and chimney.
 const detail=entry.detail=group(g),back=d/2;
 const type={x:0,z:0,r:0,w,d,h:4.4,roof:col,shut:shutters[p],chim:i%2?1:-1};
 g.updateMatrixWorld(true);
 vlHouse2(type,detail);
 const ex=group(detail);
 block(ex,0,-.375,0,w+.22,1.11,d+.45,M.stone);
 if(i%4===1||i===0)veranda(ex,0,3.32,back+.4,w*.69);
 if(label){
  const q=i%2?1:-1;
  awning(ex,q*w*.29,2.65,back+.17,w*.33,i%2?teal:red);
  sign(ex,0,3.03,back+1.67*(i%4===1||!i)+.62,label,2.67,.72,i%2?'#155156':'#622e25');
  for(const s of [-1,1])post(ex,s*.75,3.51,back+.62+(i%4===1||!i?1.67:0),.031,.42,gold);
  planter(ex,-q*(w*.32),.38,back+.39,2);
  lamp(ex,q*w*.46,2.3,back+.31);
 }else if(i%3===1)planter(ex,2.45,.37,back+.56);
 if(i%3===0){
  const s=group(ex,-w*.31,6.98,d*.29);
  block(s,0,0,0,1.55,1.7,1.39,M.plaster);
  shingled(s,0,.76,0,1.23,1.64,.98,col,PI/2);
  placeWindow(s,0,0,.716,.91,1);
 }
 if(i===0||i===1||i===16||i===21||i===5||i===24){
  const tx=(i%2?-1:1)*(w*.5-.66),tz=back-.64;
  post(ex,tx,3.76,tz,1.22,7.52,M.stone,12);
  for(const y of [1,4.22,7.54])post(ex,tx,y,tz,1.36,.19,M.wood,12);
  for(const ang of [-1.047,0,1.047]){
   const t=group(ex,tx,0,tz,ang);archedLight(t,0,5.1,1.23,.7,1.33);
  }
  spire(ex,tx,7.62,tz,1.68,3.28,col,12);
  circleWall(x+Math.cos(a)*tx+Math.sin(a)*tz,z-Math.sin(a)*tx+Math.cos(a)*tz,1.21,9);
 }
 // Near the camera use the real geometry. The far version keeps the footprint and roof shape.
 batch(ex);
 const shell=entry.proxy=group(g);
 box(shell,0,2.62,0,w,5.76,d+.36,apartmentSkin[p]);
 box(shell,0,2.88,0,w+.09,.24,d+.51,bark);
 const pitch=.72;
 for(const k of [-1,1]){
  box(shell,0,5.46+.22*d,k*(d*.25+.2),w+1,.32,(d*.5+1.1)/Math.cos(pitch),col,k*pitch);
  for(let j=-1;j<=1;j++){
   const px=j*w*.32;
   box(shell,px,4.18,k*(back+.23),1.15,1.33,.12,bark);
   box(shell,px,4.2,k*(back+.31),.92,1.08,.13,'!#ffbd72');
  }
 }
 box(shell,0,1.34,back+.31,1.49,2.78,.16,wood);
 const tri=new T.Shape();tri.moveTo(-d*.5,0);tri.lineTo(d*.5,0);tri.lineTo(0,.435*d);tri.closePath();
 shape(shell,new T.ExtrudeGeometry(tri,{depth:w,bevelEnabled:false}),cream,-w/2,5.37,0,0,PI/2);
 batch(shell);shell.visible=false;
 for(const [dx,dz] of [[-w*.5,-back],[w*.5,back]]){
  const X=x+dx*Math.cos(a)+dz*Math.sin(a),Z=z-dx*Math.sin(a)+dz*Math.cos(a);
  if(riverEdge(X,Z)>2)plant('Bush_Common_Flowers',X,Z,.61);
 }
 VL_AO.push({x,z,r:w*.93,k:.68});
}
function plazaFloor(g,r){
 const tex=picture(1536,1536,c=>{
  const S=768;c.translate(S,S);
  c.fillStyle='#82644e';c.fillRect(-S,-S,1536,1536);
  for(let j=0;j<32;j++){
   const d=S-j*24,n=Math.round(d*.151),dark=[0,3,15,20,25].includes(j);
   for(let i=0;i<n;i++){
    const a=TAU*(i+(j%2)*.5)/n;
    c.beginPath();c.arc(0,0,d,a+.89/d,a+TAU/n-.89/d);c.arc(0,0,d-22.6,a+TAU/n-.89/d,a+.89/d,true);c.closePath();
    c.fillStyle=choose(dark?['#945738','#8e624b','#996848']:['#d7b58f','#eacda9','#dfbd93','#ded0ac','#cba784','#d8bba3']);c.fill();c.strokeStyle='#ffefc197';c.lineWidth=1;c.stroke();
   }
  }
  for(let k=0;k<12;k++){
   c.rotate(TAU/12);
   for(let i=0;i<6;i++){
    const y=399+i*46;
    path(c,[[0,y-18],[13,y],[0,y+18],[-13,y]],i===0?'#305963':'#a96c42');
   }
  }
  // Painted contact shading stays visible in the economy preset.
  const patch=(x,z,w,d,a=0)=>{
   c.save();c.translate(x*S/r,z*S/r);c.rotate(a);c.scale(w*S/r,d*S/r);
   const b=c.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,'#452112a1');b.addColorStop(.62,'#54261757');b.addColorStop(1,'#642e1300');disc(c,0,0,1,b);c.restore()
  };
  patch(.22,.34,3.63,3.52);
  for(const s of [-1,1]){
   for(const z of [-6,6])patch(10*s,z,2.28,1.28,s*1.19);
   patch(11*s,0,1.73,1.68);patch(s*7.4,10.74,2.12,1.93);
  }
  for(let k=0;k<85000;k++){c.fillStyle=k%2?'#fffad634':'#61371923';c.fillRect(rand()*1536-S,rand()*1536-S,between(1,4),between(1,3))}
 });
 const m=new T.MeshStandardMaterial({map:tex.map,roughness:.88});
 shape(g,new T.CircleGeometry(r,96),m,0,.018,0,-PI/2).castShadow=false;
}
function fountain(){
 const g=section(-42,6,0,16),M=vlMats();
 plazaFloor(g,14.48);
 for(const [r,y,h,c] of [[2.64,.085,.13,M.stone],[2.46,.24,.2,M.stoneLight],[2.29,.43,.31,M.stone],[2.33,.63,.12,M.stoneLight],[2.18,.72,.04,'#37b1ae']])post(g,0,y,0,r,h,c,40);
 for(let i=0;i<32;i++){
  const s=group(g,0,0,0,TAU*i/32);
  box(s,0,.76,2.28,.44,.14,.28,i%2?'#ddc095':'#efd5a6');
 }
 for(const [r,y,h,c] of [[.78,.8,.28,M.stone],[.6,1,.24,gold],[.41,1.54,1.02,M.stoneLight],[.58,2.01,.19,ochre],[1.17,2.33,.14,teal],[1.17,2.42,.09,gold],[.26,2.72,.66,M.stoneLight]])post(g,0,y,0,r,h,c,24);
 tube(g,0,2.18,0,1.14,.42,.4,'#326e70',32);
 const orb=group(g,0,3.45,0);
 ball(orb,0,0,0,.411,.41,.41,'!#7de4ff',2);ring(orb,0,0,0,.73,.045,gold,1.04,.25);
 ring(orb,0,0,0,.69,.039,gold,0);ring(orb,0,0,0,.62,.049,gold,.41,.62);
 batch(orb);animated(orb,t=>orb.rotation.y=t*.64);
 const drops=[];const falling=new T.MeshBasicMaterial({color:VL_LIN('#8fd9e2'),transparent:true,opacity:.63,depthWrite:false});
 for(let i=0;i<10;i++){
  const a=i*TAU/10,b=Math.sin(a),d=Math.cos(a);
  const p=new T.QuadraticBezierCurve3(new V(1.09*b,2.44,1.09*d),new V(1.59*b,2.53,1.59*d),new V(1.72*b,.73,1.72*d));
  shape(g,new T.TubeGeometry(p,9,.044,5,false),falling,0,0,0);
  ring(g,1.72*b,.746,1.72*d,.19,.011,'!#b0faf6',PI/2,0,0,TAU,16);
  for(let j=0;j<14;j++)drops.push([a,j/14,rand()]);
 }
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(drops.length*3),3);geo.setAttribute('position',pos);
 const mist=new T.Points(geo,new T.PointsMaterial({color:0xddefff,size:.078,opacity:.83,transparent:true,depthWrite:false}));mist.frustumCulled=false;g.add(mist);
 updates.push(t=>{if(!g.visible)return;drops.forEach(([a,b,v],i)=>{const f=(t*1.41+b)%1,k=1.15+.6*f+f*v*.19;pos.setXYZ(i,Math.sin(a+.14*v)*k,2.43+.43*f-2.1*f*f,Math.cos(a+.14*v)*k)});pos.needsUpdate=true});
 for(const s of [-1,1]){
  for(const z of [-6,6]){
   const x=10*s,seat=group(g,x,0,z,-s*1.19);
   block(seat,0,.47,0,2.86,.18,.84,M.woodLight,.91);
   for(const j of [-1,1]){
    block(seat,1.13*j,.34,0,.18,.7,.62,M.wood);
    block(seat,0,.96+j*.15,-.34,2.78,.21,.09,M.woodLight,.88);
   }
   circleWall(x-42,z+6,1.33,1.25);
  }
  const x=11*s;
  post(g,x,.29,0,.92,.57,M.stone,12);
  for(let j=0;j<10;j++)plant(j%2?'Flower_3_Group':'Plant_7',x-42+Math.sin(j*2.4)*.61,6+Math.cos(j*2.4)*.61,.44,j,undefined,.5);
  post(g,x,2.72,0,.094,5.5,M.iron);ball(g,x,5.65,0,.23,.23,.23,gold);
  for(const z of [-1,1])lamp(g,x,3.92,z*.22);
 }
 for(const s of [-1,1]){
  bunting(g,[s*15,5.9,-12],[s*11,5.64,0],14);
  const x=s*7.4;
  garden(g,x,0,10.74,1.26);
  post(g,x,3.29,10.74,.102,6.48,M.wood,10);pennant(g,x,6.72,10.74,s===1?teal:red);
  for(const h of [1.42,3.52,5.71,6.28])post(g,x,h,10.74,.127,.121,gold);
  bunting(g,[x,6.12,10.74],[s*11,5.58,0],12,true);
  circleWall(-42+x,16.74,1.25,3.6);
 }
 finish(g);
}
function townHall(){
 const g=section(-42,-10,0,16),M=vlMats(),roof='#266569';
 block(g,0,3.18,0,15.1,6.34,7.7,M.plasterW);
 block(g,0,.55,0,15.6,1.12,8.02,M.stone);
 shingled(g,0,6.36,0,15.38,7.86,3.71,roof);
 for(const s of [-1,1]){
  const front=group(g,0,0,0,s>0?0:PI);
  for(const h of [1.1,3.71,6.22])block(front,0,h,3.94,15.3,.21,.29,M.wood,.81);
  for(let i=-3;i<=3;i++)block(front,i*2.45,3.6,3.98,.19,5.37,.25,M.wood,.87);
  for(const i of [-1,1]){
   for(const x of [3.66,6.12]){
    archedLight(front,x*i,1.32,4.015,1.33,1.92);
    placeWindow(front,x*i,4.89,4.025,.99,1.39,0,'#713c2b',true);
   }
   const dorm=group(front,4.63*i,7.78,2.71);
   block(dorm,0,0,0,1.64,1.49,1.6,M.plaster);
   shingled(dorm,0,.75,0,1.4,1.84,.97,roof,PI/2);clock(dorm,0,.07,.86,.49);
   for(let j=0;j<3;j++)block(front,i*(2.67+2.22*j),1.96,4.97,.29,3.92,.32,M.wood,.95);
   block(front,4.87*i,3.64,4.53,5.21,.21,1.94,M.roof(roof),2.9,.29);
   for(const x of [2.72,7.06])lamp(front,x*i,2.72,5.11);
  }
 }
 block(g,0,5.89,3.51,4.72,11.78,4.27,M.stone);
 block(g,0,5.7,5.67,4.38,3.38,.14,M.plasterW);
 for(const y of [4.02,7.26,11.11,11.78]){
  block(g,0,y,3.52,5.03,.29,4.7,M.woodLight,.87);
  box(g,0,y+.21,3.52,5.11,.106,4.77,gold);
 }
 for(const s of [-1,1]){
  block(g,s*2.19,5.7,5.73,.28,11.31,.2,M.wood,.78);
  archedLight(g,s*1.05,4.62,5.81,1.14,2.07);
  for(const y of [1.3,3.68,7.69,10.58])block(g,s*2.23,y,5.79,.45,.29,.38,M.stoneLight);
 }
 crestDoor(g,0,.23,5.83,2.45,3.27);
 for(let s=0;s<4;s++)block(g,0,.06+s*.069,6.84-s*.23,3.87-s*.14,.13,.68,M.stoneLight);
 clock(g,0,9.25,5.794,1.56);
 for(const k of [-1,1])clock(group(g,0,0,3.5,k*PI/2),0,9.25,2.4,1.42);
 ring(g,0,9.25,5.91,1.88,.057,gold,0);
 for(let i=0;i<8;i++){
  const a=i*PI/4+.393,x=1.98*Math.sin(a),z=3.51+1.98*Math.cos(a);
  post(g,x,13.13,z,.152,2.55,M.wood,8);
  for(const h of [12.12,14.05])post(g,x,h,z,.207,.19,gold,8);
 }
 tube(g,0,13.22,3.51,.43,.85,1.08,ochre,16);post(g,0,12.66,3.51,.92,.18,gold,16);
 spire(g,0,14.26,3.51,2.97,4.58,roof,8);
 pennant(g,0,19.53,3.51,red);
 for(const s of [-1,1]){
  const a=group(g,7.61*s,0,3.21);
  post(a,0,3.6,0,1.22,7.21,M.stone,12);
  for(let k=-1;k<=1;k++)archedLight(group(a,0,0,0,k*PI/3),0,4.62,1.247,.68,1.59);
  spire(a,0,7.23,0,1.79,3.42,roof);
  circleWall(-42+7.61*s,-6.79,1.21,10.5);
 }
 rectWall(-42,-4.87,5.02,2.05,0,16);finish(g);
}
function createBuildings(){streets.forEach((_,i)=>home(i));townHall();fountain();libraryHill();station();}

function libraryHill(){
 const g=section(0,-79,0,18),M=vlMats();
 block(g,0,2.45,0,22,7.7,10.8,M.stoneLight,2.2);
 block(g,0,3.71,0,22.25,5.84,11,M.plasterW);
 shingled(g,0,6.6,0,22.6,11,3.45,'#34426b');
 for(const y of [.61,1.15,5.63,6.44])block(g,0,y,0,22.48,.26,11.23,M.stone);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const v=group(g,s*(4.65+i*1.8),0,5.56);
   archedLight(v,0,1.55,0,1.23,3.65);
   ring(v,0,4.51,.05,.42,.044,gold,0);
   post(v,s*.91,3.25,.06,.14,6.29,M.stoneLight);
   for(const h of [.9,1.29,5.48,6.1])post(v,s*.91,h,.06,.216,.26,M.stone);
  }
  const wing=group(g,s*10.34,0,4.66);
  post(wing,0,3.8,0,1.39,8.6,M.stone,12);post(wing,0,6.4,0,1.48,3.13,M.plaster,12);
  for(let j=0;j<8;j++)archedLight(group(wing,0,0,0,j*PI/4),0,5.25,1.51,.71,2.23);
  spire(wing,0,8,0,1.87,4.3,'#34426b',12);
  planter(g,6.72*s,.41,5.92,3.89);lamp(g,s*3.88,2.7,6.25);
 }
 for(const s of [-1,1]){
  for(const z of [8.8,13]){
   const x=(z===8.8?6.55:5.28)*s,y=terrain(x,z-79)-g.position.y;
   streetlight(g,x,y,z,darkTeal);
   garden(g,x,y,z,1.15);circleWall(x,z-79,1.12,3.89);
  }
  const a=group(g,3.15*s,0,6.08,.14*s);
  block(a,0,3.28,0,.47,6.64,.43,M.stone);
  for(const h of [.42,5.84,6.48])block(a,0,h,0,.78,.4,.68,M.stoneLight);
  box(a,0,4.69,.28,.91,2.57,.059,darkTeal);
  box(a,0,4.62,.35,.5,.5,.064,gold,0,0,PI/4);
 }
 const a=group(g,0,0,.85);
 facadeTrim(a,5.46,8.33);
 post(a,0,4.57,0,5.47,9.84,M.stoneLight,32);post(a,0,10.4,0,4.19,3.9,M.plaster,32);
 for(const [h,r,m] of [[6.8,5.56,M.stone],[7.23,5.56,gold],[9.38,5.62,wood],[9.61,4.82,gold],[12,4.65,darkTeal],[12.32,4.79,gold]])post(a,0,h,0,r,.25,m,32);
 for(let j=0;j<16;j++){
  const b=group(a,0,0,0,j*PI/8);
  archedLight(b,0,9.82,4.21,1,1.91);post(b,.74,10.91,4.14,.107,2.36,wood);
  if(j>1&&j<15)post(b,0,3.55,5.48,.25,6.9,M.stone,10);
 }
 shape(a,new T.SphereGeometry(4.63,32,18,0,TAU,0,PI/2),M.roof('#397176'),0,12.35,0);
 for(let j=0;j<8;j++)ring(group(a,0,12.35,0,j*PI/8),0,0,0,4.65,.056,gold,0,0,0,PI);
 post(a,0,16.92,0,.62,.37,wood);post(a,0,17.43,0,.136,.91,gold);
 const sky=group(a,0,18.58);ball(sky,0,0,0,.59,.59,.59,amber,2);
 ring(sky,0,0,0,1.1,.06,gold,.45);ring(sky,0,0,0,1.38,.07,gold,-.84,.45);
 animated(sky,t=>sky.rotation.y=t*.32);
 arched(a,0,.39,5.52,4.77,5.1,portalArt());archFrame(a,0,.38,5.58,4.82,5.15,.19,wood);
 archFrame(a,0,.38,5.68,5.22,5.34,.076,gold);
 sign(a,0,6.13,5.8,'별마루 도서관',4.22,.87,darkTeal);
 post(a,0,.23,6.52,2.89,.46,M.stoneLight,36);post(a,0,.63,6.52,1.5,.36,wood,32);book(a,0,.91,6.58,1.53);
 circleWall(0,-71.62,2.79,1.65);finish(g);
}
function station(){
 const g=section(-91,5,PI/2,16),M=vlMats();
 block(g,0,2.47,0,24,5.3,8,M.stone);block(g,0,3.46,0,24.2,3.85,8.22,M.plaster);
 for(let j=-4;j<=4;j++){
  const x=j*2.64;
  if(j){archedLight(g,x,.87,4.158,1.88,3.69);block(g,x,2.16,4.31,2.06,.096,.1,M.wood)}
  block(g,x+1.29,2.64,4.2,.29,5.38,.38,M.stoneLight);
  block(g,x+1.29,1.1,4.33,.45,2.24,.48,M.stone);
 }
 shingled(g,0,5.47,0,24.55,8.37,2.19,'#416062');
 for(const s of [-1,1]){
  for(const x of [2.7,6.9,11.25]){
   post(g,s*x,1.73,6.66,.1,3.5,iron);
   post(g,s*x,.42,6.66,.234,.83,darkTeal);
   for(const d of [-1,1])rod(g,s*x,2.45,6.66,s*x+d*.79,3.34,6.66,.061,iron);
   lamp(g,s*x,2.66,6.66);
   circleWall(-84.34,5-s*x,.14,3.2)
  }
  block(g,6.25*s,3.69,5.47,11.6,.18,3.64,M.roof('#2c5152'),1.9,.21);
  box(g,6.25*s,3.32,7.22,11.85,.14,.16,gold);
  planter(g,8.73*s,.52,4.64,4);
  garden(g,s*6.41,0,10.66,1.11);streetlight(g,s*6.41,0,10.66,red);
  circleWall(-80.34,5-s*6.41,1.11,3.93);
  for(let j=0;j<4;j++){
   const scale=j===3?.62:.88;
   box(g,s*(9.24+(j%2)*.91),j===3?1.205:.44,5.55+Math.floor(j/2)*.91,scale,scale,scale,M.crate);
  }
 }
 block(g,0,5.07,2.3,5.55,10.21,4.58,M.stoneLight);
 block(g,0,7.7,2.3,5.73,4.9,4.67,M.wood);
 for(const y of [4.95,5.23,9.97])block(g,0,y,2.3,6.13,.18,5.11,M.stoneLight);
 clock(g,0,7.63,4.67,1.88);crestDoor(g,0,0,4.71,2.93,3.75);
 sign(g,0,4.15,6.92,'세계 탐험역',5.15,1.12,'#245047');
 shingled(g,0,10,2.3,5,5.91,2.4,'#305360',PI/2);
 pennant(g,0,13.41,2.3,red);
 finish(g);
 const rail=section(-98,0,PI/2,85,0),viaduct=group(rail);

 for(let j=-11;j<=11;j++){const a=j*7;
  box(viaduct,a,-1.49,0,1.45,9.02,2.54,'#977765');
  box(viaduct,a,4.82,0,7.03,1.21,2.5,'#ba8971');
  for(const z of [.93,-.93])ring(viaduct,a+3.5,1.83,z,3.05,.49,'#e9bf92',0,0,0,PI,16);
 }
 for(let i=0;i<2;i++)box(viaduct,0,5.53,i?.69:-.69,161,.19,.17,iron);
 const train=group(rail,0,6.19,0);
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
 batch(train);animated(train,t=>train.position.x=((t*5.6+90)%191)-84);
 for(let j=0;j<10;j++){const puff=ball(rail,0,0,0,1,1,1,'#fff4ea');
  animated(puff,t=>{const f=(j*.1+t*.48)%1;puff.position.set(train.position.x+1.4-f*4.7,9.39+f*3.8,.25*Math.cos(t+j));puff.scale.setScalar(.1+.68*Math.sin(f*PI))})}
 finish(rail);
}
