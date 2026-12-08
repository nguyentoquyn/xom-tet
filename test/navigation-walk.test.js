import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {worldClamp, walkableGround, createNavigation} from '../web/navigation.js';

const rectangle = [[[28, 38], [32, 38], [32, 42], [28, 42]]];

function samplesEvery(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const samples = [{x: a.x, y: a.y}];
  if (length === 0) return samples;
  const count = Math.ceil(length / 0.55);
  for (let i = 1; i <= count; i++) {
    const t = Math.min(1, (i * 0.55) / length);
    samples.push({x: a.x + dx * t, y: a.y + dy * t});
  }
  return samples;
}

describe('đi bộ né vật cản', () => {
  test('worldClamp kẹp vào sân', () => {
    assert.deepEqual(worldClamp(0, 0), {x: 4, y: 9});
    assert.deepEqual(worldClamp(200, 200), {x: 96, y: 93});
  });

  test('đất trống đi tới gần đích', () => {
    assert.equal(walkableGround([])(20, 40), true);
    const route = createNavigation([]).path({x: 10, y: 40}, {x: 50, y: 40});
    assert.ok(route.length > 0, JSON.stringify(route));
    const end = route.at(-1);
    assert.ok(end.x >= 49 && end.x <= 51, JSON.stringify(route));
  });

  test('đi vòng hình chữ nhật, mẫu 0,55 đều đi được', () => {
    const clear = walkableGround(rectangle);
    assert.equal(clear(30, 40), false);
    const route = createNavigation(rectangle).path({x: 20, y: 40}, {x: 45, y: 40});
    assert.ok(route.length > 0, JSON.stringify(route));
    const points = [{x: 20, y: 40}, ...route];
    for (let i = 0; i < points.length - 1; i++) {
      for (const sample of samplesEvery(points[i], points[i + 1])) {
        assert.equal(
          clear(sample.x, sample.y),
          true,
          JSON.stringify({route, sample})
        );
      }
    }
  });
});
