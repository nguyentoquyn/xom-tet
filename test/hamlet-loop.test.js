import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {districtScene} from '../web/district-art.js';
import {villageScene} from '../web/village-scenes.js';
import {createNavigation, walkableGround} from '../web/navigation.js';
import {outdoorHouse} from '../web/world-scenes.js';
import {hamletExtras,hamletPropSolids} from '../web/hamlet-paint.js';

function samplesEvery(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const samples = [{x:a.x, y:a.y}];
  if (length === 0) return samples;
  const count = Math.ceil(length / 0.55);
  for (let i = 1; i <= count; i++) {
    const t = Math.min(1, (i * 0.55) / length);
    samples.push({x:a.x + dx * t, y:a.y + dy * t});
  }
  return samples;
}

describe('người mới đi một vòng xóm ven ruộng', () => {
  test('nhà giai đoạn 0 không thêm khối, vòng sạp và sân không trả đường rỗng', () => {
    const scene = districtScene(villageScene({province:'51', area:'plain'}), 0);
    const home = outdoorHouse(scene, {plan:'rural', stage:0});
    assert.equal(scene.id, '51-plain-0');
    assert.equal(home.solid.length, 0);
    const obstacles = [...scene.solid, ...home.solid, ...hamletPropSolids(scene)];
    const clear = walkableGround(obstacles);
    const nav = createNavigation(obstacles);
    const stall = scene.buildings.find(item => item.kind === 'stall');
    const start = {x:31, y:74};
    const door = {x:stall.doorX, y:stall.y};
    const court = {x:scene.court.entrance[0], y:scene.court.entrance[1]};
    assert.equal(clear(start.x, start.y), true);
    assert.equal(clear(door.x, door.y), false);
    assert.equal(clear(15, 57.5), false);
    assert.equal(clear(court.x, court.y), true);
    for (const item of hamletExtras(scene)) {
      assert.equal(clear(item.x, item.y), false, item.kind + ' ' + item.x);
    }

    const stuck = [];
    const startToDoor = nav.path(start, door);
    const doorToCourt = nav.path(door, court);
    const courtToStart = nav.path(court, start);
    if (startToDoor.length === 0) stuck.push([start, door]);
    if (doorToCourt.length === 0) stuck.push([door, court]);
    if (courtToStart.length === 0) stuck.push([court, start]);
    assert.deepEqual(stuck, [], JSON.stringify({stuck, door, court}));

    const approach = startToDoor.at(-1);
    assert.ok(clear(approach.x, approach.y), JSON.stringify(approach));
    const chains = [
      [start, ...startToDoor],
      [approach, ...doorToCourt],
      [court, ...courtToStart]
    ];
    for (const points of chains) {
      for (let i = 0; i < points.length - 1; i++) {
        for (const sample of samplesEvery(points[i], points[i + 1])) {
          assert.equal(clear(sample.x, sample.y), true, JSON.stringify({points, sample, stuck}));
        }
      }
    }
    assert.deepEqual(courtToStart.at(-1), start);
  });
});
