// Run against the staged Pages directory, including on pull requests.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const read = (name) => readFile('dist/site/' + name);
const html = (await read('index.html')).toString();
assert.equal(html, (await read('geneva-g1.html')).toString());
const repo = process.env.GITHUB_REPOSITORY || 'Sudo-RR/Physlib-knowledge-graph';
for (const suffix of [
  '',
  '/actions/workflows/elaborated-pilot.yml',
  '/issues/64',
  '/issues/65',
  '/blob/HEAD/docs/BACKLOG.md',
]) {
  assert(html.includes('href="https://github.com/' + repo + suffix + '"'), 'Missing City link ' + suffix);
}
for (const pattern of [
  /href="(geneva-g1\.([0-9a-f]{12})\.css)"/,
  /src="(assets\/geneva-g1-bundle\.([0-9a-f]{12})\.js)"/,
]) {
  const [, file, expected] = html.match(pattern) || [];
  assert(file, 'Missing fingerprinted asset');
  assert.equal(
    createHash('sha256')
      .update(await read(file))
      .digest('hex')
      .slice(0, 12),
    expected,
  );
}
for (const [file, original] of [
  ['licenses/three-mit.txt', 'node_modules/three/LICENSE'],
  ['licenses/apache-2.0.txt', 'LICENSE.txt'],
  ...[
    'physlib.svg',
    'fonts/geist-latin.woff2',
    'fonts/geist-mono-latin.woff2',
    'licenses/geist-OFL.txt',
    'licenses/synthcity-mit.txt',
    'licenses/aeroview-mit.txt',
    'licenses/kenney-modular-buildings.txt',
  ].map((file) => [file, 'site/assets/' + file]),
])
  assert.deepEqual(await read('assets/' + file), await readFile(original), file);
console.log('Verified packaged links, hashed assets, fonts and licences for ' + repo);

const api = JSON.parse(await read('api/v1/snapshot.json'));
assert.equal(api.version, 1);
assert.equal(api.source.revision, JSON.parse(await read('data/graph.json')).source.revision);
for (const key of ['summary','complexes','maps','modules','districts']) {
  const published = JSON.parse(await read('api/v1/'+key+'.json'));
  assert.deepEqual(published.source, api.source);
  assert.deepEqual(published[key], api[key]);
}
assert.equal(api.summary.visibleComplexes, api.districts.reduce((n,d)=>n+d.complexes,0));
assert.equal(api.summary.explicitTodos, api.maps.reduce((n,m)=>n+m.todoCount,0));
