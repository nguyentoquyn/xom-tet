import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {rhythmSound, stepSound, surfaceFor} from '../web/footstep-surface.js';

const deck={
  layout:{stream:{crossX:50,crossY:70,halfDeck:3,halfLength:6}}
};
const board={
  layout:{main:'boardwalk'},
  walkways:[[0,70],[100,70]]
};

describe('bước theo bề mặt', () => {
  test('đất khác gỗ', () => {
    assert.equal(surfaceFor({x:10,y:10}, deck, 'clear'), 'dirt');
    assert.equal(surfaceFor({x:50,y:70}, deck, 'clear'), 'wood');
    assert.equal(surfaceFor({x:1,y:1}, null, 'clear'), 'dirt');
    const dirt=stepSound('dirt');
    const wood=stepSound('wood');
    assert.notDeepEqual(dirt, wood);
    assert.notEqual(dirt.frequency, wood.frequency);
    assert.notEqual(dirt.duration, wood.duration);
    assert.notEqual(dirt.type, wood.type);
    assert.equal(wood.type, 'square');
    assert.equal(dirt.type, 'triangle');
  });

  test('mưa ra nhánh ướt', () => {
    assert.equal(surfaceFor({x:10,y:10}, {}, 'rain'), 'wet');
    assert.equal(surfaceFor({x:50,y:70}, deck, 'rain'), 'wet');
    assert.equal(surfaceFor({x:40,y:70}, board, {weather:'rain'}), 'wet');
    const wet=stepSound('wet');
    assert.equal(wet.type, 'sine');
    assert.notDeepEqual(wet, stepSound('dirt'));
    assert.notDeepEqual(wet, stepSound('wood'));
  });

  test('nhịp không tạo âm khi reduced', () => {
    assert.deepEqual(rhythmSound(0.6, 0, 'dirt', false), stepSound('dirt'));
    assert.equal(rhythmSound(0.6, 0, 'dirt', true), null);
    assert.equal(rhythmSound(0.6, 0, 'wood', {matches:true}), null);
    assert.equal(rhythmSound(0.2, 0, 'dirt', false), null);
    assert.equal(rhythmSound(0.6, -1, 'wood', false), null);
    assert.equal(surfaceFor({x:50,y:70}, deck, 'clear'), 'wood');
  });

  test('gỗ chỉ khi scene khai sàn hoặc cầu', () => {
    assert.equal(surfaceFor({x:40,y:70}, board, 'clear'), 'wood');
    assert.equal(surfaceFor({x:40,y:90}, board, 'clear'), 'dirt');
    assert.equal(surfaceFor({x:40,y:70}, {layout:{main:'boardwalk'}}, 'clear'), 'dirt');
    assert.equal(surfaceFor({x:40,y:70}, {walkways:[[0,70],[100,70]]}, 'clear'), 'dirt');
    assert.equal(surfaceFor({x:90,y:70}, deck, 'clear'), 'dirt');
  });
});
