import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {residentBubble, residentLines} from '../web/npc-catalog.js';

const avoid = 'Cho tôi yên một lúc nhé.';

describe('bong bóng cư dân', () => {
  test('hit với điểm -3 và -8 trả câu tránh', () => {
    assert.equal(residentBubble('hit', -3), avoid);
    assert.equal(residentBubble('hit', -8), avoid);
  });

  test('tease với điểm -1 trả câu chọc', () => {
    assert.equal(residentBubble('tease', -1), 'Thôi nha, mình đang bận.');
    assert.equal(residentBubble('tease', -1), residentLines.tease);
  });

  test('greet với điểm 0 trả lời chúc', () => {
    assert.equal(residentBubble('greet', 0), 'Chúc bạn năm mới vui vẻ!');
    assert.equal(residentBubble('greet', 0), residentLines.greet);
  });

  test('score không phải số thì dùng residentLines, không câu tránh', () => {
    for (const score of ['-8', '-3', null, undefined, {}, true, false]) {
      assert.equal(residentBubble('hit', score), residentLines.hit);
      assert.equal(residentBubble('tease', score), residentLines.tease);
      assert.equal(residentBubble('greet', score), residentLines.greet);
      assert.notEqual(residentBubble('hit', score), avoid);
    }
  });
});
