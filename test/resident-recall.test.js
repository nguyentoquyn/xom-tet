import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {readFileSync} from 'node:fs';
import {districtScene} from '../web/district-art.js';
import {laneY} from '../web/district-layouts.js';
import {hamletBeds} from '../web/hamlet-paint.js';
import {villageScene} from '../web/village-scenes.js';
import {earlierResidentMemory, nextDayGreeting, yardMark, yardMarkPoints} from '../web/resident-recall.js';

const now = Date.parse('2026-12-08T10:00:00+07:00');
const tease = {caption:'Mai đã chọc ghẹo Cô Hạnh.', at:Date.parse('2026-12-07T15:00:00+07:00')};

describe('nhớ lại cư dân', () => {
  test('ngày hôm trước trả đúng mục', () => {
    assert.equal(earlierResidentMemory([tease], 'Cô Hạnh', now), tease);
  });

  test('kỷ niệm cùng ngày 2026-12-08 thì null', () => {
    const same = {caption:'Mai đã chọc ghẹo Cô Hạnh.', at:Date.parse('2026-12-08T09:00:00+07:00')};
    const afterMidnight = {caption:'Mai đã chọc ghẹo Cô Hạnh.', at:Date.parse('2026-12-07T17:30:00Z')};
    assert.equal(earlierResidentMemory([same], 'Cô Hạnh', now), null);
    assert.equal(earlierResidentMemory([afterMidnight], 'Cô Hạnh', now), null);
  });

  test('hai kỷ niệm ngày trước trả at muộn hơn', () => {
    const older = {caption:'Mai đã chào hỏi Cô Hạnh.', at:Date.parse('2026-12-06T08:00:00+07:00')};
    const later = {caption:'Mai đã xin lỗi Cô Hạnh.', at:Date.parse('2026-12-07T18:00:00+07:00')};
    const today = {caption:'Mai đã đánh Cô Hạnh.', at:Date.parse('2026-12-08T11:00:00+07:00')};
    assert.equal(earlierResidentMemory([older, later], 'Cô Hạnh', now), later);
    assert.equal(earlierResidentMemory([later, older, today], 'Cô Hạnh', now), later);
  });

  test('caption của Bác Phúc không trả khi hỏi Cô Hạnh', () => {
    const other = {caption:'Mai đã chào hỏi Bác Phúc.', at:Date.parse('2026-12-07T15:00:00+07:00')};
    assert.equal(earlierResidentMemory([other, tease], 'Bác Phúc', now), other);
    assert.equal(earlierResidentMemory([other], 'Cô Hạnh', now), null);
  });

  test('memories không phải mảng thì null', () => {
    assert.equal(earlierResidentMemory(null, 'Cô Hạnh', now), null);
    assert.equal(earlierResidentMemory(undefined, 'Cô Hạnh', now), null);
    assert.equal(earlierResidentMemory(tease, 'Cô Hạnh', now), null);
    assert.equal(earlierResidentMemory('Mai đã chọc ghẹo Cô Hạnh.', 'Cô Hạnh', now), null);
  });

  test('bỏ mục thiếu caption hoặc at không hữu hạn, và ngày sau now', () => {
    const future = {caption:'Mai đã chọc ghẹo Cô Hạnh.', at:Date.parse('2026-12-09T08:00:00+07:00')};
    const junk = [
      {caption:12, at:tease.at},
      {at:tease.at},
      {caption:'Mai đã chọc ghẹo Cô Hạnh.', at:'2026-12-07'},
      {caption:'Mai đã chọc ghẹo Cô Hạnh.', at:Number.NaN},
      {caption:'Mai đã chọc ghẹo Cô Hạnh.', at:Number.POSITIVE_INFINITY},
      future
    ];
    assert.equal(earlierResidentMemory(junk, 'Cô Hạnh', now), null);
    assert.equal(earlierResidentMemory([future, ...junk, tease], 'Cô Hạnh', now), tease);
  });

  test('ngày hôm trước đổi câu chào theo đúng động từ', () => {
    const greeting = 'Đang quét sân đấy. Mấy hôm nữa hoa mai trước ngõ nở vàng cả xóm.';
    const lines = [
      ['Mai đã chào hỏi Cô Hạnh.', 'Hôm qua bạn ghé chào. Hôm nay sân đã quét xong rồi.'],
      ['Mai đã xin lỗi Cô Hạnh.', 'Hôm qua bạn đã xin lỗi. Mình coi như xong.'],
      ['Mai đã chọc ghẹo Cô Hạnh.', 'Hôm qua bạn chọc hơi quá. Hôm nay nói chuyện vừa thôi.'],
      ['Mai đã đánh Cô Hạnh.', 'Hôm qua đau lắm. Hôm nay đứng xa một chút.']
    ];
    for (const [caption, line] of lines) {
      const memory = {caption, at:Date.parse('2026-12-07T15:00:00+07:00')};
      assert.equal(nextDayGreeting(earlierResidentMemory([memory], 'Cô Hạnh', now), greeting, now), line);
      assert.equal(line.includes('Hôm qua'), true);
    }
    const other = {caption:'Mai đã chào hỏi Bác Phúc.', at:Date.parse('2026-12-07T15:00:00+07:00')};
    assert.equal(nextDayGreeting(earlierResidentMemory([other], 'Cô Hạnh', now), greeting, now), greeting);
    const older = {caption:'Mai đã chào hỏi Cô Hạnh.', at:Date.parse('2026-12-06T08:00:00+07:00')};
    const later = {caption:'Mai đã xin lỗi Cô Hạnh.', at:Date.parse('2026-12-07T18:00:00+07:00')};
    assert.equal(nextDayGreeting(earlierResidentMemory([older, later], 'Cô Hạnh', now), greeting, now), lines[1][1]);
  });

  test('hai ngày trước đổi câu chào theo động từ và không nói hôm qua', () => {
    const greeting = 'Đang quét sân đấy. Mấy hôm nữa hoa mai trước ngõ nở vàng cả xóm.';
    const lines = [
      ['Mai đã chào hỏi Cô Hạnh.', 'Mấy hôm trước bạn ghé chào. Sân nhà vẫn vậy.'],
      ['Mai đã xin lỗi Cô Hạnh.', 'Lời xin lỗi mấy hôm trước mình nhận rồi.'],
      ['Mai đã chọc ghẹo Cô Hạnh.', 'Mấy hôm trước bạn chọc hơi quá. Lần này nói vừa thôi.'],
      ['Mai đã đánh Cô Hạnh.', 'Lần đánh mấy hôm trước còn nhớ. Đứng xa một chút.']
    ];
    const seen = new Set();
    for (const [caption, line] of lines) {
      const memory = {caption, at:Date.parse('2026-12-06T08:00:00+07:00')};
      const got = nextDayGreeting(earlierResidentMemory([memory], 'Cô Hạnh', now), greeting, now);
      assert.equal(got, line);
      assert.equal(got.includes('Hôm qua'), false);
      seen.add(got);
    }
    assert.equal(seen.size, lines.length);
  });

  test('cùng ngày hoặc không có kỷ niệm thì giữ câu chào', () => {
    const greeting = 'Đang quét sân đấy.';
    const same = {caption:'Mai đã chào hỏi Cô Hạnh.', at:Date.parse('2026-12-08T09:00:00+07:00')};
    const future = {caption:'Mai đã chào hỏi Cô Hạnh.', at:Date.parse('2026-12-09T08:00:00+07:00')};
    const other = {caption:'Mai đã chào hỏi Bác Phúc.', at:Date.parse('2026-12-06T08:00:00+07:00')};
    assert.equal(nextDayGreeting(earlierResidentMemory([same], 'Cô Hạnh', now), greeting, now), greeting);
    assert.equal(nextDayGreeting(earlierResidentMemory([future], 'Cô Hạnh', now), greeting, now), greeting);
    assert.equal(nextDayGreeting(earlierResidentMemory([other], 'Cô Hạnh', now), greeting, now), greeting);
    assert.equal(nextDayGreeting(earlierResidentMemory([], 'Cô Hạnh', now), greeting, now), greeting);
    assert.equal(nextDayGreeting(null, greeting, now), greeting);
    assert.equal(nextDayGreeting({caption:12}, greeting, now), greeting);
    assert.equal(nextDayGreeting({caption:'Mai đã nhìn Cô Hạnh.'}, greeting), 'Hôm qua mình còn nhớ chuyện đó.');
  });

  test('dấu sân của Cô Hạnh chỉ đến từ ngày lịch trước', () => {
    const expectKind = (day, caption, kind) => {
      const memory = {caption, at:Date.parse(day)};
      const mark = yardMark([memory], now);
      assert.equal(mark?.kind, kind);
      assert.equal(JSON.stringify(mark||'').includes('Hôm qua'), false);
    };
    expectKind('2026-12-06T08:00:00+07:00', 'Mai đã chào hỏi Cô Hạnh.', 'swept');
    expectKind('2026-12-07T15:00:00+07:00', 'Mai đã xin lỗi Cô Hạnh.', 'mai');
    expectKind('2026-12-06T08:00:00+07:00', 'Mai đã chọc ghẹo Cô Hạnh.', 'ruffle');
    expectKind('2026-12-07T18:00:00+07:00', 'Mai đã đánh Cô Hạnh.', 'shards');
    const older = {caption:'Mai đã chào hỏi Cô Hạnh.', at:Date.parse('2026-12-06T08:00:00+07:00')};
    const later = {caption:'Mai đã đánh Cô Hạnh.', at:Date.parse('2026-12-07T18:00:00+07:00')};
    assert.equal(yardMark([older, later], now).kind, 'shards');
    const same = {caption:'Mai đã chào hỏi Cô Hạnh.', at:Date.parse('2026-12-08T09:00:00+07:00')};
    const future = {caption:'Mai đã chào hỏi Cô Hạnh.', at:Date.parse('2026-12-09T08:00:00+07:00')};
    const other = {caption:'Mai đã chào hỏi Bác Phúc.', at:Date.parse('2026-12-06T08:00:00+07:00')};
    const unnamed = {caption:'Mai đã nhìn Cô Hạnh.', at:Date.parse('2026-12-06T08:00:00+07:00')};
    assert.equal(yardMark([same], now), null);
    assert.equal(yardMark([future], now), null);
    assert.equal(yardMark([other], now), null);
    assert.equal(yardMark([unnamed], now), null);
    assert.equal(yardMark([], now), null);
    const yard = [[19.9,57.6],[38.8,55.5],[44.9,61.8],[43.3,66.3],[21,67],[18.6,63]];
    const scene = districtScene(villageScene({province:'51', area:'plain'}), 0);
    const homeX = scene.plot.x-.75;
    const path = [[homeX-.7,laneY(scene.walkways,homeX)],[homeX-.24,scene.plot.y+5.4],[homeX,scene.plot.y+1.6]];
    for (const kind of ['swept','mai','ruffle','shards']) {
      for (const [x,y] of yardMarkPoints(kind)) {
        assert.equal(inside(yard,x,y), true, kind);
        assert.equal(hamletBeds.some(bed=>inside(bed,x,y)), false, kind);
        assert.equal(inside(scene.court.outline,x,y), false, kind);
        assert.ok(pathDistance(path,x,y)>0.8, kind+' '+pathDistance(path,x,y));
      }
    }
  });

  test('điểm từ −3 vẫn thắng câu ngày hôm sau ở modal', () => {
    const source = readFileSync(new URL('../web/app.js', import.meta.url), 'utf8');
    assert.match(source, /score<=-3\?'Cho tôi yên một lúc nhé\.':nextDayGreeting\(recalled,npc\.greeting,data\.now\)/);
  });
});

function pathDistance(path,x,y){
  let best=Infinity;
  for(let i=1;i<path.length;i++){
    const [ax,ay]=path[i-1],[bx,by]=path[i];
    const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1e-9;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2));
    best=Math.min(best,Math.hypot(x-(ax+t*dx),y-(ay+t*dy)));
  }
  return best;
}
function inside(poly,x,y){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi||0.00001)+xi)hit=!hit;
  }
  return hit;
}
