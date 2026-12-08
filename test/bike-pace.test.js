import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {paceScale, nextPace} from '../web/bike-pace.js';

describe('nhịp xe', () => {
  test('đi bộ ra 1', () => {
    assert.equal(paceScale(), 1);
    assert.equal(paceScale('walk'), 1);
    assert.equal(paceScale('foot'), 1);
  });

  test('xe ra 3.85/3.35', () => {
    assert.equal(paceScale('bike'), 3.85/3.35);
  });

  test('giá trị lạ ra 1', () => {
    assert.equal(paceScale('bicycle'), 1);
    assert.equal(paceScale('BIKE'), 1);
    assert.equal(paceScale('car'), 1);
    assert.equal(paceScale(''), 1);
    assert.equal(paceScale(null), 1);
    assert.equal(paceScale(3.85), 1);
  });

  test('xuống xe ra đi bộ', () => {
    assert.equal(nextPace('bike', 'dismount'), 'walk');
    assert.equal(nextPace('walk', 'dismount'), 'walk');
  });

  test('lên xe ra xe', () => {
    assert.equal(nextPace('walk', 'mount'), 'bike');
    assert.equal(nextPace('bike', 'mount'), 'bike');
  });

  test('động từ khác giữ mode', () => {
    assert.equal(nextPace('bike', 'coast'), 'bike');
    assert.equal(nextPace('walk', 'coast'), 'walk');
    assert.equal(nextPace('foot', 'pedal'), 'walk');
    assert.equal(nextPace(null, 'stay'), 'walk');
  });
});
