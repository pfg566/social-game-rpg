// Landmark architecture. All bearings use north = -Z; +Z is the front of each model.
const artCache={};
function clock(g,x,y,z,r){
 if(!artCache.dial){
  const face=vlCanvas(256,256,c=>{
   c.fillStyle='#ffe0a0';c.fillRect(0,0,256,256);
   for(let i=0;i<60;i++){
    const a=i*PI/30,f=i%5?106:88;
    path(c,[[128+f*Math.sin(a),128-f*Math.cos(a)],[128+115*Math.sin(a),128-115*Math.cos(a)]],'#5b2e1a',i%5?2:6);
   }
  });
  artCache.dial=picture(256,256,c=>c.drawImage(face,0,0));
  const texture=artCache.dial.map,pen=texture.image.getContext('2d');
  let prev=-1;
  updates.push(()=>{
   const minute=Math.floor((VL.envHour||0)*60);
   if(minute===prev)return;prev=minute;
   pen.drawImage(face,0,0);pen.lineCap='round';
   for(const [step,h,w] of [[720,64,11],[60,91,7]]){
    const a=TAU*minute/step;
    path(pen,[[128,128],[128+h*Math.sin(a),128-h*Math.cos(a)]],'#43251a',w);
   }
   disc(pen,128,128,10,'#c07120');texture.needsUpdate=true;
  })
 }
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

// Oak members, coursed stone, copper and shingle roofs use the village's original materials.
const rooftops=['#a3442b','#384f78','#316462','#80614b','#793a51'];
const shutters=['#294f41','#633930','#31554e','#3a5572','#653541'];
const block=(g,x,y,z,w,h,d,m,sc=1.85,rx=0,ry=0,rz=0)=>shape(g,vlBox(w,h,d,sc),m,x,y,z,rx,ry,rz);
function placeWindow(g,x,y,z,w,h,a=0,shut=false,flowers=false){
 const o=vlWindow(w,h,{box:flowers,shut});g.add(o);o.position.set(x,y,z);o.rotation.y=a;return o;
}
function animated(o,f){o.userData.keep=true;updates.push(f);return o}
function shingled(g,x,y,z,w,d,h,col,axis=0){
 const a=group(g,x,y,z,axis),M=vlMats(),pitch=Math.atan2(h,d*.5);
 const s=new T.Shape();s.moveTo(-d*.5,0);s.lineTo(0,h);s.lineTo(d*.5,0);s.closePath();
 for(const k of [-1,1]){
  const L=Math.hypot(d*.5,h)+.72;
  block(a,0,h*.5-.14,k*(d*.25+.13),w+1.15,.23,L,M.roof(col),3.25,pitch*k);
  block(a,0,-.36,k*(d*.5+.4),w+1.12,.27,.24,M.wood,.67);
  shape(a,vlUVScale(new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:false}),.45),M.plaster,k*(w/2-.05),0,0,0,PI/2);
  block(a,k*w*.5,h*.46,0,.24,h,.18,M.wood,.75);
  for(const l of [-1,1])block(a,k*(w/2+.54),h*.5-.08,l*(d*.25+.12),.15,.32,L+.12,M.woodLight,.82,pitch*l);
 }
 block(a,0,h+.07,0,w+1.48,.25,.24,M.wood,.95);
 for(let i=0;i<2;i++)ball(a,(i-.5)*(w+1.31),h+.29,0,.16,.22,.16,gold);
 return a;
}
function spire(g,x,y,z,r,h,col,n=10){
 const a=group(g,x,y,z),M=vlMats();
 for(let k=0;k<3;k++){
  const t=k/3,u=(k+1)/3,R=r*(1-t)**1.45,r2=r*(1-u)**1.45;
  const geo=new T.CylinderGeometry(r2+.025,R+.1,h/3,n);
  shape(a,vlUVScale(geo,r*1.57,h/10),M.roof(col),0,h*(k+.5)/3,0);
  post(a,0,h*k/3,0,R+.145,.127,k?gold:M.woodLight,n);
 }
 post(a,0,h+.44,0,.055,1.22,gold);ball(a,0,h,0,.26,.28,.26,gold,2);
 ball(a,0,h+1.03,0,.112,.112,.112,amber);return a;
}
function veranda(g,x,y,z,w){
 const M=vlMats(),v=group(g,x,y,z);
 block(v,0,0,.53,w+.2,.16,1.24,M.woodLight,.9);
 for(let i=0;i<=Math.round(w/.24);i++)post(v,-w/2+w*i/Math.round(w/.24),.48,1.1,.035,.89,M.wood,7);
 block(v,0,.94,1.1,w+.25,.115,.123,M.woodLight,.9);
 for(const side of [-1,1]){
  block(v,w*.49*side,-.45,.48,.16,.18,1.3,M.wood,.7,-.82);
  block(v,w*.5*side,.94,.5,.12,.12,1.13,M.wood,.7);
  post(v,w*.5*side,.56,1.1,.08,1.08,M.wood,8);ball(v,w*.5*side,1.16,1.1,.12,.145,.12,gold);
  planter(v,w*.31*side,.8,1.26,w*.32);
 }
}
function planter(g,x,y,z,w=1.6){
 block(g,x,y,z,w,.29,.44,vlMats().woodLight,.76);
 for(let i=0;i<12;i++){
  const u=x+between(-w*.45,w*.45),v=z+between(-.19,.19);
  ball(g,u,y+.23,v,.138,between(.11,.23),.16,choose(['#54742e','#3f6531','#799647']));
  ball(g,u,y+between(.36,.5),v,.083,.082,.1,choose(['#ffc441','#fff0cf','#e34c58','#ff91aa']));
 }
}
function awning(g,x,y,z,w,col){
 const A=group(g,x,y,z),M=vlMats(),n=Math.ceil(w/.4)|1,size=w/n;
 for(let j=0;j<n;j++){
  const c=j%2?'#ffe8b8':col,p=(j-(n-1)/2)*size;
  box(A,p,-.22,.72,size+.009,.073,1.61,c,.32);
  box(A,p,-.55,1.47,size,.24,.06,c);
  post(A,p,-.647,1.47,size*.506,.07,c,12,PI/2);
 }
 for(const s of [-1,1]){
  rod(A,s*w*.46,-1.46,.05,s*w*.46,-.54,1.38,.049,M.iron);
  rod(A,s*w*.46,-.52,1.26,s*w*.46,-.06,.068,.055,M.wood)
 }
}
function lamp(g,x,y,z){
 vlLantern(g,x,y,z);
 g.updateWorldMatrix(true,false);
 const p=new V(x,y,z).applyMatrix4(g.matrixWorld);
 extraLamps.push([p.x,p.z,4.1,.98]);
}
function archedLight(g,x,y,z,w,h){
 arched(g,x,y,z,w,h,vlMats().win);archFrame(g,x,y,z+.037,w+.03,h+.05,.092,vlMats().wood);
 box(g,x,y+h*.5,z+.04,.063,h,.078,oak);box(g,x,y+h-w*.5,z+.05,w,.068,.079,wood);
 block(g,x,y,z,w+.4,.15,.32,vlMats().stoneLight);
}
function crestDoor(g,x,y,z,w,h){
 arched(g,x,y,z,w,h,vlMats().door);archFrame(g,x,y,z+.05,w+.16,h+.08,.19,vlMats().stone);
 for(const s of [-1,1]){
  for(const level of [.45,1.63])box(g,x+s*w*.31,y+level,z+.095,w*.36,.09,.04,iron);
  ring(g,x+s*.18,y+1.09,z+.14,.083,.025,gold,0,0,0,TAU,14);
  lamp(g,x+s*(w/2+.58),y+2.36,z);
 }
 box(g,x,y+h*.45,z+.065,.066,h*.89,.065,bark);
}
function rope(g,a,b,sag,col=iron,r=.026,n=16){
 const pos=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*sag,a[2]+(b[2]-a[2])*t];
 for(let j=0;j<n;j++)rod(g,...pos(j/n),...pos((j+1)/n),r,col,5);
 return pos;
}
function bunting(g,a,b,n=17,light=false){
 const p=rope(g,a,b,.94,wood,.023,n);
 const rot=Math.atan2(a[2]-b[2],b[0]-a[0]);
 for(let j=1;j<n;j++){
  const [x,y,z]=p(j/n);
  if(light){
   post(g,x,y-.181,z,.031,.35,iron,6);
   ball(g,x,y-.48,z,.255,.3,.255,choose([amber,'!#ffce76','!#ff9473']),2);
   for(const s of [-1,1])post(g,x,y-.48+s*.283,z,.126,.085,wood,8);
   post(g,x,y-.88,z,.033,.232,red,6);
  }else{
   const v=group(g,x,y,z,rot);
   scaled(tube(v,0,-.323,0,.37,.008,.65,[red,'#eaa64d',teal,'#3e649e','#f2d3a5'][j%5],4,.09),1,1,.165);
  }
 }
}
function pennant(g,x,y,z,c){
 post(g,x,y,z,.046,2.38,wood,8);ball(g,x,y+1.26,z,.1,.11,.1,gold);
 const geo=new T.PlaneGeometry(1.69,.8,9,2),pos=geo.attributes.position;
 for(let j=0;j<pos.count;j++){
  const t=pos.getX(j)/1.69+.5;
  pos.setXYZ(j,t*1.69,pos.getY(j)-t*t*.15,Math.sin(t*6)*t*.3);
 }
 geo.computeVertexNormals();
 const back=geo.clone(),idx=back.index.array;for(let k=0;k<idx.length;k+=3){const v=idx[k];idx[k]=idx[k+1];idx[k+1]=v}back.computeVertexNormals();
 shape(g,geo,c,x,y+.65,z);shape(g,back,c,x,y+.65,z-.007);
}


