import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import worker from '../server/worker.js';

const schema = readFileSync('drizzle/0000_neighborhoods.sql', 'utf8').replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
const scope = '51:plain';
const npc = 'me-hanh';
const relation = scope + '|' + npc;

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-t19-gate-'));
  const storage = new DatabaseSync(join(dir, 'solo.sqlite'));
  storage.exec(schema);
  const DB = {prepare(sql) {
    const stmt = storage.prepare(sql);
    return {bind(...params) {return {
      first:async() => stmt.get(...params) || null,
      run:async() => ({meta:stmt.run(...params)})
    };}};
  }};
  return {
    DB, storage, dir,
    close() {
      storage.close();
      rmSync(dir, {recursive:true, force:true});
    }
  };
}
function readRow(storage, code) {
  const row = storage.prepare('SELECT revision, state FROM neighborhoods WHERE code=?').get(code);
  return {revision:row.revision, room:JSON.parse(row.state)};
}
async function call(DB, path, {method = 'GET', token, body, code} = {}) {
  const url = new URL('http://127.0.0.1' + path);
  if (code && !body) url.searchParams.set('code', code);
  const headers = {'X-Game-Key':token};
  const init = {method, headers};
  if (body) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const response = await worker.fetch(new Request(url, init), {DB});
  return {status:response.status, body:await response.json()};
}
async function createRoom(DB, token, name = 'Chủ xóm') {
  const created = await call(DB, '/api/create', {method:'POST', token, body:{name}});
  assert.equal(created.status, 200, JSON.stringify(created.body));
  return created.body;
}
function act(DB, token, code, op, data, id = randomUUID()) {
  return call(DB, '/api/act', {method:'POST', token, body:{code, op, id, data}});
}
function gesture(verb) {
  return {npc, verb, scope};
}
function release(storage, code, playerId) {
  const saved = readRow(storage, code);
  saved.room.players[playerId].residentReadyAt = 0;
  storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(saved.room), code);
}

describe('cửa cư dân', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('xin lỗi lúc điểm 0 bị chặn, không kỷ niệm và không tăng revision', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const before = readRow(db.storage, created.code);
    const apologized = await act(db.DB, host.token, created.code, 'resident', gesture('apologize'));
    assert.equal(apologized.status, 400, JSON.stringify(apologized.body));
    assert.equal(apologized.body.error, 'Chưa có gì để xin lỗi.');
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, before.revision);
    assert.equal(after.room.memories.length, 0);
    assert.equal(after.room.residentEvents, undefined);
    const player = after.room.players[created.me];
    const score = player.residentRelations?.[relation];
    assert.ok(player.residentRelations == null || typeof score !== 'number' || score === 0);
    assert.equal(player.coins, 100000);
  });

  test('đánh tới -3 rồi chào ngay bị tránh, điểm và một kỷ niệm giữ nguyên', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const hit = await act(db.DB, host.token, created.code, 'resident', gesture('hit'));
    assert.equal(hit.status, 200, JSON.stringify(hit.body));
    assert.equal(hit.body.residentRelations[relation], -3);
    assert.equal(hit.body.memories.length, 1);
    assert.equal(hit.body.memories[0].caption, 'Mai đã đánh Cô Hạnh.');
    const afterHit = readRow(db.storage, created.code);
    assert.equal(afterHit.room.players[created.me].residentRelations[relation], -3);
    assert.equal(afterHit.room.memories.length, 1);
    assert.equal(afterHit.room.residentEvents.length, 1);

    const greeted = await act(db.DB, host.token, created.code, 'resident', gesture('greet'));
    assert.equal(greeted.status, 400, JSON.stringify(greeted.body));
    assert.equal(greeted.body.error, 'Người này đang tránh bạn.');
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, afterHit.revision);
    assert.equal(after.room.players[created.me].residentRelations[relation], -3);
    assert.equal(after.room.memories.length, 1);
    assert.equal(after.room.memories[0].id, hit.body.memories[0].id);
    assert.equal(after.room.memories[0].caption, 'Mai đã đánh Cô Hạnh.');
    assert.equal(after.room.residentEvents.length, 1);
    assert.equal(after.room.residentEvents[0].verb, 'hit');
  });

  test('chọc tới -1 rồi xin lỗi thành +1, hai kỷ niệm, xu không đổi', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const teased = await act(db.DB, host.token, created.code, 'resident', gesture('tease'));
    assert.equal(teased.status, 200, JSON.stringify(teased.body));
    assert.equal(teased.body.residentRelations[relation], -1);
    assert.equal(teased.body.memories.length, 1);
    assert.equal(teased.body.memories[0].caption, 'Mai đã chọc ghẹo Cô Hạnh.');
    assert.equal(teased.body.coins, 100000);
    release(db.storage, created.code, created.me);

    const apologized = await act(db.DB, host.token, created.code, 'resident', gesture('apologize'));
    assert.equal(apologized.status, 200, JSON.stringify(apologized.body));
    assert.equal(apologized.body.residentRelations[relation], 1);
    assert.equal(apologized.body.memories.length, 2);
    assert.deepEqual(apologized.body.memories.map(item => item.caption), [
      'Mai đã xin lỗi Cô Hạnh.',
      'Mai đã chọc ghẹo Cô Hạnh.'
    ]);
    assert.equal(apologized.body.coins, 100000);
    const after = readRow(db.storage, created.code);
    assert.equal(after.room.players[created.me].residentRelations[relation], 1);
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.memories.length, 2);
  });

  test('đánh lúc điểm -8 vẫn -8, thêm một kỷ niệm, xu 100000', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const saved = readRow(db.storage, created.code);
    const player = saved.room.players[created.me];
    player.residentRelations = {[relation]: -8};
    player.residentReadyAt = 0;
    db.storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(saved.room), created.code);

    const hit = await act(db.DB, host.token, created.code, 'resident', gesture('hit'));
    assert.equal(hit.status, 200, JSON.stringify(hit.body));
    assert.equal(hit.body.residentRelations[relation], -8);
    assert.equal(hit.body.memories.length, 1);
    assert.equal(hit.body.memories[0].caption, 'Mai đã đánh Cô Hạnh.');
    assert.equal(hit.body.coins, 100000);
    const after = readRow(db.storage, created.code);
    assert.equal(after.room.players[created.me].residentRelations[relation], -8);
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.memories.length, 1);
    assert.equal(after.room.memories[0].caption, 'Mai đã đánh Cô Hạnh.');
  });

  test('chào lúc điểm 8 vẫn 8, thêm một kỷ niệm, xu 100000', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const saved = readRow(db.storage, created.code);
    const player = saved.room.players[created.me];
    player.residentRelations = {[relation]: 8};
    player.residentReadyAt = 0;
    db.storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(saved.room), created.code);

    const greeted = await act(db.DB, host.token, created.code, 'resident', gesture('greet'));
    assert.equal(greeted.status, 200, JSON.stringify(greeted.body));
    assert.equal(greeted.body.residentRelations[relation], 8);
    assert.equal(greeted.body.memories.length, 1);
    assert.equal(greeted.body.memories[0].caption, 'Mai đã chào hỏi Cô Hạnh.');
    assert.equal(greeted.body.coins, 100000);
    const after = readRow(db.storage, created.code);
    assert.equal(after.room.players[created.me].residentRelations[relation], 8);
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.memories.length, 1);
    assert.equal(after.room.memories[0].caption, 'Mai đã chào hỏi Cô Hạnh.');
  });
});
