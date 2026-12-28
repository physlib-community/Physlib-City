// Original civic rendering inspired by SynthCity ground/storefront layer.
// Instanced decorative scene: not mathematical nodes, no graph edges.
import {nightPaving,roadJunctions} from './geneva-night-terrain.js';
export function renderCivicFabric(THREE,scene,civic,facades,surfaces){
 const group=new THREE.Group();group.name='decorative civic infrastructure';scene.add(group);
 const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
 const asphalt=nightPaving('asphalt'),curb=mat('#7496b7'),mark=new THREE.MeshStandardMaterial({color:'#9eabb0',emissive:'#63777d',emissiveIntensity:.42}),roof=mat('#e9edf2'),stone=mat('#1f4da3'),garden=mat('#71bf54'),trunk=mat('#655e55'),leaf=[mat('#3cab55'),mat('#65c351'),mat('#a6d853')],metal=mat('#78838b',.45);
 const edge=new THREE.MeshStandardMaterial({color:'#a0a9a8',emissive:'#99c5ef',emissiveIntensity:.48,roughness:.7});
 const lit=new THREE.MeshStandardMaterial({color:'#ffb879',emissive:'#ff6a00',emissiveIntensity:.8});
 const box=new THREE.BoxGeometry(1,1,1),round=new THREE.CylinderGeometry(.5,.5,1,10),sphere=new THREE.IcosahedronGeometry(.5,1);
 const simpleRound=new THREE.CylinderGeometry(.5,.5,1,6),simpleSphere=new THREE.IcosahedronGeometry(.5,0),switchable=[];
 const batches=new Map(),dummy=new THREE.Object3D();
 function part(geo,m,x,y,z,w,h,d,angle=0){
  dummy.position.set(x-500,y,z-400);dummy.rotation.set(0,angle,0);dummy.scale.set(w,h,d);dummy.updateMatrix();const k=geo.uuid+'|'+m.uuid;
  if(!batches.has(k))batches.set(k,{geo,m,matrices:[]});batches.get(k).matrices.push(dummy.matrix.clone());
 }
 function line(a,b,width,y,m){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)return;part(box,m,(a[0]+b[0])/2,y,(a[1]+b[1])/2,width,.08,l+.3,Math.atan2(dx,dz));}
 // Every route segment shares its junction coordinates. Round caps avoid
 // small gaps at bends, and a thin pavement apron gives roads real edges.
 const joints=roadJunctions(civic.roads);
 for(const r of civic.roads){line(r.a,r.b,r.width+.70,.12,curb);line(r.a,r.b,r.width,.18,asphalt);
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],l=Math.hypot(dx,dz);if(l<4)continue;const nx=-dz/l,nz=dx/l,lerp=f=>[r.a[0]+dx*f,r.a[1]+dz*f];
  if(r.kind==='arterial'){const count=Math.max(1,Math.floor(l/9));for(let i=0;i<count;i++)line(lerp((i+.20)/count),lerp((i+.65)/count),.16,.25,mark);}
  for(const sign of [-1,1]){const offset=p=>[p[0]+nx*sign*(r.width/2+.15),p[1]+nz*sign*(r.width/2+.15)];line(offset(lerp(.13)),offset(lerp(.87)),.16,.24,edge);}
 }
 for(const {point:[x,z],width} of joints){part(round,curb,x,.12,z,width+.7,.08,width+.7);part(round,asphalt,x,.18,z,width,.08,width);}
 for(const t of civic.infill){const {x,z,w,d,h,angle,style}=t;
  part(box,stone,x,.3,z,w*1.02,.6,d*1.02,angle);
  const shell=style===2||style===4?round:box;
  part(shell,facades[style],x,h*.5+.4,z,w,h,d,angle);
  part(shell,edge,x,h*.72,z,w*1.04,.34,d*1.04,angle);
  part(shell,roof,x,h+.55,z,w*1.05,.38,d*1.05,angle);
  if(style===1||style===3)part(box,metal,x,h+1,z,w*.34,.65,d*.35,angle);
 }
 for(const q of civic.plazas){part(round,q.kind==='garden'?garden:stone,q.x,.22,q.z,q.r*1.95,.22,q.r*1.95);
  if(q.kind==='square'){part(round,metal,q.x,.65,q.z,q.r*.7,.8,q.r*.7);part(round,stone,q.x,1.3,q.z,q.r*.2,1.2,q.r*.2);}
 }
 for(let i=0;i<civic.trees.length;i++){const t=civic.trees[i];part(round,trunk,t.x,t.h*.29,t.z,.55,t.h*.58,.55);part(sphere,leaf[i%3],t.x,t.h*.72,t.z,t.r*1.85,t.h*.75,t.r*1.85);}
 // Buses and cars on alternating lanes, pedestrian crossings and stop poles.
 const paint=[mat('#ffad12'),mat('#e64138'),mat('#1684ed'),mat('#ffffff')],windowMat=mat('#10315c');
 let segment=0;
 for(const r of civic.roads){
  const [x,z]=r.a,dx=r.b[0]-x,dz=r.b[1]-z,len=Math.hypot(dx,dz);
  if(len<3.6||r.width<3||segment++%9!==0)continue;
  const angle=Math.atan2(dx,dz),lane=(segment%2?1:-1)*r.width*.22;
  const place=(g,m,u,v,y,w,h,d)=>part(g,m,x+(dx*u+dz*v)/len,y,z+(dz*u-dx*v)/len,w,h,d,angle);
  const bus=segment%5===0,size=bus?3.5:2.5;
  place(box,paint[segment%4],len*.53,lane,.86,1.45,1.18,size);
  place(box,windowMat,len*.53,lane,1.47,1.36,.64,size*.78);
  place(box,roof,len*.53,lane,1.85,1.42,.14,size*.8);
  if(bus){
   for(let j=-2;j<=2;j++)place(box,roof,.2,j*r.width*.16,.31,r.width*.09,.08,1.7);
   place(round,metal,len*.7,r.width*.56,1.8,.25,3.6,.25);
   place(box,paint[2],len*.7,r.width*.56,3.4,1.3,1,.3);
  }

 }
 // Sparse amber road markers on arterial centerlines: no new real light objects.
 // These are flush road markings, not poles or obstacles within traffic lanes.
 for(let i=0;i<civic.roads.length;i+=9){const r=civic.roads[i];if(r.kind!=='arterial')continue;const x=(r.a[0]+r.b[0])/2,z=(r.a[1]+r.b[1])/2;part(round,lit,x,.24,z,.38,.1,.38);}
 for(const {geo,m,matrices} of batches.values()){const mesh=new THREE.InstancedMesh(geo,m,matrices.length);matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.instanceMatrix.needsUpdate=true;group.add(mesh);if(geo===round||geo===sphere)switchable.push({mesh,full:geo,simple:geo===round?simpleRound:simpleSphere});}
 let detailed=true;
 return {group,setDetail(next){if(next===detailed)return;detailed=next;for(const {mesh,full,simple} of switchable){mesh.geometry=next?full:simple;mesh.boundingSphere=null;mesh.boundingBox=null;}}};
}
