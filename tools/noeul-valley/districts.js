function waterfront(){
 const M=vlMats(),p=[],e=[],ix=[],geo=new T.BufferGeometry();
 for(let x=-142;x<=142;x++)for(let j=-8;j<=8;j++){
  const i=p.length/3;p.push(x,-.27,riverZ(x)+j/8*(riverW(x)+1.86));e.push(Math.abs(j)/8);
  if(x<142&&j<8)ix.push(i,i+1,i+17,i+1,i+18,i+17);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('aE',new T.Float32BufferAttribute(e,1));geo.setIndex(ix);
 const stream=shape(VL.root,geo,VL.waterMaterial,0,0,0);stream.renderOrder=1;stream.castShadow=false;stream.userData.keep=true;
 for(const x of bridges){
  const g=section(x,riverZ(x),0,15,0),y=z=>.04+1.58*(1-(z/14)**2);
  for(let j=-28;j<28;j++){
   const z=j*.5+.25;
   block(g,0,y(z)-.14,z,4.91,.24,.49,j%4?M.woodLight:M.wood,1.35,Math.atan(3.16*z/196));
  }
  for(const s of [-1,1]){
   for(let j=-4;j<=4;j++){
    const z=j*3.5,u=s*2.38,Y=y(z);
    post(g,u,Y/2-1.21,z,.176,4.78+Y,M.wood,10);
    for(const h of [.22,1.07])post(g,u,Y+h,z,.195,.086,gold);
    if(j%4===0){post(g,u,Y+1.69,z,.077,1.22,iron);lamp(g,u,Y+2.2,z)}
    else ball(g,u,Y+1.24,z,.15,.17,.15,ochre);
    if(j===4)continue;
    for(const h of [.99,.53,-.24])rod(g,u,Y+h,z,u,y(z+3.5)+h,z+3.5,h<0?.26:.085,h<0?wood:oak,8);
    for(let i=1;i<=6;i++)post(g,u,y(z+.5*i)+.6,z+.5*i,.044,.89,wood,6);
   }
  }
  finish(g);
 }
 // Reeds and stones along the actual waterline.
 for(let u=-96;u<=96;u+=24){
  const g=section(u,riverZ(u),0,23,0);
  for(let j=0;j<56;j++){
   const x=u+between(-12,12),z=riverZ(x)+choose([-1,1])*(riverW(x)+between(-.35,1.17)),h=terrain(x,z);
   if(bridges.some(v=>Math.abs(v-x)<3))continue;
   if(j%4===0)ball(g,x,h,z,between(.34,.76),between(.27,.86),between(.3,.66),choose(['#876751','#80756c','#ac9785']),1);
   else for(let n=0;n<6;n++)tube(g,x+between(-.2,.2),h+.31,z+between(-.21,.21),.006,.05,between(.56,1.52),n%2?'#73812e':'#a19742',4,between(-.3,.36),0,between(-.41,.4));
  }
  finish(g);
 }
 const dock=section(22,50,0,12,0);
 for(let j=-10;j<=10;j++)block(dock,0,.032,j*.45,14,.21,.437,M.woodLight,1.46);
 for(const x of [-6.83,-3.5,0,3.5,6.83])for(const z of [4.5,-4.5]){
  post(dock,x,-.67,z,.21,2.97,M.wood);for(let j=0;j<3;j++)post(dock,x,.56+.081*j,z,.235,.061,ochre);
 }
 for(const x of [-5.6,4.93]){
  for(let j=0;j<3;j++)box(dock,x+(j%2)*1.02,.65+Math.floor(j/2),2.2,.99,1,1,M.crate);
  rectWall(22+x+.5,52.2,2.1,1.1,0,2);
  for(let j=-1;j<=1;j++){
   const v=x+.71*j;
   post(dock,v,.71,3.78,.34,1.08,M.woodLight,12);for(let k of [.33,.97])post(dock,v,k,3.78,.36,.068,iron,12)
  }
 }
 for(const s of [-1,1]){
  const x=6.72*s;
  streetlight(dock,x,0,.92,teal);circleWall(x+22,50.92,.27,3.8);
  for(const h of [.38,.57])rope(dock,[x,h,-4.43],[x,h,.92],.23,ochre,.04);
 }
 finish(dock);
 ship(22,62.2,.04,1,red);ship(39,61,.28,.54,teal);ship(-31,62,.3,.51,'#a55b28');
 mills();beacon();
}
function ship(x,z,yaw,k,c){
 const g=section(x,z,yaw,14,-.2),a=group(g),M=vlMats();a.scale.setScalar(k);
 for(const [h,w,d,r,m] of [[.32,11.6,3.7,1.56,M.wood],[1.06,11.86,3.82,.12,gold],[1.31,12.11,3.97,.44,c],[1.56,12.34,4.02,.13,ochre]]){
  const hull=tube(a,0,h,0,1,.91,r,m,16);hull.scale.set(w/2,1,d/2)
 }
 for(const s of [-1,1]){
  for(let v=-3;v<=3;v++){
   const w=s*1.926*Math.cos(v*.193);
   post(a,v,.68,w,.189,.11,darkTeal,12,PI/2);ring(a,v,.68,w+.057*s,.188,.032,gold,0,0,0,TAU,16)
  }
  for(let j=0;j<12;j++){
   const b=PI*j/12,b2=b+PI/12,u=6*Math.cos(b),v=s*1.97*Math.sin(b);
   post(a,u,1.84,v,.045,.61,wood);rod(a,u,2.11,v,6*Math.cos(b2),2.11,s*1.97*Math.sin(b2),.058,wood);
  }
 }
 block(a,3.56,2.24,0,2.23,1.5,2.43,M.woodLight);
 for(const s of [-1,1])for(let j=0;j<3;j++)box(a,2.94+.63*j,2.46,s*1.233,.52,.54,.04,M.win);
 box(a,3.56,3,0,2.65,.21,2.91,teal);
 for(const [u,h,w] of [[.56,11.83,5.25],[-3.58,8.76,2.78]]){
  post(a,u,h/2,0,.122,h,wood,10);pennant(a,u,h,0,c);
  for(const s of [-1,1])rope(a,[u,h-.8,0],[u+s*2,1.66,s*1.5],.28,wood,.032);
  for(let j=0;j<2;j++){
   const W=w*(1-j*.18),H=(h-3.58)*.47,Y=2.72+H*(j+.5)+j*.19;
   rod(a,u-W*.56,Y+H*.51,0,u+W*.56,Y+H*.51,0,.087,wood);
   const sail=new T.PlaneGeometry(W,H,16,12),pos=sail.attributes.position;
   for(let i=0;i<pos.count;i++){
    const b=pos.getX(i),d=pos.getY(i),f=Math.cos(d/H*PI);
    pos.setXYZ(i,b*(1-.098*f),d-.23*Math.cos(b/W*PI),-.87*f-.16*Math.cos(b/W*PI));
   }
   sail.computeVertexNormals();
   const mat=paint(cream).clone();mat.side=T.DoubleSide;mat.userData.paint=null;
   shape(a,sail,mat,u,Y,0);
   if(u>0&&!j){
    box(a,u,Y,-1.07,1.14,1.14,.06,c,0,0,PI/4);box(a,u,Y,-1.12,.59,.59,.05,gold,0,0,PI/4)
   }
  }
 }
 rod(a,-5.5,1.54,0,-7.93,3.55,0,.129,wood);rope(a,[-7.91,3.55,0],[-3.58,8.53,0],.22,wood);
 lamp(a,4.92,3.25,0);
 batch(a);animated(a,t=>{a.position.y=.082*Math.sin(t*1.6);a.rotation.x=Math.sin(t*.93+x)*.044});finish(g);
}
function mills(){
 const M=vlMats(),g=section(-17,50,PI,10);
 block(g,0,2.55,0,8.98,5.54,6,M.plaster);block(g,0,.49,0,9.1,1.33,6.15,M.stone);
 shingled(g,0,5.25,0,9.33,6.34,2.87,'#aa4129');
 for(const d of [-1,1]){
  for(const h of [1.16,3.25,5.16])block(g,0,h,d*3,9.15,.19,.31,M.wood);
  for(let i=-2;i<=2;i++){
   block(g,i*2.21,2.64,d*3,.18,5.33,.31,M.wood);
   if(i!==2)placeWindow(g,i*2.2+1.1,4.23,d*3.11,1.23,1.36,d<0?PI:0,false,true)
  }
  placeWindow(g,d*3.29,2.14,3.1,1.16,1.47,0,true);
  const wall=group(g,d*4.5,0,0,d*PI/2);
  for(const x of [-2.98,0,2.98])block(wall,x,2.64,0,.18,5.27,.2,M.wood);
  for(const h of [1.16,3.25,5.16])block(wall,0,h,0,6,.19,.2,M.wood);
  for(const x of [-1.55,1.55])for(const y of [2.21,4.28])placeWindow(wall,x,y,.08,1.18,1.31,0,true,true);
  archedLight(wall,0,5.65,.12,.98,1.44);
  lamp(wall,0,2.88,.33);
 }
 crestDoor(g,0,.03,3.1,1.79,2.85);sign(g,0,3.27,3.35,'물레방앗간',3,.65);
 const wheel=group(g,0,2.58,-4.39);
 for(const d of [-1,1]){
  ring(wheel,0,0,d*.7,2.97,.16,wood,0,0,0,TAU,36);
  ring(wheel,0,0,d*.7,2.58,.077,ochre,0);
 }
 post(wheel,0,0,0,.44,3.96,wood,12,PI/2);
 for(let j=0;j<18;j++){
  const a=group(wheel);a.rotation.z=j*TAU/18;
  block(a,0,1.55,0,.13,2.85,.21,M.wood);
  block(a,0,2.94,0,.141,.78,1.52,M.woodLight,1,.0,.0,.38);
 }
 rectWall(-17,54.42,6.16,1.78,0,6);batch(wheel);animated(wheel,t=>wheel.rotation.z=-.36*t);finish(g);
}
function beacon(){
 const g=section(37,80,PI,18),M=vlMats();
 for(let j=0;j<5;j++){
  tube(g,0,1.34+j*2.62,0,2.55-j*.29,2.84-j*.29,2.65,j%2?'#b23d2c':M.plasterW,24);
  if(j>0){const v=group(g,0,0,0,j*.91);archedLight(v,0,.65+j*2.62,2.81-j*.29,.74,1.34)}
 }
 crestDoor(g,0,0,2.77,1.62,2.64);post(g,0,13.19,0,2.29,.37,M.stone,24);
 ring(g,0,14.44,0,2.16,.088,iron);post(g,0,14.74,0,1.41,2.71,M.win,12);
 for(let j=0;j<20;j++){
  const a=group(g,0,0,0,TAU*j/20);post(a,0,13.87,2.16,.036,1.11,iron);
  if(j%2)post(a,0,14.73,1.43,.092,2.86,iron);
 }
 spire(g,0,16.05,0,1.88,2.24,'#91382a',12);
 const lens=group(g,0,14.76,0);
 for(let j=0;j<2;j++)ball(lens,0,0,j?1.52:-1.52,.53,.67,.27,'!#ffefaf',2);
 animated(lens,t=>lens.rotation.y=t*1.32);finish(g)
}

function countryside(){
 const M=vlMats(),g=section(-53,-67,.11,15);
 tube(g,0,4.72,0,2.26,3.63,11.9,M.plasterW,24);tube(g,0,.65,0,3.55,3.88,3.21,M.stone,24);
 for(const y of [2.26,5.26,9.74,10.49])post(g,0,y,0,3.58-y*.106,.2,wood,24);
 spire(g,0,10.63,0,3.17,4.58,'#923623',16);crestDoor(g,0,0,3.84,1.59,2.84);
 for(let j=0;j<8;j++){
  const a=group(g,0,0,0,PI*j/4);archedLight(a,0,6.41,2.86,.93,1.74);
  rod(a,0,3.86,3.02,0,5.1,4.06,.089,wood);
 }
 post(g,0,5.08,0,4.34,.2,M.wood,32);ring(g,0,6.22,0,4.28,.086,wood);
 for(let j=0;j<40;j++)post(group(g,0,0,0,TAU*j/40),0,5.68,4.28,.053,1.12,wood);
 const rotor=group(g,0,9.11,4.76);
 post(rotor,0,0,0,.57,5.05,M.wood,12,PI/2);
 for(let j=0;j<4;j++){
  const a=group(rotor);a.rotation.z=j*PI/2;
  block(a,0,3.7,.08,.23,7.63,.23,M.woodLight);
  block(a,.77,4.87,0,1.39,5.43,.09,M.cloth);
  for(let n=0;n<9;n++)box(a,.8,2.16+n*.68,.05,1.62,.058,.19,oak);
  box(a,1.49,4.87,.08,.13,5.59,.19,wood);
  for(let n=0;n<2;n++)box(a,.8,6.86+n*.34,.085,1.34,.17,.126,red)
 }
 post(rotor,0,0,2.5,.65,.22,gold,16,PI/2);batch(rotor);animated(rotor,t=>rotor.rotation.z=t*.31+.43);finish(g);
 for(const [x,z,w,d] of [[-39,-68,16,11],[-63,-56,14,11],[-44,-78,14,6],[-20,-63,11,10]]){
  const v=section(x,z,0,12,0),Y=(u,r)=>terrain(x+u,z+r);
  for(let a=-w/2;a<=w/2;a+=.55)for(let b=-d/2;b<d/2;b+=.38){
   const u=a+between(-.11,.11),r=b+between(-.17,.17),y=Y(u,r),h=between(.62,1.21);
   tube(v,u,y+h*.4,r,.034,.204,h,choose(['#cc8428','#ce9e2e','#ebb344']),4);
   tube(v,u+.045,y+h*.92,r,.02,.096,.43,choose(['#ffd362','#fed173','#e9ab28']),5,.1,0,-.27);
  }
  for(const s of [-1,1])for(let i=0;i<=w/2;i++){
   const u=-w*.5+i*2,b=d*.5*s,Y1=Y(u,b);
   block(v,u,Y1+.54,b,.15,1.28,.14,M.woodLight);
   if(i<w/2)for(let h of [.41,.95])rod(v,u,Y1+h,b,Math.min(u+2,w/2),Y(Math.min(u+2,w/2),b)+h,b,.063,M.woodLight);
  }
  finish(v)
 }
 const fort=section(92,-23,-PI/2,17);
 block(fort,0,4,0,10.1,8.81,5.53,M.stone);
 for(const d of [-1,1]){
  const t=group(fort,d*4.64,0,0);
  post(t,0,4.76,0,2.56,10.45,M.stone,12);post(t,0,10.91,0,2.83,3.52,M.stoneLight,12);
  for(const y of [1.25,4.63,9.36,12.19])post(t,0,y,0,2.99,.3,M.stoneDark,12);
  for(let j=0;j<8;j++)archedLight(group(t,0,0,0,j*PI/4),0,9.92,2.84,.78,1.92);
  spire(t,0,12.71,0,3.4,6.36,'#34425e',12);pennant(t,0,19.95,0,d>0?red:teal)
 }
 for(let j=-3;j<=3;j++)block(fort,j*.92,8.84,2.55,.64,1.08,.83,M.stoneLight);
 crestDoor(fort,0,0,2.84,4.29,6.37);
 sign(fort,0,7.46,2.91,'단풍숲 성문',4.1,.79,'#592935');
 for(let i=-1;i<=1;i++)box(fort,i*1.15,2.61,3.035,.07,5.1,.068,iron);
 finish(fort);
}
const className=['학년 초 · 노을뜰','1반 · 유리 온실','2반 · 강변 장터','3반 · 별빛 극장'];
function seasonal(){
 const M=vlMats();
 for(let n=0;n<4;n++){
  const g=section(-63,40,0,13);zones[zones.length-1].style=n;
  block(g,0,.12,0,13,.31,9.96,M.stoneLight);
  block(g,0,.32,0,12.74,.11,9.71,M.woodLight);
  if(n===0){
   for(const x of [-3.85,3.85]){
    post(g,x,2.42,0,.127,4.41,wood);tube(g,x,3.65,0,.03,3.31,2.19,x<0?red:teal,8);
    for(let i=0;i<8;i++){
     const a=group(g,x,0,0,i*PI/4);
     post(a,0,1.5,3.11,.067,2.61,oak);rod(a,0,2.64,3.29,0,4.75,0,.062,ivory);
    }
    block(g,x,1.05,0,3,1.4,1.94,M.wood);planter(g,x,1.94,.94,2.99);
   }
  }else if(n===1){
   const glass=new T.MeshPhongMaterial({color:0x85cacc,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false});
   block(g,0,2.33,0,11.86,4,7.97,glass);
   for(let x=-6;x<=6;x+=1.5){
    for(const s of [-1,1]){
     post(g,x,2.32,s*4,.097,4.08,teal);
     rod(g,x,4.36,s*4,x,6.92,0,.103,teal);
    }
   }
   for(const s of [-1,1]){
    block(g,0,5.59,s*2,12,.059,4.73,glass,1,s*.563);
    for(let i=0;i<4;i++)box(g,0,1.27+i,4*s,12,.074,.083,teal);
    for(let j=0;j<6;j++)planter(g,s*3.46,.71,-3+j,4.56);
    post(g,3.21*s,2,-.46,.22,3.79,wood);ball(g,3.21*s,3.74,-.46,2.17,1.77,1.98,'#467432',2)
   }
   for(let j=0;j<60;j++)ball(g,between(-5.54,5.54),between(1.23,3.62),between(-3.36,3.51),.35,.38,.42,choose(['#80ac42','#489140','#ea5c53','#f1bc4c','#c9dd85']),1)
  }else if(n===2){
   for(let j=-1;j<=1;j++){
    const t=group(g,j*4.1,0,1.4);block(t,0,2.02,0,3.8,3.69,2.58,M.wood);
    awning(t,0,3.71,1.26,3.92,[red,teal,'#b36b2a'][1+j]);
    block(t,0,.88,1.97,3.63,1.12,1.06,M.woodLight);
    for(let i=0;i<64;i++)ball(t,between(-1.61,1.61),between(1.46,1.69),between(1.48,2.4),.14,.154,.14,['#cf3228','#eab42e','#91b043'][j+1],1);
    sign(t,0,2.39,1.38,['사과','감귤','청포도'][1+j],2.19,.63)
   }
  }else{
   block(g,0,1.07,0,11.38,1.46,7.71,M.woodLight);
   block(g,0,4.3,-3.57,11.38,5.48,.4,M.wood);
   for(const d of [-1,1]){
    for(let i=0;i<6;i++)post(g,(5.02-.27*i)*d,4.08,-3,.27,5.81,i%2?red:'#842739');
    post(g,5.3*d,4,3,.24,6,wood);
   }
   shingled(g,0,6.81,0,11.68,7.6,2.18,'#7a2d3e');
   ring(g,0,4.42,-3.11,1.44,.084,gold,0);ball(g,0,4.41,-3.04,.78,.78,.78,amber,2);
   bunting(g,[-5.41,6.72,3],[5.41,6.72,3],13,true);
  }
  for(const s of [-1,1]){
   post(g,6.31*s,2.82,4.73,.097,5.78,wood);
   pennant(g,6.31*s,5.87,4.73,n===1?teal:red);
   planter(g,4.18*s,.66,4.47,3.6);
  }
  bunting(g,[-6.31,5.65,4.71],[6.31,5.65,4.71],15,n===3);
  sign(g,0,1.27,4.82,className[n],4.24,.85,teal);for(let j of [-1,1])post(g,j*1.61,.73,4.69,.084,1.06,wood);
  finish(g);
 }
}

