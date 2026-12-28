// Temporary planning overlay. No geometry here is a source building.
import * as THREE from 'three';

export function addWorksite(group, site, height) {
  const x = site.x - 500, z = site.z - 400;
  const amber = '#ffae00', steel = '#172a43';
  function block(dx,y,dz,w,h,d,color,angle=0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
      new THREE.MeshBasicMaterial({color,toneMapped:false}));
    mesh.position.set(x+dx,y,z+dz);
    mesh.rotation.z=angle;
    group.add(mesh);
  }
  const r = Math.max(site.w,site.d)*.65+2;
  const top = height+12;
  // Alternating hoarding, twin mast, lattice, jib, cab, counterweight and hook.
  for (const sign of [-1,1]) for (let i=0;i<10;i++) {
    const u = r*((i+.5)/5-1), paint = i%2 ? amber : steel;
    block(u,1.7,sign*r,r/5,3,.65,paint);
    block(sign*r,1.7,u,.65,3,r/5,paint);
  }
  for (const offset of [-1,1]) block(-r+offset,top/2,0,.65,top,1,amber);
  for (let y=2;y<top;y+=4) block(-r,y,0,.42,4.4,.6,amber,Math.sign(Math.sin(y*.78))*.46);
  block(1,top,0,2*r+22,2,2,amber);
  block(-r-7,top-2,0,5,4,3,steel);
  block(-r,top+2,0,5,4,4,amber);
  block(-r,top+2,2.1,3,2,.3,steel);
  block(r+6,top-6,0,.48,12,.48,steel);
  block(r+6,top-13,0,3,3,3,amber);
  block(0,top+4,0,Math.hypot(2*r+10,7),.6,.6,steel,-Math.atan2(7,2*r+10));
}
