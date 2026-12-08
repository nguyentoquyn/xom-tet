import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {errandSuffix} from '../web/errand-label.js';

const holding=' · Đang cầm chậu cúc';

describe('nhãn việc cầm chậu', () => {
  test('pot có dấu cách trước dấu chấm', () => {
    assert.equal(errandSuffix('pot'), holding);
    assert.equal(holding.startsWith(' ·'), true);
    assert.equal(holding[0], ' ');
    assert.equal(holding[1], '·');
  });

  test('null, rỗng và chuỗi khác ra rỗng', () => {
    assert.equal(errandSuffix(null), '');
    assert.equal(errandSuffix(undefined), '');
    assert.equal(errandSuffix(''), '');
    assert.equal(errandSuffix('walk'), '');
    assert.equal(errandSuffix('POT'), '');
    assert.equal(errandSuffix('pot '), '');
    assert.equal(errandSuffix('flower'), '');
  });
});
