import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, test} from 'node:test';
import {canThoCommunes} from '../web/can-tho-communes.js';

const matched = readFileSync('docs/production/baselines/T11/nguon.md', 'utf8')
  .split(/\r?\n/)
  .filter((line) => /^- (Phường|Xã) /.test(line));

describe('xã phường Cần Thơ', () => {
  test('khớp nguyên chữ và thứ tự nguồn', () => {
    assert.deepEqual(canThoCommunes, matched.map((line) => line.slice(2)));
  });

  test('31 dòng Phường và 72 dòng Xã', () => {
    assert.equal(matched.filter((line) => /^- Phường /.test(line)).length, 31);
    assert.equal(matched.filter((line) => /^- Xã /.test(line)).length, 72);
  });
});
