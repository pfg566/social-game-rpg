const T=THREE,PI=Math.PI,TAU=2*PI,rad=PI/180,ANISO=2,V=T.Vector3;
const $=s=>document.getElementById(s);
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
let seed=35;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const between=(a,b)=>a+(b-a)*rand(),choose=a=>a[Math.floor(rand()*a.length)];
const vlS=between,vlRnd=between,VL_LIN=c=>new T.Color(c).convertSRGBToLinear();
const VL={halos:[],smokeSrc:[],camObs:[]},VL_COLL=[];
const group=(parent,x=0,y=0,z=0,angle=0)=>{
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;if(parent)parent.add(g);return g;
};
const vlCanvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),c);return c};
function roundRect(g,x,y,w,h,r){
 r=Math.min(w/2,h/2,r);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
}
function vlTex(c,rep){const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=ANISO;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep)}return t}
const twoTone=(g,x,y,a,b)=>{const grad=g.createLinearGradient(0,x,0,y);grad.addColorStop(0,a);grad.addColorStop(1,b);return grad};
function disc(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
function path(g,pts,c,width,close=false){
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
const shared=new Map(),shapes=new Map();
function cached(key,fn){if(!shapes.has(key))shapes.set(key,fn());return shapes.get(key)}
function paint(c){
 if(typeof c!=='string')return c;
 if(!shared.has(c)){
  const glow=c[0]==='!',color=VL_LIN(glow?c.slice(1):c);
  const m=glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color});
  m.userData.paint=glow?'lit':'solid';shared.set(c,m);
 }
 return shared.get(c);
}
function shape(g,geom,c,x,y,z,rx=0,ry=0,rz=0){
 const m=new T.Mesh(geom,paint(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);
 m.castShadow=!m.material.transparent&&!m.material.isMeshBasicMaterial;m.receiveShadow=true;g.add(m);return m;
}
function scaled(m,x,y,z){m.scale.set(x,y,z);return m}
const box=(g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>scaled(shape(g,cached('box',()=>new T.BoxGeometry()),c,x,y,z,rx,ry,rz),w,h,d);
function tube(g,x,y,z,a,b,h,c,n=16,rx=0,ry=0,rz=0){
 const R=Math.max(a,b),k=a/R,j=b/R;
 return scaled(shape(g,cached('c'+[k,j,n],()=>new T.CylinderGeometry(k,j,1,n)),c,x,y,z,rx,ry,rz),R,h,R);
}
const post=(g,x,y,z,r,h,c,n=12,rx=0,ry=0,rz=0)=>tube(g,x,y,z,r,r,h,c,n,rx,ry,rz);
function ball(g,x,y,z,a,b,d,c,detail=0){
 const geo=cached('s'+detail,()=>detail>1?new T.SphereGeometry(1,detail===2?12:24,detail===2?8:16):new T.DodecahedronGeometry(1,detail));
 return scaled(shape(g,geo,c,x,y,z),a,b,d);
}
function rod(g,x,y,z,X,Y,Z,r,c,n=6){
 const p=new V(X-x,Y-y,Z-z);const m=post(g,(x+X)/2,(y+Y)/2,(z+Z)/2,r,p.length(),c,n);
 m.quaternion.setFromUnitVectors(new V(0,1,0),p.normalize());return m;
}
function ring(g,x,y,z,R,w,c,rx=PI/2,ry=0,rz=0,part=TAU,n=40){
 return shape(g,cached('r'+[R,w,n,part],()=>new T.TorusGeometry(R,w,6,n,part)),c,x,y,z,rx,ry,rz);
}
function plane(g,x,y,z,w,h,material,rx=0,ry=0,rz=0){
 const m=shape(g,cached('plane',()=>new T.PlaneGeometry()),material,x,y,z,rx,ry,rz);
 m.scale.set(w,h,1);m.castShadow=false;return m;
}
function picture(w,h,paint,alpha=false){
 const tex=vlTex(vlCanvas(w,h,paint));tex.anisotropy=4;
 return new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha,side:T.DoubleSide});
}
const cream='#ffe3ba',ivory='#fff4da',ochre='#da9b4d',gold='#f8b444',amber='!#ffdf82',teal='#1d7378',darkTeal='#144252',wood='#77402c',oak='#ae6038',bark='#5e392c',iron='#31323c',red='#bb3942';
const mixMat={solid:new T.MeshLambertMaterial({vertexColors:true}),lit:new T.MeshBasicMaterial({vertexColors:true})};
// Bake primitives once into vertex-coloured batches. Leave animated subtrees and glTF rigs separate.
function batch(parent){
 parent.updateMatrixWorld(true);
 const inv=parent.matrixWorld.clone().invert(),buckets=new Map(),remove=[];
 function visit(o){
  if(o.userData.keep||o.isInstancedMesh||o.isSkinnedMesh||o.isSprite)return;
  if(!o.isMesh){o.children.forEach(visit);return}
  if(o.material.transparent||Array.isArray(o.material)||o.geometry.attributes.color)return;
  const type=o.material.userData.paint;
  const mat=type?mixMat[type]:o.material;
  const key=mat.uuid+'_'+(o.castShadow?1:0);
  if(!buckets.has(key))buckets.set(key,{mat,solid:!!type,cast:o.castShadow,size:0,idx:0,parts:[]});
  const b=buckets.get(key),g=o.geometry;b.size+=g.getAttribute('position').count;b.idx+=g.index?g.index.count:g.getAttribute('position').count;
  b.parts.push(o);remove.push(o);
 }
 parent.children.forEach(visit);
 for(const b of buckets.values()){
  const p=new Float32Array(b.size*3),n=new Float32Array(b.size*3),uv=new Float32Array(b.size*2);
  const cl=b.solid?new Float32Array(b.size*3):null,ix=new (b.size<65536?Uint16Array:Uint32Array)(b.idx);
  let base=0,k=0;const M=new T.Matrix4(),N=new T.Matrix3(),v=new V();
  for(const o of b.parts){
   const geo=o.geometry,a=geo.attributes,c=o.material.color,sz=a.position.count;
   M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);
   for(let i=0;i<sz;i++){
    let l=(base+i)*3;
    v.fromBufferAttribute(a.position,i).applyMatrix4(M).toArray(p,l);
    if(a.normal)v.fromBufferAttribute(a.normal,i).applyMatrix3(N).normalize().toArray(n,l);
    if(cl)c.toArray(cl,l);
   }
   if(a.uv)uv.set(a.uv.array,base*2);
   if(geo.index){const indices=geo.index.array;for(let i=0;i<indices.length;i++)ix[k++]=indices[i]+base}
   else for(let i=0;i<sz;i++)ix[k++]=i+base;
   base+=sz;
  }
  const out=new T.BufferGeometry();
  for(const [name,buf,sz] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',cl,3]])if(buf)out.setAttribute(name,new T.BufferAttribute(buf,sz));
  out.setIndex(new T.BufferAttribute(ix,1));out.computeBoundingSphere();
  const el=new T.Mesh(out,b.mat);el.castShadow=b.cast;el.receiveShadow=true;parent.add(el);
 }
 remove.forEach(o=>o.parent.remove(o));
 const tidy=o=>{for(const c of [...o.children]){if(c.isGroup&&!c.userData.keep){tidy(c);if(!c.children.length)o.remove(c)}}};tidy(parent);return parent;
}
function animate(world,o,fn){o.userData.keep=true;world.anims.push(fn);return o}
function sign(g,x,y,z,text,w=3.3,h=.74,base='#203941'){
 const panel=picture(512,112,ctx=>{
  ctx.fillStyle=base;ctx.fillRect(0,0,512,112);ctx.lineWidth=4;ctx.strokeStyle='#eab85e';
  roundRect(ctx,6,6,500,100,10);ctx.stroke();
  ctx.fillStyle='#fff1c5';ctx.font='bold 62px "Malgun Gothic", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,59,450);
 });
 box(g,x,y,z,w+.12,h+.08,.13,wood);plane(g,x,y,z+.07,w,h,panel);
}
