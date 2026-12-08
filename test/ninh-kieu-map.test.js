import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {provinces} from '../web/vietnam-catalog.js';
import {mapStand, mapZone, place, scenePercent, sceneStands, sceneZones, stands, zones} from '../web/ninh-kieu.js';

const percent={
  home:{x:9.0625,y:68.65517241379311},
  bicycle:{x:12.098214285714286,y:70.8103448275862},
  parking:{x:30.98214285714286,y:68.89655172413794},
  market:{x:55.580357142857146,y:64.39655172413794},
  pier:{x:86.07142857142857,y:56.03448275862069}
};

describe('tuyến Ninh Kiều sang phần trăm cảnh đang chơi',()=>{
  test('home ra đúng số đã tính',()=>{
    assert.deepEqual(stands.home,{x:10.15,d:-.78,radius:1.36,label:'Hiên nhà'});
    assert.deepEqual(scenePercent(stands.home.x,stands.home.d),percent.home);
  });

  test('market ra đúng số đã tính',()=>{
    assert.deepEqual(stands.market,{x:62.25,d:-3.25,radius:1.21,label:'Chợ hoa'});
    assert.deepEqual(scenePercent(stands.market.x,stands.market.d),percent.market);
  });

  test('pier ra đúng số đã tính',()=>{
    assert.deepEqual(stands.pier,{x:96.40,d:-8.10,radius:1.16,label:'Bến sông'});
    assert.deepEqual(scenePercent(stands.pier.x,stands.pier.d),percent.pier);
  });

  test('bicycle và parking ra đúng số đã tính',()=>{
    assert.deepEqual(scenePercent(stands.bicycle.x,stands.bicycle.d),percent.bicycle);
    assert.deepEqual(scenePercent(stands.parking.x,stands.parking.d),percent.parking);
    assert.equal(stands.bicycle.radius,1.33);
    assert.equal(stands.parking.radius,1.47);
  });

  test('bán kính stand giữ mét',()=>{
    assert.equal(stands.home.radius,1.36);
    assert.equal(stands.bicycle.radius,1.33);
    assert.equal(stands.parking.radius,1.47);
    assert.equal(stands.market.radius,1.21);
    assert.equal(stands.pier.radius,1.16);
    for(const key of Object.keys(stands))assert.equal(mapStand(stands[key]).radius,stands[key].radius);
    assert.equal(sceneStands.home.radius,1.36);
    assert.equal(sceneStands.pier.radius,1.16);
  });

  test('không trùng tên với key cai-rang',()=>{
    const canTho=provinces.find(province=>province.code==='92');
    assert.equal(canTho.place.key,'cai-rang');
    assert.equal(canTho.place.name,'Chợ nổi Cái Răng');
    assert.equal(place.province,'92');
    assert.equal(place.key,'ninh-kieu');
    assert.notEqual(place.key,canTho.place.key);
    assert.notEqual(place.name,canTho.place.name);
    for(const key of [...Object.keys(stands),...Object.keys(zones)])assert.notEqual(key,'cai-rang');
  });

  test('vùng bến đổi hai góc bằng cùng công thức',()=>{
    const mapped=mapZone(zones.pier);
    assert.deepEqual(mapped,sceneZones.pier);
    assert.deepEqual(mapped.x,[scenePercent(92.45,-9.55).x,scenePercent(100.05,-7.40).x]);
    assert.deepEqual(mapped.y,[scenePercent(92.45,-9.55).y,scenePercent(100.05,-7.40).y]);
    assert.equal(mapped.label,'Bến sông');
  });
});
