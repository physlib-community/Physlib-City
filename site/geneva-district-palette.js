// Art-only, PaperView-inspired subject families. No change to source taxonomy.
export const districtPalette=Object.freeze({
 ClassicalMechanics:'#ff7800',FluidDynamics:'#00bcdb',Optics:'#ffcb00',
 QuantumMechanics:'#0075ff',QuantumInformation:'#5756ff',CondensedMatter:'#0095aa',
 Relativity:'#963aff',SpaceAndTime:'#546bff',Cosmology:'#6e32ce',StringTheory:'#ee46d9',
 ClassicalFieldTheory:'#ff5738',Electromagnetism:'#ffac00',QFT:'#ff2279',LatticeQFT:'#ca225a',Particles:'#f53724',
 StatisticalMechanics:'#23c64b',Thermodynamics:'#93cf00',ProbabilisticTheory:'#00c69c'
});
export const districtAreas=Object.freeze(Object.keys(districtPalette));
export const DISTRICT_BLANKET_HZ=.9;
export function districtColor(area){return districtPalette[area]||null;}
export function districtPhase(id){let h=2166136261;for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);return (h>>>0)/4294967296;}
export function districtRows(buildings){return buildings.filter(t=>t.id&&t.complexId&&districtColor(t.area)&&!t.id.endsWith('::mathlib-station')).map(t=>({building:t,color:districtColor(t.area),phase:districtPhase(t.complexId),area:districtAreas.indexOf(t.area)}));}
export function districtMotionAllowed({available,paused,reduced,visible}){return !!available&&!paused&&!reduced&&!!visible;}
