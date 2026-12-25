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
function follow(o,dt,side,gap){
 if(!o.visible)return;
 const a=leader.rotation.y,p=leader.position;
 const dx=p.x+side*Math.cos(a)-gap*Math.sin(a)-o.position.x,dz=p.z-side*Math.sin(a)-gap*Math.cos(a)-o.position.z,d=Math.hypot(dx,dz);
 const v=d>.28?clamp((d-.2)*4,0,6.67):0;
 if(d>5.45){o.position.copy(p);o.rotation.y=a;o.userData.tick(dt,0);return}
 const k=v*dt/(d||1);const s=move(o,k*dx,k*dz,dt);o.userData.tick(dt,s);
 if(s<.05&&d<.61){const t=leader.rotation.y-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(t),Math.cos(t))*dt*3}
}

// 22 shared students and two variants of the final slot allow either hero to lead.
const lanes=[];
function prepareLanes(){
 const anchorSets=[[[plaza.x,plaza.z,4.1,6],[-42,6,6.27,8],[-42,6,8.43,9]],
 [[-42,6,5.95,4],[-80,5,3.13,4],[0,-67,3.07,4],[24,45,3.22,4],[3,13,2.76,4],[76,-22,3.26,3]]];
 for(const set of anchorSets){
  const tracks=[];
  for(const [x,z,rad,n] of set){
   let r=rad;
   while(r>.35&&Array.from({length:72},(_,i)=>busyAt(x+Math.sin(i*TAU/72)*r,z+Math.cos(i*TAU/72)*r,.32)).some(Boolean))r-=.21;
   for(let j=0;j<n;j++)tracks.push({x,z,r,angle:j*TAU/n+.23*r,spin:(tracks.length-j)%3===0?1.92/r:-2.65/r});
  }
  lanes.push(tracks);
 }
}
function march(o,i,t){
 const {x,z,r,angle,spin}=lanes[+settings.scatter][Math.min(i,22)],a=angle+t*spin;
 place(o,x+Math.sin(a)*r,z+Math.cos(a)*r,a+Math.sign(spin)*PI/2);
 return Math.abs(spin*r)
}
function arrangement(){
 if(!lanes.length)prepareLanes();
 if(settings.hero!==leader.userData.key){
  const old=leader,p=old.position.clone(),angle=old.rotation.y;
  old.position.copy(buddy.position);leader=buddy;buddy=old;leader.position.copy(p);leader.rotation.y=angle;leader.visible=true;stopPath();
 }
 buddy.visible=settings.party!==1;fox.visible=settings.pet;
 if(settings.party===25&&!students.length)for(let j=0;j<24;j++)students.push(actor(j%2===0?'knight':'lumi'));
 students.forEach((o,j)=>{
  o.userData.active=o.visible=settings.party===25&&(j<22||o.userData.key!==buddy.userData.key);
  if(o.visible){const speed=march(o,j,worldClock);o.userData.tick(.01,speed);o.userData.elapsed=0}
 });
 $('visitors').innerHTML=ico('users')+(settings.party===1?'혼자 걷기':settings.party===2?'둘이 걷기':'25명 · '+(settings.scatter?'분산':'광장'));
}
function advance(dt,t){
 const speed=step(dt);leader.userData.tick(dt,speed);
 follow(buddy,dt,-1.42,.23);follow(fox,dt,-.71,.94);
 if(settings.party===25)students.forEach((o,i)=>{
  if(!o.userData.active)return;
  const speed=march(o,i,t);
  if(!o.visible)return;
  const u=o.userData;u.elapsed+=dt;
  const gap=[.062,.042,.024][settings.detail]*(camera.position.distanceToSquared(o.position)>780?2:1);
  if(u.elapsed>=gap){u.tick(u.elapsed,speed);u.elapsed=0}
 });
}

