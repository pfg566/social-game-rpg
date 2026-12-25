// One coordinate system for ground, walking, water, the compass and vegetation.
const RADIUS=120, plaza={x:-42,z:6}, origin={x:-42,z:17.9};
const heading=(x,z)=>Math.atan2(x,z);
const flatDist=(x,z,u,v)=>Math.hypot(x-u,z-v);
const smooth=(x,a,b)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const riverZ=x=>63+3.35*Math.cos(x*.065)+1.8*Math.sin(x*.119);
const riverW=x=>5.38+5.12*Math.exp(-((x-24)**2/460))+1.41*Math.sin(x*.072)**2;
const riverEdge=(x,z)=>Math.abs(z-riverZ(x))-riverW(x);
const bridges=[-49,3,53];
const bridgeAt=(x,z)=>Math.abs(z-riverZ(x))<14&&bridges.some(v=>Math.abs(x-v)<=2.18);
function terrain(x,z){
 if(z>43){
  const d=riverEdge(x,z);
  return -2.45+2.45*smooth(d,-3.4,2.2)+smooth(z,83,106)*(2.1+1.9*Math.sin(.05*x));
 }
 const north=smooth(-z,39,68),east=smooth(x,62,89);
 return north*(7.8+smooth(-z,86,113)*(2.8+1.66*Math.cos(.09*x)))+east*(1-north)*(1-smooth(z,33,43))*(3.7+1.37*Math.cos(.063*z));
}
function groundY(x,z){
 if(bridgeAt(x,z)){const s=clamp((z-riverZ(bridges.find(v=>Math.abs(x-v)<=2.18)))/14,-1,1);return .04+1.58*(1-s*s)}
 return terrain(x,z)+.025;
}
const heightChannel=(i,s)=>Math.round(15*(4+terrain(((i%s+.5)/s-.5)*VL_MAP,((Math.floor(i/s)+.5)/s-.5)*VL_MAP)));
function rollingGround(){
 // Keep 1m samples along the winding banks. The flatter ground needs far fewer vertices.
 const xs=[],zs=[];for(let x=-142;x<=142;x+=2)xs.push(x);
 for(let z=-142;z<=142;z+=z>=46&&z<82?1:2)zs.push(z);
 const g=new T.PlaneGeometry(VL_MAP,VL_MAP,xs.length-1,zs.length-1),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)];
  p.setXYZ(i,x,-z,terrain(x,z));g.attributes.uv.setXY(i,x/VL_MAP+.5,.5-z/VL_MAP)
 }
 g.computeVertexNormals();return g;
}
const roads=[
 [4.3,[[-89,5],[-75,5],[-62,6],[-42,6],[-24,6],[-14,8],[-4,6]]],
 [4.2,[[-42,6],[-43,20],[-47,36],[-49,50],[-49,76],[-44,86],[-29,89],[3,85],[26,87],[51,79]]],
 [3.8,[[-63,6],[-65,-9],[-61,-22],[-50,-33],[-31,-35],[-13,-36],[12,-34],[23,-25],[25,-10]]],
 [3.6,[[-31,-35],[-38,-52],[-52,-63],[-65,-67],[-83,-59]]],
 [3.8,[[-2,-35],[-10,-48],[-8,-58],[0,-67],[10,-65],[25,-63],[45,-64],[66,-60],[75,-39],[76,-22],[72,0],[62,11],[49,10],[32,5],[15,0]]],
 [3.3,[[45,-64],[52,-79],[40,-90],[20,-95],[2,-91],[-23,-86],[-42,-83],[-56,-66]]],
 [3.7,[[10,0],[14,13],[11,27],[4,42],[3,52],[3,80],[5,98]]],
 [3.9,[[-76,38],[-61,43],[-49,45],[-32,45],[-10,48],[3,49],[24,45],[45,46],[55,43],[75,33],[84,10],[72,0]]],
 [3.6,[[47,10],[51,24],[53,46],[53,74],[51,80]]],
 [3.2,[[-87,6],[-85,27],[-76,38],[-64,45]]],
 [2.6,[[-21,-4],[-25,-20],[-31,-35]]],
 [2.6,[[-62,-19],[-74,-30],[-78,-48],[-67,-66]]],
 [2.8,[[51,24],[30,26],[14,21],[0,20],[-10,21],[-23,31],[-28,47]]],
 [2.5,[[13,-36],[28,-45],[48,-49],[68,-41]]],
 [2.6,[[-25,6],[-28,20],[-27,32]]],
 [2.6,[[46,5],[61,-5],[74,-24],[96,-26]]],
 [2.8,[[15,86],[22,77],[32,75],[40,85]]],
 [3.1,[[-41,-49],[-47,-53],[-51,-58],[-53,-63]]],
 [2.78,[[75,-23],[82,-24],[88,-23]]],
 [2.64,[[-17,47],[-12,48],[-10,52],[-10,55]]],
 [2.5,[[-85,-6],[-82,-20],[-66,-25]]]
].map(([w,arr])=>[w,new T.SplineCurve(arr.map(([x,z])=>new T.Vector2(x,z))).getPoints(arr.length*9).map(p=>[p.x,p.y])]);
const patches=[[-42,6,15.35],[-82,5,8.8],[0,-68,9],[-53,-65,7.3],[24,45,9.5],[-64,39,8.25],[7,86,7],[47,10,6.8],[74,-22,7]];
// Ground rectangles. The final two values describe roof colour and local occupation.
const streets=[
 [-58,0,1.36,8,7,0,'길손 여관'],[-58,13,1.74,9,6,4,'연금 공방'],[-53,-12,.29,7.6,6,2,'꽃집'],
 [-30,-13,-.48,7.7,5.9,1,''],[-68,14,-.39,8,6,0,'마구간'],[-75,-6,.26,8,6.6,2,'역전 우체국'],
 [-75,19,-1.9,7.3,6,3,''],[-74,32,-.33,8,6,4,''],[-63,-34,1.27,8,6.4,0,'제분소'],
 [-47,-22,-2.9,8,6.6,4,''],[-35,-27,-2.9,8,6.2,3,''],[-14,-27,-2.97,8.9,6.7,2,''],
 [-58,-76,.12,8.7,6.5,0,'농장'],[-28,-76,.8,8.3,6.6,3,''],[23,-76,-.27,8,6,1,'별지기 집'],
 [33,36,-.17,8.8,6.9,0,'항구 식당'],[18,35,.16,9.5,6.6,2,'무역 조합'],[-8,39,.45,7.5,6,1,''],
 [-27,84,.24,8.3,6,2,'낚시꾼의 집'],[-9,80,.07,8,5.9,0,'조선소'],[23,94,-2.7,8,6,1,''],
 [42,18,2.9,8.6,6.2,2,'빵집'],[63,22,3.58,8,6.5,4,''],[54,0,.02,7,6.6,0,'가죽 공방'],
 [83,-11,-1.8,8.5,6,3,'숲지기 집'],[86,-34,-.74,8.2,6.3,2,''],[66,-29,.9,7.8,6,1,'']
];
const extraLamps=[],boundaries=[],cells=new Map(),lots=[],zones=[],updates=[],markerList=[];
const fixedPlots=[[-42,-10,15,8,0],[0,-79,22,11,0],[-91,5,9,24,0],[-53,-67,7,7,0],[37,80,6,6,0],[-63,40,13,10,0],[-17,50,9,6,0],[92,-23,9,10,0]];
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
  const u=x-b.x,v=z-b.z;if(eye>b.h+b.y+.13)continue;
  if(b.r?(u*u+v*v<(b.r+pad)**2):Math.abs(b.c*u-b.s*v)<b.w+pad&&Math.abs(b.s*u+b.c*v)<b.d+pad)return true;
 }
 return false;
}
function busyAt(x,z,r=.316){
 return x*x+z*z>RADIUS**2||obstruction(x,z,r)||vlInPond(x,z,r+.1)||
  (z>44&&riverEdge(x,z)<1.47&&!bridgeAt(x,z));
}
function prepareLand(){
 for(const H of VL_HOUSES)rectWall(H.x,H.z,H.w+.32,H.d+.88,H.r,9);
 circleWall(11.45,-17,2.12,12);
 for(const [x,z,a,w,d] of streets){
  rectWall(x,z,w+.06,d+.58,a,9);
  lots.push([x,z,w,d,a]);
  const X=x+Math.sin(a)*d/2,Z=z+Math.cos(a)*d/2;
  const [u,v]=closestLane(X,Z);
  if(Math.hypot(u-X,v-Z)<11)roads.push([1.9,[[X,Z],[u,v]]]);
 }
 for(const l of fixedPlots){lots.push(l);rectWall(...l,15)}
 for(const x of bridges){
  const z=riverZ(x);
  for(const s of [-1,1])rectWall(x+2.44*s,z,.24,27.92,0,1.41);
 }
 circleWall(-42,6,2.33,3.65);
 for(const x of [-1,1])circleWall(-42+x*11,6,1.01,3.7);
 rectWall(-98,0,3,158,0,8);
}
function closestLane(x,z){
 let D=Infinity,p=[x,z];
 for(const [,pts] of roads)if(pts.length>2)for(const q of pts){let d=(x-q[0])**2+(z-q[1])**2;if(d<D){p=q;D=d}}
 return p;
}
function roadMask(g,S,vegetation){
 g.save();g.translate(S/2,S/2);g.scale(S/VL_MAP,S/VL_MAP);g.lineJoin=g.lineCap='round';
 g.filter='none';const col=vegetation?'#000':'#fff';
 for(const [w,points] of roads){
  g.globalAlpha=.38;path(g,points,col,w+1.24);
  g.globalAlpha=.95;path(g,points,col,w-.18);
 }
 g.globalAlpha=1;
 for(const [x,z,r] of patches)disc(g,x,z,r,col);
 for(const [x,z,w,d,a] of lots){
  g.save();g.translate(x,z);g.rotate(-a);g.fillStyle=col;g.fillRect(-w/2-.38,-d/2-.4,w+.76,d+1.14);g.restore()
 }
 const edge=Array.from({length:285},(_,i)=>i-142);
 path(g,[...edge.map(x=>[x,riverZ(x)-riverW(x)-1.3]),...edge.reverse().map(x=>[x,riverZ(x)+riverW(x)+1.3])],col,0,true);
 for(const x of bridges)path(g,[[x,riverZ(x)-14],[x,riverZ(x)+14]],col,5.1);
 g.restore();
}
function maskValley(canvas,s){roadMask(canvas.getContext('2d'),s,true)}
function drawValley(cR,cB,s){
 roadMask(cR.getContext('2d'),s,false);
 const g=cB.getContext('2d');g.save();g.translate(s/2,s/2);g.scale(s/VL_MAP,s/VL_MAP);
 for(const [x,z,scale,col] of forest)if(col!=='gr')disc(g,x,z,3.7*scale,'#ffffffbe');
 g.restore();
}
function newReserve(x,z,pad){
 return (x>-54&&x<-36&&z<-37&&z>-61)||obstruction(x,z,pad)||patches.some(([u,v,r])=>(u-x)**2+(v-z)**2<(r+pad)**2)||riverEdge(x,z)<pad+1.5;
}

