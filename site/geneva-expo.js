// Original World's Fair architecture. All parts use the renderer's instancing,
// picking and district filters. Civic landmarks never receive source IDs.
export function expoKit(THREE, part, { box, drum, needle, ivory, glass, metal, glow }) {
  const lens = new THREE.SphereGeometry(.5, 12, 6);
  const orbit = new THREE.TorusGeometry(.46, .033, 5, 24);
  const skirt = new THREE.CylinderGeometry(.49, .21, 1, 20);
  const enamel = new THREE.MeshStandardMaterial({
    color: '#1f4da3', emissive: '#0f2547', metalness: .24, roughness: .35,
  });
  const edge = new THREE.MeshBasicMaterial({ color: '#9ccbf9', toneMapped: false });
  return function dress(t, facade) {
    const { w, d, h } = t;
    const level = (shape, finish, y, width, height, depth = width) =>
      part(t, shape, finish, 0, y, 0, w * width, height, d * depth);
    if (!t.id && t.style === 3) {
      // A stack of cantilevered exhibition galleries.
      level(drum, glass, h*.43, .64, h*.86);
      for (const y of [.21,.42,.63,.84]) {
        level(skirt, enamel, h*y, 1, h*.08);
        level(drum, ivory, h*(y+.04), 1, .65);
      }
      level(lens, edge, h*.89, .7, h*.17);
      return true;
    }
    if (!t.id && t.style === 4) {
      // A tapered mast with a cantilevered observatory and crossed orbital rings.
      level(lens, ivory, h*.055, 1, h*.1);
      level(skirt, ivory, h*.32, .45, h*.64);
      level(drum, enamel, h*.42, .19, h*.84);
      level(skirt, ivory, h*.62, 1, h*.13);
      level(drum, glass, h*.72, .93, h*.08);
      level(lens, ivory, h*.77, 1.06, h*.075);
      level(drum, edge, h*.68, 1, .5);
      level(needle, metal, h*.88, .11, h*.25);
      level(lens, glow, h*.91, .12, w*.12);
      for (const tilt of [-.68, .68])
        part(t, orbit, edge, 0, h*.91, 0, w*.64, Math.min(w*.64,h*.22), d*.64, tilt);
      return true;
    }
    // A low entrance canopy and recessed blue lobby join the towers to the
    // pavement. Both stay inside the allocated cell and leave Basic visible.
    if (t.id && h > 12) {
      const base = t.style === 2 || t.style === 4 ? drum : box;
      level(base, enamel, 2.8, 1, 1.6);
      level(base, ivory, 3.65, 1.09, .24);
    }
    if (t.role === 'provisional') {
      // Unclassified stacks retain an open exoskeleton and no role signature.
      level(drum, facade, h*.5, .85, h*.97);
      for (const sign of [-1,1])
        part(t,box,ivory,sign*w*.42,h*.5,0,w*.085,h,d*.32);
      for (const y of [.2,.5,.8]) level(drum, enamel, y*h, .96, .65);
      level(lens, ivory, h*.97, 1, h*.06);
      return true;
    }
    if (t.style === 2) {
      // Three projecting decks above the three luminous interface bands.
      level(drum, facade, h*.48, .94, h*.92);
      for (const y of [.29,.57,.85]) level(lens, ivory, h*y, 1.1, Math.min(.85,h*.04));
      level(skirt, enamel, h*.94, 1, h*.08);
      level(lens, edge, h*.99, .98, h*.055);
      level(needle, ivory, h*1.10, .24, h*.23);
      return true;
    }
    // Keep imported walls, their UVs and the matching map outlines.
    if (t.style === 3) {
      for (const y of [.34,.65]) level(box, ivory, h*y+1, .93, .48);
      level(lens, edge, h+1, .85, .76);
    } else if (t.style === 1) {
      level(box, enamel, h+.45, 1, 1.1);
      level(box, ivory, h+1.1, 1.06, .38);
    } else if (t.style === 0) {
      for (const sign of [-1,1])
        part(t,box,ivory,sign*w*.46,h*.52,0,w*.08,h*.95,d*.54);
      level(box, edge, h+1, .87, .4);
    }
    return false;
  };
}
