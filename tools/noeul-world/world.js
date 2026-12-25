const mapSize=82,unitMap=2048/mapSize;
const creek=z=>13.45+.96*Math.sin(z*.42);
const limits={x:27,zMin:-22,zMax:25};
const roads=[
 [[0,29],[0,15],[0,2.5],[0,-8]], [[-28,1.5],[-21,2.1],[-12,2.7],[0,2.5],[12.1,2.32],[25,1]],
 [[-26,-16],[-16,-15.25],[-10,-12.35],[-6.56,-7],[-5,-1]],
 [[26,-16],[17,-13.75],[10,-12.35],[6.56,-7],[5,-1]],
 [[-24,18],[-14,13.5],[-7.4,9],[-3,6]],[[0,9.9],[6,10.65],[10,12.8],[21,12.8]],
 [[0,17],[7,20],[8.2,12],[7,4]],[[0,21],[-8,21.5],[-14,18]],[[18.5,22],[19.4,12.8],[19.9,5.4],[21,-1]]
];
const lanes=roads.map(line=>new T.SplineCurve(line.map(([x,z])=>new T.Vector2(x,z))).getPoints(40).map(v=>[v.x,v.y]));
const flatDist=(x,z,a,b)=>Math.hypot(x-a,z-b);
class ScenePart{
 constructor(){
  this.land=group(null);this.blocks=[];this.points=[];this.rules=[];this.anims=[];this.shade=[];this.trees=[];
 }
 circle(x,z,r,h=2){this.blocks.push({x,z,r,h,w:r,d:r})}
 rect(x,z,w,d,h=3){this.blocks.push({x,z,w:w/2,d:d/2,h})}
 spot(id,title,x,z,px,pz,y,verb,symbol){
  this.points.push({id,title,x,z,px,pz,y,verb,symbol});
 }
 water(x,z,rx,rz){
  const m=shape(this.land,new T.CircleGeometry(1,64),waterMat,x,.051,z,-PI/2);
  m.scale.set(rx,rz,1);m.castShadow=false;
  for(let i=0;i<50;i++){
   const a=between(0,TAU),x0=x+Math.sin(a)*rx,z0=z+Math.cos(a)*rz;
   if(z>10&&x0>x&&Math.abs(z-z0)<1.64)continue;
   rock(this.land,x0,z0,between(.21,.54));
  }
 }
}
const grassColors=['#578332','#81a940','#96b948','#c4c443'];
const blooms=['#fff2bc','#f58395','#ffc529','#d08fde','#ff7c52'];
const leaves=[['#ae3923','#e65429','#fc8142','#ec3e1e'],['#e28317','#f9b028','#ffcc39','#f39a12'],['#5d7626','#a8aa35','#8caa32','#c89724'],['#34614b','#467744','#668646','#829e53']];
function tree(w,x,z,size=1,type=0,far=false){
 const g=group(w.land,x,0,z,between(0,6.2));g.scale.setScalar(size);
 tube(g,0,1.75,0,.125,.42,3.5,bark,7);
 if(type===4){
  for(let i=0;i<4;i++)tube(g,0,2.43+1.15*i,0,.04,2.01-i*.33,3.63-i*.19,['#254c42','#295846','#396754','#59805b'][i],8);
 }else{
  const tint=leaves[type];
  for(let i=0;i<(far?5:12);i++){
   const a=i*2.4,d=i===0?0:between(.87,2.38),X=Math.cos(a)*d,Z=Math.sin(a)*d,h=between(5.29,6.66)-d*.77;
   if(!far&&i<7)rod(g,0,1.83,0,X,h,Z,.138,wood);
   const b=ball(g,X,h,Z,between(1.61,2.13),between(1.2,1.95),between(1.43,2.08),tint[(d<1.2?2:i%4)]);
   b.rotation.set(between(-.5,.5),a,between(-.5,.5));
  }
  if(!far)for(let i=0;i<34;i++){
   const a=between(0,TAU),d=between(.62,3.36);
   ball(g,Math.cos(a)*d,between(4.76,7.4)-d*.64,Math.sin(a)*d,between(.44,1.05),between(.41,.84),between(.52,.99),choose(tint));
  }
 }
 if(!far){
  w.circle(x,z,.43*size,4.6*size);w.shade.push([x,z,3.78*size,.41]);
  batch(g);g.userData.keep=true;
  w.trees.push({g,x,z,y:4.71*size,r:(type===4?2.42:3.68)*size});
 }
}
function rock(g,x,z,r){const m=ball(g,x,.098,z,r,r*.76,r*.83,choose(['#a99987','#917669','#8d7e79','#c6ab90']));m.rotation.set(rand(),rand(),.4)}
function flowers(g,x,z,r,s=1){
 const c=choose(blooms);
 for(let j=0;j<5;j++){
  const a=TAU*j/5;ball(g,x+Math.sin(a)*r,.28*s,z+Math.cos(a)*r,.47*s,between(.29,.58)*s,.48*s,choose(grassColors));
  for(let k=0;k<4;k++){
   const ax=x+Math.sin(a)*r+between(-.28,.28)*s,az=z+Math.cos(a)*r+between(-.28,.28)*s;
   const f=between(.54,.89)*s;const tint=k===0?'#fff3bc':c;
   ball(g,ax,f,az,.106*s,.084*s,.098*s,tint); 
  }
 }
}
function fence(g,x,z,X,Z,n){
 for(let i=0;i<=n;i++){
  const f=i/n,xx=x+(X-x)*f,zz=z+(Z-z)*f;
  box(g,xx,.54,zz,.17,1.08,.17,oak);tube(g,xx,1.15,zz,.025,.145,.15,cream,4);
 }
 for(let y of [.34,.77])rod(g,x,y,z,X,y,Z,.089,'#be8051',5);
}
function drawFloor(ctx,w){
 const c=ctx,S=2048; c.fillStyle='#90a94d';c.fillRect(0,0,S,S);
 for(let i=0;i<4000;i++){
  const x=rand()*S,y=rand()*S,d=between(12,88),gr=c.createRadialGradient(x,y,.12,x,y,d);
  gr.addColorStop(0,choose(['#bed24c74','#36663455','#b9a74145','#f5ce674f']));gr.addColorStop(1,'#bea62600');disc(c,x,y,d,gr);
 }
 c.save();c.translate(S/2,S/2);c.scale(unitMap,unitMap);
 c.lineCap='round';c.lineJoin='round';
 lanes.forEach((line,i)=>{
  const width=i===0?5.7:i<4?3.61:2.95;
  for(let k=0;k<3;k++)path(c,line,['#ada75a','#cdb074','#e7c491'][k],width+[.68,.29,0][k]);
  for(let j=0;j<line.length-1;j++){
   const [x,z]=line[j],[X,Z]=line[j+1],a=Math.atan2(Z-z,X-x),ds=Math.hypot(X-x,Z-z);
   for(let t=0;t<3;t++)for(let k=0;k<4;k++){
    c.save();c.translate(x,z);c.rotate(a);c.fillStyle=choose(['#ddac71','#e7c894','#f3cf96','#f3d8a9','#efcd8c','#e4bc84']);
    roundRect(c,(t+.075)*ds/3,(k*.25-.492)*width,ds*.297,width*.232,.092);c.fill();c.restore()
   }
  }
 });
 for(const [X,Z] of [[-16,-15.9],[16.2,-14.5],[-14,13.55],[19,13]])disc(c,X,Z,3.52,'#d6b076');
 for(const [x,z,r,o] of w.shade){
  const grad=c.createRadialGradient(x,z,0,x,z,r);grad.addColorStop(0,'rgba(56,35,16,'+o+')');grad.addColorStop(1,'rgba(65,41,22,0)');disc(c,x,z,r,grad);
 }
 c.save();c.translate(0,2.5);
 disc(c,0,0,7.67,'#b68664');
 for(let j=0;j<13;j++){
  const r=7.62-j*.45, n=Math.floor(r*6.7);
  for(let k=0;k<n;k++){
   const a=(k+(j%2)*.5)*TAU/n;
   c.beginPath();c.arc(0,0,r,a+.015/r,a+TAU/n-.015/r);c.arc(0,0,r-.424,a+TAU/n-.015/r,a+.015/r,true);c.closePath();
   c.fillStyle=j===1||j===9?choose(['#c77d51','#e09b5f','#cb794e']):choose(['#f3d7ae','#e5bf93','#edc99e','#ebd0b0','#edc496']);c.fill();
  }
 }
 for(const [r,col] of [[3.84,'#945431'],[3.75,'#ffdf7d'],[3.61,'#375268'],[3.23,'#ffcf69'],[3.12,'#efcb91'],[2.94,'#55969b'],[2.81,'#144759']])disc(c,0,0,r,col);
 for(let j=0;j<48;j++){
  c.rotate(TAU/48);c.fillStyle='#f7cf80';c.fillRect(-.029,3.3,.058,j%3===0?.26:.14);
 }
 for(let j=0;j<2;j++){
  c.rotate(PI/4);
  for(let i=0;i<4;i++){
   c.rotate(PI/2);const L=j?4.56:3.26;
   path(c,[[-.66,-.58],[0,-L],[.66,-.58],[0,0]],'#9e532a');
   path(c,[[0,-L+.075],[0,0],[-.58,-.62]],'#ffdf7f');
   path(c,[[0,-L+.075],[0,0],[.58,-.62]],'#d6902d');
  }
 }
 disc(c,0,0,.46,'#965332');disc(c,0,0,.37,'#ffe587');disc(c,0,0,.24,'#1ca7aa');
 c.restore();c.restore();
 for(let i=0;i<96000;i++){
  c.fillStyle=choose(['#ffec9450','#40321024','#424d2025','#fff9ab35']);
  c.fillRect(rand()*S,rand()*S,between(.7,3.7),between(.7,2.16))
 }
}
let waterMat;
function streams(w){
 const g=w.land;
 waterMat=new T.ShaderMaterial({uniforms:{tick:{value:0}},vertexShader:
 'varying vec3 pt;void main(){vec4 p=modelMatrix*vec4(position,1.);pt=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:
 `varying vec3 pt;uniform float tick;
 void main(){float x=pt.x,z=pt.z;float f=sin(z*6.+x*.8+tick*.84+sin(x*2.-tick*.4))+sin(z*10.-tick*1.6+sin(x*3.-tick));
 vec3 c=mix(vec3(.024,.29,.38),vec3(.19,.72,.7),.43+.13*f+.14*sin(x*.5+z*.52)); c+=vec3(.57,.55,.36)*smoothstep(1.64,1.98,f);
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
 }`,side:T.DoubleSide});
 const pos=[],ix=[];
 for(let i=0;i<=65;i++){
  const z=5+i*.52, x=creek(z),r=Math.min(1,i/5)*2.68;
  pos.push(x-r,.039,z,x+r,.039,z);
  if(i){const j=i*2;ix.push(j-2,j-1,j,j,j-1,j+1)}
  if(i>1&&i<39&&Math.abs(z-12.8)>1.7){for(const s of [-1,1])rock(g,x+s*(r+.02),z,between(.29,.63))}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();
 const river=shape(g,geo,waterMat,0,0,0);river.castShadow=false;river.userData.keep=true;
 w.rules.push((x,z)=>z>5.7&&Math.abs(z-12.8)>1.16&&Math.abs(x-creek(z))<Math.min(1,(z-5)/2.6)*2.78);
 for(let i=0;i<35;i++){
  const x=8.1+i*.29;box(g,x,.099,12.8,.28,.16,3.2,i%2?'#c98b58':'#aa734d');
  if(i%5===1)for(const s of [-1,1]){post(g,x,.57,12.8+s*1.42,.116,1.15,bark);ball(g,x,1.17,12.8+s*1.42,.134,.134,.134,gold)}
 }
 for(const s of [-1,1]){box(g,13,1,12.8+s*1.42,9.12,.14,.14,oak);w.rect(13,12.8+s*1.49,9.33,.11,1.1)}
 w.water(-11.95,5.95,3.55,2.1);
 w.rules.push((x,z)=>((x+11.95)/3.61)**2+((z-5.95)/2.23)**2<1);
 for(let i=0;i<12;i++){const a=2.39*i,x=-11.95+2.45*Math.cos(a),z=5.95+1.37*Math.sin(a);post(g,x,.092,z,.25,.04,'#5e9f48',10);if(i%2===0)ball(g,x,.18,z,.14,.09,.14,'#ffa5b4')}
}
function garden(w){
 const g=w.land;
 for(const a of [-1,1]){
  for(let i=0;i<7;i++)flowers(g,a*(4.7+i*.5),-3.5+i*.56,.38,between(.65,.93));
  for(let i=0;i<7;i++)flowers(g,a*(4.1+i*.39),9.58+i*.51,.34,between(.54,.94));
  for(let i=0;i<4;i++)flowers(g,a*(3.9+i*.6),19+i*.38,.42,between(.7,1.12));
  for(let i=0;i<5;i++)flowers(g,a*(20+rand()*3),-4+i*1.36,.62,1.1);
  for(let i=0;i<2;i++) {let x=a*(i?7.87:5.69),z=i?5.41:-3.32;
   vlLamp(x,z,a<0?0:PI,g);w.circle(x,z,.32,3.85)}
  vlLamp(a*4.16,17.64,a>0?PI:0,g);w.circle(a*4.16,17.64,.32,3.85);
  fence(g,a*3.98,14.8,a*3.98,23.71,6);w.rect(a*3.98,19.31,.16,9.04,1.1);
 }
 box(g,3.92,.78,14.24,.152,1.56,.161,bark);box(g,3.92,1.4,14.24,.75,.56,.53,red);
 post(g,3.92,1.69,14.24,.37,.54,red,20,PI/2);
 box(g,3.92,1.58,14.52,.39,.071,.022,iron);
 fence(g,16,3.72,19.5,.83,4);
 fence(g,-15.3,3.08,-19,1.93,3);
 for(const [x,z,s,t] of [[-9.8,-9.76,.82,1],[9.35,-9.1,.84,0],[-19.6,1.63,.93,0],[20.4,1,.88,1],[-6.44,20.92,1.01,0],[6.57,20.54,1.02,0],[23,-11,1.3,4],[-24,-10,1.05,1],[24,19.27,1.1,1],[-23,19,1.23,1],[-22,6,1.23,2],[22,4.8,.95,4],[-26,1.8,1.18,3],[7.44,24,1,2],[-13,24,.91,1],[-27.6,-20.2,1.1,4],[8.9,-21,1,4]]){
  tree(w,x,z,s,t);flowers(g,x,z,.98,.87);
 }
 for(let i=0;i<85;i++){
  const a=i*2.4,r=between(35,46),x=Math.cos(a)*r,z=Math.sin(a)*r;
  tree(w,x,z,between(1.35,2.21),choose([1,0,4,4,4,3,2]),true);
 }
 for(let j=0;j<2;j++)for(let i=0;i<38;i++){
  const a=i*2.4+j,r=between(55,70)+j*24,sz=between(9,20);
  const m=ball(g,Math.sin(a)*r,-1.3,Math.cos(a)*r,sz*1.29,between(9,19)+j*9,sz,choose(j?['#a7839e','#ad8a91','#866d87']:['#795764','#a06663','#995363']),1);
  m.castShadow=false;
 }
}
function meadow(w){
 const vert=[],cols=[];
 function add(x,y,z,c){vert.push(x,y,z);cols.push(c.r,c.g,c.b)}
 for(let i=0;i<11000;i++){
  const x=between(-29,29),z=between(-24,25);
  if(z< -16.36&&x< -6.2||Math.hypot(x,z-2.5)<8||Math.abs(x)<3.2||Math.abs(z-2.1)<2||z>5&&x>8&&x<19||x<-6&&x>-22&&z>4&&z<21)continue;
  if(lanes.some((l,j)=>l.some(([a,b])=>(a-x)**2+(b-z)**2<(j===0?10:j<4?4.2:2.9))))continue;
  const col=paint(choose(grassColors)).color;
  for(let k=0;k<4;k++){
   const a=2.4*k,d=between(.057,.125),u=x+Math.sin(a)*.07,v=z+Math.cos(a)*.07;
   add(u-d,0,v,col);add(u+d,0,v+.025,col);add(u+Math.sin(a)*.18,between(.14,.41),v+Math.cos(a)*.18,paint(k%2?'#c3c94b':'#9ebb35').color)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vert,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 w.grass=shape(w.land,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0);w.grass.userData.keep=true;
}
function buildTown(){
 const w=new ScenePart(),g=w.land;
 const market=vlHouse2({x:-13.24,z:-3.74,r:.29,w:8,d:6.5,h:4.2,roof:'#af4835',shut:'#375d4b',shop:true},g);
 vlCozy2({x:13.55,z:-4.62,r:-.31,w:9.8,d:7,h:4.46,roof:'#3c65ce',cozy:true},g);
 w.rect(-13.24,-3.74,9.54,8.25,8.6);w.rect(13.55,-4.62,11.18,8.75,9.12);w.circle(18.3,-3.48,2.25,11.8);
 stall(g,-15.06,1.22,.45,red);w.rect(-15,1.26,2.56,1.24,2.34);
 vlWell(8.85,1.49,g);w.circle(8.85,1.49,1.24,3.16);vlBarrel(16,.49,g);w.circle(16,.49,.48,1);
 w.spot('shop','마을 시장',-11.75,1.88,-12.5,.33,3.9,'시장 이야기','market');
 w.spot('home','내 집',12.6,1.41,12.34,-.38,4.31,'내 여권과 캐릭터','house');
 library(w);railway(w);dungeon(w);
 streams(w);garden(w);meadow(w);
 for(const b of w.blocks)w.shade.push([b.x,b.z,Math.max(b.w,b.d)*1.6+.44,.55]);
 w.shade.push([-11.96,5.9,4.3,.42]);
 const ground=new T.MeshLambertMaterial({map:vlTex(vlCanvas(2048,2048,c=>drawFloor(c,w)))});
 plane(g,0,0,0,mapSize,mapSize,ground,-PI/2);
 plane(g,0,-.13,0,166,166,'#7f944c',-PI/2);
 w.spot('vote','노을 광장',0,2.55,0,2.55,0,'마을 회의 열기','vote');
 batch(g);
 return w;
}
function buildDistrict(t){
 seed=93+t;
 const w=new ScenePart(),g=w.land,theme=themes[t];
 if(t===0||t===3){
  if(t===0){
   cottage(g,21.65,10.94,-1.26,'#b93b43',1.11);
   w.rect(21.65,10.94,4.74,5.33,5.42);
   exhibit(w);
  }else festival(w);
  cottage(g,20.79,18.4,-1.87,t===3?'#934671':'#a44a32',1.07);w.rect(20.79,18.4,4.19,5.18,5);
 }else if(t===1)marsh(w);else bazaar(w);
 if(t)plazaDecor(w,t);
 w.spot('project',theme.west,-8.83,13.47,-14.19,13.58,t===3?6.57:4.81,'현장 둘러보기',symbols[t]);
 w.spot('bank',theme.east,17.73,12.81,t===2?15.62:20.6,t===2?16.05:12.19,5.48,'주민 이야기 듣기','bridge');
 batch(g);return w;
}
