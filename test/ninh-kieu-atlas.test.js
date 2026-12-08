import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {provinces} from '../web/vietnam-catalog.js';
import {atlasPlaces} from '../web/territory.js';
import {tourismScene} from '../web/tourism-world.js';
import {sceneStands} from '../web/ninh-kieu.js';

const order=['home','bicycle','parking','market','pier'];
const labels=['Hiên nhà','Xe đạp','Gửi xe','Chợ hoa','Bến sông'];

describe('Ninh Kiều trong sổ bản đồ',()=>{
  test('tỉnh 92 vẫn có Cái Răng và thêm Ninh Kiều',()=>{
    const province=provinces.find(item=>item.code==='92');
    const places=atlasPlaces(province);
    assert.equal(province.place.key,'cai-rang');
    assert.equal(province.place.name,'Chợ nổi Cái Răng');
    assert.equal(places[0],province.place);
    assert.ok(places.some(place=>place.key==='cai-rang'));
    const ninh=places.find(place=>place.key==='ninh-kieu');
    assert.equal(ninh.name,'Phố hoa Ninh Kiều');
    assert.equal(provinces.filter(item=>item.place.key==='ninh-kieu'||(item.extras||[]).some(extra=>extra.key==='ninh-kieu')).map(item=>item.code).join(','),'92');
  });

  test('tourismScene Ninh Kiều trả năm điểm đứng',()=>{
    const province=provinces.find(item=>item.code==='92');
    const place=atlasPlaces(province).find(item=>item.key==='ninh-kieu');
    const stops=tourismScene(place).stops;
    assert.equal(stops.length,5);
    assert.deepEqual(stops.map(stop=>stop.id),order);
    assert.deepEqual(stops.map(stop=>stop.label),labels);
    for(const stop of stops){
      assert.equal(stop.x,sceneStands[stop.id].percent.x);
      assert.equal(stop.y,sceneStands[stop.id].percent.y);
      assert.equal(stop.label,sceneStands[stop.id].label);
    }
  });

  test('Cái Răng không lấy năm điểm của tuyến',()=>{
    const province=provinces.find(item=>item.code==='92');
    const place=atlasPlaces(province).find(item=>item.key==='cai-rang');
    assert.deepEqual(tourismScene(place).stops.map(stop=>stop.id),['visit','view']);
  });
});
