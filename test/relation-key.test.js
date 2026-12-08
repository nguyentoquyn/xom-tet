import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {addPlayer, newRoom} from '../server/engine.js';
import {playerScope} from '../web/homestead.js';

// test/resident-gate.test.js: const relation = scope + '|' + npc với scope '51:plain', npc 'me-hanh'.
const relation = '51:plain|me-hanh';

describe('khóa quan hệ', () => {
  test('người chơi mới khu plain tỉnh 51 ra tiền tố máy chủ và khóa 51:plain|me-hanh', () => {
    const room = newRoom('AB2345');
    const player = addPlayer(room, 'secret', 'Mới', 10);
    const scope = playerScope(player);
    assert.equal(player.inside, false);
    assert.equal(player.section || 0, 0);
    assert.equal(scope, '51:plain', `playerScope người chơi mới là ${JSON.stringify(scope)}, không phải tiền tố '51:plain'`);
    assert.equal(scope + '|me-hanh', relation, `khóa là ${JSON.stringify(scope + '|me-hanh')}, relation trong resident-gate.test.js là ${JSON.stringify(relation)}`);
  });
});
