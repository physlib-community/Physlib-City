import test from 'node:test';
import assert from 'node:assert/strict';
import { cityApi } from '../scripts/city-api.mjs';

test('metrics preserve directions, source-only rows and explicit TODOs', () => {
  const source = {revision:'a'.repeat(40)};
  const row = {area:'Optics',library:'Physlib',buildings:[],moduleIds:[],mathlib:[],sourceLines:10};
  const p = {
    model:{source,complexes:[{...row,id:'A'},{...row,id:'B',area:'SharedFoundations'}],
      edges:[{from:'A',to:'B'}]},
    contributor:{...source,modules:{},maps:[],owner:{}},
    layout:{source,boroughs:[row]},
    apiMaps:[{path:'map',references:[],sections:[],related:[],todoCount:2}],
  };
  const api = cityApi(p);
  assert.equal(api.summary.visibleComplexes,1);
  assert.equal(api.summary.explicitTodos,2);
  assert.deepEqual(api.complexes[0].dependencies,['B']);
  assert.deepEqual(api.complexes[1].dependents,['A']);
  p.contributor.revision='b'.repeat(40);
  assert.throws(()=>cityApi(p),/provenance/);
});
