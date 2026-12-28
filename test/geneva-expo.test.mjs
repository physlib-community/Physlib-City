import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { expoKit } from '../site/geneva-expo.js';
import { anchorShift } from '../site/geneva-navigation.js';
import { reservePlate } from '../site/geneva-city-labels.js';

test('expo skyline keeps source identity and reserves orbit rings for scenery', () => {
  const parts = [];
  const dress = expoKit(THREE, (...args) => parts.push(args), {
    box: new THREE.BoxGeometry(), drum: new THREE.CylinderGeometry(), needle: new THREE.ConeGeometry(),
  });
  for (const id of [undefined, 'source']) {
    for (let style = 0; style < 5; style++) {
      parts.length = 0;
      const tower = Object.freeze({id, style, role: id && style === 4 ? 'provisional' : '', w: 2, d: 4, h: 55});
      dress(tower);
      assert(parts.length > 0);
      assert.equal(parts.filter(p => p[1].isTorusGeometry || p[1].type === 'TorusGeometry').length,
        !id && style === 4 ? 2 : 0);
      for (const part of parts) {
        assert.equal(part[0], tower);
        assert(part.slice(3).every(Number.isFinite));
        assert(part.slice(6,9).every(v => v > 0));
        assert(part[6] <= 1.1 * tower.w && part[8] <= 1.1 * tower.d);
      }
    }
  }
});

test('pointer anchor stays fixed under map and rotated oblique zoom', () => {
  for (const city of [false,true]) for (const angle of [0,.65,-2]) {
    const {x,z} = anchorShift(86,-95,2,1,2,angle,city);
    const a = city ? angle : 0;
    assert(Math.abs(x*Math.cos(a)-z*Math.sin(a)-86)<1e-8);
    assert(Math.abs((x*Math.sin(a)+z*Math.cos(a))*(city ? Math.sin(Math.PI*.19) : 1)+95)<1e-8);
  }
});

test('plates avoid previously placed text, cropped edges and control rows', () => {
  const used = [];
  const place = (x,y) => reservePlate(used,x,y,90,20,320,640,100,80);
  assert(place(90,160));
  assert(!place(155,160));
  assert(!place(20,300));
  assert(!place(190,110));
  assert(!place(190,552));
  assert(place(220,160));
  assert.equal(used.length,2);
});
