const gridW=241,gridH=241,gx=i=>i%gridW-120,gz=i=>Math.floor(i/gridW)-120;
const route={path:[],grid:null,goal:null,mark:null},input=Object.create(null);
function setupRoutes(){
 const spots=[
 ['시계탑 광장',-42,17.9,0,.167,9.4],['옛 노을 마을',2,10,0,.34,8.9],['세계 탐험역',-77,5,PI/2,.145,11.3],
 ['별마루 도서관',0,-61,0,.082,15.1],['황금 들판',-49,-52,.22,-.09,14.8],['던전 입구',34,-20,-.78,.29,8],
 ['노을 나루',25,48,3.25,.161,8.1],['물레방앗간',-10.4,55.1,.86,.27,9.8],['우리 반 노을뜰',-63,50,0,.38,9.5],
 ['단풍숲 성문',77,-22,-1.495,.006,11.22],['등대 언덕',23,79,-1.63,.029,15.7],['무지개다리',3,60,4.48,.38,11.6],
 ['길손 여관',-48,1,1.43,.112,8.1],['남쪽 강변길',-39,82,-.55,.26,10]
 ];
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
 corners.push([gx(start),gz(start)]);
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
 if(point&&flatDist(x,z,pos.x,pos.z)<2.34){arrive(point);return}
 const list=findRoute(pos.x,pos.z,x,z);
 if(!list.length){toast('그곳까지 걸어갈 길이 없어요. 지도에서 장소를 골라 주세요.');return}
 route.goal=point;route.path=list;
 const end=list[list.length-1];route.mark.visible=true;route.mark.position.set(end[0],groundY(...end)+.06,end[1]);
 if(point)toast(point.name+'까지 걸어가는 중 · 이동 키로 취소');
}

function positionAt(x,z,a=0,pitch=.167,dist=9.4){
 stopPath();stopInput();
 if(busyAt(x,z)){x=origin.x;z=origin.z;a=0}
 place(leader,x,z,a+PI);
 for(const [o,side,gap] of [[buddy,1.43,.23],[fox,.69,1.03]]){
  const u=x+side*Math.cos(a)+gap*Math.sin(a),v=z-side*Math.sin(a)+gap*Math.cos(a);
  if(busyAt(u,v))place(o,x,z,PI+a);else place(o,u,v,PI+a);
 }
 const v=ctl.view;Object.assign(ctl,{yaw:a,pitch,dist,camD:dist,view:false});if(v)resize();
 P.x=x;P.z=z;renderer.shadowMap.needsUpdate=true;
}
function arrive(s){positionAt(s.x,s.z,s.yaw,s.pitch,s.dist);toast(s.name+'에 도착했어.')}
function jump(s){dismiss();arrive(s)}

function move(o,dx,dz,dt){
 const p=o.position,x0=p.x,z0=p.z,N=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.105));
 for(let j=0;j<N;j++){
  if(!busyAt(p.x+dx/N,p.z+dz/N)){p.x+=dx/N;p.z+=dz/N;continue}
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
  const k=dt*(keys.ShiftLeft||keys.ShiftRight||Math.hypot(ctl.stickX,ctl.stickY)>.86?7.48:3.32)/Math.max(1,L);
  return move(leader,(c*x+s*z)*k,(c*z-s*x)*k,dt);
 }
 if(route.path.length){
  const [X,Z]=route.path[0],dx=X-p.x,dz=Z-p.z,len=Math.hypot(dx,dz);
  if(!ctl.view&&!press){
   const angle=heading(-dx,-dz)-ctl.yaw;
   ctl.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*dt*3;
  }
  const k=Math.min(dt*6.82,len)/(len||1);
  const speed=move(leader,dx*k,dz*k,dt);
  if(len<dt*6.82+.015){
   route.path.shift();
   if(!route.path.length){
    const item=route.goal;stopPath();
    if(item&&flatDist(p.x,p.z,item.x,item.z)<2.45){arrive(item)}
   }
  }else if(speed<.01){stopPath();toast('길이 막혔어요. 지도에서 바로 이동할 수 있어요.')}
  return speed;
 }
 return 0;
}

const frustum=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere(new V(),1.87);
function camTick(dt){
 const {x,y,z}=leader.position;P.x=x;P.z=z;
 if(ctl.view){
  camera.position.set(x,y+51,z+19);
  camera.lookAt(x,y,z-4);
 }else{
  const a=ctl.yaw,b=ctl.pitch,dx=Math.sin(a)*Math.cos(b),dz=Math.cos(a)*Math.cos(b),dy=Math.sin(b);
  let d=ctl.dist;
  for(let k=.42;k<d;k+=.21){
   const u=x+k*dx,v=z+k*dz,h=y+1.23+dy*k;
   if(obstruction(u,v,.29,h)||terrain(u,v)>h-.26){d=Math.max(.46,k-.33);break}
  }
  ctl.camD=Math.min(d,ctl.camD+(d-ctl.camD)*(1-Math.exp(-7.1*dt)));
  const D=ctl.camD;
  camera.position.set(x+dx*D,y+1.23+dy*D,z+dz*D);
  camera.lookAt(x,y+1.23+D*.156,z);
 }
 camera.updateMatrixWorld(true);projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 frustum.setFromProjectionMatrix(projection);
 for(const o of students){
  bounds.center.copy(o.position);bounds.center.y+=1;
  o.visible=!!o.userData.active&&frustum.intersectsSphere(bounds)&&camera.position.distanceToSquared(bounds.center)<(ctl.view?101:[43,64,86][settings.detail])**2;
 }
 leader.visible=ctl.view||ctl.camD>.91;
}
function walkHere(e){
 const rc=new T.Raycaster();
 rc.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera);
 const pt=new V(),ray=rc.ray;
 for(let q=.6;q<=116;q+=.23){
  ray.at(q,pt);
  if(pt.y<groundY(pt.x,pt.z)){
   if(pt.x*pt.x+pt.z*pt.z<=14400)walkTo(pt.x,pt.z);
   return;
  }
 }
}

