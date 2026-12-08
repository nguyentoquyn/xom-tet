import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {sceneStands} from '../web/ninh-kieu.js';
import {ninhKieuMarks} from '../web/tourism-world.js';

const order=['home','bicycle','parking','market','pier'];

describe('vật đặt trên điểm đứng Ninh Kiều',()=>{
  test('năm id, market và pier có kind, tọa độ khớp sceneStands',()=>{
    const marks=ninhKieuMarks(sceneStands);
    assert.equal(marks.length,5);
    assert.deepEqual(marks.map(mark=>mark.id),order);
    const market=marks.find(mark=>mark.id==='market');
    const pier=marks.find(mark=>mark.id==='pier');
    assert.equal(market.kind,'roof');
    assert.equal(pier.kind,'boat');
    for(const mark of marks){
      assert.equal(mark.x,sceneStands[mark.id].percent.x);
      assert.equal(mark.y,sceneStands[mark.id].percent.y);
    }
  });
});
