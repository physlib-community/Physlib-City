import { planApiMap } from '../site/geneva-api-maps.js';
import { visibleComplex } from '../site/geneva-city-scope.js';

export function cityApi(p) {
  const {source, edges} = p.model;
  if (!/^[a-f0-9]{40}$/.test(source.revision) ||
      [p.layout.source.revision, p.contributor.revision, p.evidence?.revision ?? source.revision]
        .some(r => r !== source.revision)) throw Error('Inconsistent City API provenance');
  const modules = Object.entries(p.contributor.modules).map(([id,m]) => ({
    id, path:m.path, complex:p.contributor.owner[id] ?? null,
    imports:m.imports, activity:p.evidence?.activity?.[id] ?? null,
  }));
  const complexes = p.model.complexes.map(c => ({
    id:c.id, library:c.library, area:c.area, visible:visibleComplex(c),
    sourceLines:c.sourceLines, modules:c.moduleIds, basicModule:c.basicModule ?? null,
    roles:c.buildings.map(b => ({role:b.role, lines:b.lines, lexicalDeclarations:b.declarationIds.length})),
    mathlibImports:c.mathlib.map(m => m.target),
    dependencies:edges.filter(e => e.from===c.id).map(e => e.to),
    dependents:edges.filter(e => e.to===c.id).map(e => e.from),
  }));
  const districts = p.layout.boroughs.filter(visibleComplex).map(({area,library}) => {
    const rows = complexes.filter(c => c.area===area && c.library===library);
    return {area,library,complexes:rows.length,modules:rows.reduce((n,c)=>n+c.modules.length,0),
      sourceLines:rows.reduce((n,c)=>n+c.sourceLines,0)};
  });
  const maps = p.apiMaps.map(raw => {
    const m = planApiMap(raw,p);
    return {title:m.title,path:m.path,todoCount:m.todoCount,complexes:m.complexes.map(c=>c.id),
      unresolved:m.references.filter(r=>!r.module).map(r=>r.path),
      todos:m.sections.filter(s=>s.todoCount).map(({line,endLine,heading,todoCount,citations})=>
        ({line,endLine,heading,todoCount,citations}))};
  });
  const summary = {modules:modules.length,complexes:complexes.length,
    visibleComplexes:complexes.filter(c=>c.visible).length,districts:districts.length,
    complexEdges:edges.length, lexicalDeclarations:Object.keys(p.declarationRecords ?? {}).length,
    apiMaps:maps.length, explicitTodos:maps.reduce((n,m)=>n+m.todoCount,0)};
  return {version:1,source,summary,districts,complexes,modules,maps};
}