// Small furnishings shared by the square, hill, station and quays.
function streetlight(g,x,y,z,c=teal){
 const M=vlMats(),a=group(g,x,y,z);
 post(a,0,2.14,0,.105,4.15,iron);post(a,0,.31,0,.253,.61,M.stone);
 for(const h of [.69,3.25,3.82,4.11])post(a,0,h,0,.145,.084,gold);
 ball(a,0,4.27,0,.134,.166,.134,gold);
 for(const s of [-1,1]){
  rod(a,0,3.63,0,s*.66,3.98,0,.045,iron);
  rod(a,0,3.98,0,s*.8,3.98,0,.052,iron);
  rod(a,s*.72,3.98,0,s*.72,3.75,0,.025,iron);
  lamp(a,s*.72,3.51,0);
 }
 box(a,0,2.52,0,1.15,1.29,.088,c);
 for(const h of [1.92,3.13])box(a,0,h,0,1.17,.064,.1,gold);
 box(a,0,2.51,0,.53,.53,.105,gold,0,0,PI/4);box(a,0,2.51,0,.34,.34,.112,c,0,0,PI/4);
}
function garden(g,x,y,z,r){
 const M=vlMats(),a=group(g,x,y,z);
 post(a,0,.16,0,r,.36,M.stone,20);post(a,0,.32,0,r+.041,.11,M.stoneLight,20);
 post(a,0,.39,0,r-.089,.12,wood,18);
 for(let j=0;j<32;j++){
  const b=TAU*j/32,d=between(.33,.89)*r,h=between(.52,.74),u=d*Math.sin(b),v=d*Math.cos(b);
  ball(a,u,h,v,.219,.24,.222,choose(['#536839','#708439','#758d3a']));
  for(const s of [-1,1])ball(a,u+.075*s,h+.21,v,.079,.11,.093,choose(['#e66332','#fcd571','#ffb28d','#eee2b3','#cc4963']))
 }
}
function facadeTrim(g,r,y){
 for(let j=0;j<32;j++){
  const s=group(g,0,0,0,j*PI/16);
  box(s,0,y,r,.53,.53,.138,gold,0,0,PI/4);
  box(s,0,y,r+.071,.37,.37,.116,j%2?teal:darkTeal,0,0,PI/4);
  ball(s,0,y,r+.18,.088,.088,.088,j%4?gold:amber);
  post(s,.528,y,r-.054,.053,1.6,wood,6)
 }
 for(const h of [-.91,-.78,.8])post(g,0,y+h,0,r+.12,.092,h<-.86?teal:gold,48);
}

