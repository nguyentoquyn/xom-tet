import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, test} from 'node:test';
import {adultHeight, avatarArtHeight, avatarCrown, avatarSoles} from '../web/world-scale.js';

const pxPerMeter = 54;
const wideView = 0.84;
const readHeight = avatarSoles - avatarCrown;
const painter = readFileSync(new URL('../web/walker-art.js', import.meta.url), 'utf8');

function faceY(localY, bodyY) {
  return (localY - 16) * 1.12 + 16 + bodyY;
}
function shoeBottom(y0, control, y1) {
  const t = (y0 - control) / (y1 - 2 * control + y0);
  const u = 1 - t;
  return u * u * y0 + 2 * u * t * control + t * t * y1;
}
function screenError(artDelta, body) {
  return Math.abs(artDelta) * adultHeight(body) * pxPerMeter * wideView / readHeight;
}

describe('cạnh người ở thước 1080p', () => {
  test('đế và đỉnh lệch dưới 2 px, không sửa người', () => {
    assert.equal(avatarArtHeight, 196);
    assert.equal(avatarSoles, 185);
    assert.equal(avatarCrown, 16);
    assert.equal(readHeight, 169);
    assert.match(painter, /177\.5\+behind/);
    assert.match(painter, /ay\+8/);
    assert.match(painter, /ctx\.translate\(x,16\+y\);ctx\.scale\(w\*1\.22,1\.12\);ctx\.translate\(0,-16\)/);
    assert.match(painter, /bezierCurveTo\(-2\.1,14\.5/);

    const ankle = 177.5;
    const soleControl = ankle + 8;
    const soleCurve = ankle + shoeBottom(5.8, 8, 6.4);
    const femaleHair = faceY(14.5, 1.8);
    const femaleHat = faceY(14.6, 1.8);
    const maleHair = faceY(14.5, 0);
    const edges = {
      soleControl,
      soleCurve,
      femaleHair,
      femaleHat,
      maleHair,
      femaleScreen: screenError(soleControl - avatarSoles, 'female'),
      maleCrownScreen: screenError(maleHair - avatarCrown, 'male')
    };

    assert.ok(Math.abs(soleControl - avatarSoles) < 2, JSON.stringify(edges));
    assert.ok(Math.abs(soleCurve - avatarSoles) < 2, JSON.stringify(edges));
    assert.ok(Math.abs(femaleHair - avatarCrown) < 2, JSON.stringify(edges));
    assert.ok(Math.abs(femaleHat - avatarCrown) < 2, JSON.stringify(edges));
    assert.ok(Math.abs(maleHair - avatarCrown) < 2, JSON.stringify(edges));
    assert.ok(edges.femaleScreen < 2, JSON.stringify(edges));
    assert.ok(edges.maleCrownScreen < 2, JSON.stringify(edges));
    assert.ok(femaleHair > 16.1 && femaleHair < 16.2, JSON.stringify(edges));
    assert.ok(soleControl === 185.5, JSON.stringify(edges));
  });
});
