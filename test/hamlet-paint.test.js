import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {districtScene} from '../web/district-art.js';
import {villageScene} from '../web/village-scenes.js';
import {hamletBeds,hamletExtras,hamletPropSolids,isPaintedHamlet,palmFrondTips,spriteCenter} from '../web/hamlet-paint.js';

const doorOffsets={
  stilt:.265,pavilion:.32,'coastal-house':.49,cottage:.56,stall:.51,'flower-shop':.54,gate:.5,shed:.32
};
const hamlet=()=>districtScene(villageScene({province:'51',area:'plain'}),0);

describe('xóm ven ruộng trên web',()=>{
  test('chỉ Quảng Ngãi, khu 0, mới dùng tranh',()=>{
    const scene=hamlet();
    assert.equal(scene.id,'51-plain-0');
    assert.equal(isPaintedHamlet(scene),true);
    assert.deepEqual(scene.court.entrance,[46.1,83.3]);
    assert.equal(isPaintedHamlet(districtScene(villageScene({province:'51',area:'plain'}),1)),false);
    assert.equal(isPaintedHamlet(districtScene(villageScene({province:'51',area:'plain'}),2)),false);
    assert.equal(districtScene(villageScene({province:'01',area:'plain'}),0).court,null);
  });

  test('cửa và khối va chạm không đổi',()=>{
    const scene=hamlet();
    const before=JSON.stringify(scene.solid);
    hamletExtras(scene);
    assert.equal(JSON.stringify(scene.solid),before);
    for(const building of scene.buildings){
      if(building.kind==='pile')continue;
      const door=doorOffsets[building.type]??.5;
      const expected=building.x+((building.flip?1-door:door)-.5)*building.w*1.02;
      assert.ok(Math.abs(building.doorX-expected)<1e-9,building.kind);
    }
  });

  test('cánh cửa trên tranh trùng điểm cửa',()=>{
    const doorX=42.5,drawW=8.2,fraction=.32;
    const open=spriteCenter(doorX,fraction,drawW,false);
    assert.ok(Math.abs(open+(fraction-.5)*drawW-doorX)<1e-9);
    const flipped=spriteCenter(doorX,fraction,drawW,true);
    assert.ok(Math.abs(flipped+((1-fraction)-.5)*drawW-doorX)<1e-9);
  });

  test('gà và lu không được thêm vào nhà',()=>{
    const scene=hamlet();
    const houses=scene.buildings.filter(building=>building.kind==='coastal-house'||building.kind==='cottage');
    const extras=hamletExtras(scene);
    assert.equal(extras.filter(item=>item.kind==='jar').length,houses.length);
    assert.equal(extras.some(item=>item.kind==='hen'),true);
    assert.equal(scene.buildings.some(item=>item.kind==='hen'),false);
  });

  test('hai luống gần bằng nhau và dừa không phủ sân gạch',()=>{
    const widths=hamletBeds.map(bed=>{
      const xs=bed.map(([x])=>x);
      return Math.max(...xs)-Math.min(...xs);
    });
    assert.ok(widths[0]>6.4&&widths[1]>6.4,JSON.stringify(widths));
    assert.ok(Math.abs(widths[0]-widths[1])<0.6,JSON.stringify(widths));
    const scene=hamlet();
    const south=scene.trees.find(tree=>tree.x>58&&tree.y>88);
    const tips=palmFrondTips({...south,kind:'tree'});
    for(const tip of tips){
      assert.equal(inside(scene.court.outline,tip.x,tip.y),false,JSON.stringify(tip));
    }
    const far=scene.trees.find(tree=>tree.y<50);
    const farTips=palmFrondTips({...far,kind:'tree'});
    const reach=Math.max(...farTips.map(tip=>Math.hypot(tip.x-far.x,tip.y-far.y)));
    assert.ok(reach>far.size,JSON.stringify({reach,size:far.size}));
  });
});

function inside(poly,x,y){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi||0.00001)+xi)hit=!hit;
  }
  return hit;
}
