let scene,camera,renderer,base,land,sun,sky,hemi,sparks,worldClock=0;
let district=0,room=0,pois=[],walls=[],rules=[],actors={},fox,leader,buddy,students=[],started=false,nearest=null;
const layers=[],settings={hero:'lumi',pet:true,party:2,detail:1,pins:true};
const ctl={yaw:0,pitch:.399,dist:9.25,camD:9.25,view:false,stickX:0,stickY:0};
const origin={x:0,z:12.82};
const route={path:[],goal:null,grid:null,mark:null};
const input=Object.create(null);
const storeKey='noeul.study.v1';
const record={plans:[0,1,2,3],stamps:[],answers:[null,null,null,null]};
let stored=true;
function loadRecord(){
 try{const v=JSON.parse(localStorage.getItem(storeKey)||'null');if(!v)return;
  if(Array.isArray(v.plans)){for(let i=1;i<=3;i++){if([1,2,3].includes(v.plans[i]))record.plans[i]=v.plans[i];}}
  if(Array.isArray(v.answers))for(let i=1;i<=3;i++){
   const a=v.answers[i];if(Array.isArray(a)&&a.length===3&&a.every(n=>Number.isSafeInteger(n)&&n>=0))record.answers[i]=a;
  }
  if(Array.isArray(v.stamps))record.stamps=Array.from(new Set(v.stamps.filter(t=>Number.isInteger(t)&&t>=1&&t<=12)));
 }catch{stored=false}
}
function remember(){
 try{localStorage.setItem(storeKey,JSON.stringify(record));stored=true}catch{stored=false}
}
const heading=(x,z)=>Math.atan2(x,z);
function place(o,x,z,yaw=PI){o.position.set(x,.014,z);o.rotation.y=yaw}
function busyAt(x,z,rad=.29){
 if(Math.abs(x)>limits.x||z<limits.zMin||z>limits.zMax)return true;
 for(const b of walls){
  const dx=x-b.x,dz=z-b.z;
  if(Math.abs(dx)>b.w+rad||Math.abs(dz)>b.d+rad)continue;
  if(!b.r||dx*dx+dz*dz<(b.r+rad)*(b.r+rad))return true;
 }
 return rules.some(f=>f(x,z));
}
function groundY(x,z){
 if(z>11.32&&z<14.25&&x>7.93&&x<18.2)return .184;
 if(district===1&&Math.hypot(x+14.9,z-13.6)<7.21)return .2;
 return .012;
}
// A 0.5 m grid fitted to actual scenic solids. Prevent diagonal corner cutting.
const gridW=109,gridH=95;
const gx=i=>i%gridW*.5-27,gz=i=>Math.floor(i/gridW)*.5-22;
function grid(){
 const a=new Uint8Array(gridW*gridH);
 for(let i=0;i<a.length;i++)a[i]=busyAt(gx(i),gz(i),.35)?1:0;
 return a;
}
function clearLine(x,z,X,Z){
 const n=Math.ceil(flatDist(x,z,X,Z)*7);
 for(let i=1;i<=n;i++)if(busyAt(x+(X-x)*i/n,z+(Z-z)*i/n,.304))return false;
 return true;
}
function findRoute(x,z,X,Z){
 if(!route.grid)route.grid=grid();
 const a=route.grid;
 const nearestCell=(x,z)=>{
  let r=Infinity,q=-1;
  const col=clamp(Math.round(2*x+54),0,gridW-1),row=clamp(Math.round(2*z+44),0,gridH-1);
  for(let u=Math.max(0,col-9);u<=Math.min(gridW-1,col+9);u++)
   for(let v=Math.max(0,row-9);v<=Math.min(gridH-1,row+9);v++){
    const i=v*gridW+u,d=(gx(i)-x)**2+(gz(i)-z)**2;if(!a[i]&&d<r){q=i;r=d}
   }
  return q;
 };
 const start=nearestCell(x,z),end=nearestCell(X,Z);if(start<0||end<0)return [];
 const q=new Int32Array(a.length),prev=new Int32Array(a.length);prev.fill(-1);let h=0,e=0;
 q[e++]=start;prev[start]=start;
 while(h<e&&prev[end]===-1){
  const u=q[h++],cx=u%gridW;
  for(const dx of [0,-1,1])for(const dy of [0,-gridW,gridW]){
   const v=u+dx+dy;
   if(cx+dx<0||cx+dx>=gridW||v<0||v>=a.length||a[v]||prev[v]!==-1)continue;
   if(dx&&dy&&(a[u+dx]||a[u+dy]))continue;
   prev[v]=u;q[e++]=v;
  }
 }
 if(prev[end]===-1)return [];
 let corners=[];
 for(let u=end;u!==start;u=prev[u])corners.push([gx(u),gz(u)]);
 if(!busyAt(X,Z)&&clearLine(gx(end),gz(end),X,Z))corners.unshift([X,Z]);
 const result=[];
 while(corners.length){
  let i=0;
  while(i<corners.length-1&&!clearLine(x,z,...corners[i]))i++;
  [x,z]=corners[i];result.push([x,z]);corners.length=i;
 }
 return result;
}
function stopPath(){
 route.path.length=0;route.goal=null;
 if(route.mark)route.mark.visible=false;
}
function stopInput(){for(const k in input)input[k]=false;ctl.stickX=ctl.stickY=0;$('puck').style.transform='none'}
function walkTo(x,z,point=null){
 dismiss();stopInput();stopPath();const pos=leader.position;
 if(point&&flatDist(x,z,pos.x,pos.z)<2.34){interact(point.id);return}
 const list=findRoute(pos.x,pos.z,x,z);
 if(!list.length){toast('그곳까지 걸어갈 길이 없어요. 지도에서 장소를 골라 주세요.');return}
 route.goal=point;route.path=list;
 const end=list[list.length-1];route.mark.visible=true;route.mark.position.set(end[0],groundY(...end)+.06,end[1]);
 if(point)toast(point.title+'까지 걸어가는 중 · 이동 키로 취소');
}
function positionAt(x,z,a=0,reset=true){
 stopPath();stopInput();
 if(busyAt(x,z)){x=origin.x;z=origin.z;a=0}
 place(leader,x,z,a+PI);leader.position.y=groundY(x,z);
 for(const [obj,dx] of [[buddy,1.17],[fox,.65]]){if(obj)place(obj,busyAt(x+dx,z+.43)?x:x+dx,z+.43,a+PI)}
 if(reset){const overhead=ctl.view;Object.assign(ctl,{yaw:a,pitch:.399,dist:9.25,camD:9.25,view:false});if(overhead)resize()}
 nearest=null;
}
function lookAtPoi(s){
 const p=leader.position,dx=s.px-p.x,dz=s.pz-p.z;
 if(Math.hypot(dx,dz)>.2){leader.rotation.y=heading(dx,dz);ctl.yaw=heading(-dx,-dz)}
 if(ctl.view){ctl.view=false;resize()}ctl.pitch=.47;ctl.camD=4.6;ctl.dist=6.28;
}
function jump(s){
 dismiss();positionAt(s.x,s.z);
 if(s.id!=='vote')lookAtPoi(s);
 toast(s.title+' 도착 · E 키로 살펴보기');
}
function move(o,dx,dz,dt){
 const p=o.position,x0=p.x,z0=p.z,N=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.105));
 for(let j=0;j<N;j++){
  if(!busyAt(p.x+dx/N,p.z))p.x+=dx/N;
  if(!busyAt(p.x,p.z+dz/N))p.z+=dz/N;
 }
 if(Math.abs(dx)+Math.abs(dz)>.00004){
  const d=heading(dx,dz)-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-17*dt));
 }
 p.y=groundY(p.x,p.z);return flatDist(p.x,p.z,x0,z0)/dt;
}
function step(dt){
 const keys=input,p=leader.position;
 let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+ctl.stickX;
 let z=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+ctl.stickY;
 const L=Math.hypot(x,z);
 if(L>.08){
  stopPath();const a=ctl.view?0:ctl.yaw,s=Math.sin(a),c=Math.cos(a);
  const k=dt*(keys.ShiftLeft||keys.ShiftRight||Math.hypot(ctl.stickX,ctl.stickY)>.86?5.85:2.98)/Math.max(1,L);
  return move(leader,(c*x+s*z)*k,(c*z-s*x)*k,dt);
 }
 if(route.path.length){
  const [X,Z]=route.path[0],dx=X-p.x,dz=Z-p.z,len=Math.hypot(dx,dz);
  const k=Math.min(dt*5,len)/(len||1);
  const speed=move(leader,dx*k,dz*k,dt);
  if(len<dt*5+.015){
   route.path.shift();
   if(!route.path.length){
    const item=route.goal;stopPath();
    if(item&&flatDist(p.x,p.z,item.x,item.z)<2.45){lookAtPoi(item);interact(item.id)}
   }
  }else if(speed<.01){stopPath();toast('길이 막혔어요. 지도에서 바로 이동할 수 있어요.')}
  return speed;
 }
 return 0;
}
async function model(key){
 const b=atob(packagedModels[key]),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);
 delete packagedModels[key];
 const src=await new Promise((ok,no)=>new T.GLTFLoader().parse(a.buffer,'',ok,no));
 const bb=new T.Box3(),v=new V();src.scene.updateMatrixWorld(true);
 src.scene.traverse(o=>{
  if(!o.isMesh)return;
  if(/afterimage|Trail/i.test(o.name+' '+o.material.name)||key==='fox'&&/eyelid/i.test(o.name+' '+o.material.name)){o.visible=false;return}
  o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;
  const geom=o.geometry.attributes.position;
  for(let i=0;i<geom.count;i+=key==='knight'?3:1){
   if(key==='knight'&&o.isSkinnedMesh)o.boneTransform(i,v);
   else v.fromBufferAttribute(geom,i);
   bb.expandByPoint(v.applyMatrix4(o.matrixWorld));
  }
  // Use the authored textures and a light diffuse material on animated characters.
  const m=o.material;
  o.material=new T.MeshLambertMaterial({color:m.color,map:m.map,side:m.side,transparent:m.transparent,
   opacity:m.opacity,alphaTest:m.alphaTest,skinning:!!o.isSkinnedMesh,vertexColors:!!o.geometry.attributes.color,
   morphTargets:!!o.geometry.morphAttributes.position,morphNormals:!!o.geometry.morphAttributes.normal});
 });
 src.size=(key==='fox'?.87:key==='knight'?1.78:1.75)/(bb.max.y-bb.min.y);
 src.lift=key==='fox'?-bb.min.y*src.size:0;
 actors[key]=src;
}
function actor(key){
 const src=actors[key],o=group(scene),body=T.SkeletonUtils.clone(src.scene);
 body.scale.setScalar(src.size);body.position.y=src.lift;o.add(body);
 const mx=new T.AnimationMixer(body);
 const names=key==='lumi'?['Staff_Idle','Staff_Jog','Staff_Run']:key==='knight'?['Knight_Idle','Knight_Run','Knight_Sprint']:['Sit','Village_Run','Gallop'];
 const clips=names.map(name=>mx.clipAction(T.AnimationClip.findByName(src.animations,name)));
 let old=-1;
 const tick=(dt,speed)=>{
  const i=speed<.096?0:speed<3.62?1:2;
  if(old!==i){
   if(old>=0)clips[old].fadeOut(.145);
   const next=clips[i];next.reset();
   if(old===-1)next.time=rand()*next.getClip().duration;
   next.setEffectiveWeight(1).play();if(old!==-1)next.fadeIn(.145);old=i;
  }
  const ref=key==='lumi'?[1,2.81,4.14]:key==='knight'?[1,2.16,4.04]:[1,1.14,2.85];
  clips[i].timeScale=i?clamp(speed/ref[i],.48,1.76):1;
  mx.update(dt);
 };
 o.userData={key,tick};
 if(!artCache.shadow)artCache.shadow=picture(64,64,c=>{const fill=c.createRadialGradient(32,32,0,32,32,32);fill.addColorStop(0,'#321d18a1');fill.addColorStop(1,'#29121800');disc(c,32,32,32,fill)},true);
 const k=key==='fox'?.96:1.47;plane(o,0,.016,0,k,k*.81,artCache.shadow,-PI/2);
 tick(.001,0);return o;
}
// The three lanes stay inside the paving, clear of carts, hedges and drums.
const lanesForCrowd=Array.from({length:23},(_,k)=>{
 const [start,count,r,spin]=k<5?[0,5,1.66,.81]:k<13?[5,8,2.83,-.6]:[13,10,4.06,.5];
 return {r,spin,phase:TAU*(k-start)/count+start*.11};
});
function arrangement(){
 if(settings.hero!==leader.userData.key){
  const old=leader,p=old.position.clone(),angle=old.rotation.y;
  old.position.copy(buddy.position);leader=buddy;buddy=old;leader.position.copy(p);leader.rotation.y=angle;stopPath();
 }
 buddy.visible=settings.party!==1;fox.visible=settings.pet;
 if(settings.party===25&&!students.length){
  // 22 students plus one alternate rig, so both lead choices have 12 of each companion.
  for(let j=0;j<24;j++){
   const kind=j%2===0?'knight':'lumi';students.push(actor(kind));
  }
 }
 for(let j=0;j<students.length;j++){
  const o=students[j];o.visible=settings.party===25&&(j<22||o.userData.key!==buddy.userData.key);
  if(o.visible){
   const {r,spin,phase}=lanesForCrowd[Math.min(j,22)],a=phase+worldClock*spin;
   place(o,r*Math.sin(a),2.5+r*Math.cos(a),a+Math.sign(spin)*PI/2);
  }
 }
 $('visitors').innerHTML=ico('users')+(settings.party===1?'혼자 걷기':settings.party===2?'둘이 걷기':'가상 학생 24명');
}
function follow(o,dt,side,gap){
 if(!o.visible)return;
 const a=leader.rotation.y,p=leader.position;
 const dx=p.x+side*Math.cos(a)-gap*Math.sin(a)-o.position.x,dz=p.z-side*Math.sin(a)-gap*Math.cos(a)-o.position.z,d=Math.hypot(dx,dz);
 const v=d>.28?clamp((d-.2)*4,0,6.67):0;
 if(d>5.45){o.position.copy(p);o.rotation.y=a;o.userData.tick(dt,0);return}
 const k=v*dt/(d||1);const s=move(o,k*dx,k*dz,dt);o.userData.tick(dt,s);
 if(s<.05&&d<.61){const t=leader.rotation.y-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(t),Math.cos(t))*dt*3}
}
function advance(dt,t){
 const speed=step(dt);leader.userData.tick(dt,speed);
 follow(buddy,dt,-1.42,.23);follow(fox,dt,-.71,.94);
 if(settings.party===25)students.forEach((o,j)=>{
  if(!o.visible)return;
  const {r,spin,phase}=lanesForCrowd[Math.min(j,22)],a=phase+t*spin;
  const x=r*Math.sin(a),z=2.5+r*Math.cos(a);
  const dx=x-o.position.x,dz=z-o.position.z;
  const k=Math.min(1,dt*3.75/(Math.hypot(dx,dz)||.1));
  const s=move(o,dx*k,dz*k,dt);
  o.userData.elapsed=(o.userData.elapsed||0)+dt;
  if(o.userData.elapsed>=.051){o.userData.tick(o.userData.elapsed,s);o.userData.elapsed=0}
 });
}
// A skinned mesh's bind pose bounds can be wrong during movement. Cull the complete
// virtual student with a conservative sphere instead of testing each accessory.
const frustum=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere(new V(),2.1);
function camTick(dt){
 const p=leader.position;
 if(ctl.view){
  camera.position.set(0,49,41);camera.lookAt(0,0,-.9);
 }else{
  const ca=Math.cos(ctl.yaw),sa=Math.sin(ctl.yaw),h=Math.sin(ctl.pitch),flat=Math.cos(ctl.pitch);
  const eye=1.07;
  let wanted=ctl.dist;
  for(let step=.61;step<=ctl.dist;step+=.19){
   const x=p.x+sa*flat*step,z=p.z+ca*flat*step,y=eye+h*step;
   if(walls.some(b=>b.h+.4>y&&Math.abs(b.x-x)<b.w+.37&&Math.abs(b.z-z)<b.d+.37&&(b.r===undefined||Math.hypot(b.x-x,b.z-z)<b.r+.37))){
    wanted=Math.max(1.17,step-.34);break;
   }
  }
  ctl.camD=Math.min(wanted,ctl.camD+(wanted-ctl.camD)*(1-Math.exp(-dt*8)));
  const d=ctl.camD;
  camera.position.set(p.x+sa*flat*d,eye+h*d,p.z+ca*flat*d);
  const raise=Math.min(.201,d*.028);
  camera.lookAt(p.x-sa*flat*1.5,eye+Math.tan(raise)*d-.08,p.z-ca*flat*1.5);
 }
 // Keep nearby trees from covering the whole screen when the camera swings behind one.
 const u=camera.position.x-p.x,v=camera.position.y-1.18,w=camera.position.z-p.z;
 const length2=u*u+v*v+w*w;
 for(const tree of base.trees){
  if(ctl.view){tree.g.visible=true;continue}
  const x=tree.x-p.x,y=tree.y-1.18,z=tree.z-p.z;
  const f=clamp((x*u+y*v+z*w)/length2,.12,1);
  tree.g.visible=(x-u*f)**2+(y-v*f)**2+(z-w*f)**2>tree.r*tree.r;
 }
 camera.updateMatrixWorld();sky.position.copy(camera.position);
 if(settings.party===25){
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const student of students){
   if(!student.visible)continue;
   bounds.center.copy(student.position);bounds.center.y+=.98;
   const visible=frustum.intersectsSphere(bounds);
   for(const child of student.children)child.visible=visible;
  }
 }
}