const forest=[],nature=new Map();
function onRoad(x,z,pad){
 if(vlPolyD(VL_PATHP,x,z)<pad+2.4||vlPolyD(VL_SIDEP,x,z)<pad+1.35)return true;
 for(const [w,points] of roads){
  const r=(w*.5+pad)**2;
  for(let j=1;j<points.length;j++){
   const [X,Z]=points[j-1],u=points[j][0]-X,v=points[j][1]-Z;
   const k=clamp(((x-X)*u+(z-Z)*v)/(u*u+v*v||1),0,1);
   if((X+k*u-x)**2+(Z+k*v-z)**2<r)return true;
  }
 }
 return false;
}
function plant(kind,x,z,s,ry=between(-PI,PI),c,y=terrain(x,z)){
 if(!nature.has(kind))nature.set(kind,[]);
 nature.get(kind).push({x,z,y,s,ry,c});
}
function grove(){
 seed=945;
 for(let i=0;i<1700;i++){
  const a=2.4*i,r=i<120?between(122,142):between(36,121),x=Math.sin(a)*r,z=Math.cos(a)*r;
  if(r<122&&newReserve(x,z,2.8)||riverEdge(x,z)<2.5||Math.abs(x+98)<3)continue;
  if(r<122&&onRoad(x,z,1.85))continue;
  if(x<-27&&x>-74&&z<-54&&z>-83||x>-61&&x<-25&&z>-24&&z<31||x<39&&x>-38&&z>42&&z<90)continue;
  if(forest.some(([X,Z])=>(x-X)**2+(z-Z)**2<(r>118?15:26)))continue;
  if(r<118&&x<36&&z>-28&&z<28&&x>-45)continue;
  if(r<116&&forest.length>287)continue;
  forest.push([x,z,between(.82,r<117?1.39:1.92),choose(['au','au','gr','yl','rd','gr']),z<-56||x>68?rand()<.68:rand()<.21])
 }
 for(const t of [[-55,18,.94,'au'],[-31,16,1.15,'yl'],[-55,-6,1,'rd'],[-57,25,1.19,'yl'],[-19,-47,1.23,'yl'],[14,-59,1.25,'au'],[-41,32,1.1,'rd'],[-57,35,1.14,'au'],[9,43,.99,'yl'],[-34,38,1.06,'yl'],[-33,53,.93,'gr'],[-3,44,1.12,'au']])forest.push(t);
 // Keep the approach to the farm, the original portal and the gate clear.
 for(let i=forest.length-1;i>=0;i--){
  const [x,z]=forest[i];
  if((x>-56&&x<-32&&z>-76&&z<-36)||(Math.hypot(x-43.4,z+29.4)<8.4)||
     (x>56&&x<86&&Math.abs(z+23)<4.2))forest.splice(i,1);
 }
 for(const [x,z,s,col,pine] of forest){
  const rim=x*x+z*z>RADIUS**2;
  const kind=pine?choose(['Pine_1','Pine_2','Pine_4']):choose(['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_5','TwistedTree_1','TwistedTree_3']);
  plant(kind,x,z,s*(kind.startsWith('Twisted')?.64:1),between(0,6.28),vlTint(col));
  if(!rim){
   circleWall(x,z,.59*s,4.3*s);VL_AO.push({x,z,r:2.35*s,k:.65});
   for(let k=0;k<3;k++){
    const u=x+2*Math.sin(k*2.44),v=z+2*Math.cos(k*2.44);
    if(!obstruction(u,v,.65)&&riverEdge(u,v)>1.8)plant(choose(['Fern_1','Bush_Common','Bush_Common_Flowers','Plant_7','Mushroom_Common']),u,v,choose([.39,.51,.63]));
   }
  }
 }
}
function addFlora(){
 for(let j=0;j<4400;j++){
  const a=rand()*TAU,r=between(41,121),x=r*Math.cos(a),z=r*Math.sin(a);
  if(vlGrassAt(x,z)<.65||busyAt(x,z,.22))continue;
  const n=choose(['Grass_Common_Tall','Grass_Wispy_Short','Grass_Wispy_Tall','Clover_2','Flower_3_Group','Flower_4_Group','Grass_Common_Short','Plant_7_Big','Pebble_Round_1']);
  plant(n,x,z,n.startsWith('Pebble')?.32:between(.22,.5))
 }
 for(const [k,pos] of nature)vlInst(k,pos);
 VL_TREES.push(...forest.filter(t=>!t[4]&&t[0]**2+t[1]**2<14400));
}
function withinRange(x,z,r,rad){
 const d=ctl.view?102:settings.detail===2?96:settings.detail===1?74:52;
 const lim=ctl.view?d:r.qk==='small'?d*.48:d;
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
 createBuildings();waterfront();countryside();seasonal();addFlora();
}

