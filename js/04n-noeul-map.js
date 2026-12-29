// 노을 마을 새 지도 (Noeul_Map · three.js r128) — 게임 안에서 여는 모듈
// 원본 map.js에서 바꾼 것: 게임의 렌더러 · 카메라를 같이 쓰고, 화면 요소 이름 앞에 nm- 를 붙이고,
// 시간 · 날씨는 선생님이 정한 값(settings/villageEnv)을 따라가고, 키 · 마우스 입력은 게임(04n-noeul.js)이 넘겨줘요.
(()=>{
'use strict';
const G_VL=typeof VL!=='undefined'?VL:null;
const gQual=()=>typeof QCUR!=='undefined'?QCUR:'medium';
const gEnvCur=()=>typeof vlEnvCur==='function'?vlEnvCur():null;
window.noeulOpen=openMap;
function openMap({layout,plantFiles,gl}){
const T=THREE,PI=Math.PI,TAU=2*PI,rad=PI/180,ANISO=2,V=T.Vector3;
const $=s=>document.getElementById('nm-'+s);
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
let seed=35;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const between=(a,b)=>a+(b-a)*rand(),choose=a=>a[Math.floor(rand()*a.length)];
const group=(parent,x=0,y=0,z=0,angle=0)=>{
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;if(parent)parent.add(g);return g;
};
function roundRect(g,x,y,w,h,r){
 r=Math.min(w/2,h/2,r);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
}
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

// West to east through the village. One centre line drives the paving,
// footpaths, planting setbacks, walking mesh and atlas.
const {streetNodes, hearth, cottagePlots, fieldBeds, fixedPlots, streets, commons, boulevard, lanesPlan, trails, squares, points, evergreens, avenue, villageHedges, slopeTrees, precincts}=layout;
const lookoutTrail=trails.find(t=>t[2]==='lookout')[1];
function streetZ(x){
 let j=1;while(j<streetNodes.length-1&&x>streetNodes[j][0])j++;
 const p=streetNodes[j-1],q=streetNodes[j],a=streetNodes[Math.max(0,j-2)],b=streetNodes[Math.min(streetNodes.length-1,j+1)];
 const len=q[0]-p[0],t=clamp((x-p[0])/len,0,1);
 const slope=(u,v)=>Math.abs(u[0])<18?0:(v[1]-u[1])/(v[0]-u[0]);
 const m=Math.abs(p[0])<18?0:slope(a,q),n=Math.abs(q[0])<18?0:slope(p,b);
 return p[1]+(q[1]-p[1])*t*t*(3-2*t)+len*t*(1-t)*(m*(1-t)-n*t)
}
const mainStreet=Array.from({length:89},(_,i)=>{const x=-81+165*i/88;return [x,streetZ(x)]});
const precinctFor=i=>precincts.find(q=>q[2].includes(i+1));

let horizon;
const VL={U:null,grass:null,leaves:null,sky:null,skyU:null,rays:null};
const VL_LIN=h=>new THREE.Color(h).convertSRGBToLinear();
// 자연 에셋(나무 · 풀 뭉치)의 바람 · 시점 앞의 잎 비치기: 마을과 들판 마을이 같은 값을 함께 써요
const NAT_U={uTime:{value:0},uCam:{value:new THREE.Vector3(0,-999,0)},uPlr:{value:new THREE.Vector3(0,-999,0)}};
let vlSeed=7; const vlR=()=>{ vlSeed=(vlSeed*16807)%2147483647; return (vlSeed-1)/2147483646; }, vlS=(a,b)=>a+vlR()*(b-a);
const VL_SUN=new THREE.Vector3(-.42,.2,-.88).normalize();
const VL_MAP=284, VL_PATH_W=1.7;
// 큰길: 서쪽 끝은 마을 밖으로 이어지고, 동쪽 끝은 던전 입구 앞마당에서 끝나요
const VL_PATH=mainStreet.map(p=>new THREE.Vector2(...p));
const VL_SIDE=[[42,4.8],[42,0],[42.6,-5],[42.6,-12.6]].map(p=>new THREE.Vector2(...p));
const VL_HOUSES=cottagePlots;
const VL_TREES=[];
// 덤불: 길 위 · 길가에 있던 것들은 나무 곁 · 울타리 곁 · 연못가로 옮겼어요 (지나갈 수 있지만 느려져요)
const VL_BUSHES=[[25,-8,"gr"],[30,-11,"au"],[33,-1,"rd"],[37,-4,"gr"]];
// 던전 입구: 큰길이 끝나는 동쪽 숲 가장자리, 바위 언덕에 박힌 돌 아치 (앞쪽이 길을 바라봐요)
const VL_PORTAL={x:55,z:-36,r:0};
const vlPortalW=(lx,lz)=>({x:VL_PORTAL.x+lx*Math.cos(VL_PORTAL.r)+lz*Math.sin(VL_PORTAL.r),z:VL_PORTAL.z-lx*Math.sin(VL_PORTAL.r)+lz*Math.cos(VL_PORTAL.r)});
// 가로등: 큰길을 따라 약 12.5m마다 양쪽을 번갈아 세우고, 등불 팔은 길 쪽을 향해요 (시작 위치 앞 시야는 비워 둬요) [x, z, 회전]
const VL_LAMPS=[[-62.7,1.06,1.56],[-34.72,11.22,-1.56],[17.22,10.3,-1.56],[66.51,2.27,1.56],[72,10.91,-1.56]];
const VL_COLL=[], VL_SOFT=[];   // VL_SOFT: 덤불처럼 지나갈 수 있지만 느려지는 곳
const vlSegD=(p,a,b)=>{ const abx=b.x-a.x, aby=b.y-a.y, t=Math.max(0,Math.min(1,((p.x-a.x)*abx+(p.y-a.y)*aby)/(abx*abx+aby*aby))); return Math.hypot(p.x-(a.x+abx*t),p.y-(a.y+aby*t)); };
const VL_PATHC=new THREE.SplineCurve(VL_PATH), VL_PATHP=VL_PATHC.getPoints(160), VL_SIDEC=new THREE.SplineCurve(VL_SIDE), VL_SIDEP=VL_SIDEC.getPoints(40);
// 내 집 앞 꽃밭 두 개 · 작은 정원등 두 개 (디딤돌 길 양옆)
const VL_GARDEN=(()=>{ const L=VL_SIDEC.getLength(), at=d=>{ const p=VL_SIDEC.getPointAt(d/L), t=VL_SIDEC.getTangentAt(d/L).normalize(); return {p,t,n:new THREE.Vector2(-t.y,t.x)}; };
  const b=at(13.5), l=at(9), ry=Math.atan2(b.t.x,b.t.y);
  return {beds:[-1,1].map(s=>({x:b.p.x+b.n.x*s*1.85,z:b.p.y+b.n.y*s*1.85,ry,w:1.1,l:3.6})),lights:[-1,1].map(s=>({x:l.p.x+l.n.x*s*1.25,z:l.p.y+l.n.y*s*1.25}))}; })();
function vlPolyD(pts,x,z){ const p=new THREE.Vector2(x,z); let d=1e9; for (let i=0;i<pts.length-1;i++) d=Math.min(d,vlSegD(p,pts[i],pts[i+1])); return d; }
function vlInHouse(x,z,pad){ for (const H of VL_HOUSES){ const c=Math.cos(H.r), s=Math.sin(H.r), dx=x-H.x, dz=z-H.z, lx=dx*c-dz*s, lz=dx*s+dz*c; if (Math.abs(lx)<H.w/2+pad&&Math.abs(lz)<H.d/2+pad) return true; } return false; }
const VL_DPINES=[[-9.6,-5.2,1.25],[9.9,-4.8,1.35],[-5.4,-11.8,1.15],[5.8,-12.2,1.4],[.3,-14.5,1.2],[-12.5,1,1.05],[12.8,.6,1.1]];   // 던전 언덕 뒤 · 옆 소나무 (아치 기준 좌표)
const vlFront=(H,d)=>({x:H.x+Math.sin(H.r)*d,z:H.z+Math.cos(H.r)*d});
const VL_DOORS=[
  {id:'home',...vlFront(VL_HOUSES[0],VL_HOUSES[0].d/2+1.5),sign:'🏠 내 집'},
  {id:'shop',...vlFront(VL_HOUSES[1],VL_HOUSES[1].d/2+1.6),sign:'🛒 상점'},
  {id:'dungeon',x:VL_PORTAL.x+Math.sin(VL_PORTAL.r)*2.2,z:VL_PORTAL.z+Math.cos(VL_PORTAL.r)*2.2,sign:'⚔️ 던전 입구'}];

/* ---------- 재질 · 텍스처 ---------- */
function vlCanvas(w,h,fn){ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; fn(cv.getContext('2d'),cv); return cv; }
function vlTex(cv,rep){ const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; t.anisotropy=ANISO; if (rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; } return t; }
const vlRnd=(a,b)=>a+Math.random()*(b-a);

function buildVillage(){
  const R=new THREE.Group(); scene.add(R); VL.root=R; VL_COLL.length=0; VL_SOFT.length=0; VL.camObs=[]; VL.halos=[]; VL.smokeSrc=[]; VL_AO.length=0; VL.bedFlowers=[]; VL.torches=[];
  const add=o=>{ R.add(o); return o; };
  const U=VL.U={uTime:{value:0},uPlayer:{value:new THREE.Vector3()},uBase:{value:VL_LIN('#3b4f1a')},uTip:{value:VL_LIN('#9ea23a')},uTip2:{value:VL_LIN('#5f8a30')},
    uSunCol:{value:VL_LIN('#ffb46e')},uSun:{value:VL_SUN.clone()},uFog:{value:new THREE.Color()},uFogN:{value:12},uFogF:{value:95},
    uCam:NAT_U.uCam,uPlr:NAT_U.uPlr,uSoil:{value:VL_LIN('#44611c')}}; U.uTime=NAT_U.uTime;
  VL_TREES.forEach(t=>VL_COLL.push({x:t[0],z:t[1],r:.7*t[2]}));

  /* 하늘 (해 · 노을 빛) */
  const skyU=VL.skyU={uTop:{value:VL_LIN('#7fa1cf')},uHor:{value:VL_LIN('#ffc58e')},uFog:{value:new THREE.Color()},uSun:{value:VL_SUN.clone()},uSunCol:{value:VL_LIN('#ffb46e')},uTime:{value:0},uCloud:{value:1},
    uCov:{value:.5},uCShade:{value:new THREE.Color(.24,.16,.24)},uCAdd:{value:new THREE.Color(.22,.1,.08)},uStar:{value:0},uDisc:{value:1},uSunPow:{value:600}};
  VL.sky=add(new THREE.Mesh(new THREE.SphereGeometry(280,40,20),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform vec3 uTop,uHor,uSun,uSunCol,uFog,uCShade,uCAdd; uniform float uTime,uCloud,uCov,uStar,uDisc,uSunPow; varying vec3 vD;
      float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for (int i=0;i<5;i++){ v+=a*vn(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
      vec2 cuv(vec3 d){ vec2 c=d.xz/(max(d.y,0.)+.16)*2.1; c.x*=.55; return c+vec2(uTime*.006,uTime*.0024); }
      void main(){ vec3 d=normalize(vD); float h=max(d.y,0.); vec3 c=mix(uHor,uTop,pow(h,.55)); float s=max(dot(d,uSun),0.);
        c+=uSunCol*(pow(s,uSunPow)*6.*uDisc+pow(s,24.)*.55+pow(s,4.)*.18);
        if (uStar>.01&&d.y>0.){ vec2 sp=d.xz/(d.y+.4)*64.; vec2 ci=floor(sp); float r=h2(ci); if (r>.982){ vec2 f=fract(sp)-.5-(vec2(h2(ci+3.1),h2(ci+7.7))-.5)*.5; float st=smoothstep(.12,.0,length(f))*(.55+.45*sin(uTime*1.7+r*91.)); c+=vec3(.85,.9,1.)*st*uStar*smoothstep(.04,.3,d.y)*(.4+.6*fract(r*37.)); } }
        if (uCloud>.5&&d.y>0.){ vec2 cp=cuv(d); float n=fbm(cp);
          float cov=smoothstep(uCov,uCov+.22,n)*smoothstep(.0,.16,d.y)*(1.-smoothstep(.65,.98,d.y));
          if (cov>.001){ vec2 dir=normalize(cuv(uSun)-cp+1e-4); float n2=fbm(cp+dir*.09); float lit=clamp((n-n2)*5.+.5,0.,1.);
            vec3 shade=uCShade, litc=uSunCol*1.3+uCAdd;
            vec3 cc=mix(shade,litc,lit*(.35+.65*pow(s,1.5)));
            cc+=uSunCol*pow(s,10.)*1.4*(1.-smoothstep(.2,.6,cov));
            c=mix(c,cc,cov*.88); } }
        c=mix(uFog,c,smoothstep(-.02,.22,d.y));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`})));
  VL.sky.renderOrder=-2; VL.sky.frustumCulled=false;
  horizon=group(scene);air.sky();air.ranges(horizon);

  /* 바닥: 풀밭 · 흙길 텍스처를 섞는 셰이더 (04w) */
  vlBuildGround(R);

  /* 풀: 시점 주변(한 변 약 50m)에 가는 풀잎을 아주 빽빽하게. 움직이면 풀밭이 따라와요(먼 곳은 바닥 그림 · 풀 뭉치 · 안개).
     뿌리 색은 바닥 그림에서 그대로 가져와서 바닥과 이어져 보여요. 길 · 집 · 문 앞은 '풀 지도(mask)'로 비워요 */
  const MS=1024, mcv=vlCanvas(MS,MS,()=>{}), mg=mcv.getContext('2d'), mp=v=>(v/VL_MAP+.5)*MS;
  { const A=vlCanvas(MS,MS,g=>{ g.fillStyle='#fff'; g.fillRect(0,0,MS,MS); g.lineCap='round'; g.lineJoin='round';
      const st=(pts,w)=>{ g.lineWidth=w/VL_MAP*MS; g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(mp(p.x),mp(p.y)):g.moveTo(mp(p.x),mp(p.y))); g.stroke(); };
      const box=(x,z,r,w,d,ex)=>{ const k=MS/VL_MAP; g.save(); g.translate(mp(x),mp(z)); g.rotate(-r); g.fillRect(-w/2*k,-d/2*k,(w+(ex||0))*k,d*k); g.restore(); };
      const disc=(x,z,r)=>{ g.beginPath(); g.arc(mp(x),mp(z),r/VL_MAP*MS,0,7); g.fill(); };
      // 길가 · 내 집 마당 · 집 둘레 · 시작 자리: 짧게 깎은 풀 (회색)
      g.filter='blur(6px)'; g.strokeStyle=g.fillStyle='#555';
      st(VL_PATHP,VL_PATH_W*2+4.6); st(VL_SIDEP,6.6); box(43.5,-19.2,0,19,13.6); disc(3,18,3.2);
      VL_HOUSES.forEach(H=>box(H.x,H.z,H.r,H.w+5,H.d+5,H.cozy?3.4:0));
      // 풀 없음 (검정): 길 · 디딤돌 · 집 · 문 앞 · 꽃밭 · 던전 앞마당과 바위 언덕 · 연못 · 나무 밑
      g.filter='blur(2px)'; g.strokeStyle=g.fillStyle='#000';
      st(VL_PATHP,VL_PATH_W*2+.9); st(VL_SIDEP,1.8);
      VL_HOUSES.forEach(H=>box(H.x,H.z,H.r,H.w+.5,H.d+.5,H.cozy?3.4:0));
      VL_DOORS.forEach(d=>{ if (d.id!=='home') disc(d.x,d.z,2.2); });
      { const f=vlPortalW(0,1.6), k=vlPortalW(0,-4.5); disc(f.x,f.z,5.4); disc(k.x,k.z,7.8); }
      VL_GARDEN.beds.forEach(b=>box(b.x,b.z,b.ry,b.w+.3,b.l+.3));
      g.beginPath(); for (let i=0;i<=72;i++){ const a=i/72*Math.PI*2, r=vlPondR(a)+.35, x=VL_POND.x+Math.cos(a)*r, z=VL_POND.z+Math.sin(a)*r; i?g.lineTo(mp(x),mp(z)):g.moveTo(mp(x),mp(z)); } g.fill();
      VL_COLL.forEach(c=>{ if (c.r>.4) disc(c.x,c.z,c.r*.7); }); });
    const B=vlCanvas(MS,MS,g=>{ g.fillStyle='#fff'; g.fillRect(0,0,MS,MS);
      const hor=new THREE.Vector2(-VL_SUN.x,-VL_SUN.z).normalize(), kk=1/Math.max(.25,VL_SUN.y);
      const spot=(x,z,r,k)=>{ const gr=g.createRadialGradient(mp(x),mp(z),0,mp(x),mp(z),r/VL_MAP*MS); gr.addColorStop(0,`rgba(0,0,0,${k})`); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,MS,MS); };
      VL_TREES.forEach(t=>{ const o=Math.min(14,5.5*t[2]*kk*.35); spot(t[0]+hor.x*o,t[1]+hor.y*o,4*t[2],.6); });
      VL_BUSHES.forEach(b=>spot(b[0]+hor.x*.8,b[1]+hor.y*.8,1.6,.45));
      VL_HOUSES.forEach(H=>{ const o=Math.min(10,3*kk*.5); for (let i=-1;i<=1;i++) spot(H.x+hor.x*o+Math.cos(H.r)*i*H.w*.3,H.z+hor.y*o-Math.sin(H.r)*i*H.w*.3,H.d*.7,.55); }); });
    maskValley(A,MS);const a=A.getContext('2d').getImageData(0,0,MS,MS).data, b=B.getContext('2d').getImageData(0,0,MS,MS).data, out=mg.createImageData(MS,MS);
    for (let i=0;i<a.length;i+=4){ out.data[i]=a[i]; out.data[i+1]=b[i]; out.data[i+2]=heightChannel(i>>2,MS); out.data[i+3]=255; }
    mg.putImageData(out,0,0);
    VL.maskR=new Uint8Array(MS*MS); VL.maskS=MS; for (let i=0;i<MS*MS;i++) VL.maskR[i]=a[i*4]; }
  VL.maskCv=mcv; const maskT=new THREE.CanvasTexture(mcv); maskT.minFilter=THREE.LinearFilter; maskT.generateMipmaps=false;
  U.uWash={value:.05}; U.uBSat={value:1}; U.uMask={value:maskT}; U.uGround={value:VL.macroTex}; U.uCenter={value:new THREE.Vector2()}; U.uR={value:20}; U.uMap={value:VL_MAP}; U.uDry={value:VL_LIN('#ad7f36')}; U.uGK={value:1.45};
  U.uLightK={value:new THREE.Color(1,1,1)}; U.uShadeK={value:1}; U.uSnow=VL_ENVU.uSnow; U.uWet=VL_ENVU.uWet; U.uPoolT=VL_ENVU.uPoolT; U.uPoolK=VL_ENVU.uPoolK;
  const GMAX=93000, geo=new THREE.InstancedBufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0, 1,0,0, -.75,.4,0, .75,.4,0, -.4,.75,0, .4,.75,0, 0,1,0],3)); geo.setIndex([0,1,2, 1,3,2, 2,3,4, 3,5,4, 4,5,6]);
  const off=new Float32Array(GMAX*3), pr=new Float32Array(GMAX*4);
  vlSeed=11;
  for (let n=0;n<GMAX;n++){ off[n*3]=vlS(-24,24); off[n*3+2]=vlS(-24,24); pr[n*4]=vlR()*Math.PI*2; pr[n*4+1]=vlS(.6,1.15); pr[n*4+2]=vlS(.012,.024); pr[n*4+3]=vlR(); }
  geo.setAttribute('aOff',new THREE.InstancedBufferAttribute(off,3)); geo.setAttribute('aP',new THREE.InstancedBufferAttribute(pr,4));
  geo.userData={max:GMAX};
  VL.grass=add(new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
    vertexShader:`attribute vec3 aOff; attribute vec4 aP; uniform float uTime,uR,uMap,uPoolK; uniform vec3 uPlayer,uSoil; uniform vec2 uCenter; uniform sampler2D uMask,uGround,uPoolT;
      varying float vH,vV,vS,vT,vP; varying vec3 vW,vG;
      void main(){
        vec2 rel=mod(aOff.xz-uCenter+uR,2.*uR)-uR; vec2 root=uCenter+rel;
        vec2 uv=vec2(root.x/uMap+.5,1.-(root.y/uMap+.5)); vec4 mk=texture2D(uMask,uv);
        float fade=1.-smoothstep(uR*.72,uR,max(abs(rel.x),abs(rel.y)));
        float pch=.5+.5*sin(root.x*.23+sin(root.y*.17)*2.)*cos(root.y*.19-root.x*.07);
        float tl=smoothstep(.45,.92,mk.r); float hgt=aP.y*mix(.12,.22+.34*pch,tl)*smoothstep(.06,.26,mk.r)*fade; vT=tl;
        float h=position.y; float c=cos(aP.x), s=sin(aP.x);
        vec3 p=vec3(position.x*aP.z*c, h*hgt, position.x*aP.z*s);
        p.xz+=vec2(-s,c)*h*h*hgt*.35;
        float w=sin(uTime*1.3+root.x*.21+root.y*.17)*.55+sin(uTime*2.6+root.x*.7-root.y*.5)*.2+.3; p.xz+=vec2(.85,.45)*w*.35*hgt*h*h;
        vec3 wp=vec3(root.x,mk.b*17.-4.-.023,root.y)+p; vec2 d=wp.xz-uPlayer.xz; float dl=length(d)+1e-4; float push=smoothstep(1.,.0,dl)*h*tl; wp.xz+=d/dl*push*min(.45,hgt*.8); wp.y-=push*.25*hgt;
        vW=wp; vH=h; vV=aP.w*.6+pch*.4; vS=mk.g; vG=texture2D(uGround,uv).rgb*2.*uSoil; vP=uPoolK>.001?texture2D(uPoolT,uv).r:0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`,
    fragmentShader:`uniform vec3 uTip,uTip2,uDry,uSunCol,uSun,uFog,uLightK; uniform float uFogN,uFogF,uTime,uGK,uShadeK,uSnow,uWet,uPoolK,uWash,uBSat; varying float vH,vV,vS,vT,vP; varying vec3 vW,vG;
      void main(){ float sS=mix(1.,vS,uShadeK); vec3 tip=mix(uTip2,uTip,smoothstep(.2,.8,vV)); tip=mix(tip,uDry,smoothstep(.75,1.,vV)*.6); tip=mix(uTip2,tip,.5+.5*vT);
        vec3 base=vG*uGK*mix(.55,1.,sS);
        vec3 alb=mix(base,tip*mix(.55,1.,sS),smoothstep(.0,1.,vH))*(1.-.18*uWet); alb=max(mix(vec3(dot(alb,vec3(.2126,.7152,.0722))),alb,uBSat),0.); vec3 col=alb*uLightK;
        col+=alb*vec3(1.,.66,.3)*vP*uPoolK*1.5;
        col=mix(col,vec3(.8,.84,.9)*uLightK*1.1,uSnow*(.25+.5*vH));
        vec3 V=normalize(vW-cameraPosition); float back=pow(max(dot(V,uSun),0.),5.)*vH*sS; col+=uSunCol*(back*.6+uWash*vH*sS);
        float dist=length(vW-cameraPosition); col=mix(col,uFog,smoothstep(uFogN,uFogF,dist));
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`})));
  VL.grass.frustumCulled=false;

  /* 단풍 나무 · 덤불 (잎 뭉치 카드) */
  vlNatureTrees();
  /* 집 */
  const stone=new THREE.MeshStandardMaterial({color:0x9a958c,roughness:1}), white=new THREE.MeshStandardMaterial({color:0xe6e1d6,roughness:.9});
  const wood=new THREE.MeshStandardMaterial({color:0x6b4a30,roughness:.9}), frame=new THREE.MeshStandardMaterial({color:0x4a3022,roughness:.8});
  const glow=VL.glow=new THREE.MeshStandardMaterial({color:0x8a5a2a,emissive:0xffa040,emissiveIntensity:.75,roughness:.4});
  VL.mats={stone,white,wood,frame};
  const mesh=(g,geo,mat,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; };
  vlSeed=5;
  VL_TREES.forEach(t=>VL.camObs.push({x:t[0],z:t[1],r:.95*t[2],h:3.8*t[2]}));

  /* 던전 입구: 큰길 끝 바위 언덕 · 돌 아치 · 보랏빛 소용돌이 · 횃불 · 수정 (04w) */
  vlDungeon(R);

  /* 울타리 · 돌기둥 문 · 디딤돌 · 꽃 · 돌 · 소품 */
  const fp=[];
  const fence=(ax,az,bx,bz,ga,gb)=>{ const L=Math.hypot(bx-ax,bz-az), n=Math.floor(L/.32), ang=Math.atan2(bz-az,bx-ax);
    for (let i=0;i<=n;i++){ const t=i/n, d=t*L; if (ga!=null&&d>ga&&d<gb) continue; fp.push({x:ax+(bx-ax)*t,y:.5,z:az+(bz-az)*t,sx:.1,sy:i%6===0?1.25:vlS(.9,1.05),sz:.05,ry:-ang,post:i%6===0}); }
    const seg=(d0,d1)=>{ if (d1-d0<=.1) return; const t=(d0+d1)/2/L; for (const y of [.35,.78]) fp.push({x:ax+(bx-ax)*t,y,z:az+(bz-az)*t,sx:d1-d0,sy:.07,sz:.06,ry:-ang,rail:true}); };
    if (ga!=null){ seg(0,ga); seg(gb,L); } else seg(0,L);
    for (let t=0;t<=1;t+=.5/L) if (ga==null||t*L<ga||t*L>gb) VL_COLL.push({x:ax+(bx-ax)*t,z:az+(bz-az)*t,r:.25}); };
  fence(34,-12.4,40.8,-12.4);fence(44.6,-12.4,53,-12.4);fence(34,-12.4,34,-26);fence(53,-12.4,53,-26);

  { const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),vlMats().woodN,fp.length), M=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler();
    fp.forEach((f,i)=>{ e.set(f.rail?0:vlS(-.04,.04),f.ry,f.rail?0:vlS(-.05,.05)); q.setFromEuler(e); M.compose(new THREE.Vector3(f.x,f.rail?f.y:f.sy/2,f.z),q,new THREE.Vector3(f.sx,f.sy,f.sz)); m.setMatrixAt(i,M); m.setColorAt(i,VL_LIN(f.post?'#5e402a':f.rail?'#7a5638':['#8a6442','#7d5a3b','#93704c'][i%3])); });
    m.castShadow=m.receiveShadow=true; add(m); }
  const ST=new THREE.Group(); add(ST);   // 움직이지 않는 작은 소품 (끝에서 하나로 합쳐요)
  for (const x of [41,44.4]){ mesh(ST,vlBox(.75,1.7,.75,1.2),vlMats().stoneLight,x,.85,-12.4); mesh(ST,new THREE.BoxGeometry(.95,.18,.95),white,x,1.78,-12.4); mesh(ST,new THREE.SphereGeometry(.26,14,10),white,x,2.1,-12.4); VL_COLL.push({x,z:-12.4,r:.55}); VL_AO.push({x,z:-12.4,r:.9,k:.4}); }
  mesh(ST,vlBox(1.4,1.1,.08,1),vlMats().woodLight,41.75,.65,-11.8).rotation.y=-1.1;
  // 내 집 앞 디딤돌 길: 바위 대신 집에 어울리는 꽃밭 두 개 · 작은 정원등 두 개
  VL_GARDEN.beds.forEach(b=>vlFlowerBed(b,ST)); VL_GARDEN.lights.forEach(l=>vlGardenLight(l.x,l.z,R));
  vlNatureGround();
  // 소품
  const lamp=VL.lampMat=new THREE.MeshStandardMaterial({color:0xfff0c0,emissive:0xffc060,emissiveIntensity:1.6,roughness:.5});
  const pot=new THREE.MeshStandardMaterial({color:0xc8743f,roughness:.9}), leafG=new THREE.MeshStandardMaterial({color:0x4f9a34,roughness:.8});
  const potF=(x,z,col)=>{ const FM=vlMats().flowers; mesh(ST,new THREE.CylinderGeometry(.32,.24,.5,12),pot,x,.25,z); mesh(ST,new THREE.TorusGeometry(.31,.04,5,14),pot,x,.5,z).rotation.x=Math.PI/2; mesh(ST,new THREE.SphereGeometry(.22,8,6),leafG,x,.48,z);
    for (let i=0;i<5;i++) mesh(ST,new THREE.SphereGeometry(.12,8,6),col?FM[0]:FM[i%FM.length],x+vlS(-.15,.15),.58+vlS(0,.12),z+vlS(-.15,.15)); VL_AO.push({x,z,r:.6,k:.35}); };
  vlWell(35.8,-17.5,R); vlBarrel(49.6,-15.2,R); vlBarrel(50.4,-16.1,R,.9); vlBarrel(35.2,-14.2,R);
  potF(39.6,-15.6); potF(46.6,-15.8,"#ff6b8a");potF(37.2,-13.4);potF(48.2,-13.3);
  mesh(ST,vlBox(.12,1.1,.12,.6),vlMats().wood,45.6,.55,-11.6); mesh(ST,new THREE.BoxGeometry(.45,.38,.6),new THREE.MeshStandardMaterial({color:0xd8402a,roughness:.6}),45.6,1.25,-11.6); mesh(ST,new THREE.CylinderGeometry(.225,.225,.6,12,1,false,0,Math.PI),new THREE.MeshStandardMaterial({color:0xd8402a,roughness:.6}),45.6,1.44,-11.6).rotation.set(Math.PI/2,0,Math.PI/2);
  VL_LAMPS.forEach(([x,z,r])=>vlLamp(x,z,r,R));
  vlBarrel(VL_DOORS[1].x+2.4,VL_DOORS[1].z-.6,R); potF(VL_DOORS[1].x-2.2,VL_DOORS[1].z-.2);
  vlMerge(ST); vlProps(R); vlPond(R);


  extendValley(R); vlParticles(R); vlGroundFinish(); vlEnvBuild(R); VL.built=true;
}
// Each entry is the exact glTF used by both browser and offline builds.
const VL_NAT=Object.keys(layout.nature);
VL.nat={};
const VL_NATP={}; let VL_NATL=null;
function vlLoadNat(list){ return Promise.all(list.map(vlNatOne)); }
function vlLoadNature(){
  if (VL.natP) return VL.natP;
  VL.natP=vlLoadNat(VL_NAT).then(()=>{ VL.natOK=VL_NAT.every(name=>VL.nat[name]?.length); VL.natDone=true; });
  return VL.natP;
}
function vlNatOne(n){
  if (VL_NATP[n]) return VL_NATP[n];
  if (!VL_NATL) VL_NATL={L:new THREE.GLTFLoader(manager),TL:new THREE.TextureLoader(manager),white:{}};
  const L=VL_NATL.L, TL=VL_NATL.TL, white=VL_NATL.white;
  const whiteTex=n=>{ if (!white[n]){ const t=TL.load('env/nature/tex/'+n+'.png'); t.encoding=THREE.sRGBEncoding; t.flipY=false; t.anisotropy=4; white[n]=t; } return white[n]; };
  return VL_NATP[n]=new Promise(res=>L.load('env/nature/'+layout.nature[n],g=>{ g.scene.updateMatrixWorld(true); const parts=[];
    g.scene.traverse(o=>{ if (!o.isMesh) return; const m=o.material, leaf=/Leaves|Leaf_Pine|Grass|Flowers/.test(m.name);
      if (m.map) m.map.anisotropy=4;
      if (leaf){ m.alphaTest=.45; m.side=THREE.DoubleSide; m.transparent=false;
        if (m.name==='Leaves_NormalTree') m.map=whiteTex('Leaves_NormalTree'); if (m.name==='Leaves_TwistedTree') m.map=whiteTex('Leaves_TwistedTree');
        m.onBeforeCompile=sh=>{ sh.uniforms.uTime=NAT_U.uTime; sh.uniforms.uCam=NAT_U.uCam; sh.uniforms.uPlr=NAT_U.uPlr;
          sh.vertexShader='uniform float uTime;\nuniform vec3 uPlr;\nvarying vec3 vWP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);').replace('#include <begin_vertex>',
          '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ph=instanceMatrix[3].x*.37+instanceMatrix[3].z*.29;\n#else\n float ph=0.;\n#endif\n float hh=max(position.y,0.); transformed.x+=sin(uTime*1.5+ph)*.035*hh; transformed.z+=cos(uTime*1.2+ph*1.3)*.035*hh;\n vec4 vwp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n vwp=instanceMatrix*vwp;\n#endif\n vWP=(modelMatrix*vwp).xyz;\n { vec2 pd=vWP.xz-uPlr.xz; float pl=length(pd)+1e-4; float pk=(1.-smoothstep(.2,1.3,pl))*smoothstep(.2,.6,vWP.y)*(1.-smoothstep(1.5,2.3,vWP.y)); vWP.xz+=pd/pl*pk*.4; vWP.y-=pk*.08; }');
          sh.fragmentShader='uniform vec3 uCam,uPlr;\nvarying vec3 vWP;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',
          '{ vec3 ab=uPlr-uCam; float tt=clamp(dot(vWP-uCam,ab)/max(dot(ab,ab),1e-4),0.,1.); float dd=length(vWP-(uCam+ab*tt)); if (tt<.9){ float rr=.55+tt*1.15; float k=smoothstep(rr*.5,rr,dd); float di=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if (k<di) discard; } }\n#include <clipping_planes_fragment>'); };
        m.customProgramCacheKey=()=>'vlwind'+m.name; }
      if (/^Grass_/.test(n)) m.color.multiply(new THREE.Color(0.74,0.88,0.66)); else if (/^(Clover|Fern|Plant_1)/.test(n)) m.color.multiply(new THREE.Color(0.84,0.9,0.76));   // 풀 뭉치도 풀잎과 같은 진한 색
      m.roughness=.9; m.metalness=0; if (m.name==='PathRocks') m.color.setRGB(1.45,1.4,1.32); if (m.name==='Rocks') m.color.setRGB(1.2,1.15,1.08);
      parts.push({geo:o.geometry,mat:m,m:o.matrixWorld.clone(),leaf,tint:m.name==='Leaves_NormalTree'||m.name==='Leaves_TwistedTree'}); });
    VL.nat[n]=parts; res(); },undefined,()=>res()));
}
/* 모델 하나를 여러 곳에 (InstancedMesh). P: [{x,y,z,ry,s,c}] · c는 잎 색 */
const VL_BUSHC=['#6fae4c','#5c9d4a','#83b54e','#4f9152'].map(h=>VL_LIN(h));   // 색을 정하지 않은 덤불 잎 (잎 그림이 흰색이라 색이 없으면 은색으로 보여요)
function vlInst(name,P,opt){
  const parts=VL.nat[name], out=[]; if (!parts||!P.length) return out;
  const M=new THREE.Matrix4(), T=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), S=new THREE.Vector3(), V=new THREE.Vector3();
  parts.forEach(pt=>{ let mat=pt.mat; if (opt&&opt.col){ mat=pt.mat.clone(); mat.color.multiply(opt.col); }   // 색만 바꾼 복사본 (인스턴스 색을 쓰면 같은 재질을 쓰는 다른 바위와 셰이더가 엇갈려요)
    const im=new THREE.InstancedMesh(pt.geo,mat,P.length);
    P.forEach((p,i)=>{ e.set(0,p.ry||0,0); q.setFromEuler(e); S.setScalar(p.s||1); T.compose(V.set(p.x,p.y||0,p.z),q,S); M.multiplyMatrices(T,pt.m); im.setMatrixAt(i,M);
      if (pt.tint) im.setColorAt(i,p.c||VL_BUSHC[Math.abs(Math.round(p.x*7.3+p.z*13.7))%VL_BUSHC.length]); });
    const sh=!opt||opt.shadow!==false; im.castShadow=sh; im.receiveShadow=true; im.frustumCulled=false;
    if (pt.leaf&&sh) im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:pt.mat.map,alphaTest:.45,side:THREE.DoubleSide});
    if (!opt||opt.cull!==false){ const r=natCullReg(im,sh,natQKind(name,opt));r.kind=name; if (opt&&opt.lod) r.lodM=true;
      const lite=pt.leaf&&/^(CommonTree|TwistedTree|Bush)/.test(name)&&leafLite(pt.geo);
      if (lite){ const far=new THREE.InstancedMesh(lite,mat,P.length); if (im.instanceColor) far.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(P.length*3),3);
        far.count=0; far.visible=false; far.castShadow=sh; far.receiveShadow=true; far.frustumCulled=false; far.customDepthMaterial=im.customDepthMaterial; scene.add(far); r.far=far; } }   // 화면 밖 나무·풀은 안 그려요 (러너는 본마다 따로 거르니 빼요)
    if (opt&&opt.lod){ (VL.lod=VL.lod||[]).push({im,n:P.length}); }
    scene.add(im); out.push(im); });
  natQApply();
  return out;
}
/* ---------- 화질에 따라 솎기 ----------
   '가벼움'에서도 그림자만 빠지고 풀 · 꽃 · 나뭇잎이 그대로라 삼각형이 135만 개나 됐어요.
   작은 풀 · 꽃 · 버섯 · 자갈은 보통 70% · 가벼움 30%, 그림자 없는 숲 가장자리 나무와 먼 숲 덩어리는 가벼움에서 60% · 55%만 그려요.
   배치 순서를 미리 섞어 두어서 앞에서부터 줄여도 한쪽이 비지 않고 고르게 빠져요. */
const NAT_QF={small:{high:1,medium:.7,low:.3},rim:{high:1,medium:1,low:.6},forest:{high:1,medium:1,low:.55}};
const NAT_QLIST=[];   // 자연물 거르기에 안 들어가는 묶음 (먼 숲 덩어리): {im,n,k}
function natQKind(name,opt){
  if (/^(Grass_|Flower|Clover|Plant_|Fern|Mushroom|Pebble)/.test(name)) return 'small';
  if (opt&&opt.shadow===false&&/^(CommonTree|Pine|TwistedTree|DeadTree|Birch)/.test(name)) return 'rim';
  return null;
}
function natQApply(){
  const q=NAT_QF.small[QCUR]!=null?QCUR:'medium';
  for (const r of NATC.list){ if (!r.qk||r.lodM) continue; const n=Math.max(1,Math.round(r.n*NAT_QF[r.qk][q])); if (r.lim!==n) r.lim=n; }
  for (const e of NAT_QLIST){ const n=Math.max(1,Math.round(e.n*NAT_QF[e.k][q])); if (e.im.count!==n) e.im.count=n; }
}
/* ---------- 화면 밖 자연물 거르기 ----------
   나무 · 풀 뭉치 · 꽃 · 바위를 한 묶음(InstancedMesh)으로 그리면 three.js는 묶음 전체를 늘 그려요 (맵 반대편 것까지).
   매 프레임 카메라에 보이는 것(+ 그림자가 화면에 드리울 것)만 앞으로 모아 개수를 줄여요. 보이는 목록이 바뀔 때만 다시 올려요. */
// 잎 카드(점 4개짜리 네모) 다섯 장 중 두 장만 남기고 1.55배로 키워요: 멀리서는 거의 같아 보이고 삼각형은 40%
function leafLite(g){
  if (g.userData.lite!==undefined) return g.userData.lite; const p=g.attributes.position, n=p.count, ix=g.index&&g.index.array; g.userData.lite=null;
  if (!ix||n%4||ix.length!==n*1.5||n<400) return null; for (let i=0;i<ix.length;i+=6) for (let k=1;k<6;k++) if ((ix[i+k]>>2)!==(ix[i]>>2)) return null;   // 네모가 아닌 모양은 그대로
  const pick=[]; for (let q=0;q<n/4;q++) if ((q*2)%5<2) pick.push(q); const o=new THREE.BufferGeometry(), at={};
  for (const k in g.attributes){ const a=g.attributes[k]; at[k]=new THREE.BufferAttribute(new a.array.constructor(pick.length*4*a.itemSize),a.itemSize,a.normalized); }
  const quad=new Map(); for (let i=0;i<ix.length;i+=6) quad.set(ix[i]>>2,i); const out=[], c=[0,0,0];
  pick.forEach((q,j)=>{ for (const k in at){ const a=g.attributes[k], b=at[k], w=a.itemSize; for (let v=0;v<4;v++) for (let e=0;e<w;e++) b.array[(j*4+v)*w+e]=a.isInterleavedBufferAttribute?[a.getX,a.getY,a.getZ,a.getW][e].call(a,q*4+v):a.array[(q*4+v)*w+e]; }
    const b=at.position.array; for (let e=0;e<3;e++) c[e]=(b[j*12+e]+b[j*12+3+e]+b[j*12+6+e]+b[j*12+9+e])/4; for (let v=0;v<4;v++) for (let e=0;e<3;e++) b[j*12+v*3+e]=c[e]+(b[j*12+v*3+e]-c[e])*1.55;
    const s=quad.get(q); for (let k=0;k<6;k++) out.push(ix[s+k]-q*4+j*4); });
  for (const k in at) o.setAttribute(k,at[k]); o.setIndex(out); o.boundingSphere=(g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere)).clone(); return g.userData.lite=o;
}
const NATC={list:[],fr:new THREE.Frustum(),pm:new THREE.Matrix4()};
function natCullReg(im,cast,qk){
  const g=im.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  const bs=g.boundingSphere, n=im.count, sph=new Float32Array(n*4), M=new THREE.Matrix4(), V=new THREE.Vector3();
  let full=im.instanceMatrix.array.slice(0,n*16), col=im.instanceColor?im.instanceColor.array.slice(0,n*3):null;
  if (qk&&n>2){   // 순서 섞기 (화질로 앞에서부터 줄여도 고르게 빠지게)
    const ord=[...Array(n).keys()]; let sd=(n*7919+13)%2147483647; const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for (let i=n-1;i>0;i--){ const j=(rr()*(i+1))|0, t=ord[i]; ord[i]=ord[j]; ord[j]=t; }
    const f2=new Float32Array(n*16), c2=col?new Float32Array(n*3):null;
    ord.forEach((o,i)=>{ f2.set(full.subarray(o*16,o*16+16),i*16); if (c2) c2.set(col.subarray(o*3,o*3+3),i*3); }); full=f2; col=c2; }
  for (let i=0;i<n;i++){ M.fromArray(full,i*16); V.copy(bs.center).applyMatrix4(M); sph[i*4]=V.x; sph[i*4+1]=V.y; sph[i*4+2]=V.z; sph[i*4+3]=bs.radius*M.getMaxScaleOnAxis()+.6; }
  const r={im,n,lim:n,full,col,sph,cast:!!cast,vis:new Uint8Array(n),last:-1,auto:true,qk:qk||null};
  NATC.list.push(r); im.userData.natc=r; return r;
}
function natSeen(o){ for (let p=o.parent;p;p=p.parent){ if (!p.visible) return false; if (p===scene) return true; } return false; }
function natCullTick(){
  const L=NATC.list; if (!L.length) return;
  camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  NATC.pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); NATC.fr.setFromProjectionMatrix(NATC.pm);
  const pl=NATC.fr.planes, ax=pl[0].normal.x,ay=pl[0].normal.y,az=pl[0].normal.z,ad=pl[0].constant, bx=pl[1].normal.x,by=pl[1].normal.y,bz=pl[1].normal.z,bd=pl[1].constant,
    cx=pl[2].normal.x,cy=pl[2].normal.y,cz=pl[2].normal.z,cd=pl[2].constant, dx=pl[3].normal.x,dy=pl[3].normal.y,dz=pl[3].normal.z,dd=pl[3].constant,
    ex=pl[4].normal.x,ey=pl[4].normal.y,ez=pl[4].normal.z,ed=pl[4].constant, fx2=pl[5].normal.x,fy=pl[5].normal.y,fz2=pl[5].normal.z,fd=pl[5].constant;
  const inF=(x,y,z,r)=>ax*x+ay*y+az*z+ad>-r&&bx*x+by*y+bz*z+bd>-r&&cx*x+cy*y+cz*z+cd>-r&&dx*x+dy*y+dz*z+dd>-r&&ex*x+ey*y+ez*z+ed>-r&&fx2*x+fy*y+fz2*z+fd>-r;
  // 그림자: 키 h인 물체의 그림자는 땅 위 (해 반대쪽으로) h·(sx,sz)만큼 뻗어요 → 그 중간에 커진 구로 한 번 더 확인
  const lx=sun.position.x-sun.target.position.x, ly=Math.max(.2,sun.position.y-sun.target.position.y), lz=sun.position.z-sun.target.position.z, sx=-lx/ly, sz=-lz/ly, sl=Math.hypot(sx,sz), shOn=sun.castShadow&&renderer.shadowMap.enabled&&!SH_PAUSED;
  const cx0=camera.position.x, cy0=camera.position.y, cz0=camera.position.z, farD={high:40,medium:27,low:15}[QCUR]||27, far1=(farD+1.5)**2, far0=(farD-1.5)**2;   // 이 거리부터 가벼운 잎 (경계에서 깜빡이지 않게 3m 여유)
  for (const r of L){
    const im=r.im; if (!natSeen(im)) continue;
    const n=Math.min(r.n,r.lim), s=r.sph, vis=r.vis, e=im.matrixWorld.elements; let ch=n!==r.last;
    const id=e[0]===1&&e[5]===1&&e[10]===1&&e[12]===0&&e[13]===0&&e[14]===0&&e[1]===0&&e[2]===0&&e[4]===0&&e[6]===0&&e[8]===0&&e[9]===0, sc=id?1:Math.hypot(e[0],e[1],e[2]);   // 묶음을 옮겨 둔 경우도 맞게
    for (let i=0;i<n;i++){ const j=i*4; let x=s[j], y=s[j+1], z=s[j+2], rad=s[j+3];
      if (!id){ const X=x,Y=y,Z=z; x=e[0]*X+e[4]*Y+e[8]*Z+e[12]; y=e[1]*X+e[5]*Y+e[9]*Z+e[13]; z=e[2]*X+e[6]*Y+e[10]*Z+e[14]; rad*=sc; }
      if(!withinRange(x,z,r,rad)){if(vis[i]){vis[i]=0;ch=true}continue} let v=inF(x,y,z,rad); if (!v&&r.cast&&shOn){ const h=(y+rad)*.5; v=inF(x+sx*h,0,z+sz*h,rad+h*sl); }
      let b=v?1:0; if (b&&r.far){ const D=(x-cx0)**2+(y-cy0)**2+(z-cz0)**2; b=D>(vis[i]===2?far0:far1)?2:1; } if (vis[i]!==b){ vis[i]=b; ch=true; } }
    if (!ch) continue;
    r.last=n; natFill(r,im,n,1); if (r.far) natFill(r,r.far,n,2);
  }
}
function natFill(r,im,n,want){
  { const vis=r.vis, A=im.instanceMatrix, dst=A.array, full=r.full, C=im.instanceColor, cdst=C&&r.col?C.array:null, cf=r.col; let k=0;
    for (let i=0;i<n;i++){ if (vis[i]!==want) continue; dst.set(full.subarray(i*16,i*16+16),k*16);
      if (cdst){ cdst[k*3]=cf[i*3]; cdst[k*3+1]=cf[i*3+1]; cdst[k*3+2]=cf[i*3+2]; } k++; }
    im.count=k; im.visible=k>0;
    A.updateRange.offset=0; A.updateRange.count=Math.max(16,k*16); A.needsUpdate=true;
    if (cdst){ C.updateRange.offset=0; C.updateRange.count=Math.max(3,k*3); C.needsUpdate=true; }
  }
}
const VL_TINT={au:['#e8572a','#f07a2c','#f39a34','#d9432a','#ee6a2a'],rd:['#e4502e','#d8432a','#ee6234'],yl:['#f2b13c','#f6c94e','#eba232'],gr:['#7cae46','#8fbd4f','#6a9e3c']};
const vlTint=k=>VL_LIN(VL_TINT[k][(vlR()*VL_TINT[k].length)|0]).multiplyScalar(vlS(.9,1.08));
function vlFree(x,z,pad){ if (newReserve(x,z,pad))return false; if (vlInPond(x,z,pad+.6)||vlPolyD(VL_PATHP,x,z)<VL_PATH_W+pad||vlPolyD(VL_SIDEP,x,z)<1+pad*.6||vlInHouse(x,z,pad)) return false; for (const d of VL_DOORS) if (Math.hypot(x-d.x,z-d.z)<2.4) return false; for (const l of VL_LAMPS) if (Math.hypot(x-l[0],z-l[1])<.9+pad*.5) return false; return Math.hypot(x-VL_PORTAL.x,z-VL_PORTAL.z)>9.5; }
const vlInYard=(x,z)=>x>34.5&&x<52.5&&z>-25.5&&z<-12.9;   // 내 집 울타리 안 마당 (꽃은 잔디 마당에도 피어요)
// 풀 높이 지도 (0 풀 없음 · 약 .33 짧은 잔디 · 1 키 큰 풀)
function vlGrassAt(x,z){ const M=VL.maskR; if (!M) return 1; const S=VL.maskS, px=Math.max(0,Math.min(S-1,((x/VL_MAP+.5)*S)|0)), pz=Math.max(0,Math.min(S-1,((z/VL_MAP+.5)*S)|0)); return M[pz*S+px]/255; }
function vlNatureTrees(){
  vlSeed=3; const by={};
  const put=(n,p)=>(by[n]=by[n]||[]).push(p);
  VL_TREES.forEach(([x,z,s,kind],i)=>{ const big=(i===1||i===6); put(big?'TwistedTree_'+(i===1?1:3):'CommonTree_'+(1+i%5),{x,z,ry:vlS(0,6.3),s:big?s*.62:s*1.05,c:vlTint(kind)}); });
  VL_BUSHES.forEach(([x,z,kind])=>{ const s=vlS(1.0,1.45); put(kind==='gr'&&vlR()<.6?'Bush_Common_Flowers':'Bush_Common',{x,z,ry:vlS(0,6.3),s,c:vlTint(kind)}); VL_SOFT.push({x,z,r:.95*s}); });

  VL_DPINES.forEach(([lx,lz,s],i)=>{ const w=vlPortalW(lx,lz); put('Pine_'+[2,4,1][i%3],{x:w.x,z:w.z,y:terrain(w.x,w.z)-.11,ry:vlS(0,6.3),s}); VL_COLL.push({x:w.x,z:w.z,r:.5*s}); });
  for (const n in by){ const ring=n.startsWith('Ring_'); vlInst(ring?'CommonTree_'+n.slice(5):n,by[n],{shadow:!ring}); }
}
function vlNatureGround(){
  vlSeed=51; const by={}, put=(n,p)=>(by[n]=by[n]||[]).push(p);
  // 집으로 가는 디딤돌
  for (let i=0;i<22;i++){ const p=VL_SIDEC.getPoint(i/21); put('RockPath_Round_Small_'+(1+i%3),{x:p.x+vlS(-.25,.25),y:.02,z:p.y+vlS(-.2,.2),ry:vlS(0,6.3),s:vlS(.85,1.1)}); }
  VL.bedFlowers.forEach(f=>put(f.k?'Flower_4_Group':'Flower_3_Group',{x:f.x,y:f.y,z:f.z,ry:f.ry,s:f.s}));
  const noShadow=n=>/Grass|Clover|Pebble|Flower|Fern|Plant|Mushroom|RockPath/.test(n);
  for (const n in by) vlInst(n,by[n],{shadow:!noShadow(n),lod:/Grass|Clover|Flower/.test(n)});
}

/* 사회 게임 RPG · 🏡 노을 마을 그래픽 (땅 · 집 · 하늘 · 연못 · 소품 · 효과)
   04v-village.js가 마을을 지을 때 이 파일의 함수들을 써요. 텍스처는 모두 코드로 그려요(외부 그림 파일 없음).
   무거운 것은 화질(낮음 · 보통 · 높음)에 따라 줄어요. */

const VL_POND={x:31,z:-5.6,r:4.54};
const vlPondR=a=>VL_POND.r*(1+.1*Math.sin(3*a+.7)+.06*Math.sin(5*a+2.1)+.035*Math.sin(7*a+.3));
function vlInPond(x,z,pad){ const dx=x-VL_POND.x, dz=z-VL_POND.z; return Math.hypot(dx,dz)<vlPondR(Math.atan2(dz,dx))+(pad||0); }
const VL_AO=[];   // 바닥 접지 그늘 {x,z,r,k}
const VLT={};     // 한 번 만든 텍스처 · 재질

/* ---------- 텍스처 도우미 ---------- */
function vlWrapDraw(S,x,y,r,fn){ for (const ox of [0,-S,S]) for (const oy of [0,-S,S]){ const X=x+ox, Y=y+oy; if (X<-r||X>S+r||Y<-r||Y>S+r) continue; fn(X,Y); } }
function vlTileNoise(S,cells,oct){   // 이어 붙여도 티 안 나는 값 노이즈 (0~1)
  const out=new Float32Array(S*S); let amp=1, tot=0;
  for (let o=0;o<oct;o++){ const c=cells<<o, gr=new Float32Array(c*c); for (let i=0;i<gr.length;i++) gr[i]=Math.random();
    for (let y=0;y<S;y++){ const fy=y/S*c, iy=Math.floor(fy), ty=fy-iy, sy=ty*ty*(3-2*ty), r0=(iy%c)*c, r1=((iy+1)%c)*c;
      for (let x=0;x<S;x++){ const fx=x/S*c, ix=Math.floor(fx), tx=fx-ix, sx=tx*tx*(3-2*tx), x0=ix%c, x1=(ix+1)%c;
        out[y*S+x]+=amp*((gr[r0+x0]*(1-sx)+gr[r0+x1]*sx)*(1-sy)+(gr[r1+x0]*(1-sx)+gr[r1+x1]*sx)*sy); } }
    tot+=amp; amp*=.5; }
  let mn=1e9, mx=-1e9; for (let i=0;i<out.length;i++){ out[i]/=tot; if (out[i]<mn) mn=out[i]; if (out[i]>mx) mx=out[i]; }
  for (let i=0;i<out.length;i++) out[i]=(out[i]-mn)/(mx-mn||1);
  return out; }
function vlTexRep(cv,lin){ const t=new THREE.CanvasTexture(cv); if (!lin) t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=ANISO; return t; }
function vlFromNoise(S,n,fn){ return vlCanvas(S,S,g=>{ const id=g.createImageData(S,S); for (let i=0;i<S*S;i++){ const c=fn(n[i],i); id.data[i*4]=c[0]; id.data[i*4+1]=c[1]; id.data[i*4+2]=c[2]; id.data[i*4+3]=255; } g.putImageData(id,0,0); }); }

function vlNoiseTex(){ if (VLT.noise) return VLT.noise; const S=256, n=vlTileNoise(S,4,4); return VLT.noise=vlTexRep(vlFromNoise(S,n,v=>[v*255,v*255,v*255]),true); }
function vlGrassDetail(){   // 풀밭 바닥 (약 3m 한 장)
  const S=512, n=vlTileNoise(S,6,3), cv=vlFromNoise(S,n,v=>[74+v*42,92+v*38,34+v*16]), g=cv.getContext('2d');
  const pal=['#6c8a33','#7c9b3b','#5d7a2b','#8fa646','#a7a64c','#c2b25a','#4f6a25','#b89a4a'];
  for (let i=0;i<7500;i++){ const x=Math.random()*S, y=Math.random()*S, a=Math.random()*6.283, l=3+Math.random()*8; g.strokeStyle=pal[(Math.random()*pal.length)|0]; g.globalAlpha=.5+Math.random()*.45; g.lineWidth=1+Math.random()*1.4;
    vlWrapDraw(S,x,y,12,(X,Y)=>{ g.beginPath(); g.moveTo(X,Y); g.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l); g.stroke(); }); }
  g.globalAlpha=.5; for (let i=0;i<900;i++){ const x=Math.random()*S, y=Math.random()*S, r=.6+Math.random()*1.5; g.fillStyle=Math.random()<.5?'#3a3418':'#5a4a2a'; vlWrapDraw(S,x,y,3,(X,Y)=>{ g.beginPath(); g.arc(X,Y,r,0,7); g.fill(); }); }
  g.globalAlpha=.85; for (let i=0;i<140;i++){ const x=Math.random()*S, y=Math.random()*S; g.fillStyle=Math.random()<.7?'#7fa83e':'#94b84a'; vlWrapDraw(S,x,y,7,(X,Y)=>{ for (let k=0;k<3;k++){ const a=k*2.09+Math.random()*.3; g.beginPath(); g.arc(X+Math.cos(a)*2.3,Y+Math.sin(a)*2.3,2.1,0,7); g.fill(); } }); }
  g.globalAlpha=1; return vlTexRep(cv); }
function vlDirtDetail(){   // 흙길 (자갈 · 모래 · 갈라짐)
  const S=512, n=vlTileNoise(S,5,4), cv=vlFromNoise(S,n,v=>[146+v*64,120+v*56,88+v*42]), g=cv.getContext('2d');
  for (let i=0;i<6000;i++){ g.fillStyle=Math.random()<.5?'rgba(90,70,48,.45)':'rgba(230,210,176,.45)'; g.fillRect(Math.random()*S,Math.random()*S,1+Math.random()*1.6,1+Math.random()*1.6); }
  const cols=[[168,160,148],[150,140,126],[186,176,160],[128,120,108],[178,152,122],[200,192,176]];
  for (let i=0;i<300;i++){ const x=Math.random()*S, y=Math.random()*S, rx=1.8+Math.pow(Math.random(),2)*7, ry=rx*(.55+Math.random()*.4), a=Math.random()*3.14, c=cols[(Math.random()*cols.length)|0];
    vlWrapDraw(S,x,y,11,(X,Y)=>{ g.save(); g.translate(X,Y); g.rotate(a);
      g.fillStyle='rgba(60,45,30,.38)'; g.beginPath(); g.ellipse(1.3,1.6,rx,ry,0,0,7); g.fill();
      g.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`; g.beginPath(); g.ellipse(0,0,rx,ry,0,0,7); g.fill();
      g.fillStyle='rgba(255,250,235,.35)'; g.beginPath(); g.ellipse(-rx*.25,-ry*.3,rx*.55,ry*.42,0,0,7); g.fill(); g.restore(); }); }
  g.strokeStyle='rgba(92,70,48,.32)'; g.lineWidth=1.1;
  for (let i=0;i<20;i++){ let x=Math.random()*S, y=Math.random()*S; const pts=[[x,y]]; for (let k=0;k<6;k++){ x+=(Math.random()-.5)*28; y+=(Math.random()-.5)*28; pts.push([x,y]); }
    vlWrapDraw(S,pts[0][0],pts[0][1],90,(X,Y)=>{ const dx=X-pts[0][0], dy=Y-pts[0][1]; g.beginPath(); pts.forEach((p,j)=>j?g.lineTo(p[0]+dx,p[1]+dy):g.moveTo(p[0]+dx,p[1]+dy)); g.stroke(); }); }
  return vlTexRep(cv); }
function vlLitterTex(){   // 떨어진 낙엽 (투명 배경)
  const S=512, cv=vlCanvas(S,S,()=>{}), g=cv.getContext('2d'), pal=['#d9542a','#e8782e','#c9401f','#f0a03a','#b8642a','#e3b04a','#8a5a2a','#a83a1c'];
  for (let i=0;i<1000;i++){ const x=Math.random()*S, y=Math.random()*S, s=4+Math.random()*7, a=Math.random()*6.283, col=pal[(Math.random()*pal.length)|0];
    vlWrapDraw(S,x,y,14,(X,Y)=>{ g.save(); g.translate(X,Y); g.rotate(a);
      g.fillStyle='rgba(40,25,10,.28)'; g.beginPath(); g.ellipse(1,1.3,s*.55,s,0,0,7); g.fill();
      g.fillStyle=col; g.beginPath(); g.moveTo(0,-s); g.quadraticCurveTo(s*.85,-s*.1,0,s); g.quadraticCurveTo(-s*.85,-s*.1,0,-s); g.fill();
      g.strokeStyle='rgba(80,40,15,.45)'; g.lineWidth=.8; g.beginPath(); g.moveTo(0,-s*.8); g.lineTo(0,s*.9); g.stroke(); g.restore(); }); }
  return vlTexRep(cv); }
function vlPlasterTex(base){   // 회벽 (약 2.4m 한 장)
  const S=512, n=vlTileNoise(S,8,4), b=base||[226,212,186], cv=vlFromNoise(S,n,v=>[b[0]+v*24-8,b[1]+v*24-8,b[2]+v*22-8]), g=cv.getContext('2d');
  for (let i=0;i<45;i++){ const x=Math.random()*S, y=Math.random()*S, r=10+Math.random()*44; vlWrapDraw(S,x,y,r,(X,Y)=>{ const gr=g.createRadialGradient(X,Y,0,X,Y,r); gr.addColorStop(0,'rgba(140,110,70,.11)'); gr.addColorStop(1,'rgba(140,110,70,0)'); g.fillStyle=gr; g.fillRect(X-r,Y-r,r*2,r*2); }); }
  g.strokeStyle='rgba(120,100,80,.2)'; g.lineWidth=.8;
  for (let i=0;i<10;i++){ let x=40+Math.random()*(S-80), y=40+Math.random()*(S-120); g.beginPath(); g.moveTo(x,y); for (let k=0;k<5;k++){ x+=(Math.random()-.5)*18; y+=Math.random()*14; g.lineTo(x,y); } g.stroke(); }
  return vlTexRep(cv); }
function vlWoodTex(base){   // 나뭇결
  const S=256, cv=vlCanvas(S,S,g=>{ g.fillStyle=base; g.fillRect(0,0,S,S);
    for (let i=0;i<150;i++){ const y=Math.random()*S, k=1+(Math.random()*3|0), amp=1+Math.random()*2.5, ph=Math.random()*6.283; g.strokeStyle=Math.random()<.55?'rgba(30,18,8,.28)':'rgba(150,105,66,.2)'; g.lineWidth=.6+Math.random()*1.9; g.beginPath();
      for (let x=0;x<=S;x+=8){ const yy=y+Math.sin(x/S*6.283*k+ph)*amp; x?g.lineTo(x,yy):g.moveTo(x,yy); } g.stroke(); }
    for (let i=0;i<5;i++){ const x=Math.random()*S, y=Math.random()*S; g.fillStyle='rgba(28,16,8,.45)'; g.beginPath(); g.ellipse(x,y,5+Math.random()*4,2.5+Math.random()*2,0,0,7); g.fill(); } });
  return vlTexRep(cv); }
function vlStoneTex(){   // 돌담 · 기단
  const S=512, cv=vlCanvas(S,S,g=>{ g.fillStyle='#7f786c'; g.fillRect(0,0,S,S);
    const rows=8, rh=S/rows; for (let r=0;r<rows;r++){ let x=Math.random()*40-40; const yc=r*rh+rh/2;
      while (x<S){ const w=36+Math.random()*46, f=.78+Math.random()*.32, c=[178*f|0,170*f|0,156*f|0], cx=x+w/2, ww=w;
        vlWrapDraw(S,cx,yc,90,(X,Y)=>{ g.fillStyle=`rgb(${c})`; roundRect(g,X-ww/2+2,Y-rh/2+2,ww-4,rh-4,9); g.fill();
          g.fillStyle='rgba(255,255,255,.13)'; roundRect(g,X-ww/2+5,Y-rh/2+4,ww-10,rh*.32,7); g.fill();
          g.fillStyle='rgba(0,0,0,.15)'; roundRect(g,X-ww/2+5,Y+rh*.1,ww-10,rh*.32,7); g.fill(); });
        x+=w; } } });
  return vlTexRep(cv); }
function vlShingleTex(col){   // 지붕 기와
  const S=512, c=new THREE.Color(col), cv=vlCanvas(S,S,g=>{ const rows=14, rh=S/rows; g.fillStyle='#231a1a'; g.fillRect(0,0,S,S);
    for (let r=0;r<rows;r++){ const off=(r%2)*16; for (let k=-1;k<=S/32;k++){ const v=.76+Math.random()*.36, x=k*32+off, y=r*rh;
      g.fillStyle=`rgb(${Math.min(255,c.r*255*v)|0},${Math.min(255,c.g*255*v)|0},${Math.min(255,c.b*255*v)|0})`; roundRect(g,x+1,y,30,rh-2,4); g.fill();
      const gr=g.createLinearGradient(0,y,0,y+rh); gr.addColorStop(0,'rgba(0,0,0,.3)'); gr.addColorStop(.35,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(255,255,255,.1)'); g.fillStyle=gr; g.fillRect(x+1,y,30,rh-2);
      if (Math.random()<.06){ g.fillStyle='rgba(90,120,60,.35)'; g.beginPath(); g.arc(x+8+Math.random()*16,y+rh*.6,4+Math.random()*4,0,7); g.fill(); } } } });
  return vlTexRep(cv); }
function vlScallopTex(col,dark){
  const c=new THREE.Color(col), cv=vlCanvas(256,256,g=>{ g.fillStyle=dark; g.fillRect(0,0,256,256);
    for (let r=0;r<9;r++) for (let k=-1;k<9;k++){ const x=k*32+(r%2)*16+16, y=r*30, v=.86+Math.random()*.26; g.fillStyle=`rgb(${Math.min(255,c.r*255*v)|0},${Math.min(255,c.g*255*v)|0},${Math.min(255,c.b*255*v)|0})`;
      g.beginPath(); g.moveTo(x-15,y); g.lineTo(x+15,y); g.lineTo(x+15,y+18); g.arc(x,y+18,15,0,Math.PI); g.closePath(); g.fill();
      g.strokeStyle='rgba(255,255,255,.22)'; g.lineWidth=2; g.beginPath(); g.arc(x,y+18,11,.3,Math.PI-.3); g.stroke(); } });
  return vlTexRep(cv); }
function vlWindowTex(){   // 불 켜진 창 (커튼 · 창살)
  const W=128, H=160, cv=vlCanvas(W,H,g=>{ const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#4a2a14'); gr.addColorStop(.5,'#b8662a'); gr.addColorStop(1,'#ffcf7a'); g.fillStyle=gr; g.fillRect(0,0,W,H);
    g.fillStyle='rgba(255,232,170,.55)'; g.beginPath(); g.ellipse(W*.5,H*.78,W*.34,H*.24,0,0,7); g.fill();
    g.fillStyle='#a83a32'; g.fillRect(0,0,W*.2,H); g.fillRect(W*.8,0,W*.2,H); g.fillStyle='rgba(0,0,0,.18)'; for (let i=0;i<4;i++){ g.fillRect(i*W*.05,0,2,H); g.fillRect(W*.8+i*W*.05,0,2,H); }
    g.fillStyle='rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(0,H*.32); g.lineTo(W*.5,0); g.lineTo(W*.72,0); g.lineTo(0,H*.56); g.fill();
    g.fillStyle='#3a2416'; g.fillRect(W/2-4,0,8,H); g.fillRect(0,H/2-4,W,8); g.lineWidth=10; g.strokeStyle='#3a2416'; g.strokeRect(0,0,W,H); });
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t; }
function vlDoorTex(){
  const W=256, H=512, cv=vlCanvas(W,H,g=>{ const pl=5, pw=W/pl;
    for (let i=0;i<pl;i++){ const v=.82+Math.random()*.28; g.fillStyle=`rgb(${126*v|0},${82*v|0},${46*v|0})`; g.fillRect(i*pw,0,pw,H);
      g.strokeStyle='rgba(50,28,12,.25)'; g.lineWidth=1; for (let k=0;k<26;k++){ const x=i*pw+Math.random()*pw; g.beginPath(); g.moveTo(x,0); g.lineTo(x+(Math.random()-.5)*8,H); g.stroke(); }
      g.fillStyle='rgba(30,16,6,.6)'; g.fillRect(i*pw,0,3,H); }
    g.fillStyle='#2b2724'; for (const y of [H*.16,H*.8]){ g.fillRect(0,y,W*.7,16); g.beginPath(); g.arc(W*.7,y+8,10,0,7); g.fill(); for (let k=0;k<4;k++){ g.beginPath(); g.arc(18+k*40,y+8,3,0,7); g.fillStyle='#4a4440'; g.fill(); g.fillStyle='#2b2724'; } }
    g.strokeStyle='#2b2724'; g.lineWidth=6; g.beginPath(); g.arc(W*.8,H*.52,16,0,7); g.stroke(); });
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; t.anisotropy=ANISO; return t; }
function vlShutterTex(col){
  const W=128, H=256, c=new THREE.Color(col), cv=vlCanvas(W,H,g=>{ for (let i=0;i<3;i++){ const v=.84+Math.random()*.22; g.fillStyle=`rgb(${c.r*255*v|0},${c.g*255*v|0},${c.b*255*v|0})`; g.fillRect(i*W/3,0,W/3,H); g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(i*W/3,0,2,H); }
    g.fillStyle='rgba(0,0,0,.22)'; g.fillRect(0,H*.14,W,10); g.fillRect(0,H*.8,W,10); g.save(); g.translate(W/2,H/2); g.rotate(-1.1); g.fillRect(-H*.34,-5,H*.68,10); g.restore(); });
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t; }
function vlStrawTex(){
  const S=256, cv=vlCanvas(S,S,g=>{ g.fillStyle='#c9a24e'; g.fillRect(0,0,S,S); for (let i=0;i<1600;i++){ const x=Math.random()*S, y=Math.random()*S, l=6+Math.random()*16, a=(Math.random()-.5)*.6;
    g.strokeStyle=['#e2c06a','#b38a3c','#d8b45c','#a07a32','#f0d68a'][(Math.random()*5)|0]; g.lineWidth=1+Math.random(); g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke(); } });
  return vlTexRep(cv); }
function vlClothTex(a,b){ const cv=vlCanvas(256,64,g=>{ for (let i=0;i<8;i++){ g.fillStyle=i%2?b:a; g.fillRect(i*32,0,32,64); } g.fillStyle='rgba(0,0,0,.08)'; for (let i=0;i<64;i+=4) g.fillRect(0,i,256,1); }); return vlTexRep(cv); }
function vlCrateTex(){ const S=256, cv=vlCanvas(S,S,g=>{ g.fillStyle='#9a6e44'; g.fillRect(0,0,S,S); for (let i=0;i<5;i++){ g.fillStyle=`rgba(0,0,0,${.05+Math.random()*.08})`; g.fillRect(0,i*S/5,S,S/5); g.fillStyle='rgba(40,22,10,.5)'; g.fillRect(0,i*S/5,S,2); }
  g.strokeStyle='rgba(50,28,12,.2)'; for (let k=0;k<60;k++){ const y=Math.random()*S; g.beginPath(); g.moveTo(0,y); g.lineTo(S,y+(Math.random()-.5)*6); g.stroke(); }
  g.fillStyle='#6a4428'; g.fillRect(0,0,S,26); g.fillRect(0,S-26,S,26); g.fillRect(0,0,26,S); g.fillRect(S-26,0,26,S);
  g.save(); g.translate(S/2,S/2); g.rotate(Math.PI/4); g.fillRect(-S*.62,-12,S*1.24,24); g.restore(); });
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t; }
function vlGlowTex(){ if (VLT.glow) return VLT.glow; const cv=vlCanvas(64,64,g=>{ const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,240,200,1)'); gr.addColorStop(.25,'rgba(255,200,120,.55)'); gr.addColorStop(1,'rgba(255,170,80,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
  return VLT.glow=new THREE.CanvasTexture(cv); }
function vlLeafTex(){ const cv=vlCanvas(64,64,g=>{ g.translate(32,32); g.rotate(.5); g.fillStyle='#fff'; g.beginPath(); g.moveTo(0,-28); g.quadraticCurveTo(22,-6,0,28); g.quadraticCurveTo(-22,-6,0,-28); g.fill();
  g.strokeStyle='rgba(0,0,0,.3)'; g.lineWidth=2; g.beginPath(); g.moveTo(0,-24); g.lineTo(0,28); g.stroke(); g.lineWidth=1.2; for (let i=-2;i<=2;i++){ g.beginPath(); g.moveTo(0,i*8); g.lineTo(9,i*8-6); g.moveTo(0,i*8); g.lineTo(-9,i*8-6); g.stroke(); } });
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t; }

/* 상자 모양에 실제 크기 기준 UV를 줘요 (같은 텍스처를 여러 크기 벽에 써도 무늬 크기가 같아요) */
function vlUVBox(geo,sc){ const p=geo.attributes.position, n=geo.attributes.normal, uv=geo.attributes.uv;
  for (let i=0;i<p.count;i++){ const ax=Math.abs(n.getX(i)), ay=Math.abs(n.getY(i)), az=Math.abs(n.getZ(i)); let u, v;
    if (ay>=ax&&ay>=az){ u=p.getX(i); v=p.getZ(i); } else if (ax>=az){ u=p.getZ(i); v=p.getY(i); } else { u=p.getX(i); v=p.getY(i); }
    uv.setXY(i,u/sc,v/sc); }
  uv.needsUpdate=true; return geo; }
function vlUVScale(geo,su,sv){ const uv=geo.attributes.uv; for (let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*su,uv.getY(i)*(sv==null?su:sv)); uv.needsUpdate=true; return geo; }

/* 움직이지 않는 조각들을 재질별로 하나로 합쳐요 (그리기 횟수가 줄어서 느린 컴퓨터에 좋아요) */
function vlMerge(group){
  group.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(group.matrixWorld).invert(), buckets=new Map(), dead=[];
  group.traverse(o=>{ if (!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.keep||Array.isArray(o.material)) return;
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (!geo.attributes.uv) geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
    const k=o.material.uuid+(o.castShadow?'1':'0');
    if (!buckets.has(k)) buckets.set(k,{mat:o.material,cast:o.castShadow,list:[]});
    buckets.get(k).list.push(geo); dead.push(o); });
  dead.forEach(o=>{ if (o.parent) o.parent.remove(o); });
  buckets.forEach(b=>{ let n=0; b.list.forEach(g=>{ n+=g.attributes.position.count; });
    const P=new Float32Array(n*3), N=new Float32Array(n*3), T=new Float32Array(n*2); let o=0;
    b.list.forEach(g=>{ P.set(g.attributes.position.array,o*3); N.set(g.attributes.normal.array,o*3); T.set(g.attributes.uv.array,o*2); o+=g.attributes.position.count; g.dispose(); });
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.BufferAttribute(P,3)); G.setAttribute('normal',new THREE.BufferAttribute(N,3)); G.setAttribute('uv',new THREE.BufferAttribute(T,2)); G.computeBoundingSphere();
    const m=new THREE.Mesh(G,b.mat); m.castShadow=b.cast; m.receiveShadow=true; group.add(m); });
}

/* ---------- 공용 재질 ---------- */
function vlMats(){ if (VLT.mats) return VLT.mats;
  const std=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o));
  const winT=vlWindowTex();
  const M={ plaster:std({map:vlPlasterTex(),roughness:.95}), plasterW:std({map:vlPlasterTex([238,222,186]),roughness:.95}),
    wood:std({map:vlWoodTex('#5a3a24'),roughness:.85}), woodLight:std({map:vlWoodTex('#8d6442'),roughness:.85}), woodN:std({map:vlWoodTex('#e2d8ca'),roughness:.85}),
    stone:std({map:vlStoneTex(),roughness:1}), stoneLight:std({color:0xd8d0c2,roughness:.95}), iron:std({color:0x2b2826,roughness:.55,metalness:.45}),
    win:std({map:winT,emissiveMap:winT,emissive:0xffb060,emissiveIntensity:.72,roughness:.3}), door:std({map:vlDoorTex(),roughness:.8}),
    lantern:std({color:0xfff0c0,emissive:0xffc060,emissiveIntensity:1.9,roughness:.4}), leaf:std({color:0x4a8a2c,roughness:.8}),
    flowers:['#ff6b8a','#ffffff','#ffd84a','#c77dff','#ff8f5a'].map(c=>std({color:new THREE.Color(c),roughness:.7})),
    straw:std({map:vlStrawTex(),roughness:1}), cloth:std({map:vlClothTex('#c8433a','#f3ead8'),roughness:.85,side:THREE.DoubleSide}), crate:std({map:vlCrateTex(),roughness:.9}),
    roofC:{}, shutC:{} };
  M.stone2=M.stone.clone(); M.stone2.side=THREE.DoubleSide; M.stoneDark=M.stone.clone(); M.stoneDark.color=new THREE.Color(0x8a8580);
  M.roof=c=>M.roofC[c]||(M.roofC[c]=std({map:vlShingleTex(c),roughness:.8}));
  M.shut=c=>M.shutC[c]||(M.shutC[c]=std({map:vlShutterTex(c),roughness:.8}));
  for (const k of ['plaster','plasterW','wood','woodLight','stone','stone2','stoneLight','door']) M[k].userData.lift=.22;   // 마을회관 · 역 같은 큰 건물도 집들과 밝기를 맞춰요
  return VLT.mats=M; }
const vlBox=(a,b,c,s)=>vlUVBox(new THREE.BoxGeometry(a,b,c),s||1);
function vlPutter(g){ return (geo,mat,x,y,z,rx,ry,rz,par)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.set(rx||0,ry||0,rz||0); m.castShadow=m.receiveShadow=true; (par||g).add(m); return m; }; }
function vlHalo(par,x,y,z,s,c,pool){ const h=new THREE.Object3D(); h.position.set(x,y,z); h.userData.s=s; h.userData.c=c||0xffb45c; h.userData.pool=pool||null; par.add(h); VL.halos.push(h); return h; }   // 자리만 적어 두고 vlGlowBuild가 한꺼번에 그려요

/* 창문 묶음 (벽 바깥쪽이 +z) */
function vlWindow(ww,hh,opt){ const M=vlMats(), s=new THREE.Group(), put=vlPutter(s), B=vlBox;
  put(new THREE.PlaneGeometry(ww,hh),M.win,0,0,.02).castShadow=false;
  put(B(ww+.22,.1,.14,.5),M.wood,0,hh/2+.05,.05); put(B(ww+.22,.1,.14,.5),M.wood,0,-hh/2-.05,.05);
  put(B(.1,hh,.14,.5),M.wood,ww/2+.05,0,.05); put(B(.1,hh,.14,.5),M.wood,-ww/2-.05,0,.05);
  put(B(ww+.4,.08,.26,.5),M.stoneLight,0,-hh/2-.13,.1);
  if (opt.shut){ const sm=M.shut(opt.shut); for (const k of [1,-1]) put(new THREE.BoxGeometry(ww*.5,hh+.08,.05),sm,k*(ww/2+.12+ww*.25),0,.07); }
  if (opt.box){ put(B(ww+.12,.22,.28,.5),M.woodLight,0,-hh/2-.31,.2);
    for (let i=0;i<7;i++){ const x=(i/6-.5)*ww*.9; put(new THREE.SphereGeometry(.11,7,5),M.leaf,x,-hh/2-.15,.22);
      if (i%2===0||Math.random()<.5) put(new THREE.SphereGeometry(.075,6,4),M.flowers[(Math.random()*M.flowers.length)|0],x+vlRnd(-.05,.05),-hh/2-.06,.28); } }
  return s; }
function vlLantern(par,x,y,z){ const M=vlMats(), s=new THREE.Group(), put=vlPutter(s); s.position.set(x,y,z); par.add(s);
  put(vlBox(.06,.06,.34),M.iron,0,.12,.14); put(vlBox(.24,.32,.24),M.iron,0,-.06,.32); put(vlBox(.18,.26,.18),M.lantern,0,-.06,.32); put(vlBox(.19,.22,.26),M.lantern,0,-.06,.32);
  put(new THREE.ConeGeometry(.19,.16,4),M.iron,0,.17,.32,0,Math.PI/4,0);
  vlHalo(s,0,-.06,.36,1.5,0xffb45c,[4.3,.95]); }

/* ---------- 목조 2층 집 (2층이 앞뒤로 조금 내민 형태 · 나무 뼈대 · 덧창 · 꽃상자 · 굴뚝) ---------- */
function vlHouse2(H,parent){
  const M=vlMats(), g=new THREE.Group(); g.position.set(H.x,0,H.z); g.rotation.y=H.r; parent.add(g);
  const put=vlPutter(g), B=vlBox;
  const w=H.w, d=H.d, J=.38, y0=.6, h1=2.5, h2=2.1, y1=y0+h1, yU=y1+.24, Y2=yU+h2, D=d/2, DJ=D+J, T=.17;
  put(B(w+.5,y0,d+.5,1.4),M.stone,0,y0/2,0);
  put(B(w,h1,.22,2.4),M.plaster,0,y0+h1/2,D-.11); put(B(w,h1,.22,2.4),M.plaster,0,y0+h1/2,-D+.11);
  put(B(.22,h1,d-.44,2.4),M.plaster,w/2-.11,y0+h1/2,0); put(B(.22,h1,d-.44,2.4),M.plaster,-w/2+.11,y0+h1/2,0);
  put(B(w+.12,.24,2*DJ+.1,.8),M.wood,0,y1+.12,0);
  for (let x=-w/2+.3;x<w/2-.1;x+=.6) for (const s of [1,-1]) put(B(.13,.15,.42,.4),M.wood,x,y1-.06,s*(DJ-.12));
  put(B(w,h2,.22,2.4),M.plaster,0,yU+h2/2,DJ-.11); put(B(w,h2,.22,2.4),M.plaster,0,yU+h2/2,-DJ+.11);
  put(B(.22,h2,2*DJ-.44,2.4),M.plaster,w/2-.11,yU+h2/2,0); put(B(.22,h2,2*DJ-.44,2.4),M.plaster,-w/2+.11,yU+h2/2,0);
  // 나무 뼈대
  const beam=(f,ua,ya,ub,yb,th)=>{ const du=ub-ua, dy=yb-ya, len=Math.hypot(du,dy)+th*.5, ang=Math.atan2(dy,du), um=(ua+ub)/2, ym=(ya+yb)/2, off=.05;
    if (f.ax==='z') put(B(len,th,.1,.6),M.wood,um,ym,f.s*(f.c+off),0,0,ang); else put(B(.1,th,len,.6),M.wood,f.s*(f.c+off),ym,um,-ang,0,0); };
  const timber=(f,u0,u1,yA,yB,ops)=>{
    beam(f,u0,yA,u1,yA,T); beam(f,u0,yB,u1,yB,T); beam(f,u0,yA,u0,yB,T*1.25); beam(f,u1,yA,u1,yB,T*1.25);
    const free=(ua,ub)=>!ops.some(o=>ub>o.u-o.w/2-.14&&ua<o.u+o.w/2+.14);
    ops.forEach(o=>{ const L=o.u-o.w/2-.09, R=o.u+o.w/2+.09; beam(f,L,o.door?yA:o.y0-.08,L,Math.min(yB,o.y1+.1),T); beam(f,R,o.door?yA:o.y0-.08,R,Math.min(yB,o.y1+.1),T);
      if (o.y1+.24<yB) beam(f,L-.02,o.y1+.1,R+.02,o.y1+.1,T);
      if (!o.door&&o.y0-.24>yA) beam(f,L-.02,o.y0-.08,R+.02,o.y0-.08,T);
      if (o.x&&o.y0-yA>.45){ beam(f,L+.06,yA+.06,R-.06,o.y0-.14,T*.8); beam(f,L+.06,o.y0-.14,R-.06,yA+.06,T*.8); } });
    const n=Math.max(1,Math.round((u1-u0)/1.25)); for (let i=1;i<n;i++){ const u=u0+(u1-u0)*i/n; if (free(u-.12,u+.12)) beam(f,u,yA,u,yB,T); }
    if (free(u0,u0+1.25)) beam(f,u0+.12,yA+.1,u0+1.05,yB-.12,T*.9);
    if (free(u1-1.25,u1)) beam(f,u1-.12,yA+.1,u1-1.05,yB-.12,T*.9); };
  const at=(obj,f,u,y,off)=>{ if (f.ax==='z'){ obj.position.set(u,y,f.s*(f.c+(off||0))); obj.rotation.y=f.s>0?0:Math.PI; } else { obj.position.set(f.s*(f.c+(off||0)),y,u); obj.rotation.y=f.s>0?Math.PI/2:-Math.PI/2; } g.add(obj); return obj; };
  const FG={ax:'z',s:1,c:D}, BG={ax:'z',s:-1,c:D}, FU={ax:'z',s:1,c:DJ}, BU={ax:'z',s:-1,c:DJ}, RX={ax:'x',s:1,c:w/2}, LX={ax:'x',s:-1,c:w/2};
  const gw=1.0, gh=1.15, gy=y0+1.4, uw=.95, uh=1.05, uy=yU+1.12;
  const op=(u,ww,hh,yc,extra)=>Object.assign({u,w:ww,y0:yc-hh/2,y1:yc+hh/2},extra||{});
  const frontG=[op(0,1.2,2.15,y0+1.075,{door:true}),op(-w*.3,gw,gh,gy),op(w*.3,gw,gh,gy)];
  const backG=[op(-w*.25,gw,gh,gy),op(w*.25,gw,gh,gy)], sideG=[op(0,gw,gh,gy)];
  const frontU=(w>=9?[-w*.32,0,w*.32]:[-w*.24,w*.24]).map(u=>op(u,uw,uh,uy,{x:true}));
  if (H.shop) frontU.forEach((o,i,a)=>{ if (a.length===2) o.u*=1.12; });
  const backU=[op(-w*.25,uw,uh,uy,{x:true}),op(w*.25,uw,uh,uy,{x:true})], sideU=[op(0,uw,uh,uy,{x:true})];
  timber(FG,-w/2,w/2,y0+.09,y1-.02,frontG); timber(BG,-w/2,w/2,y0+.09,y1-.02,backG); timber(RX,-D,D,y0+.09,y1-.02,sideG); timber(LX,-D,D,y0+.09,y1-.02,sideG);
  timber(FU,-w/2,w/2,yU+.04,Y2-.02,frontU); timber(BU,-w/2,w/2,yU+.04,Y2-.02,backU); timber(RX,-DJ+.12,DJ-.12,yU+.04,Y2-.02,sideU); timber(LX,-DJ+.12,DJ-.12,yU+.04,Y2-.02,sideU);
  const sc=H.shut||'#3f6b4a';
  frontG.filter(o=>!o.door).forEach(o=>at(vlWindow(o.w,o.y1-o.y0,{shut:sc,box:true}),FG,o.u,(o.y0+o.y1)/2));
  backG.forEach(o=>at(vlWindow(o.w,o.y1-o.y0,{shut:sc}),BG,o.u,(o.y0+o.y1)/2));
  sideG.forEach(o=>{ at(vlWindow(o.w,o.y1-o.y0,{}),RX,o.u,(o.y0+o.y1)/2); at(vlWindow(o.w,o.y1-o.y0,{}),LX,o.u,(o.y0+o.y1)/2); });
  frontU.forEach(o=>at(vlWindow(o.w,o.y1-o.y0,{shut:sc,box:true}),FU,o.u,(o.y0+o.y1)/2));
  backU.forEach(o=>at(vlWindow(o.w,o.y1-o.y0,{shut:sc}),BU,o.u,(o.y0+o.y1)/2));
  sideU.forEach(o=>{ at(vlWindow(o.w,o.y1-o.y0,{}),RX,o.u,(o.y0+o.y1)/2); at(vlWindow(o.w,o.y1-o.y0,{}),LX,o.u,(o.y0+o.y1)/2); });
  // 문 · 지붕 달린 현관 · 계단 · 등불
  { const dg=new THREE.Group(), p2=vlPutter(dg);
    p2(new THREE.BoxGeometry(1.1,2.1,.08),M.door,0,1.05,0);
    p2(B(.16,2.3,.16,.5),M.wood,-.66,1.15,.05); p2(B(.16,2.3,.16,.5),M.wood,.66,1.15,.05); p2(B(1.52,.2,.18,.5),M.wood,0,2.3,.06);
    for (const k of [1,-1]){ p2(B(1.0,.08,1.05,1.2),M.roof(H.roof),k*.43,2.64,.48,0,0,-k*.5); p2(B(.07,.07,.8,.5),M.wood,k*.62,2.25,.42,-.62,0,0); }
    p2(B(1.75,.3,.5,1),M.stone,0,-.15,.32); p2(B(1.75,.3,.5,1),M.stone,0,-.45,.72);
    vlLantern(dg,.98,1.95,0);
    at(dg,FG,0,y0); }
  if (H.shop){   // 상점: 줄무늬 차양 · 간판
    const aw=new THREE.Group(), p3=vlPutter(aw);
    p3(B(w*.86,.06,1.5,1),M.cloth,0,0,.72,.36,0,0); p3(B(w*.86,.28,.03,1),M.cloth,0,-.38,1.42);
    for (const k of [1,-1]) p3(B(.06,.06,1.3,.5),M.iron,k*w*.4,-.2,.62,.36,0,0);
    at(aw,FG,0,y1-.18);
    const sg=vlTex(vlCanvas(512,176,c=>{ c.fillStyle='#5a3b28'; roundRect(c,0,0,512,176,26); c.fill(); c.strokeStyle='#d8b25a'; c.lineWidth=10; roundRect(c,10,10,492,156,20); c.stroke(); c.fillStyle='#f6d58a'; c.font='bold 92px Jua, "Malgun Gothic", sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('노을 상점',256,94); }));
    const sb=new THREE.Group(), p4=vlPutter(sb); p4(new THREE.PlaneGeometry(2.1,.72),new THREE.MeshStandardMaterial({map:sg,roughness:.7}),0,0,.07).userData.keep=true; p4(B(2.2,.08,.12,.5),M.wood,0,.42,.04);
    at(sb,FU,0,uy); }
  // 지붕 (기와 · 박공널 · 처마널 · 용마루)
  const th=.72, og=.55, oe=.5, rise=DJ*Math.tan(th), L=(DJ+oe)/Math.cos(th), yR=Y2+rise, RM=M.roof(H.roof);
  for (const s of [1,-1]){ const cy=yR-Math.sin(th)*L/2+Math.cos(th)*.13, cz=s*(Math.cos(th)*L/2+Math.sin(th)*.13);
    put(B(w+2*og,.22,L,1.5),RM,0,cy,cz,s*th,0,0);
    for (const k of [1,-1]) put(B(.09,.34,L+.04,.6),M.wood,k*(w/2+og+.02),cy-.04,cz,s*th,0,0);
    const ey=yR-Math.sin(th)*L+Math.cos(th)*.05, ez=s*(Math.cos(th)*L+Math.sin(th)*.05); put(B(w+2*og+.1,.24,.09,.6),M.wood,0,ey-.1,ez,s*th,0,0); }
  put(B(w+2*og+.12,.18,.36,.6),M.wood,0,yR+.2,0);
  const tri=new THREE.Shape(); tri.moveTo(-DJ,0); tri.lineTo(DJ,0); tri.lineTo(0,rise); tri.lineTo(-DJ,0);
  for (const s of [1,-1]){ put(vlUVScale(new THREE.ExtrudeGeometry(tri,{depth:.22,bevelEnabled:false}),1/2.4),M.plaster,s>0?w/2-.22:-w/2,Y2,0,0,Math.PI/2,0);
    const f={ax:'x',s,c:w/2}; beam(f,-DJ*.78,Y2+.06,0,Y2+rise*.66,T*.85); beam(f,DJ*.78,Y2+.06,0,Y2+rise*.66,T*.85); beam(f,0,Y2+rise*.62,0,yR-.2,T);
    at(vlWindow(.55,.5,{}),f,0,Y2+rise*.3); }
  // 굴뚝 (연기는 효과에서)
  const chx=w*.27*(H.chim||1), chz=-DJ*.32, ch0=Y2-.4, ch1=yR+.75;
  put(B(.85,ch1-ch0,.85,1.2),M.stone,chx,(ch0+ch1)/2,chz); put(B(1.05,.14,1.05,1),M.stoneLight,chx,ch1+.07,chz);
  g.updateMatrixWorld(true); VL.smokeSrc.push(g.localToWorld(new THREE.Vector3(chx,ch1+.25,chz)));
  vlMerge(g);
  return g; }

/* ---------- 탑 달린 파란 지붕 집 (내 집) ---------- */
function vlCozy2(H,parent){
  const M=vlMats(), g=new THREE.Group(); g.position.set(H.x,0,H.z); g.rotation.y=H.r; parent.add(g);
  const put=vlPutter(g), B=vlBox, D=H.d/2, y0=.6, top=y0+H.h;
  put(B(H.w+.4,y0,H.d+.4,1.4),M.stone,0,y0/2,0);
  put(B(H.w,H.h,H.d,2.4),M.plasterW,0,y0+H.h/2,0);
  for (const x of [-H.w/2,H.w/2]) for (const z of [-D,D]) put(B(.28,H.h,.28,.6),M.wood,x,y0+H.h/2,z);
  for (const y of [y0+.1,y0+H.h*.48,top-.05]) put(B(H.w+.1,.2,.2,.6),M.wood,0,y,D+.03);
  for (const x of [-H.w*.13,H.w*.13]) put(B(.18,H.h*.48,.18,.6),M.wood,x,y0+H.h*.74,D+.03);
  const sc=vlScallopTex('#3f6fd8','#24438a'), rm=new THREE.MeshStandardMaterial({map:sc,roughness:.55});
  const pitch=.82, over=.7, rise=D*Math.tan(pitch), slab=(D+over)/Math.cos(pitch); sc.repeat.set(H.w/2.4,slab/2.4);
  for (const s of [-1,1]){ const rg=new THREE.BoxGeometry(H.w+1.1,.26,slab); if (s<0) rg.rotateY(Math.PI); const r=put(rg,rm,0,top+rise/2+.05,s*(D/2+over*.22)); r.rotation.x=s*pitch;
    for (const k of [1,-1]){ const b=put(B(.09,.32,slab+.04,.6),M.wood,k*(H.w/2+.57),top+rise/2+.01,s*(D/2+over*.22)); b.rotation.x=s*pitch; } }
  const tri=new THREE.Shape(); tri.moveTo(-D,0); tri.lineTo(D,0); tri.lineTo(0,rise); tri.lineTo(-D,0);
  for (const s of [-1,1]) put(vlUVScale(new THREE.ExtrudeGeometry(tri,{depth:.12,bevelEnabled:false}),1/2.4),M.plasterW,s*(H.w/2-.06),top,0,0,Math.PI/2,0);
  const arch=(w,h)=>{ const s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(w/2,h-w/2); s.absarc(0,h-w/2,w/2,0,Math.PI,false); s.lineTo(-w/2,0); return s; };
  const archWin=(x,y,z,ry,w,h,box)=>{ const s=new THREE.Group(), p=vlPutter(s); s.position.set(x,y,z); s.rotation.y=ry; g.add(s);
    p(new THREE.ExtrudeGeometry(arch(w+.22,h+.16),{depth:.1,bevelEnabled:false}),M.wood,0,-.08,0);
    const gl=vlUVScale(new THREE.ShapeGeometry(arch(w,h)),1/w,1/h); gl.translate(.5*0,0,0); { const uv=gl.attributes.uv; for (let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)+.5); uv.needsUpdate=true; }
    p(gl,M.win,0,0,.11).castShadow=false;
    p(B(.06,h,.04),M.wood,0,h/2,.13);
    if (box){ p(B(w+.3,.25,.35,.5),M.woodLight,0,-.2,.2); for (let i=0;i<5;i++){ p(new THREE.SphereGeometry(.11,7,5),M.leaf,(i-2)*(w/5),-.04,.24); p(new THREE.SphereGeometry(.08,6,4),M.flowers[i%M.flowers.length],(i-2)*(w/5)+.04,.02,.3); } } };
  const dx=-H.w*.22, dz=D-.3, dy=top+.9;
  put(B(1.8,1.6,1.4,2.4),M.plasterW,dx,dy,dz-.2);
  // 지붕창 지붕 (Λ): 박공과 같은 기울기로 덮고, 뒤쪽은 큰 지붕 속까지 이어 붙여 틈이 안 보이게 해요
  const da=Math.atan2(.9,1.05), dca=Math.cos(da), dsa=Math.sin(da), dL=1.62, ay=dy+1.7, zf=dz+.72, zb=dz-2.05, dD=zf-zb, dzc=(zf+zb)/2;
  const dt=new THREE.Shape(); dt.moveTo(-1.05,0); dt.lineTo(1.05,0); dt.lineTo(0,.9); dt.lineTo(-1.05,0);
  put(vlUVScale(new THREE.ExtrudeGeometry(dt,{depth:dz+.55-zb,bevelEnabled:false}),1/2.4),M.plasterW,dx,dy+.8,zb);
  for (const s of [-1,1]){
    const sg=new THREE.BoxGeometry(dD,.12,dL); sg.rotateY(s*Math.PI/2); vlUVScale(sg,dD/(H.w+1.1),dL/slab);   // 큰 지붕과 같은 비늘 크기 · 방향
    put(sg,rm,dx+s*(dca*dL/2+dsa*.06),ay-dsa*dL/2+dca*.06,dzc,0,0,-s*da);
    put(vlBox(dL,.2,.07,.6),M.wood,dx+s*(dca*dL/2+dsa*.02),ay-dsa*dL/2+dca*.02,zf+.035,0,0,-s*da); }
  put(vlBox(.18,.16,dD,.6),M.wood,dx,ay+.09,dzc);
  put(vlBox(.14,.34,.1,.6),M.wood,dx,ay,zf+.045);
  archWin(dx,dy-.55,dz+.5,0,.8,1.05,true); archWin(-H.w*.32,1.5,D,0,1.1,1.6,true); archWin(H.w*.28,1.5,D,0,1.0,1.5,true);
  // 아치 문
  const dg=vlUVScale(new THREE.ExtrudeGeometry(arch(1.3,2.4),{depth:.12,bevelEnabled:false}),1/1.3,1/2.4); { const uv=dg.attributes.uv; for (let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)+.5); uv.needsUpdate=true; }
  put(dg,M.door,0,y0,D);
  put(new THREE.ExtrudeGeometry(arch(1.75,2.75),{depth:.1,bevelEnabled:false}),M.stoneLight,0,y0,D-.03);
  put(B(2.3,.14,1.0),new THREE.MeshStandardMaterial({color:0x3f6fd0,roughness:.6}),0,3.75,D+.42).rotation.x=.42;
  put(B(2.1,.22,1.1,1),M.stone,0,.11,D+.75); put(B(1.7,.22,.8,1),M.stone,0,.33,D+.5);
  vlLantern(g,1.2,2.55,D);
  // 둥근 탑
  const bt=vlTexRep(vlCanvas(256,256,c=>{ c.fillStyle='#9a968d'; c.fillRect(0,0,256,256); for (let r=0;r<10;r++) for (let k=-1;k<5;k++){ const v=196+Math.random()*44|0; c.fillStyle=`rgb(${v},${v-4},${v-12})`; roundRect(c,k*64+(r%2)*32+3,r*25.6+3,58,20,4); c.fill(); c.fillStyle='rgba(0,0,0,.12)'; c.fillRect(k*64+(r%2)*32+3,r*25.6+17,58,6); } })); bt.repeat.set(4,4);
  const tx=H.w/2-.2, tz=-.3, th=H.h+3.6;
  put(new THREE.CylinderGeometry(1.9,2.0,th,28),new THREE.MeshStandardMaterial({map:bt,roughness:.95}),tx,y0+th/2,tz);
  put(new THREE.CylinderGeometry(2.08,2.08,.22,28),M.wood,tx,y0+th,tz);
  const ct=vlScallopTex('#3f6fd8','#24438a'); ct.repeat.set(5,2); put(new THREE.ConeGeometry(2.45,3.4,28),new THREE.MeshStandardMaterial({map:ct,roughness:.55}),tx,y0+th+1.7,tz);
  put(new THREE.SphereGeometry(.16,8,6),new THREE.MeshStandardMaterial({color:0xd8b25a,metalness:.6,roughness:.3}),tx,y0+th+3.5,tz);
  for (const [y,a] of [[2.0,.35],[4.6,.1],[th-.9,-.25]]) archWin(tx+Math.sin(a)*2.0,y0+y-.6,tz+Math.cos(a)*2.0,a,.75,1.15,y<3);
  put(B(.85,2.4,.85,1.2),M.stone,-H.w*.32,top+2.6,-H.d*.2); put(B(1.05,.14,1.05),M.stoneLight,-H.w*.32,top+3.87,-H.d*.2);
  g.updateMatrixWorld(true); VL.smokeSrc.push(g.localToWorld(new THREE.Vector3(-H.w*.32,top+4.1,-H.d*.2)));
  vlMerge(g);
  // 담쟁이 (잎 카드 · 합치지 않아요)
  const ivyTex=vlLeafTex(), ivy=[];
  for (const [x0,len] of [[-H.w*.47,16],[H.w*.06,14],[tx-1.6,18]]){ let x=x0, y=.7;
    for (let i=0;i<len;i++){ x+=vlS(-.12,.12); y+=vlS(.16,.26); for (let k=0;k<5;k++) ivy.push([x+vlS(-.28,.28),y+vlS(-.15,.15)]); } }
  const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshStandardMaterial({map:ivyTex,alphaTest:.5,side:THREE.DoubleSide,roughness:.8}),ivy.length), Mx=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler();
  ivy.forEach(([x,y],i)=>{ const onTower=x>tx-2.2; const zz=onTower?tz+Math.sqrt(Math.max(0,4.1-(x-tx)*(x-tx)))+.03:D+.04;
    e.set(vlS(-.3,.3),vlS(-.4,.4),vlS(0,6.3)); q.setFromEuler(e); Mx.compose(new THREE.Vector3(x,y,zz),q,new THREE.Vector3(1,1,1).multiplyScalar(vlS(.8,1.3))); im.setMatrixAt(i,Mx); im.setColorAt(i,VL_LIN(['#3f7a2a','#4f8a34','#5f9a3a','#356a24'][i%4])); });
  g.add(im);
  return g; }

/* ---------- 땅: 풀밭 · 흙길 텍스처를 섞는 셰이더 + 접지 그늘 + 낙엽 ---------- */
function vlBuildGround(R){
  const S=1536, mp=v=>(v/VL_MAP+.5)*S;
  const strokeP=(g,pts,wd,bl,a)=>{ g.save(); g.filter=`blur(${bl}px)`; g.globalAlpha=a==null?1:a; g.lineWidth=wd/VL_MAP*S; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(mp(p.x),mp(p.y)):g.moveTo(mp(p.x),mp(p.y))); g.stroke(); g.restore(); };
  const disc=(g,x,z,r,a,bl)=>{ g.save(); g.filter=`blur(${bl==null?4:bl}px)`; g.globalAlpha=a; g.beginPath(); g.arc(mp(x),mp(z),r/VL_MAP*S,0,7); g.fill(); g.restore(); };
  const pondPath=(g,pad)=>{ g.beginPath(); for (let i=0;i<=72;i++){ const a=i/72*Math.PI*2, r=vlPondR(a)+pad; const x=VL_POND.x+Math.cos(a)*r, z=VL_POND.z+Math.sin(a)*r; i?g.lineTo(mp(x),mp(z)):g.moveTo(mp(x),mp(z)); } g.closePath(); };
  const cR=vlCanvas(S,S,g=>{ g.fillStyle='#000'; g.fillRect(0,0,S,S); g.strokeStyle='#fff'; g.fillStyle='#fff';
    strokeP(g,VL_PATHP,VL_PATH_W*2+1.4,7,.5); strokeP(g,VL_PATHP,VL_PATH_W*2-.2,3,1); strokeP(g,VL_SIDEP,2.4,5,.55); strokeP(g,VL_SIDEP,1.5,2,1);
    VL_DOORS.forEach(d=>disc(g,d.x,d.z,d.id==='home'?1.4:2.6,.95));
    { const f=vlPortalW(0,2.4), k=vlPortalW(0,-.4); disc(g,f.x,f.z,4.6,.92,7); disc(g,k.x,k.z,3.2,.85,6); } disc(g,35.8,-17.5,2.4,.7); disc(g,-28,-1.94,2.4,.75); disc(g,49.7,36.5,2.2,.55);
    g.save(); g.filter='blur(5px)'; pondPath(g,.8); g.fill(); g.restore(); });
  const cG=vlCanvas(S,S,g=>{ g.fillStyle='#fff'; g.fillRect(0,0,S,S); });
  const cB=vlCanvas(S,S,g=>{ g.fillStyle='#000'; g.fillRect(0,0,S,S);
    const spot=(x,z,r,a)=>{ const R2=r/VL_MAP*S, gr=g.createRadialGradient(mp(x),mp(z),0,mp(x),mp(z),R2); gr.addColorStop(0,`rgba(255,255,255,${a})`); gr.addColorStop(.6,`rgba(255,255,255,${a*.55})`); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(mp(x)-R2,mp(z)-R2,R2*2,R2*2); };
    VL_TREES.forEach(t=>{ if (t[3]!=='gr') spot(t[0],t[1],4.8*t[2],.95); });
    VL_BUSHES.forEach(b=>{ if (b[2]!=='gr') spot(b[0],b[1],2.3,.7); });
    for (let i=0;i<40;i++){ const p=VL_PATHP[(Math.random()*VL_PATHP.length)|0]; spot(p.x+vlRnd(-2.5,2.5),p.y+vlRnd(-2.5,2.5),vlRnd(1,2.2),.45); } });
  drawValley(cR,cB,S); VL.gcv={R:cR,G:cG,B:cB,S,mp};
  const macro=vlCanvas(512,512,g=>{ g.fillStyle='rgb(128,128,128)'; g.fillRect(0,0,512,512);
    for (let i=0;i<280;i++){ const x=Math.random()*512, y=Math.random()*512, r=12+Math.random()*52, k=Math.random(), c=k<.35?'150,140,96':k<.62?'108,126,98':k<.8?'142,118,94':'122,122,108'; const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,`rgba(${c},.38)`); gr.addColorStop(1,`rgba(${c},0)`); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r); }
    const px=(VL_POND.x/VL_MAP+.5)*512, pz=(VL_POND.z/VL_MAP+.5)*512, pr=(VL_POND.r+2.2)/VL_MAP*512, gr=g.createRadialGradient(px,pz,0,px,pz,pr); gr.addColorStop(0,'rgba(66,70,58,.9)'); gr.addColorStop(.72,'rgba(80,86,66,.55)'); gr.addColorStop(1,'rgba(80,86,66,0)'); g.fillStyle=gr; g.fillRect(0,0,512,512); });
  const macroT=new THREE.CanvasTexture(macro); VL.macroTex=macroT;
  const maskT=new THREE.CanvasTexture(vlCanvas(4,4,()=>{})); VL.groundMask=maskT;
  // 미니맵용 그림
  VL.miniSrc=vlCanvas(S,S,g=>{ g.fillStyle='#6f7d36'; g.fillRect(0,0,1024,1024); g.strokeStyle='#c9ad84'; g.fillStyle='#c9ad84';
    strokeP(g,VL_PATHP,VL_PATH_W*2,1); strokeP(g,VL_SIDEP,1.6,1); VL_DOORS.forEach(d=>disc(g,d.x,d.z,2.2,1,1));
    g.fillStyle='#4f8a9a'; pondPath(g,0); g.fill(); });
  const grassT=vlGrassDetail(), dirtT=vlDirtDetail(), litT=vlLitterTex(), noiseT=vlNoiseTex();
  const mat=new THREE.MeshStandardMaterial({map:macroT,roughness:1,metalness:0});
  const GU=VL.GU={uGSat:{value:1.2},uGMul:{value:new THREE.Color(0.72,0.84,0.7)},uDSat:{value:1.05},uDMul:{value:new THREE.Color(0.8,0.73,0.66)},uEdge:{value:0.35}};   // 풀밭 · 흙길 색 진하기 (카툰풍으로 진하게)
  mat.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,{tMask:{value:maskT},tNoise:{value:noiseT},tGrassD:{value:grassT},tDirtD:{value:dirtT},tLit:{value:litT},uTile:{value:VL_MAP/3.0}},GU);
    sh.vertexShader='attribute vec4 reliefColor; varying vec4 vRelief;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRelief=reliefColor;');
    sh.fragmentShader='varying vec4 vRelief; uniform sampler2D tMask,tNoise,tGrassD,tDirtD,tLit; uniform float uTile,uGSat,uDSat,uEdge; uniform vec3 uGMul,uDMul;\nvec3 vlSL(vec3 c){ return pow(c,vec3(2.2)); }\nvec3 vlSat(vec3 c,float s){ return max(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,s),0.); }\n'+sh.fragmentShader.replace('#include <map_fragment>',`
      vec4 mk=texture2D(tMask,vUv); vec2 tu=vUv*uTile;
      float n1=texture2D(tNoise,tu*.21).r, n2=texture2D(tNoise,tu*1.63).r;
      
      float footprint=mk.r + .46*(n1-.5)+.62*(n2-.5)+.18*(texture2D(tNoise,tu*4.71).r-.5);
      float dirt=smoothstep(.231,.742,footprint);
      vec3 macro=texture2D(map,vUv).rgb*2.;
      vec3 gC=vlSat(vlSL(texture2D(tGrassD,tu).rgb)*macro,uGSat)*uGMul;
      vec3 dC=vlSat(vlSL(texture2D(tDirtD,tu*1.37+.31).rgb)*mix(vec3(1.),macro,.4),uDSat)*uDMul;
      float edge=smoothstep(.1,.5,mk.r)*(1.-dirt); gC=mix(gC,gC*vec3(.95,.84,.62),edge*uEdge);
      
      float dry=clamp((n1-.5)*.6+vRelief.w,0.,1.);
      gC*=mix(vec3(.471,1.101,1.676),vec3(.792,1.09,1.101),dry);
      gC+=vec3(.004,.024,.017);
      gC*=mix(vec3(1.),vec3(.55,.73,.81),vRelief.y*.92);
      gC=mix(gC,dC*vec3(.54,.66,.74),smoothstep(.24,.98,vRelief.z+.4*(n1-.43))*.92);
      gC=mix(gC,gC*vec3(.64,.83,.91),vRelief.x);
      dC=mix(dC,dC*vec3(.63,.71,.78),vRelief.x*(.87+.19*n2));
      
      float treadLevel=smoothstep(.60,1.,mk.r+.107*(n1-.48));
      float sand=.98+.185*(n1-.51)+.16*(n2-.47);
      dC*=sand*mix(vec3(.67,.63,.56),vec3(1.04,.99,.91),treadLevel);
      dC+=vec3(.024,.018,.008)*treadLevel;
      gC*=mix(vec3(1.),vec3(.86,.87,.61),smoothstep(.07,.38,footprint));
      vec3 col=mix(gC,dC,dirt);

      vec4 lt=texture2D(tLit,tu*.83+vec2(.37,.11)); float la=lt.a*smoothstep(.2,.65,mk.b+(n2-.5)*.35)*(1.-dirt*.6);
      col=mix(col,vlSL(lt.rgb),la);
      col*=mix(.42,1.,mk.g);
      diffuseColor.rgb*=col;`); };
  mat.customProgramCacheKey=()=>'vlground'; mat.userData.vlPools=mat.userData.vlSoil=true;
  mountRelief(R,mat);
  // 바깥 땅: 마을 땅과 겹치는 가운데를 비워 둬요 (겹치면 멀리서 줄무늬처럼 깜빡여요)
  const fs=new THREE.Shape(); fs.moveTo(-300,-300); fs.lineTo(300,-300); fs.lineTo(300,300); fs.lineTo(-300,300); fs.lineTo(-300,-300);
  { const h=VL_MAP/2-.5, hp=new THREE.Path(); hp.moveTo(-h,-h); hp.lineTo(-h,h); hp.lineTo(h,h); hp.lineTo(h,-h); hp.lineTo(-h,-h); fs.holes.push(hp); }
  const far=new THREE.Mesh(new THREE.ShapeGeometry(fs),new THREE.MeshStandardMaterial({color:0x4d6326,roughness:1})); far.rotation.x=-Math.PI/2; far.position.y=-.03; R.add(far);
}
function vlGroundFinish(){
  const C=VL.gcv; if (!C) return; const S=C.S, mp=C.mp, g=C.G.getContext('2d');
  const blob=(x,z,r,k)=>{ const R2=r/VL_MAP*S, gr=g.createRadialGradient(mp(x),mp(z),0,mp(x),mp(z),R2); gr.addColorStop(0,`rgba(0,0,0,${k})`); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(mp(x)-R2,mp(z)-R2,R2*2,R2*2); };
  VL_TREES.forEach(t=>blob(t[0],t[1],2.1*t[2],.55));
  VL_BUSHES.forEach(b=>blob(b[0],b[1],1.8,.5));
  VL_HOUSES.forEach(H=>{ g.save(); g.translate(mp(H.x),mp(H.z)); g.rotate(-H.r); g.filter='blur(8px)'; g.fillStyle='rgba(0,0,0,.62)'; const w=(H.w+1.6)/VL_MAP*S, d=(H.d+1.9)/VL_MAP*S; g.fillRect(-w/2,-d/2,w+(H.cozy?3.6/VL_MAP*S:0),d); g.restore(); });
  VL_AO.forEach(a=>blob(a.x,a.z,a.r,a.k));
  const out=vlCanvas(S,S,gg=>{ const a=C.R.getContext('2d').getImageData(0,0,S,S).data, b=C.G.getContext('2d').getImageData(0,0,S,S).data, c=C.B.getContext('2d').getImageData(0,0,S,S).data, id=gg.createImageData(S,S);
    for (let i=0;i<a.length;i+=4){ id.data[i]=a[i]; id.data[i+1]=b[i]; id.data[i+2]=c[i]; id.data[i+3]=255; } gg.putImageData(id,0,0); });
  VL.groundMask.image=out; VL.groundMask.needsUpdate=true; VL.gcv=null; }

/* ---------- 먼 산 (안개 속 두 겹 · 해 지는 쪽은 골짜기) ---------- */
function vlMountains(par){
  VL.mtnU=[];
  const sunA=Math.atan2(VL_SUN.z,VL_SUN.x);
  const layer=(R,H0,amp,seed,col,haze)=>{ const N=590, pos=[], ah=[], idx=[];
    for (let i=0;i<=N;i++){ const a=i/N*Math.PI*2; let h=0; for (let k=1;k<=6;k++) h+=Math.sin(a*(k<3?k:k*2)+seed*k*1.37)/k; h=H0+amp*h+amp*.16*Math.sin(a*31+seed);
      const da=Math.abs(Math.atan2(Math.sin(a-sunA),Math.cos(a-sunA))); h+=1.89*Math.sin(a*56+seed)+.96*Math.cos(a*102+seed*3.7)+.49*Math.sin(a*160); h*=.44+.56*Math.min(1,da/.6);
      const x=Math.cos(a)*R, z=Math.sin(a)*R; pos.push(x,-90,z, x,Math.max(6,h),z); ah.push(0,1); }
    for (let i=0;i<N;i++){ const b=i*2; idx.push(b,b+1,b+2, b+1,b+3,b+2); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('aH',new THREE.Float32BufferAttribute(ah,1)); geo.setIndex(idx);
    const mu={uCol:{value:VL_LIN(col)},uFog:VL.U.uFog,uHaze:{value:haze},uSun:{value:VL_SUN},uSunK:{value:.6},uHaze0:{value:haze}}; (VL.mtnU=VL.mtnU||[]).push(mu);
    const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:mu,side:THREE.DoubleSide,fog:false,
      vertexShader:'attribute float aH; varying float vH; varying vec3 vW; void main(){ vH=position.y; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader:`uniform vec3 uCol,uFog,uSun; uniform float uHaze,uSunK; varying float vH; varying vec3 vW;
        void main(){ vec3 d=normalize(vec3(vW.x,0.,vW.z)); float s=max(dot(d,normalize(vec3(uSun.x,0.,uSun.z))),0.);
          vec3 c=mix(uFog,uCol,uHaze*smoothstep(0.,39.,vH)*.96); c=mix(c,c*vec3(.8,.7,.84),pow(s,3.)*uSunK*smoothstep(.0,32.,vH));
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
        #include <encodings_fragment>
        }`}));
    m.frustumCulled=false; par.add(m); };
  layer(250,62,24,1.3,'#9c829a',.3); layer(195,36,17,4.1,'#7e6a72',.5); }

/* ---------- 연못 (하늘 · 해가 비치는 물 · 갈대 · 부들 · 연잎) ---------- */
function vlPond(par){
  const P0=VL_POND, rings=8, segs=72, pos=[P0.x,.05,P0.z], ed=[0], idx=[];
  for (let r=1;r<=rings;r++){ const t=r/rings; for (let s=0;s<segs;s++){ const a=s/segs*Math.PI*2, R=vlPondR(a)*t; pos.push(P0.x+Math.cos(a)*R,.05,P0.z+Math.sin(a)*R); ed.push(t); } }
  for (let s=0;s<segs;s++) idx.push(0,1+s,1+(s+1)%segs);
  for (let r=1;r<rings;r++){ const b0=1+(r-1)*segs, b1=1+r*segs; for (let s=0;s<segs;s++){ const a=b0+s, b=b0+(s+1)%segs, c=b1+s, d=b1+(s+1)%segs; idx.push(a,c,b, b,c,d); } }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('aE',new THREE.Float32BufferAttribute(ed,1)); geo.setIndex(idx);
  const U=VL.U, WU=VL.WU={uTime:U.uTime,uSun:{value:VL_SUN},uSunCol:{value:VL_LIN('#ffb46e')},uTop:VL.skyU.uTop,uHor:VL.skyU.uHor,uFog:U.uFog,uFogN:U.uFogN,uFogF:U.uFogF,uLightK:{value:new THREE.Color(1,1,1)}};
  const water=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'attribute float aE; varying float vE; varying vec3 vW; void main(){ vE=aE; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader:`uniform float uTime,uFogN,uFogF; uniform vec3 uSun,uSunCol,uTop,uHor,uFog,uLightK; varying float vE; varying vec3 vW;
      float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
      float wav(vec2 p){ return vn(p*1.3+vec2(uTime*.32,uTime*.18))*.6+vn(p*3.2-vec2(uTime*.45,-uTime*.28))*.3+vn(p*7.5-uTime*.7)*.1; }
      void main(){ vec2 p=vW.xz; float e=.07; float n0=wav(p), nx=wav(p+vec2(e,0.)), nz=wav(p+vec2(0.,e));
        vec3 N=normalize(vec3((n0-nx)*.85,1.,(n0-nz)*.85));
        vec3 V=normalize(cameraPosition-vW); float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
        vec3 R=reflect(-V,N); float ry=max(R.y,0.);
        vec3 sky=mix(uHor,uTop,pow(ry,.55)); float s=max(dot(R,uSun),0.); sky+=uSunCol*(pow(s,380.)*12.+pow(s,30.)*.65+pow(s,6.)*.16);
        sky=mix(sky*vec3(.3,.27,.25),sky,smoothstep(.03,.2,ry));
        vec3 deep=vec3(.03,.065,.075)*uLightK, shal=vec3(.15,.18,.11)*uLightK;
        vec3 col=mix(mix(deep,shal,smoothstep(.55,1.,vE)),sky,clamp(fr*1.15+.06,0.,1.));
        col=mix(col,vec3(.32,.26,.18)*uLightK,smoothstep(.86,1.,vE)*.3);
        float a=mix(.93,0.,smoothstep(.9,1.,vE)); a=max(a,fr*.55*(1.-smoothstep(.97,1.,vE)));
        float dist=length(vW-cameraPosition); col=mix(col,uFog,smoothstep(uFogN,uFogF,dist));
        gl_FragColor=vec4(col,a);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`}));
  water.renderOrder=1; par.add(water); VL.waterMaterial=water.material;
  // 갈대 · 부들
  const blade=new THREE.BufferGeometry(); blade.setAttribute('position',new THREE.Float32BufferAttribute([-.035,0,0, .035,0,0, -.02,.55,0, .02,.55,0, 0,1,0],3)); blade.setIndex([0,1,2, 1,3,2, 2,3,4]); blade.computeVertexNormals();
  const reeds=[], tails=[]; vlSeed=91;
  for (let i=0;i<40;i++){ const a=i/40*Math.PI*2+vlS(-.06,.06); if (Math.abs(Math.atan2(Math.sin(a-.15),Math.cos(a-.15)))<.38) continue;   // 벤치 쪽은 비워요
    const rr=vlPondR(a)*vlS(.86,1.04), cx=VL_POND.x+Math.cos(a)*rr, cz=VL_POND.z+Math.sin(a)*rr, n=3+(vlR()*5|0);
    for (let k=0;k<n;k++) reeds.push({x:cx+vlS(-.3,.3),z:cz+vlS(-.3,.3),h:vlS(.7,1.5),ry:vlS(0,6.3),lx:vlS(-.3,.3),lz:vlS(-.3,.3)});
    if (vlR()<.5) tails.push({x:cx+vlS(-.2,.2),z:cz+vlS(-.2,.2),h:vlS(1.1,1.6),lx:vlS(-.12,.12)}); }
  const Mx=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), V=new THREE.Vector3(), S3=new THREE.Vector3();
  { const im=new THREE.InstancedMesh(blade,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.85}),reeds.length);
    reeds.forEach((r,i)=>{ e.set(r.lx,r.ry,r.lz); q.setFromEuler(e); Mx.compose(V.set(r.x,0,r.z),q,S3.set(1,r.h,1)); im.setMatrixAt(i,Mx); im.setColorAt(i,VL_LIN(['#6f8f3a','#8a9a40','#a8a24a','#5f7f30','#b8a050'][i%5])); });
    im.castShadow=true; im.receiveShadow=true; par.add(im); }
  { const stem=new THREE.InstancedMesh(new THREE.CylinderGeometry(.012,.016,1,4),new THREE.MeshStandardMaterial({color:0x6f7f3a,roughness:.9}),tails.length), head=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.05,.27,8),new THREE.MeshStandardMaterial({color:0x5a3a22,roughness:.95}),tails.length);
    tails.forEach((t,i)=>{ e.set(t.lx,0,t.lx*.5); q.setFromEuler(e); Mx.compose(V.set(t.x,t.h/2,t.z),q,S3.set(1,t.h,1)); stem.setMatrixAt(i,Mx); Mx.compose(V.set(t.x+t.lx*t.h*.85,t.h-.12,t.z-t.lx*.5*t.h*.0),q,S3.set(1,1,1)); head.setMatrixAt(i,Mx); });
    stem.castShadow=head.castShadow=true; par.add(stem); par.add(head); }
  // 연잎 · 연꽃
  const pads=[]; for (let i=0;i<20;i++){ const a=vlS(0,6.3), t=Math.sqrt(vlR())*.72, r=vlPondR(a)*t; pads.push({x:VL_POND.x+Math.cos(a)*r,z:VL_POND.z+Math.sin(a)*r,s:vlS(.7,1.25),ry:vlS(0,6.3)}); }
  { const pg2=new THREE.CircleGeometry(.36,18,.35,Math.PI*2-.7); pg2.rotateX(-Math.PI/2); const im=new THREE.InstancedMesh(pg2,new THREE.MeshStandardMaterial({roughness:.6,side:THREE.DoubleSide}),pads.length);
    pads.forEach((p,i)=>{ e.set(0,p.ry,0); q.setFromEuler(e); Mx.compose(V.set(p.x,.07,p.z),q,S3.set(p.s,1,p.s)); im.setMatrixAt(i,Mx); im.setColorAt(i,VL_LIN(['#3f7a32','#4f8a3a','#5a8f3f','#376a2c'][i%4])); });
    im.receiveShadow=true; par.add(im);
    const fl=new THREE.Group(); par.add(fl); const pm=new THREE.MeshStandardMaterial({color:0xff9ec0,roughness:.6,emissive:0x2a0810}), cm=new THREE.MeshStandardMaterial({color:0xffd84a,roughness:.6});
    pads.slice(0,6).forEach(p=>{ for (let k=0;k<6;k++){ const pe=new THREE.Mesh(new THREE.ConeGeometry(.06,.18,4),pm); const a=k/6*Math.PI*2; pe.position.set(p.x+Math.cos(a)*.06,.15,p.z+Math.sin(a)*.06); pe.rotation.set(Math.cos(a)*.6,0,-Math.sin(a)*.6); fl.add(pe); }
      const c=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),cm); c.position.set(p.x,.16,p.z); fl.add(c); });
    vlMerge(fl); }
  // 물가 바위
  if (VL.natOK){ const rocks=[]; for (const a of [2.2,3.4,4.6,5.5]){ const rr=vlPondR(a)*1.02; rocks.push({x:VL_POND.x+Math.cos(a)*rr,y:-.15,z:VL_POND.z+Math.sin(a)*rr,ry:vlS(0,6.3),s:vlS(.42,.7)}); }
    vlInst('Rock_Medium_1',rocks.slice(0,2)); vlInst('Rock_Medium_3',rocks.slice(2)); }
  VL_COLL.push({x:VL_POND.x,z:VL_POND.z,r:VL_POND.r*.84});
}

/* ---------- 소품: 가로등 · 우물 · 나무통 · 수레 · 건초 · 이정표 · 과일 가판대 · 벤치 · 상자 ---------- */
function vlLamp(x,z,ry,par){ const M=vlMats(), g=new THREE.Group(), put=vlPutter(g), B=vlBox; g.position.set(x,0,z); g.rotation.y=ry||0; par.add(g);
  put(B(.5,.28,.5,1),M.stone,0,.14,0); put(B(.34,.2,.34,1),M.stone,0,.38,0);
  put(new THREE.CylinderGeometry(.06,.085,3.0,10),M.iron,0,1.98,0);
  for (const y of [.6,3.4]) put(new THREE.CylinderGeometry(.095,.095,.08,10),M.iron,0,y,0);
  put(new THREE.SphereGeometry(.085,10,8),M.iron,0,3.56,0);
  put(B(.95,.055,.055),M.iron,.47,3.38,0);
  put(new THREE.TorusGeometry(.19,.022,6,16,Math.PI*1.5),M.iron,.21,3.17,0,0,0,Math.PI*.25);
  const lx=.86, ly=2.88;
  put(new THREE.CylinderGeometry(.012,.012,.2,4),M.iron,lx,3.27,0);
  put(new THREE.ConeGeometry(.24,.2,4),M.iron,lx,ly+.3,0,0,Math.PI/4,0);
  put(B(.3,.04,.3),M.iron,lx,ly+.19,0); put(B(.26,.05,.26),M.iron,lx,ly-.2,0);
  put(new THREE.ConeGeometry(.08,.1,4),M.iron,lx,ly-.28,0,Math.PI,Math.PI/4,0);
  for (const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]) put(B(.03,.36,.03),M.iron,lx+sx*.12,ly,sz*.12);
  put(B(.22,.34,.22),M.lantern,lx,ly,0);
  vlHalo(g,lx,ly,0,1.9,0xffb45c,[4.6,.95]);
  vlMerge(g);
  const c=Math.cos(ry||0), sn=Math.sin(ry||0);
  VL_COLL.push({x,z,r:.32}); VL_AO.push({x,z,r:.8,k:.35});
  VL.camObs.push({x,z,r:.25,h:3.7},{x:x+c*lx,z:z-sn*lx,r:.45,h:3.4}); }
function vlWell(x,z,par){ const M=vlMats(), g=new THREE.Group(), put=vlPutter(g), B=vlBox; g.position.set(x,0,z); par.add(g);
  put(vlUVScale(new THREE.CylinderGeometry(1.25,1.35,1.0,20,1,true),2*Math.PI*1.3/1.4,1/1.4),M.stone2,0,.5,0);
  put(new THREE.TorusGeometry(1.27,.16,8,24),M.stoneLight,0,1.0,0,Math.PI/2,0,0);
  put(new THREE.CircleGeometry(1.15,20),new THREE.MeshStandardMaterial({color:0x22424f,roughness:.15,metalness:.2}),0,.62,0,-Math.PI/2,0,0);
  for (const s of [-1,1]) put(B(.18,2.4,.18,.6),M.wood,s*1.15,1.2,0);
  for (const s of [-1,1]) put(B(3,.12,1.6,1.5),M.roof('#3f6fd0'),0,2.75,s*.62,s*.6,0,0);
  put(new THREE.CylinderGeometry(.1,.1,2.3,8),M.wood,0,2.0,0,0,0,Math.PI/2);
  put(new THREE.CylinderGeometry(.18,.15,.28,10),M.woodLight,.3,1.55,0); put(new THREE.TorusGeometry(.17,.02,4,12),M.iron,.3,1.62,0,Math.PI/2,0,0);
  vlMerge(g); VL_COLL.push({x,z,r:1.4}); VL_AO.push({x,z,r:2.2,k:.45}); VL.camObs.push({x,z,r:1.4,h:3}); }
function vlBarrel(x,z,par,s){ const M=vlMats(), g=new THREE.Group(), put=vlPutter(g); g.position.set(x,0,z); g.scale.setScalar(s||1); par.add(g);
  put(vlUVScale(new THREE.CylinderGeometry(.42,.42,.95,16),3,1),M.woodLight,0,.48,0); put(new THREE.CylinderGeometry(.46,.42,.08,16),M.woodLight,0,.48,0);
  for (const y of [.14,.82]) put(new THREE.TorusGeometry(.43,.025,5,18),M.iron,0,y,0,Math.PI/2,0,0);
  put(new THREE.CircleGeometry(.4,16),M.wood,0,.96,0,-Math.PI/2,0,0);
  vlMerge(g); VL_COLL.push({x,z,r:.5}); VL_AO.push({x,z,r:.8,k:.4}); }
function vlProps(par){ const M=vlMats(), g=new THREE.Group(), put=vlPutter(g), B=vlBox; par.add(g);
  // 수레와 건초
  { const c=new THREE.Group(); c.position.set(49.7,0,36.5); c.rotation.y=.6; g.add(c); const p=vlPutter(c);
    p(B(1.6,.12,1.0,1),M.woodLight,0,.62,0); for (const s of [1,-1]){ p(B(1.6,.32,.07,1),M.woodLight,0,.84,s*.5); p(B(.07,.32,1.0,1),M.woodLight,s*.8,.84,0); }
    for (const s of [1,-1]){ const wg=new THREE.Group(); wg.position.set(-.1,.45,s*.6); c.add(wg); const pw=vlPutter(wg);
      pw(new THREE.TorusGeometry(.4,.05,6,18),M.iron,0,0,0); pw(new THREE.CylinderGeometry(.08,.08,.14,8),M.wood,0,0,0,Math.PI/2,0,0); for (let k=0;k<6;k++) pw(B(.05,.76,.04),M.wood,0,0,0,0,0,k*Math.PI/6); }
    for (const s of [1,-1]) p(B(1.4,.07,.07,1),M.woodLight,1.45,.66,s*.35,0,0,-.12);
    p(B(1.25,.42,.72,1),M.straw,-.1,.9,0,0,.15,0);
    VL_COLL.push({x:49.7,z:36.5,r:1.15}); VL_AO.push({x:49.7,z:36.5,r:1.8,k:.4}); }
  [[49.83,39.1,0,.3],[48.6,39.21,0,-.4],[49.29,39.16,.55,.12]].forEach(([x,z,y,ry])=>{ put(B(1.1,.55,.62,1),M.straw,x,y+.275,z,0,ry,0); if (!y){ VL_COLL.push({x,z,r:.6}); VL_AO.push({x,z,r:1,k:.4}); } });
  // 이정표
  { const sx=40.39, sz=1.11, sg=new THREE.Group(); sg.position.set(sx,0,sz); par.add(sg); const p=vlPutter(sg);
    p(B(.16,2.6,.16,.6),M.wood,0,1.3,0); p(new THREE.ConeGeometry(.14,.18,4),M.wood,0,2.68,0,0,Math.PI/4,0);
    const sign=(txt,y,tx,tz)=>{ const tex=vlTex(vlCanvas(512,128,c=>{ c.fillStyle='#8a6240'; c.fillRect(0,0,512,128); c.strokeStyle='#5a3b26'; c.lineWidth=10; c.strokeRect(5,5,502,118); c.fillStyle='#fff3d6'; c.font='bold 62px Jua, "Malgun Gothic", sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(txt,256,68); }));
      const tm=new THREE.MeshStandardMaterial({map:tex,roughness:.8}), m=new THREE.Mesh(new THREE.BoxGeometry(1.5,.36,.06),[M.wood,M.wood,M.wood,M.wood,tm,tm]); m.castShadow=true;
      const a=new THREE.Group(); a.position.set(0,y,0); a.rotation.y=Math.atan2(-(tz-sz),tx-sx); sg.add(a); m.position.set(.66,0,0); a.add(m); };
    sign('노을 언덕',2.28,54,-1.35); sign('노을 상점',1.86,VL_DOORS[1].x,VL_DOORS[1].z); sign('던전',1.44,VL_DOORS[2].x,VL_DOORS[2].z);
    VL_COLL.push({x:sx,z:sz,r:.25}); VL.camObs.push({x:sx,z:sz,r:1.15,h:2.7}); }
  // 상점 앞 상자 · 연못가 벤치
  [[-31.2,.15,.6,.2],[-31.8,-.45,.5,.6],[-31.5,.05,.45,1.2,.6]].forEach(([x,z,s,ry,y])=>{ put(new THREE.BoxGeometry(s,s,s),M.crate,x,(y||0)+s/2,z,0,ry,0); if (!y){ VL_COLL.push({x,z,r:s*.7}); VL_AO.push({x,z,r:s*1.4,k:.4}); } });
  { const b=new THREE.Group(); b.position.set(36.7,0,-5); b.rotation.y=-Math.PI/2; g.add(b); const p=vlPutter(b);
    p(B(1.6,.08,.42,1),M.woodLight,0,.48,0); p(B(1.6,.34,.06,1),M.woodLight,0,.8,-.2,-.15,0,0);
    for (const x of [-.65,.65]){ p(B(.08,.48,.08),M.wood,x,.24,.15); p(B(.08,.48,.08),M.wood,x,.24,-.17); p(B(.08,.45,.08),M.wood,x,.66,-.2,-.15,0,0); }
    VL_COLL.push({x:36.7,z:-5,r:.8}); VL_AO.push({x:36.7,z:-5,r:1.2,k:.35}); }
  vlMerge(g); }

/* ---------- 내 집 앞 꽃밭 (나무 테두리 · 흙 · 꽃) · 작은 정원등 ---------- */
function vlFlowerBed(b,par){ const M=vlMats(), g=new THREE.Group(), put=vlPutter(g), B=vlBox; g.position.set(b.x,0,b.z); g.rotation.y=b.ry; par.add(g);
  const w=b.w, l=b.l, h=.26, t=.1, soil=VLT.soil||(VLT.soil=new THREE.MeshStandardMaterial({color:0x4b3324,roughness:1}));
  for (const s of [-1,1]){ put(B(t,h,l,1),M.woodLight,s*(w/2-t/2),h/2,0); put(B(w-2*t,h,t,1),M.woodLight,0,h/2,s*(l/2-t/2)); }
  for (const sx of [-1,1]) for (const sz of [-1,1]) put(B(.15,h+.08,.15,.6),M.wood,sx*(w/2-.07),(h+.08)/2,sz*(l/2-.07));
  put(B(w-2*t,.05,l-2*t,1),soil,0,h-.07,0);
  g.updateMatrixWorld(true);
  const n=5; for (let i=0;i<n*2;i++){ const row=i%2, lz=-l/2+.4+Math.floor(i/2)*(l-.8)/(n-1)+(row?.18:-.18), lx=row?.2:-.2, v=g.localToWorld(new THREE.Vector3(lx,h-.05,lz));
    if (VL.natOK) VL.bedFlowers.push({x:v.x,y:v.y,z:v.z,ry:vlS(0,6.3),s:vlS(.27,.34),k:(i+Math.floor(i/2))%2});
    else for (let k=0;k<5;k++) put(new THREE.SphereGeometry(.1,8,6),M.flowers[(i+k)%M.flowers.length],lx+vlS(-.25,.25),h+.12+vlS(0,.15),lz+vlS(-.2,.2)); }
  for (const k of [-1,0,1]){ const v=g.localToWorld(new THREE.Vector3(0,0,k*l*.34)); VL_COLL.push({x:v.x,z:v.z,r:.55}); }
  VL_AO.push({x:b.x,z:b.z,r:2.1,k:.3}); }
function vlGardenLight(x,z,par){ const M=vlMats(), g=new THREE.Group(), put=vlPutter(g), B=vlBox; g.position.set(x,0,z); par.add(g);
  put(B(.34,.16,.34,1),M.stone,0,.08,0); put(B(.1,.8,.1,.6),M.wood,0,.56,0);
  put(B(.21,.04,.21),M.iron,0,.97,0); for (const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]) put(B(.025,.17,.025),M.iron,sx*.09,1.07,sz*.09);
  put(B(.15,.15,.15),M.lantern,0,1.07,0); put(B(.25,.03,.25),M.iron,0,1.17,0); put(new THREE.ConeGeometry(.2,.15,4),M.iron,0,1.26,0,0,Math.PI/4,0);
  vlHalo(g,0,1.07,0,1.1,0xffb45c,[2.5,.6]); vlMerge(g);
  VL_COLL.push({x,z,r:.22}); VL_AO.push({x,z,r:.6,k:.3}); }

/* ---------- 던전 입구: 큰길 끝 · 바위 언덕에 박힌 돌 아치 · 보랏빛 소용돌이 · 횃불 · 수정 ---------- */
function vlNatBox(name){ const parts=VL.nat&&VL.nat[name]; if (!parts) return null; const bb=new THREE.Box3(), t=new THREE.Box3();
  parts.forEach(pt=>{ if (!pt.geo.boundingBox) pt.geo.computeBoundingBox(); t.copy(pt.geo.boundingBox).applyMatrix4(pt.m); bb.union(t); }); return bb; }
function vlDungeon(par){
  const M=vlMats(), g=new THREE.Group(), put=vlPutter(g), B=vlBox, dark=M.stoneDark; g.position.set(VL_PORTAL.x,0,VL_PORTAL.z); g.rotation.y=VL_PORTAL.r; par.add(g);
  // 돌 아치 (앞쪽 +z가 길을 바라봐요)
  for (const s of [-1,1]){ put(B(1.1,4.2,1.1,1.2),dark,s*2.0,2.1,0); put(B(1.4,.4,1.4,1.2),dark,s*2.0,.2,0); put(B(1.28,.2,1.28,1.2),dark,s*2.0,4.12,0);
    const w=vlPortalW(s*2,0); VL.camObs.push({x:w.x,z:w.z,r:.75,h:5}); VL_COLL.push({x:w.x,z:w.z,r:.8}); }
  put(new THREE.TorusGeometry(2.0,.55,8,20,Math.PI),dark,0,4.2,0);
  put(B(.8,.85,1.25,1),dark,0,6.42,0);
  // 아치 안: 어두운 굴 (뒤 풀밭이 비치지 않게)
  put(new THREE.BoxGeometry(3.3,5.8,.8),VLT.cave||(VLT.cave=new THREE.MeshStandardMaterial({color:0x140b1d,roughness:1})),0,2.9,-.75);
  { const w=vlPortalW(0,0); VL_COLL.push({x:w.x,z:w.z,r:1.1}); VL_AO.push({x:w.x,z:w.z,r:3.6,k:.45}); }
  // 보랏빛 소용돌이 · 빛
  const pt=vlTex(vlCanvas(256,256,g2=>{ const gr=g2.createRadialGradient(128,128,10,128,128,128); gr.addColorStop(0,'#fff0ff'); gr.addColorStop(.35,'#b36bff'); gr.addColorStop(.8,'#4a1a8a'); gr.addColorStop(1,'rgba(40,10,80,0)'); g2.fillStyle=gr; g2.fillRect(0,0,256,256);
    g2.strokeStyle='rgba(255,255,255,.35)'; g2.lineWidth=5; for (let i=0;i<5;i++){ g2.beginPath(); for (let t=0;t<6;t+=.1){ const r=t*18, a=t*1.6+i*1.26; g2.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r); } g2.stroke(); } }));
  const pm=new THREE.Mesh(new THREE.CircleGeometry(1.75,40),new THREE.MeshBasicMaterial({map:pt,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide})); pm.position.set(0,2.6,.02); pm.scale.y=1.35; pm.userData.keep=true; g.add(pm); VL.portal=pm;
  const tl=ptLightQ(new THREE.PointLight(0xb36bff,1.2,9)); tl.position.set(0,2.6,1); g.add(tl);
  // 횃불 두 개 (불꽃은 매 프레임 흔들려요)
  const fA=new THREE.MeshBasicMaterial({color:0xff8a30,toneMapped:false}), fB=new THREE.MeshBasicMaterial({color:0xffe4a8,toneMapped:false});
  for (const s of [-1,1]){ const tx=s*3.1, tz=2.4;
    put(B(.13,1.5,.13,.6),M.wood,tx,.75,tz); put(new THREE.CylinderGeometry(.21,.12,.22,10),M.iron,tx,1.6,tz); put(new THREE.TorusGeometry(.2,.025,5,14),M.iron,tx,1.71,tz,Math.PI/2,0,0);
    for (const [geo,mat,y] of [[new THREE.ConeGeometry(.17,.55,8),fA,1.98],[new THREE.ConeGeometry(.09,.32,8),fB,1.88]]){ const f=new THREE.Mesh(geo,mat); f.position.set(tx,y,tz); f.userData.keep=true; g.add(f); VL.torches.push(f); }
    vlHalo(g,tx,2.0,tz,2.1,0xff9a48,[3.8,.85]); const w=vlPortalW(tx,tz); VL_COLL.push({x:w.x,z:w.z,r:.25}); VL_AO.push({x:w.x,z:w.z,r:.7,k:.3}); }
  // 바위 틈 보라 수정
  const cm=new THREE.MeshStandardMaterial({color:0x7a3cf0,emissive:0x5a20d8,emissiveIntensity:1.25,roughness:.25,flatShading:true});
  [[-2.8,.85],[2.9,.9],[-5.5,1.9],[5.7,1.7]].forEach(([cx,cz])=>{ for (let k=0;k<3;k++){ const h=vlS(.45,.95)*(k?.75:1), c=put(new THREE.OctahedronGeometry(.2,0),cm,cx+vlS(-.28,.28),h*.42,cz+vlS(-.2,.2),vlS(-.4,.4),vlS(0,3),vlS(-.4,.4)); c.scale.set(1,h/.2*.55,1); } });
  // 바위 언덕: [모양, 회전, 크기, 놓는 법, a, b] · 'c' 가운데 x=a · 'L'/'R' 아치 쪽 끝이 x=a · b는 앞쪽 끝 z
  const RK=[[1,.5,3.3,'c',-4.2,-1.3],[2,1.9,3.8,'c',.2,-1.35],[3,3.6,3.3,'c',4.4,-1.3],[3,5.2,1.5,'L',-2.45,.55],[1,2.6,1.55,'R',2.45,.6],[2,1.1,.9,'c',-6.1,2.0],[3,.2,1.0,'c',6.2,1.8],[1,4.4,4.2,'c',-.4,-4.8],[2,.7,2.2,'c',-7.6,-.4],[1,3.1,2.3,'c',7.8,-.6]];
  const by={};
  RK.forEach(([mi,ry,s,mode,a,b])=>{ const n='Rock_Medium_'+mi, bb=VL.natOK?vlNatBox(n):null;
    const box=bb||new THREE.Box3(new THREE.Vector3(-1.6,0,-1.3),new THREE.Vector3(1.6,1.9,1.3)), c=Math.cos(ry), sn=Math.sin(ry); let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for (const X of [box.min.x,box.max.x]) for (const Z of [box.min.z,box.max.z]){ const rx=(X*c+Z*sn)*s, rz=(-X*sn+Z*c)*s; x0=Math.min(x0,rx); x1=Math.max(x1,rx); z0=Math.min(z0,rz); z1=Math.max(z1,rz); }
    const lz=b-z1, lx=mode==='L'?a-x1:mode==='R'?a-x0:a, w=vlPortalW(lx,lz), top=box.max.y*s*.82;
    if (bb) (by[n]=by[n]||[]).push({x:w.x,y:terrain(w.x,w.z)-.2*s,z:w.z,ry:VL_PORTAL.r+ry,s});
    else { const m=put(new THREE.DodecahedronGeometry(1,0),dark,lx,.55*s,lz,vlS(0,3),ry,vlS(0,3)); m.scale.set(1.6*s,1.15*s,1.3*s); }
    const fc=vlPortalW(lx+(x0+x1)/2,lz+(z0+z1)/2), rr=Math.min(x1-x0,z1-z0)*.42;
    VL_COLL.push({x:fc.x,z:fc.z,r:rr}); VL.camObs.push({x:fc.x,z:fc.z,r:Math.max(x1-x0,z1-z0)*.45,h:top}); VL_AO.push({x:fc.x,z:fc.z,r:rr*1.5,k:.5}); });
  for (const n in by) vlInst(n,by[n],{col:new THREE.Color(.8,.77,.86)});
  vlMerge(g); }

/* ---------- 효과: 떨어지는 낙엽 · 반딧불이 · 굴뚝 연기 · 등불 깜빡임 ---------- */
function vlParticles(par){
  const N=260, im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshStandardMaterial({map:vlLeafTex(),alphaTest:.5,side:THREE.DoubleSide,roughness:.8}),N);
  im.frustumCulled=false; const st=[], pal=['#e8572a','#f07a2c','#f39a34','#d9432a','#f2b13c','#c9341f'];
  for (let i=0;i<N;i++){ st.push({x:0,y:-1,z:0,v:0,ph:Math.random()*6.283,rs:.6+Math.random()*1.6,rest:Math.random()*3}); im.setColorAt(i,VL_LIN(pal[i%pal.length]).multiplyScalar(.9+Math.random()*.2)); }
  par.add(im); VL.fall={im,st,N,n:N};
  // 반딧불이
  const spots=[]; for (let i=0;i<24;i++){ const a=i/24*Math.PI*2; spots.push([VL_POND.x+Math.cos(a)*(vlPondR(a)+.6),VL_POND.z+Math.sin(a)*(vlPondR(a)+.6)]); }
  VL_BUSHES.forEach(b=>spots.push([b[0],b[1]]));
  const FN=110, fp=new Float32Array(FN*3), fph=new Float32Array(FN);
  for (let i=0;i<FN;i++){ const s=spots[(Math.random()*spots.length)|0], a=Math.random()*6.283, r=Math.random()*2.2; fp[i*3]=s[0]+Math.cos(a)*r; fp[i*3+1]=.35+Math.random()*1.4; fp[i*3+2]=s[1]+Math.sin(a)*r; fph[i]=Math.random()*6.283; }
  const fg=new THREE.BufferGeometry(); fg.setAttribute('position',new THREE.BufferAttribute(fp,3)); fg.setAttribute('aPh',new THREE.BufferAttribute(fph,1));
  VL.ffU={uTime:{value:0},uScale:{value:400},uCol:{value:new THREE.Color(1,.82,.38)}};
  const ff=new THREE.Points(fg,new THREE.ShaderMaterial({uniforms:VL.ffU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float aPh; uniform float uTime,uScale; varying float vA;
      void main(){ vec3 p=position+vec3(sin(uTime*.7+aPh*3.)*.7,sin(uTime*1.1+aPh*5.)*.35,cos(uTime*.6+aPh*2.)*.7); vec4 mv=modelViewMatrix*vec4(p,1.);
        float bl=smoothstep(.35,1.,sin(uTime*1.9+aPh*11.)*.5+.5); vA=bl*(1.-smoothstep(28.,48.,-mv.z)); gl_PointSize=clamp(uScale*.16*(.55+bl*.6)/(-mv.z),1.,48.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform vec3 uCol; varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); a*=a; gl_FragColor=vec4(uCol*(1.+a*1.5),a*vA); }`}));
  ff.frustumCulled=false; par.add(ff); VL.ff=ff;
  // 굴뚝 연기
  const src=VL.smokeSrc, per=18, SN=src.length*per, sp=new Float32Array(SN*3), sph=new Float32Array(SN), ssd=new Float32Array(SN);
  src.forEach((o,j)=>{ for (let k=0;k<per;k++){ const i=j*per+k; sp[i*3]=o.x; sp[i*3+1]=o.y; sp[i*3+2]=o.z; sph[i]=k/per+Math.random()*.03; ssd[i]=Math.random(); } });
  const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(sp,3)); sg.setAttribute('aPh',new THREE.BufferAttribute(sph,1)); sg.setAttribute('aSd',new THREE.BufferAttribute(ssd,1));
  VL.smU={uTime:{value:0},uScale:{value:400},uCol:{value:VL_LIN('#9a92a0')}};
  const sm=new THREE.Points(sg,new THREE.ShaderMaterial({uniforms:VL.smU,transparent:true,depthWrite:false,
    vertexShader:`attribute float aPh,aSd; uniform float uTime,uScale; varying float vA,vL;
      void main(){ float life=fract(uTime*.085+aPh); vec3 p=position+vec3((.9+aSd*.6)*life*life*2.4+sin(life*7.+aSd*20.)*.25*life,life*6.5,(.4+aSd*.5)*life*life*1.5);
        vec4 mv=modelViewMatrix*vec4(p,1.); vL=life; vA=smoothstep(0.,.12,life)*(1.-life); gl_PointSize=clamp(uScale*(.45+life*1.7)/(-mv.z),1.,180.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform vec3 uCol; varying float vA,vL; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.1,d)*vA*.55; gl_FragColor=vec4(uCol*mix(1.15,.85,vL),a);
      #include <tonemapping_fragment>
        #include <encodings_fragment>
    }`}));
  sm.frustumCulled=false; par.add(sm); VL.smoke=sm;
}
function vlFallSpawn(s,first){
  const near=VL_TREES.filter(t=>t[3]!=='gr'&&Math.hypot(t[0]-P.x,t[1]-P.z)<34);
  if (!near.length){ s.y=-1; s.rest=2; return; }
  const t=near[(Math.random()*near.length)|0], sc=t[2], a=Math.random()*6.283, r=Math.sqrt(Math.random())*3.2*sc;
  s.x=t[0]+Math.cos(a)*r; s.z=t[1]+Math.sin(a)*r; s.y=first?.5+Math.random()*7*sc:(3.5+Math.random()*4)*sc; s.v=.5+Math.random()*.5; s.rest=0; }
function vlParticlesReset(){ const F=VL.fall; if (!F) return; F.n=Math.floor(F.N*(QCUR==='high'?1:QCUR==='medium'?.6:.25)); F.st.forEach(s=>vlFallSpawn(s,true));
  const Z=new THREE.Matrix4().makeScale(0,0,0); for (let i=F.n;i<F.N;i++) F.im.setMatrixAt(i,Z); F.im.instanceMatrix.needsUpdate=true;
  if (VL.ff) VL.ff.visible=QCUR!=='low'; if (VL.smoke) VL.smoke.visible=QCUR!=='low'; }
const _vlM4=new THREE.Matrix4(), _vlQ=new THREE.Quaternion(), _vlE=new THREE.Euler(), _vlP=new THREE.Vector3(), _vlS1=new THREE.Vector3(1,1,1), _vlZ=new THREE.Matrix4().makeScale(0,0,0), _vlDB=new THREE.Vector2();
function vlParticlesTick(dt,real){
  const F=VL.fall; if (F){ for (let i=0;i<F.n;i++){ const s=F.st[i];
      if (s.y<0){ if ((s.rest-=dt)<=0) vlFallSpawn(s,false); F.im.setMatrixAt(i,_vlZ); continue; }
      if (s.y<=.03){ s.y=.02; s.rest+=dt; if (s.rest>5){ s.y=-1; s.rest=.3+Math.random()*2; } _vlE.set(-Math.PI/2,0,s.ph); }
      else { s.y-=s.v*dt; s.x+=(Math.sin(real*1.3+s.ph)*.55+.35)*dt; s.z+=(Math.cos(real*1.1+s.ph*1.7)*.45+.15)*dt; _vlE.set(real*s.rs+s.ph,real*s.rs*.7,s.ph); }
      _vlQ.setFromEuler(_vlE); _vlM4.compose(_vlP.set(s.x,s.y,s.z),_vlQ,_vlS1); F.im.setMatrixAt(i,_vlM4); }
    F.im.instanceMatrix.needsUpdate=true; }
  renderer.getDrawingBufferSize(_vlDB); const sc=_vlDB.y/(2*Math.tan(camera.fov*Math.PI/360));
  if (VL.ffU){ VL.ffU.uTime.value=real; VL.ffU.uScale.value=sc; } if (VL.smU){ VL.smU.uTime.value=real; VL.smU.uScale.value=sc; }
if (VL.glowU){ const k=VL.glowK==null?1:VL.glowK; VL.glowU.uK.value=Math.max(0,Math.min(1,(k-.3)/.95)); VL.glowU.uRoom.value=room; VL.glowU.uFar.value=[44,60,80][settings.detail]; VL.glowFx.visible=!ctl.view&&VL.glowU.uK.value>.01; }
}

/* ---------- 카메라가 집 · 나무 기둥 · 가로등에 가리지 않게 ---------- */
function vlCamBlock(x,y,z){
  for (const H of VL_HOUSES){ const c=Math.cos(H.r), s=Math.sin(H.r), dx=x-H.x, dz=z-H.z, lx=dx*c-dz*s, lz=dx*s+dz*c, ex=H.w/2+.8+(H.cozy&&lx>0?2.3:0), ez=H.d/2+(H.cozy?.8:1.2);
    if (Math.abs(lx)<ex&&Math.abs(lz)<ez&&y<H.h+(H.cozy?8.5:5.2)) return true; }
  for (const o of VL.camObs) if (y<o.h&&Math.hypot(x-o.x,z-o.z)<o.r+.3) return true;
  return false; }

// Daylight and weather stay local to this view.
let VL_ENV;
const VL_ENVU={uSnow:{value:0},uWet:{value:0},uPoolT:{value:null},uPoolK:{value:0}};   // uPoolT: 밤에 등불 아래가 밝아지는 빛 웅덩이 지도
const VL_SUN0=VL_SUN.clone();   // 지금까지의 노을 해 방향 (17:40)
const VL_TIMEH={morning:7.5,day:12.5,sunset:17.67,night:22};
const VL_DAYMAP=[[0,5],[.12,8],[.52,16],[.72,19.5],[1,29]];
function vlGameHour(){ if (typeof window.vlGameHour==='function') return window.vlGameHour(); const E=VL_ENV; if (E.time!=='auto') return VL_TIMEH[E.time];
  const u=((Date.now()/(E.speed*60000))%1+1)%1;
  for (let i=1;i<VL_DAYMAP.length;i++){ const [u1,h1]=VL_DAYMAP[i]; if (u<=u1){ const [u0,h0]=VL_DAYMAP[i-1]; return (h0+(h1-h0)*(u-u0)/(u1-u0))%24; } }
  return 5; }
function vlWeatherAt(k){ const r=Math.abs(Math.sin(k*12.9898+78.233)*43758.5453)%1; return r<.42?'clear':r<.67?'cloudy':r<.81?'rain':r<.92?'fog':'snow'; }
function vlWeatherNow(){ if (typeof window.vlWeatherNow==='function') return window.vlWeatherNow(); const E=VL_ENV; return E.weather!=='auto'?E.weather:vlWeatherAt(Math.floor(Date.now()/300000)); }

/* 시간대별 하늘 · 빛 · 색감 (노을은 지금까지의 노을 마을과 똑같아요) */
const VL_PRE={
  night:  {exp:.8,top:'#0b1430',hor:'#2a3a66',fog:'#1e2a46',fogN:10,fogF:82,hemiC:'#8ea2e0',hemiG:'#1a1f2c',hemiI:.5,sunC:'#a8bcff',sunI:.6,fillC:'#5a6fd0',fillI:.32,
           bS:.75,bR:.8,bT:.62,sat:.9,tint:[.93,.97,1.1],lift:[.008,.012,.035],con:1.05,vig:.58,sunCol:'#9fb2e8',lightK:[.24,.28,.42],cShade:[.03,.04,.08],cAdd:[.05,.06,.1],
           mtn1:'#1e2640',mtn2:'#161c2e',mtnSun:0,rays:0,glow:1.45,win:1.35,lan:2.6,star:1,disc:1,sunPow:1500,shadeK:.25,ff:1,smoke:'#3a3e4e'},
  dawn:   {exp:.9,top:'#5d72b4',hor:'#f3b9c4',fog:'#d8b6c8',fogN:12,fogF:92,hemiC:'#ffd9e6',hemiG:'#4a4a5c',hemiI:.56,sunC:'#ffb8a8',sunI:.75,fillC:'#a9b8ff',fillI:.34,
           bS:.6,bR:.8,bT:.76,sat:1,tint:[1,.97,1.04],lift:[.02,.012,.04],con:1.02,vig:.46,sunCol:'#ffae9c',lightK:[.74,.7,.8],cShade:[.3,.24,.36],cAdd:[.2,.12,.16],
           mtn1:'#7f7296',mtn2:'#665b78',mtnSun:.45,rays:.55,glow:.85,win:.75,lan:1.8,star:.2,disc:1,sunPow:600,shadeK:.55,ff:.3,smoke:'#8e8494'},
  morning:{exp:.92,top:'#6f9cd6',hor:'#ffd2a8',fog:'#f0d4bc',fogN:15,fogF:104,hemiC:'#ffe8d2',hemiG:'#5d6248',hemiI:.62,sunC:'#ffc890',sunI:1.55,fillC:'#c0ccff',fillI:.28,
           bS:.5,bR:.7,bT:.8,sat:1.05,tint:[1.04,1,.95],lift:[.016,.01,.016],con:1.02,vig:.44,sunCol:'#ffc48a',lightK:[1.02,.97,.9],cShade:[.5,.47,.56],cAdd:[.25,.2,.16],
           mtn1:'#a49eb4',mtn2:'#8b8b94',mtnSun:.3,rays:.7,glow:.3,win:.3,lan:.8,star:0,disc:1,sunPow:600,shadeK:.6,ff:0,smoke:'#a8a2ac'},
  // 낮: 파란 하늘 · 흰 뭉게구름(조금만) · 하늘색 안개는 멀리 · 먼 산은 또렷한 청록 · 빛 번짐은 약하게 (희뿌옇지 않게)
  day:    {exp:.88,top:'#2a6fd6',hor:'#7fb8ee',fog:'#9cc6ee',fogN:32,fogF:180,hemiC:'#dce9ff',hemiG:'#5d6e40',hemiI:.6,sunC:'#fff4e0',sunI:1.65,fillC:'#b9c9ff',fillI:.3,
           bS:.18,bR:.55,bT:.96,sat:1.12,tint:[1,1,1],lift:[.003,.005,.012],con:1.07,vig:.36,sunCol:'#fff6e8',lightK:[1.1,1.1,1.08],cShade:[.76,.84,.96],cAdd:[.32,.32,.32],
           mtn1:'#6a8cb8',mtn2:'#557a72',mtnSun:.05,rays:.1,glow:.12,win:.15,lan:.5,star:0,disc:1,sunPow:600,shadeK:.38,ff:0,smoke:'#b4b0b8',cov:.62,hazeK:1.75},
  sunset: {exp:.95,top:'#7fa1cf',hor:'#ffc58e',fog:'#eab384',fogN:12,fogF:95,hemiC:'#ffd8b0',hemiG:'#6b5638',hemiI:.6,sunC:'#ffb46e',sunI:1.9,fillC:'#ffc8a0',fillI:.18,
           bS:.42,bR:.7,bT:.82,sat:1.08,tint:[1.03,1,.95],lift:[.012,.006,0],con:1.03,vig:.5,sunCol:'#ffb46e',lightK:[1,1,1],cShade:[.24,.16,.24],cAdd:[.22,.1,.08],
           mtn1:'#9c829a',mtn2:'#7e6a72',mtnSun:.6,rays:1,glow:1,win:.72,lan:1.9,star:0,disc:1,sunPow:600,shadeK:1,ff:1,smoke:'#9a92a0'},
  dusk:   {exp:.84,top:'#2c3172',hor:'#d9849c',fog:'#8c6c90',fogN:12,fogF:88,hemiC:'#c9b4ff',hemiG:'#2c2645',hemiI:.52,sunC:'#ff8a66',sunI:.5,fillC:'#6f7cff',fillI:.38,
           bS:.7,bR:.8,bT:.68,sat:1,tint:[.97,.9,1.06],lift:[.012,0,.035],con:1.06,vig:.56,sunCol:'#ff9274',lightK:[.55,.5,.64],cShade:[.15,.1,.2],cAdd:[.16,.07,.1],
           mtn1:'#4c3c62',mtn2:'#3a2e4a',mtnSun:.5,rays:.35,glow:1.25,win:1.15,lan:2.4,star:.35,disc:1,sunPow:600,shadeK:.6,ff:1,smoke:'#6a6276'}};
// 섞기 좋게 숫자 배열로 바꿔 둬요 (빛 · 안개 색은 그대로, 셰이더 색은 선형)
const VL_PN={};
for (const k in VL_PRE){ const p=Object.assign({},VL_PRE[k]);
  ['fog','hemiC','hemiG','sunC','fillC'].forEach(n=>{ const c=new THREE.Color(p[n]); p[n]=[c.r,c.g,c.b]; });
  ['top','hor','sunCol','mtn1','mtn2','smoke'].forEach(n=>{ const c=VL_LIN(p[n]); p[n]=[c.r,c.g,c.b]; });
  p.cov=p.cov??.5; p.hazeK=p.hazeK??1; p.rain=0; p.snow=0;   // cov: 구름 덮개(클수록 구름 적게) · hazeK: 먼 산이 안개에 묻히는 정도(클수록 또렷)
  p.sat*=1.04; p.con*=1.05; p.lift=p.lift.map(v=>v*0.5); p.fogN*=1.3; p.fogF*=1.08;   // 진한 카툰 색감: 채도 · 대비 조금 올리고, 어두운 곳 들뜸은 줄여요
  VL_PN[k]=p; }
function vlMixInto(o,a,b,t){ for (const k in a){ const x=a[k], y=b[k]; if (Array.isArray(x)){ const r=o[k]||(o[k]=x.slice()); for (let i=0;i<x.length;i++) r[i]=x[i]+(y[i]-x[i])*t; } else o[k]=x+(y-x)*t; } return o; }
VL_PN.twiN=Object.assign(vlMixInto({},VL_PN.dusk,VL_PN.night,.55),{sunI:.05,rays:0});   // 해가 지고 달이 뜨기 전 (빛 방향이 바뀌는 때)
VL_PN.twiD=Object.assign(vlMixInto({},VL_PN.night,VL_PN.dawn,.5),{sunI:.05,rays:0});
// 낮(파란 하늘)은 오후 4시 12분까지 그대로 · 그 뒤 노을로 (파랑 → 주황 사이 회색빛 시간을 짧게)
const VL_KEYS=[[0,'night'],[4.4,'night'],[5.2,'twiD'],[5.9,'dawn'],[7.2,'morning'],[9.6,'day'],[16.2,'day'],[17.67,'sunset'],[18.6,'dusk'],[19.3,'twiN'],[20.2,'night'],[24,'night']];
const VL_T={};
function vlTimeState(h){ for (let i=1;i<VL_KEYS.length;i++){ const [h1,k1]=VL_KEYS[i]; if (h<=h1){ const [h0,k0]=VL_KEYS[i-1]; return vlMixInto(VL_T,VL_PN[k0],VL_PN[k1],(h-h0)/Math.max(1e-6,h1-h0)); } }
  return vlMixInto(VL_T,VL_PN.night,VL_PN.night,0); }

/* 날씨: 시간대 색 위에 덧입혀요 (밤에는 같은 비라도 어둡게) */
const VL_WK={cloudy:0,rain:0,snow:0,fog:0};
const vlLum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
function vlTo(a,b,t){ for (let i=0;i<3;i++) a[i]+=(b[i]-a[i])*t; }
function vlMul(a,k){ for (let i=0;i<a.length;i++) a[i]*=k; }
function vlGray(a,k,t){ const l=vlLum(a)*k; for (let i=0;i<3;i++) a[i]+=(l-a[i])*t; }
function vlWeatherApply(T){
  const b=Math.max(.12,Math.min(1.1,vlLum(T.fog)/.78)), bl=b*b*1.1;
  let k=VL_WK.cloudy;
  if (k>.001){ T.sunI*=1-.58*k; T.rays*=1-k; T.cov+=(.3-T.cov)*k; T.disc*=1-.9*k; vlGray(T.top,.95,.55*k); vlGray(T.hor,1,.5*k); vlGray(T.fog,1,.45*k);
    T.fogN*=1-.25*k; T.fogF*=1-.2*k; T.sat*=1-.18*k; T.hemiI*=1+.15*k; T.hazeK*=1-.35*k; vlMul(T.sunCol,1-.45*k); vlTo(T.cShade,[.5*bl,.52*bl,.56*bl],.7*k); vlTo(T.cAdd,[.2*bl,.2*bl,.21*bl],.6*k); }
  k=VL_WK.rain;
  if (k>.001){ T.sunI*=1-.8*k; T.rays*=1-k; T.cov+=(.17-T.cov)*k; T.disc*=1-k;
    vlTo(T.top,[.13*bl,.16*bl,.2*bl],.75*k); vlTo(T.hor,[.24*bl,.27*bl,.3*bl],.75*k); vlTo(T.fog,[.5*b,.54*b,.58*b],.65*k);
    T.fogN+=(6-T.fogN)*k; T.fogF+=(62-T.fogF)*k; T.sat*=1-.25*k; T.exp*=1-.06*k; vlTo(T.cShade,[.16*bl,.17*bl,.2*bl],k); vlTo(T.cAdd,[.05*bl,.05*bl,.06*bl],k); vlMul(T.sunCol,1-.75*k);
    T.glow+=(Math.max(T.glow,.8)-T.glow)*k; T.win+=(Math.max(T.win,.9)-T.win)*k; T.lan+=(Math.max(T.lan,2.1)-T.lan)*k; vlMul(T.lightK,1-.3*k); T.hazeK*=1-.75*k; T.ff*=1-k; T.rain=k; }
  k=VL_WK.snow;
  if (k>.001){ T.sunI*=1-.62*k; T.rays*=1-k; T.cov+=(.22-T.cov)*k; T.disc*=1-k;
    vlTo(T.top,[.36*bl,.4*bl,.46*bl],.6*k); vlTo(T.hor,[.62*bl,.65*bl,.7*bl],.6*k); vlTo(T.fog,[.82*b,.85*b,.9*b],.65*k);
    T.fogN+=(8-T.fogN)*k; T.fogF+=(72-T.fogF)*k; T.sat*=1-.2*k; vlTo(T.tint,[.96,.99,1.05],k); vlTo(T.cShade,[.42*bl,.45*bl,.5*bl],k); vlTo(T.cAdd,[.16*bl,.16*bl,.18*bl],k); vlMul(T.sunCol,1-.6*k);
    T.hazeK*=1-.55*k; T.ff*=1-k; T.snow=k; }
  k=VL_WK.fog;
  if (k>.001){ T.sunI*=1-.6*k; T.rays*=1-k; T.cov+=(.4-T.cov)*k; T.disc*=1-.85*k; vlTo(T.fog,[.76*b,.77*b,.76*b],.75*k); T.fogN+=(2-T.fogN)*k; T.fogF+=(36-T.fogF)*k;
    vlTo(T.top,[.5*bl,.52*bl,.52*bl],.5*k); vlTo(T.hor,[.55*bl,.56*bl,.55*bl],.75*k); T.sat*=1-.15*k; vlMul(T.sunCol,1-.5*k);
    T.glow+=(Math.max(T.glow,.6)-T.glow)*k; T.hazeK*=1-.9*k; T.ff*=1-.6*k; }
}

/* 해 · 달 방향: 6:00 해 뜸 → 18:30 해 짐 (17:40에 지금까지의 노을 방향과 같아요) · 밤에는 달빛 */
const _vlSunT=new THREE.Vector3(); let VL_BODY='';
function vlSunDir(h,out){ const A0=Math.atan2(VL_SUN0.z,VL_SUN0.x), E0=Math.asin(VL_SUN0.y), ts=Math.PI*(17.67-6)/12.5, em=E0/Math.sin(ts);
  if (h>=5.2&&h<19.3){ const th=Math.PI*(h-6)/12.5, el=Math.max(-.12,em*Math.sin(th)), az=A0+(th-ts); out.set(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)); return 'sun'; }
  const hm=h<12?h+24:h, th=Math.PI*(hm-19.3)/9.9, el=.1+.35*Math.sin(th), az=A0-.25+(th-1.2)*.5; out.set(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)); return 'moon'; }

/* 매 프레임: 시각 · 날씨를 정하고, 부드럽게 섞어서 하늘 · 빛 · 안개 · 풀 · 물 · 산 · 등불에 넣어요 */
const VL_ST={}; let VL_STOK=false;
function vlStLerp(T,t){ for (const k in T){ const b=T[k]; if (Array.isArray(b)){ const a=VL_ST[k]; if (!VL_STOK||!a){ VL_ST[k]=b.slice(); continue; } for (let i=0;i<b.length;i++) a[i]+=(b[i]-a[i])*t; } else VL_ST[k]=VL_STOK?VL_ST[k]+(b-VL_ST[k])*t:b; } VL_STOK=true; }
let envKey='';
function vlEnvTick(dt,real){
  { const E=gEnvCur(); if (E){ const k=E.time+'|'+E.weather+'|'+E.speed; if (k!==envKey){ envKey=k; VL.envSnap=true; renderer.shadowMap.needsUpdate=true; } } }
  const h=vlGameHour(), w=vlWeatherNow(), sn=!!VL.envSnap; VL.envSnap=false; VL.envHour=h; VL.envW=w;
  for (const k in VL_WK){ const tg=w===k?1:0; VL_WK[k]=sn?tg:VL_WK[k]+(tg-VL_WK[k])*Math.min(1,dt*.22); }
  const T=vlTimeState(h); T.rain=0; T.snow=0; vlWeatherApply(T);
  if (sn) VL_STOK=false; vlStLerp(T,Math.min(1,dt*.8));
  const body=vlSunDir(h,_vlSunT); if (sn||body!==VL_BODY){ VL_SUN.copy(_vlSunT); VL_BODY=body; } else VL_SUN.lerp(_vlSunT,Math.min(1,dt*.8)).normalize();
  const su=VL_ENVU.uSnow, wu=VL_ENVU.uWet;
  if (sn){ su.value=w==='snow'?1:0; wu.value=w==='rain'?1:0; }
  else { su.value+=((w==='snow'?1:0)-su.value)*Math.min(1,dt*(w==='snow'?.03:.02)); wu.value+=((w==='rain'?1:0)-wu.value)*Math.min(1,dt*(w==='rain'?.09:.025)); }
  vlEnvApply(VL_ST,real);
  if (G_VL){ G_VL.envHour=VL.envHour; G_VL.envW=VL.envW; }   // 게임 시계 글자
}
function vlEnvApply(S,real){
  renderer.toneMappingExposure=S.exp;
  scene.fog.color.setRGB(S.fog[0],S.fog[1],S.fog[2]); if (scene.background&&scene.background.isColor) scene.background.copy(scene.fog.color); scene.fog.near=S.fogN; scene.fog.far=S.fogF;
  HEMI.color.setRGB(S.hemiC[0],S.hemiC[1],S.hemiC[2]); HEMI.groundColor.setRGB(S.hemiG[0],S.hemiG[1],S.hemiG[2]); HEMI.intensity=S.hemiI;
  sun.color.setRGB(S.sunC[0],S.sunC[1],S.sunC[2]); sun.intensity=S.sunI; sun.userData.off=[VL_SUN.x*70,Math.max(3,VL_SUN.y*70),VL_SUN.z*70];
  fill.color.setRGB(S.fillC[0],S.fillC[1],S.fillC[2]); fill.intensity=S.fillI;
  if (typeof bloom!=='undefined'&&bloom){ bloom.strength=S.bS; bloom.radius=S.bR; bloom.threshold=S.bT; }
  if (typeof GRADE!=='undefined'&&GRADE){ const u=GRADE.uniforms; u.uSat.value=S.sat; u.uTint.value.set(S.tint[0],S.tint[1],S.tint[2]); u.uLift.value.set(S.lift[0],S.lift[1],S.lift[2]); u.uCon.value=S.con; u.uVig.value=S.vig; }
  const K=VL.skyU; K.uTop.value.setRGB(S.top[0],S.top[1],S.top[2]); K.uHor.value.setRGB(S.hor[0],S.hor[1],S.hor[2]); K.uSun.value.copy(VL_SUN); K.uSunCol.value.setRGB(S.sunCol[0],S.sunCol[1],S.sunCol[2]);
  K.uCov.value=S.cov; K.uCShade.value.setRGB(S.cShade[0],S.cShade[1],S.cShade[2]); K.uCAdd.value.setRGB(S.cAdd[0],S.cAdd[1],S.cAdd[2]); K.uStar.value=S.star; K.uDisc.value=S.disc; K.uSunPow.value=S.sunPow;
  const U=VL.U; U.uSun.value.copy(VL_SUN); U.uSunCol.value.copy(K.uSunCol.value); U.uLightK.value.setRGB(S.lightK[0],S.lightK[1],S.lightK[2]); U.uShadeK.value=S.shadeK;
  if (VL.WU){ VL.WU.uSunCol.value.copy(K.uSunCol.value); VL.WU.uLightK.value.copy(U.uLightK.value); }
  (VL.mtnU||[]).forEach((m,i)=>{ const c=i?S.mtn2:S.mtn1; m.uCol.value.setRGB(c[0],c[1],c[2]); m.uSunK.value=S.mtnSun; m.uHaze.value=m.uHaze0.value*S.hazeK; });
  if (VL.rays) VL.rays.uniforms.uCol.value.copy(K.uSunCol.value); VL.raysK=S.rays;
  const M=vlMats(); M.win.emissiveIntensity=S.win; M.lantern.emissiveIntensity=S.lan; VL.glowK=S.glow; VL_ENVU.uPoolK.value=Math.max(0,Math.min(1,(S.glow-1.05)/.4));
  if (VL.ffU){ VL.ffU.uCol.value.setRGB(1,.82,.38).multiplyScalar(S.ff); if (VL.ff) VL.ff.visible=QCUR!=='low'&&S.ff>.03; }
  if (VL.smU) VL.smU.uCol.value.setRGB(S.smoke[0],S.smoke[1],S.smoke[2]);
  const lk=Math.min(1.1,vlLum(S.lightK));
  if (VL.rainU){ const R=VL.rainU; R.uAmt.value=S.rain; R.uTime.value=real; R.uOrg.value.copy(camera.position); R.uCol.value.setRGB(.86,.92,1).multiplyScalar(.4+.6*lk); VL.rainFx.visible=S.rain>.01; }
  if (VL.snowU){ const N=VL.snowU; N.uAmt.value=S.snow; N.uTime.value=real; N.uOrg.value.copy(camera.position); N.uLight.value=.3+.7*Math.min(1,lk); VL.snowFx.visible=S.snow>.01; }
}

/* 눈 쌓임 · 젖은 바닥 · 등불 빛: 마을의 모든 재질에 같은 계산을 넣어요
   위를 보는 면만 하얗게 · 젖으면 어둡게. 땅과 돌길(userData.vlPools)은 물웅덩이 · 빗방울 고리 · 밤 등불 빛까지 */
function vlEnvHook(m){
  if (m.userData.vlEnv) return; m.userData.vlEnv=true;
  const prev=m.onBeforeCompile, key0=m.customProgramCacheKey(), floor=!!m.userData.vlPools, leaf=/Leaves|Leaf_Pine/.test(m.name), std=!!m.isMeshStandardMaterial, soil=!!m.userData.vlSoil;
  m.onBeforeCompile=function(sh,r){ if (prev) prev.call(this,sh,r);
    Object.assign(sh.uniforms,{uSnow:VL_ENVU.uSnow,uWet:VL_ENVU.uWet},floor?{uPoolT:VL_ENVU.uPoolT,uPoolK:VL_ENVU.uPoolK,uWetC:air.U.aMist,uWetT:VL.U.uTime}:null);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vUpN;'+(floor?' varying vec3 vEW;':''))
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{ vec3 un=objectNormal;\n#ifdef USE_INSTANCING\nun=mat3(instanceMatrix)*un;\n#endif\nvUpN=normalize(mat3(modelMatrix)*un).y; }');
    if (floor) sh.vertexShader=sh.vertexShader.replace('#include <logdepthbuf_vertex>','#include <logdepthbuf_vertex>\nvEW=(modelMatrix*vec4(transformed,1.)).xyz;');
    let f=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSnow,uWet; varying float vUpN;'+(floor?`
      uniform float uPoolK,uWetT; uniform vec3 uWetC; uniform sampler2D uPoolT; varying vec3 vEW;
      float vlH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float vlN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(vlH(i),vlH(i+vec2(1.,0.)),f.x),mix(vlH(i+vec2(0.,1.)),vlH(i+1.),f.x),f.y); }`:''));
    f=f.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
      float vlUp=${floor?'1.':leaf?'.3+.7*smoothstep(-.1,.7,vUpN)':m.side===THREE.DoubleSide?'smoothstep(.3,.85,gl_FrontFacing?vUpN:-vUpN)':'smoothstep(.3,.85,vUpN)'}, vlSn=uSnow*vlUp${leaf?'*.48':''}, vlPd=0.;`+(floor?`
      if (uSnow>.01) vlSn*=.8+.2*vlN(vEW.xz*.9)-${soil?'.4*dirt':'.47'};
      if (uWet>.01) vlPd=uWet*vlUp*smoothstep(.565,.61,vlN(vEW.xz*.42+7.)*.7+vlN(vEW.xz*1.3)*.3)${soil?'*smoothstep(.55,.9,dirt)':''};`:'')+`
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.32*uWet*vlUp-.34*vlPd),vec3(.8,.85,.92),clamp(vlSn,0.,.94));`);
    if (std) f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,uWet*vlUp*(1.-vlSn)*.7);');
    if (floor) f=f.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      if (uPoolK>.001) totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.63,.28)*texture2D(uPoolT,vec2(vEW.x,-vEW.z)/${VL_MAP.toFixed(1)}+.5).r*uPoolK*1.5;
      if (uWet>.01){ vec3 ev=cameraPosition-vEW; float ed=length(ev), fr=pow(1.-clamp(ev.y/ed,0.,1.),2.6);
        totalEmissiveRadiance+=uWetC*uWetC*vlPd*(.03+.42*fr);
        if (ed<17.){ vec2 q=vEW.xz*1.55, c=floor(q); float h=vlH(c), t=fract(uWetT*(.9+.5*h)+h*7.); vec2 o=vec2(.3+.4*vlH(c+3.7+floor(uWetT*(.9+.5*h)+h*7.)),.3+.4*vlH(c+9.1));
          float rr=abs(length(fract(q)-o)-t*.27); totalEmissiveRadiance+=uWetC*uWet*vlUp*smoothstep(.035,.0,rr)*(1.-t)*(.16+.3*vlPd)*(1.-ed/17.); } }`);
    sh.fragmentShader=f; };
  m.customProgramCacheKey=()=>'vlenv'+(floor?'F':'')+(soil?'S':'')+'|'+key0; m.needsUpdate=true; }

/* 등불 빛무리: 마을의 모든 등 · 횃불 · 줄 등불을 한 번에 그려요 (전에는 등마다 따로 그려서 그리기 횟수가 많았어요)
   밤 · 노을 · 비 오는 날에 켜지고, 같은 자리로 바닥 빛 지도도 만들어요 */
function vlGlowBuild(R){
  const L=[], p=new THREE.Vector3(), styles=new Map(zones.map(q=>[q.g,q.style]));
  VL.halos.forEach((h,i)=>{ h.updateWorldMatrix(true,false); p.setFromMatrixPosition(h.matrixWorld); let st=null; for (let o=h.parent;o;o=o.parent) if (styles.get(o)!=null) st=styles.get(o);
    L.push([p.x,p.y,p.z,h.userData.s,h.userData.c,st==null?-1:st,h.userData.pool]); h.parent.remove(h); }); VL.halos.length=0;
  const n=L.length, a=new Float32Array(n*4), c=new Float32Array(n*4), cl=new THREE.Color();
  L.forEach((q,i)=>{ a.set([q[0],q[1],q[2],q[3]],i*4); cl.set(q[4]); c.set([cl.r,cl.g,cl.b,q[5]],i*4); });
  const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]);
  g.setAttribute('aP',new THREE.InstancedBufferAttribute(a,4)); g.setAttribute('aC',new THREE.InstancedBufferAttribute(c,4)); g.instanceCount=n;
  VL.glowU={uK:{value:0},uTime:VL.U.uTime,uFar:{value:60},uRoom:{value:0}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:VL.glowU,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec4 aP,aC; uniform float uK,uTime,uFar,uRoom; varying vec2 vQ; varying vec3 vC;
      void main(){ vec4 mv=viewMatrix*vec4(aP.xyz,1.); float d=length(mv.xyz), ph=aP.x*3.1+aP.z*1.7;
        float k=uK*(1.-smoothstep(uFar*.7,uFar,d))*smoothstep(1.,4.5,d)*(.9+.07*sin(uTime*7.3+ph)+.04*sin(uTime*13.1+ph*1.7));
        if (k<.01||(aC.w>-.5&&abs(aC.w-uRoom)>.5)){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vQ=position.xy; vC=aC.rgb*k; mv.xyz*=1.-min(.4,.3*d)/d; mv.xy+=position.xy*aP.w*(1.+d*.012); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`varying vec2 vQ; varying vec3 vC; void main(){ float r=length(vQ); if (r>1.) discard; float a=1.-r; gl_FragColor=vec4(vC*(a*a*.42+pow(a,5.)*.85),1.); }`}));
  m.frustumCulled=false; m.renderOrder=4; R.add(m); VL.glowFx=m;
  // 바닥 빛 지도: 등불 아래가 따뜻하게 밝아져요 (한 번 그려 둔 지도를 땅 · 돌길 · 풀이 읽어요)
  const S=512, mp=v=>(v/VL_MAP+.5)*S, cv=vlCanvas(S,S,g=>{ g.fillStyle='#000'; g.fillRect(0,0,S,S); g.globalCompositeOperation='lighter';
    L.forEach(q=>{ if (q[5]>0||!q[6]) return; const [r,k]=q[6], x=q[0], z=q[2], R2=r/VL_MAP*S, gr=g.createRadialGradient(mp(x),mp(z),0,mp(x),mp(z),R2), c=a=>`rgba(255,255,255,${(a*k).toFixed(3)})`;
      gr.addColorStop(0,c(1)); gr.addColorStop(.3,c(.6)); gr.addColorStop(.6,c(.13)); gr.addColorStop(1,c(0)); g.fillStyle=gr; g.fillRect(mp(x)-R2,mp(z)-R2,R2*2,R2*2); }); });
  const t=new THREE.CanvasTexture(cv); t.minFilter=THREE.LinearFilter; t.generateMipmaps=false; VL_ENVU.uPoolT.value=t; }

/* 마을을 만들 때 한 번: 재질 연결 · 비 · 눈 */
function vlEnvBuild(R){
  const seen=new Set();
  scene.traverse(o=>{ if (!o.isMesh||!o.material) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if (m&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)&&!seen.has(m)){ seen.add(m); vlEnvHook(m); } }); });
  // 비: 카메라 둘레 상자 안에서 떨어지는 빗줄기 (끝이 맞닿은 선)
  { const N=2600, pos=new Float32Array(N*12), end=new Float32Array(N*8), ix=new Uint16Array(N*6);
    for (let i=0;i<N;i++){ const x=Math.random()*32, y=Math.random()*18, z=Math.random()*32; for (let k=0;k<4;k++){ pos.set([x,y,z],i*12+k*3); end.set([k>>1,k&1?1:-1],i*8+k*2); } ix.set([0,1,2,2,1,3].map(v=>v+i*4),i*6); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('aEnd',new THREE.BufferAttribute(end,2)); g.setIndex(new THREE.BufferAttribute(ix,1)); g.userData.max=N*6;
    VL.rainU={uTime:{value:0},uOrg:{value:new THREE.Vector3()},uAmt:{value:0},uCol:{value:new THREE.Color(.62,.68,.76)}};
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:VL.rainU,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,
      vertexShader:`attribute vec2 aEnd; uniform float uTime,uAmt; uniform vec3 uOrg; varying vec2 vA;
        void main(){ vec3 S=vec3(32.,18.,32.); vec3 p=position+vec3(uTime*2.2,-uTime*17.,0.); p=mod(p-uOrg+S*.5,S)+uOrg-S*.5;
          float on=step(fract(position.x*.173+position.z*.311+position.y*.07),uAmt);
          vec4 A=viewMatrix*vec4(p,1.), B=viewMatrix*vec4(p+vec3(.12,-.95,0.),1.); float d=-A.z; vec2 dir=normalize(B.xy-A.xy+vec2(1e-5));
          vec4 mv=mix(A,B,aEnd.x); mv.xy+=vec2(-dir.y,dir.x)*aEnd.y*(.004+.0011*d); vA=vec2(on*smoothstep(.6,2.,d)*(1.-smoothstep(12.,19.,d))*(.25+.75*aEnd.x),aEnd.y); gl_Position=on<.5||d<.4?vec4(2.,2.,2.,1.):projectionMatrix*mv; }`,
      fragmentShader:`uniform vec3 uCol; varying vec2 vA; void main(){ gl_FragColor=vec4(uCol,vA.x*(1.-abs(vA.y))*.78); }`}));
    m.frustumCulled=false; m.visible=false; m.renderOrder=3; R.add(m); VL.rainFx=m; }
  // 눈: 천천히 흔들리며 내려오는 눈송이
  { const N=4200, pos=new Float32Array(N*3), sd=new Float32Array(N);
    for (let i=0;i<N;i++){ pos[i*3]=Math.random()*36; pos[i*3+1]=Math.random()*16; pos[i*3+2]=Math.random()*36; sd[i]=Math.random(); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('aSd',new THREE.BufferAttribute(sd,1)); g.userData.max=N;
    VL.snowU={uTime:{value:0},uOrg:{value:new THREE.Vector3()},uAmt:{value:0},uScale:{value:600},uLight:{value:1}};
    const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:VL.snowU,transparent:true,depthWrite:false,fog:false,
      vertexShader:`attribute float aSd; uniform float uTime,uAmt,uScale; uniform vec3 uOrg; varying float vA;
        void main(){ vec3 S=vec3(36.,16.,36.); vec3 p=position+vec3(uTime*.45+sin(uTime*.7+aSd*20.)*.6,-uTime*(1.05+aSd*.6),cos(uTime*.5+aSd*13.)*.5); p=mod(p-uOrg+S*.5,S)+uOrg-S*.5;
          vec4 mv=modelViewMatrix*vec4(p,1.); vA=step(aSd,uAmt)*(1.-smoothstep(11.,18.,-mv.z)); gl_PointSize=clamp(uScale*.075*(.6+aSd*.8)/max(.5,-mv.z),1.6,18.); gl_Position=projectionMatrix*mv; }`,
      fragmentShader:`uniform float uLight; varying float vA; void main(){ if (vA<.01) discard; float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.12,d)*vA; gl_FragColor=vec4(vec3(.97,.985,1.)*uLight,a*.95); }`}));
    m.frustumCulled=false; m.visible=false; m.renderOrder=3; R.add(m); VL.snowFx=m; }
}
/* 화질에 맞춘 빗줄기 · 눈송이 수 */
function vlEnvCount(d){ const f=[.4,.7,1][d]; if (VL.rainFx) VL.rainFx.geometry.setDrawRange(0,Math.floor(VL.rainFx.geometry.userData.max*f/6)*6); if (VL.snowFx) VL.snowFx.geometry.setDrawRange(0,Math.floor(VL.snowFx.geometry.userData.max*f)); }

// Noeul • atmosphere. Sky and distant cliffs share a small palette in display
// space. Surfaces remain in Three's lighting pipeline until after tone mapping.
const air=(()=>{
 const colors=(...a)=>a.map(k=>new T.Color(k));
 const skyTable={
  day:colors('#165fb8','#39a8df','#fffcda','#fdfef9','#9ec9ec','#b0dedc','#517ea1','#46939c','#357673','#f4ffff','#fff7cb'),
  morning:colors('#447cca','#76c8dd','#fff1bf','#fffdeb','#b0c5dd','#c3ded4','#7e88ae','#729da0','#4e8577','#fff6dc','#ffdf94'),
  dawn:colors('#4b65a5','#d97697','#fee192','#ffebc5','#b28da6','#ecc1bb','#896c9a','#775e8e','#5b607e','#ffd9bd','#ffbf84'),
  sunset:colors('#4847a5','#ec7880','#ffe28b','#fff3ad','#ac6384','#f3ad85','#a45782','#814d77','#4a4d6c','#ffcb8f','#ffd588'),
  dusk:colors('#28286f','#8d4b97','#faa070','#ffad83','#71446b','#c1737c','#703f68','#513b61','#393852','#d899a2','#fe9a71'),
  night:colors('#071633','#18437b','#8cc4cd','#628aa6','#1c3560','#355b72','#2c4167','#1e3c59','#143045','#7091b3','#b2e3ff')
 };
 const keys=[[0,'night'],[4.45,'night'],[5.86,'dawn'],[7.52,'morning'],[10,'day'],[15.35,'day'],[17.67,'sunset'],[18.65,'dusk'],[20,'night'],[24,'night']];
 const fields=['aZen','aBlue','aCream','aWhite','aPearl','aMist','aFar','aMid','aNear','aSnow','aGlow'];
 const U={aDay:{value:1},aClear:{value:1},aGold:{value:0},aLo:{value:0},aStar:{value:0},aClock:{value:0},aWind:{value:1},aBeam:{value:new V()},aSheet:{value:null}};
 for(const k of fields)U[k]={value:new T.Color()};
 const common=`uniform vec3 aZen,aBlue,aCream,aWhite,aPearl,aMist,aFar,aMid,aNear,aSnow,aGlow,aBeam;
 uniform float aClock,aStar,aDay,aClear,aGold,aWind,aLo;`;
 const skyColor=`
 vec3 skyTone(float h,float s){
  float k=clamp(h,0.,1.);
  vec3 c=mix(aCream,aBlue,smoothstep(.0,.4+.045*aGold,pow(k,.74+.22*aGold)));
  c=mix(c,aZen,smoothstep(.155,1.,k)*.97);
  c=mix(c,aGlow,(.061+.19*aGold)*pow(s,5.)*aClear);
  return mix(aMist,c,smoothstep(-.035,.1,k)*.91+.09);
 }`;
 function rand32(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
 // RGBA cloud atlas • billows share the same base, light catches the upper rims.
 function alto(){
  const W=2048,H=512,rnd=rand32(57905),rr=(l,h)=>l+(h-l)*rnd();
  const cv=vlCanvas(W,H,c=>{
   const shade=k=>'rgb('+[k,k,k].join(',')+')';
   function brush(puffs,ink,xoff=0,yoff=0,shrink=1){
    c.fillStyle=ink;c.beginPath();
    for(let [x,y,w,h,slope] of puffs){
     c.moveTo(x+xoff+w*shrink,y+yoff);
     c.ellipse(x+xoff,y+yoff,w*shrink,h*shrink,slope,0,TAU)
    }
    c.fill()
   }
   function cloud(X,Y,w,h,side,k){
    const b=[],bias=rr(-.26,.26);
    for(let i=0;i<22;i++){
     let u=(i/21-.5)*.98,v=1-2*Math.abs(u),peak=Math.exp(-((u-bias)**2)/.039);
     let hh=h*(.083+.355*v+.55*peak)*rr(.76,1.06),R=Math.min(hh*.54,rr(.046,.153)*w);
     b.push([X+w*u,Y-hh*.465+side*u+rr(-1,1),Math.max(R,w*.044),hh*.514,rr(-.12,.12)])
    }
    const balls=[...b];
    for(const [x,y,a,r] of b){
     if(r<3)continue;
     for(let i=0;i<10;i++){
      const t=rr(-PI,0),s=rr(.1,.42);
      balls.push([x+a*Math.cos(t)*.94,y+r*Math.sin(t)*.92,a*s*1.22,r*s,rr(-.235,.235)])
     }
    }
    c.save();
    const g=c.createLinearGradient(X,Y-h,X,Y);
    g.addColorStop(0,shade(255));g.addColorStop(.35,shade(246));g.addColorStop(.65,shade(212));g.addColorStop(.84,shade(159));g.addColorStop(1,shade(78));
    brush(balls,g);c.clip();
    // Painted planes just under the sunlit lips.
    c.globalAlpha=k*.74;
    brush(balls,shade(186),h*.067,h*.106,.92);
    const f=c.createLinearGradient(X,Y-.48*h,X,Y);
    f.addColorStop(0,shade(141));f.addColorStop(.7,shade(68));f.addColorStop(1,shade(31));
    brush(balls.map(([x,y,r,t,a])=>[x,Y+(y-Y)*.658,r,t*.661,a]),f,h*.106,.082*h,.945);
    c.globalAlpha=.47;
    for(let i=0;i<12;i++){
     let x=rr(-.49,.49);
     brush([[X+x*w,Y-h*rr(.002,.22)+x*side,rr(.022,.22)*w,h*rr(.004,.03),side/w]],shade(rr(105,236)|0))
    }
    c.restore();
    c.globalAlpha=.54;
    for(let i=0;i<11;i++){
     const x=rr(-.64,.64);
     brush([[X+x*w,Y+rr(-.067,.041)*h+x*side,rr(.018,.16)*w,rr(.006,.018)*h,side/w]],shade(136))
    }
    c.globalAlpha=1
   }
   // High, narrow cirrus and separate fair-weather cumulus banks.
   for(let i=0;i<66;i++){
    const x=rr(10,W-10),y=rr(20,390),r=rr(36,183),h=rr(1,9),d=rr(-.175,.12);
    c.globalAlpha=rr(.026,.185);
    for(let j=0;j<4;j++)brush([[x+j*r*.099,y+j*h*.553,r*rr(.71,1.31),h*rr(.16,.762),d]],shade(252));
   }
   c.globalAlpha=1;
   for(const [x,y,w,h] of [[.064,.198,.099,.28],[.172,.29,.138,.132],[.278,.192,.111,.172],[.382,.181,.15,.329],[.498,.254,.078,.117],[.593,.142,.156,.316],[.724,.269,.079,.167],[.801,.16,.108,.186],[.904,.198,.138,.266]]){
    cloud(x*W,H-y*H,W*w,H*h,rr(-11,10),1);
   }
   for(let i=0;i<41;i++){
    let x=rr(65,W-65),y=rr(303,473);
    cloud(x,y,rr(42,157),rr(7,31),rr(-4,4),.66)
   }
   // Fade the last fine streaks to transparent at the meridian.
   const edge=c.createLinearGradient(0,0,W,0);
   for(const x of [0,.022,.978,1])edge.addColorStop(x,x===0||x===1?'transparent':'white');
   c.globalCompositeOperation='destination-in';c.fillStyle=edge;c.fillRect(0,0,W,H)
  });
  const t=new T.CanvasTexture(cv);
  t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=true;
  return t
 }
 const skyFragment=common+skyColor+`
 uniform sampler2D aSheet;
 // 방위각이 한 바퀴 돌아 만나는 곳에서도 값이 이어지게 (안 그러면 그 자리만 흐린 그림이 읽혀 세로줄이 보여요)
 float lap(float a){float b=fract(a+.5)-.5;return fwidth(a)<=fwidth(b)+.0001?a:b;}
 varying vec3 vD;
 float hash(vec2 p){
  vec3 z=fract(p.xyx*vec3(.1031,.1030,.0973)); z+=dot(z,z.yzx+33.33); return fract((z.x+z.y)*z.z);
 }
 void main(){
  vec3 d=normalize(vD);float h=max(d.y,0.), s=max(dot(d,aBeam),0.);
  float off=length(d-aBeam),br=1.-smoothstep(.0,.82,off);
  vec3 col=skyTone(h,s);
  float rim=(.23*pow(s,29.)+.53*pow(s,330.)+.114*pow(s,4.))*aClear;
  col+=rim*aGlow*(.54+.48*aGold);
  if(aStar>.02){
   vec2 p=d.xz/(h+.36)*84.;vec2 q=floor(p);float star=hash(q);
   vec2 g=fract(p)-.5-.63*(vec2(hash(q+.71),hash(q+4.21))-.5);
   float point=1.-smoothstep(.014,.218,length(g));
   col+=vec3(.97,.97,1.)*point*step(.959,star)*aStar*smoothstep(.08,.29,h)*(.73+.26*cos(aClock*1.52+star*413.));
  }
  float disc=1.-smoothstep(.037,.04,off);
  col=mix(col,vec3(1.,1.,.937),disc*aClear);
  if(h>.003&&h<.94){
   vec2 uv=vec2(lap(atan(d.z,d.x)*.15915494+.498-.00111*aClock),h*(1.-.057*h));
   vec4 cloud=texture2D(aSheet,uv);
   vec3 cotton=mix(aPearl,aWhite,smoothstep(.065,.89,cloud.r));
   cotton+=smoothstep(.826,.986,cloud.r)*aGlow*(.048+.177*br)*aDay;
   cotton=mix(cotton,aGlow,(.148+.45*aGold)*pow(s,10.)*aClear);
   cotton+=aGlow*.26*rim;
   float amount=mix(1.,.79,aGold)*(.62+.38*aClear)*smoothstep(.021,.167,h)*(1.-smoothstep(.754,.92,h));
   col=mix(col,cotton,cloud.a*amount);
   if(aLo<.5){
    vec4 train=texture2D(aSheet,vec2(uv.x*2.+aClock*.00053+.412,h*1.83+.026));
    col=mix(col,mix(aPearl,aWhite,train.r),train.a*.55*(1.-smoothstep(.2,.42,h))*amount);
   }
  }
  col=mix(col,aMist,(1.-aClear)*.313);gl_FragColor=vec4(col,1.);
 }`;
 function sky(){
  U.aSheet.value=alto();
  const m=VL.sky.material;Object.assign(m.uniforms,U);
  m.fragmentShader=skyFragment;m.extensions.derivatives=true;
  m.vertexShader=`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=.999999*gl_Position.w;}`;
  VL.sky.renderOrder=5;m.depthWrite=false;
 }


 // Polar terrain folds, in metres. Real depth separates the foothills,
 // hanging valleys and distant snowline as the player changes banks.
 function ranges(parent){
  const rnd=rand32(869);
  const peaks=[[.212,.14,52],[.834,.24,23],[1.18,.176,68],[1.45,.123,39],[2.01,.27,27],[2.67,.222,57],[2.82,.11,26],[3.41,.17,58],[3.77,.199,32],[4.17,.117,37],[4.55,.155,30],[5.018,.208,58],[5.217,.132,33],[5.63,.266,52],[6.06,.143,27]];
  const N=552, steps=5;
  const pos=[],tints=[],ix=[],levels=[],forest=[];
  const peakAt=(a,c,w)=>Math.max(0,1-Math.abs(Math.atan2(Math.sin(a-c),Math.cos(a-c)))/w);
  const push=(p,l,t)=>{pos.push(...p);levels.push(l);tints.push(t)};
  for(let l=0;l<3;l++){
   const row=pos.length/3,axis=1.79*l;
   for(let i=0;i<=N;i++){
    const a=i*TAU/N,k=a+axis;
    let summit=0;
    for(const [az,w,h] of peaks)summit=Math.max(summit,peakAt(a,az+axis*.53,w*(1+.22*l))*h);
    const ripple=1.56*Math.sin(a*26+axis)+.946*Math.cos(a*117+axis)+.823*Math.sin(a*84+axis)+.532*Math.sin(a*205+axis);
    const slope=Math.sin(a*12+axis)*.36+Math.cos(a*7+axis)*.28+Math.cos(a*21-axis)*.21+Math.sin(a*42+axis)*.091;
    const high=[39,24,13.83][l]+ripple*(1.61-.44*l)+slope*(15-l*3.4)+summit*[1,.56,.227][l];
    const peakR=[278,214,159][l]+Math.sin(k*13)*5.4+Math.cos(k*18)*4;
    const u=Math.cos(a),v=Math.sin(a);
    const r=peakR;
    const cleft=.5+.5*Math.cos(131*a+.53+axis+1.16*Math.sin(a*27));
    for(let j=0;j<=steps;j++){
     const t=j/steps;
     const rr=r-(1-t)*[64,52,38][l]+(Math.cos(47*a+axis)*2.8+Math.sin(84*a)*2.2)*Math.sin(t*PI)+(cleft-.5)*3.43;
     const w=a+(1-t)*(.026+.022*Math.sin(a*7+axis))+.005*Math.sin(22*a+t*3)*Math.sin(t*PI);
     const y=j===0?-14:mix(-5,high,Math.pow(t,.832))+(cleft-.5)*Math.sin(t*PI)*6.5;
     push([rr*Math.cos(w),y,rr*Math.sin(w)],l,cleft);
     if(i&&j){
      const b=row+i*(steps+1)+j,f=b-(steps+1);
      ix.push(f-1,b-1,f,f,b-1,b)
     }
    }
    if(l===2&&i%2===0){
     for(let j=0;j<5;j++){
      const a1=a+rnd()*.027,R=r-(2+rnd()*2),x=R*Math.cos(a1),z=R*Math.sin(a1);
      const h=(.74+2.36*rnd())*(.97+.59*Math.sin(7*a));
      forest.push([x,z,high-2.03,h])
     }
    }
   }
  }
  function tri(a,b,c,l){
   let f=levels.length; for(let p of [a,b,c])push(p,l,.52);
   ix.push(f,f+1,f+2);
  }
  for(let [x,z,y,h] of forest){
   if(y<4||h<1.63)continue;
   let r=h*.315/Math.hypot(x,z);
   tri([x-z*r,y-1,z+x*r],[x+z*r,y-1,z-x*r],[x,y+h,z],3)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('aTier',new T.Float32BufferAttribute(levels,1));
  g.setAttribute('aT',new T.Float32BufferAttribute(tints,1));g.setIndex(ix);
  const geo=g.toNonIndexed();geo.computeVertexNormals();g.dispose();
  const m=new T.ShaderMaterial({uniforms:{...U},side:T.DoubleSide,
   vertexShader:common+`
   attribute float aTier,aT; varying vec3 ridge,rock;varying float line,grain;
   void main(){
    float t=aTier;
    float fac=dot(normal,aBeam);
    float sun=.68*smoothstep(-.37,.51,fac)+.32*step(.41,fac);
    float lit=clamp(.6*sun+.3*aT+.1,0.,1.);
    vec3 stone=t<.5?aFar:t<1.5?aMid:aNear;
    float h=position.y;
    vec3 cold=stone*vec3(.74,.795,.9);
    vec3 warm=mix(stone,aGlow,.13+.12*aGold);
    vec3 hue=mix(cold,warm,lit*aClear);
    if(t>2.5)hue=stone*.82;
    float range=distance(cameraPosition,position);
    float foot=1.-smoothstep(-5.,mix(41.,23.,clamp(t*.5,0.,1.)),h);
    float air=.26+.34*smoothstep(62.,287.,range)+foot*.47;
    air*=t<.5?.962:t<1.5?.888:.767;
    air=mix(air,.952,(1.-smoothstep(.0,16.,h))*.89);
    air=mix(.948,air,.065+.935*aClear);
    ridge=mix(hue,aMist,clamp(air,0.,.956));
    rock=mix(mix(aPearl,aSnow,.36+.64*sun),aMist,clamp(air*.57+(1.-aClear)*.416,0.,1.));
    line=t<.5?h-65.-11.*aT-5.*sin(position.x*.274+position.z*.156):t<1.5?h-52.-8.*aT:-100.;
    grain=h*1.514+position.x*.3+position.z*.15;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:common+`
   varying vec3 ridge,rock;varying float line,grain;
   void main(){
    float frost=smoothstep(-1.5,1.24,line+1.33*sin(grain)+.83*sin(grain*2.83));
    gl_FragColor=vec4(mix(ridge,rock,frost*.85),1.);
   }`});
  const o=new T.Mesh(geo,m);o.frustumCulled=false;o.renderOrder=4;parent.add(o);
 }
 const grey=new T.Color();
 function tick(t){
  const h=VL.envHour;
  let i=1;while(i<keys.length-1&&keys[i][0]<h)i++;
  let [ha,a]=keys[i-1],[hb,b]=keys[i],w=smooth(h,ha,hb);
  const night=U.aStar.value=VL_ST.star;
  const gold=U.aGold.value=Math.max(0,1-Math.abs(h-17.66)/2.17,1-Math.abs(h-6.7)/2.8);
  const day=U.aDay.value=clamp((VL_ST.lightK[1]-.25)/.826,0,1);
  const cov=VL_WK,clr=U.aClear.value=clamp(1-.63*cov.cloudy-.843*cov.rain-.682*cov.snow-.944*cov.fog,0,1);
  U.aWind.value=1+.78*cov.rain+.25*cov.cloudy-.38*cov.fog;
  U.aClock.value=t;U.aBeam.value.copy(VL_SUN);U.aLo.value=settings.detail===0?1:0;
  for(const [j,key] of fields.entries()){
   let c=U[key].value;c.copy(skyTable[a][j]).lerp(skyTable[b][j],w);
   if(clr<.999){
    const l=.22*c.r+.62*c.g+.16*c.b;
    grey.setRGB(l*.89,l*.998,l*1.083);
    c.lerp(grey,(1-clr)*.882);
    c.multiplyScalar(1-.23*cov.rain);
    if(j<3)c.lerp(grey.setRGB(.592,.712,.779).multiplyScalar(day*.8+.21),(1-clr)*.65)
   }
  }

  const d=sun.userData.off;
  d[1]=Math.max(25,d[1]*.74);
  sun.intensity*=1.075;
  HEMI.intensity*=1.18;HEMI.color.b=Math.min(1,HEMI.color.b*1.12);
  HEMI.groundColor.setRGB(.31+.12*gold,.405,.54).multiplyScalar(1-.57*night);
  fill.intensity*=.735;
  scene.fog.near=5.5+3.5*clr;
  scene.fog.far=61+49*clr-29*cov.fog;
 }
 function mist(){scene.fog.color.copy(U.aMist.value)}
 return {U,common,sky,ranges,tick,mist,skyColor,rand32}
})();

// Shared lighting for timber, stone, foliage, paths and characters.
// This is a material pass. There is no second render of the scene.
const brush=(()=>{
 const U={...air.U,aRoom:{value:0}};
 const exposure=`
 float fieldLight(vec2 p){
  vec2 s=.119*(p+vec2(-1.54,-.513)*aClock);
  float n=.42*sin(s.x*.75+.71*s.y)+.265*cos(s.y*1.47-.68*s.x)
       +.15*sin(1.82*s.x+1.22*s.y)+.113*cos(s.y*3.16+1.51*s.x);
  return smoothstep(-.435,.035,n);
 }
 `;
 const both=air.common+`
 uniform float aRoom;
 varying vec4 art;
 `;
 const vertex=`
 {
   vec4 w=vec4(transformed,1.);
   #ifdef USE_INSTANCING
     w=instanceMatrix*w;
   #endif
   w=modelMatrix*w;
   vec3 eye=normalize(cameraPosition-w.xyz+vec3(1.e-6));
   vec3 n=normalize(inverseTransformDirection(transformedNormal,viewMatrix));
   float l=dot(n,aBeam);
   #ifdef DOUBLE_SIDED
    l*=sign(dot(n,eye));
   #endif
   float point=smoothstep(.014,.096,l);
   float edge=pow(1.-min(abs(dot(n,eye)),1.),3.);
   float hazeLight=pow(max(0.,dot(aBeam,-eye)),6.);
   art=vec4(fieldLight(w.xz),point,edge*max(l+.34,0.),hazeLight);
 }
 `;
 const paint=`
 #ifdef USE_FOG
 {
  float hAir=min(1.,fogDepth/max(1.,fogFar));
  vec3 pixel=clamp(gl_FragColor.rgb,0.,1.);
  float luma=dot(pixel,vec3(.235,.661,.104));
  float deep=1.-smoothstep(.09,.69,luma);
  float mid=pixel.g-max(pixel.r,pixel.b);
  float light=(.318+.682*aDay)*aClear;
  float plane=art.y;
  vec3 c=pixel;
  // Cool ambient bounce retained on the shade side of an object.
  c=mix(vec3(luma),c,.942);
  c*=mix(vec3(.91,.944,1.014),vec3(1.063,1.047,1.01),plane);
  c+=vec3(.039,.082,.124)*deep*(.275+.725*aDay);
  c+=vec3(.022,.011,.039)*deep*aGold;
  c+=aGlow*min(art.z,.86)*(.051+.093*art.w)*light;
  c+=vec3(.065,.03,.006)*aGold*smoothstep(.38,.92,luma);
  c*=mix(vec3(.665,.779,.895),vec3(1.),1.-(1.-art.x)*light);
  c+=aGlow*art.w*light*(.043+.036*aGold);
  c=mix(c,pixel,aRoom);
  float fogK=smoothstep(fogNear,fogFar,fogDepth);
  vec3 sky=mix(aMist,aCream,art.w*.23);
  sky=mix(sky,mix(aMist,aNear,.112),smoothstep(.68,1.,hAir));
  c=mix(c,sky,clamp(fogK*(.926+.074*(1.-aClear)),0.,1.));
  gl_FragColor.rgb=c;
 }
 #endif
 `;
 const seen=new WeakSet();
 function material(m){
  if(!m||seen.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
  seen.add(m);
  const old=m.onBeforeCompile,key=m.customProgramCacheKey(),leaf=/Leaves|Leaf_Pine/.test(m.name);
  m.onBeforeCompile=function(sh,r){
   old.call(this,sh,r);Object.assign(sh.uniforms,U);
   sh.vertexShader=both+exposure+sh.vertexShader.replace('#include <logdepthbuf_vertex>','#include <logdepthbuf_vertex>\n'+vertex);
   sh.fragmentShader=both+sh.fragmentShader.replace('#include <fog_fragment>',paint);
   if(m.userData.lift){   // 그늘진 벽이 칙칙하지 않게: 낮에만 벽 자기 색으로 살짝 밝혀요
    sh.uniforms.uLift={value:m.userData.lift};
    sh.fragmentShader='uniform float uLift;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.08,1.,.86)*uLift*aDay*(1.-art.y*.8);');
   }
   const tint=leaf?`
    float foliage=max(.0,art.y*.66+.34*art.x);
    diffuseColor.rgb*=mix(vec3(.78,.964,1.06),vec3(1.08,1.055,.858),foliage);
    totalEmissiveRadiance+=diffuseColor.rgb*(.042+.127*art.y+.118*art.z)*aDay*aClear;
   `:'';
   if(leaf)sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+tint);
   // Two broad value groups instead of fully continuous diffuse lighting.
   sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
    reflectedLight.directDiffuse*=mix(1.,.786+.30*art.y,aClear*(1.-aRoom));
    reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.84,.931,1.064),aClear*(1.-art.y)*(1.-aRoom));
   `)
  };
  m.customProgramCacheKey=()=>'open-air'+(leaf?'l':'v')+(m.userData.lift?'L':'')+key;m.needsUpdate=true;
 }
 function survey(root){
  root.traverse(o=>{
   if(o.material){
    if(Array.isArray(o.material))o.material.forEach(material);
    else material(o.material)
   }
  })
 }
 function palette(){
  Object.assign(VL_TINT,{
   gr:['#6aac52','#90b84e','#4c9963','#79b543','#478245'],
   yl:['#acbf4d','#85b845','#b6bd40','#e7c249'],
   au:['#d89b35','#94ba42','#9aba4d','#68b449','#d58538'],
   rd:['#ea6a3b','#e15137','#f08337']
  })
 }
 function tick(){U.aRoom.value=0}
 return {survey,tick,palette,exposure}
})();

// The stream, the pond and the estuary reflect one sky. The crests and the
// wet edge move with different wavelengths, with no reflection render pass.
function paintCurrent(){
 const m=VL.waterMaterial;
 Object.assign(m.uniforms,air.U);
 m.extensions.derivatives=true;
 m.fragmentShader=air.common+air.skyColor+`
 uniform float uTime,uFogN,uFogF;
 uniform sampler2D aSheet;
 // 방위각이 한 바퀴 돌아 만나는 곳에서도 값이 이어지게 (안 그러면 그 자리만 흐린 그림이 읽혀 세로줄이 보여요)
 float lap(float a){float b=fract(a+.5)-.5;return fwidth(a)<=fwidth(b)+.0001?a:b;}
 varying float vE; varying vec3 vW;
 float ripple(vec2 p){
  vec2 grid=floor(p), t=fract(p);t=t*t*(3.-2.*t);
  vec4 P=dot(grid,vec2(127.1,311.7))+vec4(0.,127.1,311.7,438.8);
  P=fract(sin(P)*3574.342);return mix(mix(P.x,P.y,t.x),mix(P.z,P.w,t.x),t.y);
 }
 void main(){
  vec2 p=vW.xz;float time=uTime*.51*aWind;
  vec3 V=normalize(cameraPosition-vW);
  float dist=distance(vW,cameraPosition);
  vec2 dx=normalize(V.xz+vec2(.001));
  vec2 uv=p*vec2(.99,1.39)+vec2(.45*time,.16*time);
  float flow=ripple(uv*.824)*.62+.38*ripple(uv*1.77+vec2(time*.24,-time*.517));
  float twinkle=ripple(p*vec2(3.56,6.8)+vec2(time*.56,-time*.86)+flow*.6);
  float bands=ripple(p*vec2(.97,4.95)+vec2(time*.53,.12*time)-flow*.596);
  vec3 N=normalize(vec3(.127*(flow-.5),1.,.071*(bands-.5)+.048*(twinkle-.5)));
  vec3 R=reflect(-V,N);
  float h=clamp(R.y,0.,1.);
  float sun=max(dot(R,aBeam),0.);
  float fres=pow(1.-clamp(dot(V,N),0.,1.),3.5);
  vec3 cloud=skyTone(h,sun);
  vec4 skyCard=texture2D(aSheet,vec2(lap(atan(R.z,R.x)*.15915494+.498-.00111*aClock),h*(1.-.057*h)));
  cloud=mix(cloud,mix(aPearl,aWhite,skyCard.r),skyCard.a*.34);
  float e=vE+.094*(flow-.52);
  float g=smoothstep(.3,.94,e);
  float day=(.135+.865*aDay);
  vec3 aqua=mix(vec3(.063,.398,.53),vec3(.247,.734,.668),g);
  aqua*=mix(vec3(.42,.78,.95),vec3(1.),aDay);
  aqua=mix(aqua,vec3(.314,.44,.52),aGold*.83);
  aqua+=vec3(.043,.101,.078)*smoothstep(.39,.56,flow);
  aqua=mix(aqua,vec3(.58,.736,.625),smoothstep(.728,.968,e));
  aqua=mix(aqua,aqua*vec3(.631,.81,.884),smoothstep(.52,.65,bands)*.51);
  vec3 col=mix(aqua*day,cloud,clamp(.117+.59*fres+.078*flow+.17*aGold,0.,.86));
  float shine=smoothstep(.785,.806,.46*twinkle+.38*bands+.16*flow);
  float line=(1.-smoothstep(.014,.052,abs(bands-.711)))*smoothstep(.51,.67,flow);
  float glint=smoothstep(.59,.868,twinkle*.38+.62*bands);
  float diff=dot(dx,normalize(-aBeam.xz+vec2(.001)));
  float hit=pow(max(diff,0.),33.)*(.452+.576*sun)*aClear;
  col+=aGlow*(.27*pow(sun,15.)+.49*pow(sun,114.))*aClear;
  col+=mix(aSnow,aGlow,hit)*(.63*shine+.257*line+glint*(.113+hit*1.25))*(.46+.54*day);
  float lace=e+.037*sin(flow*10.53+time*2.);
  col=mix(col,aSnow,(1.-smoothstep(.004,.021,abs(lace-.686)))*.66*smoothstep(.12,.52,bands));
  col=mix(col,aMist,smoothstep(uFogN,uFogF,dist));
  gl_FragColor=vec4(col,(1.-smoothstep(.853,1.,vE))*(.962-.26*g));
 }`;
 m.needsUpdate=true;
}

// The same meshes and tree trunks as the village. Give each spray of
// leaves a broader silhouette, then paint small, overlapping leaflets.
function newLeaf(){
 const rnd=air.rand32(1009);
 const atlas=vlTex(vlCanvas(256,256,c=>{
  const leaf=(x,y,r,a,v)=>{
   c.save();c.translate(x,y);c.rotate(a);
   c.fillStyle='rgb('+[v,v,v].join(',')+')';
   c.beginPath();c.moveTo(-r*.97,0);
   c.bezierCurveTo(-r*.52,-r*.88,r*.59,-r*.63,r,0);
   c.bezierCurveTo(r*.12,r*.54,-r*.34,r*.82,-r*.97,0);
   c.fill();c.restore()
  };
  for(let p=0;p<2;p++)for(let i=0;i<(p?88:48);i++){
   const a=rnd()*TAU,d=Math.sqrt(rnd()),r=p?11+rnd()*13:23+rnd()*16;
   const x=128+81*d*Math.cos(a),y=129+97*d*Math.sin(a);
   leaf(x,y,r,a+rnd()*1.33,(149+(p?78:43)*rnd()+36*(1-y/256))|0)
  }
 }));
 atlas.flipY=false;
 for(let j=1;j<=5;j++){
  const pt=VL.nat['CommonTree_'+j]?.find(t=>t.tint);
  if(!pt)continue;
  const g=pt.geo,p=g.attributes.position,N=g.attributes.normal;
  g.computeBoundingBox();
  const center=g.boundingBox.getCenter(new V());
  for(let i=0;i+3<p.count;i+=4){
   const f=new V();
   for(let l=0;l<4;l++)f.add(new V().fromBufferAttribute(p,i+l));
   f.multiplyScalar(.25);
   const swell=j===4?1.404:1.157;
   const nx=f.x-center.x,nz=f.z-center.z,ny=f.y-center.y;
   const normal=new V(nx*.68,ny*.54+.337,nz*.68).normalize();
   for(let k=i;k<i+4;k++){
    const x=f.x+nx*(swell-1)+(p.getX(k)-f.x)*1.31;
    const z=f.z+nz*(swell-1)+(p.getZ(k)-f.z)*1.31;
    const y=f.y+(p.getY(k)-f.y)*1.163+(j===4?ny*.158-.319:0);
    const v=new V().fromBufferAttribute(N,k);
    const sign=v.dot(normal)<0?-1:1;
    v.multiplyScalar(.52).addScaledVector(normal,sign*.712).normalize();
    p.setXYZ(k,x,y,z);N.setXYZ(k,v.x,v.y,v.z)
   }
  }
  g.computeBoundingBox();g.computeBoundingSphere();
  pt.mat.map=atlas;pt.mat.alphaTest=.422;
 }
}
// Wheat bends at the root. Fences are kept in the original rigid batch.
function wheatWind(group){
 batch(group);
 group.traverse(o=>{
  if(!o.isMesh)return;
  const p=o.geometry.attributes.position;
  const heights=[];
  for(let i=0;i<p.count;i++){
   const x=group.parent.position.x+p.getX(i),z=group.parent.position.z+p.getZ(i);
   heights.push(Math.max(.0,p.getY(i)-terrain(x,z)))
  }
  o.geometry.setAttribute('wheatH',new T.Float32BufferAttribute(heights,1));
  const mat=o.material=o.material.clone();
  mat.onBeforeCompile=sh=>{
   sh.vertexShader='attribute float wheatH;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 p0=(modelMatrix*vec4(position,1.)).xyz;
    float band=sin(p0.x*.74+p0.z*.38-aClock*1.764*aWind+.72*sin(p0.z*.39));
    transformed.xz+=vec2(.154,.042)*wheatH*wheatH*(.71+.625*band+.22*cos(aClock*2.17+p0.z*1.21));
    transformed.y-=.047*band*wheatH*wheatH;
   `);
  };
  mat.customProgramCacheKey=()=>'wheat-gust-1'
 });
 group.userData.keep=true
}

// A stable grid of roots around the player. Heights, no-plant areas, and
// footpaths come from the same two survey maps used by the main ground.
const meadow=(()=>{
 let town,flakes;
 const vtx=air.common+brush.exposure+`
 attribute vec3 aOff;attribute vec4 aP;
 uniform float uTime,uR,uMap,uSnow,uWet,aBorough,uPoolK;uniform sampler2D uPoolT;
 uniform vec2 uCenter;uniform vec3 uPlayer;
 uniform sampler2D uMask;
 varying vec3 grassInk;
 void main(){
  vec2 delta=mod(aOff.xz-uCenter+uR,2.*uR)-uR;
  vec2 root=uCenter+delta;
  vec2 uv=vec2(.5+root.x/uMap,.5-root.y/uMap);
  vec4 code=texture2D(uMask,uv);
  float fade=1.-smoothstep(uR*.701,uR,max(abs(delta.x),abs(delta.y)));
  float field=smoothstep(.23,.84,code.r),good=smoothstep(.104,.32,code.r);
  vec2 q=root;
  float patchK=sin(q.x*.321+1.64*sin(q.y*.413))*.33+cos(q.y*.704+q.x*.259)*.28+sin(q.y*1.155-q.x*.68)*.16;
  float groupK=smoothstep(-.43,.59,patchK);
  float m=code.g*.56+.44;
  float height=mix(.229+.131*groupK,.382+.339*groupK,field)*aP.y;
  float cam=smoothstep(.59,2.97,length(root-cameraPosition.xz)+.25*max(0.,cameraPosition.y-(code.b*17.-4.)));
  float valid=good*fade*cam*(1.-.44*uSnow);
  valid*=mix(.53+.47*groupK,1.,field);
  float seed=aP.w;
  float a=aP.x,C=cos(a),S=sin(a);
  #ifdef FLORETS
    float bed=smoothstep(-.075,.335,patchK+.145*sin(q.x*1.512+q.y*.33));
    valid*=bed*mix(.791,1.,field);
    height=height*1.4+.139;
  #endif
  if(valid<.01||any(greaterThan(abs(uv-.5),vec2(.497)))){
   gl_Position=vec4(2.,2.,2.,1.);grassInk=vec3(0.);return;
  }
  float foot=code.b*17.-4.;
  vec2 dist=root-uPlayer.xz;
  float range=length(dist);
  float pass=(1.-smoothstep(.04,.926,range))*field;
  float f0=.64*q.x+.32*q.y+.62*sin(q.y*.539)-uTime*1.764*aWind;
  float stroke=(.5+.5*sin(f0));
  float puff=stroke*stroke*stroke;
  float ripple=sin(dot(q,vec2(1.27,-.583))-uTime*3.3*aWind);
  float push=.133+.552*puff+.106*ripple+.058*sin(a*14.+uTime*2.37);
  float y=position.y;
  vec2 skew=vec2(.965,.296)*(push*aWind)+vec2(-S,C)*.377;
  skew+=pass*dist/max(.02,range)*.849;
  float bend=y*y;
  float L=height*valid;
  vec3 base=vec3(root.x,foot-(.029+.013*field),root.y);
  vec3 pos=base;
  pos.y+=y*L*(1.-.21*push-.17*pass);
  pos.xz+=skew*(bend*L*.816);
  #ifdef FLORETS
   pos.xz+=vec2(C*position.x-S*position.z,S*position.x+C*position.z)*valid*(.67+seed*.57);
  #else
   pos.xz+=vec2(C,S)*position.x*aP.z*(2.19+field*.233)*valid;
  #endif
  float spot=fieldLight(q);
  float burn=smoothstep(-.33,.41,sin(q.x*.196+.46*cos(q.y*.23))*cos(q.y*.309));
  float tone=mix(.33,.674,groupK)+.22*burn+(.498-seed)*.777;
  vec3 stalk=mix(vec3(.162,.399,.255),vec3(.293,.547,.242),tone);
  vec3 head=mix(vec3(.38,.727,.346),vec3(.754,.86,.355),smoothstep(.11,.814,tone));
  head=mix(head,vec3(.926,.895,.457),.64*smoothstep(.84,1.,tone));
  float w=mix(.2,.94,smoothstep(-.28,1.,y));
  vec3 c=mix(stalk,head,w);
  c+=vec3(.128,.12,.088)*puff*w;
  c+=vec3(.094,.081,.067)*smoothstep(.69,.98,y);
  float facing=max(0.,dot(normalize(base-cameraPosition),aBeam));
  c+=pow(facing,4.6)*aGlow*(.035+.24*w)*aClear;
  #ifdef FLORETS
   if(y>.755){
    c=vec3(.97,.882,.526);
    if(seed<.72){
     c=seed<.13?vec3(1.,.67,.476):seed<.34?vec3(.689,.754,1.):vec3(.997,1.,.916);
     if(y>1.025)c=vec3(1.,.716,.216);
    }
    c*=.95+.13*C;
   }
  #endif
  c=mix(c,vec3(.96,.945,.938),uSnow*(.53+.32*w));
  vec3 lit=uPoolK>.001?c*vec3(1.,.7,.34)*texture2D(uPoolT,uv).r*uPoolK*.85:vec3(0.);
  c*=mix(vec3(.225,.338,.611),vec3(1.),aDay);
  c=mix(c,c*vec3(1.441,.971,.597)+vec3(.135,.048,.067),aGold);
  c*=mix(vec3(.54,.715,.803),vec3(1.),.96*spot+.04);
  c*=mix(vec3(.823,.903,1.067),vec3(1.),aClear);
  c*=m*(1.-.16*uWet);
  c+=lit;
  c=mix(c,aMist,smoothstep(9.,mix(47.,109.,aClear),distance(pos,cameraPosition)));
  grassInk=c;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`;
 const frag=`varying vec3 grassInk;void main(){gl_FragColor=vec4(grassInk,1.);}`;
 function plant(){
  const blade=VL.grass,g=blade.geometry,m=blade.material;
  Object.assign(m.uniforms,air.U,{aBorough:{value:0}});
  m.vertexShader=vtx;m.fragmentShader=frag;
  town=VL.U.uMask.value;
  // Use a low-discrepancy sequence for short draw distances as well as long.
  const rng=air.rand32(4297),off=g.attributes.aOff;
  for(let i=0;i<off.count;i++){
   off.setXYZ(i,((.754877666*i)%1-.5)*42+.39*rng(),0,((.569840291*i)%1-.5)*42+.39*rng())
  }
  horizon.add(blade);
  const p=[],tri=(a,b,d)=>p.push(...a,...b,...d);
  tri([-.017,0,0],[.017,0,0],[0,1.04,0]);
  tri([0,0,-.015],[0,0,.015],[0,1.04,0]);
  for(let j=0;j<5;j++){
   const a=j*TAU/5;
   const petal=(r,theta,h)=>[Math.cos(theta)*r,h,Math.sin(theta)*r];
   const l=petal(.073,a-.376,.984),r=petal(.073,a+.376,.984);
   tri(l,r,[0,.892,0]);tri(l,r,petal(.089,a,1.019))
  }
  for(let j=0;j<4;j++){
   const a=j*PI/2;
   tri([.032*Math.cos(a),.933,.032*Math.sin(a)],[-.032*Math.sin(a),.933,.032*Math.cos(a)],[0,1.057,0])
  }
  const fl=new T.InstancedBufferGeometry();fl.setIndex(Array.from({length:p.length/3},(_,j)=>j));
  fl.setAttribute('position',new T.Float32BufferAttribute(p,3));
  fl.setAttribute('aOff',g.attributes.aOff);fl.setAttribute('aP',g.attributes.aP);
  const fm=new T.ShaderMaterial({uniforms:m.uniforms,side:T.DoubleSide,vertexShader:'#define FLORETS\n'+vtx,fragmentShader:frag});
  flakes=new T.Mesh(fl,fm);flakes.frustumCulled=false;horizon.add(flakes)
 }
 function tick(){
  const map=town;
  VL.U.uMask.value=map;VL.U.uMap.value=map.span||VL_MAP;

  const b=VL.grass;
  b.visible=!ctl.view;flakes.visible=b.visible&&settings.detail!==0;
  flakes.geometry.instanceCount=settings.detail===2?2048:1420;
  if(Math.abs(P.x-3)<6.3&&Math.abs(P.z-6)<8.7&&P.z<12&&settings.detail<2){
   flakes.visible=false
  }
 }
 return {plant,tick}
})();

// Small wind indicators in world coordinates. One flock glides above
// the channel and the other two circle over the fields and the old square.
const breeze=(()=>{
 const U={...air.U,aAt:{value:new V()},aHome:{value:0}};
 let wings,dust,whips;
 function form(p,keys,v,f,alpha=false,points=false){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('aTag',new T.Float32BufferAttribute(keys,4));
  const m=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:alpha,depthWrite:!alpha,
   vertexShader:air.common+`
    uniform vec3 aAt; uniform float aHome; attribute vec4 aTag; varying vec4 pigment; `+v,
   fragmentShader:`varying vec4 pigment;`+f});
  const o=points?new T.Points(g,m):new T.Mesh(g,m);o.frustumCulled=false;
  if(alpha)o.renderOrder=7;
  horizon.add(o);return o
 }
 function add(){
  const rnd=air.rand32(71902);
  let p=[],key=[];
  for(let k=0;k<5;k++){
   for(let i=0;i<(k%2?5:4);i++){
    const seed=i*.658+TAU*rnd(),l=i%2===0?1:-1;
    const tri=(a,b,c)=>{
     p.push(...a,...b,...c);
     for(let h=0;h<3;h++)key.push(k,l*Math.ceil(i/2),i,seed)
    };
    for(const sign of [-1,1]){
     const a=[0,0,.293],b=[.348*sign,.123,.06],c=[.805*sign,.023,-.209],d=[.382*sign,.027,-.14],e=[0,0,-.146];
     tri(a,b,e);tri(e,b,d);tri(b,c,d);
     tri([-.094,0,-.31],[.064,.105,.062],[0,-.038,.321])
    }
   }
  }
  wings=form(p,key,`void main(){
    float i=aTag.x,id=aTag.z,phase=aTag.w;
    float a=aClock*(.082+.004*i)+1.31*i+.72-id*.054;
    vec2 tangent=vec2(-sin(a),cos(a));
    vec2 side=vec2(tangent.y,-tangent.x);
    vec2 roost= i<.5?vec2(23.,61.):i<1.5?vec2(-48.,-56.):i<2.5?vec2(42.,-11.):i<3.5?vec2(-47.,24.):vec2(72.,-74.);
    if(aHome>.5)roost=vec2(0.);
    vec2 a2=roost+(28.+i*1.757+aTag.y*2.26)*side;
    float height=17.43+2.4*cos(.5*a+phase)+1.06*id+i*.848;
    vec3 base=vec3(a2.x,height,a2.y);
    float stroke=.214+.414*sin(aClock*5.46+phase)*smoothstep(-.18,.5,sin(aClock*1.45+phase));
    float lift=stroke*abs(position.x)+position.y+.21*position.x*sin(phase+a);
    base.xz+=side*position.x+tangent*position.z;base.y+=lift;
    float d=length(base-cameraPosition);
    float hue=.197+.118*step(.05,lift);
    vec3 plumage=mix(vec3(.092,.126,.177),aGlow,hue*step(.03,lift));
    pigment=vec4(mix(plumage,aMist,smoothstep(21.,119.,d)),1.-smoothstep(81.,112.,d));
    gl_Position=projectionMatrix*viewMatrix*vec4(base,1.);
    if(d>112.||(aHome>.5&&i>1.))gl_Position=vec4(2.,2.,2.,1.);
   }`,`void main(){gl_FragColor=pigment;}`,true);
  p=[];key=[];
  for(let j=0;j<316;j++){
   p.push(32*rnd(),9*rnd(),32*rnd());key.push(rnd(),rnd(),rnd(),rnd())
  }
  dust=form(p,key,`void main(){
   float sec=aClock*(.466+.513*aTag.x),q=aTag.z*6.28;
   vec3 r=vec3(.9*sec*aWind,.069*sec+sin(sec+q)*.364,sec*.295+.19*sin(sec+q));
   vec3 space=vec3(32.,9.,32.);
   vec3 world=mod(position+r-aAt+space*.5,space)-space*.5+aAt;world.y+=2.8;
   float D=length(cameraPosition-world);
   float visibility=smoothstep(2.,4.5,D)*(1.-smoothstep(11.,16.,D))*(1.-smoothstep(2.98,4.5,abs(world.y-2.8-aAt.y)));
   float pulse=.55+.45*sin(q+2.6*sec);
   vec3 cream=mix(vec3(1.,.898,.45),vec3(1.,.993,.86),aDay);
   pigment=vec4(cream,visibility*clamp(.14+.66*pulse+.242*aStar,0.,1.));
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   gl_PointSize=clamp((20.+9.*aTag.w+15.*aStar)/D,1.,6.7);
  }`,`void main(){
   vec2 p=gl_PointCoord-.5;
   gl_FragColor=vec4(pigment.rgb,pigment.a*(1.-smoothstep(.047,.245,dot(p,p))));
  }`,true,true);
  p=[];key=[];
  // Smooth tapered wisps in short-lived groups above the grass.
  for(let j=0;j<21;j++){
   const phase=rnd(),x=35*rnd()-17.5,y=.69+rnd()*2.41,z=rnd()*36.-18.;
   for(let k=0;k<19;k++){
    for(let [t,v] of [[0,1],[1,-1],[0,-1],[0,1],[1,1],[1,-1]]){
     p.push((k+t)/19,v,j); key.push(phase,x,y,z)
    }
   }
  }
  whips=form(p,key,`void main(){
   float t=aClock*(.089+.063*aTag.x)*aWind+aTag.x;
   float f=fract(t)*3.2;
   float u=position.x;
   vec2 size=vec2(41.,38.);
   vec2 base=mod(aTag.yw+floor(t)*vec2(6.17,10.58)-aAt.xz+size*.5,size)-size*.5+aAt.xz;
   float lengthK=(u-.49)*9.+f*18.9-9.4;
   vec2 wind=normalize(vec2(1.,.326));
   vec2 p=base+wind*lengthK;
   float wave=sin(lengthK*.491-aClock*2.18+aTag.w);
   float y=aAt.y+aTag.z+wave*.116+.24*sin(.8*lengthK);
   y+=position.y*sin(u*3.14159)*.024;
   vec3 q=vec3(p.x,y,p.y);
   float d=distance(q,cameraPosition);
   float opacity=sin(u*3.14159)*smoothstep(.02,.29,f)*(1.-smoothstep(.68,1.,f));
   opacity*=smoothstep(3.,8.,d)*(1.-smoothstep(16.,23.,d));
   pigment=vec4(mix(aWhite,aCream,.43),.35*opacity);
   gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
  }`,`void main(){gl_FragColor=pigment;}`,true)
 }
 function move(){
  const display=!ctl.view,detail=settings.detail;
  U.aHome.value=0;
  U.aAt.value.copy(pivot.position);
  wings.visible=display&&VL_ST.star<.21&&air.U.aClear.value>.63;
  dust.visible=display&&detail!==0&&air.U.aClear.value>.62;
  whips.visible=display&&detail!==0&&VL_ST.star<.3&&air.U.aClear.value>.63
 }
 return {add,move}
})();

// One coordinate system for ground, walking, water, the compass and vegetation.
const RADIUS=120, plaza={x:3,z:6}, origin={x:3,z:17.9};
const heading=(x,z)=>Math.atan2(x,z);
// 안내 문구: 폰 · 태블릿에는 자판이 없으니 누르는 곳으로 알려 줘요
const TOUCH=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})(),how=(keys,touch)=>TOUCH?touch:keys;
const flatDist=(x,z,u,v)=>Math.hypot(x-u,z-v);
const smooth=(x,a,b)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const riverZ=x=>63+3.35*Math.cos(x*.065)+1.8*Math.sin(x*.119);
const riverW=x=>5.38+5.12*Math.exp(-((x-24)**2/460))+1.41*Math.sin(x*.072)**2;
const riverEdge=(x,z)=>Math.abs(z-riverZ(x))-riverW(x);
const bridges=[-49,3,53];
const bridgeAt=(x,z)=>z>42&&z<84&&bridges.some(v=>Math.abs(x-v)<=2.18&&Math.abs(z-riverZ(v))<14);

// Gentle valley floor. The academic garden is on a broad bench below the wooded ridge.
// Heights here feed the ground mesh, foot contacts, pavement, planting, water and atlas.
const campus={x:0,z:-86,front:-65,court:-71.5,h:2.08};
const streamCrossings=[[23,-63,4.25,1.65,.32],[25,-12,3.30,1.45,.218]];
const sq=v=>v*v;
const mix=(a,b,t)=>a+(b-a)*t;
function grade(s,start,end,easing=.2){
 const t=clamp((s-start)/(end-start),0,1),e=easing;
 return (t<e?t*t/(2*e):t>1-e?1-e-sq(1-t)/(2*e):t-e*.5)/(1-e)
}
const academySlope=d=>campus.h*grade(d,25,64,.18);
const academyAxis=z=>3-3*smooth(-z,41,65)+1.12*sq(Math.sin(PI*clamp((-z-41)/24,0,1)));
function creekX(z){
 const d=-z;
 if(d<12)return 25+5.2*smooth(-d,-12,-6);
 if(d<31)return 25-2*smooth(d,14,29);
 if(d<63)return 23+2.83*sq(Math.sin((d-31)*PI/32))-.97*Math.sin((d-31)*TAU/32);
 return 23+3.16*sq(Math.sin(PI*clamp((d-65)/23,0,1)))+3.66*smooth(d,88,101);
}
const creekWidth=z=>.94+.49*smooth(-z,17,40)+.12*Math.cos(.42*z)+.12*Math.sin(.84*z)+1.41*Math.exp(-sq((z+91)/3.74));
const creekWater=z=>.05+.16*grade(-z,9,31)+1.58*grade(-z,24,68)+.26*grade(-z,66,84)+.58*smooth(-z,80,88)+1.98*grade(-z,92,100,.3);
function inStream(x,z,pad=0){
 return z<-6.8&&z>-101.3&&x>15&&x<35&&Math.abs(x-creekX(z))<creekWidth(z)+pad
}
const bridgeOfCreek=(x,z)=>streamCrossings.find(([a,b,r,w])=>Math.abs(x-a)<=r&&Math.abs(z-b)<w);
const creekDeck=(x,b)=>creekWater(b[1])+(b[1]<-30?.43:.22)+b[4]*sq(Math.cos(PI*.5*clamp((x-b[0])/b[2],-1,1)));
// Vary contour lines and hill shoulders without adding high frequency noise to roads.
const mound=(x,z,cx,cz,wx,wz)=>Math.exp(-sq((x-cx)/wx)-sq((z-cz)/wz));
// Give the lookout a graded path. Sample the same line that feeds the atlas
// and adjust the ground only in the corridor, blending back at the shoulders.
function roadSamples(p,step=.84){
 const spline=new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,z,0)),false,"centripetal");
 return spline.getSpacedPoints(Math.max(5,Math.ceil(spline.getLength()/step))).map(q=>[q.x,q.y])
}
const wayUp=roadSamples(lookoutTrail,.36);
function shoulderGrade(x,z,height){
 if(x<36||x>76||z<82||z>110)return height;
 let best=42.25,progress=-1;
 for(let i=1;i<wayUp.length;i++){
  const [u,v]=wayUp[i-1],dx=wayUp[i][0]-u,dz=wayUp[i][1]-v;
  const f=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1);
  const d=sq(x-u-f*dx)+sq(z-v-f*dz);
  if(d<best){best=d;progress=(i-1+f)/(wayUp.length-1)}
 }
 if(progress<0)return height;
 let h=.41+8.27*grade(progress,0,1,.124);
 const k=(1-smooth(Math.sqrt(best),1.62,6.5))*smooth(progress,0,.075);
 return mix(height,h,k)
}

function rawHeight(x,z){
 const d=-z,abs=Math.abs(x);
 const knolls=1.14*Math.sin(.095*x+.069*z)+1.38*Math.sin(.085*z-.064*x+1.13)+.67*Math.cos(.135*x-.14*z)+.28*Math.sin(x*.28+z*.17);
 const hills=.54*Math.sin(.31*z+.14*x)+.29*Math.sin(x*.65-z*.31)+.19*Math.sin(.78*z+.64*x);
 const yFarm=2.28*grade(d,34,63,.23);
 let h=0;
 if(d>21){
  const field=smooth(-x,8,37),east=smooth(x,9,51);
  const lawn=academySlope(d);
  const farm=yFarm+smooth(d,43,62)*(.31*Math.sin(.129*x+.08*z)+.095*knolls);
  h=mix(lawn,farm,field)*(1-east)+east*2.16*grade(d,40,74);
  h+=smooth(d,43,71)*smooth(abs,7,24)*(.18*knolls+.063*hills);
  // Soft green shoulders beside the approach.
  h+=.58*mound(x,z,-8,-58,6,6)+.79*mound(x,z,13,-55,6,7);
  h+=4.24*mound(x,z,45,-77,20,13)*smooth(d,57,77);
  h+=3.61*mound(x,z,-44,-94,28,16)*smooth(d,74,97);
  h+=smooth(d+2.4*Math.sin(x*.102),84,112)*(5.27+knolls+.96*hills);
  h+=smooth(d,94,119)*2.76*(.69+.31*Math.cos(.19*x));
  h+=smooth(d,40,52)*smooth(x,33,42)*(1-smooth(x,64,86))*2.9*mound(x,z,55,-49,12,10);
  h*=1-smooth(x,79,96)*.89;
  if(abs<21&&d>53){
   const l=Math.max(abs-13.2,65-d,d-93);
   h=mix(campus.h,h,smooth(l,0,7.2));
  }
  if(d<=65)h=mix(lawn,h,smooth(Math.abs(x-academyAxis(z)),3.5,7.1));
  if(Math.abs(x+53)<13&&Math.abs(d-67)<14)h=mix(2.28,h,smooth(Math.hypot(x+53,d-67),5,11));
  // Independent level pads under the northern pairs of houses.
  if(d<52&&d>21){
   for(const cx of [-9,15,-59,-39,-65])if(Math.abs(x-cx)<8){
    const row=cx===-9||cx===15?[29,41]:cx===-59?[34]:cx===-39?[35]:[21];
    for(const cz of row){
     const e=Math.max(Math.abs(x-cx)-3.84,Math.abs(d-cz)-4.58);
     const H=cx===-9||cx===15?academySlope(cz):0;
     h=mix(H,h,smooth(e,0,2.74));
    }
   }
  }
 }
 // Low ground under the eastern gate. The gate is framed by two spurs, with an open pass between.
 if(x>56){
  const gap=1-smooth(Math.abs(z-6),6.5,21);
  h+=grade(x,78,86,.1)*.69*gap*(1-smooth(d,20,36));
  h+=(1-gap)*smooth(x,78,104)*(3.89+.63*knolls+.52*hills);
  h+=smooth(x,98,122)*(5.73+.89*knolls+.83*hills);
  h+=2.36*mound(x,z,82,-61,14,14)*smooth(d,37,64);
  h*=1-smooth(z,26,53);
 }
 if(x<-82)h+=smooth(-x,99,123)*(6.46+.81*knolls+.67*hills);
 if(z>25){
  const e=riverEdge(x,z);
  // Keep the three bridge landings, the quay and the river floodplain continuous.
  h+=smooth(z,28,44)*smooth(abs,58,94)*(.46*knolls+.25*hills+.66);
  h+=smooth(z,91,115)*(3.85+.83*knolls+.73*hills)*smooth(Math.hypot(x+20,z-96),12,22);
  h+=smooth(z,103,124)*(3.49+.65*knolls);
  // A grassy overlook. A longer spur in the south carries the path
  // while the riverward face falls away. Keep the lower road level.
  const top=smooth(z+.082*(x-60)+.542*Math.sin(x*.48),73.5,91.46);
  const crest=smooth(x+1.9*Math.sin(z*.356)+.132*(z-92),48.28,65.2);
  const shoulder=smooth(x,51.43,67.7)*smooth(z,77.2,93.74);
  h+=((crest*top*.49+shoulder*.51)*(9.06+.46*Math.sin(x*.182+z*.123))+
      1.12*mound(x,z,59,93.85,11,8)*top)*(1.-smooth(x,72.14,98.4));
  if(x>17&&x<53&&z>66)h+=1.08*(1-smooth(Math.hypot(x-37,(z-80)*1.18),4.3,16));
  h*=smooth(e,1.28,7.2);
  // An inlet under the waterwheel lets the paddles meet the water.
  const cut=2.56*mound(x,z,-17,55.6,3.11,3.45);
  const shore=e-cut+.13*Math.cos(x*.83)+.1*Math.sin(x*.42+z*.68);
  h+= -2.26+2.26*smooth(shore,-3.62,2.36);
  if(Math.abs(x+17)<10&&Math.abs(z-50)<8){
   h*=smooth(Math.max(Math.abs(x+17)-4.78,Math.abs(z-50)-3),0,1.25);
   h=Math.min(h,-.89*mound(x,z,-17,55.08,3.5,1.13)*smooth(z,53,54));
  }
  if(Math.abs(x+63)<16)h*=smooth(Math.max(Math.abs(x+63)-7.4,Math.abs(z-37)-6),0,6.2);
  if(x>31&&x<43&&z>74&&z<86)h=mix(1.08,h,smooth(Math.hypot(x-37,z-80),3.74,5.86));
 }
 if(x>=16&&x<=35&&z<-6&&z>-107){
  const off=Math.abs(x-creekX(z)),r=creekWidth(z);
  const profile=creekWater(z)-.39+.6*smooth(off,r-1,r+.62);
  const influence=(1-smooth(off,r+.15,r+3.55))*smooth(-z,6,9.8)*(1-smooth(-z,100.35,105));
  h=mix(h,profile,influence);
  for(const b of streamCrossings){
   const [X,Z,w]=b;
   if(Math.abs(z-Z)<5.5&&Math.abs(x-X)<w+3){
    const weight=(1-smooth(Math.abs(z-Z),1.75,4.14))*(1-smooth(Math.abs(x-X),w+.24,w+2.69))*smooth(Math.abs(x-X),r+.27,w-.17);
    h=mix(h,creekDeck(X+w,b)-.006,weight);
   }
  }
 }
 if(Math.abs(x-21.8)<6.5&&z>-13&&z<3)h*=smooth(Math.max(Math.abs(x-21.8)-4,Math.abs(z+4)-3.38),0,1.8);
 if(x>22&&x<39&&z>-15&&z<1){
  const a=x-VL_POND.x,b=z-VL_POND.z,r=Math.hypot(a,b)-vlPondR(Math.atan2(b,a));
  h=Math.min(h,.002+.26*smooth(r,.035,1.24))
 }
 return clamp(shoulderGrade(x,z,h),-3.81,12.94)
}
// A denser grid is only needed at the stream and bank. Interpolate the same
// triangle as the renderer for walking, foundations and grass instead of a second height function.
function reliefAxis(lo,hi,horiz){
 const a=[];
 for(let p=lo;p<hi;){
  a.push(p);
  if(horiz&&p>=40&&p<=70||!horiz&&p>=86&&p<=104)p+=1;
  else if(horiz)p+=(p>=16&&p<36?.5:2);
  else p+=p>=-104&&p<-6?(p>=-16?.5:1):p>=44&&p<82?1:2
 }
 a.push(hi);
 const column=new Uint16Array((hi-lo)*2+1);
 let j=0;
 for(let i=0;i<column.length;i++){
  while(j<a.length-2&&a[j+1]<=lo+i*.5)j++;
  column[i]=j;
 }
 return {a,column};
}
const hx=reliefAxis(-142,142,true),hz=reliefAxis(-142,142,false),nx=hx.a.length,nz=hz.a.length;
const relief=new Float32Array(nx*nz);
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)relief[j*nx+i]=rawHeight(hx.a[i],hz.a[j]);
function terrain(x,z){
 const ix=hx.column[clamp(Math.floor((x+142)*2),0,568)],iz=hz.column[clamp(Math.floor((z+142)*2),0,568)];
 const u=clamp((x-hx.a[ix])/(hx.a[ix+1]-hx.a[ix]),0,1),v=clamp((z-hz.a[iz])/(hz.a[iz+1]-hz.a[iz]),0,1),k=iz*nx+ix;
 return u+v<1?relief[k]*(1-u-v)+relief[k+1]*u+relief[k+nx]*v:relief[k+nx+1]*(u+v-1)+relief[k+1]*(1-v)+relief[k+nx]*(1-u);
}
const riverDeck=s=>.025+1.14*sq(Math.cos(PI*.5*s));
function groundY(x,z){

 if(bridgeAt(x,z)){const s=clamp((z-riverZ(bridges.find(v=>Math.abs(x-v)<=2.18)))/14,-1,1);return riverDeck(s)}
 if(x>16&&x<32&&z<0){const b=bridgeOfCreek(x,z);if(b)return creekDeck(x,b)+.019}
 if(x>14.9&&x<29.1&&z>=44.54&&z<54.5)return mix(.025,.147,smooth(z,44.54,45.85));
 return terrain(x,z)+.025;
}
const heightChannel=(i,s)=>Math.round(15*(4+terrain(((i%s+.5)/s-.5)*VL_MAP,((Math.floor(i/s)+.5)/s-.5)*VL_MAP)));
function rollingGround(){
 const g=new T.PlaneGeometry(VL_MAP,VL_MAP,nx-1,nz-1),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=hx.a[i%nx],z=hz.a[Math.floor(i/nx)];
  p.setXYZ(i,x,-z,relief[i]);g.attributes.uv.setXY(i,x/VL_MAP+.5,.5-z/VL_MAP);
 }
 g.computeVertexNormals();
 const biome=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=-p.getY(i),h=p.getZ(i),slope=1-g.attributes.normal.getZ(i);
  const bank=1-smooth(Math.abs(riverEdge(x,z)),.35,2.65);
  const moisture=1-smooth(Math.abs(x-creekX(z))-creekWidth(z),1.35,4.3);
  const forestBand=smooth(h+Math.sin(x*.34+z*.17),2.4,6);
  const variation=Math.sin(.22*x+.15*z)*.31+Math.sin(.46*x-.55*z)*.18+.5;
  const reveal=smooth(slope,.029,.112)*smooth(h,.2,3.15);
  biome.push(Math.max(bank,moisture*smooth(-z,8,26)),forestBand,reveal,variation)
 }
 g.setAttribute('reliefColor',new T.Float32BufferAttribute(biome,4));return g;
}

function rectWall(x,z,w,d,a=0,h=8,r=0){
 const b={x,z,w:w/2,d:d/2,a,h,r,c:Math.cos(a),s:Math.sin(a),y:terrain(x,z)};
 const span=Math.hypot(w/2,d/2)+.85;
 for(let j=Math.floor((x-span)/8);j<=Math.floor((x+span)/8);j++)
  for(let k=Math.floor((z-span)/8);k<=Math.floor((z+span)/8);k++){
   const key=j*1000+k;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(b)
  }
 boundaries.push(b);
}
const circleWall=(x,z,r,h=2.2)=>rectWall(x,z,r*2,r*2,0,h,r);
function obstruction(x,z,pad,eye=-99){

 for(const b of cells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]){
  if(b.overhang&&(eye===-99||eye<b.overhang+b.y))continue;
  const u=x-b.x,v=z-b.z;if(eye>b.h+b.y+.13)continue;
  if(b.r?(u*u+v*v<(b.r+pad)**2):Math.abs(b.c*u-b.s*v)<b.w+pad&&Math.abs(b.s*u+b.c*v)<b.d+pad)return true;
 }
 return false;
}
/* ---------- 지붕 높이 지도: 점프 · 벽 타기에 써요 ----------
   마을을 위에서 똑바로 내려다보며 건물 · 소품의 높이를 한 번 재 둬요 (0.15m 간격). 나무 · 풀 · 물 · 움직이는 것과 줄에 매단 얇은 장식은 빼요 */
const ROOF_N=1600,ROOF_S=240/ROOF_N;
let roofs=null,roofTry=0;
function roofScan(){
 if(roofs||roofTry>3)return roofs;
 roofTry++;let got=0;
 const N=ROOF_N/2,rt=new T.WebGLRenderTarget(N,N,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,format:T.RGBAFormat});
 const cam=new T.OrthographicCamera(-60,60,60,-60,1,71),mat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,blending:T.NoBlending});
 const px=new Uint8Array(N*N*4),H=new Int16Array(ROOF_N*ROOF_N).fill(-9900),keep=[],proxies=new Set(zones.map(z=>z.proxy).filter(Boolean)),styles=new Map(zones.map(z=>[z.g,z.style]));
 const set=(o,v)=>{keep.push(o,o.visible,o.frustumCulled);o.visible=v};
 const see=o=>{
  if(o.isLight)return;
  const style=styles.get(o),off=o.userData.keep||proxies.has(o)||o.isSprite||o.isPoints||o.isLine||style!=null&&style!==room;
  if(off){set(o,false);return}
  if(o.isMesh){
   const m=Array.isArray(o.material)?o.material[0]:o.material;
   if(o.userData.natc||o.isInstancedMesh||!m||m.transparent||m.isShaderMaterial||o.userData.noRoof){set(o,false);return}
  }
  set(o,true);if(o.isInstancedMesh)o.frustumCulled=false;o.children.forEach(see)
 };
 const old={rt:renderer.getRenderTarget(),bg:scene.background,om:scene.overrideMaterial,nu:renderer.shadowMap.needsUpdate,au:renderer.shadowMap.autoUpdate,al:renderer.getClearAlpha(),col:new T.Color()};renderer.getClearColor(old.col);
 try{
  scene.children.forEach(o=>{if(o!==VL.root&&!o.isLight)set(o,false)});see(VL.root);
  scene.background=null;scene.overrideMaterial=mat;renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false;renderer.setClearColor(0xffffff,1);cam.up.set(0,0,-1);
  for(let tz=0;tz<2;tz++)for(let tx=0;tx<2;tx++){
   const cx=tx*120-60,cz=tz*120-60;cam.position.set(cx,60,cz);cam.lookAt(cx,0,cz);cam.updateMatrixWorld(true);
   renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,N,N,px);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=(j*N+i)*4,d=(px[k]/16777216+px[k+1]/65536+px[k+2]/256+px[k+3])/256;
    if(d<.995){got++;H[(tz*N+N-1-j)*ROOF_N+tx*N+i]=Math.round((59-d*70)*100)}
   }
  }
 }finally{
  for(let i=0;i<keep.length;i+=3){keep[i].visible=keep[i+1];keep[i].frustumCulled=keep[i+2]}
  scene.background=old.bg;scene.overrideMaterial=old.om;renderer.setRenderTarget(old.rt);renderer.setClearColor(old.col,old.al);renderer.shadowMap.needsUpdate=old.nu;renderer.shadowMap.autoUpdate=old.au;rt.dispose();mat.dispose()
 }
 if(got<9000)return null;   // 아직 그릴 수 없었어요 (그래픽 카드가 바쁠 때) → 다음에 다시 재요
 // 얇은 것 지우기: 둘레 3칸의 가장 낮은 값 → 다시 가장 높은 값 (두께 0.45m가 안 되는 줄 · 장대는 사라져요)
 const M=ROOF_N,B=new Int16Array(H.length),pass=(a,b,step,low)=>{for(let i=M;i<a.length-M;i++){const u=a[i-step],v=a[i],w=a[i+step];b[i]=low?(u<v?(u<w?u:w):(v<w?v:w)):(u>v?(u>w?u:w):(v>w?v:w))}};
 pass(H,B,1,true);pass(B,H,M,true);pass(H,B,1,false);pass(B,H,M,false);
 return roofs=H
}
function roofAt(x,z){
 if(!roofs)return -99;
 const i=Math.floor((x+120)/ROOF_S),j=Math.floor((z+120)/ROOF_S);
 return i<0||j<0||i>=ROOF_N||j>=ROOF_N?-99:roofs[j*ROOF_N+i]/100
}
const folkSpots=[];   // 주민이 서 있는 자리 {x,z,r} (마을을 다 지은 뒤에 채워요)
function busyAt(x,z,r=.316){
 for(const f of folkSpots)if((x-f.x)**2+(z-f.z)**2<(f.r+r)**2)return true;
 return x*x+z*z>RADIUS**2||obstruction(x,z,r)||vlInPond(x,z,r+.1)||
  (z>44&&riverEdge(x,z)<1.47&&!bridgeAt(x,z)&&!(x>15.3&&x<28.7&&z<54.2))||
  (x>16&&x<36&&z<-6.8&&inStream(x,z,r+.18)&&!bridgeOfCreek(x,z));
}
const roads=[],gardens=[],patches=squares,forest=[],nature=new Map();
const boundaries=[],cells=new Map(),lots=[],zones=[],updates=[],markerList=[];
function attachRoad(data,kind){
 for(const [w,p] of data){
  roads.push([w,roadSamples(p),kind]);
 }
}
attachRoad(boulevard,'main');attachRoad(lanesPlan,'lane');attachRoad(trails,'trail');
const crossing=[[3,6,8.7]];
roads.push([4,Array.from({length:49},(_,i)=>[3+7.2*Math.cos(i*TAU/48),6+7.2*Math.sin(i*TAU/48)]),'plaza']);
function doorLink(x,z,a,w,d,name){
 const X=x+Math.sin(a)*d/2,Z=z+Math.cos(a)*d/2,dx=Math.sin(a),dz=Math.cos(a);
 let best=Infinity,match;
 for(const [,line,kind] of roads){
  if(kind==='door'||kind==='plaza'||kind==='trail')continue;
  for(let j=1;j<line.length;j++){
   const [u,v]=line[j-1],ax=line[j][0]-u,az=line[j][1]-v;
   const k=clamp(((X-u)*ax+(Z-v)*az)/(ax*ax+az*az||1),0,1);
   const U=u+k*ax,W=v+k*az;
   const len=Math.hypot(X-U,Z-W);
   const fwd=(U-X)*dx+(W-Z)*dz;
   if(fwd<.68*len||len>13)continue;
   const cost=len+3*(len-fwd);
   if(cost<best){match=[U,W];best=cost}
  }
 }
 if(!match)throw Error('문 앞길 누락 '+[x,z]);
 const span=Math.hypot(match[0]-X,match[1]-Z);
 const bias=Math.sin(151.4*x+5.39*z)*Math.min(.78,span*.094);
 const bend=[[X,Z],[X+dx*span*.26,Z+dz*span*.26],
    [mix(X,match[0],.63)+dz*bias,mix(Z,match[1],.63)-dx*bias],match];
 attachRoad([[name?1.91:1.58,bend]],'door');
 gardens.push([x,z,a,w,d,match,!!name]);
}
// Index lane segments only at boot. The footprint check is shared by
// trees, verge plants, lamps and paving, including the hand-built alleys.
const roadCells=new Map();
function indexRoads(){
 for(const [width,ps,k] of roads){
  for(let j=1;j<ps.length;j++){
   const [x,z]=ps[j-1],[X,Z]=ps[j],r=width*.5,dx=X-x,dz=Z-z;
   const q={x,z,dx,dz,inv:1/(dx*dx+dz*dz||1),r,k};
   for(let u=Math.floor((Math.min(x,X)-r-4)/8);u<=Math.floor((Math.max(x,X)+r+4)/8);u++)
    for(let v=Math.floor((Math.min(z,Z)-r-4)/8);v<=Math.floor((Math.max(z,Z)+r+4)/8);v++){
     const key=u*1000+v;if(!roadCells.has(key))roadCells.set(key,[]);roadCells.get(key).push(q)
    }
  }
 }
}
function onRoad(x,z,pad=0,skipDoor=false,mainOnly=false){
 for(const e of roadCells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]){
  if(skipDoor&&e.k==='door'||mainOnly&&e.k!=='main')continue;
  const u=x-e.x,v=z-e.z,k=clamp((u*e.dx+v*e.dz)*e.inv,0,1);
  if(sq(u-e.dx*k)+sq(v-e.dz*k)<sq(e.r+pad))return true;
 }
 return false
}
const onMain=(x,z,pad)=>onRoad(x,z,pad,true,true);
function prepareLand(){
 for(const H of VL_HOUSES){
  rectWall(H.x,H.z,H.w+.32,H.d+.88,H.r,9);
  if(!H.cozy)doorLink(H.x,H.z,H.r,H.w,H.d,H.shop);
 }
 roads.push([1.86,[...VL_SIDEP.map(p=>[p.x,p.y]),[42.7,-14.35],[43,-15.15]],'door']);
 circleWall(47.45,-17,2.12,12);
 for(const [x,z,a,w,d,col,name] of streets){
  rectWall(x,z,w+.06,d+.58,a,9);
  lots.push([x,z,w,d,a]);doorLink(x,z,a,w,d,name)
 }
 for(const [x,z,a,w,d,label,h] of commons){
  rectWall(x,z,w,d,a,h);lots.push([x,z,w,d,a]);
  if(label==='책뜰')continue;
  doorLink(x,z,a,w,d,label);
 }
 reserveDetails();
 indexRoads();
 for(const l of fixedPlots){lots.push(l);rectWall(...l,15)}
 for(const x of bridges){
  const z=riverZ(x);
  for(const s of [-1,1])rectWall(x+2.44*s,z,.24,27.92,0,1.41);
 }
 for(const [x,z,r,w] of streamCrossings)for(const s of [-1,1])rectWall(x,z+s*w,2*r,.14,0,1.15);
 circleWall(plaza.x,6,2.33,3.65);
 for(const x of [-1,1])circleWall(plaza.x+x*9.25,1.56,1.01,3.7);
 rectWall(-98,0,3,158,0,8);
}
// A single coverage field for the entire valley. Mark the foot-worn centre
// of paths and two shallower cart tracks on lanes. Store this in the existing
// ground mask so neither a screen-space pass nor a per-frame update is needed.
function wearMap(ctx,size){
 const scale=size/VL_MAP,half=size/2;
 const img=ctx.getImageData(0,0,size,size),red=img.data;
 // Distance to the nearest point of each polyline. Use round joints and
 // evaluate wear once per point, so the tracks don't have scalloped seams.
 const span=new Float32Array(size*size),work=new Int32Array(Math.ceil(size*size*.12));
 let used=0;
 for(const [w,line,k] of roads){
  if(k==='plaza')continue;
  const lane=k==='lane',street=k==='main',door=k==='door',r=w/2;
  const reach=r+(street?.57:1.18),skip=reach*reach;
  for(let j=1;j<line.length;j++){
   const [u,v]=line[j-1],[x,z]=line[j],dx=x-u,dz=z-v,il=1/(dx*dx+dz*dz||1);
   const lo=Math.max(0,Math.floor(half+(Math.min(x,u)-reach)*scale)),hi=Math.min(size-1,Math.ceil(half+(Math.max(x,u)+reach)*scale));
   const top=Math.max(0,Math.floor(half+(Math.min(z,v)-reach)*scale)),btm=Math.min(size-1,Math.ceil(half+(Math.max(z,v)+reach)*scale));
   for(let iz=top;iz<=btm;iz++){
    const b=(iz-half+.5)/scale-v;
    for(let ix=lo;ix<=hi;ix++){
     const a=(ix-half+.5)/scale-u,t=clamp((a*dx+b*dz)*il,0,1);
     const d=sq(a-t*dx)+sq(b-t*dz)+.000001;
     if(d>skip)continue;
     const h=ix+size*iz;
     if(!span[h])work[used++]=h;
     if(!span[h]||d<span[h])span[h]=d
    }
   }
  }
  for(let j=0;j<used;j++){
   const h=work[j],d=Math.sqrt(span[h]);span[h]=0;
   const x=(h%size-half+.5)/scale,z=(Math.floor(h/size)-half+.5)/scale;
   // Keep the inner lawn free of the rounded end of the north avenue.
   if(street && Math.abs(x-3)<2.61 && z> -19.49 && z< -17.54)continue;
   const wave=.53*Math.sin(x*.981+z*.446)+.34*Math.cos(z*1.37-x*.45)+.16*Math.cos(z*3.4+x*2.08);
   const spread=street?.12:lane?.31:door?.217:.35;
   const rim=r+spread*wave;
   let y=1-smooth(d,rim-(street?.36:.55),rim+(street?.335:.52));
   if(lane){
    const wheel=smooth(d,r*.12,r*.44)*(1-smooth(d,r*.51,r*.89));
    const crown=1-smooth(d,r*.09,r*.49);
    const tuft=smooth(Math.sin(.293*x+.602*z)+.52*Math.sin(.679*x-.309*z)+wave*.56,-.26,1.19);
    y*=.797+.2*wheel-(.114+.348*tuft)*crown;
   }else if(!street)y*=.86+.118*(1-smooth(d,.04,.63))+.063*wave;
   red[h*4]=Math.max(red[h*4],Math.min(255,Math.round(y*255)));
  }
  used=0;
 }
 ctx.putImageData(img,0,0)
}

function roadMask(g,S,vegetation){
 g.save();g.translate(S/2,S/2);g.scale(S/VL_MAP,S/VL_MAP);g.lineJoin=g.lineCap='round';
 g.filter='none';const col=vegetation?'#000':'#fff';
 if(vegetation){
  g.globalCompositeOperation='darken';g.fillStyle='#555';
  for(const [x,z,w,d] of [[-9,7,148,36],[36,18,84,43],[-22,-30,82,50],[6,41,151,20],[-16,88,54,26],[-62,33,32,24]])g.fillRect(x-w/2,z-d/2,w,d);
  for(const [w,points] of roads)path(g,points,'#555',w+3.6);
  for(const [x,z,w,d] of fieldBeds){g.fillStyle='#111';g.fillRect(x-w/2,z-d/2,w,d)}
  for(const [x,z] of forest)disc(g,x,z,1.1,'#191919');
  g.globalCompositeOperation='source-over';
 }
 for(let i=0;i<195;i++){
  const z=-6.6-.48*i;
  disc(g,creekX(z),z,creekWidth(z)+(vegetation?.65:.59),col);
 }
 if(vegetation)g.fillRect(-12,-85,24,19.7);
 if(vegetation)for(const [w,points,k] of roads){
  path(g,points,'#292929',w+(k==='main'?.87:.06));
  path(g,points,col,w+(k==='main'?.24:-.44))
 }
 for(const [x,z,r] of patches)disc(g,x,z,r,col);
 for(const [x,z,w,d,a] of lots){
  g.save();g.translate(x,z);g.rotate(-a);g.fillStyle=col;
  if(vegetation)g.fillRect(-w/2-.38,-d/2-.4,w+.76,d+1.14);
  else{g.globalAlpha=.58;roundRect(g,-w/2-.15,-d/2-.12,w+.3,d+.46,.47);g.fill()}
  g.restore()
 }
 const edge=Array.from({length:285},(_,i)=>i-142);
 path(g,[...edge.map(x=>[x,riverZ(x)-riverW(x)-1.3]),...edge.reverse().map(x=>[x,riverZ(x)+riverW(x)+1.3])],col,0,true);
 for(const x of bridges)path(g,[[x,riverZ(x)-14],[x,riverZ(x)+14]],col,5.1);
 if(vegetation)g.fillRect(14.4,44.6,15.2,10.6);   // 노을 나루 나무 바닥
 g.restore();
}
function maskValley(canvas,s){roadMask(canvas.getContext('2d'),s,true)}
function drawValley(cR,cB,s){
 roadMask(cR.getContext('2d'),s,false);wearMap(cR.getContext('2d'),s);
 const g=cB.getContext('2d');g.save();g.translate(s/2,s/2);g.scale(s/VL_MAP,s/VL_MAP);
 for(const [x,z,scale,col] of forest)if(col!=='gr')disc(g,x,z,3.37*scale,'#ffffff8a');
 g.restore();
}
function newReserve(x,z,pad){
 return inStream(x,z,pad+1.12)||obstruction(x,z,pad)||patches.some(([u,v,r])=>(u-x)**2+(v-z)**2<(r+pad)**2)||riverEdge(x,z)<pad+1.55||vlInPond(x,z,1+pad)||fieldBeds.some(([u,v,w,d])=>Math.abs(x-u)<w*.5+pad&&Math.abs(z-v)<d*.5+pad);
}
function plant(kind,x,z,s,ry=between(-PI,PI),c,y=terrain(x,z)){
 if(!nature.has(kind))nature.set(kind,[]);
 nature.get(kind).push({x,z,y,s,ry,c});
}
const plantAt=plant,wallAt=circleWall;
function grove(){
 seed=730;
 const clear=(x,z,p)=>!newReserve(x,z,p)&&!onRoad(x,z,p)&&!forest.some(([u,v,s])=>(x-u)**2+(z-v)**2<(2.65*s+p)**2);
 for(const [x,z,s,c] of avenue)if(clear(x,z,.97))forest.push([x,z,s,c,false,'row']);
 for(const [x,z,c] of [[26,0,'rd'],[33,-12,'yl'],[18,-15,'au'],[34,1,'au'],[-68,30,'au'],[-55,30,'yl'],[-43,24,'yl'],[-24,25,'au'],[-26,34,'yl'],[-35,33,'rd'],[59,42,'au'],[58,29,'gr'],[10,54,'yl'],[34,50,'au'],[-34,50,'au'],[-7,49,'au'],[10,82,'yl'],[-5,83,'rd'],[-36,82,'yl']]){
  if(clear(x,z,1.54))forest.push([x,z,.91,c,false,'row']);
 }
 for(const [x,z,s,col,pine] of slopeTrees){
  if(clear(x,z,1.34))forest.push([x,z,s,col,pine,'hill'])
 }
 for(let j=0;j<2500&&forest.length<404;j++){
  const a=TAU*rand(),r=between(0,1),[u,v]=evergreens[j%evergreens.length];
  const x=j<1080?u+Math.cos(a)*r*26:Math.sin(a)*(99+32*r),z=j<1080?v+Math.sin(a)*r*26:Math.cos(a)*(99+32*r);
  const R=Math.hypot(x,z);
  if(R>133||R<63||Math.abs(x)<15&&z<-60&&z>-94||Math.abs(x+98)<3.6||Math.abs(x)<12&&z<-36&&z>-92||Math.hypot(x-55,z+36)<17||z>43&&z<86&&x>-70&&x<70||x>58&&x<93&&Math.abs(z-6)<12)continue;
  if(!clear(x,z,2.25))continue;
  if(Math.hypot(x-62,z-90)<12.51)continue;
  // Keep the camera behind walkers clear at the southern compass.
  if(z>91&&z<103&&Math.abs(x-3)<5.8)continue;
  const pine=z<-55||x>70;
  forest.push([x,z,between(.84,1.33),choose(pine?['gr','gr','yl','gr']:['au','yl','au','gr','rd']),rand()<(pine?.68:.23),'wild'])
 }
 // 장소마다 카메라와 사람 사이(둘레 2~3.6m)를 비워요. 난수 차례는 그대로 두어 다른 나무 자리는 바뀌지 않아요
 const viewLine=points.map(([,x,z,a,b,d])=>[x,z,x+Math.sin(a)*d*Math.cos(b),z+Math.cos(a)*d*Math.cos(b)]);
 const blocks=(x,z)=>viewLine.some(([u,v,X,Z])=>{const dx=X-u,dz=Z-v,t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1);return (u+dx*t-x)**2+(v+dz*t-z)**2<(2.1+1.5*t)**2});
 const cutTrees=new Set(),none=()=>{};
 for(const item of forest){
  const [x,z,s,col,pine,tag]=item,cut=blocks(x,z);if(cut)cutTrees.add(item);
  const plant=cut?none:plantAt,circleWall=cut?none:wallAt;
  const kind=pine?choose(['Pine_1','Pine_2','Pine_4']):tag==='row'?'CommonTree_4':choose(['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_5','TwistedTree_1','TwistedTree_3']);
  plant(kind,x,z,s*(kind.startsWith('Twisted')?.64:1),between(0,6.28),vlTint(col),terrain(x,z)-.085);
  if(x*x+z*z<RADIUS**2){
   circleWall(x,z,.53*s,4.3*s);
   if(tag==='row')continue;
   for(let k=0;k<4;k++){
    const u=x+2*Math.sin(k*2.44),v=z+2*Math.cos(k*2.44);
    if(!obstruction(u,v,.65)&&riverEdge(u,v)>1.8&&!onRoad(u,v,.9))plant(choose(['Fern_1','Bush_Common','Bush_Common_Flowers','Plant_7','Mushroom_Common']),u,v,choose([.39,.51,.63]));
   }
  }
 }
if(cutTrees.size){const keep=forest.filter(t=>!cutTrees.has(t));forest.length=0;forest.push(...keep)}
}
// 바짝 붙은 두 나무가 주황 · 초록이면 한 나무가 칼로 잘린 듯 보여요 → 가까운 둘씩 짝지어 비슷한 색으로 (셋 넷씩 이어지지 않게 해서 가로수 색은 그대로 다양해요)
function blendCrowns(){
 const list=[],box=new T.Box3();
 for(const [k,pos] of nature){
  if(!/^(Common|Twisted)Tree/.test(k))continue;
  const leaf=VL.nat[k].find(t=>t.tint);if(!leaf)continue;
  leaf.geo.computeBoundingBox();box.copy(leaf.geo.boundingBox).applyMatrix4(leaf.m);
  const r=Math.max(-box.min.x,box.max.x,-box.min.z,box.max.z);
  for(const p of pos)if(p.c)list.push({p,r:r*(p.s||1)})
 }
 list.forEach((a,i)=>{
  if(a.pair)return;let best=null,near=Infinity;
  for(let j=0;j<list.length;j++){
   const b=list[j],d=flatDist(a.p.x,a.p.z,b.p.x,b.p.z);
   if(j!==i&&!b.pair&&d<near&&d<Math.max(6.3,(a.r+b.r)*.85)){near=d;best=b}
  }
  if(best){a.pair=best.pair=true;best.p.c=a.p.c.clone().multiplyScalar(.93+.14*((i*7)%5)/4)}
 });
}
function addFlora(){
 for(let j=0;j<18;j++){
  const x=3+6.35*Math.cos(j*2.4), z=-16.62+.82*Math.sin(j*2.4)+.026*sq(x-3);
  if(!onRoad(x,z,.36)&&!busyAt(x,z,.26))
   plant(j%3===0?'Bush_Common_Flowers':j%3===2?'Flower_4_Group':'Plant_7',x,z,j%3===2?.44:.58,j*2.35)
 }
 for(let j=0;j<2300;j++){
  const a=rand()*TAU,r=between(44,122),x=r*Math.cos(a),z=r*Math.sin(a);
  if(vlGrassAt(x,z)<.69||busyAt(x,z,.22)||onRoad(x,z,.92)||newReserve(x,z,.5))continue;
  const n=choose(['Grass_Common_Tall','Grass_Wispy_Short','Grass_Wispy_Tall','Clover_2','Grass_Common_Short','Pebble_Round_1','Plant_1_Big']);
  plant(n,x,z,n.startsWith('Pebble')?.32:between(.22,.5))
 }
 for(const [x,z,a,w,d,dest,shop] of gardens){
  const c=Math.cos(a),s=Math.sin(a);
  for(const side of [-1,1])for(let k=0;k<7;k++){
   const u=side*(1.95+k*.24),v=d/2+1.12+between(-.31,.3),X=x+c*u+s*v,Z=z-s*u+c*v;
   if(!busyAt(X,Z,.16)&&!onRoad(X,Z,.22))plant(k%3?shop?'Flower_3_Group':'Flower_4_Group':'Plant_7',X,Z,between(.26,.4))
  }
 }
 for(const [x,z,X,Z] of villageHedges){
  const N=Math.ceil(Math.hypot(X-x,Z-z)/1.1);
  for(let i=0;i<=N;i++){
   const u=x+(X-x)*i/N,v=z+(Z-z)*i/N;
   if(!onRoad(u,v,.73)&&!newReserve(u,v,.38))plant(i%5?'Bush_Common':'Bush_Common_Flowers',u,v,.53);
  }
 }
 blendCrowns();
 for(const [k,pos] of nature)vlInst(k,pos,{shadow:!/^Grass|Clover|Pebble|Flower|Fern|Plant|Mushroom/.test(k)});
 VL_TREES.push(...forest.filter(t=>!t[4]&&t[0]**2+t[1]**2<14400));
}
function withinRange(x,z,r,rad){
 const d=ctl.view?102:settings.detail===2?96:settings.detail===1?74:52;
 const lim=ctl.view?d:r.qk==='small'?d*.48:r.kind?.startsWith('Bush')?d*.75:d;
 return (x-P.x)**2+(z-P.z)**2<(lim+rad)**2;
}
function section(x,z,a=0,r=10,y=terrain(x,z)){
 const g=group(VL.root,x,y,z,a);zones.push({g,x,z,r});return g;
}
function finish(g){
 batch(g);
 g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){o.geometry.computeBoundingSphere()}});
 return g;
}
function extendValley(R){
 for(const c of VL_COLL)circleWall(c.x,c.z,c.r,c.r>.9?3.2:1.28);
 for(const b of VL.camObs)if(b.r)circleWall(b.x,b.z,b.r*.7,b.h);
 createBuildings();buildDistricts();paveBoulevard();waterfront();countryside();seasonal();landscapeDetail();wayposts();bankRail();addFlora();
}


// Keep the grid normals shared across tile boundaries. Culling never changes
// the height at a seam, and the GPU uploads each vertex attribute only once.
function mountRelief(parent,material){
 const base=rollingGround(),p=base.attributes.position,point=new V();
 const size=48;
 for(let j=0;j<nz-1;j+=size)for(let i=0;i<nx-1;i+=size){
  const mesh=new T.BufferGeometry(),box=new T.Box3(),indices=[];
  for(const key in base.attributes)mesh.setAttribute(key,base.attributes[key]);
  const X=Math.min(i+size,nx-1),Y=Math.min(j+size,nz-1);
  for(let z=j;z<=Y;z++)for(let x=i;x<=X;x++){
   const a=z*nx+x;
   box.expandByPoint(point.fromBufferAttribute(p,a));
   if(x<X&&z<Y)indices.push(a,a+nx,a+1,a+nx,a+nx+1,a+1);
  }
  mesh.setIndex(indices);mesh.boundingBox=box;
  mesh.boundingSphere=box.getBoundingSphere(new T.Sphere());
  const tile=new T.Mesh(mesh,material);tile.rotation.x=-PI/2;tile.receiveShadow=true;parent.add(tile);
 }
}

// Paved reading garden on the north terrace. The side walks connect the wheat
// fields, the central road and the forest footbridge at the same grade.
function northGarden(){
 const M=vlMats(),g=section(0,campus.court,0,19,campus.h);
 const mat=picture(1024,1024,c=>{
  c.translate(512,512);
  c.fillStyle='#987f66';c.fillRect(-512,-512,1024,1024);
  for(let j=0;j<19;j++){
   const r=513-j*27,n=Math.max(3,Math.round(r*.108));
   for(let i=0;i<n;i++){
    const a=TAU*(i+(j%2)*.5)/n;
    c.beginPath();c.arc(0,0,r,a+.8/r,a+TAU/n-.8/r);c.arc(0,0,r-25.5,a+TAU/n-.8/r,a+.8/r,true);c.closePath();
    c.fillStyle=choose([1,6,12].includes(j)?['#406463','#467375','#336259']:j===0||j===13?['#be8246','#cf9952']:['#e4cfa7','#dbbfa3','#d8c19e','#e9d2ab','#ddc9a7']);c.fill();
    c.lineWidth=1;c.strokeStyle='#ffedbb80';c.stroke();
   }
  }
  for(let j=0;j<16;j++){
   c.rotate(PI/8);const r=j%2?205:314;
   path(c,[[0,-r],[29,-77],[0,-52],[-29,-77]],'#926d43',0,true);
   path(c,[[0,8],[-26,-77],[0,8-r]],'#35605a',0,true);
   path(c,[[0,8],[26,-77],[0,8-r]],'#e3a14e',0,true);
   disc(c,0,-403,9,'#90613c');disc(c,-2,-405,4,'#f6d080');
  }
  disc(c,0,0,67,'#355956');disc(c,0,0,59,'#eabd63');disc(c,0,0,47,'#f0d59e');
  for(let j=0;j<33000;j++){c.fillStyle=j%2?'#452e211c':'#ffefd532';c.fillRect(rand()*1024-512,rand()*1024-512,between(1,4),between(1,3))}
 });
 const fm=new T.MeshStandardMaterial({map:mat.map,roughness:.89});fm.userData.vlPools=true;
 shape(g,new T.CircleGeometry(6.28,80),fm,0,.026,0,-PI/2).castShadow=false;
 // Low masonry planters, benches on either side of the two garden entrances.
 for(const s of [-1,1]){
  for(const d of [-1,1]){
   const x=s*9.16,z=d*4.34;
   const bed=group(g,x,0,z);
   block(bed,0,.176,0,4.92,.43,3.62,M.stone);
   block(bed,0,.42,0,5.02,.12,3.73,M.stoneLight);
   block(bed,0,.487,0,4.61,.055,3.28,M.wood);
   rectWall(x,campus.court+z,4.98,3.68,0,1.15);
   for(let j=0;j<6;j++)for(let l=-1;l<=1;l++){
    const u=-1.86+j*.738,v=l*1.04;
    plant(l===0?'Bush_Common':'Bush_Common_Flowers',x+u,campus.court+z+v,.54,between(0,6),undefined,campus.h+.39);
   }
   for(let j=0;j<14;j++){
    const u=between(-2.1,2.1),v=between(-1.32,1.32);
    plant(j%2?'Flower_3_Group':'Flower_4_Group',x+u,campus.court+z+v,.53,between(0,6),undefined,campus.h+.65)
   }
   const X=x+s*.65,Z=z+d*.11+campus.court;
   plant(d<0?'Pine_1':'CommonTree_4',X,Z,d<0?1.12:1.02,1.66*s,vlTint(d<0?'gr':s<0?'rd':'yl'),campus.h+.42);
   circleWall(X,Z,.51,4.36);
   const bench=group(g,x,0,d*1.98,d<0?0:PI);
   for(const v of [-.26,0,.26])box(bench,0,.49,v,3.43,.12,.228,wood);
   for(const h of [.83,1.09])box(bench,0,h,-.34,3.43,.2,.098,oak);
   for(const u of [-1.31,1.31]){
    box(bench,u,.26,0,.19,.52,.68,iron);box(bench,u,.75,-.37,.11,.95,.11,iron);
   }
   rectWall(x,campus.court+d*2.07,3.53,.76,0,1.23)
  }
 }
 finish(g);
}
// The water surface, handrails, bridge decks and walking heights share the
// same curves. The headwater descends into the original eastern pond.
function woodlandStream(){
 const M=vlMats(),p=[],ix=[],e=[],geom=new T.BufferGeometry(),count=384;
 for(let j=0;j<=count;j++){
  const z=-101.7+j*95.1/count,x=creekX(z),r=creekWidth(z);
  for(let l=-5;l<=5;l++){
   const i=p.length/3,off=l/5;
   p.push(x+off*(r+.475),creekWater(z)-.004,z);
   e.push(Math.abs(off)*.98);
   if(j<count&&l<5)ix.push(i,i+11,i+1,i+1,i+11,i+12);
  }
 }
 geom.setIndex(ix);geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('aE',new T.Float32BufferAttribute(e,1));
 const water=shape(VL.root,geom,VL.waterMaterial,0,0,0);water.castShadow=false;water.renderOrder=1;
 for(const b of streamCrossings){
  const [x,z,r,w]=b,g=section(x,z,0,8,0),y=u=>creekDeck(u+x,b);
  const high=z<-40;
  const N=high?24:19,L=2*r/N;
  for(let i=0;i<N;i++){
   const u=-r+(i+.5)*L,H=y(u);
   const a=Math.atan2(y(u+L/2)-y(u-L/2),L);
   block(g,u,H-.094,0,L+.012,.19,w*2.03,i%5?M.woodLight:M.wood,1.62,0,0,a)
  }
  for(const s of [-1,1]){
   for(let i=0;i<=4;i++){
    const u=-r+i*r/2,v=s*w,h=y(u);
    if(!i||i===4){
     block(g,u,h-.42,v,.6,1.48,.6,M.stone);
     block(g,u,h+.33,v,.72,.138,.72,M.stoneLight);
     if(high)lamp(g,u,h+1.42,v);
    }
    post(g,u,h+.39,v,.115,1.56,M.wood,10);
    post(g,u,h+1.115,v,.152,.082,ochre,10);ball(g,u,h+1.21,v,.109,.135,.109,gold);
    if(i===4)continue;
    for(let j=0;j<5;j++){
     const f=u+j*r/10,F=f+r/10;
     for(const off of [-.19,.9,.39])rod(g,f,y(f)+off,v,F,y(F)+off,v,off<0?.16:off<.7?.046:.074,off===.9?oak:wood,7);
     if(j)post(g,f,y(f)+.44,v,.038,.86,wood,5);
    }
   }
  }
  finish(g);
 }
 const rocks=[];
 for(let j=0;j<154;j++){
  const z=between(-101,-10),side=j%2?1:-1,k=creekWidth(z),x=creekX(z)+side*(k+between(-.14,1.04));
  if(onRoad(x,z,.8)||bridgeOfCreek(x,z)||obstruction(x,z,.6))continue;
  const h=terrain(x,z),n=j%7;
  if(n<3){
   const s=between(.12,.35),t=choose([1,2,3]);
   plant('Rock_Medium_'+t,x,z,s,between(0,TAU),undefined,h-.55*s)
  }else if(n===5||n===3)plant(choose(['Bush_Common_Flowers','Fern_1','Plant_1_Big']),x,z,between(.34,.8),between(0,6),undefined,h-.085);
  else plant(choose(['Grass_Wispy_Tall','Grass_Common_Tall','Grass_Common_Short']),x,z,between(.48,1.08));
 }
 for(let j=0;j<36;j++){
  const z=between(-102,-78),x=creekX(z)+(j%2?1:-1)*between(2.77,5.51);
  rocks.push([x,z,between(.44,1.19)])
 }
 rocks.push([23,-101,1.64],[28,-102,1.71],[25.48,-102,1.19],[28,-97,.43]);
 for(const [x,z,s] of rocks){
  if(obstruction(x,z,s*.87)||onRoad(x,z,.8))continue;
  plant('Rock_Medium_'+choose([1,2,3]),x,z,s,between(0,TAU),undefined,terrain(x,z)-s*.58);
  circleWall(x,z,1.06*s,1.54*s)
 }
}
function landscapeDetail(){
 const before=seed;seed=11016;
 northGarden();woodlandStream();hillsidePlants();
 seed=before;
}


// Walls are visible from the new uphill trail, including both sides of the library.
function gardenWalls(g,M){
 for(const s of [-1,1]){
  const wall=group(g,11.16*s,0,0,s*PI/2);
  for(const u of [-4.91,-1.7,1.7,4.91]){
   block(wall,u,3.21,0,.36,6.6,.33,M.stone);
   for(const h of [.53,1.12,5.86,6.45])block(wall,u,h,.13,.53,.25,.42,M.stoneLight);
  }
  for(const u of [-3.29,0,3.29])archedLight(wall,u,1.65,.15,1.62,3.65);
  archedLight(wall,0,6.89,.12,1.26,1.52);
  block(wall,0,6.47,0,11.45,.27,.55,M.stoneLight);
  for(const u of [-4,4])planter(wall,u,.43,.36,2.21);
 }
 const back=group(g,0,0,-5.56,PI);
 for(let j=-3;j<=3;j++){
  const u=j*2.83;
  archedLight(back,u,1.57,.15,1.47,3.85);
  for(const k of (j===3?[-1,1]:[-1]))block(back,u+1.4*k,3.3,.17,.34,6.71,.33,M.stone);
 }
}
function hillsidePlants(){
 // Trees, undergrowth and bank stone use the same instancing pools as the old village.
 const M=vlMats();
 function outcrop(x,z,sc){
  if(busyAt(x,z,sc*1.05)||onRoad(x,z,sc*1.45)||newReserve(x,z,sc*.98))return;
  const h=terrain(x,z);
  plant('Rock_Medium_'+choose([1,2,3]),x,z,sc,between(0,TAU),undefined,h-sc*.6);
  VL_AO.push({x,z,r:sc*2.94,k:.74});if(sc>.39)circleWall(x,z,1.07*sc,1.65*sc);
 }
 for(const [a,b,sc] of [[-33,-95,1.38],[-16.2,-100,1.07],[-8,-97,1.43],[12.6,-95,1.22],[46,-77,1.21],[79,-59,1.05],[-62,-89,1.16],[13,-57,.48],[-10,-60,.41],[35,74,.37],[42,80,.46],[67,90,1.03],[90,-10,.98],[94,17,.84],[82,40,.78],[-24,110,.85],[-88,-42,1.16],[-85,43,1.11]]){
  for(let j=0;j<11;j++){
   const f=between(-5.7,5.7);
   outcrop(a+sc*f,b+sc*(between(-1.54,1.54)+.49*f),sc*between(.37,1.08))
  }
 }
 for(const [x,z,r,t] of forest){
  VL_AO.push({x,z,r:3.16*r,k:.56});
  if(z>-46&&Math.abs(x)<78)continue;
  for(let j=0;j<3;j++){
   const u=x+between(-1.86,1.86),v=z+between(-1.83,1.83);
   if(busyAt(u,v,.42)||newReserve(u,v,.37)||onRoad(u,v,1.05))continue;
   plant(choose(['Bush_Common','Fern_1','Plant_1_Big','Grass_Common_Tall']),u,v,between(.42,.92),between(0,6),undefined,terrain(u,v)-.1)
  }
 }
 // Undergrowth follows curved clusters. It deliberately leaves door paths and pasture clear.
 for(const [a,b,r] of [[-8,-59,4.9],[12,-55,5.43],[17.5,-78,5.9],[30,-70,6],[18,-36,4.4],[-27,-91,7],[-61,-50,6],[-82,-33,6],[74,30,7],[85,15,5.1],[88,-4,5.2],[31,81,4.6],[41,80,5.5],[14,87,4.9],[60,79,4.4]]){
  for(let j=0;j<55;j++){
   const q=between(0,TAU),d=between(.2,r),x=a+Math.cos(q)*d,z=b+Math.sin(q)*d*.72;
   if(busyAt(x,z,.55)||onRoad(x,z,1.05)||newReserve(x,z,.38))continue;
   const m=choose(['Grass_Common_Tall','Grass_Wispy_Short','Flower_3_Group','Flower_4_Group','Plant_7','Bush_Common_Flowers','Fern_1']);
   plant(m,x,z,between(.32,.76),q,undefined,terrain(x,z)-.059)
  }
 }
 // Dry stone boundaries between the field rows and the reading garden.
 const walls=section(-12.86,-72,0,24,0);
 for(const [x,z,u,v] of [[-12.85,-88.4,-12.85,-73.6],[-11.84,-67.6,-11.34,-55.3],[-11.34,-55.3,-13.8,-53.1],[12.56,-84,12.32,-73.92],[12.28,-65,10,-59.14]]){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.99);
  for(let j=0;j<n;j++){
   const X=mix(x,u,(j+.5)/n),Z=mix(z,v,(j+.5)/n);
   if(onRoad(X,Z,.59)||obstruction(X,Z,.41))continue;
   const H=terrain(X,Z),t=heading(u-x,v-z),Y=.58+between(.01,.18);
   const base=group(walls,X+12.86,H,Z+72,t);
   block(base,0,Y*.5-.19,0,.61,Y+.39,1.08,M.stone);
   block(base,0,Y-.01,0,.71,.14,1.029,M.stoneLight);
   circleWall(X,Z,.45,Y+.02);VL_AO.push({x:X,z:Z,r:1.24,k:.42});
   if(j%2===0){
    plant(j%4?'Bush_Common_Flowers':'Bush_Common',X+.51,Z,.53,between(0,TAU),undefined,H-.065);
   }
  }
 }
 finish(walls);
 for(const [x,z,w,d] of lots)VL_AO.push({x,z,r:Math.max(w,d)*.97,k:.77});
}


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
  updates.push(artCache.updateDial=()=>{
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
// 크게 움직이는 것(열차 · 풍차 날개)은 가끔 다시 그리는 그림자가 뚝뚝 끊겨 보여서 그림자를 뺐어요
function still(o){o.traverse(m=>{if(m.isMesh)m.castShadow=false})}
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
function lamp(g,x,y,z){vlLantern(g,x,y,z)}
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
   const tone=choose([amber,'!#ffce76','!#ff9473']);ball(g,x,y-.48,z,.255,.3,.255,tone,2);vlHalo(g,x,y-.48,z,1.0,tone==='!#ff9473'?0x9c4426:0xa2682c,[3.8,.24]);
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

// Geometry is authored in metres. Front is +Z and the centre of the door is X=0.
// Shared seamless finishes. The normal and tint of each face are baked into a
// small set of vertex buffers per building, including shaded recesses and soffits.
// 집 비율: 1층 높이 · 2층 내밀기 · 처마 길이 · 지붕 높이 (사람 키 1.75에 문짝 2.2가 되도록 맞췄어요)
const HK=1.17,HJ=.30,HO=1.95,HR=1.13;
const joinery=(()=>{
 const swatches=new Map(),finishes={},roofs=new Map();
 const sample=c=>{if(!swatches.has(c))swatches.set(c,VL_LIN(c));return swatches.get(c)};
 const grey=(v,a=1)=>'rgba('+v+','+v+','+v+','+a+')';
 function art(){
  if(finishes.C)return;
  let n=190820;
  const R=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const texture=(s,h,draw,grit)=>{
   const p=vlCanvas(s,h,c=>{
    draw(c);const pixels=c.getImageData(0,0,s,h),d=pixels.data;
    for(let i=0;i<d.length;i+=4){
     const noise=(R()+R()-1)*grit;
     d[i]+=noise;d[i+1]+=noise;d[i+2]+=noise
    }
    c.putImageData(pixels,0,0)
   });
   const map=vlTexRep(p);map.anisotropy=4;return map
  };
  const tile=texture(768,512,c=>{
   c.fillStyle='#615758';c.fillRect(0,0,768,512);
   const w=64,h=64;
   for(let j=8;j>=-1;j--)for(let i=-1;i<=12;i++){
    const x=w*(i+.5*(j&1)),y=j*h,F=14+R()*6;
    const b=200+Math.floor(R()*47);
    c.save();c.translate(x,y);c.beginPath();
    c.moveTo(.7,0);c.lineTo(w-1,0);c.lineTo(w-1,55);
    c.bezierCurveTo(w-3,57,w-7,62+F,w*.45,60+F);
    c.quadraticCurveTo(5,58+F,1,56);c.closePath();
    const grad=c.createLinearGradient(0,0,0,80);
    for(const [t,d] of [[0,-67],[.21,-72],[.32,-25],[.45,-10],[.78,0],[.91,11],[.969,-18],[1,-70]])grad.addColorStop(t,grey(b+d));
    c.fillStyle=grad;c.shadowColor='#251927a5';c.shadowBlur=5;c.shadowOffsetY=5;c.fill();c.shadowBlur=0;c.shadowColor='transparent';
    c.lineWidth=1.6;c.strokeStyle='#1d162054';c.stroke();c.clip();
    for(let u=0;u<9;u++){c.fillStyle=R()<.55?'#1609140c':'#fcfff715';c.fillRect(R()*63,R()*65,1+R()*5,9+R()*51)}
    c.lineWidth=1.9;c.strokeStyle='#fff7d587';c.beginPath();c.moveTo(3,53);c.quadraticCurveTo(29,77+F*.37,60,57);c.stroke();
    c.restore()
   }
  },13);
  const masonry=texture(768,512,c=>{
   c.fillStyle='#766f6a';c.fillRect(0,0,768,512);
   for(let j=0;j<8;j++){
    let x=0;
    while(x<768){
     let w=Math.min(768-x,67+Math.floor(R()*95));if(x+w>720)w=768-x;
     const y=j*64,b=175+Math.floor(R()*72);
     for(const off of [0,-768]){
      const X=x+off+(j%2)*61;
      roundRect(c,X+1,y+1,w-2,62,4+R()*6);c.fillStyle=grey(b-38);c.fill();
      roundRect(c,X+1,y+1,w-3,57,3+R()*6);c.fillStyle=grey(b+11);c.fill();
      roundRect(c,X+4,y+5,w-8,54,6+R()*6);c.fillStyle=grey(b);c.fill();
      for(let k=0;k<7;k++){
       c.fillStyle=R()<.45?'#4638310f':'#ffeacc1f';c.fillRect(X+7+(w-23)*R(),y+5+R()*44,2+R()*13,1+R()*4)
      }
     }
     x+=w
    }
   }
  },21);
  const grain=texture(512,256,c=>{
   c.fillStyle='#ead9c4';c.fillRect(0,0,512,256);
   for(let j=0;j<157;j++){
    c.lineWidth=.55+R()*3.3;c.strokeStyle=R()<.69?'#46261332':'#fffada6e';
    const y=R()*256,f=R()*6.28;c.beginPath();
    for(let i=0;i<=64;i++){const x=i*8;c.lineTo(x,y+Math.sin(x*TAU/512+f)*6+Math.cos(x*TAU/128+f)*1.6)}
    c.stroke()
   }
   for(let j=0;j<6;j++){
    const x=38+R()*429,y=28+R()*205;
    for(let k=0;k<4;k++){c.strokeStyle='#4020114f';c.lineWidth=1.17;c.beginPath();c.ellipse(x,y,3+7*k,1.4+k*1.7,0,0,TAU);c.stroke()}
   }
  },14);
  const lime=texture(512,512,c=>{
   c.fillStyle='#f4f1e9';c.fillRect(0,0,512,512);
   for(let i=0;i<4100;i++){
    c.fillStyle=i%3?'#91583908':'#ffffff4a';c.fillRect(R()*512,R()*512,2+R()*19,1+R()*6)
   }
  },9);
  const glass=texture(256,256,c=>{
   const grd=c.createLinearGradient(0,0,0,256);
   for(const [a,v] of [[0,'#18283e'],[.17,'#526174'],[.52,'#95bbc3'],[.54,'#51667a'],[1,'#c1a067']])grd.addColorStop(a,v);
   c.fillStyle=grd;c.fillRect(0,0,256,256);c.fillStyle='#35273688';
   for(let n=0;n<4;n++){
    const w=16+n*18;
    for(const side of [-1,1]){
     c.beginPath();c.moveTo(side===1?0:256,0);c.lineTo(side===1?w:256-w,0);
     c.lineTo(side===1?w*.48:256-w*.48,180);c.lineTo(side===1?w*.91:256-w*.91,256);
     c.lineTo(side===1?0:256,256);c.fill()
    }
   }
   for(let x of [32,78,168,241,275]){
    c.fillStyle='#fff6de35';c.beginPath();c.moveTo(x,0);c.lineTo(x+R()*28,0);c.lineTo(x-82,256);c.lineTo(x-121,256);c.fill()
   }
  },4);
  const fire=texture(256,256,c=>{
   const f=c.createRadialGradient(136,183,2,128,160,192);
   for(const [stop,col] of [[0,'#fffeda'],[.47,'#ffdc96'],[.79,'#edaf68'],[1,'#a54921']])f.addColorStop(stop,col);
   c.fillStyle=f;c.fillRect(0,0,256,256);
   for(const s of [0,1]){
    c.save();c.translate(s*256,0);c.scale(1-2*s,1);
    for(let j=0;j<3;j++){
     c.fillStyle='#70301760';c.beginPath();c.moveTo(0,0);c.lineTo(67-j*12,0);c.quadraticCurveTo(63-j*11,90,28-j*9,168);
     c.lineTo(54-j*12,256);c.lineTo(0,256);c.fill()
    }
    c.restore()
   }
  },3);
  for(const [id,map] of Object.entries({P:lime,W:grain,S:masonry,C:null,R:tile})){
   finishes[id]=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});finishes[id].userData.lift={P:.34,W:.3,S:.3,C:.26,R:.14}[id]
  }
  finishes.G=new T.MeshLambertMaterial({map:glass,vertexColors:true,emissiveMap:fire,emissive:0xffca87,emissiveIntensity:.28,side:T.DoubleSide});
  finishes.L=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 }
 function tintRoof(col){
  if(!roofs.has(col)){
   const mat=finishes.R.clone();mat.color.copy(sample(col));roofs.set(col,mat)
  }
  return roofs.get(col)
 }
 function sunlight(){
  if(finishes.G){
   const glow=vlMats().win.emissiveIntensity;
   finishes.G.emissiveIntensity=Math.max(.08,glow*1.13-.18);
   finishes.G.color.setScalar(1-.66*clamp(glow-.29,0,1))
  }
 }
 const V3=(a,b,c)=>new V(a,b,c);
 const X=V3(1,0,0),Y=V3(0,1,0),Z=V3(0,0,1),u=new V(),v=new V(),nn=new V();
 class Kit{
  constructor(opts,far=false){
   Object.assign(this,opts);
   this.far=far;this.data={};this.transform=new T.Matrix4();this.signs=[];this.smoke=[];this.solids=[];this.frontage=0;
   art()
  }
  at(x,y,z,angle,fn){
   const old=this.transform,m=new T.Matrix4().makeRotationY(angle);
   m.setPosition(x,y,z);this.transform=new T.Matrix4().multiplyMatrices(old,m);
   fn();this.transform=old
  }
  point(x,y,z){const p=V3(x,y,z).applyMatrix4(this.transform);return V3(...this.warp(p.x,p.y,p.z))}
  // 집의 모든 꼭짓점이 지나가요: 1층(3.16까지)은 위로 늘리고, 2층은 조금씩 앞 · 옆으로 내밀어요
  warp(x,y,z){
   const S=3.16,Y=y<=0?y:y<S?y*HK:y+S*(HK-1);
   if(y>S&&this.w){const j=HJ*Math.min(1,(y-S)/.45);x*=1+2*j/this.w;z*=1+2*j/this.d}
   return [x,Y,z]
  }
  // 굽은 관 (프레첼 · 말굽 · 손잡이). taper: 끝을 가늘게
  pipe(pts,r,col,N=60,M=9,taper=true){
   if(this.far){N=Math.ceil(N/3);M=5}
   const cv=new T.CatmullRomCurve3(pts.map(p=>V3(...p))),f=cv.computeFrenetFrames(N,false),P=cv.getPoints(N);
   const at=(i,j)=>{const a=TAU*j/M,t=taper&&Math.min(i,N-i)<2?.62+.19*Math.min(i,N-i):1;return f.normals[i].clone().multiplyScalar(Math.cos(a)*r*t).addScaledVector(f.binormals[i],Math.sin(a)*r*t)};
   for(let i=0;i<N;i++)for(let j=0;j<M;j++){
    const o=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([p,q])=>[at(p,q),P[p]]);
    this.face('C',col,o.map(([d,c])=>[c.x+d.x,c.y+d.y,c.z+d.z]),null,1);
    const n=this.data.C.n,l=n.length;o.forEach(([d],m)=>{nn.copy(d).transformDirection(this.transform);n[l-12+m*3]=nn.x;n[l-11+m*3]=nn.y;n[l-10+m*3]=nn.z})
   }
  }
  // 둥근 덩어리 (빵 · 사과): 면이 각지지 않게 법선을 따로 계산해요
  blob(x,y,z,a,h,d,col,N=16,M=10){
   if(this.far){N=Math.min(N,8);M=Math.min(M,5)}
   const k=(i,j)=>{const t=TAU*i/N,p=PI*j/M;return [Math.sin(p)*Math.cos(t),Math.cos(p),Math.sin(p)*Math.sin(t)]};
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const q=[k(i,j+1),k(i,j),k(i+1,j),k(i+1,j+1)];
    this.face('C',col,q.map(e=>[x+e[0]*a,y+e[1]*h,z+e[2]*d]),null,1);
    const n=this.data.C.n,l=n.length;q.forEach((e,m)=>{nn.set(e[0]/a,e[1]/h,e[2]/d).transformDirection(this.transform);n[l-12+m*3]=nn.x;n[l-11+m*3]=nn.y;n[l-10+m*3]=nn.z})
   }
  }
  face(type,col,points,uv,fade=1){
   if(this.far&&type!=='R'&&type!=='G')type='C';
   const b=this.data[type]||(this.data[type]={p:[],n:[],cs:[],uv:[],i:[]});
   const a=b.p.length/3,sz=points.length,mat=this.transform.elements;
   const c=sample(col),k=c.r,l=c.g,m=c.b,first=points[0],p1=points[1],p2=points[2];
   u.set(p1[0]-first[0],p1[1]-first[1],p1[2]-first[2]);
   v.set(p2[0]-first[0],p2[1]-first[1],p2[2]-first[2]);
   nn.crossVectors(u,v).transformDirection(this.transform);
   for(let i=0;i<sz;i++){
    const [x,y,z]=points[i],f=Array.isArray(fade)?fade[i]:fade;
    const q=this.warp(mat[0]*x+mat[4]*y+mat[8]*z+mat[12],mat[1]*x+mat[5]*y+mat[9]*z+mat[13],mat[2]*x+mat[6]*y+mat[10]*z+mat[14]);
    b.p.push(q[0],q[1],q[2]);
    b.n.push(nn.x,nn.y,nn.z);b.cs.push(f*k,f*l,f*m);
    if(uv)b.uv.push(uv[i][0],uv[i][1]);else b.uv.push((x+z)/3.56,y/2.27)
    if(i>=2)b.i.push(a,a+i-1,a+i)
   }
  }
  rect(x,b,z,w,h,col,type='C',sh=1){
   const r=w/2;this.face(type,col,[[x-r,b,z],[x+r,b,z],[x+r,b+h,z],[x-r,b+h,z]],type==='G'?[[0,0],[1,0],[1,1],[0,1]]:null,sh)
  }
  box(x,y,z,w,h,d,col,type='C',fade=1){
   const r=w*.5,t=h*.5,l=d*.5;
   const a=[x-r,y-t,z+l],b=[x+r,y-t,z+l],c=[x+r,y+t,z+l],e=[x-r,y+t,z+l];
   const A=[x-r,y-t,z-l],B=[x+r,y-t,z-l],C=[x+r,y+t,z-l],E=[x-r,y+t,z-l];
   const side=(pts,f,W,H)=>{
    const uv=type==='W'?(W>=H?[[0,0],[W*.44,0],[W*.44,H],[0,H]]:[[0,0],[0,W],[H*.44,W],[H*.44,0]]):null;
    this.face(type,col,pts,uv,f*fade)
   };
   side([a,b,c,e],1,w,h);side([B,A,E,C],.93,w,h);
   side([A,a,e,E],.87,d,h);side([b,B,C,c],.91,d,h);
   side([e,c,C,E],1.1,w,d);side([A,B,b,a],.63,w,d);
  }
  beam(x,y,z,X1,Y1,Z1,w,d,col=this.log,type='W'){
   const dir=V3(X1-x,Y1-y,Z1-z),width=dir.length();if(width<.001)return;
   dir.normalize();const ky=V3(0,0,0).crossVectors(Math.abs(dir.z)<.9?Z:X,dir).normalize(),kz=V3(0,0,0).crossVectors(dir,ky);
   const old=this.transform,t=new T.Matrix4().makeBasis(dir,ky,kz);t.setPosition((x+X1)/2,(y+Y1)/2,(z+Z1)/2);
   this.transform=new T.Matrix4().multiplyMatrices(old,t);this.box(0,0,0,width,w,d,col,type);this.transform=old
  }
  disk(x,y,z,r,col,type='C',n=16){
   const pts=[],uv=[];
   for(let i=0;i<n;i++){const a=i*TAU/n;pts.push([x+r*Math.cos(a),y+r*Math.sin(a),z]);uv.push([.5+Math.cos(a)*.5,.5+Math.sin(a)*.5])}
   this.face(type,col,pts,uv)
  }
  arc(x,y,z,r,t,col,lo=0,hi=TAU,n=22,type='C'){
   const p=(a,R)=>[x+Math.cos(a)*R,y+Math.sin(a)*R,z];
   for(let i=0;i<n;i++){
    const a=lo+(hi-lo)*i/n,b=lo+(hi-lo)*(i+1)/n;
    this.face(type,col,[p(a,r),p(a,r+t),p(b,r+t),p(b,r)])
   }
  }
  cone(x,y,z,rb,rt,h,col,type='C',n=10,start=0,v0=0,v1=1){
   const point=(a,r,Y0)=>[x+Math.sin(a)*r,Y0,z+Math.cos(a)*r],top=[],bot=[];
   for(let j=0;j<n;j++){
    const a=TAU*j/n+start,b=TAU*(j+1)/n+start;
    const A=point(a,rb,y),B=point(b,rb,y),C=point(b,rt,y+h),D=point(a,rt,y+h);
    top.push(D);bot.unshift(A);
    const k=type==='R'?Math.max(1,Math.round(rb*1.73)):Math.max(1,Math.round(rb*1.5));
    const gl=type==='R'?[.83,.83,1.06,1.06]:1;
    this.face(type,col,[A,B,C,D],[[k*j/n,v0],[k*(j+1)/n,v0],[k*(j+1)/n,v1],[k*j/n,v1]],gl)
   }
   if(type!=='R'){this.face(type,col,top,null,.92);this.face('C',col,bot,null,.5)}
  }
  jewel(x,y,z,r,h,d,col,type='C',N=5){
   for(let i=0;i<N;i++){
    const a=i*TAU/N,b=a+TAU/N,A=[x+Math.sin(a)*r,y,z+Math.cos(a)*d],B=[x+Math.sin(b)*r,y,z+Math.cos(b)*d];
    this.face(type,col,[A,B,[x,y+h,z]],null,1.04);this.face(type,col,[B,A,[x,y-h,z]],null,.79)
   }
  }
  finish(parent){
   for(const [kind,b] of Object.entries(this.data)){
    const geo=new T.BufferGeometry();
    for(const [key,a,s] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.cs,3]])geo.setAttribute(key,new T.Float32BufferAttribute(a,s));
    geo.setIndex(b.i);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,kind==='R'?tintRoof(this.roof):finishes[kind]);
    mesh.castShadow=kind!=='G'&&kind!=='L';mesh.receiveShadow=true;
    mesh.userData.roofTiles=kind==='R';parent.add(mesh)
   }
   this.data={}
  }
 }
 return {Kit,tintRoof,sunlight}
})();

class NoeulHouse extends joinery.Kit{
 constructor(p,far=false){
  super(p,far);const n=this.n;
  this.back=this.d*.5-.11;this.sm=317+n*3104;
  this.log=['#a06a48','#8f5b43','#a9714b','#a67a52','#93624a'][n%5];
  this.edge=['#cf9560','#cb8553','#dfa466','#d4925c'][n%4];
  this.deep='#5c3b36';this.honey='#f5bb5b';this.bone='#ffefcd';
  this.stone=['#cbb9a2','#b4afa6','#c1aca1','#c4b48e','#b5ab94'][n%5];
  this.light='#e5cfab';this.petal=['#ef5448','#f9828a','#ffde93','#ee886c','#ffacac'][n%5];
  this.leaves=['#2d5534','#46743d','#729739','#709c48']
 }
 roll(){return (this.sm=Math.imul(1664525,this.sm)+1013904223>>>0)/4294967296}
 wood(x,y,z,w,h,d,c=this.log){this.box(x,y,z,w,h,d,c,'W')}
 pin(x,y,z,r=.038){if(!this.far)this.disk(x,y,z,r,this.honey,'C',7)}
 diamond(x,y,z,r,c,k=1){this.face('C',c,[[x-r,y,z],[x,y-r*k,z],[x+r,y,z],[x,y+r*k,z]])}
 star(x,y,z,r,c=this.honey,N=8){
  for(let j=0;j<N;j++){
   const a=j*TAU/N,pt=t=>[x+Math.cos(t)*r*.3,y+Math.sin(t)*r*.3,z];
   this.face('C',c,[[x,y,z],pt(a-PI/N),[x+Math.cos(a)*r,y+Math.sin(a)*r,z],pt(a+PI/N)])
  }
 }
 climber(x,y,z,len=.91,wind=.18,flower=true){
  if(this.far)return;
  let px=x,py=y;
  for(let i=0;i<len*6;i++){
   const f=(i+.5)/Math.ceil(len*6),X=x+wind*Math.sin(f*4.33)*f,Y=y-f*len,r=.186*(1.25-f*.56);
   this.beam(px,py,z,X,Y,z,.026,.029,'#436132','C');
   px=X;py=Y;
   for(let s of [-1,1]){
    const u=X+s*r*.57,v=Y+this.roll()*.08;
    this.face('C',this.leaves[Math.floor(this.roll()*4)],[[u-s*r*.56,v,z],[u,v-r*.89,z+r*.97],[u+s*r,v-r*.73,z+r*.75],[u+s*r*.87,v+r*.18,z+r*.16],[u,v+r*.44,z+.025]])
   }
   if(flower&&this.roll()<.4)this.jewel(X+.08,Y,z+.191,.083,.08,.088,this.roll()>.27?this.petal:this.bone,'C',4)
  }
 }
 flowers(x,y,z,w,d=.34){
  if(this.far)return;
  this.wood(x,y,z+d*.46,w,.24,d,this.edge);this.wood(x,y+.1,z+d*.501,w+.09,.064,d+.054);
  for(let s of [-1,1]){
   this.wood(x+s*w*.38,y-.089,z+d*.5,.083,.329,d+.045);
   this.pin(x+s*w*.38,y+.07,z+d+.034)
  }
  const n=Math.ceil(w*5);
  for(let i=0;i<n;i++){
   const X=x-w*.5+(i+.5)*w/n,v=z+d*.73;
   this.jewel(X,y+.18,v,.227,.176,.18,this.leaves[i%4],'C',4);
   this.jewel(X+.02,y+.235+this.roll()*.134,v+.08,.102,.095,.098,i%3?this.petal:this.bone,'C',5);
   if(i%4===2)this.climber(X,y+.22,v+.14,.43,.137,false)
  }
 }
 lamp(x,y,z){
  if(this.far)return;
  const u=z+.297;
  this.wood(x,y+.236,z,.123,.453,.187);this.box(x,y+.36,z+.151,.067,.071,.49,this.deep);
  this.cone(x,y-.217,u,.139,.162,.4,'#ffe095','L',6);
  for(let j=0;j<6;j++)this.box(x+.151*Math.sin(j*PI/3),y-.018,u+.151*Math.cos(j*PI/3),.033,.445,.031,this.deep);
  this.cone(x,y+.16,u,.222,.039,.175,this.deep,'C',6);this.cone(x,y-.31,u,.078,.196,.114,this.log,'C',6);
  this.jewel(x,y-.352,u,.071,.081,.071,this.honey)
 }
 arch(x,b,z,w,h,c,type='C'){
  const r=w*.5,y=b+h-r;
  if(h-r>.001)this.rect(x,b,z,w,h-r,c,type);
  const pts=[[x-r,y,z],[x+r,y,z]],uv=[[0,.61],[1,.61]];
  for(let j=1;j<14;j++){
   const a=PI*j/14;pts.push([x+r*Math.cos(a),y+r*Math.sin(a),z]);uv.push([.5+Math.cos(a)*.5,.61+.39*Math.sin(a)])
  }
  this.face(type,c,pts,uv)
 }
 roundel(x,y,z,r,star=false){
  this.disk(x,y,z,r+.168,this.deep);this.disk(x,y,z+.016,r,'#fffaeb','G');
  if(this.far)return;
  this.arc(x,y,z+.046,r,.1,this.edge);this.arc(x,y,z+.052,r+.09,.037,this.honey);
  for(let j=0;j<4;j++){
   const dx=r*Math.cos(j*PI/4),dy=r*Math.sin(j*PI/4);
   this.beam(x-dx,y-dy,z+.074,x+dx,y+dy,z+.074,.042,.048,this.log)
  }
  this.disk(x,y,z+.104,r*.263,this.log);
  if(star)this.star(x,y,z+.116,r*.451);else this.pin(x,y,z+.119,.081);
  if(r>.32)this.glassRose(x,y,z+.128,r)
 }
 shutter(x,y,z,w,h,side){
  this.wood(x,y,z,w,h,.088,this.trim);
  for(const s of [-1,1]){
   this.wood(x,y+s*h*.405,z+.064,w+.011,.073,.043,this.log);
   this.wood(x+s*w*.433,y,z+.047,.035,h,.047,this.trim);
   this.pin(x-s*w*.32,y+s*h*.405,z+.092,.03)
  }
  this.beam(x+w*.41*side,y-h*.368,z+.063,x-w*.41*side,y+h*.368,z+.063,.048,.041,this.log)
 }
 window(x,b,z,w,h,style=0,shut=false,flowers=false){
  const r=w*.5,a=style===1,fr=style===2?this.bone:this.log,H=a?h-r:h;
  if(a){this.arch(x,b-.1,z+.033,w+.27,h+.24,this.deep);this.arch(x,b,z+.064,w,h,'#fff9eb','G')}
  else{this.rect(x,b-.106,z+.031,w+.266,h+.25,this.deep);this.rect(x,b,z+.064,w,h,'#fff8ed','G')}
  this.wood(x,b-.081,z+.104,w+.381,.131,.269,style===2?this.bone:this.edge);
  if(this.far)return;
  for(let s of [-1,1]){
   this.wood(x+s*(r+.05),b+H*.5,z+.092,.135,H+.12,.15,fr);
   const sw=Math.min(.426,w*.406);
   if(shut)this.shutter(x+s*(r+.146+sw/2),b+H*.5,z+.057,sw,H+.066,s)
  }
  if(a){
   this.arc(x,b+H,z+.142,r,.105,fr,0,PI,15);
   for(let j=1;j<=3;j++)this.beam(x,b+H,z+.103,x+r*Math.cos(j*PI/4),b+H+r*Math.sin(j*PI/4),z+.103,.042,.044,fr);
   this.pin(x,b+H+r+.069,z+.149,.084)
  }else{
   this.wood(x,b+h+.068,z+.106,w+.28,.109,.144,fr);
   this.wood(x,b+h+.145,z+.132,w+.399,.066,.21,this.edge)
  }
  this.wood(x,b+H-.012,z+.098,w+.046,.067,.076,fr);
  const div=w>1.53?3:2;
  for(let j=1;j<div;j++)this.wood(x-r+j*w/div,b+H*.5,z+.097,.051,H,.068,fr);
  if(H>.72)this.wood(x,b+H*.596,z+.088,w,.054,.062,fr);
  if(style===3&&H>.7)for(let i=0;i<div;i++){
   const R=w/div*.5,X=x-r+R+2*R*i,t=b+H*.59;
   for(const s of [-1,1])for(const m of [-1,1])this.beam(X,t+s*.351*H,z+.122,X+m*R,t,z+.122,.025,.027,this.bone)
  }
  if(flowers)this.flowers(x,b-.17,z+.161,w+.205)
 }
 archE(x,b,z,w,h,ry,c,type='C'){
  const r=w*.5,y=b+h-ry;if(h-ry>.001)this.rect(x,b,z,w,h-ry,c,type);
  const pts=[[x-r,y,z],[x+r,y,z]],uv=[[0,.61],[1,.61]];
  for(let j=1;j<16;j++){const a=PI*j/16;pts.push([x+r*Math.cos(a),y+ry*Math.sin(a),z]);uv.push([.5+Math.cos(a)*.5,.61+.39*Math.sin(a)])}
  this.face(type,c,pts,uv)
 }
 arcE(x,y,z,rx,ry,t,d,col,type='C',n=18){
  for(let i=0;i<n;i++){const p=a=>[x+rx*Math.cos(a),y+ry*Math.sin(a),z],A=p(PI*i/n),B=p(PI*(i+1)/n);this.beam(...A,...B,t,d,col,type)}
 }
 doorway(z,market,lamps){
  const b=.36,w=1.78,r=w/2,leaf=1.88,ry=.5,h=leaf+ry,y=b+leaf,wide=market?2.62:2.74,st=this.n%3;
  for(let j=0;j<2;j++){
   const d=1.12-.46*j,t=(j+1)*b*.5;
   this.box(0,t/2-.1,z+d*.48,wide-j*.26,t+.19,d,this.stone,'S');
   this.box(0,t-.05,z+d*.49,wide+.05-j*.26,.11,d+.07,this.light,'S')
  }
  this.archE(0,b-.01,z+.036,w+.42,h+.2,ry+.2,this.deep);
  this.archE(0,b,z+.061,w,h,ry,this.trim,'W');
  if(this.far)return;
  // 돌 문틀 + 굵은 나무 아치
  this.arcE(0,y,z+.15,r+.1,ry+.1,.2,.26,this.edge,'W');
  this.archE(0,y+.02,z+.085,w-.1,ry-.06,ry-.06,'#ffdf98','G');
  for(const a of [.27,.5,.73])this.beam(0,y,z+.13,(r-.06)*Math.cos(PI*a),y+(ry-.05)*Math.sin(PI*a),z+.13,.055,.055,this.edge);
  this.wood(0,y,z+.13,w+.06,.13,.16,this.edge);
  const N=st===1?8:7,pw=(w-.06)/N;
  for(let i=0;i<N;i++)this.wood((i-(N-1)/2)*pw,b+leaf/2,z+.1+(i%2)*.012,pw-.018,leaf-.05,.06,this.trim);
  for(const s of [-1,1]){
   this.wood(s*(r+.1),b+leaf/2,z+.13,.2,leaf+.06,.26,this.edge);
   this.box(s*(r+.1),b+.12,z+.15,.32,.28,.36,this.light,'S');
   this.wood(s*(r+.1),y-.05,z+.14,.3,.14,.32,this.log)
  }
  if(st===1){                         // 두 짝 문
   this.wood(0,b+leaf/2,z+.155,.07,leaf-.05,.05,this.edge);
   for(const s of [-1,1]){
    this.rect(s*.43,b+.98,z+.137,.52,.66,this.deep);this.rect(s*.43,b+1.02,z+.142,.44,.58,'#fff3d6','G');
    this.wood(s*.43,b+1.31,z+.155,.44,.045,.03,this.edge);this.wood(s*.43,b+1.31,z+.155,.045,.58,.03,this.edge);
    this.wood(s*.43,b+.46,z+.145,.56,.6,.04,this.trim);
    this.arc(s*.12,b+.78,z+.19,.05,.026,this.honey,0,TAU,12)
   }
  }else{
   if(st===0){this.disk(0,b+1.33,z+.142,.33,this.deep,'C',20);this.disk(0,b+1.33,z+.147,.26,'#fff3d6','G',20);this.arc(0,b+1.33,z+.17,.25,.07,this.honey,0,TAU,20);
    this.wood(0,b+1.33,z+.165,.5,.045,.03,this.edge);this.wood(0,b+1.33,z+.165,.045,.5,.03,this.edge)}
   else{this.rect(0,b+1.02,z+.137,1.02,.62,this.deep);this.rect(0,b+1.06,z+.142,.94,.54,'#fff3d6','G');for(const u of [-.16,.16])this.wood(u,b+1.33,z+.155,.045,.54,.03,this.edge)}
   for(const Y of [b+.3,b+1.72]){this.box(-r*.42,Y,z+.165,w*.56,.1,.05,this.deep);this.diamond(-r*.42+w*.28,Y,z+.192,.1,this.deep);this.pin(-r+.14,Y,z+.194,.04)}
   this.arc(r-.24,b+.74,z+.19,.075,.032,this.honey,0,TAU,13);this.jewel(r-.24,b+.83,z+.19,.06,.07,.06,this.honey)
  }
  for(const [X,Z] of lamps)this.lamp(X,2.1,z+Z)
 }
 // 납작한 조각 (하트 · 초승달 · 배): 바깥선을 따라 앞 · 뒤 · 옆면. o: 부채꼴의 중심
 plate(pts,z,depth,col,edge=col,o=null){
  const n=pts.length,c=o||[pts.reduce((t,p)=>t+p[0],0)/n,pts.reduce((t,p)=>t+p[1],0)/n],h=depth/2;
  for(let i=0;i<n;i++){const A=pts[i],B=pts[(i+1)%n];
   this.face('C',col,[[...c,z+h],[...A,z+h],[...B,z+h]],null,1);this.face('C',col,[[...c,z-h],[...B,z-h],[...A,z-h]],null,.8);
   this.face('C',edge,[[...A,z-h],[...B,z-h],[...B,z+h],[...A,z+h]],null,.86)}
 }
 crateOf(x,y,z,w,h,d,fill){
  this.wood(x,y+h/2,z,w,h,d,this.edge);for(const k of [-1,1])this.wood(x+k*w*.45,y+h/2,z+d/2+.02,.09,h+.04,.05);this.wood(x,y+h*.86,z+d/2+.02,w+.03,.08,.05);
  if(!fill)return;const n=this.far?0:8;for(let m=0;m<n;m++)this.blob(x+(m%4-1.5)*w*.225,y+h+.04,z+(m>3?.21:-.21)*d,w*.125,.13,.14,fill[(m*7+x*3|0)%fill.length],8,6)
 }
 // 가게마다 멀리서도 알아보는 큰 상징. 현관 지붕(또는 발코니 난간) 위에 세우고, solids에 적은 것은 부딪혀요
 emblem(role,side,left,z,H,peak){
  const k=this.kind,balcony=k===1||k===4||k===7,gold=this.honey,iron='#4d4a5c',red='#dc3a2c',cream='#fff4d9',base='#6b4630';
  const solid=(x,q,r)=>this.solids.push([x,q,r]);
  const top=fn=>this.at(0,balcony?4.02:4.0,z+(balcony?1.24:k===3?1.22:1.0),0,fn);   // 가운데 상징의 자리
  const gx=-side*left*.62;                                                          // 땅에 놓는 소품 (진열대 반대쪽)
  const disc=(x,y,q,r,c,n=24)=>this.disk(x,y,q,r,c,'C',n);
  if(role==='bake'){
   const x=side*left*.62,y=3.62;                     // 프레첼
   const P=[[-.4,-.58],[-.12,-.08],[.14,.2],[.52,.5],[.86,.26],[.76,-.3],[.34,-.7],[0,-.78],[-.34,-.7],[-.76,-.3],[-.86,.26],[-.52,.5],[-.14,.2],[.12,-.08],[.4,-.58]];
   this.pipe(P.map(([u,v],i)=>[x+u*1.02,y+.5+v*1.02,z+1.02+(i<4?.12:i>10?-.05:0)]),.19,'#e0893a');
   if(!this.far)for(const [u,v] of [[.62,.44],[.84,0],[.5,-.58],[0,-.76],[-.5,-.58],[-.84,0],[-.62,.44],[.3,.36],[-.3,.36]])this.blob(x+u*1.02,y+.5+v*1.02,z+1.2,.045,.045,.04,'#fff6e2',6,4);
   for(const q of [-1,1])this.beam(x+q*.5,3.1,z+.1,x+q*.5,3.42,z+.95,.12,.12,this.log);
   const X=-side*(left+.52),br='#c98e6c';            // 옆벽 벽돌 화덕
   this.box(X,1.25,.25,1.3,2.5,2.3,br,'S');this.box(X,2.56,.25,1.46,.2,2.46,this.light,'S');
   this.box(X,4.5,-.05,.95,4.1,1.1,br,'S');this.box(X,6.6,-.05,1.18,.24,1.34,this.light,'S');this.cone(X,6.7,-.05,.3,.24,.6,this.edge,'C',10);
   this.archE(X,.55,1.42,.86,1.0,.4,this.deep);this.archE(X,.62,1.43,.68,.84,.32,'#ff9a3c','L');this.arcE(X,1.15,1.45,.47,.44,.14,.12,this.light,'S');solid(X,.3,1.05)
  }else if(role==='post')top(()=>{
   this.box(0,0,0,1.9,1.16,.16,this.deep);this.box(0,0,.05,1.78,1.04,.14,cream);
   for(const q of [-1,1]){this.beam(q*.86,.48,.14,0,-.08,.14,.07,.03,'#c9874e','C');this.beam(q*.86,-.48,.13,q*.22,.05,.13,.04,.02,'#dcb68a','C')}
   disc(0,-.06,.17,.2,'#d23b32',18);this.star(0,-.06,.18,.14,'#ffd9a0',5);
   this.at(gx,-4.02,.51,0,()=>{                      // 빨간 우체통
    this.cone(0,0,0,.36,.36,.16,this.deep,'C',14);this.cone(0,.15,0,.3,.3,1.0,red,'C',14);this.cone(0,1.14,0,.36,.36,.1,'#b52a26','C',14);this.blob(0,1.22,0,.33,.26,.33,'#e0453a',14,8);
    this.box(0,.96,.29,.36,.07,.06,this.deep);this.rect(0,.5,.305,.3,.24,'#fff1d2')
   });solid(gx,z+1.75,.42)
  });
  else if(role==='farm'){
   top(()=>{
    this.blob(0,.02,0,.56,.52,.56,red,18,12);this.blob(.2,.22,.4,.12,.1,.08,'#ffb39a',10,6);
    this.beam(0,.42,0,.1,.84,0,.09,.09,base,'C');this.face('C','#5fa53c',[[.08,.62,0],[.36,.94,.12],[.78,.86,.08],[.44,.6,.08]])
   });
   for(const q of [-1,1])for(let i=0;i<(q>0?2:1);i++)this.crateOf(q*(left*.62+.1),i*.5,z+1.35,1.1-.2*i,.46,.74,[red,red,'#e9b93c']);
   for(const q of [-1,1])solid(q*(left*.62+.1),z+1.35,.6)
  }else if(role==='maps')this.at(0,4.72,z+.16,0,()=>{
   disc(0,0,0,.78,this.deep,28);disc(0,0,.02,.7,'#fff1cf',28);this.arc(0,0,.03,.62,.05,gold,0,TAU,28);
   this.star(0,0,.05,.6,'#1f5f8d',8);this.star(0,0,.06,.62,'#d9482f',4);disc(0,0,.08,.1,gold,14)
  });
  else if(role==='inn'){
   top(()=>{                                         // 초승달과 별
    const out=[],a0=.72;for(let i=0;i<=18;i++){const a=a0+(TAU-2*a0)*i/18;out.push([.72*Math.cos(a),.72*Math.sin(a)])}
    const inn=[],cx=.36,r2=Math.hypot(.72*Math.cos(a0)-cx,.72*Math.sin(a0)),b0=Math.atan2(.72*Math.sin(a0),.72*Math.cos(a0)-cx);
    for(let i=0;i<=18;i++){const a=b0+(TAU-2*b0)*i/18;inn.push([cx+r2*Math.cos(a),r2*Math.sin(a)])}
    for(let i=0;i<18;i++)for(const [q,f] of [[.1,1],[-.1,.8]])this.face('C','#ffd35e',[[...out[i],q],[...inn[i],q],[...inn[i+1],q],[...out[i+1],q]],null,f);
    for(const L of [out,inn])for(let i=0;i<18;i++)this.face('C','#d99a2e',[[...L[i],-.1],[...L[i+1],-.1],[...L[i+1],.1],[...L[i],.1]]);
    const st=Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?.13:.31;return [.42+r*Math.cos(a),.1+r*Math.sin(a)]});this.plate(st,0,.16,'#fff0ae','#e0ad48',[.42,.1]);
    for(const q of [-.3,.1])this.box(q,-.78,-.05,.09,.3,.09,iron)
   });
   this.box(gx+.1,.3,z+1.3,.95,.6,.5,'#a8603a','W');for(const q of [-.28,.28])this.box(gx+.1+q,.3,z+1.56,.09,.62,.04,gold);this.box(gx,.78,z+1.28,.7,.36,.42,'#3f7f86','W');this.box(gx,.78,z+1.5,.16,.12,.04,gold);solid(gx+.1,z+1.3,.55)
  }else if(role==='wares')top(()=>{                  // 큰 찻주전자
   const c='#3f8fb0',l='#fff1d2';this.blob(0,-.08,0,.55,.46,.5,c,18,12);this.cone(0,.28,0,.32,.26,.1,l,'C',16);this.blob(0,.4,0,.27,.13,.27,c,14,8);this.blob(0,.58,0,.09,.1,.09,gold,10,6);
   this.pipe([[.42,-.2,0],[.72,-.06,0],[.78,.2,0],[.95,.36,0]],.1,c,14,8,false);this.pipe([[-.42,.2,0],[-.82,.3,0],[-.9,-.06,0],[-.46,-.3,0]],.07,l,18,7,false);
   for(let i=0;i<5;i++)this.blob(-.32+i*.16,-.06+(i%2)*.05,.47,.05,.05,.04,l,6,4);this.cone(0,-.6,0,.3,.36,.1,l,'C',16)
  });
  else if(role==='leather')top(()=>{                 // 엇갈린 망치와 붓
   disc(0,.02,-.05,.78,this.deep,28);disc(0,.02,-.03,.7,'#ffe3ad',28);this.arc(0,.02,-.02,.62,.05,gold,0,TAU,28);
   this.beam(-.52,-.5,.06,.36,.38,.06,.13,.12,'#b5753f');this.at(.42,.44,.06,0,()=>this.beam(-.27,.27,0,.27,-.27,0,.26,.24,iron,'C'));
   this.beam(.52,-.5,.18,-.2,.22,.18,.1,.09,'#cf5a3c','C');this.beam(-.18,.2,.18,-.32,.34,.18,.15,.12,gold,'C');this.beam(-.3,.32,.18,-.54,.56,.18,.2,.13,'#3b2c33','C')
  });
  else if(role==='mill'){
   const sack=(x,y,q,k)=>{this.blob(x,y+.36*k,q,.42*k,.4*k,.34*k,'#f7dca4',14,9);this.cone(x,y+.68*k,q,.14*k,.22*k,.18*k,'#f7dca4','C',10);this.cone(x,y+.66*k,q,.17*k,.17*k,.07*k,red,'C',10)};
   top(()=>{sack(0,-.62,0,1.3);for(const [a,c] of [[-.3,0],[0,.06],[.3,0]]){this.beam(0,-.3,.43,Math.sin(a)*.42,-.3+Math.cos(a)*.5,.43,.035,.03,'#c98a2c','C');for(let i=0;i<3;i++)for(const q of [-1,1])this.blob(Math.sin(a)*(.24+i*.09)+q*.05,-.3+Math.cos(a)*(.26+i*.1),.45,.04,.065,.03,'#e8a838',6,5)}});
   sack(gx,0,z+1.35,1.05);sack(gx+.72,0,z+1.25,.9);sack(gx+.34,.0,z+1.75,.8);solid(gx+.3,z+1.45,.72)
  }else if(role==='stable')top(()=>{                 // 말굽
   const p=[];for(let i=0;i<=14;i++){const a=-PI*.28+PI*1.56*i/14;p.push([.55*Math.cos(a),.1+.62*Math.sin(a),0])}
   this.pipe(p,.15,'#e2b04a',40,8,false);for(const i of [1,3,5,9,11,13])this.blob(p[i][0],p[i][1],.13,.045,.045,.04,this.deep,6,4);this.wood(0,-.55,-.02,1.1,.12,.2)
  });
  else if(role==='news')top(()=>{                    // 펼친 신문
   for(const q of [-1,1])this.at(q*.52,0,0,q*-.16,()=>{this.box(0,0,0,1.02,1.24,.07,cream);if(this.far)return;
    if(q<0){this.rect(0,.3,.045,.82,.2,this.deep);this.rect(-.2,-.22,.045,.4,.4,'#4a9aa0');for(let i=0;i<4;i++)this.rect(.22,-.24+i*.12,.045,.34,.045,'#7d6d63')}
    else for(let i=0;i<7;i++)this.rect(i%7===6?-.12:0,-.46+i*.14,.045,i===6?.6:.82,.05,i===6?red:'#7d6d63')})
  });
  else if(role==='archive')top(()=>{                 // 펼친 책
   for(const q of [-1,1]){const c=q*.7;
    this.face('C','#2f4f86',[[0,-.42,.06],[q*.98,-.3,.12],[q*.98,.62,-.22],[0,.5,-.28]]);
    for(let i=0;i<4;i++){const e=i*.035;this.face('C',i%2?'#f1ddb0':cream,[[0,-.36+e,.1+e],[c*.5,-.22+e,.18+e],[c*.5,.66+e,-.12+e],[0,.52+e,-.2+e]]);this.face('C',i%2?'#f1ddb0':cream,[[c*.5,-.22+e,.18+e],[q*.9,-.27+e,.16+e],[q*.9,.6+e,-.14+e],[c*.5,.66+e,-.12+e]])}
    if(!this.far)for(let i=0;i<4;i++)this.beam(q*.2,-.02+i*.14,.27-i*.048,q*.78,-.02+i*.14,.27-i*.048,.03,.02,'#8a7565','C')}
   this.face('C',red,[[-.05,.6,-.02],[.07,.6,-.02],[.07,-.52,.36],[-.05,-.52,.36]])
  });
  else if(role==='fish')top(()=>{                    // 접시 위 생선
   disc(0,0,-.06,.8,'#3d7fa6',30);disc(0,0,-.03,.7,cream,30);this.arc(0,0,-.02,.52,.03,'#9fc6d4',0,TAU,30);
   this.blob(.08,0,.06,.56,.3,.15,'#ff9a45',18,10);this.plate([[-.36,0],[-.68,.26],[-.6,0],[-.68,-.26]],.06,.1,'#f0742f','#d95f22',[-.55,0]);
   this.plate([[-.12,.18],[.2,.21],[.04,.42]],.06,.07,'#e26a2c');this.blob(.36,.06,.18,.06,.06,.04,cream,8,6);this.blob(.38,.06,.215,.03,.03,.02,'#2b2430',6,4);
   for(const q of [-.02,.12])this.arc(q,0,.205,.13,.022,'#ffd09a',-1.1,1.1,8);
   for(const q of [-1,1]){this.beam(q*1.02,-.62,0,q*1.02,.24,0,.07,.05,'#dfe3ea','C');if(q<0)for(let i=-1;i<2;i++)this.beam(q*1.02+i*.075,.24,0,q*1.02+i*.075,.58,0,.04,.04,'#dfe3ea','C');else this.blob(q*1.02,.42,0,.09,.24,.03,'#dfe3ea',8,8)}
  });
  else if(role==='union')top(()=>{                   // 저울
   this.beam(0,-.6,0,0,.56,0,.12,.1,gold,'C');this.cone(0,-.68,0,.36,.2,.14,gold,'C',14);this.blob(0,.64,0,.12,.13,.12,red,10,7);this.beam(-.78,.36,0,.78,.52,0,.09,.08,gold,'C');
   for(const [q,y] of [[-.76,.36],[.76,.51]]){for(const e of [-.24,.24])this.beam(q,y,0,q+e,y-.56,0,.025,.025,this.deep,'C');this.cone(q,y-.7,0,.14,.32,.15,gold,'C',14)}
   for(let i=0;i<3;i++)this.cone(.76+(i-1)*.13,-.04+(i%2)*.05,(i%2)*.08,.1,.1,.06,'#ffe08a','C',10);this.box(-.76,-.18,0,.26,.24,.24,'#b5753f','W')
  });
  else if(role==='fisher'||role==='boats')top(()=>{
   if(role==='fisher'){                              // 구명 튜브와 갈고리
    const N=this.far?12:32,ring=a=>[.52*Math.cos(a),.52*Math.sin(a),0];
    for(let q=0;q<8;q++)this.pipe([0,1,2,3].map(i=>ring(TAU*(q+i/3)/8)),.17,q%2?cream:red,this.far?3:6,8,false);
    return
   }
   const hull=[[-.86,-.12],[-.56,-.5],[.5,-.5],[.92,-.06]];this.plate(hull,0,.42,'#b5552f','#8f3f24',[0,-.3]);this.box(.03,-.08,0,1.74,.08,.5,gold);   // 돛단배
   this.beam(-.02,-.1,0,-.02,.98,0,.07,.07,base);this.plate([[.06,-.0],[.72,.02],[.06,.88]],0,.04,cream,'#e2cfa4');this.plate([[-.1,.04],[-.62,.04],[-.1,.72]],0,.04,'#f2c46a','#d9a548');
   this.plate([[-.02,.98],[.32,1.06],[-.02,1.16]],0,.03,red)
  });
  else if(role==='ranger')top(()=>{                  // 소나무
   this.cone(0,-.68,0,.13,.1,.34,base,'C',8);for(const [y,r,h,c] of [[-.42,.62,.62,'#2f7a46'],[-.06,.48,.56,'#3a8c4f'],[.26,.33,.54,'#4a9f58']])this.cone(0,y,0,r,.03,h,c,'C',9);this.star(0,.84,.02,.15,gold,5)
  });
  else if(role==='court'&&this.label==='연못지기 집')top(()=>{   // 연꽃
   this.cone(0,-.52,0,.74,.8,.09,'#4b9a52','C',18);
   for(const [n,r,h,t,c] of [[8,.62,.34,.0,'#ff9fc0'],[8,.44,.52,.4,'#ffb7d0'],[6,.24,.62,.1,'#ffd3e2']])for(let i=0;i<n;i++)this.at(0,-.42,0,TAU*i/n+t,()=>{
    this.face('C',c,[[-.17,.04,r*.35],[0,0,.04],[.17,.04,r*.35],[.12,h*.72,r*.86],[0,h,r],[-.12,h*.72,r*.86]],null,[.86,.7,.86,1,1.06,1])});
   this.blob(0,-.24,0,.16,.12,.16,'#ffd24a',10,6)
  });
  else if(role==='court')top(()=>{                   // 하트
   const p=[];for(let i=0;i<30;i++){const t=TAU*i/30;p.push([.0425*16*Math.sin(t)**3,.0425*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+.04])}
   this.plate(p,0,.26,'#e8483f','#b52f33',[0,0]);this.plate(p.map(([x,y])=>[x*.74,y*.74]),.15,.06,'#f7776a','#e8483f',[0,0]);this.blob(-.3,.26,.2,.09,.07,.04,'#ffd9d0',8,6)
  });
  else if(role==='fruit'){                           // 수박 한 조각
   const x=side*left*.62,arc=r=>Array.from({length:17},(_,i)=>[r*Math.cos(PI+PI*i/16),r*Math.sin(PI+PI*i/16)]);
   this.at(x,4.12,z+.98,0,()=>{
    this.plate(arc(.98),0,.24,'#3b8f43','#2f7a3a',[0,0]);this.plate(arc(.88),.02,.26,'#e9f3c4','#e9f3c4',[0,0]);this.plate(arc(.8),.04,.28,'#ef4b45','#ef4b45',[0,0]);
    if(!this.far)for(const [u,v] of [[-.5,-.18],[-.24,-.3],[0,-.18],[.24,-.32],[.5,-.18],[-.12,-.54],[.14,-.56]])this.blob(u,v,.19,.04,.065,.02,'#3a2529',6,5)
   });
   for(const q of [-1,1])this.beam(x+q*.45,2.9,z+.1,x+q*.45,3.3,z+.9,.12,.12,this.log)
  }
 }
 rail(x,y,z,len){
  this.wood(x,y+.944,z,len+.149,.107,.135,this.edge);this.wood(x,y+.137,z,len+.113,.111,.131);
  const n=Math.ceil(len/.291);
  for(let j=0;j<=n;j++){
   const X=x-len/2+len*j/n,p=j===0||j===n||j%5===0,r=p?.127:.063;
   this.wood(X,y+.519,z,r,.95,r);
   if(p)this.jewel(X,y+1.056,z,.099,.125,.096,this.honey,'C',4)
  }
 }
 porch(z,w,t,style){
  const balcony=style===1,f=z+(balcony?1.047:.905);
  this.wood(0,t-.195,(f+z)/2,w,.236,f-z+.158);this.wood(0,t-.068,f,w+.158,.133,.226,this.edge);
  for(let s of [-1,1]){
   const x=s*(w/2-.168);
   if(style){
    this.wood(x,t*.48-.067,f-.137,.208,t-.18,.207);
    this.box(x,.126,f-.137,.356,.56,.356,this.stone,'S');
    for(const Y0 of [.421,t-.369,t-.14])this.wood(x,Y0,f-.137,.297,.103,.287,this.edge);
    this.beam(x,t-.974,f-.137,x-s*.623,t-.277,f-.137,.144,.152,this.edge)
   }else{
    this.beam(x,t-1.037,z+.074,x,t-.269,f-.073,.129,.148,this.edge);
    this.wood(x,t-.436,(f+z)/2,.125,.133,f-z+.135)
   }
  }
  if(balcony){
   this.rail(0,t-.03,f,w-.133);
   for(const s of [-1,1]){
    this.at(s*(w/2-.068),t-.03,(f+z)/2,PI/2,()=>this.rail(0,0,0,f-z-.068));
    if(!['post','leather','news','fish','union'].includes(this.role))this.flowers(s*(w/2-.742),t+.812,f+.041,1.121,.236)   // 상징이 걸리는 난간은 비워 둬요
   }
  }else{
   this.shed(0,w+.345,z-.127,t+.398,f+.238,t-.034);
   if(style===2&&!this.far)for(let j=0;j<=11;j++)if(!this.label||j<1||j>10)this.climber(w*(j/11-.5),t+.016,f+.313,.142+this.roll()*.277,.097,true)
  }
  this.frontage=f+(balcony?.24:.47);this.badgeH=(t-(balcony?.2:.3))*HK
 }


 shed(x,w,z0,y0,z1,y1){
  const d=Math.hypot(z1-z0,y1-y0),l=x-w/2,r=x+w/2;
  this.face('R','#ffffff',[[l,y1,z1],[r,y1,z1],[r,y0,z0],[l,y0,z0]],[[0,0],[w/4.26,0],[w/4.26,d/3],[0,d/3]],[.99,.99,.64,.64]);
  this.wood(x,y1-.062,z1,w+.117,.164,.131);
  this.wood(x,y1-.005,z1+.062,w+.123,.051,.062,this.edge);
  for(let X of [l,r])this.beam(X,y0-.054,z0,X,y1-.058,z1,.14,.149)
 }
 // One profile for both sides of the roof, the infill and the bargeboards.
 makeRoof(x,z,width,depth,e,rise,hip=0,over=.46,ends=true,mode='main'){
  over*=mode==='main'?HO:1.25;const half=width*.5,B=half+over,D=depth*.5+over*.92,top=e+rise,E=D-hip,main=mode==='main';
  const slope=[[0,top,E],[.76,e+rise*.139,D-hip*.24],[1,e,D]];
  for(let side of [-1,1]){
   for(let i=1;i<3;i++){
    const [a,A,m]=slope[i-1],[b,H,n]=slope[i],x1=x+side*a*B,x2=x+side*b*B;
    const pts=[[x2,H,z-n],[x2,H,z+n],[x1,A,z+m],[x1,A,z-m]],v=t=>Math.hypot(B,rise)*(1-t)/3.03;
    this.face('R','#ffffff',pts,[[0,v(b)],[n*2/4.12,v(b)],[(n+m)/4.12,v(a)],[(n-m)/4.12,v(a)]],i===1?[1.046,1.046,.86,.86]:[.92,.92,1.046,1.046]);
    this.face('C',this.log,pts.map(([X,Y,Z])=>[X,Y-.12,Z]),null,.65);
    for(let s of [-1,1]){
     const d=main?.33:.18,h=main?.25:.16;
     this.beam(x1,A-.073,z+s*m,x2,H-.073,z+s*n,d,h,this.log);
     if(!this.far&&hip===0)this.beam(x1,A-.021,z+s*(m+h*.54),x2,H-.022,z+s*(n+h*.54),.062,.043,this.edge);
     if(!this.far&&hip)this.beam(x1,A+.033,z+s*m,x2,H+.028,z+s*n,.118,.124,this.edge)
    }
   }
   this.wood(x+side*B,e-.089,z,.171,main?.235:.153,2*D+.158);
   this.wood(x+side*(B+.057),e+.018,z,.132,.06,2*D+.24,this.edge);
   if(!this.far&&main){
    const N=Math.ceil(depth/.761);
    for(let j=0;j<=N;j++){
     const u=z-depth*.5+j*depth/N;
     this.beam(x+side*(half-.059),e-.488,u,x+side*B,e-.155,u,.102,.094)
    }
   }
  }
  this.wood(x,top+.024,z,.22,.162,E*2+.236);
  this.wood(x,top+.109,z,.246,.069,E*2+.349,this.edge);
  for(let s of [-1,1]){
   const end=z+s*E;
   if(!this.far&&(ends||s===1)){
    this.cone(x,top+.082,end,.124,.087,.213,this.edge,'C',6);
    this.jewel(x,top+.321,end,.104,.218,.104,this.honey,'C',6)
   }
   if(hip){
    const p=(f,h,d,r)=>[x+B*f*r,h,z+s*d],a=p(.76,slope[1][1],slope[1][2],-1),b=p(.76,slope[1][1],slope[1][2],1);
    const uv=(h,w)=>[.5+h,Math.hypot(hip,rise)*w/3];
    this.face('R','#fffcf0',[a,b,[x,top,end]],[uv(-.76*B/4,.24),uv(.76*B/4,.24),uv(0,1)],[1,1,.83]);
    this.face('R','#fffcf0',[p(1,e,D,-1),p(1,e,D,1),b,a],[uv(-B/4,0),uv(B/4,0),uv(.76*B/4,.24),uv(-.76*B/4,.24)]);
    this.wood(x,e-.081,z+s*D,B*2+.143,.227,.187);this.wood(x,e+.014,z+s*D,B*2+.204,.067,.217,this.edge);
    this.wood(x,e-.031,z+s*(D-over*.5),2*B,.145,over*1.4)
   }else if(ends||s===1)this.at(x,0,z+s*depth/2,s===1?0:PI,()=>{
    const sh=B*.76,H=slope[1][1];
    this.face('P',this.wall,[[-half,e-.011,0],[half,e-.011,0],[sh,H,0],[0,top,0],[-sh,H,0]],null,[.42,.42,.79,.51,.79]);
    this.wood(0,e+.065,.057,width+.152,main?.214:.114,.149);
    for(let m of [-1,1]){
     this.beam(m*sh,H-.15,.072,0,top-.14,.072,main?.163:.112,.125);
     if(!this.far&&main){
      this.beam(m*half,e-.06,.106,m*sh,H-.114,.106,.16,.144);
      this.beam(m*width*.275,e+.131,.083,m*.185,top-.554,.083,.131,.122);
      this.beam(m*width*.34,e+.041,.091,m*width*.34,e+rise*(.989-.861*(.34*width/sh)),.091,.15,.137)
     }
    }
    if(main){
     this.wood(0,e+rise*.488,.093,.18,rise*.963,.14);
     if(width>3.41&&rise>2.314){
      const r=Math.min(.92,width*.122,rise*.2);
      const center=e+rise*.366;
      if(['post','watch','inn'].includes(this.role)&&s===1){
       this.disk(0,center,.196,r+.171,this.deep,'C',28);
       this.disk(0,center,.218,r+.053,this.bone,'C',24);
       this.arc(0,center,.225,r+.023,.078,this.honey);
       if(!this.far){
        for(let j=0;j<12;j++){
         const a=TAU*j/12;
         this.diamond(r*.831*Math.sin(a),center+r*.831*Math.cos(a),.229,j%3?.028:.044,this.log)
        }
        this.beam(-.45*r,center+.29*r,.252,0,center,.252,.067,.036,this.deep);
        this.beam(0,center,.252,.665*r,center+.35*r,.252,.053,.041,this.deep);
        this.pin(0,center,.283,.066)
       }
      }else if(['mill','stable','farm'].includes(this.role)&&s===1){
       const m=r*2.39;
       this.rect(0,center-r,.179,m,2*r,this.deep);
       for(let j=0;j<8;j++){
        this.wood(m*(j-3.5)/8,center,.206,m/8-.014,2*r,j%4?.071:.084,this.trim);
       }
       for(const k of [-1,1]){
        this.wood(0,center+k*r,.221,m+.218,.134,.193);
        this.wood(k*m*.5,center,.222,.136,2*r,.201);
        this.beam(k*m*.486,center-.91*r,.26,0,center+.94*r,.26,.088,.083,this.edge)
       }
       this.wood(0,center,.236,.071,2*r,.119);
      }else this.roundel(0,center,.201,r,this.n%2);
      if(!this.far)for(const t of [-1,1]){
       const nx=t*width*.203;
       if(this.n%3===0||this.role==='farm'){
        this.beam(nx,e+.16,.187,nx,center-.02,.187,.076,.081,this.edge);
        this.diamond(nx,e+.223*rise,.242,.153,this.trim,1.48);
        this.pin(nx,e+.223*rise,.253,.066)
       }else this.diamond(nx,e+.18*rise,.188,.112,this.trim,1.42)
      }
     }
    }
   })
  }
 }
 dormer(x,z,y,w,peak,style=1){
  const b=peak*.528,D=2.57;
  this.wood(x,y,z,w+.098,.155,.16);
  this.rect(x,y,z,w,b+.016,this.wall,'P',[.6,.6,.91,.91]);
  for(let s of [-1,1]){
   this.wood(x+s*(w*.5-.049),y+b*.5,z+.032,.117,b+.079,.118);
   this.at(x+s*w*.5,y,z-D*.5,s*PI/2,()=>this.rect(0,0,0,D,b,this.wall,'P',.69))
  }
  this.makeRoof(x,z-D*.5,w,D,y+b,peak-b,0,.212,false,'dormer');
  if(w>2.5){
   for(const m of [-1,1])this.window(x+m*.643,y+.154,z+.074,.886,b-.231,2);
   this.wood(x,y+b*.5,z+.065,.15,b,.114);
   this.roundel(x,y+b+.36,z+.125,.178,true);
   if(!this.far)this.flowers(x,y+.034,z+.187,w-.355,.258)
  }else{
   this.window(x,y+.14,z+.107,Math.min(.906,w*.536),b-(style===1?.14:.215),style);
   this.diamond(x,y+b+.329,z+.117,.125,this.honey,1.22)
  }
 }
 chimney(x,z,b,h){
  this.box(x,b+h*.5,z,.814,h,.762,this.stone,'S');
  this.box(x,b+h-.48,z,.877,.127,.863,this.light,'S');
  this.box(x,b+h-.215,z,.984,.151,.955,this.log);
  this.box(x,b+h-.097,z,1.09,.147,1.032,this.light,'S');
  for(let s of [-1,1]){
   this.cone(x+s*.194,b+h-.04,z,.182,.136,.423,this.edge,'C',8);
   this.cone(x+s*.194,b+h+.381,z,.182,.182,.079,this.log,'C',8)
  }
  this.smoke.push(this.point(x,b+h+.472,z))
 }
 tower(x,z,r,h,roofH){
  const o=-PI/8,K=Math.cos(o),a=h*.457;
  this.cone(x,-.477,z,r,r,a+.48,this.stone,'S',8,o,0,a*.47);
  this.cone(x,a,z,r,r*1.081,.469,this.log,'W',8,o);
  this.cone(x,a+.45,z,r*1.071,r*1.071,h-a-.42,this.wall,'P',8,o,0,1.42);
  for(const [y,R,H,c] of [[.33,1.047,.147,this.light],[a,1.041,.198,this.edge],[a+.414,1.111,.162,this.log],[a+.606,1.099,.067,this.edge],[h-.336,1.113,.197,this.log],[h-.149,1.156,.097,this.edge]])
   this.cone(x,y,z,R*r,R*r,H,c,'C',8,o);
  for(let j=-3;j<=4;j++){
   this.at(x,0,z,j*PI/4,()=>{
    this.wood(r*1.071*Math.sin(PI/8),a+.5+(h-a-.5)*.5,r*1.071*K,.14,h-a-.406,.121);
    if((Math.sign(x)===Math.sign(j)&&Math.abs(j)<=2)||!j){
     this.window(0,h-2.427,r*1.071*K,.74,1.63,1,false,j===0);
     this.window(0,.973,r*K,.654,1.405,1)
    }
   })
  }
  const levels=[0,.17,.48,.79,1],rad=[1.31,.987,.581,.27,.04];
  this.cone(x,h-.121,z,r*1.144,r*1.32,.17,this.log,'W',8,o);
  for(let i=0;i<4;i++){
   const t=levels[i],u=levels[i+1];
   this.cone(x,h+t*roofH,z,r*rad[i]+.069,r*rad[i+1],(u-t)*roofH+.039,'#ffffff','R',8,o,t*1.54,u*1.54);
   if(i===0||i===2)this.cone(x,h+t*roofH,z,r*rad[i]+.077,r*rad[i]+.077,.071,this.honey,'C',8,o)
  }
  const Y=h+roofH;
  this.cone(x,Y-.049,z,.125,.03,.99,this.honey,'C',8);this.jewel(x,Y+.247,z,.147,.199,.146,this.honey,'C',7);
  if(!this.far)this.face('C',this.trim,[[x,Y+.444,z],[x+.956,Y+.29,z],[x+.711,Y+.472,z],[x+1.027,Y+.753,z],[x,Y+.861,z]])
 }


 frame(w,e,side){
  const r=w*.5,t=e>4.46?3.16:0;
  const slab=(b,h,m,c)=>{
   const v=Math.min(.55,h*.25);
   for(let [y,d,a,q] of [[b,v,.59,1],[b+v,h-v*2,1,1],[b+h-v,v,1,.587]])this.rect(0,y,0,w,d,c,m,[a,a,q,q])
  };
  this.rect(0,-.783,.005,w,1.182,this.stone,'S',[.46,.46,.93,.93]);
  this.box(0,.352,.027,w+.116,.176,.179,this.light,'S');
  const stone=this.mason||!t;
  slab(.395,(t||e)-.395,stone?'S':'P',stone?this.stone:this.wall);
  if(t){
   slab(t,e-t,'P',this.wall);
   this.wood(0,t,.047,w+.142,.248,.214);
   this.wood(0,t+.148,.085,w+.166,.077,.196,this.edge);
   if(this.siding){
    const n=Math.ceil((e-t)/.309),h=(e-t)/n;
    for(let i=0;i<n;i++)this.wood(0,t+(i+.5)*h,.019,w,h-.021,.049,this.siding)
   }
  }
  this.wood(0,e-.029,.023,w+.213,.26,.217);
  this.wood(0,e-.171,.07,w+.182,.083,.175,this.edge);
  if(side)this.wood(0,.486,.021,w+.149,.115,.159);
  for(let s of [-1,1]){
   const x=s*(r-.078);
   this.wood(x,e*.5+.16,.013,.258,e-.164,.237);
   if(!this.far){
    for(let y of (t?[e,t]:[e])){
     this.wood(x,y-.24,.071,.322,.124,.261,this.edge);
     this.beam(x,y-.815,.063,x-s*.676,y-.121,.063,.14,.151);
     this.pin(x,y-.14,.227)
    }
    for(let j=0;j<(stone?6:2);j++)this.box(x-s*.044,.555+j*.26,.066,j%2?.39:.517,.236,.219,this.light,'S')
   }
  }
  if(side){
   const n=w<3.87?1:w>7.514?3:2,k=w/n;
   for(let j=0;j<n;j++){
    const x=(j+.5)*k-r,W=Math.min(1.122,k*.427);
    if(j)this.wood(x-k/2,e*.5+.201,.034,.168,e-.39,.149);
    this.window(x,1.003,.04,W,1.36,this.n%3,false,side===2&&j===0);
    if(t)this.window(x,t+.656,.041,W,Math.min(1.326,e-t-.992),(this.n+side)%3,k>2.75,false)
   }
  }
 }
 body(cx,w,f,r,e,cut){
  this.at(cx,0,f,0,()=>this.frame(w,e,0));
  this.at(cx,0,r,PI,()=>this.frame(w,e,1));
  for(const s of [-1,1])this.at(cx+s*w/2,0,(f+r)/2,s*PI/2,()=>{
   if(s!==cut)this.frame(f-r,e,2);
   else this.rect(0,-.248,-.01,f-r,e+.248,this.wall,'P',.75)
  });
  this.box(cx,e-.052,(f+r)/2,w+.218,.188,f-r+.179,this.log,'W',.6)
 }
 oriel(x,y,z,w,h){
  const cut=.201*w,d=.563,F=w-2*cut,L=Math.hypot(d,cut),ang=Math.atan2(d,cut);
  for(const Y0 of [y,y+h]){
   this.wood(x,Y0,z+.248,F+.225,.182,.748);
   for(let s of [-1,1]){
    this.beam(x+s*(w/2+.047),Y0,z-.014,x+s*F*.5,Y0,z+d,.149,.181,this.edge);
    this.face('C',this.log,[[x+s*w/2,Y0,z],[x+s*F/2,Y0,z+d],[x+s*F/2,Y0,z]])
   }
  }
  this.rect(x,y,z+d,F,h,this.trim,'P');
  this.window(x,y+.193,z+d,F-.187,h-.428,2);
  for(let s of [-1,1]){
   this.at(x+s*(w-cut)/2,y,z+d/2,s*ang,()=>{
    this.rect(0,0,0,L,h,this.trim,'P');this.window(0,.192,0,L-.168,h-.428,2)
   });
   this.wood(x+s*F/2,y+h/2,z+d,.145,h,.171);
   this.beam(x+s*F*.436,y-.519,z+.021,x+s*F*.436,y-.04,z+d,.104,.134)
  }
  this.shed(x,w+.18,z-.078,y+h+.401,z+d+.156,y+h+.085)
 }
 display(x,z,w,role){
  this.window(x,.836,z+.034,w-.122,1.556,2);
  const W=w+.362,span=W/7;
  for(let j=0;j<7;j++){
   const X=x+(j-3)*span,c=j%2?'#fff0ce':this.trim,l=X-span*.5,r=X+span*.5;
   this.face('C',c,[[l,2.383,z+1.126],[r,2.383,z+1.126],[r,2.888,z+.043],[l,2.888,z+.043]],null,[1,1,.69,.69]);
   this.rect(X,2.212,z+1.126,span+.007,.173,c);this.disk(X,2.21,z+1.128,span*.497,c,'C',12)
  }
  this.wood(x,.521,z+.431,w+.082,.836,.861);this.wood(x,.968,z+.462,w+.238,.147,.991,this.edge);
  if(this.far)return;
  for(let s of [-1,1]){
   const X=x+s*w*.489;this.wood(X,1.44,z+.817,.096,2.208,.137);
   this.beam(X,1.793,z+.837,X,2.359,z+1.126,.069,.086,this.edge)
  }
  for(let j=0;j<=8;j++)this.wood(x+(j-4)*w*.114,.53,z+.868,w*.108,.644,.054,j%3?this.edge:this.log);
  for(let y of [.208,.842])this.wood(x,y,z+.895,w+.071,.09,.064);
  if(role==='flower'){
   this.flowers(x,1.08,z+.44,w+.19,.445);
   for(let j=-1;j<=1;j++)this.climber(x+w*.385*j,1.317,z+.97,.766,.192,true)
  }else if(role==='bake'){
   for(let j=0;j<9;j++){
    const X=x+(j%3-1)*w*.27,y=1.167+.167*Math.floor(j/3),u=z+.746-.219*Math.floor(j/3);
    this.jewel(X,y,u,.294,.176,.221,j%2?'#db8831':'#f1af4b','C',8);
    for(let s of [-1,0,1])this.beam(X-.034+s*.101,y+.092,u+.118,X+.042+s*.101,y+.121,u+.046,.032,.048,this.bone,'C')
   }
  }else if(role==='fruit'){
   for(let j=-1;j<=1;j++){
    this.wood(x+w*j*.301,1.111,z+.566,w*.283,.191,.636,this.edge);
    for(let m=0;m<8;m++)this.jewel(x+j*w*.301+(m%3-1)*.168,1.236+(m>5?.17:0),z+.789-.196*Math.floor(m/3),.131,.134,.127,['#d33223','#ffbe33','#76b72e'][j+1],'C',6)
   }
  }else if(role==='potion'){
   for(let j=-3;j<=4;j++){
    const X=x+j*w*.19,h=.177+(j%2===0?.095:0);
    this.jewel(X,1.042+h,z+.631,.166,h,.154,['#4563bc','#d24368','#61bd91','#8d53ac','#e2842b'][j+2],'C',8);
    this.cone(X,1.029+h*1.77,z+.631,.08,.082,.174,this.honey,'C',7)
   }
  }else{
   for(let i=0;i<4;i++){
    const X=x+(i-1.5)*w*.222,H=1.214+i%3*.079;
    this.wood(X,(H+1.02)*.5,z+.632,w*.193,H-1.02,.337,i%2?this.edge:this.trim);
    this.box(X,H,z+.632,w*.216,.059,.368,this.bone)
   }
  }
 }


 // Forged bracket and a double-sided guild sign, readable along the road.
 shield(x,z,role){
  const y=3.62,v=z+1.453,H=y-.772,iron='#36242a',gold='#edb655',cream='#fff1c7';
  this.wood(x,y-.25,z+.1,.188,.94,.144);
  this.box(x,y,z+.994,.097,.101,1.974,iron);
  this.beam(x,y-.592,z+.134,x,y,z+.905,.087,.067,iron,'C');
  this.jewel(x,y,z+1.995,.104,.104,.102,gold,'C',6);
  for(let s of [-1,1])this.box(x,y-.189,v+s*.24,.049,.36,.042,iron);
  this.at(x,H,v,PI/2+(x<0?1:-1)*.265,()=>{
   const R=.557,p=a=>[R*Math.cos(a),R*Math.sin(a)];
   for(let i=0;i<20;i++){
    let a=p(TAU*i/20),b=p(TAU*(i+1)/20);
    this.face('C',iron,[[...a,-.064],[...b,-.064],[...b,.064],[...a,.064]])
   }
   for(let s of [0,PI])this.at(0,0,0,s,()=>{
    this.disk(0,0,.064,R,iron,'C',20);
    this.arc(0,0,.069,.456,.065,gold,0,TAU,20);
    this.disk(0,0,.073,.44,this.trim,'C',20);
    const line=(a,b,c,d,w=.035,col=iron)=>this.beam(a,b,.114,c,d,.114,w,.022,col,'C');
    const poly=(col,...xy)=>this.face('C',col,xy.map(([x,y])=>[x,y,.097]));
    const circle=(x,y,r,c)=>this.disk(x,y,.098,r,c,'C',12);
    if(role==='maps'){
      this.disk(0,0,.082,.316,cream,'C',14);this.star(0,0,.098,.31,'#156673',8);
      this.diamond(0,0,.11,.095,gold,2.7)
    }else if(role==='news'||role==='archive'){
      for(const p of [-1,1]){
       this.wood(.166*p,0,.084,.315,.417,.043,cream);
       for(let j=-1;j<2;j++)this.wood(.166*p,.101*j,.117,.21,.028,.015,this.deep)
      }
    }else if(role==='post'){
     this.rect(0,-.176,.093,.587,.364,cream);
     for(let t of [-1,1])line(.278*t,.156,0,-.046);
     this.pin(0,-.045,.143,.059)
    }else if(role==='bake'){
     circle(-.188,-.024,.142,gold);circle(.188,-.024,.142,gold);circle(0,.024,.192,gold);
     this.rect(0,-.165,.095,.392,.268,gold);
     for(let j=-1;j<=1;j++)line(j*.159-.045,.048,j*.159+.014,.136-Math.abs(j)*.042,.057,cream)
    }else if(role==='potion'){
     this.rect(0,.061,.095,.166,.196,cream);circle(0,-.082,.217,cream);
     line(-.121,.26,.122,.26,.061,gold);this.disk(0,-.112,.113,.153,'#e65c88','C',12);
     this.pin(-.093,-.052,.124,.039)
    }else if(role==='flower'){
     for(let j=0;j<6;j++)circle(.189*Math.cos(j*PI/3),.189*Math.sin(j*PI/3),.114,cream);
     this.pin(0,0,.136,.112)
    }else if(role==='fish'||role==='fisher'){
     poly(cream,[-.233,0],[-.037,-.169],[.178,-.129],[.325,0],[.136,.134],[-.04,.169]);
     poly(cream,[-.331,-.137],[-.143,0],[-.331,.141]);this.disk(.159,.021,.12,.039,iron)
    }else if(role==='boats'||role==='union'){
     poly(gold,[-.339,-.056],[.323,-.056],[.145,-.235],[-.159,-.235]);
     poly(cream,[-.036,.037],[-.036,.339],[-.264,.037]);poly(cream,[.034,.031],[.268,.031],[.034,.29])
    }else if(role==='fruit'){
     circle(-.092,-.046,.178,'#f3492a');circle(.09,-.046,.18,'#f3492a');
     line(0,.084,.047,.278,.049);this.diamond(-.104,.222,.12,.106,cream,.566)
    }else if(role==='stable'){
     this.arc(0,0,.094,.178,.107,cream,PI*.776,PI*2.225,16);
     for(let t of [-1,1])line(t*.172,.138,t*.137,.24,.12,cream)
    }else if(role==='inn'){
     circle(.091,.089,.191,cream);this.disk(.174,.141,.105,.162,this.trim);
     this.star(-.166,-.123,.105,.17,gold,5);this.star(-.201,.15,.105,.081,gold,4)
    }else if(role==='ranger'){
     for(let i=0;i<3;i++){
      const y=.33-i*.144,w=.175+i*.057;
      poly(cream,[-w,y-.239],[w,y-.239],[0,y])
     }
     line(0,-.176,0,-.323,.073,gold)
    }else if(['farm','mill'].includes(role)){
     line(0,-.297,0,.218,.034,gold);
     this.diamond(0,.225,.128,.072,cream,1.49);
     for(let k=0;k<3;k++)for(let t of [-1,1])line(t*.033,.055-k*.109,t*.159,.148-k*.109,.075,cream)
    }else{
     this.star(0,0,.096,.347,cream,role==='watch'?8:5);this.diamond(0,0,.107,.114,gold,1.06)
    }
   })
  })
 }

 // Roof furniture is anchored to an existing ridge, within the original lot.
 belfry(x,z,top,scale=1){
  const R=.613*scale;
  this.at(x,top-.073,z,PI/4,()=>{
   this.cone(0,-.84,0,R*.913,R*.913,1.041,this.wall,'P',8,PI/8);
   this.cone(0,.125,0,R*1.018,R*1.017,.176,this.log,'W',8,PI/8);
   for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4;
    this.wood(R*.836*Math.cos(a),.769,R*.836*Math.sin(a),.085,.958,.09,this.log)
   }
   this.cone(0,.479,0,R*.542,R*.26,.502,this.honey,'C',10);
   this.cone(0,.437,0,R*.586,R*.556,.096,this.honey,'C',10);
   this.jewel(0,.423,0,.091,.103,.091,this.deep);this.box(0,1.061,0,.086,.357,.089,this.deep);
   this.cone(0,1.141,0,R*.876,R*1.389,.17,this.log,'W',8,PI/8);
   this.cone(0,1.296,0,R*1.41,R*.691,.286,'#fcf4dd','R',8,PI/8,0,.21);
   this.cone(0,1.578,0,R*.728,.022,.678,'#f6e8d8','R',8,PI/8,.21,.52);
   this.cone(0,2.192,0,.087,.036,.36,this.honey,'C',8);
   this.jewel(0,2.453,0,.118,.127,.118,this.honey)
  })
 }
 vane(x,z,top){
  this.at(x,top,z,.327,()=>{
   this.cone(0,0,0,.124,.056,.547,this.edge,'C',6);
   this.cone(0,.433,0,.044,.034,1.028,this.deep,'C',6);
   this.jewel(0,1.496,0,.124,.151,.124,this.honey);
   this.wood(0,1.003,0,1.634,.061,.049,this.honey);
   this.face('C',this.honey,[[-1.066,1.01,.016],[-.579,.81,.016],[-.584,1.207,.016]]);
   for(let j=0;j<3;j++){
    const x=.418+j*.162;
    for(let s of [-1,1])this.beam(x,1.011,0,x+.132,1.003+s*.165,0,.081,.074,this.honey,'C')
   }
   this.jewel(0,.517,0,.101,.124,.101,this.honey)
  })
 }
 glassRose(x,y,z,r){
  const k=this.n<=25?Math.floor((this.n-1)/5):-1;
  if(k<0||this.far)return;
  const petals=[['#fd883c','#e44836'],['#4acccd','#306f9e'],['#7888ff','#5139bd'],['#ffb0ba','#d93472'],['#ef8529','#fdd243']][k];
  const each=(n,fun)=>{for(let i=0;i<n;i++)this.at(x,y,z,0,()=>{
   const rot=new T.Matrix4().makeRotationZ(TAU*i/n);
   this.transform.multiply(rot);fun(i)
  })};
  if(k===2){
   this.disk(x,y,z,r*.813,'#233079','C',24);
   this.arc(x,y,z+.016,r*.703,.027,this.honey);
   this.star(x,y,z+.029,r*.819,this.honey,8);
   this.diamond(x,y,z+.034,r*.177,this.bone,1.4);
   return
  }
  each(k===3?8:k===4?12:8,j=>{
   const r0=k===3?.31:.341;
   this.diamond(0,.61*r,.011,r*(k===4?.114:.19),petals[j%2],k===4?2.31:1.47);
   this.pin(0,.874*r,.027,.024);
   if(k===3)this.disk(0,.436*r,.02,r*r0*.512,petals[j%2],'C',9)
  });
  this.disk(x,y,z+.041,r*.228,this.honey,'C',12);
  this.diamond(x,y,z+.052,r*.159,this.bone,1.1)
 }

 construct(){
  const {w,d,kind:k}=this,B=this.back,split=3.16;
  const tower=k===0||k===5,duo=k===1||k===9,high=k!==3&&k!==6,
        s=k===5||k===9?-1:1,frontRoof=k===4||k===6;
  const H=[5.68,5.89,5.75,3.88,5.68,5.79,3.88,5.816,5.57,5.715][k]+.067*((this.n%3)-1);
  const left=w/2,peak=[3.41,3.78,3.82,3.61,4.17,3.79,4.37,3.11,4.07,3.66][k]*HR;
  const special=this.role;
  const mainZ=B-.057,sideZ=duo?B+.19:mainZ,shopX=tower||duo?-s:this.n%2===0?-1:1;
  const hasShop=!!special&&special!=='watch'&&special!=='ranger'&&special!=='farm'&&special!=='mill'&&special!=='stable'&&!['maps','archive','news','fisher','court'].includes(special);
  if(tower){
   const splitX=left-2.59,W=left+splitX,bodyX=-s*1.295;
   this.body(bodyX,W,mainZ,-B,H,s);
   this.makeRoof(bodyX,(mainZ-B)/2,W,mainZ+B,H,peak);
   const radius=1.552,tx=s*(left-1.221),TZ=B-1.328;
   this.tower(tx,TZ,radius,k===0?7.239:6.345,k===0?3.286:3.94);
   const wingX=s*(left-1.304);
   this.body(wingX,2.619,TZ,-B,3.91,-s);
   this.at(wingX,0,(TZ-B)/2,s*PI/2,()=>{
    this.shed(0,TZ+B+.84,-1.398,5.569,1.731,3.876);
    for(const end of [-1,1]){
     const X=end*(TZ+B)*.5;
     this.face('P',this.wall,[[X,3.879,-1.31],[X,3.879,1.31],[X,4.112,1.31],[X,5.521,-1.31]],null,[.89,.77,.54,.4]);
     this.beam(X,5.46,-1.31,X,4.043,1.31,.156,.164);
     this.wood(X,4.678,-1.26,.179,1.537,.17)
    }
   });
   this.chimney(bodyX-s*.97,-B*.52,H,peak+.745)
  }else if(duo){
   const V1=left-1.415,w1=w-V1,z0=mainZ;
   this.body(-s*V1*.5,w1,z0,-B,H,s);
   this.makeRoof(-s*V1*.5,(z0-B)/2,w1,B+z0,H,peak,0,.385);
   const e2=k===1?H-.105:3.78;
   this.body(s*(left-V1*.5),V1,sideZ,-B,e2,-s);
   this.makeRoof(s*(left-V1*.5),(sideZ-B)/2,V1,B+sideZ,e2,k===1?2.156:2.825,0,.327);
   this.chimney(-s*(left-1.857),-B*.383,H,peak+.741);
   this.wood(s*1.45,e2*.46,mainZ+.151,.217,e2*.931,.314)
  }else{
   this.body(0,w,mainZ,-B,H);
   if(frontRoof){
    this.makeRoof(0,(mainZ-B)/2,w,B+mainZ,H,peak);
    this.chimney(-left*.55,-B*.55,H,peak-.541)
   }else{
    const hip=k===2?1.865:k===8?1.397:0;
    this.at(0,0,(mainZ-B)/2,PI/2,()=>this.makeRoof(0,0,B+mainZ,w,H,peak,hip));
    if(k===2||k===3){
     for(const side of [-1,1])this.dormer(side*w*.216,mainZ+.179,H+.337,k===2?1.518:1.83,k===2?1.934:2.288,(side+1)*.5)
    }else{
     const wide=k===8?3.04:1.74;
     this.dormer(k===8?0:left*.361,mainZ+.165,H+.304,wide,k===8?2.347:1.978,k===8?2:1)
    }
    this.chimney((k===7?1:-1)*(left-(k===2?1.727:1.254)),-B*.32,H,peak+.65)
   }
  }
  if(!this.far){
   // A few homes echo the clock square or farms, others keep an open skyline.
   if([2,8,12,20,25].includes(this.n)||special==='post'||special==='union'){
    this.belfry(k===4?0:k===1?-1.239:k===7?-1.674:.411,k===4?-.342:0,H+peak)
   }else if([5,6,9,14,16,19,21,23].includes(this.n)||special==='bake'||special==='mill'||special==='farm'){
    this.vane(duo?-s*(left-1.415)*.5:frontRoof?0:k===7?-1.658:1.256,duo||frontRoof?.768:0,H+peak)
   }
  }
  const porchType=k===4||k===7||k===1?1:k===8||k===3||k===6?2:0;
  const broadPorch=porchType===1&&k!==1&&!special;
  if(special&&!this.far&&special!=='court')this.shield(shopX*(left-.228),mainZ,special);
  const lampX=broadPorch||!porchType?1.4:porchType===1?1.43:1.38,lampZ=broadPorch||!porchType?.05:porchType===1?.98:.84;
  this.doorway(mainZ,hasShop,[-1,1].filter(q=>porchType&&!broadPorch||!(hasShop&&q===shopX)&&!(tower&&q===s)).map(q=>[q*lampX,lampZ]));
  this.porch(mainZ,broadPorch?Math.min(w-.725,6.335):porchType===1?3.2:porchType===2?3.1:2.9,porchType===1?3.318:3.221,porchType);
  const styles=[1,0,2,1,0,3,1,0,3,1];
  for(const side of [-1,1]){
   if(tower&&side===s)continue;
   const cut=duo&&side===s,z=cut?sideZ:mainZ;
   const x=side*(cut?(left+1.415)*.5:left*.618);
   const width=Math.min(cut?1.2:1.56,w*.176),swing=!cut&&w>=8.08;
   const market=hasShop&&side===shopX;
   if(market)this.display(x,z,Math.min(2.236,w*.248),special);
   else if(!cut&&((k===6||k===2||k===9)&&side===-1||k===5||k===8&&side===1)){
    this.oriel(x,.713,z,Math.min(w*.242,2.117),1.923)
   }else{
    this.window(x,.994,z+.024,width,1.423,styles[k],swing&&!broadPorch,!broadPorch&&this.n%3!==1)
   }
   if(high&&!(k===9&&cut)){
    const balcony=porchType===1&&broadPorch;
    if((k===0||k===1||k===7)&&!balcony&&!cut&&side===-s){
     this.oriel(x,split+.177,z,w*.229,1.87)
    }else{
     const upperWidth=balcony?1.306:width-.164;
     this.window(x,split+.607,z+.014,upperWidth,1.327,(this.n+k)%3,swing&&!balcony,!balcony&&this.n%3!==2)
    }
    if(!cut){
     this.wood(side*1.273,split+(H-split)*.5,z+.03,.142,H-split,.142);
     if(!this.far&&k%2===1)for(const sy of [-1,1]){
      this.beam(side*1.266,split+1.29,z+.043,side*(1.266+sy*.53),H-.15,z+.043,.114,.121)
     }
    }
   }
   if(!this.far&&!cut&&side!==(market?shopX:0)){
    if(this.n%2===1||k===3||k===6||k===7){
     const X0=side*(left-.286);
     for(let j=0;j<3;j++)this.climber(X0-side*.139*j,H-.131,z+.188,1.63-j*.41,.154,true)
    }
   }
  }
  if(high){
   if(porchType===1){
    this.arch(0,split+.132,mainZ+.026,1.613,2.113,this.deep);
    this.window(0,split+.246,mainZ+.083,1.396,1.845,1,false,false)
   }else{
    const y0=split+.666;
    if(k===2||k===5)this.roundel(0,H-1.094,mainZ+.087,.481,true);
    else this.window(0,y0,mainZ+.064,1.054,1.306,1,false,false)
   }
  }
  this.emblem(special,shopX,left,mainZ,H,peak);
  if(!this.far){
   for(const side of [-1,1]){
    if(tower&&side===s)continue;
    const X0=side*(left-.326),z=duo&&side===s?sideZ:mainZ;
    this.wood(X0,.667,z+.064,.161,.733,.184);
    if(!this.mason)for(let j=0;j<4;j++)this.box(X0-side*(.291+.247*(j%2)),.639+.232*Math.floor(j/2),z+.028,.193,.14,.038,this.stone,'S')
   }
  }
  return this
 }
}

// Street roster, then the four original lots by the well and the market.
const hillPlans=[[0,3,4,1,8],[7,5,2,9,6],[5,4,8,2,0],[1,6,0,3,7],[4,9,3,5,2]];
const homeForms=['깃발탑 저택','두 지붕 집','쌍다락 저택','돌담 다락집','숲속 산장','동화탑 집','정원 오두막','긴 발코니 집','꽃창 저택','작은 별채 집'];
const homeColors=['#b7392e','#227369','#45538d','#ab4564','#bd6b2c'];
const HWALL=['#fff0cf','#ffdc96','#f7c69a','#dfe3b6','#f3cdbb','#cfdfe0','#fbe3b4'];
function paintPlan(n,kind,w,d,roof,role='',label=''){
 const trim=['#23726c','#a64032','#415b80','#697934','#963e4b','#2c626d','#794653','#327455','#b64b29','#32615f'][n%10];
 const tint=({maps:'#295779',news:'#207171',archive:'#403e67',potion:'#564078',flower:'#947042',bake:'#a13826',fruit:'#668132',post:'#a53930',fish:'#226175',inn:'#28736a',trade:'#245047'})[role]||trim;
 return {n,kind,w,d,role,label,roof,trim:tint,
  wall:HWALL[(n*5+kind)%HWALL.length]||['#ffe2ac','#ffeac9','#f3dbbb','#ffedce','#ffd5aa','#f2e2c3','#f4c799','#f9e6c9','#ffdaa2','#efe5cd','#f9d5b2'][(n+kind*3)%11],
  mason:kind===2||kind===9||n%3===1,
  siding:[7,8].includes(kind)&&n%2?['#8fc0b0','#e9b27c','#dfa06a'][n%3]:null
 }
}
function streetPlan(i){
 if(i<streets.length){
  const [x,z,a,w,d,,label,k,role,col]=streets[i];
  return {x,z,a,...paintPlan(51+i,k,w,d,col,role,label)}
 }
 const j=i-streets.length,{x,z,w,d,r}=cottagePlots[j];
 const [k,role,title,col]=[[0,'court','연못지기 집','#435586'],[9,'fruit','과일 가게','#b65e2f'],[7,'','','#496e68'],[1,'','','#984b47']][j];
 return {x,z,a:r,...paintPlan(71+j,k,w,d,col,role,title)}

}
function residentPlan(n,skin){
 const k=district(n),j=lotNo(n)-1,kind=hillPlans[k][j];
 const w=[8.89,8.34,8.74,8.21,8.68][(n+k)%5]+(k-2)*.09;
 const p=paintPlan(n,kind,w,6.6,homeColors[skin]);
 p.trim=['#2b6851','#a64028','#2c737d','#64437e','#90384a','#4a6b38','#29626f','#ab582e','#2b597b','#8a3730'][(n+2*k)%10];
 return p
}
function home(i){
 const plan=streetPlan(i),{x,z,a,w,d,label}=plan;
 const frame=section(x,z,a,10.5),slot=zones[zones.length-1];
 const model=new NoeulHouse(plan).construct(),g=slot.detail=group(frame);
 model.finish(g);
 const distant=slot.proxy=group(frame);
 new NoeulHouse(plan,true).construct().finish(distant);distant.visible=false;
 if(label)housePlaque(g,model,label,plan.trim,false);
 // A camera can hit the front fascia or projecting guild sign above the door.
 // Reserve the overhead volume only while tracing the third person camera.
 const dz=d/2+.96;
 rectWall(x+Math.sin(a)*dz,z+Math.cos(a)*dz,w+.34,2.32,a,4.6);
 boundaries.at(-1).overhang=1.79;
 frame.updateMatrixWorld(true);
 for(const point of model.smoke)VL.smokeSrc.push(frame.localToWorld(point));
 for(const [u,v,r] of model.solids)circleWall(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),r,1.4);   // 우체통 · 상자 같은 큰 소품은 부딪혀요
 if(i<streets.length){
  for(const [dx,dz] of [[-w*.5,-d/2],[w*.5,d/2]]){
   const X=x+dx*Math.cos(a)+dz*Math.sin(a),Z=z-dx*Math.sin(a)+dz*Math.cos(a);
   if(riverEdge(X,Z)>2)plant('Bush_Common_Flowers',X,Z,.595)
  }
 }
 VL_AO.push({x,z,r:w*.87,k:.71});
}
function housePlaque(g,house,title,ink,resident){
 const wide=resident?1.844:2.273,H=resident?.43:.515;
 const tex=picture(512,128,c=>{
  const fill=c.createLinearGradient(0,0,0,128);fill.addColorStop(0,ink);fill.addColorStop(1,'#241d1a');
  c.fillStyle=fill;c.fillRect(0,0,512,128);c.lineWidth=4;c.strokeStyle='#edbe76';
  roundRect(c,6,6,500,116,14);c.stroke();
  for(const s of [-1,1]){const x0=256+s*219;disc(c,x0,64,9,'#f3be6b');disc(c,x0,64,4,'#ffefb3')}
  c.fillStyle='#fff3ce';c.textAlign='center';c.textBaseline='middle';c.font='bold 65px "Malgun Gothic", sans-serif';c.fillText(title,256,65,403)
 });
 const z=house.frontage,y=house.badgeH;
 const f=group(g,0,y,z);
 box(f,0,0,0,wide+.104,H+.088,.141,'#603722');
 plane(f,0,0,.076,wide,H,tex);
 if(resident){hillOwn(tex);hillOwn(tex.map)}
 else batch(f);
}
// Only the five exteriors being visited are resident in this cache.
// A change of roof paint reuses all of a house's geometry.
const cottages=new Map();
function cottage(g,n,skin){
 const plan=residentPlan(n,skin);
 if(!cottages.has(n)){
  const form=new NoeulHouse(plan).construct(),base=group(null);
  form.finish(base);
  cottages.set(n,{base,frontage:form.frontage,badgeH:form.badgeH});
  if(cottages.size>5){
   const old=cottages.keys().next().value;
   cottages.get(old).base.traverse(m=>{if(m.isMesh)m.geometry.dispose()});
   cottages.delete(old)
  }
 }
 const c=cottages.get(n);
 cottages.delete(n);cottages.set(n,c);
 const house=c.base.clone();
 for(const o of house.children)if(o.userData.roofTiles)o.material=joinery.tintRoof(plan.roof);
 g.add(house);return c;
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
   for(const z of [-8.16,6])patch((z<0?8.57:10)*s,z,2.28,1.28,s*1.19);
   patch(9.25*s,-4.44,1.73,1.68);patch(s*7.4,10.74,2.12,1.93);
  }
  for(let k=0;k<85000;k++){c.fillStyle=k%2?'#fffad634':'#61371923';c.fillRect(rand()*1536-S,rand()*1536-S,between(1,4),between(1,3))}
 });
 const m=new T.MeshStandardMaterial({map:tex.map,roughness:.88});m.userData.vlPools=true;
 shape(g,new T.CircleGeometry(r,96),m,0,.018,0,-PI/2).castShadow=false;
}
function fountain(){
 const g=section(plaza.x,6,0,16),M=vlMats();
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
  for(const z of [-8.16,6]){
   const x=(z<0?8.57:10)*s,seat=group(g,x,0,z,-s*(z<0?.64:1.98));
   block(seat,0,.47,0,2.86,.18,.84,M.woodLight,.91);
   for(const j of [-1,1]){
    block(seat,1.13*j,.34,0,.18,.7,.62,M.wood);
    block(seat,0,.96+j*.15,-.34,2.78,.21,.09,M.woodLight,.88);
   }
   circleWall(x+plaza.x,z+6,1.33,1.25);
  }
  const x=9.25*s;
  post(g,x,.29,-4.44,.92,.57,M.stone,12);
  for(let j=0;j<10;j++)plant(j%2?'Flower_3_Group':'Plant_7',x+plaza.x+Math.sin(j*2.4)*.61,1.56+Math.cos(j*2.4)*.61,.44,j,undefined,.5);
  post(g,x,2.72,-4.44,.094,5.5,M.iron);ball(g,x,5.65,-4.44,.23,.23,.23,gold);
  for(const z of [-1,1])lamp(g,x,3.92,-4.44+z*.22);
 }
 for(const s of [-1,1]){
  bunting(g,[s*7.61,7.33,-12.79],[s*9.25,5.64,-4.44],13);
  const x=s*7.4;
  garden(g,x,0,10.74,1.26);
  post(g,x,3.29,10.74,.102,6.48,M.wood,10);pennant(g,x,6.72,10.74,s===1?teal:red);
  for(const h of [1.42,3.52,5.71,6.28])post(g,x,h,10.74,.127,.121,gold);
  bunting(g,[x,6.12,10.74],[s*9.25,5.58,-4.44],12,true);
  circleWall(plaza.x+x,16.74,1.25,3.6);
 }
 finish(g);
}
function townHall(){
 const g=section(plaza.x,-10,0,16),M=vlMats(),roof='#266569';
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
 sign(g,0,4.009,6.095,'노을 마을회관',3.89,.707,'#224f52');
 for(const s of [-1,1]){
  const a=group(g,4.63*s,0,5.031);
  post(a,0,2.27,0,.067,4.52,bark,7);
  ball(a,0,4.611,0,.14,.19,.14,gold);
  rod(a,-.733,4.16,0,.733,4.16,0,.057,ochre,8);
  box(a,0,3.069,.123,1.199,2.109,.07,s>0?teal:red);
  for(const t of [-1,1])box(a,t*.544,3.056,.199,.043,2.06,.03,gold);
  box(a,0,3.05,.206,.62,.62,.074,cream,0,0,PI*.25);
  box(a,0,3.05,.251,.37,.37,.034,s>0?teal:red,0,0,PI*.25);
  post(a,0,.441,0,.499,.891,M.stoneLight,10);
  circleWall(3+s*4.63,-4.969,.49,4.622)
 }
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
  circleWall(plaza.x+7.61*s,-6.79,1.21,10.5);
 }
 rectWall(plaza.x,-4.87,5.02,2.05,0,16);finish(g);
}
function createBuildings(){for(let i=0;i<streets.length+cottagePlots.length;i++)home(i);townHall();fountain();libraryHill();station();}

function libraryHill(){
 const g=section(0,campus.z,0,25),M=vlMats();
 block(g,0,2.45,0,22,7.7,10.8,M.stoneLight,2.2);
 block(g,0,3.71,0,22.25,5.84,11,M.plasterW);
 gardenWalls(g,M);shingled(g,0,6.6,0,22.6,11,3.45,'#34426b');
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
  for(const z of [8.8,18.6]){
   const x=(z===8.8?6.55:5.64)*s,y=terrain(x,z+campus.z)-g.position.y;
   streetlight(g,x,y,z,darkTeal);
   garden(g,x,y,z,1.15);circleWall(x,z+campus.z,1.12,3.89);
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
 circleWall(0,campus.z+7.38,2.79,1.65);finish(g);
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
 block(g,0,7.7,2.3,5.73,4.9,4.67,M.woodLight);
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
 batch(train);still(train);animated(train,t=>train.position.x=((t*5.6+90)%191)-84);
 for(let j=0;j<10;j++){const puff=ball(rail,0,0,0,1,1,1,'#fff4ea');
  animated(puff,t=>{const f=(j*.1+t*.48)%1;puff.position.set(train.position.x+1.4-f*4.7,9.39+f*3.8,.25*Math.cos(t+j));puff.scale.setScalar(.1+.68*Math.sin(f*PI))})}
 finish(rail);
}

function waterfront(){
 const M=vlMats(),p=[],e=[],ix=[],geo=new T.BufferGeometry();
 for(let x=-142;x<=142;x++)for(let j=-8;j<=8;j++){
  const i=p.length/3;p.push(x,-.27,riverZ(x)+j/8*(riverW(x)+1.86));e.push(Math.abs(j)/8);
  if(x<142&&j<8)ix.push(i,i+1,i+17,i+1,i+18,i+17);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('aE',new T.Float32BufferAttribute(e,1));geo.setIndex(ix);
 const stream=shape(VL.root,geo,VL.waterMaterial,0,0,0);stream.renderOrder=1;stream.castShadow=false;stream.userData.keep=true;
 for(const x of bridges){
  const g=section(x,riverZ(x),0,15,0),y=z=>riverDeck(z/14);
  for(let j=-28;j<28;j++){
   const z=j*.5+.25;
   block(g,0,y(z)-.129,z,4.91,.24,.49,j%4?M.woodLight:M.wood,1.35,Math.atan((y(z-.25)-y(z+.25))/.5));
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
 post(rotor,0,0,2.5,.65,.22,gold,16,PI/2);batch(rotor);still(rotor);animated(rotor,t=>rotor.rotation.z=t*.31+.43);finish(g);
 for(const [x,z,w,d] of fieldBeds){
  const v=section(x,z,0,12,0),crop=group(v),Y=(u,r)=>terrain(x+u,z+r);
  for(let a=-w/2;a<=w/2;a+=.55)for(let b=-d/2;b<d/2;b+=.38){
   const u=a+between(-.11,.11),r=b+between(-.17,.17),y=Y(u,r),h=between(.62,1.21);
   tube(crop,u,y+h*.4,r,.034,.204,h,choose(['#cc8428','#ce9e2e','#ebb344']),4);
   tube(crop,u+.045,y+h*.92,r,.02,.096,.43,choose(['#ffd362','#fed173','#e9ab28']),5,.1,0,-.27);
  }
  wheatWind(crop);
  for(const s of [-1,1])for(let i=0;i<=w/2;i++){
   const u=-w*.5+i*2,b=d*.5*s,Y1=Y(u,b);
   block(v,u,Y1+.54,b,.15,1.28,.14,M.woodLight);
   if(i<w/2)for(let h of [.41,.95])rod(v,u,Y1+h,b,Math.min(u+2,w/2),Y(Math.min(u+2,w/2),b)+h,b,.063,M.woodLight);
  }
  finish(v)
 }
 const fort=section(92,6,-PI/2,17);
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
const gardenVariants=['노을뜰','유리 온실','강변 장터','별빛 극장'];
function seasonal(){
 const M=vlMats();
 for(let n=0;n<4;n++){
  const g=section(-63,37,0,13);zones[zones.length-1].style=n;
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
  sign(g,0,1.27,4.82,gardenVariants[n],4.24,.85,teal);for(let j of [-1,1])post(g,j*1.61,.73,4.69,.084,1.06,wood);
  finish(g);
 }
}


// The site table in layout is used by the atlas, barriers and models.
// Tiny details use colour batches. No per-frame object updates for street furniture.
function reserveDetails(){
 for(const [x,z,w,d,a,h] of yardWorks)rectWall(x,z,w,d,a,h);
 for(const [x,z] of marketPoles)circleWall(x,z,.19,5.25);
}
const marketPoles=[[-32.07,2.36],[-31.59,11.13],[-24.92,1.8],[-24.44,10.92]];
const yardWorks=[
 [-8.43,-43.75,2.04,1.07,.2,1.21],[-10.55,-37.37,1.72,.59,.84,1.05],
 [-4.23,-31.96,1.15,1.93,0,2.72],[10.64,-25.97,.81,1.79,0,2.11],
 [46.42,40.27,2.9,1.9,0,2.04],[37.48,39.17,1.61,1.8,0,4.79],
 [-19.97,81.47,1.87,4.62,-.66,1.36],[-24.03,81.68,3,.22,.05,2.02],
 [-58.63,-23.12,2.04,1.53,.13,1.2],[-60.2,-25.07,1.72,1.22,.41,1.37],
 [-37.68,92.7,2.43,1,.97,1.22],[-55.18,47.19,2.45,.73,PI,1.13],
 [-67.62,47.51,2.43,.72,PI,1.15],
 [-31.62,23.05,2.41,.69,-.33,1.14]
];
function pew(g,x,y,z,w,turn=0){
 const b=group(g,x,y,z,turn);
 for(let i=-1;i<=1;i++)box(b,0,.48,i*.197,w,.096,.184,i===0?'#bd7e45':'#ca8a4f');
 for(const s of [-1,1]){
  const u=(w*.5-.235)*s;
  box(b,u,.26,0,.137,.47,.51,iron);box(b,u,.8,-.259,.1,.74,.105,iron,-.115);
  box(b,u,.615,.19,.086,.36,.089,iron);box(b,u,.783,-.02,.128,.098,.56,wood);
  box(b,0,.92+s*.121,-.332-.016*s,w,.212,.095,'#a55a36',-.118);
  ball(b,u,.92+s*.121,-.264-.016*s,.035,.035,.024,gold);
 }
}
function flowerPot(g,x,y,z,r,painted='#a54936',petal='#fff2ae'){
 tube(g,x,y+.522*r,z,r,.634*r,1.107*r,painted,8);
 post(g,x,y+r,z,1.06*r,.167*r,'#e99b60',8);
 post(g,x,y+1.095*r,z,.9*r,.09*r,'#5c3b2d',8);
 for(let j=0;j<7;j++){
  const a=j*2.4,h=y+(1.73+.47*Math.sin(j*3.8))*r,u=x+r*.73*Math.cos(a),v=z+r*.71*Math.sin(a);
  rod(g,x,y+r,z,u,h,v,.028,'#466331',4);
  ball(g,u,(y+h+r)*.5,v,r*.41,r*.31,r*.45,j%2?'#4c813a':'#86aa39');
  ball(g,u,h,v,r*.354,r*.265,r*.354,j%3?petal:'#ffefd5');
  ball(g,u,h+.139*r,v+.242*r,r*.145,r*.116,r*.113,gold);
 }
}
function curb(g,x,y,z,w,d){
 box(g,x,y-.097,z,w,.266,d,'#ae9479');
 box(g,x,y+.045,z,w+.11,.121,d+.116,'#dec59f');
}
function crate(g,x,y,z,w,h,d,angle=0){
 const a=group(g,x,y,z,angle);
 box(a,0,h*.5,0,w,h,d,'#a2653b');
 for(const s of [-1,1]){
  for(const v of [-1,1])box(a,w*.459*s,h*.5,v*d*.5,.107,h,.05,wood);
  box(a,0,h*.5+s*h*.417,0,w+.054,.106,d+.058,'#d09454');
  box(a,0,h*.48,d*.526,.073,.083+Math.hypot(w*.8,h*.72),.055,'#75402a',0,0,s*Math.atan2(.8*w,.72*h));
 }
}
function standModel(g,flower){
 const tone=flower?'#22877e':'#bd392d',shade=flower?'#186362':'#8d3225';
 const w=5.66,dy=3.45;
 // A continuous striped canvas under a peaked ridge. Scallops wrap the front edge.
 for(let i=0;i<13;i++){
  const x=(i-6)*w/13,col=i%2?'#fff0c7':tone;
  for(const s of [-1,1]){
   box(g,x,dy-.361,.932*s,w/13+.007,.068,2.025,col,.371*s);
   box(g,x,dy-.844,1.86*s,w/13+.002,.26,.068,col);
   post(g,x,dy-.96,1.861*s,w/26,.067,col,10,PI/2)
  }
 }
 for(const t of [-1,1]){
  for(const u of [-1,1]){
   const x=t*2.52,z=u*1.476;
   post(g,x,1.48,z,.092,2.96,bark,8);post(g,x,.216,z,.155,.43,wood,8);
   for(const y of [.43,2.5,2.74])post(g,x,y,z,.113,.084,ochre,8);
   rod(g,x,2.77,z,x,3.396,0,.084,wood);
   rod(g,x,2.08,z,x-.61*t,2.766,z,.073,wood)
  }
  rod(g,2.55*t,2.87,-1.65,2.55*t,2.87,1.65,.07,wood);
  rod(g,2.55,2.816,t*1.51,-2.55,2.816,t*1.51,.076,wood);
  post(g,2.55*t,3.39,0,.078,.96,wood,7);
  ball(g,2.55*t,3.91,0,.133,.142,.133,gold);
  post(g,2.16*t,2.474,1.69,.024,.739,iron,6);
  tube(g,t*2.16,2.069,1.69,.149,.122,.318,amber,7);
  post(g,t*2.16,2.274,1.69,.169,.107,wood,7);
 }
 box(g,0,3.48,0,w+.228,.109,.106,shade);
 box(g,0,.49,.738,5,.93,1.24,wood);
 for(let j=-8;j<=8;j++)box(g,.286*j,.534,1.381,.272,.776,.055,j%3?'#c18853':'#b07042');
 for(let y of [.167,.855])box(g,0,y,1.435,5.036,.113,.067,bark);
 for(let i=-2;i<=2;i++){
  const x=.93*i;
  box(g,x,.601,1.473,.795,.55,.037,i%2?tone:shade);
  box(g,x,.551,1.501,.24,.24,.038,cream,0,0,PI/4);
  if(flower){
   const col=['#ef6384','#ffad43','#fff5f5','#d9607f','#f8b53b'][i+2];
   for(let j=0;j<2;j++)flowerPot(g,x+j*.197,.97,.477+j*.719,j?.29:.372,j?'#934539':'#225762',col)
  }else{
   const col=['#ae3d22','#ee9328','#92568b','#88ab36','#e3b943'][i+2];
   const tray=group(g,x,.993,.783);tray.rotation.x=.166;
   box(tray,0,0,0,.901,.1,1.04,'#9f673e');
   for(const s of [-1,1]){
    box(tray,.438*s,.086,0,.065,.164,1.107,'#c18951');
    box(tray,0,.097,.517*s,.89,.215,.07,'#dfab6c')
   }
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    const a=.24*j,b=.293*k;
    ball(tray,a,.226,b,.146,.149,.144,col);
    if(k!==-1)ball(tray,a,.364,b,.054,.044,.065,'#4b752b');
   }
   ball(tray,.062,.42,.1,.15,.147,.158,col)
  }
 }
 for(let j=0;j<7;j++){
  const x=(j-3)*.713,z=-1.38;
  box(g,x,1.49,z,.685,1.977,.075,j%2?shade:tone);
  box(g,x,2.235,z+.044,.63,.06,.032,cream);
  box(g,x,2,z+.044,.179,.177,.032,gold,0,0,PI/4)
 }
 box(g,0,1.29,-.924,4.85,.117,.74,'#784831');
 for(let i=-3;i<=3;i++){
  if(flower)flowerPot(g,i*.636,1.37,-.924,.27,teal,'#f6bec4');
  else {
   const u=i*.628,v=-.944;
   tube(g,u,1.522,v,.255,.199,.382,i%2?teal:'#954134',10);
   tube(g,u,1.72,v,.156,.262,.116,i%2?teal:'#954134',10);
   post(g,u,1.811,v,.164,.122,ochre,10);post(g,u,1.511,v,.263,.057,cream,10);
  }
 }
 sign(g,0,2.365,1.946,flower?'꽃 좌판':'특산물 좌판',2.43,.54,shade);
 for(let s of [-1,1]){
  const b=group(g,s*2.537,0,-.088);
  for(let j=0;j<=5;j++)box(b,0,.17+j*.21,0,.096,.184,2.961,j%2?'#935136':'#b4693f');
  box(b,0,1.372,0,.197,.105,3.114,cream);
  for(let j=-1;j<=1;j++)flowerPot(b,0,1.412,.716*j,.302,j===0?shade:teal,j? '#ffdc55':'#d84549');
 }
 if(!flower){crate(g,-2.13,0,-.68,.816,.8,.69);crate(g,-2.17,.8,-.67,.754,.71,.74,.12)}
 else for(const t of [-1,1])flowerPot(g,t*2.35,0,1.53,.425,wood,'#ff97ac')
}
function boardModel(g){
 for(let s of [-1,1]){
  box(g,1.86*s,1.49,0,.197,3.06,.27,bark);
  post(g,1.86*s,.27,0,.213,.57,'#b4a58d',8);
  rod(g,s*1.86,2.19,0,s*1.284,2.88,0,.094,oak)
 }
 box(g,0,1.718,0,3.74,1.872,.22,wood);
 const art=picture(768,384,c=>{
  c.fillStyle='#41665b';c.fillRect(0,0,768,384);
  c.lineWidth=7;c.strokeStyle='#d29b51';c.strokeRect(5,5,758,374);
  function sheet(x,y,w,h,a,k){
   c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#243a37';c.fillRect(5,6,w,h);
   c.fillStyle=k===0?'#edcf90':'#fff2cb';c.fillRect(0,0,w,h);
   c.fillStyle=['#9f3920','#1e545e','#856633'][k];c.fillRect(11,19,w-22,9);
   if(!k){path(c,[[11,h*.52],[w*.34,57],[w*.52,h*.372],[w*.74,74],[w-14,h*.51]],'#74937a',0,true);disc(c,w*.6,h*.299,14,'#dc7d38')}
   for(let i=k?44:h*.57;i<h-20;i+=17)c.fillRect(15,i,(w-29)*between(.59,1),4);
   disc(c,w*.5,6,7,'#ba4124');disc(c,w-22,h-21,12,'#af5033');c.restore()
  }
  sheet(45,49,223,295,-.041,0);sheet(316,41,176,159,.081,1);sheet(302,235,191,126,-.054,2);sheet(541,55,176,262,.073,0)
 });
 plane(g,0,1.72,.117,3.57,1.772,art);
 for(let y of [.738,2.69])box(g,0,y,.062,4.086,.135,.43,'#965d35');
 for(const s of [-1,1])box(g,0,3.144,.377*s,4.778,.13,.865,'#2c6365',.469*s);
 box(g,0,3.35,0,4.946,.138,.149,gold);sign(g,0,2.783,.683,'마을 게시판',2.459,.526,darkTeal);
 for(let s of [-1,1])flowerPot(g,1.67*s,0,.419,.39,teal,'#ff9954');
}
function restArbor(g){
 for(let s of [-1,1]){
  for(let t of [-1,1]){
   const x=2.23*t,z=s*1.23;
   box(g,x,1.552,z,.149,3.198,.158,wood);
   post(g,x,.254,z,.212,.542,'#cebb9c',8);
   rod(g,x,2.17,z,x-.711*t,2.89,z,.081,oak)
  }
  box(g,0,2.94,s*1.22,5.24,.173,.181,bark);
  flowerPot(g,1.96*s,0,1.33,.439,teal,'#ed7d68')
 }
 for(let j=-5;j<=5;j++)box(g,.497*j,3.14,0,.153,.228,3.428,oak,.0);
 for(let j=0;j<88;j++){
  const x=between(-2.54,2.54),z=between(-1.52,1.52),y=3.21+.18*Math.cos(x*3.12);
  ball(g,x,y,z,.482,.348,.489,choose(['#436d39','#578332','#7d9a42','#618739']));
  if(j%2===0){
   const col=choose(['#e491a6','#fff5cc','#e56361']);
   ball(g,x,y+.277,z,.187,.139,.154,col);
   if(Math.abs(z)>1.08)for(let p=0;p<4;p++)ball(g,x,y-.19-.128*p,Math.sign(z)*1.58,.154-.021*p,.151,.14,col);
  }
 }
 pew(g,0,0,-.49,3.86);
}
function buildDistricts(){
 const saved=seed;seed=455019;
 for(const [i,[x,z,a,w,d,name,h]] of commons.entries()){
  const g=section(x,z,a,8.2);
  if(i<2)standModel(g,i===1);
  if(i===2)boardModel(g);
  if(i===3)restArbor(g);
  if(i===4)bookGrove(g);
  if(i===5)playground(g);
  if(i===6)storehouse(g);
  VL_AO.push({x,z,r:w*.67,k:.68});finish(g)
  if(i<2){
   // Keep just the fabric, frame and counter in the far view.
   const slot=zones[zones.length-1],shell=group(g);
   for(const mesh of g.children.slice())if(mesh!==shell)shell.add(mesh);
   slot.detail=shell;slot.proxy=group(g);slot.proxy.visible=false;
   const tint=i?'#287768':'#ba4331';
   for(const k of [-1,1]){
    box(slot.proxy,0,3.085,.937*k,5.667,.102,2.04,tint,.371*k);
    for(const j of [-1,1])box(slot.proxy,2.5*k,1.395,1.53*j,.163,2.799,.163,wood);
    box(slot.proxy,0,2.684,1.86*k,5.68,.337,.087,cream);
   }
   box(slot.proxy,0,1.476,-1.366,4.966,1.93,.086,tint);
   box(slot.proxy,0,.612,.783,5,1.138,1.24,wood);batch(slot.proxy)
  }
 }
 const fair=section(-28,6,0,12);
 for(let i=0;i<marketPoles.length;i++){
  const [x,z]=marketPoles[i],u=x+28,v=z-6;
  post(fair,u,2.368,v,.067,4.889,bark,8);post(fair,u,.287,v,.216,.589,'#bc9460',7);
  for(const y of [.59,3.36,4.66])post(fair,u,y,v,.1,.126,ochre,8);
  ball(fair,u,4.87,v,.134,.146,.138,gold);
  if(i===1)bunting(fair,[marketPoles[0][0]+28,4.74,marketPoles[0][1]-6],[u,4.74,v],13);
  if(i===3){
   const cord=rope(fair,[marketPoles[2][0]+28,4.74,marketPoles[2][1]-6],[u,4.74,v],.725,wood,.028,18);
   for(let j=1;j<12;j++){
    const [p,y,q]=cord(j/12),h=y-.48;
    post(fair,p,y-.137,q,.021,.27,bark,6);
    vlHalo(fair,p,h,q,.9,j%2?0xa2682c:0x9c4426,[3.6,.26]);
    tube(fair,p,h+.11,q,.128,.213,.221,j%2?'!#ffe19b':'!#ffa170',9);
    tube(fair,p,h-.11,q,.213,.136,.221,j%2?'!#ffe19b':'!#ffa170',9);
    for(let k of [-1,1])post(fair,p,h+k*.233,q,.154,.066,bark,9);
    post(fair,p,h-.35,q,.029,.199,red,6)
   }
  }
 }
 finish(fair);
 for(let i=11;i<=13;i++){
  const [x,z,w,d,a]=yardWorks[i],g=section(x,z,a,4);
  pew(g,0,0,0,w);finish(g)
 }
 streetLife();doorGardens();seed=saved;
}
// North path. A recessed, tiled outdoor library and two walk-up displays.
function bookGrove(g){
 const palette=['#365871','#d1a154','#ab4133','#346354','#923947','#785376','#19686d','#934828'];
 curb(g,0,.045,0,6.82,1.22);
 box(g,0,1.441,-.15,6.5,2.68,.52,'#57302b');
 for(const s of [-1,1]){
  box(g,0,2.949,s*.421,7.26,.16,1,'#285863',s*.366);
  box(g,0,2.715,s*.855,7.31,.146,.188,'#bc773a');
  post(g,s*3.34,1.481,0,.171,3.01,bark,8);
  post(g,s*3.34,3.21,0,.137,.667,wood,8);
  ball(g,s*3.34,3.55,0,.125,.148,.125,gold);
  flowerPot(g,s*2.978,.17,.506,.371,teal,'#ffb151');
  rod(g,3.33*s,2.31,.19,3.33*s,2.63,1,.046,iron);
  post(g,3.33*s,2.326,1,.123,.387,amber,6);post(g,3.33*s,2.556,1,.16,.079,wood,6)
 }
 box(g,0,3.177,0,7.47,.137,.128,ochre);
 for(let i=-2;i<=2;i++)box(g,1.568*i,1.417,.342,.107,2.566,.47,'#9b562d');
 for(let j=0;j<=4;j++)box(g,0,.39+j*.537,.334,6.32,.087,.581,'#b67a49');
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const ox=-3.06+1.564*i,y=.433+j*.537;
  if(i===2&&j===2){flowerPot(g,ox+.38,y,.403,.18,teal,'#fae45f');continue}
  let left=0;
  for(let b=0;b<10;b++){
   const w=between(.101,.213),h=between(.321,.448),x=ox+left+w/2;
   if(left+w>1.386)break;
   const z=between(.356,.421);
   box(g,x,y+h*.5,z,w,h,.274,choose(palette));
   box(g,x,y+h*.756,z+.145,w*.88,.034,.015,gold);
   left+=w+.016
  }
 }
 sign(g,0,2.739,.931,'별마루 책뜰',2.58,.545,teal)
}
function playground(g){
 for(let s of [-1,1]){
  const x=2.298*s;
  for(const k of [-1,1]){
   rod(g,x-.17*s,2.957,0,x,.04,k*1.19,.103,oak,8);
   post(g,x,.086,k*1.19,.167,.29,'#aa8b64',7)
  }
  rod(g,x,1.02,-.78,x,1.02,.78,.068,wood);
  post(g,s*2.122,2.99,0,.163,.41,'#157072',9);ball(g,s*2.122,3.246,0,.127,.129,.127,gold);
  const seat=group(g,s*.943,0,0);
  for(const k of [-1,1]){
   const u=k*.561;
   ring(seat,u,2.92,0,.145,.044,iron,0,PI/2,0,TAU,10);
   rod(seat,u,2.79,0,u,.754,0,.036,'#644225');
   for(const z of [-.257,.257])rod(seat,u,.761,0,u,.569,z,.032,wood);
  }
  box(seat,0,.534,0,1.316,.129,.592,s>0?red:teal);
  for(let j=-1;j<=1;j++)box(seat,0,.604,j*.19,1.322,.034,.142,ochre)
 }
 rod(g,-2.627,2.965,0,2.627,2.965,0,.117,wood,10);
 bunting(g,[-2.19,4.064,0],[2.19,4.064,0],12);
 for(let t of [-1,1])post(g,t*2.19,3.522,0,.043,1.12,wood,7)
}
function storehouse(g){
 const M=vlMats();
 // Two freight doors, a loft hatch and hoist under a deep overhang.
 block(g,0,2.202,0,10.31,4.47,6.09,M.woodLight,2.2);
 block(g,0,.414,0,10.54,.92,6.24,M.stone);
 shingled(g,0,4.466,0,10.53,6.69,2.11,'#385969');
 for(let s of [-1,1]){
  const face=group(g,0,0,0,s===1?0:PI);
  for(let x of [-4.94,0,4.94]){
   box(face,x,2.364,3.066,.231,4.312,.297,bark);
   block(face,x,.667,3.052,.49,1.385,.51,M.stoneLight);
   rod(face,x,3.21,3.13,x,4.33,4.396,.111,bark)
  }
  box(face,0,3.353,3.127,10.462,.241,.252,wood);
  for(let t of [-1,1]){
   const u=t*2.39;
   for(let j=-1;j<=1;j++){
    const k=u+j*.973;box(face,k,3.85,3.148,.767,.571,.147,darkTeal);
    box(face,k,3.85,3.233,.644,.392,.028,'#ffda87');
    for(let r of [-1,1])box(face,k+.146*r,3.85,3.261,.05,.42,.089,wood)
   }
   const door=group(face,u,0,3.132);
   box(door,0,1.544,0,3.337,3.13,.167,bark);
   for(let k=0;k<14;k++)box(door,(k-6.5)*.218,1.571,.129,.206,2.77,.122,k%3?'#226168':'#2d7272');
   for(let k of [-1,1]){
    for(let y of [.236,2.844])box(door,k*.761,y,.217,1.45,.135,.091,ochre);
    box(door,k*.759,1.537,.222,.12,2.923,.11,cream,0,0,k*.461);
    box(door,k*.081,1.49,.267,.104,2.71,.08,bark);
    ring(door,k*.212,1.51,.283,.105,.028,iron,0,0,0,TAU,10)
   }
   const end=group(g,5.175*s,0,0,PI/2*s);
   box(end,0,3.65,0,6.113,.266,.247,wood);box(end,0,4.51,0,6.123,.189,.216,bark);
   box(end,t*2.865,2.295,0,.181,4.51,.293,bark);
   box(end,0,4.944,.046,.192,2.843,.169,wood);
   rod(end,t*2.62,4.587,.113,0,6.251,.113,.094,oak);
   placeWindow(end,1.25*t,2.32,.096,1.04,1.37,0,true)
  }
 }
 sign(g,0,3.444,3.62,'나루 창고',3.27,.703,darkTeal);
 for(const u of [-4.34,4.34])lamp(g,u,2.625,3.324);
 for(const u of [-4.56,4.56])post(g,u,1.41,3.654,.096,1.962,wood,8);
 for(const [x,z,n] of [[-4.42,3.61,2],[4.429,3.67,1]])for(let j=0;j<n;j++)crate(g,x,.07+.78*j,z,.993,.78,.814,.063*j)
}
function streetLife(){
 for(let i=0;i<11;i++){
  const [x,z,w,d,a]=yardWorks[i],g=section(x,z,a,7);
  if(i===0){
   for(let s of [-1,1]){
    for(let k of [-1,1])box(g,s*.84,.399,k*.408,.131,.813,.123,wood);
    box(g,.85*s,.336,0,.172,.14,1.2,bark)
   }
   for(let j=-2;j<=2;j++)box(g,0,.791,j*.231,2.127,.129,.222,oak);
   book(g,-.39,.932,.112,.393);
   for(let j=0;j<3;j++)box(g,.58,.938+j*.119,-.042,.552,.118,.43,[darkTeal,cream,red][j],0,.3*j)
  }
  if(i===1)pew(g,0,0,0,w);
  if(i===2){
   // Brass meridian and latitude bands identify the cartographer.
   post(g,0,.207,0,.63,.46,'#bba584',12);
   tube(g,0,.671,0,.293,.461,.53,bark,9);post(g,0,1.006,0,.493,.11,gold,12);
   const m=group(g,0,1.887,0);m.rotation.z=.393;
   ball(m,0,0,0,.735,.735,.735,'#235d71',2);
   for(let k=0;k<5;k++)ring(m,0,0,0,.752,.017,ochre,0,PI*k/5,0,TAU,22);
   for(let k=-1;k<=1;k++)ring(m,0,k*.41,0,k?.637:.761,.024,gold,PI/2,0,0,TAU,24);
   ring(m,0,0,0,.943,.067,gold,0,PI/2,0,TAU,33);
   post(m,0,0,0,.048,2.18,wood);ball(m,0,1.143,0,.097,.097,.097,gold)
  }
  if(i===3){
   const u=group(g,0,0,0,-PI/2+.3);
   for(const k of [-1,1])box(u,k*.717,.946,0,.092,2.011,.11,wood);
   box(u,0,1.174,0,1.61,1.396,.137,bark);
   const press=picture(256,256,c=>{
    c.fillStyle='#fff0cc';c.fillRect(0,0,256,256);
    c.fillStyle='#263d3a';c.font='bold 40px "Malgun Gothic", sans-serif';c.textAlign='center';c.fillText('노을 소식',128,51);
    c.fillRect(14,66,228,5);c.fillStyle='#538582';c.fillRect(13,85,114,77);
    path(c,[[16,159],[67,105],[99,136],[118,119],[127,159]],'#1d5555',0,true);disc(c,33,107,10,'#ffcd70');
    c.fillStyle='#79513e';for(let j=0;j<13;j++){const x=j<7?139:16;c.fillRect(x,88+j*12,235-x-(j%4)*6,4)}
   });
   plane(u,0,1.155,.078,1.411,1.263,press);box(u,0,1.941,.018,1.898,.114,.533,'#376259',.19)
  }
  if(i===4){crate(g,-.689,0,0,1.246,1.21,1.27,-.076);crate(g,-.692,1.21,0,1,.76,1,.043);crate(g,.72,0,-.089,1.12,1.122,1.11,.163)}
  if(i===5){
   const crane=group(g,0,0,0,.62);
   post(crane,0,.347,0,.68,.721,'#c5ad8f',9);
   post(crane,0,2.462,0,.181,4.622,wood,9);
   box(crane,0,4.253,1.035,.259,.25,3.553,oak);
   for(let y of [.87,1.13,2.4,4,4.57])post(crane,0,y,0,.214,.136,iron,10);
   rod(crane,0,2.46,.031,0,4.187,1.869,.118,bark);
   rod(crane,0,4.66,0,0,4.363,2.39,.044,iron);
   post(crane,0,4.222,2.433,.244,.435,bark,12,0,0,PI/2);
   post(crane,0,3.527,2.57,.043,1.66,iron,7);
   ring(crane,0,2.721,2.57,.164,.046,iron,0,0,0,PI*1.69,14)
  }
  if(i===6){
   for(let j=0;j<11;j++){
    const t=j/5-1,v=t*2.08,w=.283+.681*(1-t*t),y=.233+.27*t*t;
    box(g,0,y,v,2*w,.165,.445,'#875239');
    for(let u of [-1,1]){
     box(g,u*w,y+.226,v,.136,.61,.444,teal);
     box(g,u*w,y+.56,v,.163,.104,.46,cream);
    }
    if(j===2||j===5||j===8)box(g,0,y+.534,v,w*1.97,.127,.435,'#ba7c49')
   }
   rod(g,-.735,1.18,-1.48,.716,1.16,1.43,.045,wood);
  }
  if(i===7){
   for(let s of [-1,1])post(g,1.47*s,1.11,0,.091,2.36,wood,8);
   const hang=rope(g,[-1.47,2.17,0],[1.47,2.17,0],.229,wood);
   for(let k=0;k<16;k++){
    const [u,y,v]=hang(k/15);
    rod(g,u,y,v,u,y-1.312,v,.016,'#695039',4);
    if(k%3===0)ball(g,u,y,0,.081,.133,.098,k%2?red:ivory);
   }
   for(let j=0;j<8;j++)rope(g,[-1.47,2.17-j*.18,0],[1.47,2.17-j*.18,0],.229,'#866c48',.016,8)
  }
  if(i===8||i===9){
   for(let j=0;j<3;j++){
    const X=j===2?0:j===0?-.47:.47,Y=j===2?1.08:.372;
    post(g,X,Y,0,.47,1.31,'#d7a343',10,PI/2);
    for(let s of [-1,1])post(g,X,Y,.381*s,.489,.066,wood,10,PI/2)
   }
  }
  if(i===10){pew(g,0,0,0,w);flowerPot(g,-1.32,0,0,.36,teal,'#f6998e')}
  finish(g);if([0,1,2,3,4,7,8,9,10].includes(i))zones.at(-1).small=true;
 }
}

// Place short boundary sections on either side of each doorstep. Skip
// every segment that comes too close to a road, tree, lamp or doorway.
function doorGardens(){
 const sets=[[-25,88], [34,16],[65,12], [-8,-35]];
 for(const [ix,[cx,cz]] of sets.entries()){
  const g=section(cx,cz,0,ix===3?31:21,0);
  for(const [x,z,a,w,d] of gardens){
   if(ix===0?z<76:ix===1?z<13||z>19||x<15||x>49:ix===2?x<60:Math.abs(x-3)>14||z> -24||z< -45)continue;
   const coord=(u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];
   for(let s of [-1,1]){
    let last;
    for(let i=0;i<7;i++){
     const [X,Z]=coord((1.61+.441*i)*s,d/2+(ix===3?2.64:2.4));
     if(onRoad(X,Z,.569)||busyAt(X,Z,.255)||Math.hypot(X-54,Z+1.35)<6.08){last=null;continue}
     const u=X-cx,v=Z-cz,h=terrain(X,Z);
     if(ix===3){
      plant(i===1||i===6?'Bush_Common':'Bush_Common_Flowers',X,Z,.41,between(0,TAU),undefined,h-.079);
      if(i===0)flowerPot(g,u,h,v,.374,teal,'#e57e6a');continue;
     }
     const light=ix===1?'#fff0d4':'#bf8153';
     const height=!last||i===6?.961:.696+.036*Math.cos(i*1.34);
     box(g,u,h+.5*height-.035,v,.201,height+.077,.126,light,0,a);
     tube(g,u,h+height+.06,v,.018,.151,.161,light,4,0,a+PI/4);
     if(last)for(let k of [.215,.57])rod(g,last[0],last[1]+k,last[2],u,h+k,v,.062,ix===1?'#bf8055':wood,4);
     last=[u,h,v];circleWall(X,Z,.121,height);
     const [U,V]=coord((1.61+.441*i)*s,d/2+1.997);
     if(i%2===1)plant('Bush_Common_Flowers',U,V,.499,between(0,6.2),undefined,h-.079)
    }
   }
  }
  finish(g);
 }
}

// The top arm points along an outgoing road. Paint both sides on the
// same sheet with reversed arrows, but keep the letters upright.
const forks=[
 [-46.04,-45.96,['풍차',-1,-.42],['도서관',1,-.19]],
 [-51.94,40.37,['노을뜰',-1,.33],['나루',1,.18]],
 [34.36,-37.37,['개울',-1,-.69],['던전',1,.41]],
 [47.81,47.64,['나루',-1,-.22],['동쪽 다리',1,.8]],
 [-.87,92.74,['주택가',-1,-.16],['등대',1,-.21]],
 [40.19,90.42,['바람 언덕',1,.23],['무지개다리',-1,-.3]],
 [-51.86,-.49,['탐험역',-1,.22],['광장',1,.14]],
 [54.23,83.29,['등대',-1,-.28],['바람 언덕',-1,.93]]
];
function wayposts(){
 const keep=seed;seed=712812;
 const panels=picture(1024,1024,c=>{
  for(const [n,[,,...arms]] of forks.entries())for(const [j,[text]] of arms.entries()){
   for(const [side,s] of [[0,1],[1,-1]]){
    const idx=n*4+j*2+side, x=idx%4*256,y=Math.floor(idx/4)*128;
    c.save();c.translate(x+128,y+64);c.scale(1,1.72);
    roundRect(c,-128,-32,256,64,7);c.fillStyle=j?'#74412a':'#185254';c.fill();
    c.strokeStyle='#e0af64';c.lineWidth=2;roundRect(c,-124,-29,248,58,6);c.stroke();
    for(const v of [-1,1])disc(c,-111*s,v*16,3.6,'#eecc83');
    c.fillStyle='#fff4ce';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 39px "Malgun Gothic", sans-serif';c.fillText(text,-12*s,1.1,159);
    c.scale(s,1);
    path(c,[[79,-16],[111,0],[79,16],[86,0]],'#ffdb82',0,true);c.restore()
   }
  }
 });
 panels.transparent=false;panels.side=T.FrontSide;
 const g=group(VL.root);
 forks.forEach(([x,z,...arms],n)=>{
  const y=terrain(x,z),p=group(g,x,y,z);
  circleWall(x,z,.303,2.83);
  post(p,0,1.24,0,.119,2.74,wood,8);post(p,0,.199,0,.262,.544,'#928267',7);
  for(const Y of [.47,.56,2.41,2.71])post(p,0,Y,0,.158,.067,ochre,8);
  tube(p,0,2.83,0,.032,.276,.31,teal,6);ball(p,0,3,0,.08,.107,.08,gold);
  arms.forEach(([label,dx,dz],j)=>{
   const arm=group(p,0,2.14-.64*j,0,Math.atan2(-dz,dx));
   arm.rotation.z=j?-.046:.047;
   const w=label.length>3?2.18:1.92;
   box(arm,.33,0,0,w+.08,.553,.27,oak);
   for(let h of [-.265,.265])box(arm,.33,h,0,w+.13,.061,.215,wood);
   for(const [side,s] of [[0,1],[1,-1]]){
    const id=n*4+j*2+side,geo=new T.PlaneGeometry(w,.489),uv=geo.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(id%4+.013+.974*uv.getX(i))/4,1-(Math.floor(id/4)+.923-.846*uv.getY(i))/8);
    shape(arm,geo,panels,.33,0,.148*s,0,side*PI,0).castShadow=false
   }
  });
  for(let v=0;v<7;v++){
   const u=x+Math.cos(v*2.4)*between(.31,.81),w=z+Math.sin(v*2.4)*between(.29,.74);
   if(!onRoad(u,w,.16))plant(v%3===1?'Flower_3_Group':v%3===2?'Plant_7':'Grass_Common_Short',u,w,between(.42,.65))
  }
  VL_AO.push({x,z,r:1.03,k:.7})
 });
 batch(g);seed=keep
}

// Split timber follows the outside of the bend and stops below the view.
function bankRail(){
 const old=seed;seed=384;
 const rail=section(55,97,0,21,0);
 let last;
 for(let j=13;j<wayUp.length-17;j+=6){
  const [x,z]=wayUp[j],[a,b]=wayUp[j+1],l=flatDist(x,z,a,b);
  const u=x-(b-z)/l*1.55,v=z+(a-x)/l*1.55;
  if(onRoad(u,v,.18)||busyAt(u,v,.28)){last=null;continue}
  const h=terrain(u,v),X=u-55,Z=v-97;
  post(rail,X,h+.37,Z,.103,1.28,wood,7);
  post(rail,X,h+.99,Z,.116,.087,ochre,7);
  if(last&&flatDist(X,Z,last[0],last[2])<3.52){
   for(const r of [.44,.81])rod(rail,last[0],last[1]+r,last[2],X,h+r,Z,.062,oak,6)
  }
  last=[X,h,Z];circleWall(u,v,.095,1.09);
 }
 finish(rail);
 for(const [x,z,R] of [[59,93,4.6],[54.68,91.32,2.54],[49.21,102.1,4.3],[63.3,86.8,5.27],[68.7,96.9,3.41],[67.1,92.5,2.1],[48.78,88.84,2.12],[43.57,92.95,2.33]]){
  for(let j=0;j<34;j++){
   const r=R*Math.sqrt(rand()),a=j*2.4,u=x+r*Math.cos(a),v=z+r*Math.sin(a);
   if(onRoad(u,v,.39)||busyAt(u,v,.38)||Math.hypot(u-63.48,v-91.73)<3.3)continue;
   const big=j<4;
   const size=big?between(.52,.99):between(.31,.66);
   const id=big?choose(['Rock_Medium_1','Rock_Medium_3']):choose(['Bush_Common_Flowers','Grass_Common_Tall','Flower_3_Group','Flower_4_Group','Fern_1']);
   plant(id,u,v,size,between(0,6.28),undefined,terrain(u,v)-(big?.52*size:.116))
  }
 }
 seed=old
}

// All cut stonework, the wharf compass, verge pebbles and threshold stones
// share a single atlas. Its left half repeats in the direction of travel.
function stonePaint(c,x,y,w,h,color,rng,natural=false){
 const chip=(natural?.26:.135)*Math.min(w,h);
 const cut=()=>chip*(.38+1.43*rng()),q=()=>chip*(natural?.63:.32)*rng();
 const pts=[[x+cut(),y+q()],[x+w-cut(),y+q()],[x+w-q(),y+cut()],[x+w-q(),y+h-cut()],
   [x+w-cut(),y+h-q()],[x+cut(),y+h-q()],[x+q(),y+h-cut()],[x+q(),y+cut()]];
 const p=(points,m)=>path(c,points,m,0,true);
 const f=pts.map(([u,v])=>[x+w*.5+(u-x-w*.5)*.965,y+h*.47+(v-y-h*.5)*.898]);
 p(pts,'#70513c');p(pts.map(([u,v])=>[u,v-h*.038]),'#997552');
 p(f,color);
 p([pts[7],pts[0],pts[1],f[1],f[0],f[7]],'#fff4d499');
 p([pts[2],pts[3],pts[4],f[4],f[3],f[2]],'#664c4638');
 if(rng()<.46)p([f[0],f[1],f[2],[x+w*.68,y+h*.37],[x+w*.43,y+h*.29],f[7]],'#fff9db21');
 if(rng()<.164)path(c,[f[5],[x+.24*w,y+h*.68],[x+.32*w,y+.6*h],[x+.35*w,y+.42*h]],'#573f3759',h*.018);
}
function roadwayInk(c){
 const colors=['#d5b991','#d3b38e','#d9c3a2','#d3b999','#c0a585','#d5c5ac','#bea68c','#dfbf94','#cfb49b'];
 const edge=['#ab9279','#c09673','#ae8767','#a4967f','#b8a58a','#b89373','#b1a48a'];
 c.fillStyle='#937553';c.fillRect(27,0,970,1024);
 for(let row=0;row<16;row++){
  const y=row*64,n=6+row%2;
  let x=104;
  for(let j=0;j<n;j++){
   const a=j===n-1?920:104+(j+1-(row%2)*.5)*136+between(-15,16);
   stonePaint(c,x+.83,y+2,a-x-1.66,62,choose(colors),rand);x=a;
  }
  for(const s of [0,1]){
   stonePaint(c,s?920:77,y+1,27,63,choose(['#a46f4e','#ba885d','#a67455']),rand);
   if(!(row%2)){
    const r=between(54,69),x=s?947:77-r;
    stonePaint(c,x,y+1,r,127,choose(edge),rand);
    if(row%8===0){
     const u=s?974:50,v=y+60;
     path(c,[[u,v-21],[u+14,v],[u,v+21],[u-14,v]],'#f5d399');
     path(c,[[u,v-12],[u+8,v],[u,v+12],[u-8,v]],'#33736a')
    }
   }
  }
 }
 // 780px round stone landing at the south bridge, with a worn mariner's rose.
 c.save();c.translate(1436,413);
 disc(c,0,0,389,'#7e6654');
 let R=390;
 for(let j=0;j<8;j++){
  const n=Math.round(R*.082),h=[29,14,51,47,52,48,34,19][j];
  for(let i=0;i<n;i++){
   const a=(i+j*.42)*TAU/n,b=a+TAU/n;
   c.beginPath();c.arc(0,0,R-1,a+.005,b-.005);c.arc(0,0,R-h+2,b-.005,a+.005,true);c.closePath();
   c.fillStyle=j===1||j===7?'#a37752':choose(j===0||j===6?edge:colors);c.fill();
   c.strokeStyle='#ffedce8f';c.lineWidth=1.25;c.stroke();
  }
  R-=h;
 }
 disc(c,0,0,95,'#e4c799');disc(c,0,0,71,'#3b7370');disc(c,0,0,66,'#dbad74');
 for(let j=0;j<8;j++){
  const r=j%2?73:110;
  c.rotate(PI*.25);
  path(c,[[0,0],[-18,-19],[0,-r]],'#ffedc6');
  path(c,[[0,0],[18,-19],[0,-r]],'#286065')
 }
 disc(c,0,0,17,'#b0763f');disc(c,0,0,12,'#f8d68c');c.restore();
 // Each 168 by 124 slot has transparency around its own silhouette.
 for(let i=0;i<18;i++){
  const [x,y]=chipUV(i);
  stonePaint(c,x+7,y+10,154,i<8?106:84,choose(i%3?colors:edge),rand,true)
 }
 c.globalCompositeOperation='source-atop';
 for(let i=0;i<1300;i++){
  const x=rand()*2048,y=rand()*1024;
  c.fillStyle=choose(['#4a542a0d','#ffefc30e','#ac673f13','#ffffef0d']);
  c.beginPath();c.ellipse(x,y,between(2,42),between(2,11),between(-.6,.6),0,TAU);c.fill()
 }
 for(let i=0;i<49000;i++){c.fillStyle=i%2?'#60462b39':'#fffae348';c.fillRect(rand()*2048,rand()*1024,between(1,6.65),between(1,3.23))}
 c.globalCompositeOperation='source-over'
}
function chipUV(i){return i<8?[1872,(i%8)*128+2]:[1030+(i-8)%5*168,813+Math.floor((i-8)/5)*104]}
function paveBoulevard(){
 const before=seed;seed=31825;
 const tex=picture(2048,1024,roadwayInk).map;
 tex.wrapT=T.RepeatWrapping;
 const vertices=[],uv=[],index=[];
 const add=(x,z,tx,ty,level=.012)=>{
  vertices.push(x,terrain(x,z)+level,z);uv.push(tx/2048,1-ty/1024)
 };
 function patch(nx,nz,sample){
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   sample(i/nx,j/nz);const k=vertices.length/3-1;
   if(i&&j)index.push(k-nx-2,k-1,k-nx-1,k-nx-1,k-1,k)
  }
 }
 function ribbon(N,get){
  let len=0,last;
  patch(10,N,(f,t)=>{
   if(!f){
    const p=get(t,0);if(last)len+=flatDist(p[0],p[1],last[0],last[1]);
    last=p
   }
   const [x,z,layer]=get(t,f*2-1);
   add(x,z,2+1020*f,1024*len/6.12,layer)
  })
 }
 // Stop under the plaza rim. At the bridge the width matches the timber deck.
 for(const s of [-1,1])ribbon(s<0?112:166,(t,k)=>{
  const end=s<0?87.25:85.73,d=Math.sqrt(14.44**2-(k*2.84)**2);
  const x=3+s*(d+(end-d)*t),flair=.69*(1-smooth(Math.abs(x+48),3,10))+.41*(1-smooth(Math.abs(x+28),1,7));
  return [x,streetZ(x)+s*k*(2.84+flair)]
 });
 ribbon(25,(t,k)=>{
  const d=Math.sqrt(14.435**2-(k*2.48)**2);
  return [3-k*2.48,6+d+(riverZ(3)-20.05-d)*t]
 });
 ribbon(16,(t,k)=>{
  const R=Math.sqrt(4.14**2-(2.46*k)**2);
  return [3-k*2.46,mix(riverZ(3)+14.035,89-R+.11,t),.009]
 });
 patch(14,14,(f,t)=>add(3+(f-.5)*8.4,89+(t-.5)*8.4,1043+786*f,20+786*t,.018));
 ribbon(99,(t,k)=>{
  const z=-19.39+.39*k*k-t*(52.11+.39*k*k-Math.sqrt(6.19**2-sq(k*2.38)));
  
  return [academyAxis(z)+2.38*k,z]
 });
 for(const s of [-1,1]){
  const p=new T.SplineCurve([[3+s*11.75,-1.14],[3+s*12.7,-7],[3+s*12.07,-15],[3+s*9,-19.08],[3+s*4.45,-20.98],[3+s*2.01,-21.26]].map(a=>new T.Vector2(...a)));
  ribbon(42,(t,k)=>{
   const P=p.getPointAt(t),D=p.getTangentAt(t);
   let x=P.x-2.08*k*D.y,z=P.y+2.08*k*D.x;
   if(t<.27){
    const a=3+s*11.53+k*2.08,b=6-Math.sqrt(14.4**2-(a-3)**2);
    const blend=smooth(t,0,.27);
    x=mix(a,x,blend);z=mix(b,Math.min(b,z),smooth(t,0,.21))
   }
   if(t>.86)x=mix(x,3+s*2.35,smooth(t,.86,1));
   return [x,z,.009]
  });
 }
 // Small, embedded chips and broken stretches of flagstone use the same mesh.
 function stamp(x,z,a,w,d,i,level=.013){
  const [u,v]=chipUV(i),co=Math.cos(a),sn=Math.sin(a);
  patch(w>1.21?3:1,w>1.21?2:1,(f,t)=>{
   const X=w*(f-.5),Z=d*(t-.5);
   add(x+co*X+sn*Z,z+co*Z-sn*X,u+1+166*f,v+3+Math.min(i<8?119:99,122)*t,level);
  })
 }

 const stampID=()=>Math.floor(rand()*18);
 function allowed(x,z){
  return Math.hypot(x-3,z-6)>14.8&&Math.hypot(x-3,z-89)>4.42&&Math.hypot(x,z+71.5)>6.5&&
   !bridgeAt(x,z)&&!bridgeOfCreek(x,z)&&!(x>=14.9&&x<=29.1&&z>45&&z<55)&&!busyAt(x,z,.09)
 }
 function fringe(x,z,a,side,span){
  if(!allowed(x,z))return;
  const n=1+Math.floor(rand()*4);
  for(let j=0;j<n;j++){
   const v=between(-.4,.4),u=between(-.34,.21)*side;
   const w=span*between(.45,1);
   stamp(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v,a+between(-.75,.75),w,w*between(.51,.92),stampID(),.009+rand()*.006)
  }
 }
 // Weathered flagstone aprons with smaller pieces where the stones run out.
 function walk(line,f){
  let d=0;
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[X,Z]=line[i],len=flatDist(x,z,X,Z),a=Math.atan2(X-x,Z-z);
   for(;d<len;d+=.59)f(mix(x,X,d/len),mix(z,Z,d/len),a);
   d-=len
  }
 }
 for(const [w,line,k] of roads){
  if(k==='plaza')continue;
  let step=0;
  const house=k==='door',main=k==='main',cart=k==='lane';
  walk(line,(x,z,a)=>{
   const t=step++*.59;
   if(house){
    if(t<.68||!allowed(x,z)||onRoad(x,z,.11,true))return;
    const v=between(-.16,.16),s=step%2?-1:1;
    stamp(x+v*Math.cos(a),z-v*Math.sin(a),a+between(-.26,.26),between(.81,1.18),between(.526,.742),stampID());
    if(rand()<.64)fringe(x+s*.66*Math.cos(a),z-s*.66*Math.sin(a),a,s,.31);
    return
   }
   if(rand()<(main?.29:cart?.36:.28)){
    const s=rand()<.5?-1:1,r=(main?.5:.391)*s*w;
    fringe(x+r*Math.cos(a),z-r*Math.sin(a),a,s,main?.28:between(.17,.439))
   }
   if(main||!allowed(x,z)||onMain(x,z,.15))return;
   const ravine=x>42&&z>89;
   if(!cart&&(ravine&&step%8<4||Math.abs(z+12)<1.34&&x>17&&x<37||rand()<.054)){
    const offset=between(-.21,.21);
    stamp(x+offset*Math.cos(a),z-offset*Math.sin(a),a+between(-.38,.38),between(.68,1.15),between(.45,.694),stampID(),.018)
   }
   if(cart&&rand()<.19){
    const s=(rand()>.5?1:-1)*w*between(.11,.28);
    fringe(x+s*Math.cos(a),z-s*Math.sin(a),a,Math.sign(s),between(.22,.445))
   }
  })
 }
 // A fan of broken river stones softens the two outer bridge landings.
 for(const x of [-49,53])for(const s of [-1,1])for(let i=0;i<4;i++){
  for(let j=0;j<6;j++){
   const z=riverZ(x)+s*(14.37+.57*i);
   if(rand()<i*.196)continue;
   stamp(x+(j-2.5)*.684+between(-.061,.061),z+between(-.064,.064),between(-.16,.16),.742,.659,stampID(),.022)
  }
 }

 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3));mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mesh.setIndex(index);mesh.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({map:tex,color:0xbab4ab,alphaTest:.43,roughness:.962,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});mat.userData.vlPools=true;
 const m=shape(VL.root,mesh,mat,0,0,0);m.castShadow=false;
 // Paired lanterns signal turns. Keep the middle clear for the test group.
 for(const [x,z,theta,col] of [[-49,6,PI/2,red],[54,6,PI/2,teal],[3,-34.9,0,darkTeal],[3,44,0,teal],[3,81.7,0,teal]]){
  const g=section(x,z,theta,9);
  for(let s of [-1,1]){
   const u=4.11*s,v=theta===0?-3.72:-3.41;
   const X=x+Math.cos(theta)*u+Math.sin(theta)*v,Z=z+Math.cos(theta)*v-Math.sin(theta)*u;
   if(busyAt(X,Z,.72)||onRoad(X,Z,.34))continue;
   streetlight(g,u,terrain(X,Z)-g.position.y,v,col);circleWall(X,Z,.32,3.75);
  }
  finish(g);
 }
 seed=before;
}


// Vector atlas in world coordinates. Reused by the walking map, minimap, and printed plan.
function drawAtlas(c,rich){
 let n=7421;
 const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296),r=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(a.length*rand())];
 const circle=(x,z,d,m)=>disc(c,x,z,d,m);
 const poly=(p,m)=>path(c,p,m,0,true),stroke=(p,m,w)=>path(c,p,m,w);
 const rect=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)};
 const ellipse=(x,y,w,h,m,t=0)=>{c.beginPath();c.ellipse(x,y,w,h,t,0,TAU);c.fillStyle=m;c.fill()};
 const ring=(x,y,d,col,w=.22)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,d,0,TAU);c.stroke()};
 const at=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()};
 const outline='#624529',ink='#463a29',parchment='#fff0c3';
 c.save();c.lineCap='round';c.lineJoin='round';
 const ground=c.createLinearGradient(0,-123,33,124);
 ['#85a46b','#b4c477','#bfcf7e','#aac276','#8daa60'].forEach((v,i)=>ground.addColorStop(i/4,v));
 circle(0,0,120,ground);
 c.beginPath();c.arc(0,0,120,0,TAU);c.clip();
 const meadow=(x,z,d,col)=>{const t=c.createRadialGradient(x,z,d*.06,x,z,d);t.addColorStop(0,col);t.addColorStop(1,col.slice(0,7)+'00');circle(x,z,d,t)};
 for(const [x,z] of evergreens)meadow(x,z,38,'#175b4dd7');
 for(const v of [[-45,-68,38,'#efc25dc2'],[6,6,82,'#f3da81a5'],[37,-5,23,'#7eb77dc3'],[56,-37,31,'#507c59c1'],[9,-88,25,'#e3d286ab'],[-28,89,31,'#efc36e76'],[-18,30,21,'#8fb553a2']])meadow(...v);
 for(let i=0;i<(rich?5400:1000);i++){
  const x=r(-120,120),z=r(-120,120);ellipse(x,z,r(.75,5.5),r(.38,3.8),pick(['#f7ed780d','#5186470b','#e4f2a70f','#f6e19b20']),r(-.55,.55))
 }
 // Draw contours directly through the mesh triangles used by the player.
 const tile=(typeof document==='undefined')?createCanvas(600,600):document.createElement('canvas');
 const N=rich?840:384;
 tile.width=tile.height=N;
 const bc=tile.getContext('2d'),pic=bc.createImageData(N,N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i+.5)*240/N-120,z=(j+.5)*240/N-120,h=terrain(x,z);
  const dx=(terrain(x+1,z)-terrain(x-1,z))*.5,dz=(terrain(x,z+1)-terrain(x,z-1))*.5;
  const sun=(.86*dx+.69*dz-.17*(dx*dx+dz*dz)),f=(j*N+i)*4;
  const tint=sun>.07?[255,241,163]:[35,70,57];
  const k=clamp(Math.abs(sun)*.76+smooth(h,2,12)*.16,0,.57);
  pic.data[f]=tint[0];pic.data[f+1]=tint[1];pic.data[f+2]=tint[2];pic.data[f+3]=k*255;
 }
 bc.putImageData(pic,0,0);c.drawImage(tile,-120,-120,240,240);
 const isoline=(x,y,z,k,l,m)=>{
  const lo=Math.min(relief[k],relief[l],relief[m]),hi=Math.max(relief[k],relief[l],relief[m]);
  for(let h=Math.max(1,Math.ceil(lo));h<hi;h++){
   let count=0;
   function edge(A,B,a,b){
    if((relief[a]>h)===(relief[b]>h))return;
    const p=(h-relief[a])/(relief[b]-relief[a]),u=mix(A[0],B[0],p),v=mix(A[1],B[1],p);
    if(count++)c.lineTo(u,v);else c.moveTo(u,v)
   }
   edge(x,y,k,l);edge(y,z,l,m);edge(z,x,m,k);
  }
 };
 c.beginPath();
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
  const k=nx*j+i;
  if(relief[k]===0&&relief[k+1]===0&&relief[k+nx]===0&&relief[k+nx+1]===0)continue;
  const a=[hx.a[i],hz.a[j]],b=[hx.a[i+1],hz.a[j]],d=[hx.a[i],hz.a[j+1]],e=[hx.a[i+1],hz.a[j+1]];
  isoline(a,b,d,k,k+1,k+nx);isoline(b,d,e,k+1,k+nx,k+nx+1);
 }
 c.lineWidth=.186;c.strokeStyle='#604c2e70';c.stroke();

 if(rich)for(let j=0;j<2400;j++){
  const x=r(-120,120),z=r(-120,120);
  if(Math.hypot(x,z)>116)continue;
  const col=pick(['#55743c58','#fff2af77','#6788455a']);
  for(const k of [-1,0,1])stroke([[x+k*.12,z],[x+k*.36,z-r(.23,.68)]],col,.135);
 }
 // Small plots, lawns and cultivated fields.
 for(const [x,z,a,w,d,to,isShop] of gardens)at(x,z,-a,()=>{
  rect(-w*.5-.84,-d*.5-1.22,w+1.68,d+4.42,isShop?'#edc98f':'#b1c86e');
  rect(-w*.5-.86,-d*.5-1.18,w+1.72,.36,'#767039');
 });
 for(const [x,z,w,h] of fieldBeds){
  const left=x-w/2,top=z-h/2;
  rect(left-.22,top-.22,w+.44,h+.44,'#846536');rect(left,top,w,h,'#e4a536');
  for(let j=.26;j<h;j+=.86){
   stroke([[left,top+j],[left+w,top+j]],'#ffdb60',.5);
   if(rich)for(let k=0;k<w;k+=.63)stroke([[left+k,top+j],[left+k+.27,top+j-r(.21,.61)]],pick(['#ffe184','#b97025','#f9c04a']),.16);
  }
  for(const t of [-1,1]){
   const v=z+t*h*.5;
   stroke([[left,v],[x+w/2,v]],'#ac692f',.33);
   for(let k=0;k<w;k+=2){circle(left+k,v,.25,outline);circle(left+k,v-.14,.16,parchment)}
  }
 }
 for(const [x,z,X,Z] of villageHedges){
  stroke([[x,z],[X,Z]],'#435b35',1.48);stroke([[x,z-.24],[X,Z-.24]],'#578345',1.18);
  const N=Math.ceil(Math.hypot(X-x,Z-z)/1.2);for(let i=0;i<N;i++)circle(x+(X-x)*i/N,z+(Z-z)*i/N-.42,.38,'#91aa43');
 }
 // Clear hierarchy: paved streets, short sandy lanes, then narrow forest paths.
 const rs=roads.filter(q=>q[2]!=='plaza');
 for(const [w,line,k] of rs){
  stroke(line,'#6e693b75',w+.86);stroke(line,'#997e46',w+.37)
 }
 for(const [x,z,d] of squares){circle(x,z,d+.37,'#9b8149');circle(x,z,d,'#ebc380')}
 for(const [w,line,k] of rs)stroke(line,k==='main'?'#f8e1af':k==='trail'||k==='door'?'#edbf79':'#f7d28f',w);
 for(const [w,p,k] of rs)if(k==='main'){
  stroke(p,'#f8e4af',w-.12);
  if(rich){c.setLineDash([.09,.78]);stroke(p,'#ad8a5433',w-.83);c.setLineDash([])}
 }
 for(const [w,p,k] of rs)if(k==='lane'||k==='trail'){
  c.save();
  if(k==='lane')stroke(p,'#b1925366',w*.179);
  else{c.setLineDash([.04,1.31]);stroke(p,'#9463389e',.345)}
  c.restore()
 }
 for(const [x,z,a,w,d,tip,shop] of gardens){
  for(const side of [-1,1])for(let j=0;j<6;j++){
   const u=side*(1.92+.29*j),v=d*.5+1.11,X=x+Math.cos(a)*u+Math.sin(a)*v,Z=z-Math.sin(a)*u+Math.cos(a)*v;
   circle(X,Z,.54,'#587833');circle(X-.1,Z-.13,.309,pick(['#fff5a3','#d3573a','#f8b35d','#faecc0']))
  }
 }
 // The river, two banks and pond share the hydrology used by character collision.
 const e=Array.from({length:245},(_,i)=>i-122),ribbon=t=>[...e.map(x=>[x,riverZ(x)-riverW(x)-t]),...e.slice().reverse().map(x=>[x,riverZ(x)+riverW(x)+t])];
 for(const [pad,col] of [[1.86,'#547752'],[1.51,'#e5c583'],[.94,'#c0e8c1'],[.64,'#7dcaba'],[-.12,'#4eb7b5'],[-1.47,'#379eaa'],[-3.14,'#2d93a6']])poly(ribbon(pad),col);
 for(let i=0;i<(rich?970:245);i++){
  const x=r(-107,107),z=riverZ(x)+r(-1,1)*(riverW(x)-.35);
  stroke([[x,z],[x+r(.23,1.89),z+r(-.07,.07)]],pick(['#f1fff78f','#dcffeb55','#26838e88','#b0f3ef86']),r(.08,.22));
 }
 for(const [pad,col] of [[.96,'#5b773e'],[.6,'#e8d295'],[.25,'#c2ebc0'],[0,'#55bcb6'],[-1,'#359caa']]){
  poly(Array.from({length:100},(_,i)=>{const a=TAU*i/100,s=vlPondR(a)+pad;return [VL_POND.x+s*Math.cos(a),VL_POND.z+s*Math.sin(a)]}),col);
 }
 for(let j=0;j<13;j++)ellipse(VL_POND.x+r(-3,2.8),VL_POND.z+r(-2,2),.54,.087,'#cef2cfb5');

 const thread=Array.from({length:186},(_,j)=>-101.5+j*.5);
 for(const [k,t] of [[.63,'#537450'],[.43,'#ead295'],[.13,'#abedd4'],[-.13,'#4db9b9'],[-.48,'#2997a5']]){
  const side=(s,z)=>[creekX(z)+s*(creekWidth(z)+k),z];
  poly(thread.map(z=>side(1,z)).concat(thread.slice().reverse().map(z=>side(-1,z))),t)
 }
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const x=26.54+s*(.33+j*.56),z=-101.45+j*.67;
  ellipse(x,z,1.12,1.12,'#526055');ellipse(x-.1,z-.17,.87,.69,'#97a18a');
 }
 for(const [x,z,w,d] of streamCrossings)at(x,z,PI/2,()=>{
  rect(-d-.14,-w-.21,2*d+.28,2*w+.42,outline);
  for(let j=0;j<12;j++)rect(.18-d,j*w/6-w,2*d-.36,w/6-.08,j%2?'#ecb365':'#d79856');
  for(const s of [-1,1])for(let j=-2;j<=2;j++){
   circle(s*d,j*w/2,.35,outline);circle(s*d,j*w/2-.1,.22,parchment);
  }
 });
 at(0,campus.court,0,()=>{
  circle(0,0,6.17,parchment);ring(0,0,5.83,'#497f71',.51);
  for(let j=0;j<8;j++)at(0,0,j*PI/4,()=>poly([[-.77,.5],[0,4.77],[.77,.5]],j%2?'#417461':'#bd8548'));
  circle(0,0,1.22,'#427467');circle(0,0,.78,'#eeb957');
  for(const s of [-1,1])for(const a of [-1,1]){
   const x=9.16*s,y=4.34*a;rect(x-2.5,y-1.85,5,3.7,'#656341');rect(x-2.22,y-1.6,4.44,3.2,'#558139');
   for(let j=0;j<13;j++)circle(x+r(-2.15,2.15),y+r(-1.47,1.47),.28,pick(['#f49a38','#ffd978','#ec6b45',parchment]));
   circle(x,y-.38,1.22,a===1?'#cf6933':'#23634b');circle(x-.26,y-.83,.839,a===1?'#ffba42':'#659446')
  }
 });

 function bridge(x,z){
  rect(x-2.54,z-14,5.08,28,'#734f33');
  for(let i=0;i<33;i++){
   const Y=z-13.94+i*.847;
   rect(x-2.15,Y,4.3,.735,i%3?'#d99f58':'#e1ae6f');
   rect(x-2.15,Y,4.3,.14,'#f1c688');
  }
  for(const s of [-1,1]){
   rect(x+2.27*s-.15,z-14,.3,28,'#fed17c');
   for(let i=-4;i<=4;i++){const X=x+2.37*s,Y=z+i*3.48;circle(X,Y,.48,outline);circle(X-.067,Y-.14,.31,'#ffec9e')}
  }
 }
 for(const x of bridges)bridge(x,riverZ(x));
 at(3,89,0,()=>{
  circle(0,0,4.05,'#926443');circle(0,0,3.7,'#fae3af');ring(0,0,2.65,'#b48d64',.28);
  for(let i=0;i<8;i++){c.rotate(PI*.25);poly([[-.66,-.56],[0,i%2?-1.97:-3.23],[.66,-.56],[0,0]],i%2?'#36716b':'#bb7739')}
  circle(0,0,.53,'#f0c054')
 });
 rect(14.9,46.25,14.2,8.7,outline);
 for(let j=0;j<16;j++)rect(15.3,46.28+j*.532,13.42,.39,'#cb9052');
 for(const x of [15,18,22,26,29])circle(x,54.5,.42,outline);
 for(const [x,z,w] of [[22,62,1],[-31,62,.55],[39,61,.61]])at(x,z,-.09,()=>{
  c.scale(w,w);ellipse(.35,.62,6.71,2.34,'#22667593');
  poly([[-7,0],[-3.7,-2.22],[4.6,-2.22],[6,0],[4.6,2.22],[-3.7,2.22]],'#593f2b');
  ellipse(.6,.1,5.23,1.61,'#d09150');
  for(const u of [-3,1.1]){
   poly([[u,-5.6],[u-2,-.53],[u+1.83,-.72]],'#fff5d3');
   stroke([[u,0],[u,-6.22]],'#834625',.23);
   poly([[u,-6.29],[u+1.88,-5.98],[u,-5.55]],'#c24021')
  }
 });
 // Rail sleepers and embankment.
 stroke([[-98,-79],[-98,79]],'#837a54',3.33);
 for(let j=-78;j<79;j+=1.03)rect(-99.51,j,3.05,.46,'#594d40');
 for(const x of [-98.84,-97.16]){rect(x,-79,.4,158,'#373934');rect(x-.08,-79,.12,158,'#f3d093')}
 function tree(x,z,s,color,pine,row){
  const tones={gr:['#214f41','#317256','#63924e','#9cb652'],au:['#844726','#bc552b','#dc7e2e','#fbb541'],rd:['#933a27','#bd4128','#df6533','#ff9c46'],yl:['#936121','#cd8727','#efb736','#ffdf63']};
  const t=tones[color],d=s*(row?2.62:3.16)*(onRoad(x,z-3.1,1.69)?.68:1);
  ellipse(x+.46,z+.36,d*1.12,d*.84,'#365d4266');
  rect(x-.21,z-1.12,.45,1.89,'#6c512c');
  if(pine){
   for(let j=0;j<3;j++){
    const b=z-(.14+j*.49)*d,w=d*(.74-j*.117),tip=b-d*1.32;
    poly([[x-w,b],[x,tip],[x+w,b],[x,b+d*.14]],j===0?'#174b40':'#295f47');
    poly([[x-w*.88,b-.095*d],[x,tip],[x+.05*w,b-.06*d],[x-.24*w,b-.16*d]],j===2?'#78a553':'#42824f')
   }
  }else{
   for(let j=0;j<8;j++){
    const b=TAU*j/8;circle(x+d*.57*Math.sin(b),z-d*.77+d*.48*Math.cos(b),d*.51,t[0]);
   }
   circle(x,z-d*.9,d*.97,t[1]);
   for(let j=0;j<8;j++){
    const b=TAU*j/8;circle(x+d*.58*Math.sin(b),z-d*1.15+d*.48*Math.cos(b),d*r(.35,.475),t[j===0||j===1?1:2]);
   }
   circle(x-.13*d,z-1.36*d,.56*d,t[2]);circle(x-.32*d,z-1.54*d,.325*d,t[3]);
   if(rich)for(let j=0;j<11;j++)circle(x+d*r(-.83,.57),z-d*r(1.1,1.87),d*r(.024,.082),t[3]);
  }
 }
 for(const [x,z,s,k,p,tag] of [...forest].sort((a,b)=>a[1]-b[1]))tree(x,z,s,k,p,tag==='row');
 for(const [u,v,s] of VL_DPINES)tree(55+u,-36+v,s,'gr',true,false);


 const scarlet=['#893d2d','#c85935','#f59350'],blue=['#25475b','#3a7282','#77aab1'],jade=['#204642','#247263','#5dad82'],slate=['#303854','#505781','#878ab7'];
 function hut(x,z,w,d,a,col,shop=false){
  at(x,z,-a,()=>{
   const W=w*.5,H=d*.5,h=H*.3;
   rect(-W+.4,-H+.48,w+.89,d+1.05,'#36442759');
   rect(-W-.2,-H-.21,w+.4,d+.45,ink);
   rect(-W+.19,h,w-.38,H-h-.17,'#ffe0a6');
   rect(-W+.18,h,w-.36,.57,'#b67242');
   for(const s of [-1,1]){
    rect(s*(W-.57)-.16,h,.31,H-h,outline);
    const b=s*(W*.61)-.58;
    rect(b,H-1.77,1.16,1.26,outline);rect(b+.18,H-1.63,.82,.85,'#feb049');
    rect(b+.51,H-1.63,.15,.85,outline);
   }
   rect(-.77,H-1.96,1.54,2.12,outline);rect(-.57,H-1.71,1.14,1.86,'#965123');
   rect(-.93,H+.18,1.86,.35,'#edd69d');
   const A=W+.4,B=H+.86;
   rect(-A,-B,2*A,B+h+.24,ink);
   rect(-A+.29,-B+.27,2*A-.58,B+h-.34,col[1]);
   poly([[-A+.29,-B+.27],[A-.29,-B+.27],[A-1.46,-H*.54],[1.44-A,-H*.54]],col[2]);
   for(const s of [-1,1])poly([[s*(A-.29),-B+.3],[s*(A-1.4),-H*.55],[s*(A-.29),h-.11]],col[0]);
   if(rich){
    for(let j=-H*.5+.55;j<h;j+=.49)stroke([[-A+.61,j],[A-.61,j]],'#35150948',.14);
    for(let j=-A+1.52;j<A-1.4;j+=.91)stroke([[j,-H*.5],[j,h]],'#ffe68d43',.09);
   }
   stroke([[1.38-A,-H*.56],[A-1.38,-H*.56]],col[0],.52);
   stroke([[1.38-A,-H*.56-.15],[A-1.38,-H*.56-.15]],'#ffce78',.141);
   rect(-W+.98,-B-.59,.99,2.22,outline);rect(-W+1.13,-B-.3,.56,1.68,'#e0b283');rect(-W+.87,-B-.49,1.18,.33,'#ffdea3');
   if(shop){
    rect(-2.18,h,4.36,.99,outline);
    for(let i=-3;i<=3;i++){const k=i%2?parchment:col[1];rect(i*.57-.29,h+.22,.58,.76,k);circle(i*.57,h+.98,.292,k)}
   }else{
    poly([[-1.34,h],[0,h-1.69],[1.34,h]],ink);poly([[-.94,h],[0,h-1.25],[.94,h]],parchment);circle(0,h-.44,.287,outline);
   }
  });
 }
 for(const [x,z,a,w,d,p,label] of streets){
  const shop=x<0&&Math.abs(z-6)<13;
  hut(x,z,w,d,a,[scarlet,blue,jade,scarlet,slate][p],shop);
 }
 for(const H of cottagePlots)hut(H.x,H.z,H.w,H.d,H.r,H.shop?scarlet:slate,H.shop);
 // Courtyards use the same bearings and sizes as the walkable scene.
 for(const [j,[x,z,a,w,d]] of commons.entries())at(x,z,-a,()=>{
  const W=w/2,D=d/2;
  ellipse(.47,.63,W+.43,D+.35,'#473b2c60');
  if(j<2){
   rect(-W,-D,w,d,outline);
   for(let i=0;i<9;i++){
    const t=-W+.17+(w-.34)/9*i,k=i%2?parchment:j?'#237573':'#ca542f';
    rect(t,-D+.15,(w-.34)/9+.02,d-.3,k);circle(t+(w-.34)/18,D-.14,.31,k)
   }
   stroke([[-W,.09],[W,.09]],'#76432f',.19)
  }else if(j===2||j===4){
   rect(-W,-D-.14,w,d+.42,outline);rect(-W+.15,-D+.01,w-.3,d,'#22706b');
   for(let i=0;i<5;i++)rect(-W+.28+i*(w-.38)/5,-D+.45,(w-.79)/5-.144,d*.61,i%2?'#e99c61':parchment)
  }else if(j===3){
   rect(-W,-D,w,d,'#7c502e');
   for(let i=0;i<9;i++)rect(-W+.09+(w-.32)*i/9,-D,.16,d,'#ebc57a');
   for(let k of [-1,1])for(let i=0;i<9;i++){
    circle(-W+.144+i*w/9,D*k,.51,i%2?'#548140':'#7a9638');
    circle(-W+.26+i*w/9,D*k-.16,.162,i%2?'#fbefe8':'#f0926d')
   }
  }else if(j===5){
   rect(-W,-.88,w,.35,outline);
   for(let k of [-1,1]){
    stroke([[k*W,-1.17],[k*W,D]],outline,.32);
    rect(k*1.12-.711,-.063,1.4,.64,k===1?'#ab3827':'#277071')
   }
  }else{
   hut(0,0,w,d,0,blue);
   for(const k of [-1,1])rect(2.46*k-1.44,.601,2.89,2.379,'#336969')
  }
 });
 for(const [i,[x,z,w,d,a]] of yardWorks.entries())at(x,z,-a,()=>{
  if(i===6){ellipse(0,0,1,2.42,outline);ellipse(0,0,.731,2.21,'#ddb771');return}
  if(i===2){circle(0,0,.953,outline);circle(0,0,.769,'#508486');return}
  rect(-w/2,-d/2,w,d,outline);rect(.12-w/2,.117-d/2,w-.23,Math.max(.094,d-.234),'#e6a152')
 });
 at(54,-1.35,0,()=>{
  stroke([[-3,0],[0,-1.45],[3,0]],'#164c35',1.09);
  for(const t of [-1,1]){circle(t*3.09,0,.913,outline);circle(t*3.09,0,.692,'#46813c')}
  circle(0,-1.38,.655,'#ffd47f')
 });
 at(43,-20,0,()=>{
  for(const s of [-1,1]){
   const x=s<0?-9:10;
   stroke([[x,-5.55],[x,7.6],[s*2-1,7.6]],outline,.46);
   for(let i=0;i<=8;i++)circle(x,-5.5+1.62*i,.34,parchment);
   for(let i=0;i<7;i++){circle(x-s,6.42-i,.67,'#42713b');circle(x-s,6.21-i,.36,i%2?'#fd9067':parchment)}
  }
 });
 const gold='#faba40';
 function pennant(x,z){
  stroke([[x,z],[x,z-2.86]],outline,.27);circle(x,z-2.86,.33,gold);
  poly([[x+.16,z-2.73],[x+2.93,z-2.23],[x+.16,z-1.51]],'#b73527');
 }
 function turret(x,z,tone=jade,sz=1){
  at(x,z,0,()=>{
   c.scale(sz,sz);ellipse(.65,.49,2.29,1.42,'#183f324c');rect(-1.96,-3.85,3.92,4.25,ink);
   rect(-1.68,-3.58,3.36,3.65,'#ecc184');rect(-1.2,-3.6,1.5,3.6,parchment);
   rect(-.38,-2.21,.76,1.56,outline);circle(0,-2.21,.38,outline);
   poly([[-2.66,-3.21],[0,-8],[2.66,-3.21]],ink);
   poly([[-2.04,-3.54],[0,-7.46],[2.05,-3.54]],tone[1]);poly([[-2.04,-3.54],[0,-7.46],[-.43,-3.54]],tone[2]);
   stroke([[-1.58,-4.68],[1.58,-4.68]],gold,.22);circle(0,-7.92,.39,gold)
  });
 }
 function clock(x,z,r){
  circle(x,z,r+.26,ink);circle(x,z,r,gold);circle(x,z,r-.28,parchment);
  stroke([[x,z-.62*r],[x,z],[x+.48*r,z+.24*r]],ink,.26);circle(x,z,.23,outline);
 }
 // A paved ring keeps the main crossroads visible even behind the town hall.
 at(3,6,0,()=>{
  circle(0,0,14.54,'#f2d39b');ring(0,0,14,'#b16a3b',.55);ring(0,0,13.38,'#ffecbd',.55);
  for(let i=0;i<16;i++)at(0,0,i*PI/8,()=>{
   const h=i%2?6.9:9.06;
   poly([[-1.15,2],[0,h],[1.15,2]],i%2?'#d09256':'#fef2c4');poly([[0,2],[0,h],[1.15,2]],'#d9a467');
   circle(0,12.1,.34,'#af7142')
  });
  ring(0,0,9.4,'#be7945',.36);ring(0,0,10.06,'#ffedb9',.31);
  for(const s of [-1,1]){circle(s*9.25,-4.44,1.21,'#427337');circle(s*9.25,-4.44,.71,'#d85432');pennant(s*7.4,10.45)}
  circle(0,0,3.27,outline);circle(0,0,3.01,'#fdf3cd');circle(0,0,2.53,'#2c888e');circle(0,0,1.97,'#6bcacf');ring(0,-.4,1.16,'white',.26);circle(0,-.63,.84,parchment);circle(0,-1,.66,'#cca146')
 });
 hut(3,-10,15,8,0,jade); for(const x of [-4.5,10.5])turret(x,-6,jade,.94);
 turret(3,-5.6,jade,1.58);clock(3,-10.08,2.28);
 hut(-91,5,24,8.6,PI*.5,jade);turret(-89,7,jade,1.16);clock(-89,3.94,1.61);
 hut(0,campus.z,22,10.5,0,slate);
 for(const s of [-1,1])turret(s*10.2,campus.z+5,slate,1.1);
 at(0,campus.z,0,()=>{
  rect(-3.5,-2,7,7.63,outline);rect(-3.21,-1.42,6.42,6.71,parchment);
  circle(0,2.55,2.23,outline);rect(-2.23,2.4,4.46,3.04,outline);circle(0,2.6,1.78,'#50a9bb');rect(-1.78,2.58,3.56,2.87,'#50a9bb');
  circle(0,-4.13,4.61,ink);circle(0,-4.18,4.27,jade[1]);ellipse(-1.48,-5.21,1.89,2.51,jade[2]);
  for(const w of [1.29,3.16]){c.strokeStyle=gold;c.lineWidth=.2;c.beginPath();c.ellipse(0,-4,w,4.12,0,0,TAU);c.stroke()}
  rect(-4.93,-3.32,9.86,2.04,ink);rect(-4.63,-3.04,9.26,1.56,gold);
  for(let i=-4;i<=4;i++)circle(i,-2.28,.287,outline);ring(0,-9.52,1.2,gold,.45)
 });
 at(-53,-67,0,()=>{
  ellipse(1,1,5.26,3.25,'#5742295a');rect(-3.4,-3,6.8,6.35,outline);rect(-3.1,-2.7,6.2,5.7,parchment);rect(-.87,1.1,1.74,2.11,outline);
  circle(0,-2.58,4.06,ink);circle(0,-2.58,3.71,'#b7422d');circle(-.44,-3,2.83,'#e4703b');
  for(let i=0;i<4;i++)at(0,-2.58,.63+i*PI/2,()=>{
   rect(-.28,.3,.56,7.57,ink);rect(-1.38,2,2.05,5.94,outline);rect(-1.19,2.19,1.66,5.52,parchment);
   for(let j=2.6;j<7.88;j+=1.03)rect(-1.21,j,1.77,.24,'#ba4d32')
  });
  circle(0,-2.58,1.12,ink);circle(0,-2.58,.78,gold)
 });
 at(55,-36,0,()=>{
  for(let i=0;i<11;i++){const a=i*PI/10;circle(5.55*Math.cos(a),-6*Math.sin(a),r(1.23,2.22),'#50524d');circle(5.55*Math.cos(a)-.33,-6*Math.sin(a)-.38,1.13,'#92917b')}
  ellipse(0,-1.76,4.39,4.9,'#3d354b');ellipse(0,-1.63,2.86,3.54,'#875bac');ellipse(0,-1.63,1.73,2.29,'#e2b6f9');circle(0,-1.85,.98,'#fff7eb')
 });
 at(92,6,0,()=>{
  rect(-5.6,-4.8,11.2,8.4,outline);rect(-5.28,-4.45,10.56,7.78,'#efce98');
  for(const y of [-3.93,-2.58,-1.23,.12,1.47])rect(-4,y,8,.19,'#c29564');
  circle(0,.56,2.37,outline);rect(-2.37,.4,4.74,3.62,outline);rect(-1.95,.39,3.9,3.39,'#b77037');
  for(const x of [-4.5,4.5]){turret(x,4.29,slate,1.35);pennant(x,-6.35)}
 });
 rect(-69.55,31.98,13.1,10.04,outline);rect(-69.2,32.38,12.4,9.21,'#dbab6a');
 if(room===1){
  rect(-69,33,12,7.8,'#2c6863');rect(-68.7,33.3,11.4,7.2,'#96cbb0');
  for(let s=-5;s<=5;s+=2)rect(-63+s,33.2,.19,7.3,ink);
  rect(-68.9,36.8,11.8,.26,ink)
 }else if(room===2){
  for(const s of [-1,0,1])hut(-63+s*4.1,37,3.23,3.1,0,[jade,scarlet,blue][s+1],true);
 }else if(room===3){
  rect(-68,33,10,6.24,'#88383a');rect(-66,34,6,4.12,'#502d43');
  circle(-63,36.2,1.42,'#ffd25e');circle(-62.47,35.65,1.18,'#502d43')
 }else for(const s of [-1,1])at(-63+s*3.25,36,0,()=>{
  circle(0,0,3.68,ink);for(let i=0;i<12;i++)at(0,0,i*PI/6,()=>poly([[0,0],[3.42,0],[2.96,1.71]],i%2?(s<0?'#cd4c2f':jade[1]):parchment));
  pennant(0,0)
 });
 hut(-17,50,9,6,0,scarlet);
 at(-12.44,52,0,()=>{
  for(let i=0;i<8;i++)at(0,0,PI*i/4,()=>rect(-.24,0,.48,2.94,ink));
  ring(0,0,2.91,outline,.92);ring(0,0,2.91,'#ebb366',.31);circle(0,0,.74,outline)
 });
 at(37,80,0,()=>{
  ellipse(1.41,1.41,4.2,2.65,'#3b5c3877');
  poly([[-3.33,2.32],[-2,-6.4],[2,-6.4],[3.33,2.32]],outline);
  poly([[-2.89,2],[-1.74,-6.13],[1.74,-6.13],[2.89,2]],parchment);
  for(let i=0;i<2;i++){const b=2.22+i*.52,z=-4.35+4*i;poly([[-b,z],[b,z],[b+.26,z+1.98],[-b-.26,z+1.98]],'#c8432b')}
  rect(-2.73,-8.15,5.46,3.02,outline);rect(-2.33,-7.83,4.66,2.05,gold);rect(-.6,-7.81,1.2,2,'#fffcd6');
  poly([[-3.3,-8.06],[0,-10.9],[3.3,-8.06]],outline);poly([[-2.44,-8.34],[0,-10.43],[2.44,-8.34]],'#de5733');pennant(0,-10.51)
 });
 c.restore();ring(0,0,120,outline,.67);ring(0,0,120.62,parchment,.47);
}


function hVeil(g,x,y,z,c){
 const a=group(g,x,y,z);
 for(let i=0;i<4;i++)box(a,0,0,0,.104,i%2?.72:1.21,.109,c,0,0,i*PI/4);
 ball(a,0,0,0,.17,.17,.17,amber);return a;
}
function archway(g,title,tone,wide=1){
 const M=vlMats();g.scale.setScalar(wide);
 for(const s of [-1,1]){
  const u=s*2.84;
  block(g,u,2.05,0,.38,4.29,.45,M.wood);
  block(g,u,.52,0,.78,1.09,.84,M.stone);
  for(const y of [.27,1.11,3.36,4.17])block(g,u,y,0,.68,.17,.76,M.woodLight);
  post(g,u,4.27,0,.53,.31,gold,8);
  spire(g,u,4.42,0,.69,1.43,tone,8);
  block(g,u,3.53,0,1.24,.14,.21,M.wood);
  rod(g,u,2.86,0,u-s*.57,3.48,0,.055,wood);
  rod(g,u-s*.54,3.5,0,u-s*.54,3.05,0,.039,iron);
  lamp(g,u-s*.54,2.89,-.27);
  for(let i=0;i<17;i++){
   const q=i/16,X=s*(2.84-q*2.84),y=3.97+1.09*(1-sq(i/16-1));
   ball(g,X,y,.09,.43,between(.24,.49),.41,choose(['#446433','#598036','#32612e','#6b8638']));
   if(i%3!==1)ball(g,X-.06,y+.16,.48,.139,.148,.138,choose(['#ffb755','#fff2c7','#e55b4a']));
  }
  rod(g,u,3.72,0,0,4.99,0,.17,M.wood);
  for(let j=0;j<10;j++)ball(g,u-s*.11,1.11+j*.29,.23+Math.sin(j*1.45)*.14,.21,.23,.2,choose(['#558135','#33593b']));
 }
 block(g,0,3.87,0,6.04,.29,.31,M.wood);
 sign(g,0,3.78,.58,title,3.94,.88,tone);hVeil(g,0,5.46,.25,amber)
}
function hillPortal(){
 const g=group(VL.root,54,terrain(54,-1.35),-1.35);
 archway(g,'노을 언덕','#245745',1.08);
 for(const s of [-1,1]){
  circleWall(54+3.07*s,-1.35,.46,5.8);
  garden(g,s*3.45,0,.64,.81);
  circleWall(54+3.45*s,-.71,.82,1.24);
 }
 batch(g);
}


// Walking mesh, route finding and manual controls.
const gridW=241,gridH=241,gx=i=>i%gridW-120,gz=i=>Math.floor(i/gridW)-120;
const route={path:[],grid:null,goal:null,mark:null},input=Object.create(null);
function setupRoutes(){
 const spots=points;
 spots.forEach(([name,x,z,yaw,pitch,dist],id)=>markerList.push({id,name,x,z,yaw,pitch,dist}));
 route.mark=ring(scene,0,0,0,.59,.076,amber);route.mark.visible=false;
}
function place(o,x,z,yaw=PI){
 o.position.set(x,groundY(x,z),z);o.rotation.y=yaw
}

function grid(){
 const a=new Uint8Array(gridW*gridH);
 for(let i=0;i<a.length;i++)a[i]=busyAt(gx(i),gz(i),.425)?1:0;
 return a;
}
function clearLine(x,z,X,Z){
 const n=Math.ceil(flatDist(x,z,X,Z)*7);
 for(let i=1;i<=n;i++)if(busyAt(x+(X-x)*i/n,z+(Z-z)*i/n,.38))return false;
 return true;
}

// Walking is free off-road. Only navigation requests use this cost raster.
// Use a local bounding box for each segment so this step is cheap on integrated GPUs.
function walkingCosts(){
 const cost=new Uint8Array(gridW*gridH);cost.fill(65);
 function draw(x,z,u,v,r,fee){
  const dx=u-x,dz=v-z,len=dx*dx+dz*dz||1;
  const l=Math.max(-120,Math.floor(Math.min(x,u)-r)),t=Math.max(-120,Math.floor(Math.min(z,v)-r));
  const b=Math.min(120,Math.ceil(Math.max(z,v)+r)),right=Math.min(120,Math.ceil(Math.max(x,u)+r));
  for(let Z=t;Z<=b;Z++)for(let X=l;X<=right;X++){
   const f=clamp(((X-x)*dx+(Z-z)*dz)/len,0,1);
   const d=(X-x-f*dx)**2+(Z-z-f*dz)**2;
   const i=gridW*(Z+120)+X+120;
   if(d<=r*r)cost[i]=Math.min(cost[i],fee+Math.floor(5*d/(r*r)));
  }
 }
 for(const [w,p,k] of roads){
  for(let i=1;i<p.length;i++)draw(...p[i-1],...p[i],w/2,k==='trail'?12:10)
 }
 for(const [x,z,d] of squares)draw(x,z,x,z,d,10);
 for(const x of bridges)draw(x,riverZ(x)-14,x,riverZ(x)+14,2.13,10);
 draw(22,45,22,53,4,10);
 for(const [x,z,r,w] of streamCrossings)draw(x-r,z,x+r,z,w-.3,10);
 return cost;
}
function roadPath(start,end,a){
 const cost=route.cost||(route.cost=walkingCosts());
 const score=new Int32Array(a.length),prev=new Int32Array(a.length);prev.fill(-1);score.fill(1e8);
 // Edge weights are integers in [10,91]. A fixed circular bucket queue gives
 // Dijkstra's ordering without sorting the entire search frontier each time.
 const open=Array.from({length:96},()=>[]);let pending=1;
 open[0].push(start);score[start]=0;prev[start]=start;
 for(let sum=0;pending;sum++){
  const queue=open[sum%96];
  while(queue.length){
   const u=queue.pop();pending--;
   if(score[u]!==sum)continue;if(u===end)return prev;
   const cx=u%gridW;
   for(let dx=-1;dx<=1;dx++)for(let dy=-gridW;dy<=gridW;dy+=gridW){
    const v=u+dx+dy;
    if(cx+dx<0||cx+dx>=gridW||v<0||v>=a.length||a[v]||u===v)continue;
    if(dx&&dy&&(a[u+dx]||a[u+dy]))continue;
    const s=sum+Math.round((cost[u]+cost[v])*(dx&&dy?.7:.5));
    if(s>=score[v])continue;
    score[v]=s;prev[v]=u;open[s%96].push(v);pending++
   }
  }
 }
 return prev;
}
// Do not straighten a run so much that it clips the grassy inside of a bend.
// Test continuous coordinates rather than rounded positions on the walking grid.
function tread(x,z){
 for(const {dx,dz,inv,r,x:u,z:v} of roadCells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]){
  const a=x-u,b=z-v,f=clamp((a*dx+b*dz)*inv,0,1);
  if(sq(a-dx*f)+sq(b-dz*f)<sq(.54*r+.16))return true
 }
 return patches.some(([u,v,d])=>sq(x-u)+sq(z-v)<sq(d-.2))||
    bridgeAt(x,z)||bridgeOfCreek(x,z)||(x>15&&x<29&&z>44&&z<54)
}
function smoothWalk(x,z,X,Z){
 const steps=Math.max(1,Math.ceil(flatDist(x,z,X,Z)*2.2));
 let off=0,skirt=0;
 for(let j=1;j<steps;j++){
  const u=Math.round(x+(X-x)*j/steps),v=Math.round(z+(Z-z)*j/steps);
  if(route.cost[(v+120)*gridW+u+120]>22&&++off>1&&steps>7)return false;
  if(steps>9&&j%2===1&&!tread(mix(x,X,j/steps),mix(z,Z,j/steps))&&++skirt>1)return false;
 }
 return clearLine(x,z,X,Z);
}


function findRoute(x,z,X,Z){
 if(!route.grid)route.grid=grid();
 const a=route.grid;
 const nearestCell=(x,z)=>{
  let r=Infinity,q=-1;
  const col=clamp(Math.round(x+120),0,gridW-1),row=clamp(Math.round(z+120),0,gridH-1);
  for(let u=Math.max(0,col-9);u<=Math.min(gridW-1,col+9);u++)
   for(let v=Math.max(0,row-9);v<=Math.min(gridH-1,row+9);v++){
    const i=v*gridW+u,d=(gx(i)-x)**2+(gz(i)-z)**2;if(!a[i]&&d<r){q=i;r=d}
   }
  return q;
 };
 const start=nearestCell(x,z),end=nearestCell(X,Z);if(start<0||end<0)return [];
 const prev=roadPath(start,end,a);
 if(prev[end]===-1)return [];
 let corners=[];
 for(let u=end;u!==start;u=prev[u])corners.push([gx(u),gz(u)]);
 corners.push([gx(start),gz(start)]);
 if(!busyAt(X,Z)&&clearLine(gx(end),gz(end),X,Z))corners.unshift([X,Z]);
 const result=[];
 while(corners.length){
  let i=Math.max(0,corners.length-59);
  while(i<corners.length-1&&!smoothWalk(x,z,...corners[i]))i++;
  [x,z]=corners[i];result.push([x,z]);corners.length=i;
 }
 return result;
}
function stopPath(){
 route.path.length=0;route.goal=null;route.interaction=null;
 if(route.mark)route.mark.visible=false;
}
const drive={v:0,walk:false,angle:0};
function stopInput(){drive.v=0;for(const k in input)input[k]=false;ctl.stickX=ctl.stickY=0;}
function walkTo(x,z,point=null){
 dismiss();stopInput();stopPath();const pos=pivot.position;
 if(leap.on){toast('땅으로 내려온 뒤에 자동으로 걸어갈 수 있어요');return}
 if(point){point=landing(point);x=point.x;z=point.z}
 if(bound&&flatDist(x,z,bound.x,bound.z)>bound.r){toast('놀이 범위 밖이에요. 빛나는 울타리 안에서 놀아요');return}
 if(point&&flatDist(x,z,pos.x,pos.z)<2.34){arrive(point);return}
 const list=findRoute(pos.x,pos.z,x,z);
 if(!list.length){toast('그곳까지 걸어갈 길이 없어요. 지도에서 장소를 골라 주세요.');return}
 route.goal=point;route.path=list;
 const end=list[list.length-1];route.mark.visible=true;route.mark.position.set(end[0],groundY(...end)+.06,end[1]);
 if(point)toast(point.name+'까지 걸어가는 중'+how(' · 이동 키로 취소',''));
}

function positionAt(x,z,a=0,pitch=.167,dist=9.4){
 stopPath();stopInput();airOff();
 if(busyAt(x,z)){x=origin.x;z=origin.z;a=0}
 place(pivot,x,z,a+PI);
 const v=ctl.view;Object.assign(ctl,{yaw:a,pitch,dist,camD:dist,view:false});if(v)resize();
 P.x=x;P.z=z;renderer.shadowMap.needsUpdate=true;
}
// 도착할 자리에 주민이 서 있으면 살짝 비켜 앞에 서요 (몸이 겹치지 않고, 주민이 내 등에 가리지 않게)
function landing(s){
 const hid=f=>{const d=flatDist(s.x,s.z,f.x,f.z),a=Math.atan2(s.x-f.x,s.z-f.z)-s.yaw;return d<2.45||d<3.6&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.3};
 const f=folkSpots.find(hid);
 if(!f)return s;
 for(const r of [2.7,3.1,2.5])for(const a of [.55,-.55,.85,-.85,.35,-.35,1.2,-1.2,1.7,-1.7,2.4,-2.4,PI]){
  const x=f.x+Math.sin(s.yaw+a)*r,z=f.z+Math.cos(s.yaw+a)*r;
  if(!busyAt(x,z,.5))return {...s,x,z}
 }
 return s;
}
function arrive(s){s=landing(s);positionAt(s.x,s.z,s.yaw,s.pitch,s.dist);toast(s.name+'에 도착했어요.')}
// 마을 놀이(얼음땡 · 숨바꼭질) 중에는 순간이동 · 위에서 보기를 막아요
function stay(){if(!(gl.locked&&gl.locked()))return false;dismiss();toast('🏃 놀이 중에는 순간이동하거나 위에서 볼 수 없어요');return true}
function jump(s){if(stay())return;dismiss();arrive(s)}

let bound=null;   // 마을 놀이 중 돌아다닐 수 있는 둥근 범위 {x,z,r}
/* ---------- 점프 · 벽 타기 ----------
   땅에서 걸을 때는 예전과 똑같이 벽 상자(boundaries)만 봐요. 뛰거나 높은 곳에 있을 때(leap.on)는 벽의 진짜 높이까지 봐서,
   벽보다 높으면 지나가고 지붕 · 통 · 가판대 위에 설 수 있어요. 벽 타기는 gl.climb()일 때(숨바꼭질)만 돼요 */
const STEP=.36,GRAV=22,JUMP=7.6,HANG=.33;
const leap={on:false,g:true,up:0,climb:null,pull:null,y0:0,k:'',vx:0,vz:0,push:0,no:0,again:0,stuck:0};
let bodies=[];   // 변신해서 가만히 있는 친구 (진짜 물건처럼 부딪혀요) {x,z,r,y,h}
function airOff(){leap.on=false;leap.g=true;leap.up=0;leap.climb=leap.pull=null;leap.k='';leap.push=leap.no=leap.again=leap.stuck=0}
// 벽 상자 b의 꼭대기 높이: 높이 지도에 건물이 있으면 그 지붕, 없으면(나무 · 놓아둔 물건) 상자 높이
function wallTop(b,x,z){
 const base=b.y+b.h;
 if(!roofs||b.tmp){wallTop.real=!!b.tmp;return base}
 const u=x-b.x,v=z-b.z;let best=-99;
 if(inWall(b,x,z,-.1))best=roofAt(x,z);   // 벽 안쪽(지붕 위)이면 바로 그 자리의 높이
 else if(b.r){
  const d=Math.hypot(u,v)||1e-6;
  for(const q of [.12,.4]){const k=Math.min(d,Math.max(0,b.r-q))/d;best=Math.max(best,roofAt(b.x+u*k,b.z+v*k))}
 }else{
  const p=b.c*u-b.s*v,q=b.s*u+b.c*v;
  for(const k of [.15,.5]){
   const w=Math.max(0,b.w-k),d=Math.max(0,b.d-k),P=clamp(p,-w,w),Q=clamp(q,-d,d);
   best=Math.max(best,roofAt(b.x+b.c*P+b.s*Q,b.z-b.s*P+b.c*Q))
  }
 }
 wallTop.real=best>b.y+.35;
 return wallTop.real?best:base
}
function inWall(b,x,z,pad){const u=x-b.x,v=z-b.z;return b.r?u*u+v*v<(b.r+pad)**2:Math.abs(b.c*u-b.s*v)<b.w+pad&&Math.abs(b.s*u+b.c*v)<b.d+pad}
function solidAt(x,z,y,pad=.316){
 for(const b of cells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]){
  if(b.overhang||!inWall(b,x,z,pad))continue;
  if(wallTop(b,x,z)>y+STEP)return b;
 }
 return null
}
function wetAt(x,z,r=.316){
 return x*x+z*z>RADIUS**2||vlInPond(x,z,r+.1)||(z>44&&riverEdge(x,z)<1.47&&!bridgeAt(x,z)&&!(x>15.3&&x<28.7&&z<54.2))||
  (x>16&&x<36&&z<-6.8&&inStream(x,z,r+.18)&&!bridgeOfCreek(x,z))
}
function airBusy(x,z,y){
 for(const f of folkSpots)if((x-f.x)**2+(z-f.z)**2<(f.r+.316)**2&&y<groundY(x,z)+1.75)return true;
 return !!solidAt(x,z,y)||wetAt(x,z)
}
// 발이 y에 있을 때 디딜 수 있는 가장 높은 바닥
function floorAt(x,z,y){
 let f=groundY(x,z);const lim=y+STEP+.03,h=roofAt(x,z);if(h<=lim&&h>f)f=h;
 for(const b of cells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]){
  if(b.overhang||!inWall(b,x,z,0))continue;
  const t=wallTop(b,x,z);if(t<=lim&&t>f)f=t;
 }
 return f
}
function canGo(p,x,z){
 if(leap.on?airBusy(x,z,p.y):busyAt(x,z))return false;
 for(const b of bodies){
  const d=(x-b.x)**2+(z-b.z)**2;
  if(d<(b.r+.3)**2&&d<(p.x-b.x)**2+(p.z-b.z)**2&&p.y<b.y+b.h-.15&&p.y>b.y-1.5)return false;
 }
 return true
}
function jumpNow(){
 const p=pivot.position;
 if(leap.pull||ctl.view||!pop.hidden)return false;
 if(leap.climb){   // 벽을 차고 뛰어내리기
  const c=leap.climb;leap.climb=null;leap.on=true;leap.g=false;leap.up=5.4;leap.y0=p.y;leap.k='jump';leap.vx=c.nx*3.6;leap.vz=c.nz*3.6;leap.push=.34;leap.no=.45;return true
 }
 if(leap.on&&!leap.g)return false;
 roofScan();leap.on=true;leap.g=false;leap.up=JUMP;leap.y0=p.y;leap.k='jump';leap.no=0;leap.stuck=0;return true
}
// 앞에 탈 수 있는 벽이 있나요? (나무 줄기 · 물은 못 타요)
function gripAt(p,dx,dz){
 for(const f of [.12,.3]){
  const x=p.x+dx*f,z=p.z+dz*f,y=p.y+.25+STEP;
  for(const b of cells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]){
   if(b.overhang||!inWall(b,x,z,.316))continue;
   const top=wallTop(b,x,z);if(top<=y||!wallTop.real&&b.h>2.4||b.r&&b.r<.9&&top-b.y>2.4)continue;   // 나무 · 가로등 같은 가는 기둥은 못 타요
   // 벽 바깥에 서 있으면 벽면을 똑바로 보고, 지붕 위의 가파른 곳이면 가던 쪽을 봐요
   let nx=-dx,nz=-dz,out=false;const u=p.x-b.x,v=p.z-b.z;
   if(b.r){const d=Math.hypot(u,v);if(d>b.r-.05){nx=u/d;nz=v/d;out=true}}
   else{
    const P=b.c*u-b.s*v,Q=b.s*u+b.c*v,ow=Math.abs(P)-b.w,od=Math.abs(Q)-b.d;
    if(Math.max(ow,od)>-.05){const a=ow>od?Math.sign(P):0,c=ow>od?0:Math.sign(Q);nx=b.c*a+b.s*c;nz=-b.s*a+b.c*c;out=true}
   }
   if(nx*dx+nz*dz<-.35)return {b,nx,nz,out,top}   // 비스듬히 스칠 때는 잡지 않아요
  }
 }
 return null
}
function grab(g){leap.on=true;leap.g=false;leap.up=0;leap.k='climb';leap.climb=g;leap.push=0;drive.v=0;stopPath()}
function wishDir(inp){const x=inp&&inp.x||0,z=inp&&inp.z||0,L=Math.hypot(x,z);if(L<.2)return null;const s=Math.sin(ctl.yaw),c=Math.cos(ctl.yaw);return [(c*x+s*z)/L,(c*z-s*x)/L]}
function turnTo(yaw,dt,k=14){const d=yaw-pivot.rotation.y;pivot.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-k*dt))}
function climbTick(dt,inp){
 const c=leap.climb,p=pivot.position;
 if(!(gl.climb&&gl.climb())){leap.climb=null;leap.g=false;leap.up=0;leap.y0=p.y;leap.k='fall';return 0}
 turnTo(heading(-c.nx,-c.nz),dt);
 const v=clamp(gl.speed(true)*.5,1.3,3.4),up=-(inp.z||0),side=inp.x||0;let moved=0;
 if(c.out){   // 벽에서 한 뼘 떨어져 붙어 있기
  const b=c.b,u=p.x-b.x,w=p.z-b.z,d=b.r?Math.hypot(u,w)-b.r:c.nx*u+c.nz*w-(Math.abs(b.c*c.nx-b.s*c.nz)>.7?b.w:b.d),k=(HANG-d)*Math.min(1,dt*12);
  if(Math.abs(d)<1.2){p.x+=c.nx*k;p.z+=c.nz*k}
  if(!b.r){   // 모서리에 매달렸으면 벽 안쪽으로 조금 옮겨 붙어요
   const P=b.c*u-b.s*w,Q=b.s*u+b.c*w,f=Math.abs(b.c*c.nx-b.s*c.nz)>.7,L=Math.max(0,(f?b.d:b.w)-.5),q=f?Q:P,m=clamp(clamp(q,-L,L)-q,-dt*4,dt*4);
   if(m){p.x+=f?b.s*m:b.c*m;p.z+=f?b.c*m:-b.s*m}
  }
 }
 if(Math.abs(side)>.3){   // 옆으로
  const s=Math.sin(ctl.yaw),q=Math.cos(ctl.yaw),tx=-c.nz,tz=c.nx,sg=Math.sign((q*tx-s*tz)||1)*Math.sign(side),l=sg*v*.75*Math.abs(side)*dt,x=p.x+tx*l,z=p.z+tz*l;
  const f=solidAt(x-c.nx*.45,z-c.nz*.45,p.y+.3),hit=solidAt(x,z,p.y,.2);
  if(f&&!hit&&!wetAt(x,z)&&(!bound||flatDist(x,z,bound.x,bound.z)<bound.r)){
   p.x=x;p.z=z;c.b=f;moved=v*.75;
   if(f.r&&c.out){const u=x-f.x,w=z-f.z,d=Math.hypot(u,w)||1;c.nx=u/d;c.nz=w/d}
  }
 }
 const fx=p.x-c.nx*.5,fz=p.z-c.nz*.5;let top=wallTop(c.b,fx,fz);
 for(const b of cells.get(Math.floor(fx/8)*1000+Math.floor(fz/8))||[])if(!b.overhang&&inWall(b,fx,fz,0))top=Math.max(top,wallTop(b,fx,fz));
 if(!c.out)top=Math.max(roofAt(fx,fz),roofAt(p.x-c.nx*.3,p.z-c.nz*.3));
 if(Math.abs(up)>.25){
  const y=p.y+up*v*dt;moved=v;
  if(up<0){
   const f=floorAt(p.x,p.z,p.y);
   if(y<=f){p.y=f;leap.climb=null;leap.g=true;leap.k='';leap.no=.3;return 0}
   p.y=y
  }else if(y>=top-1.05){   // 손이 꼭대기에 닿았어요: 지붕 위로 올라서기
   for(const l of [.85,.6,1.15,.45]){
    const x=p.x-c.nx*l,z=p.z-c.nz*l,Y=floorAt(x,z,top+1.9);
    if(Y<p.y-.2||airBusy(x,z,Y))continue;
    const eave=roofAt(p.x,p.z)>p.y+.4||roofAt(p.x+c.nx*.3,p.z+c.nz*.3)>p.y+.4;
    leap.climb=null;leap.pull={t:0,T:eave?.55:.42,x:p.x,y:p.y,z:p.z,X:x,Y,Z:z,nx:c.nx,nz:c.nz,out:eave?.62:0};return v
   }
   moved=0
  }else p.y=y
 }
 return moved
}
function pullTick(dt){
 const a=leap.pull,p=pivot.position;a.t+=dt;const k=Math.min(1,a.t/a.T),h=smooth(k,.35,1),o=Math.sin(PI*Math.min(1,k*1.25))*a.out;
 p.set(mix(a.x,a.X,h)+a.nx*o,mix(a.y,a.Y,smooth(k,0,.78)),mix(a.z,a.Z,h)+a.nz*o);
 if(k>=1){leap.pull=null;leap.g=true;leap.k='';leap.up=0;leap.again=.5;p.y=a.Y}
 return 1
}
// 매 프레임: 떨어지기 · 내려서기 · 지붕 위 걷기
function airTick(dt,inp){
 const p=pivot.position,dir=wishDir(inp);
 leap.no=Math.max(0,leap.no-dt);leap.again=Math.max(0,leap.again-dt);
 if(!leap.on||leap.climb||leap.pull)return;
 const free=gl.climb&&gl.climb()&&dir&&!leap.no;
 if(leap.g){
  const f=floorAt(p.x,p.z,p.y);
  if(f<p.y-.55){leap.g=false;leap.up=0;leap.y0=p.y;leap.k='fall';return}
  p.y=Math.abs(f-p.y)<.02?f:p.y+(f-p.y)*Math.min(1,dt*18);
  if(f<=groundY(p.x,p.z)+.03&&!busyAt(p.x,p.z)){airOff();p.y=groundY(p.x,p.z);return}
  if(wetAt(p.x,p.z)){unstick(p);return}
  if(free&&leap.again){const g=gripAt(p,...dir);if(g)grab(g)}
  return
 }
 if(leap.push>0){leap.push-=dt;move(pivot,leap.vx*dt,leap.vz*dt,dt,false)}
 leap.up=Math.max(-24,leap.up-GRAV*dt);
 const y=p.y+leap.up*dt;
 if(leap.up<=0){
  const f=floorAt(p.x,p.z,Math.max(y,p.y-.3));
  if(y<=f){p.y=f;leap.g=true;leap.up=0;leap.k='';leap.again=.25;drive.v*=.9}else p.y=y
 }else p.y=y;
 const low=groundY(p.x,p.z);if(p.y<low){p.y=low;if(!leap.g){leap.g=true;leap.up=0;leap.k=''}}   // 뛰면서 비탈로 들어갔어요
 if(!leap.g){
  if(free&&(leap.up<JUMP-2.6)){const g=gripAt(p,...dir);if(g){grab(g);return}}
  // 떨어지다 벽에 스치면 옆으로 살짝 밀어내요 (벽 속에 끼지 않게)
  const b=solidAt(p.x,p.z,p.y,.3);if(b)shoveOut(p,b,dt*5)
 }else if(p.y<=groundY(p.x,p.z)+.04){
  if(!busyAt(p.x,p.z)){airOff();p.y=groundY(p.x,p.z)}else{const b=solidAt(p.x,p.z,p.y,.32);if(b)shoveOut(p,b,.34);if((leap.stuck+=1)>3)unstick(p)}
 }
}
function shoveOut(p,b,most){
 const u=p.x-b.x,v=p.z-b.z;
 if(b.r){const d=Math.hypot(u,v)||1e-3,k=clamp(b.r+.325-d,0,most);p.x+=u/d*k;p.z+=v/d*k;return}
 const P=b.c*u-b.s*v,Q=b.s*u+b.c*v,ow=b.w+.325-Math.abs(P),od=b.d+.325-Math.abs(Q),a=ow<od?Math.sign(P||1)*clamp(ow,0,most):0,c=ow<od?0:Math.sign(Q||1)*clamp(od,0,most);
 p.x+=b.c*a+b.s*c;p.z+=-b.s*a+b.c*c
}
function unstick(p){   // 그래도 끼었으면 가장 가까운 빈자리로
 for(let r=.3;r<9;r+=.3)for(let i=0;i<16;i++){const x=p.x+Math.sin(i*PI/8)*r,z=p.z+Math.cos(i*PI/8)*r;if(!busyAt(x,z)){p.x=x;p.z=z;airOff();p.y=groundY(x,z);return}}
 airOff();place(pivot,origin.x,origin.z)
}
function move(o,dx,dz,dt,face=true){
 const p=o.position,x0=p.x,z0=p.z,N=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.105));
 for(let j=0;j<N;j++){
  const high=leap.on&&leap.g?p.y:0;
  if(canGo(p,p.x+dx/N,p.z+dz/N)){p.x+=dx/N;p.z+=dz/N}
  else{
   if(canGo(p,p.x+dx/N,p.z))p.x+=dx/N;
   if(canGo(p,p.x,p.z+dz/N))p.z+=dz/N;
  }
  if(leap.on&&leap.g){const f=floorAt(p.x,p.z,p.y);if(f>high)p.y=f}   // 지붕 비탈을 한 걸음씩 올라가요
 }
 if(face&&Math.abs(dx)+Math.abs(dz)>.00004){
  const d=heading(dx,dz)-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-17*dt));
 }
 if(bound){const d=flatDist(p.x,p.z,bound.x,bound.z);if(d>bound.r){const k=bound.r/d,x=bound.x+(p.x-bound.x)*k,z=bound.z+(p.z-bound.z)*k;if(leap.on?!airBusy(x,z,p.y):!busyAt(x,z)){p.x=x;p.z=z}else{p.x=x0;p.z=z0}}}
 if(!leap.on)p.y=groundY(p.x,p.z);return flatDist(p.x,p.z,x0,z0)/dt;
}
function step(dt,inp){
 const p=pivot.position;
 let x=inp.x||0;
 let z=inp.z||0;
 const L=Math.hypot(x,z);
 if(L>.08){
  stopPath();const a=ctl.view?0:ctl.yaw,s=Math.sin(a),c=Math.cos(a);
  const fast=!!inp.fast;
  const desired=gl.speed(fast)*Math.min(1,L);
  const target=heading(c*x+s*z,c*z-s*x);
  const delta=target-pivot.rotation.y;
  const angle=Math.atan2(Math.sin(delta),Math.cos(delta)),abs=Math.abs(angle);
  // Brake on a reversal; face the new direction before accelerating away.
  const limit=dt*(abs>1.3?17.8:14.9);
  pivot.rotation.y+=clamp(angle,-limit,limit);
  if(abs>1.68)drive.v=Math.max(0,drive.v-34*dt);
  else{
   drive.angle=abs>.31?pivot.rotation.y:target;
   const targetSpeed=desired*(1-.46*smooth(abs,.6,1.68));
   drive.v+=clamp(targetSpeed-drive.v,-dt*24,dt*17)
  }
  const d=drive.v*dt;
  return move(pivot,Math.sin(drive.angle)*d,Math.cos(drive.angle)*d,dt,false);
 }
 if(!route.path.length&&drive.v>0){
  const v=drive.v;drive.v=Math.max(0,v-dt*34);
  const d=dt*(drive.v+v)*.5;
  return move(pivot,Math.sin(drive.angle)*d,Math.cos(drive.angle)*d,dt,false)
 }
 if(route.path.length){
  const [X,Z]=route.path[0],dx=X-p.x,dz=Z-p.z,len=Math.hypot(dx,dz);
  if(!ctl.view&&!gl.dragging()){
   const angle=heading(-dx,-dz)-ctl.yaw;
   ctl.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*dt*3;
  }
  const RS=gl.speed(true),cruise=route.path.length===1?clamp(Math.sqrt(27*len),1.6,RS):RS;
  const k=Math.min(dt*cruise,len)/(len||1);
  const speed=move(pivot,dx*k,dz*k,dt);
  if(len<dt*cruise+.015){
   route.path.shift();
   if(!route.path.length){
    const item=route.goal,pending=route.interaction;stopPath();
    if(pending&&flatDist(p.x,p.z,pending.x,pending.z)<pending.radius){pending.doIt();return 0}

    if(item&&flatDist(p.x,p.z,item.x,item.z)<2.45){arrive(item)}
   }
  }else if(speed<.01){stopPath();toast('길이 막혔어요. 지도에서 바로 이동할 수 있어요.')}
  return speed;
 }
 return 0;
}

// A non-rendered pivot keeps the source map's camera paths and collision clearances.
function camHit(x,z,h){
 for(const b of cells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]){
  if(b.overhang||!inWall(b,x,z,.2))continue;
  if(wallTop(b,x,z)>h-.05)return true;
 }
 return false
}
function camTick(dt){
 const {x,y,z}=pivot.position;
 P.x=x;P.z=z;
 if(ctl.view){
  camera.position.set(x,y+51,z+19);
  camera.lookAt(x,y,z-4);
 }else{
  const a=ctl.yaw,b=ctl.pitch;
  const dx=Math.sin(a)*Math.cos(b),dz=Math.cos(a)*Math.cos(b),dy=Math.sin(b);
  let d=ctl.dist;const high=leap.on&&roofs&&y>groundY(x,z)+.3;
  for(let k=.42;k<d;k+=.21){
   const u=x+k*dx,v=z+k*dz,h=y+1.23+dy*k;
   if((high?camHit(u,v,h):obstruction(u,v,.29,h))||terrain(u,v)>h-.26){d=Math.max(.46,k-.33);break}
  }
  ctl.camD=Math.min(d,ctl.camD+(d-ctl.camD)*(1-Math.exp(-7.1*dt)));
  const D=ctl.camD;
  camera.position.set(x+dx*D,y+1.23+dy*D,z+dz*D);
  camera.lookAt(x,y+1.23+D*.156,z);
 }
 camera.updateMatrixWorld(true);
}
function walkHere(e){
 const rc=new T.Raycaster();
 const cr=canvas.getBoundingClientRect();rc.setFromCamera({x:2*(e.clientX-cr.left)/(cr.width||1)-1,y:1-2*(e.clientY-cr.top)/(cr.height||1)},camera);
 const pt=new V(),ray=rc.ray;
 for(let q=.6;q<=116;q+=.23){
  ray.at(q,pt);
  if(pt.y<groundY(pt.x,pt.z)){
   if(pt.x*pt.x+pt.z*pt.z<=14400){walkTo(pt.x,pt.z);return true}
   return false;
  }
 }
}

// Map controls, destination panels, and landscape settings.
const glyphs={
 hand:'<path d="M7 12V5.5a1.5 1.5 0 0 1 3 0V11m0-1V3.5a1.5 1.5 0 0 1 3 0V11m0-6a1.5 1.5 0 0 1 3 0v7m0-4.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7c-3 0-5-1.5-6.5-4L3 13.5c-.8-1.5 1-2.6 2-1.5l2 2.5"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 5 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8m2 3q5 1 4 6"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14M6 9l3 1m6 0 3-1"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 5-1.4 8.8L8 19l1.8-9Z" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
 house:'<path d="M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9"/>',
 leaf:'<path d="M20 3C10 6 1 4 4 18c8 4 17 1 16-15ZM3 22 16 9m-6 6-1-5m1 5 5 1"/>',
 stage:'<path d="m12 2 3 6.4 7 1-5 4.9 1.2 7-6.2-3.4-6.2 3.4L7 14 2 9.4l7-1Z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M9 3h6l.6 2.4 2.1 1.2 2.4-.6 2.3 5-1.9 1.7.3 2.6 1 2-4.6 3.4-2.1-1.5-2.1.4-1 2.2-5.2-1.5-.2-2.5-1.6-1.5-2.6-.1-.8-5.6 2.4-1.2.9-2.1-.9-2.1Z"/>',
 close:'<path d="M5 5 19 19M5 19 19 5"/>',
 view:'<path d="m2 7 6-4 8 4 6-4v14l-6 4-8-4-6 4ZM8 3v14m8-10v14"/>',
 flag:'<path d="M5 22V4q4-3 8 0t8 0v10q-5 3-9 0t-7 0"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
};
function ico(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[name]||glyphs.compass)+'</svg>'}
const card=$('body'),pop=$('curtain');
let toastTimer,panelActions=[];
function toast(s){ try{ if (typeof window.vlToast==='function') window.vlToast(s); }catch(e){} }
function dismiss(){pop.hidden=true;stopInput();}
function button(text,fn,cls='select',symbol){
 const i=panelActions.push(fn)-1;
 return '<button class="'+cls+'" data-choice="'+i+'">'+(symbol?ico(symbol):'')+text+'</button>';
}
function modal(category,title,make){
 stopInput();stopPath();$('category').textContent=category;$('title').textContent=title;panelActions=[];
 card.innerHTML=make();card.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=panelActions[b.dataset.choice]);
 pop.hidden=false;$('modal').scrollTop=0;$('close').focus({preventScroll:true});
}
function gridButtons(items,n=2){return '<div class="grid '+(n===3?'col3':'')+'">'+items.join('')+'</div>'}
const activeClass=b=>'select'+(b?' active':'');

let press=null,stickPointer=null,photograph=false,mapBg,uiStart=0,uiFrames=0;
const qualityNames=['절약','표준','높음'],pinEls=[];
function cartography(){
 const bg=document.createElement('canvas');bg.width=bg.height=1024;
 const c=bg.getContext('2d');c.translate(512,512);c.scale(4,4);
 c.fillStyle='#29443a';c.fillRect(-128,-128,256,256);drawAtlas(c,false);return bg;
}
function radar(){
 const c=$('radar').getContext('2d');c.fillStyle='#365959';c.fillRect(0,0,274,274);
 c.save();c.translate(137,137);c.scale(2.71,2.71);c.translate(-P.x,-P.z);c.drawImage(mapBg,-128,-128,256,256);
 if(route.path.length)routeInk(c,[[P.x,P.z],...route.path],1.49);
 for(const s of pois){disc(c,s.x,s.z,1.81,'#25392e');disc(c,s.x,s.z,1.08,'#ffda7c')}
 c.restore();c.save();c.translate(137,137);c.rotate(ctl.view?0:-ctl.yaw);
 path(c,[[0,-17],[11,11],[0,7],[-11,11]],'#e83e2a',0,true);c.lineWidth=3.5;c.strokeStyle='#fff';c.stroke();c.restore()
}
function mapPanel(){
 modal('노을 마을  ·  일곱 구역과 산책길','마을 지도',()=>{
  function directory(ids){
   return '<div>'+ids.map(i=>{
    const [title,color,numbers]=precincts[i];
    return '<section style="--area:'+color+'"><h4>'+title+'</h4>'+numbers.map(n=>{
     const q=pois[n-1];
     return button('<b>'+n+'</b> '+q.name,()=>travelPanel(q),'select pinRow')
    }).join('')+'</section>'
   }).join('')+'</div>';
  }
  const spots=directory([0,1,2,4,6])+directory([3,5,7]);
  let marks=pois.map(q=>'<span style="--area:'+precinctFor(q.id)[1]+';left:'+((q.x+128)/2.56)+'%;top:'+((q.z+128)/2.56)+'%" title="'+q.name+'">'+button(String(q.id+1),()=>travelPanel(q),'spot')+'</span>').join('');
  return '<div class="atlas"><div class="chart"><canvas id="nm-chart" width="1024" height="1024"></canvas>'+marks+'</div><div class="destinations">'+spots+'</div></div><p class="hint">목적지를 고르면 걸어갈 길과 거리가 보여요. 빨간 점은 현재 위치예요.</p>';
 });
 const chart=$('chart');if(!chart.getContext)return;
 const c=chart.getContext('2d');c.drawImage(mapBg,0,0);disc(c,P.x*4+512,P.z*4+512,17,'#fff');disc(c,P.x*4+512,P.z*4+512,12,'#e03222');
}
function routeInk(c,points,width=1){
 if(points.length<2)return;
 c.save();c.lineJoin=c.lineCap='round';
 path(c,points,'#093633',2.28*width);
 path(c,points,'#fff7cd',1.66*width);
 path(c,points,'#00826f',1.13*width);
 c.setLineDash([.1*width,2.16*width]);path(c,points,'#fff8bf',.44*width);
 c.restore()
}
function routePreview(c,pts,s){
 const S=c.canvas.width,L=S/256;
 c.save();c.drawImage(mapBg,0,0,S,S);c.translate(S/2,S/2);c.scale(L,L);
 routeInk(c,pts,1.53);
 const [x,z]=pts[0];
 disc(c,x,z,4.56,'#8c392c');disc(c,x,z,3.97,'#fffde9');disc(c,x,z,2.98,'#d54428');
 // Flag tip is exactly on the destination.
 c.lineJoin=c.lineCap='round';
 const px=s.x,pz=s.z;
 path(c,[[px,pz],[px,pz-12.1]],'#343628',1.54);
 path(c,[[px,pz-.25],[px,pz-12]],'#ffdd87',.72);
 const shape=[[px+.41,pz-12],[px+10.5,pz-9.18],[px+.41,pz-5.38]];
 path(c,shape,'#fff5c4',2,true);path(c,shape,'#146a62',0,true);
 c.restore()
}
function travelPanel(s){
 const at=landing(s),steps=findRoute(P.x,P.z,at.x,at.z);
 const here=flatDist(P.x,P.z,at.x,at.z)<2.34;
 const pts=[[P.x,P.z],...(here?[[s.x,s.z]]:steps)];
 let dist=0;for(let i=1;i<pts.length;i++)dist+=flatDist(...pts[i-1],...pts[i]);
 const arrival=here?'바로 옆에 있어요.':steps.length?'걸어서 약 <b>'+Math.round(dist)+'m</b>':'가까운 길을 찾지 못했어요.';
 modal(precinctFor(s.id)[0]+'   /   '+(s.id+1),s.name,()=>'<div class="atlas journey">'+
  '<div class="chart"><canvas id="nm-routeMap" width="1024" height="1024" aria-label="현재 위치부터 '+s.name+'까지 가는 길"></canvas></div>'+
  '<div class="itinerary"><div class="length">'+arrival+'</div><p class="hint">빨간 점에서 깃발까지 가는 길이에요.</p><div class="nmstack">'+
  button('걸어가기',()=>walkTo(s.x,s.z,s),'cta','flag')+button('바로 이동',()=>jump(s),'select','arrow')+
  button('다른 목적지 고르기',mapPanel,'subtle','view')+'</div><p class="hint">'+how('이동 키를 누르면','왼쪽 아래 조이스틱을 움직이면')+' 자동 걷기를 멈춰요.</p></div></div>');
 const target=$('routeMap');if(target.getContext)routePreview(target.getContext('2d'),pts,s)
}
function toggleView(){if(!ctl.view&&(stay()||leap.on&&(toast('땅으로 내려온 뒤에 볼 수 있어요'),true)))return;ctl.view=!ctl.view;resize();toast(ctl.view?'🔭 위에서 내려다보기 · '+how('V 키로','‘위에서’를 한 번 더 누르면')+' 돌아가기':'🚶 마을 산책 시점')}
function photo(){
 photograph=!photograph;$('game').hidden=photograph;
 if(!photograph)$('screen').focus();
}
function row(caption,opts,current,set){
 return '<div class="row">'+caption+'<div>'+opts.map(([v,s])=>button(s,()=>set(v),activeClass(v===current))).join('')+'</div></div>';
}
function changeRoom(n){
 if(room!==n){room=n;mapBg=cartography()}
 renderer.shadowMap.needsUpdate=true;
 if(started)toast(gardenVariants[n]+' · '+how('M ','')+'지도에서 노을뜰을 찾아보세요.')
}
const lookouts=[
 ['장터 불빛 거리','sunset',['역전 장터',-22.4,5.91,1.52,.159,7.62]],
 ['탐험역 앞길','day',['우체국 앞',-63,5.42,1.58,.18,9.6]],
 ['지도 제작소','day',['학술길',2,-31,1.76,.162,7.86]],
 ['나무 그늘 책뜰','day',points[21]],
 ['연못 놀이터','day',points[19]],
 ['이웃집 정원','day',['주택가',29.71,24.84,.789,.212,9.69]],
 ['강변 창고','day',['노을 나루',37.78,44.2,-.82,.145,8.14]],
 ['조선소 앞마당','day',['강변 주택가',-22.21,88.39,.015,.18,7.52]],
 ['노을뜰','day',points[8]],
 ['바람 언덕','sunset',points[17]],
 ['풍차 언덕','day',points[4]],
 ['다리에서 본 돛단배','day',['무지개다리',2,59,-2,.161,11]],
 ['동쪽 풀밭','morning',['동쪽 풀밭',65,-60,.354,.058,8.82]],
 ['강변 산책길','day',['강변 산책길',76,74,1.73,.138,9.41]],
 ['시계탑 광장','night',['시계탑 광장',3,17.9,0,.077,9.6]]
];
let nextLookout=0;
function visitLookout(i=nextLookout){
 if(stay())return;
 const [title,time,[name,x,z,yaw,pitch,dist]]=lookouts[i];
 jump({name,x,z,yaw,pitch,dist});
 nextLookout=(i+1)%lookouts.length;
 toast('🔭 '+(i+1)+' / '+lookouts.length+' '+title+how(' · T 다음 풍경',''))
}
function landscape(){
 const teach=!!(gl.isAdmin&&gl.isAdmin()), cur=gEnvCur()||{time:'auto',weather:'auto',speed:24};
 const change=k=>v=>{ if (!teach) return; const nv=Object.assign({},cur,{[k]:v}); if (gl.envSave) gl.envSave(nv); VL.envSnap=true; renderer.shadowMap.needsUpdate=true; dismiss(); };
 modal('빛과 계절','마을 풍경',()=>
  (teach?row('시각',[['morning','아침'],['day','낮'],['sunset','노을'],['night','밤'],['auto','자동']],cur.time,change('time'))+
   row('날씨',[['clear','맑음'],['cloudy','흐림'],['rain','비'],['snow','눈'],['fog','안개'],['auto','자동']],cur.weather,change('weather'))+
   '<p class="hint">선생님이 고르면 모든 학생 화면도 같이 바뀌어요.</p><hr>'
   :'<p class="hint">시간과 날씨는 선생님이 정해요.</p><hr>')+
  '<h3>풍경 산책</h3><p>마을의 멋진 곳으로 바로 가 봐요. '+how('T 키로','‘풍경’을 누르면')+' 다음 풍경을 볼 수 있어요.</p>'+
  gridButtons(lookouts.map(([label],i)=>button(label,()=>visitLookout(i))),3)+
  '<hr><h3>노을뜰</h3><p>모습을 고르면 강변의 노을뜰로 이동해요. (내 화면에서만 바뀌어요)</p>'+
  gridButtons(gardenVariants.map((s,i)=>button(s,()=>{changeRoom(i);jump(pois[8])},activeClass(i===room),['flag','leaf','market','stage'][i]))))
}
function pref(){
 const toggle=k=>v=>{settings[k]=v;if(k==='detail')quality();pref()};
 const onOff=[[true,'표시'],[false,'숨김']];
 modal('탐험 설정','산책과 화면',()=>
 row('그래픽',qualityNames.map((s,i)=>[i,s]),settings.detail,toggle('detail'))+
 row('기본 이동',[[false,'조깅'],[true,'걷기']],drive.walk,b=>{drive.walk=b;pref()})+
 row('지명',onOff,settings.pins,toggle('pins'))+
 '<p class="hint">화면이 끊기면 절약 모드를 선택해 보세요. H 화면 숨김과 복귀 · R 광장 · V 전경 · M 지도</p><hr>'+button('계속 걷기',dismiss,'cta'))
}
// 화면 가장자리의 창들(지도 · 시계 · 단추 줄 …)이 차지한 자리. 이름표가 그 뒤로 들어가면 잠깐 숨겨요
let hudBoxes=[],hudAt=-1e9;
function hudHides(x,y,w){
 const now=performance.now();
 if(now-hudAt>400){hudAt=now;hudBoxes=['vlHud','vlMini','vlClock','nmBar','nmCount','nm-qpanel','joy'].map(id=>document.getElementById(id)).filter(e=>e&&!e.hidden).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0)}
 return hudBoxes.some(r=>x+w/2>r.left+6&&x-w/2<r.right-6&&y>r.top+4&&y-36<r.bottom-4);
}
function updateHud(now){
 if(now-lastUI<98)return;lastUI=now;
 let distance=Infinity,zone='마을 산책길';const used=[];
 const cr=canvas.getBoundingClientRect(),W0=cr.width||innerWidth,H0=cr.height||innerHeight;
 for(const q of pois){
  const d=Math.hypot(q.x-P.x,q.z-P.z);if(d<distance&&d<23){distance=d;zone=q.name}
  const el=pinEls[q.id];
  if(!(ctl.view||settings.pins)||(!ctl.view&&(d<10||d>38))){el.hidden=true;continue}
  const p=new V(q.x,groundY(q.x,q.z)+(ctl.view?2:3.34),q.z).project(camera);
  const x=(p.x+1)*W0*.5,y=(1-p.y)*H0*.5;
  el.hidden=p.z<0||p.z>1||x<80||x>W0-83||y<103||y>H0-95||used.some(a=>Math.abs(x-a[0])<123&&Math.abs(y-a[1])<38)||hudHides(x,y,q.name.length*13+50);
  if(!el.hidden){el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';used.push([x,y])}
 }
 if(gl.zone)gl.zone(zone);
}

function wire(){
 $('close').innerHTML=ico('close');$('close').onclick=dismiss;
 mapBg=cartography();
 for(const q of pois){
  const b=document.createElement('button');b.className='pin';b.hidden=true;b.innerHTML='<span class="tag">'+ico('flag')+q.name+'</span>';b.onclick=()=>travelPanel(q);$('pins').appendChild(b);pinEls.push(b);
 }
 pop.addEventListener('click',e=>{if(e.target===pop)dismiss()});
 ['keydown','keyup'].forEach(t=>pop.addEventListener(t,e=>{ if(e.code==='Escape'&&t==='keydown')dismiss(); e.stopPropagation(); }));
 addEventListener('resize',resize);
}

// Rendering. Only nature models are required. The web version uses the repository
// assets directly and the standalone build reads identical bytes via blob URLs.
let scene,camera,renderer,sun,HEMI,fill,QCUR='medium',SH_PAUSED=false;
const P={x:origin.x,z:origin.z},pois=markerList,pivot=new T.Object3D();
let started=false,worldClock=0,room=0;
const settings={detail:0,pins:false};
let active=false;
const canvas=gl.canvas,ctl={view:false,yaw:0,pitch:.32,dist:8,camD:8,stickX:0,stickY:0};

const urls=new Map();
const manager=new T.LoadingManager();
manager.setURLModifier(path=>{
 if(/^(blob:|data:)/.test(path))return path;
 const name=decodeURIComponent(new URL(path,'https://offline.invalid/').pathname.slice(1));
 if(!name.startsWith('env/nature/'))throw new Error('알 수 없는 자연물 경로');
 if(!plantFiles)return './'+name;
 if(urls.has(name))return urls.get(name);
 if(!plantFiles[name])throw new Error('파일을 찾을 수 없어요. '+name);
 const [type,data]=plantFiles[name],raw=atob(data),bytes=new Uint8Array(raw.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([bytes],{type}));
 delete plantFiles[name];urls.set(name,url);return url;
});
function shareNatureTextures(){
 // GLTFLoader may allocate the same atlas once per glTF. Share compatible textures.
 const seen=new Map();
 for(const parts of Object.values(VL.nat))for(const {mat} of parts){
  const t=mat.map,src=t&&t.image&&t.image.src;if(!src||src.length>400)continue;
  const key=[src,t.encoding,t.flipY,t.wrapS,t.wrapT,t.minFilter,t.magFilter,t.anisotropy,
   t.offset.x,t.offset.y,t.repeat.x,t.repeat.y,t.rotation].join('|');
  if(!seen.has(key))seen.set(key,t);else mat.map=seen.get(key);
 }
}
function makeScene(){
 renderer=gl.renderer;
 scene=new T.Scene();scene.background=VL_LIN('#ffd3a6');scene.fog=new T.Fog(0xffcd9a,22,100);
 camera=gl.camera;
 HEMI=new T.HemisphereLight(0xfff8ef,0xefe0cf,.8);scene.add(HEMI);
 fill=new T.DirectionalLight(0xffecdb,.46);fill.position.set(8,16,12);scene.add(fill);
 sun=new T.DirectionalLight();sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-34,right:34,bottom:-34,top:34,near:1,far:152});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);
 sun.shadow.bias=-.00042;sun.shadow.normalBias=.051;
 scene.add(sun,sun.target);
 VL_ENV={time:'day',weather:'clear',speed:12};VL.envSnap=true;
}
function resize(){
 if (!active) return;
 const w=innerWidth||1,h=innerHeight||1;
 camera.fov=ctl.view?59:clamp(54+(1.41-w/h)*16,54,78);camera.updateProjectionMatrix();
 renderer.shadowMap.enabled=settings.detail>0;
 // 위에서 보기(V)에서는 그림자를 안 써요. 기능을 끄면 셰이더를 모두 다시 만들어 멈칫해서, 그림자 카메라만 멀리 치워 빈 그림자를 그려요
 const c=sun.shadow.camera,l=ctl.view?1e5:-34;if(c.left!==l){c.left=l;c.right=l+(ctl.view?1:68);c.updateProjectionMatrix()}
 shadowX=999;
}
function quality(){
 settings.detail={low:0,medium:1,high:2}[gQual()]??1;
 const d=settings.detail;
 QCUR=['low','medium','high'][d];natQApply();resize();
 if(VL.caveLamp)VL.caveLamp.visible=d===2;
 const blade=VL.grass.geometry;
 if(!blade.userData.levels)blade.userData.levels=[];
 if(!blade.userData.levels[d])blade.userData.levels[d]=new T.Uint16BufferAttribute(d===2?[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]:d===1?[0,1,2,1,3,2,2,3,6]:[0,1,6],1);
 blade.setIndex(blade.userData.levels[d]);
 VL.grass.geometry.instanceCount=[12000,41000,93000][d];VL.U.uR.value=[11,15.5,21][d];
 VL.skyU.uCloud.value=d?1:0;
 vlParticlesReset();vlEnvCount(d);
}
let shadowX=999,shadowZ=999,shadowAt=-20;
function atmosphere(dt,t){
 vlEnvTick(dt,t);joinery.sunlight();
 const U=VL.U;
 
 if(VL.envW!=='fog'){scene.fog.near=Math.max(scene.fog.near,23);scene.fog.far=Math.max(scene.fog.far,92)}
 air.tick(t);brush.tick();
 if(ctl.view){scene.fog.near=118;scene.fog.far=206}
 const c=scene.fog.color;
 U.uTime.value=t;U.uPlayer.value.set(P.x,pivot.position.y,P.z);
 U.uCenter.value.set(P.x-Math.sin(ctl.yaw)*5,P.z-Math.cos(ctl.yaw)*5);
 U.uFog.value.copy(c);U.uFogN.value=scene.fog.near;U.uFogF.value=scene.fog.far;
 U.uCam.value.copy(camera.position);U.uPlr.value.copy(pivot.position);U.uPlr.value.y+=1.1;
 VL.skyU.uFog.value.copy(c);outputFog(c);air.mist();VL.skyU.uTime.value=t;VL.sky.position.copy(camera.position);
 meadow.tick();breeze.move();VL.fall.im.visible=!ctl.view&&!!settings.detail;
 VL.portal.rotation.z=t*.64;
 VL.torches.forEach((p,i)=>p.scale.y=1+.08*Math.sin(t*12+i));
 vlParticlesTick(dt,t);
 if(VL.snowU)VL.snowU.uScale.value=renderer.domElement.height*.95;
 // 마을의 큰 그림자는 9m쯤 걷거나 해가 움직일 때만 다시 그려요. 게임의 공통 코드가 '매 프레임 다시 그리기'를 켜 두면 그리기 양이 두 배가 넘어서 늘 꺼 둬요
 if(renderer.shadowMap.autoUpdate)renderer.shadowMap.autoUpdate=false;
 if(renderer.shadowMap.needsUpdate||Math.hypot(P.x-shadowX,P.z-shadowZ)>9||VL_ENV.time==='auto'&&t-shadowAt>2){
  shadowX=P.x;shadowZ=P.z;shadowAt=t;const off=sun.userData.off;
  sun.position.set(P.x+off[0],pivot.position.y+Math.max(25,off[1]),P.z+off[2]);
  sun.target.position.copy(pivot.position);sun.target.updateMatrixWorld();
  renderer.shadowMap.needsUpdate=true;
 }
 SH_PAUSED=!renderer.shadowMap.needsUpdate;
 for(const s of zones){
  const d2=(s.x-P.x)**2+(s.z-P.z)**2,r=s.r+(ctl.view?109:(s.small?[32,51,72]:[51,73,96])[settings.detail]);
  s.g.visible=d2<r*r&&(s.style==null||s.style===room);
  if(s.proxy){s.proxy.visible=s.g.visible&&d2>(ctl.view?42:[27,42,64][settings.detail])**2;s.detail.visible=!s.proxy.visible}
 }
 for(const f of updates)f(t,dt);
 natCullTick();
}
// ---------- 축제 주민 6명 · 축제 조사(중1 사회 12단원 인권과 기본권) ----------
// 받은 Noeul_Festival.html의 축제 코드를 게임에 맞게 고쳤어요:
//  - 주민은 늘 마을에 있고 말을 걸 수 있어요. 조사는 한결(시계탑 광장)이나 '축제 조사' 단추에서 시작한 학생만 해요 (안내판 · 수첩도 그때부터 보여요)
//  - 진행은 이 탭에만, 학생마다 따로 기억해요. 점수 · 기록에는 영향이 없어요. 선생님 진행 안내는 선생님에게만 보여요
const Festival=(()=>{
 const S=[
 {name:'별이',role:'공연을 보러 온 손님',place:'세계 탐험역',pos:[-78,6,1,0],size:.77,tag:'축제 입장권',pair:2,
 line:'공연을 보러 먼 길을 왔는데, 입구에서 돌아가래. 내 키가 139cm거든.',
 ask:['어디에서 막혔어?','열차를 타려던 거야?'],
 answer:['광장으로 들어가는 입구야. 표지판에는 “140cm 미만 축제장 입장 금지”라고 쓰여 있었어.','아니, 친구가 광장에서 연주해. 열차를 타지 않아도 축제장 입구에서 키를 잰대.'],
 note:'별이는 열차를 탈 생각이 없었지만 키 때문에 광장 공연도 볼 수 없었다.',
 after:'이제 공연을 보러 갈 수 있어. 친구한테 첫 곡부터 듣겠다고 말해야지!'},
 {name:'누리',role:'축제 기록원',place:'마을 게시판',pos:[-19,3,0,1],size:.97,tag:'순위표 초안',pair:-1,
 line:'축제 퀴즈가 끝나면 이 게시판에 순위를 올릴 거야. 열심히 참여한 기록을 남기고 싶어.',
 ask:['누구나 볼 수 있어?','참가자들한테 물어봤어?'],
 answer:['응. 지나가는 누구나 참가자 전원의 실제 이름, 점수, 등수를 볼 수 있어. 동의는 아직 받지 않았어.','아직이야. 자기 이름과 낮은 점수가 모두에게 알려지는 게 걱정된다는 편지가 왔어.'],
 note:'기록원은 동의 없이 전원의 실명과 점수, 등수를 공개하려 한다.',
 after:'개인 점수는 각자 확인하게 했어. 여기에는 우리가 함께 푼 문제 수를 적었지!'},
 {name:'지후',role:'바람 열차 정비사',place:'연못 놀이터',pos:[23,3,0,1],size:1.015,tag:'안전 점검표',pair:0,
 line:'바람 열차의 안전바를 점검했어. 그런데 내가 쓴 탑승 안내가 축제장 입구에 붙어 있더라.',
 ask:['왜 140cm가 기준이야?','그 안내는 어디에 붙여야 해?'],
 answer:['이 열차는 키가 140cm보다 작으면 안전바가 몸을 잡아 주지 못해. 내가 점검한 건 열차뿐이야.','바람 열차 탑승장에 붙이라고 했지. 이 열차의 안전바는 140cm 미만이면 몸을 잡아 주지 못하거든.'],
 note:'안전바가 맞지 않는 문제는 바람 열차에 탈 때만 생긴다.',
 after:'탑승장에 안내를 다시 붙였어. 광장에 가는 사람은 키를 재지 않아도 돼.'},
 {name:'단비',role:'항구 식당 주인',place:'항구 식당',pos:[31,41,0,1],size:1.01,tag:'식당 안내문',pair:4,
 line:'점심 예약 손님 한 분이 그냥 돌아가셨어. 우리 식당은 동물과 함께 들어올 수 없거든.',
 ask:['어떤 동물이었나요?','손님은 뭐라고 하셨나요?'],
 answer:['안내견이라고 했어. 하지만 모든 손님께 같은 규칙을 적용하는 게 공평하다고 생각했지.','함께 길을 찾는 안내견이래. 나는 식당 밖에 두고 들어오시라고 했어.'],
 note:'식당 주인은 같은 규칙이 공평하다고 생각해 안내견까지 막았다.',
 after:'“안내견과 함께 들어오세요”라고 바꿨어. 예약한 손님도 친구들과 한자리에 모였어.'},
 {name:'솔',role:'친구를 기다리는 여행자',place:'노을 나루',pos:[22,47,0,-1],size:1,tag:'빈자리의 이유',pair:3,
 line:'친구들과 항구 식당에서 만나기로 했는데, 지금은 여기에서 기다리고 있어. 난 시각장애가 있어.',
 ask:['왜 들어가지 못했어?','곁에 있는 안내견은 어떤 일을 해?'],
 answer:['안내견을 밖에 두고 오라고 했어. 이 친구는 내가 장애물을 피해 안전하게 길을 찾도록 도와줘.','길에서 장애물을 피하고 안전하게 이동하도록 도와줘. 안내견이 못 들어가면 나도 식당을 이용하기 어려워.'],
 note:'솔이 안전하게 이동하려면 안내견의 도움이 필요하다.',
 after:'안내견과 함께 들어갔어. 친구들과 식사하며 여행 이야기를 나눴지.'},
 {name:'한결',role:'축제 준비위원장',place:'시계탑 광장',pos:[-.5,15.2,.79,.61],size:1.05,tag:'마을 회의',pair:-1}
 ];
 const tasks=[
 {name:'사라진 관객',clues:[0,2],prompt:'별이도 공연을 보고, 열차 승객도 안전하려면 어느 안내가 좋을까?',
 choices:['축제장 입구에서 키를 계속 잰다.','바람 열차 탑승장에만 키 제한을 둔다.','광장과 열차의 키 제한을 모두 없앤다.'],yes:1,
 hints:['열차를 타지 않는 별이도 입장을 거절당해. 안전바가 필요한 곳은 어디일까?','','열차의 안전바가 몸을 잡아 주지 못할 수 있어. 필요한 안전 기준은 어디에 남겨야 할까?'],
 win:'광장에 별이가 들어왔어. 안전상 필요한 기준은 열차 탑승장에 남았지. 같은 제한도 적용하는 범위에 따라 결과가 달라져.'},
 {name:'식당의 빈자리',clues:[3,4],prompt:'솔도 친구들과 같은 자리에서 식사하려면 어떻게 바꿔야 할까?',
 choices:['안내견과 함께 들어오도록 안내한다.','안내견은 밖에 두고 들어오도록 한다.','솔에게만 포장한 음식을 건네고 돌려보낸다.'],yes:0,
 hints:['','솔은 안내견의 도움을 받아 이동해. 실제로 식당을 이용할 수 있게 됐을까?','친구들과 함께 식사하려던 솔의 자리는 여전히 비어 있어.'],
 win:'식당에 안내견과 함께 들어올 수 있다는 안내가 생겼어. 같은 규칙이 누군가의 참여를 막는다면 무엇이 필요한지 먼저 살펴봐야 해.'},
 {name:'모두가 보는 게시판',clues:[1],prompt:'참가자들의 사생활을 지키면서 축제의 성과를 알릴 방법은?',
 choices:['전원의 실명과 점수를 올린다.','실명 대신 다 아는 별명으로 등수를 올린다.','점수는 본인에게 알리고 전체가 푼 문제 수만 올린다.'],yes:2,
 hints:['다른 사람에게 점수를 알리고 싶지 않은 참가자의 입장에서 생각해 보자.','별명만 보고도 누구인지 알 수 있다면 걱정이 사라질까?',''],
 win:'개인 점수는 각자 확인하고, 게시판에는 모두가 힘을 합쳐 푼 문제 수를 남겼어. 참여의 기쁨과 사생활을 함께 지킬 수 있겠지.'}
 ];
 const key=()=>'noeul.lesson12.festival.v1.'+(gl.uid?gl.uid():'');
 const fresh=()=>({start:-1,seen:[],done:0,plan:-1,stars:[]});
 let state=fresh(),target=-1,ready=false,owner=null,active=null,turn=0,npcs=[],props=[],starItems=[],mapPic=null,turnAt=0;
 function load(){
  owner=key();state=fresh();target=-1;
  try{
   const a=JSON.parse(sessionStorage.getItem(key()));
   if(a&&Number.isInteger(a.start)&&a.start>=0&&a.start<5&&Array.isArray(a.seen)&&a.seen.every(i=>Number.isInteger(i)&&i>=0&&i<5)&&new Set(a.seen).size===a.seen.length&&[0,1,2,3].includes(a.done)&&[-1,0,1].includes(a.plan)&&(a.done===0||a.seen.length===5)&&(a.plan<0||a.done===3))state={...a,stars:Array.isArray(a.stars)?[...new Set(a.stars.filter(j=>Number.isInteger(j)&&j>=0&&j<6))]:[]};
  }catch(e){}
  target=state.start<0?-1:next();refresh()
 }
 const seen=i=>state.seen.includes(i);
 const solved=i=>i===5?state.plan>=0:state.done>tasks.findIndex(t=>t.clues.includes(i));
 const sorted=()=>Array.from({length:5},(_,i)=>(i+Math.max(state.start,0))%5);
 const next=()=>sorted().find(i=>!seen(i))??5;
 function save(){try{sessionStorage.setItem(key(),JSON.stringify(state))}catch(e){} refresh()}
 const action=(label,fn,cls='select',symbol)=>button(label,fn,cls,symbol);
 const message=t=>'<div class="qtalk">'+t+'</div>';
 const caption=t=>'<p class="hint">'+t+'</p>';
 const main=(t,fn,s='arrow')=>action(t,fn,'cta',s);
 function qmodal(cat,title,body){modal('노을 축제　 /　'+cat,title,body)}
 function intro(){
  qmodal('중1 사회　·　인권과 기본권','축제에 오지 못한 사람들',()=>
   message('<b>준비위원장 한결</b><br>“열차는 안전하다는데 공연장에 못 들어온 손님이 있어. 식당에는 예약한 자리도 비어 있고. 마을을 돌며 무슨 일이 있었는지 알아봐 줘.”')+
   '<p>주민 <b>5명</b>에게 질문하고 시계탑 광장으로 돌아오자. 모둠 안에서 한 명씩 맡을 주민을 정하고, 우리 모둠 번호를 골라 시작해.</p>'+
   '<div class="qpick">'+S.slice(0,5).map((s,i)=>action('<strong>'+(i+1)+'모둠</strong><small>'+s.place+'</small>',()=>start(i),'qteam')).join('')+'</div>'+
   caption('혼자라면 1모둠을 선택해. '+how('WASD로 걷고 가까이에서 E로 대화해. 수첩(J)','조이스틱으로 걷고 가까이에서 ‘대화하기’를 눌러. 수첩')+'에서도 걸어갈 곳을 고를 수 있어.')+
   '<div class="qextra">'+(teacher()?action('선생님 진행 안내',()=>guide(intro),'subtle','book'):'')+action('다음에 할게',dismiss,'subtle')+'</div>')
 }
 const teacher=()=>!!(gl.isAdmin&&gl.isAdmin());
 function guide(back){
  qmodal('교사용　·　202~203쪽 응용','오늘의 현장 조사',()=>
   '<p><b>0~5분</b>　“누구에게나 똑같은 규칙은 공평할까?” 25명이면 5명씩 5모둠을 정하고 같은 모둠은 같은 번호로 시작합니다. 모둠원은 주민을 한 명씩 맡아 그 주민의 말을 기억합니다.</p>'+
   '<p><b>5~20분</b>　다섯 주민에게 질문합니다. 수첩의 이름을 누르면 그쪽으로 걸어갑니다.  마지막에는 시계탑 광장의 한결과 만납니다.</p>'+
   '<p><b>20~30분</b>　모둠원은 “누가, 무엇을 못 했고, 왜 그랬나?”를 한 명씩 이야기합니다. 근거를 대고 세 가지 규칙을 고칩니다.</p>'+
   '<p><b>30~40분</b>　인권은 인간답게 살아가기 위해 누구나 마땅히 누려야 할 권리입니다. 권리를 보장한 뒤, 추가할 사업 한 가지를 교실에서 투표하고 같은 결과를 각자 선택합니다.</p>'+
   '<p><b>40~45분</b>　공책에 처음 생각과 달라진 점, 그 근거가 된 주민의 말을 적습니다.</p>'+
   caption('교과서 사례를 각색한 가상 축제입니다. 각 기기에서 따로 진행하며 서버 전송과 투표 자동 집계는 없습니다. 같은 탭을 새로고침하면 브라우저가 허용하는 경우 진행이 남습니다.')+
   main('돌아가기',back))
 }
 function start(i){
  state=fresh();state.start=i;target=i;save();
  const p=S[i].stand;dismiss();positionAt(p.x,p.z,p.yaw,.16,6.3);showHint(i)
 }
 function showHint(i){toast(S[i].name+' 앞에서 '+how('E를','‘대화하기’를')+' 누르거나 이름표를 눌러 대화해 보자.',3400)}
 function refresh(){
   $('qpanel').hidden=!ready||state.start<0;
   if(!ready)return;
   if(state.start>=0&&target<0)target=next();
   const i=Math.max(0,target),s=S[i],done=state.plan>=0;
   $('qwalk').textContent=state.start<0?'모둠 선택':done?'결말과 공책 활동':i===5?'광장 회의로 걸어가기':'다음 주민에게 걸어가기';
   $('qtitle').textContent=state.start<0?'모둠 선택하기':done?'우리 반 축제 열림':i===5?'시계탑 광장 · 한결':s.place+' · '+s.name;
   $('qcounter').textContent=state.start<0?'축제 조사 시작':done?(state.plan===0?how('길 안내소 가까이에서 E','길 안내소에 다가가기'):'찾은 별 '+state.stars.length+' / 6'):state.seen.length<5?'주민 단서 '+state.seen.length+' / 5':'규칙 수정 '+state.done+' / 3';
   $('qtrack').style.width=(done?100:(state.seen.length+state.done)/9*100)+'%';
   for(const [j,e] of npcs.entries()){
    const a=S[j];e.pin.innerHTML='<span class="tag">'+(seen(j)||solved(j)?'✓ ':state.start>=0&&j===target?'◆ ':'')+a.name+' · '+a.role+'</span>';
    e.pin.className='pin qpin'+(state.start>=0&&j===target?' aim':'');
    e.halo.material=paint(seen(j)||solved(j)?'!#7ff0bd':amber)
   }
   props.forEach(a=>a.g.visible=a.on());shadowX=999;   // 바뀐 안내판의 그림자도 다시
 }
 function stop(){state=fresh();target=-1;save();dismiss();toast('축제 조사를 그만뒀어. 한결에게 말을 걸면 다시 시작할 수 있어')}
 function reset(){
  qmodal('진행 초기화','이 기기에서 새로 시작할까?',()=>'<p>이번 탭의 주민 단서, 바꾼 규칙과 사업 선택을 모두 지워. 다른 기기의 진행은 그대로야.</p>'+
   action('계속 조사하기',journal)+main('초기화하고 모둠 다시 고르기',()=>{state=fresh();target=-1;save();intro()}))
 }
 function journal(){
  if(state.start<0){intro();return}
  const finished=state.plan>=0,all=state.seen.length===5;
  qmodal((state.start+1)+'모둠　·　주민 단서 '+state.seen.length+'/5','축제 조사 수첩',()=>
   '<div class="qgrid"><div><div class="qfield">'+
   '<canvas id="nm-questMap" width="676" height="420"></canvas>'+
   S.map((s,i)=>{const x=(s.pos[0]+102)/158*100,y=(s.pos[1]+20)/98*100;
    return '<div class="qdot" style="left:'+x+'%;top:'+y+'%">'+action(i===5?'★':String(i+1),()=>go(i),i===target?'qpoint qa':seen(i)?'qpoint qs':'qpoint')+'</div>'}).join('')+
   '</div>'+caption('빨간 점은 내 위치, 별은 시계탑 광장이야. 이름을 누르면 그곳으로 걸어가. 도착하면 '+how('E로','‘대화하기’로')+' 말을 걸어 봐.')+
   '</div><div class="qroute">'+S.map((s,i)=>action('<span>'+(i===5?'★':i+1)+'</span><span>'+s.place+'<small>'+s.name+' · '+s.role+'</small></span><em>'+(seen(i)||solved(i)?'✓':i===target?'추천':'')+'</em>',()=>go(i),'qdest'+(i===target?' qa':''))).join('')+'</div></div>'+
   (finished?main('축제 결과와 공책 활동 보기',conclusion,'book'):all?main('시계탑 광장으로 걸어가기',()=>go(5),'flag'):'')+
   (state.seen.length?'<hr><h3>발견한 단서</h3>'+state.seen.map(i=>'<p class="qnote"><b>'+S[i].name+'</b>　'+S[i].note+'</p>').join(''):'')+
   '<div class="qextra">'+(teacher()?action('선생님 진행 안내',()=>guide(journal),'subtle'):'')+action('조사 그만하기',stop,'subtle')+action('처음부터',reset,'subtle')+'</div>');
  drawJournal()
 }
 function drawJournal(){
  const el=$('questMap');if(!el||!el.getContext)return;
  const c=el.getContext('2d'),w=676,h=420;
  const source=mapBg;
  if(source&&source.width>0)c.drawImage(source,104,432,632,392,0,0,w,h);
  if(P.x>=-102&&P.x<=56&&P.z>=-20&&P.z<=78){const x=w*(P.x+102)/158,y=h*(P.z+20)/98;disc(c,x,y,11,'#fff3d2');disc(c,x,y,8,'#c62d16')}
 }
 function walkNear(i){   // 조사를 시작하지 않았을 때 이름표를 누르면: 가까우면 인사, 멀면 걸어가요
  const s=S[i];if(flatDist(P.x,P.z,s.pos[0],s.pos[1])<3.65)return talk(i);
  walkTo(s.stand.x,s.stand.z);if(route.path.length)route.interaction={x:s.stand.x,z:s.stand.z,radius:2.7,doIt:()=>talk(i)}
 }
 function go(i){
  if(state.start<0)return intro();
  target=i;refresh();
  const s=S[i],d=flatDist(P.x,P.z,s.pos[0],s.pos[1]);
  if(d<3.65)return talk(i);
  walkTo(s.stand.x,s.stand.z);
  if(route.path.length){route.interaction={x:s.stand.x,z:s.stand.z,radius:2.7,doIt:()=>{ctl.view=false;ctl.yaw=s.stand.yaw;ctl.pitch=.17;ctl.dist=6.6;resize();showHint(i)}};toast(s.place+' · '+s.name+'에게 가는 중'+how('　/　이동 키로 멈추기',''))}
  else qmodal('길 안내',s.place,()=>'<p>여기서 연결되는 길을 찾지 못했어. 가까운 길목으로 다시 가 보자.</p>'+main('주민 앞으로 이동',()=>{dismiss();positionAt(s.stand.x,s.stand.z,s.stand.yaw,.16,6.5);showHint(i)}))
 }
 const HELLO=['안녕! 광장 공연을 보러 기차를 타고 왔어. 그런데 축제 안내가 조금 이상하더라.','이 게시판에 마을 소식을 붙이고 있어. 축제 이야기도 곧 올릴 거야.','바람 열차의 안전바를 점검하는 중이야. 안전은 꼼꼼할수록 좋지!','어서 와! 오늘은 갓 잡은 생선으로 끓인 수프가 맛있어.','이 친구는 내 안내견이야. 일하는 중이니까 눈으로만 인사해 줘.'];
 function hello(i){
  const s=S[i];qmodal(s.place,s.name+' · '+s.role,()=>message('“'+HELLO[i]+'”')+caption('마을에서 축제를 준비하고 있어. 준비위원장 한결이 도와줄 친구를 찾고 있대.')+main('축제 조사 돕기',intro,'book')+action('계속 걷기',dismiss,'subtle'))
 }
 function talk(i){
  if(state.start<0)return i===5?intro():hello(i);
  if(i===5)return council();
  const s=S[i];
  if(solved(i))return qmodal(s.place,s.name+' · '+s.role,()=>message(s.after)+main('조사 수첩',journal,'book')+action('계속 걷기',dismiss,'subtle'));
  qmodal(s.place+'　·　'+s.tag,s.name+' · '+s.role,()=>
   message('“'+s.line+'”')+'<h3>어떤 질문을 할까?</h3><div class="nmstack">'+s.ask.map((a,j)=>action(a,()=>reply(i,j),'select','arrow')).join('')+'</div>'+
   (seen(i)?caption('이 주민의 단서는 이미 수첩에 있어.'):'')+action('조사 수첩',journal,'subtle','book'))
 }
 function reply(i,j){
  const s=S[i];if(!seen(i))state.seen.push(i);target=next();save();
  const n=S[target],paired=s.pair>=0&&seen(s.pair);
  qmodal(s.place+'　·　단서 '+state.seen.length+' / 5',s.name+'의 대답',()=>
   message('“'+s.answer[j]+'”')+'<div class="qclue"><b>수첩에 기록했어</b><p>'+s.note+'</p></div>'+
   (paired?caption(S[s.pair].name+'의 말과 연결해 보자. 두 사람의 이야기를 함께 들으니 무엇이 보일까?'):'')+
   main('걸어가기　'+n.place+' · '+n.name,()=>go(target),'flag')+
   gridButtons([action('다른 질문',()=>reply(i,1-j)),action('수첩 열기',journal)])+action('직접 찾아갈게',dismiss,'subtle'))
 }
 function council(){
  if(state.plan>=0)return conclusion();
  if(state.seen.length<5)return qmodal('시계탑 광장','준비위원장 한결',()=>message('“축제에 오지 못한 사람들의 이야기를 아직 다 듣지 못했어. '+S[next()].place+'에 있는 '+S[next()].name+'에게도 물어봐 줘.”')+main('조사 수첩',journal,'book'));
  if(state.done===3)return vote();
  const t=tasks[state.done];
  qmodal('시계탑 광장　·　마을 회의 '+(state.done+1)+'/3',t.name,()=>
   t.clues.map(i=>'<p class="qnote"><b>'+S[i].name+'</b>　'+S[i].note+'</p>').join('')+
   '<h3>'+t.prompt+'</h3>'+caption('모둠 친구들에게 판단 근거를 한 문장으로 말한 뒤 골라 봐.')+
   '<div class="nmstack">'+t.choices.map((a,j)=>action(a,()=>decide(j))).join('')+'</div>')
 }
 function decide(j){
  const t=tasks[state.done];if(!t)return council();
  if(j!==t.yes)return qmodal('현장에 미칠 영향','다시 생각해 볼까?',()=>message(t.hints[j])+main('근거를 보고 다시 고르기',council)+action('주민들의 말 다시 보기',journal,'subtle'));
  state.done++;save();
  qmodal('마을 규칙　·　'+state.done+' / 3','바뀐 마을 소식',()=>message(t.win)+
   caption('수첩에서 주민에게 다시 찾아가면 바뀐 소식을 들을 수 있어.')+
   main(state.done===3?'우리 반 축제 회의로':'다음 안건 살펴보기',council)+action('마을 둘러보기',dismiss,'subtle'))
 }
 function vote(){
  qmodal('마을 회의　·　추가 사업','광장에 무엇을 더할까?',()=>
   '<p><b>인권</b>은 인간답게 살아가기 위해 누구나 마땅히 누리는 기본적인 권리야. 누군가의 어려움을 인권 문제로 알아차리는 힘을 <b>인권 감수성</b>이라고 해.</p>'+
   '<p>식당과 광장의 문을 열고 점수도 보호했어. 남은 예산으로 할 수 있는 사업은 하나야. <b>교실에서 손들어 투표한 뒤</b> 선생님이 알려 주는 결과를 선택하자.</p>'+
   action('A　길 안내소 · 안전한 길과 탑승 조건 안내',()=>pick(0),'select','view')+
   action('B　별빛 보물찾기 · 키에 상관없이 참여',()=>pick(1),'select','stage')+
   caption('투표는 교실에서 직접 집계해. 선택은 이 화면에만 적용돼.'))
 }
 function pick(k){
  if(state.plan!==k)state.stars=[];state.plan=k;save();
  dismiss();positionAt(3,17.9,0,.22,8.5);toast(k===0?'광장의 안내소에 다가가 '+how('E를','‘길 찾기’를')+' 눌러 봐. 마무리는 ‘결말과 공책 활동’이야.':'광장에 별 6개가 나타났어. 별까지 걸어가서 모아 봐!')
 }
 function conclusion(){
  const a=state.plan===0;
  qmodal('축제 개장　·　'+(state.start+1)+'모둠',a?'광장에 길 안내소가 생겼어!':'광장에 별빛 보물이 나타났어!',()=>
   message(a?'“공연을 보러 가는 길을 바로 찾았어!” 글을 읽기 어려운 손님에게는 어떤 안내가 필요할까?':'“동생과 함께 별을 찾을 수 있어!” 보물을 전부 높은 곳에 숨긴다면 어떤 일이 생길까?')+
   '<h3>공책에 두 문장 남기기</h3><div class="qclue">① 인권은 누구나 ______ 권리이다.<br>② 처음엔 ______라고 생각했지만, ______의 말을 듣고 ______ 규칙을 ______로 바꿔야 한다고 생각했다. 그 까닭은 ______이다.</div>'+
   main('주민들의 뒷이야기 찾아가기',journal,'book')+action('우리 반 사업 다시 선택',vote,'subtle')+action('마을로 돌아가기',dismiss,'subtle'))
 }

 function prop(x,z,ry,on){
  const g=group(scene,x,groundY(x,z),z,ry);props.push({g,on});g.visible=!!on();return g
 }
 function tagAt(x,z,a,b,t,angle=0){
  [a,b].forEach((words,k)=>{
   const g=prop(x,z,angle,()=>state.start>=0&&Number(solved(t))===k);
   post(g,0,.59,0,.075,1.18,wood,8);sign(g,0,1.22,0,words,2.76,.60,k?'#1c624e':'#8d392b')
  })
 }
 function makeDog(g){
  const d=group(g,1.02,0,.12,.18),fur='#eeb768',pale='#ffe3af',ear='#bc763a',nose='#33261d';
  ball(d,0,.415,-.08,.196,.216,.394,fur,1);ball(d,0,.51,.16,.172,.225,.165,pale,1);
  ball(d,0,.71,.24,.207,.197,.19,fur,1);ball(d,0,.65,.411,.124,.10,.131,pale,1);ball(d,0,.704,.502,.065,.05,.046,nose);
  for(const n of [-1,1]){
   for(const j of [-1,1]){post(d,n*.114,.223,j*.225-.068,.064,.367,fur,8);ball(d,n*.114,.071,j*.225-.034,.073,.074,.097,pale)}
   ball(d,n*.202,.684,.194,.062,.135,.107,ear,1);ball(d,n*.092,.759,.391,.023,.029,.025,nose);
   rod(d,n*.16,.55,-.05,n*.16,.85,-.08,.017,wood)
  }
  rod(d,-.16,.85,-.08,.16,.85,-.08,.022,wood);
  tube(d,0,.416,-.056,.22,.22,.26,'#e28f1a',12,PI/2);rod(d,0,.37,-.335,.01,.54,-.63,.051,fur);rod(d,.01,.54,-.63,.061,.71,-.706,.04,pale);batch(d);
  plane(d,0,.026,0,.82,1.26,artCache.shadow,-PI/2)
 }
 function scenery(){
  tagAt(6.2,13.3,'140cm 미만 입장 금지','축제장 모두 환영',0);
  tagAt(29.13,40.6,'동물 출입 금지','안내견 동반 환영',3);
  tagAt(-16.93,2.14,'순위표 게시 예정','개인 점수 비공개',1);
  const g=prop(0,11.93,.21,()=>state.plan===0);
  for(const x of [-1.42,1.42])for(const z of [-.54,.54])post(g,x,1.19,z,.078,2.38,wood,8);
  for(let i=-3;i<=3;i++){
    const col=i%2?'#288780':cream;
    for(const k of [-1,1])box(g,i*.49,2.53,k*.47,.49,.092,1.057,col,k*.34);
    box(g,i*.49,2.238,.952,.489,.287,.093,col)
  }
  box(g,0,.53,0,2.99,1.06,1.13,oak);box(g,0,1.08,0,3.21,.083,1.29,wood);
  sign(g,0,.626,.6,'축제 길 안내소',2.67,.63);
  box(g,0,1.15,0,1.21,.026,.72,cream);
  for(const x of [-1.22,1.22])ball(g,x,1.364,0,.155,.25,.155,amber,1);
  for(const [x,z]of [[-.18,13.5],[-1.43,11.42],[1.39,11.62],[5.01,11.5],[6.35,15.9],[.07,17.3]]){
   const index=starItems.length,g=prop(x,z,0,()=>state.plan===1&&!state.stars.includes(index));
   const path=new T.Shape();
   for(let a=0;a<10;a++){
    const t=a*PI/5,r=a%2?.217:.463;path[a?'lineTo':'moveTo'](r*Math.sin(t),r*Math.cos(t));
   }
   path.closePath();
   const obj=shape(g,new T.ExtrudeGeometry(path,{depth:.081,bevelEnabled:true,bevelSegments:1,bevelSize:.028,bevelThickness:.033}),'!#ffdb55',0,1,0);
   starItems.push(obj);ring(g,0,.033,0,.52,.046,amber)
  }
 }
 function spawn(folk){   // folk: 주민 여섯 명의 모습 {g,top,update} (04n-noeul.js noeulFolk)
  if(!artCache.shadow)artCache.shadow=picture(64,64,c=>{const fill=c.createRadialGradient(32,32,0,32,32,32);fill.addColorStop(0,'#321d18a1');fill.addColorStop(1,'#29121800');disc(c,32,32,32,fill)},true);
  S.forEach((s,i)=>{
   const [x,z,u,v]=s.pos;
   // 말을 걸 자리: 주민 앞에서 살짝 비켜 서요 (정면에 서면 주민이 내 등에 가려요)
   const yaw=Math.atan2(u,v),off=[.5,-.5,.3,-.3,0].find(a=>!busyAt(x+2.77*Math.sin(yaw+a),z+2.77*Math.cos(yaw+a),.5))??0;
   s.stand={x:x+2.77*Math.sin(yaw+off),z:z+2.77*Math.cos(yaw+off),yaw};
   const o=group(scene,x,groundY(x,z),z,s.stand.yaw),f=folk[i];
   f.g.scale.multiplyScalar(s.size);o.add(f.g);f.update(i*.438);
   if(i===4)makeDog(o);
   const halo=ring(o,0,.034,0,.747,.026,amber);plane(o,0,.018,0,1.47,1.19,artCache.shadow,-PI/2);
   const pin=document.createElement('button');pin.hidden=true;pin.onclick=()=>state.start<0?walkNear(i):go(i);$('pins').appendChild(pin);
   npcs.push({o,mx:f,pin,halo,clock:0,top:f.top*s.size+.3})
  });scenery();ready=true;load()
 }
 function nearest(){
  if(!ready)return null;
  if(state.plan===0&&flatDist(P.x,P.z,0,11.93)<2.15)return {label:'길 안내소 · 길 찾기',doIt:()=>qmodal('시계탑 광장','축제 길 안내소',()=>
    message('“광장 공연은 누구나 볼 수 있어요. 바람 열차는 안전바 때문에 키 140cm 이상만 탈 수 있어요. 어디로 가시겠어요?”')+
    '<div class="nmstack">'+action('열차가 있는 놀이터로',()=>go(2))+action('안내견과 함께 갈 수 있는 식당으로',()=>go(3))+action('축제 소식이 있는 게시판으로',()=>go(1))+'</div>'+main('결말과 공책 활동',conclusion))};
  const i=S.findIndex(s=>flatDist(P.x,P.z,s.pos[0],s.pos[1])<3.65);
  if(i<0)return null;
  return {label:S[i].name+' · 대화하기',doIt:()=>talk(i)}
 }
 function tick(dt){
  if(!ready)return;
  const blocked=false,tgt=state.start>=0?target:-1;
  const drawn=[];
  const far=S.map((q,j)=>j===tgt?6:flatDist(P.x,P.z,q.pos[0],q.pos[1]));   // 이름표가 겹치면 가까운 주민 것을 보여요 (다음에 만날 주민은 6m로 쳐요)
  for(const i of S.map((_,j)=>j).sort((a,b)=>far[a]-far[b])){
   const e=npcs[i];if(!e)continue;
   const {o,pin}=e,[x,z]=S[i].pos,dist=flatDist(P.x,P.z,x,z);
   o.visible=!blocked&&(ctl.view||dist<38);
   if(o.visible){
    if(dist<7&&dist>.64){const ang=Math.atan2(P.x-x,P.z-z)-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(ang),Math.cos(ang))*Math.min(1,dt*5)}
    // 돌아선 만큼 그림자도 다시 그려요 (0.25초에 한 번까지)
    if(Math.abs(o.rotation.y-(e.shY??(e.shY=o.rotation.y)))>.3&&worldClock-turnAt>.25){turnAt=worldClock;e.shY=o.rotation.y;shadowX=999}
    e.clock+=dt;
    if(e.clock>(dist<9?.04:.123)){e.mx.update(e.clock);e.clock=0}
   }
   if(!o.visible||(!ctl.view&&dist>26&&i!==tgt)){pin.hidden=true;continue}
   const v=new V(x,o.position.y+e.top,z).project(camera);
   const u=(v.x+1)*innerWidth*.5,w=(1-v.y)*innerHeight*.5;
   pin.hidden=v.z<0||v.z>1||u<70||u>innerWidth-70||w<91||w>innerHeight-68||drawn.some(p=>Math.abs(u-p[0])<154&&Math.abs(w-p[1])<38)||hudHides(u,w,(S[i].name+S[i].role).length*11+50);
   if(!pin.hidden){pin.style.transform='translate('+Math.round(u)+'px,'+Math.round(w)+'px) translate(-50%,-100%)';drawn.push([u,w])}
  }
  for(const p of props)p.g.visible=!blocked&&p.on()&&(ctl.view||flatDist(P.x,P.z,p.g.position.x,p.g.position.z)<47);
  if(state.plan===1&&!blocked)starItems.forEach((obj,j)=>{
    if(state.stars.includes(j))return;
    obj.position.y=.93+.11*Math.sin(worldClock*2.2+j);obj.rotation.y=worldClock*1.58+j*.86;
    const p=obj.parent.position;
    if(pop.hidden&&!ctl.view&&flatDist(P.x,P.z,p.x,p.z)<1.12){
     state.stars.push(j);save();const z=state.stars.length;
     toast(z===6?'별을 다 모았어! ‘결말과 공책 활동’을 열어 보자.':'별을 찾았어!　'+z+' / 6',z===6?4100:1600)
    }
  });
 }
 function wireQ(){
  $('qtask').onclick=journal;$('qwalk').onclick=()=>state.start<0?intro():state.plan>=0?conclusion():go(target)
 }
 function dot(c){
  if(!ready)return;
  for(let i=0;i<6;i++){
   const [x,z]=S[i].pos;
   disc(c,x,z,2.54,'#302d27');disc(c,x,z,1.86,seen(i)?'#82e6b6':'#ffe68c')
  }
  if(state.start<0||target<0)return;
  const [x,z]=S[target].pos,dx=x-P.x,dz=z-P.z,t=Math.min(1,44/(Math.hypot(dx,dz)||1));
  const a=P.x+dx*t,b=P.z+dz*t;
  disc(c,a,b,4.14,'#fff8ba');disc(c,a,b,3.39,'#863d1c');disc(c,a,b,2.12,'#ffcd44');
 }
 // 학생이 바뀌면(같은 탭에서 다른 계정) 그 학생의 진행을 다시 읽어요
 function check(){if(!ready)return;if(owner!==key())load();else refresh()}
 const spots=()=>S.map(({pos:[x,z]},i)=>({x,z,r:i===4?.92:.42}));   // 솔은 안내견 자리까지
 return {spots,spawn,nearest,tick,wireQ,check,journal,dot,on:()=>state.start>=0,ready:()=>ready,state:()=>state,reply,decide,pick,start,talk}
})();
let lastUI=0;
const KEEP={};
function enter(){
 active=true;
 KEEP.exp=renderer.toneMappingExposure;KEEP.au=renderer.shadowMap.autoUpdate;KEEP.en=renderer.shadowMap.enabled;KEEP.fov=camera.fov;KEEP.near=camera.near;KEEP.far=camera.far;
 renderer.shadowMap.autoUpdate=false;camera.near=.088;camera.far=445;
 quality();VL.envSnap=true;shadowX=999;lastUI=0;
 for(const el of pinEls)el.hidden=true;$('pins').hidden=false;
 Festival.check();
 resize();camTick(.016);atmosphere(.016,worldClock);
}
function leave(){
 if(!active)return;active=false;
 stopPath();stopInput();pop.hidden=true;$('pins').hidden=true;
 if(ctl.view)ctl.view=false;
 renderer.toneMappingExposure=KEEP.exp;renderer.shadowMap.autoUpdate=KEEP.au;renderer.shadowMap.enabled=KEEP.en;renderer.shadowMap.needsUpdate=true;
 camera.fov=KEEP.fov;camera.near=KEEP.near;camera.far=KEEP.far;camera.updateProjectionMatrix();
}
let lastQ='';
function tick(dt,inp){
 dt=Math.min(.06,Math.max(0,dt));worldClock+=dt;
 if(gQual()!==lastQ){lastQ=gQual();quality()}
 const go=inp&&!inp.hold&&pop.hidden;
 const sp=leap.pull?pullTick(dt):leap.climb?climbTick(dt,go?inp:{}):go?step(dt,inp):(stopInput(),0);
 airTick(dt,go?inp:null);
 camTick(dt);atmosphere(dt,worldClock);updateHud(performance.now());Festival.tick(dt);
 return sp||0;
}
function mini(g,S,span){
 const k=S/span;g.save();g.translate(S/2,S/2);g.scale(k,k);g.translate(-P.x,-P.z);
 g.drawImage(mapBg,-128,-128,256,256);
 if(route.path.length)routeInk(g,[[P.x,P.z],...route.path],1.2);
 for(const s of pois){disc(g,s.x,s.z,1.6,'#25392e');disc(g,s.x,s.z,.95,'#ffda7c')}
 Festival.dot(g);
 g.restore();
}
function drag(dx,dy){if(ctl.view){ctl.view=false;resize()}ctl.yaw-=dx*.006;ctl.pitch=clamp(ctl.pitch+dy*.004,-.12,1.1)}
function wheel(s){if(ctl.view){ctl.view=false;resize()}ctl.dist=clamp(ctl.dist+s*.8,2.4,16)}
/* 숨바꼭질 변신: 마을에 진짜로 놓여 있는 것과 똑같은 모양 · 재질이라 섞이면 헷갈려요 */
const DISGUISE=['barrel','crate','crates','pot','planter','bush','flower','rock'];
function natLone(name,k,v=0){
 const g=new T.Group();
 (VL.nat[name]||[]).forEach(pt=>{
  let like=null;scene.traverse(o=>{if(!like&&o.isInstancedMesh&&o.geometry===pt.geo&&o.userData.natc)like=o});if(!like)return;
  const m=new T.InstancedMesh(pt.geo,like.material,1);m.setMatrixAt(0,new T.Matrix4().makeScale(k,k,k).multiply(pt.m));
  if(like.instanceColor){   // 마을 덤불에 많은 색 가운데 초록 잎으로 (v마다 조금씩 달라요)
   const c=like.userData.natc.col,L=[];for(let i=0;i<c.length&&L.length<24;i+=3)if(c[i+1]>c[i]*1.25)L.push(i);
   const q=L.length?L[v*7%L.length]:0;m.setColorAt(0,new T.Color(c[q],c[q+1],c[q+2]))
  }
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.customDepthMaterial=like.customDepthMaterial;g.add(m)
 });
 return g
}
// 크기는 마을에 있는 진짜 것들의 가운데쯤으로, v(0~3)마다 조금씩 달라요
const PROP_K={bush:[.53,.46,.6,.5],flower:[.51,.45,.58,.48],rock:[.55,.47,.62,.52]},PROP_S=[1,.94,1.05,.98];
const PROP_R={barrel:[.48,1],crate:[.5,.85],crates:[.72,1.24],pot:[.38,.8],planter:[.5,.55],rock:[.5,.8]};   // 부딪히는 반지름 · 높이 (덤불은 진짜처럼 지나갈 수 있어요)
function propInto(g,kind,v=0){
 const nc=VL_COLL.length,na=VL_AO.length;
 if(kind==='barrel')vlBarrel(0,0,g,1.05);
 else if(kind==='crate')crate(g,0,0,0,.95,.85,.9,.2);
 else if(kind==='crates'){crate(g,-.36,0,0,.72,.7,.7,.12);crate(g,.42,0,.08,.66,.6,.66,-.2);crate(g,-.02,.68,.02,.62,.56,.6,.35)}
 else if(kind==='pot')flowerPot(g,0,0,0,.42,...[[],['#225762','#ed7d68'],['#7a4a2a','#ffdc55'],['#934539','#f6bec4']][v%4]);
 else if(kind==='planter')planter(g,0,.15,0,1.6);
 else if(kind==='bush')g.add(natLone('Bush_Common',PROP_K.bush[v%4],v));
 else if(kind==='flower')g.add(natLone('Bush_Common_Flowers',PROP_K.flower[v%4],v));
 else{const L=Object.keys(VL.nat).filter(n=>/^Rock_Medium/.test(n));g.add(natLone(L[v%L.length],PROP_K.rock[v%4]))}
 if(!PROP_K[kind])g.scale.setScalar(PROP_S[v%4]);
 VL_COLL.length=nc;VL_AO.length=na;
}
function disguise(kind,v=0){
 const g=new T.Group(),a=new T.Group();g.add(a);propInto(a,kind,v);
 batch(g);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 return g
}
/* 숨바꼭질 가짜 물건: 판마다 벽 옆 · 길가(가끔 지붕 위)에 통 · 상자 · 화분 · 화단을 새로 놓아요
   시작 시각을 씨앗으로 써서, 따로 주고받지 않아도 모두의 화면에서 같은 자리에 놓여요 */
function decoys(seed,R){
 roofScan();if(!route.grid)route.grid=grid();
 let q=Math.abs(Math.floor(seed))%2147483646+1;const rnd=()=>(q=q*48271%2147483647)/2147483647;
 const far=R?R-1.5:76,want=!R?58:R<45?28:38,high=!R?8:R<45?3:6,list=[],boxes=[],quad=[0,1,2,3].map(()=>new T.Group());
 // 광장에서 걸어갈 수 있는 칸
 const old=route.grid,a=old.slice(),seen=new Uint8Array(a.length),at=(x,z)=>(Math.round(z)+120)*gridW+Math.round(x)+120,Q=[at(origin.x,origin.z)];seen[Q[0]]=1;
 for(let i=0;i<Q.length;i++)for(const d of [1,-1,gridW,-gridW]){const k=Q[i]+d;if(k>=0&&k<a.length&&!seen[k]&&!old[k]){seen[k]=1;Q.push(k)}}
 const add=(kind,x,y,z,ang,v)=>{
  const g=new T.Group();propInto(g,kind,v);const box=new T.Group();box.add(g);box.position.set(x,y,z);box.rotation.y=ang;quad[(x>plaza.x?1:0)+(z>plaza.z?2:0)].add(box);
  const [r,h]=PROP_R[kind];
  if(kind==='planter')rectWall(x,z,1.6,.46,ang,h);else circleWall(x,z,r,h);
  const b=boundaries[boundaries.length-1];b.tmp=true;b.y=y;boxes.push(b);list.push({kind,x,y,z,r})
 };
 const roomy=(x,z)=>{let n=0;for(let i=0;i<8;i++)if(!busyAt(x+1.4*Math.sin(i*PI/4),z+1.4*Math.cos(i*PI/4),.3))n++;return n};
 const lone=(x,z,d)=>!list.some(p=>flatDist(x,z,p.x,p.z)<d)&&!pois.some(p=>flatDist(x,z,p.x,p.z)<2.7)&&!folkSpots.some(f=>flatDist(x,z,f.x,f.z)<2);
 const kinds=['barrel','crate','pot','crates','barrel','planter','crate','pot'];
 for(let i=0,n=0;i<9000&&n<want;i++){
  const A=rnd()*TAU,D=Math.sqrt(rnd())*far,kind=kinds[n%8],rr=kind==='planter'?.26:PROP_R[kind][0];
  let x=plaza.x+Math.sin(A)*D,z=plaza.z+Math.cos(A)*D,ang=rnd()*TAU;
  if(D<6.5||x*x+z*z>112*112||!seen[at(x,z)]||busyAt(x,z,.74)||wetAt(x,z,1)||!lone(x,z,n%3?2.3:1.35))continue;
  if(onRoad(x,z,.35)&&!onRoad(x,z,.35,true))continue;   // 집 문 앞 길은 비워 둬요
  const b=(cells.get(Math.floor(x/8)*1000+Math.floor(z/8))||[]).find(b=>!b.overhang&&!b.tmp&&b.h>.9&&inWall(b,x,z,1.3));
  if(b&&!b.r){   // 벽에 붙여 놓기
   const u=x-b.x,v=z-b.z,P=b.c*u-b.s*v,S=b.s*u+b.c*v,side=Math.abs(P)-b.w>Math.abs(S)-b.d,p=side?Math.sign(P)*(b.w+rr+.06):P,s=side?S:Math.sign(S)*(b.d+rr+.06);
   x=b.x+b.c*p+b.s*s;z=b.z-b.s*p+b.c*s;ang=b.a+(side?PI/2:0)+(kind==='planter'?0:(rnd()-.5)*.7);
   if(obstruction(x,z,rr-.03)||!lone(x,z,1.3))continue
  }else if(!b&&!(onRoad(x,z,1)&&!onRoad(x,z,.1)))continue;   // 벽도 길가도 아니면 어색해요
  if(roomy(x,z)<4)continue;
  add(kind,x,groundY(x,z)-.025,z,ang,Math.floor(rnd()*4));n++
 }
 for(let i=0,n=0;i<6000&&n<high;i++){   // 지붕 · 가판대 위의 평평한 곳 (노을뜰은 사람마다 꾸민 모양이 달라서 빼요)
  const A=rnd()*TAU,D=Math.sqrt(rnd())*far,K=Math.floor(rnd()*3),v=Math.floor(rnd()*4),ang=rnd()*TAU,x=plaza.x+Math.sin(A)*D,z=plaza.z+Math.cos(A)*D,h=roofAt(x,z);
  if(h<groundY(x,z)+1.7||flatDist(x,z,-63,37)<17||wetAt(x,z)||!lone(x,z,4)||[[.5,0],[-.5,0],[0,.5],[0,-.5]].some(([u,v])=>Math.abs(roofAt(x+u,z+v)-h)>.2))continue;
  add(['crate','pot','barrel'][K],x,h,z,ang,v);n++
 }
 quad.forEach(g=>{scene.add(g);batch(g);g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.geometry.computeBoundingSphere()}})});
 for(const p of list)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=at(p.x+i,p.z+j);if(!a[k]&&busyAt(gx(k),gz(k),.425))a[k]=1}
 route.grid=a;shadowX=999;
 return {list,off(){
  quad.forEach(g=>{scene.remove(g);g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)o.geometry.dispose()})});
  const dead=new Set(boxes);for(const [k,L] of cells){const M=L.filter(b=>!dead.has(b));if(M.length!==L.length)cells.set(k,M)}
  for(let i=boundaries.length-1;i>=0;i--)if(dead.has(boundaries[i]))boundaries.splice(i,1);
  route.grid=old;shadowX=999
 }}
}
// 놀이를 시작할 때 설 자리: 가운데에서 r만큼 떨어진 빈자리 (광장에서 걸어갈 수 있는 곳만)
function freeSpot(cx,cz,r0,r1,rnd=Math.random){
 for(let i=0;i<90;i++){
  const a=rnd()*PI*2,r=r0+(r1-r0)*Math.sqrt(rnd()),x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;
  if(!busyAt(x,z,.6)&&findRoute(origin.x,origin.z,x,z).length)return {x,z}
 }
 return {x:origin.x,z:origin.z}
}
// 선생님 구경: 보이지 않는 채로 카메라를 따라다녀요 (둘레의 집 · 나무가 제때 나타나게)
function ghost(x,z){stopPath();airOff();x=clamp(x,-118,118);z=clamp(z,-118,118);pivot.position.set(x,groundY(x,z),z);P.x=x;P.z=z}
// 두 손가락을 벌리면 가까이 · 오므리면 멀리
function zoom(k){if(ctl.view){ctl.view=false;resize()}ctl.dist=clamp(ctl.dist*k,2.4,16)}
function spawnAt(x,z,yaw){positionAt(x,z,yaw,.25,8.4);camTick(.016)}
function errorScreen(e){ console.error(e); }

// 들어가기 전에 미리 준비: 셰이더 · 그림 · 모양을 로딩 중에 그래픽 카드에 올려 두면, 들어간 직후나 순간이동 때 멈칫하지 않아요.
// 로비가 같은 렌더러 · 카메라를 쓰고 있어서, 작은 그림에 한 장 그릴 때마다 원래대로 돌려놓고 로비에 차례를 넘겨요
async function warm(step,go,first){
 const rt=new T.WebGLRenderTarget(64,36,{format:T.RGBAFormat,encoding:T.sRGBEncoding,stencilBuffer:true});
 const shot=prep=>{
  const cp=camera.position.clone(),cq=camera.quaternion.clone(),old=renderer.getRenderTarget();let undo=null;
  enter();
  try{undo=prep();renderer.setRenderTarget(rt);renderer.render(scene,camera)}
  finally{renderer.setRenderTarget(old);if(undo)undo();leave();camera.position.copy(cp);camera.quaternion.copy(cq);camera.updateMatrixWorld(true)}
 };
 const all=[...VL.root.children],N=12,n=Math.ceil(all.length/N);
 try{
  shot(first);
  for(let i=0;i<n;i++){
   step((i+1)/(n+1));await new Promise(ok=>setTimeout(ok,0));if(!go())return;
   shot(()=>{
    const keep=[];
    all.forEach((g,j)=>{
     keep.push([g,g.visible,g.frustumCulled]);
     if((j/N|0)!==i){g.visible=false;return}
     g.traverse(o=>{if(o!==g)keep.push([o,o.visible,o.frustumCulled]);if(!o.isLight)o.visible=true;o.frustumCulled=false})
    });
    return ()=>keep.forEach(([o,v,f])=>{o.visible=v;o.frustumCulled=f})
   })
  }
 }finally{rt.dispose()}
 try{if(go())roofScan()}catch(e){console.error(e)}   // 점프 · 벽 타기용 지붕 높이도 미리
}

async function init(){
 makeScene();
 const pause=()=>new Promise(ok=>setTimeout(ok,0));
 const stage=(percent,msg)=>{ try{ if (gl.onPct) gl.onPct(percent,msg); }catch(e){} return pause(); };
 await stage(12,'나무와 바위, 들꽃을 준비하고 있어요.');
 await vlLoadNature();
 if(!VL.natOK)throw new Error('자연물 파일을 확인해 주세요. '+VL_NAT.filter(name=>!VL.nat[name]?.length).join(', '));
 await stage(38,'옛 마을의 정원에 나무를 심고 있어요.');
 shareNatureTextures();brush.palette();newLeaf();prepareLand();grove();buildVillage();VL.root.updateMatrixWorld(true);
 await stage(79,'골목과 다리를 잇고 있어요.');
 hillPortal();vlGlowBuild(VL.root);paintCurrent();meadow.plant();breeze.add();
 folkSpots.push(...Festival.spots());setupRoutes();
 const start=pois[0];
 positionAt(start.x,start.z,start.yaw,start.pitch,start.dist);
 brush.survey(scene);wire();changeRoom(0);
 await stage(100,'노을 마을에 도착했어요.');
 started=true;
 return {
  warm,scene,pois,doors:VL_DOORS.map(d=>({id:d.id,x:d.x,z:d.z})),
  enter,leave,tick,mini,drag,wheel,zoom,spawnAt,
  shade:()=>{shadowX=999},decoys,PROP_R,roofScan,roofAt,floorAt,jump:jumpNow,air:()=>leap,setBodies:L=>{bodies=L},disguise,DISGUISE,freeSpot,ghost,plaza,setBound:b=>{bound=b},
  pos:()=>pivot.position,yaw:()=>pivot.rotation.y,
  click:e=>walkHere(e),walkTo:(x,z)=>walkTo(x,z),
  openMap:()=>mapPanel(),toggleView,tour:()=>visitLookout(),scenery:()=>landscape(),home:()=>jump(pois[0]),
  spawn:name=>{const s=landing(pois.find(q=>q.name===name)||pois[0]);positionAt(s.x,s.z,s.yaw,s.pitch,s.dist);camTick(.016)},
  groundY,busyAt,routeOn:()=>route.path.length>0,stop:()=>{stopPath();stopInput()},
  villagers:folk=>{Festival.spawn(folk);Festival.wireQ()},near:()=>Festival.nearest(),quest:()=>Festival.journal(),fest:Festival,ico,
  modalOpen:()=>!pop.hidden,dismiss,view:()=>ctl.view,ctl,
  addRing:(x,z,r,c)=>{const m=ring(scene,x,groundY(x,z)+.07,z,r,.09,c);m.castShadow=false;return m}
 };
}
function ptLightQ(o){o.visible=settings.detail===2;VL.caveLamp=o;return o}

// Match the stock Three r128 fog (applied in output colour space) to the
// custom mountain, water and sky shaders that mix the fog in linear space.
function outputFog(c){
 const f=renderer.toneMappingExposure/.6;
 const r=f*c.r,g=f*c.g,b=f*c.b;
 const fit=v=>(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);
 const a=fit(.59719*r+.35458*g+.04823*b),d=fit(.076*r+.90834*g+.01566*b),e=fit(.0284*r+.13383*g+.83777*b);
 c.setRGB(clamp(1.60475*a-.53108*d-.07367*e,0,1),clamp(-.10208*a+1.10813*d-.00605*e,0,1),clamp(-.00327*a-.07276*d+1.07602*e,0,1)).convertLinearToSRGB();
}


return init();
}
})();
