import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {districtScene, environmentRow} from '../web/district-art.js';
import {cultivationKind} from '../web/field-art.js';
import {houseConstruction} from '../web/house-art.js';
import {villageScene} from '../web/village-scenes.js';
import {floraProp, regionForFamily} from '../web/village-gouache.js';

const doorOffsets={
  stilt:.265,pavilion:.32,'coastal-house':.49,cottage:.56,stall:.51,'flower-shop':.54,gate:.5,shed:.32
};

describe('kết cấu nhà, cây và ruộng',()=>{
  test('đồng bằng Bắc Bộ có thửa lúa có bờ',()=>{
    const scene=districtScene(villageScene({province:'01',area:'plain'}),0);
    assert.equal(scene.key,'delta-plain');
    assert.equal(regionForFamily('delta-plain'),'delta');
    assert.equal(regionForFamily(scene.key),'delta');
    const kind=cultivationKind(environmentRow(scene.key),scene.layout.features);
    assert.equal(kind.kind,'rice-parcels');
    assert.equal(kind.bunds,true);
    assert.equal(kind.quilt,false);
  });

  test('Cần Thơ là vườn sông nước, không phải chăn dải ngang',()=>{
    const scene=districtScene(villageScene({province:'92',area:'plain'}),0);
    assert.equal(scene.key,'mekong-plain');
    const kind=cultivationKind(environmentRow(scene.key),scene.layout.features);
    assert.equal(kind.kind,'mekong-garden');
    assert.equal(kind.bunds,true);
    assert.equal(kind.quilt,false);
    assert.notEqual(kind.kind,'rice-parcels');
  });

  test('Tây Nguyên dùng sàn cao, đồng bằng Bắc Bộ không dùng sàn đó',()=>{
    assert.equal(regionForFamily('highland-plain'),'highland');
    assert.equal(houseConstruction('highland'),'raised');
    assert.equal(houseConstruction(regionForFamily('highland-plain')),'raised');
    assert.equal(houseConstruction('delta'),'plinth');
    assert.notEqual(houseConstruction(regionForFamily('delta-plain')),'raised');
  });

  test('thông không tán tròn, dừa có tàu lá, tỏi không phải dừa',()=>{
    const pine=floraProp('pine',0,'highland');
    assert.equal(pine,'pine');
    assert.notEqual(pine,'mango');
    assert.equal(floraProp('palm',0,'mekong'),'palms');
    const garlic=floraProp('garlic',0,'volcanic');
    assert.equal(garlic,'garlic');
    assert.notEqual(garlic,'palms');
  });

  test('cửa nhà và lối vào sân phơi giữ nguyên số',()=>{
    const scene=districtScene(villageScene({province:'51',area:'plain'}),0);
    assert.deepEqual(scene.court.entrance,[46.1,83.3]);
    for(const building of scene.buildings){
      if(building.kind==='pile')continue;
      const door=doorOffsets[building.type]??.5;
      const expected=building.x+((building.flip?1-door:door)-.5)*building.w*1.02;
      assert.ok(Math.abs(building.doorX-expected)<1e-9,building.kind+' '+building.doorX);
    }
  });
});
