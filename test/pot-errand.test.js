import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import worker from '../server/worker.js';

const schema = readFileSync('drizzle/0000_neighborhoods.sql', 'utf8').replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
const ninhKieu = {province:'92', landmark:'ninh-kieu'};
const caiRang = {province:'92', landmark:'cai-rang'};
const market = {stop:'market'};
const pier = {stop:'pier'};
const caption = 'Mai đã giao chậu cúc ở bến Ninh Kiều.';

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-t14-pot-'));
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
function mine(body) {
  return body.players.find(player => player.id === body.me);
}
function assertCoins(body, stored, id) {
  assert.equal(body.coins, 100000);
  assert.equal(stored.room.players[id].coins, 100000);
}
function assertFail(result, message) {
  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.equal(result.body.error, message);
}

describe('chậu cúc Ninh Kiều', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('nhận ở chợ đặt errand, nhận lần hai lỗi', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    assert.equal(created.errand, null);
    assert.equal(created.coins, 100000);
    assert.equal(Object.keys(created)[Object.keys(created).indexOf('coins') + 1], 'errand');

    const traveled = await act(db.DB, host.token, created.code, 'atlasTravel', ninhKieu);
    assert.equal(traveled.status, 200, JSON.stringify(traveled.body));
    assert.equal(mine(traveled.body).location.landmark, 'ninh-kieu');
    assert.equal(traveled.body.errand, null);
    assert.equal(traveled.body.coins, 100000);
    const atMarket = readRow(db.storage, created.code);
    assert.equal(atMarket.room.players[created.me].location.landmark, 'ninh-kieu');
    assertCoins(traveled.body, atMarket, created.me);

    const wrongStop = await act(db.DB, host.token, created.code, 'potTake', pier);
    assertFail(wrongStop, 'Nhận chậu ở chợ Ninh Kiều.');
    assert.equal(readRow(db.storage, created.code).revision, atMarket.revision);

    const taken = await act(db.DB, host.token, created.code, 'potTake', market);
    assert.equal(taken.status, 200, JSON.stringify(taken.body));
    assert.equal(taken.body.errand, 'pot');
    assert.equal(taken.body.memories.length, 0);
    assert.equal(taken.body.coins, 100000);
    const holding = readRow(db.storage, created.code);
    assert.equal(holding.revision, atMarket.revision + 1);
    assert.equal(holding.room.players[created.me].errand, 'pot');
    assertCoins(taken.body, holding, created.me);

    const again = await act(db.DB, host.token, created.code, 'potTake', market);
    assertFail(again, 'Bạn đang cầm chậu.');
    const still = readRow(db.storage, created.code);
    assert.equal(still.revision, holding.revision);
    assert.equal(still.room.players[created.me].errand, 'pot');
    assert.equal(still.room.memories.length, 0);
    assert.equal(still.room.players[created.me].coins, 100000);
  });

  test('giao khi chưa cầm thì lỗi', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const traveled = await act(db.DB, host.token, created.code, 'atlasTravel', ninhKieu);
    assert.equal(traveled.status, 200, JSON.stringify(traveled.body));
    assert.equal(mine(traveled.body).location.landmark, 'ninh-kieu');
    const before = readRow(db.storage, created.code);

    const early = await act(db.DB, host.token, created.code, 'potGive', pier);
    assertFail(early, 'Bạn chưa cầm chậu.');
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, before.revision);
    assert.equal(Object.hasOwn(after.room.players[created.me], 'errand'), false);
    assert.equal(after.room.memories.length, 0);
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.players[created.me].location.landmark, 'ninh-kieu');
  });

  test('giao ở bến xóa errand và còn một kỷ niệm, gửi lại cùng mã không thêm', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const traveled = await act(db.DB, host.token, created.code, 'atlasTravel', ninhKieu);
    assert.equal(traveled.status, 200, JSON.stringify(traveled.body));
    const taken = await act(db.DB, host.token, created.code, 'potTake', market);
    assert.equal(taken.status, 200, JSON.stringify(taken.body));
    assert.equal(taken.body.errand, 'pot');
    const holding = readRow(db.storage, created.code);

    const wrongStop = await act(db.DB, host.token, created.code, 'potGive', market);
    assertFail(wrongStop, 'Giao chậu ở bến Ninh Kiều.');
    assert.equal(readRow(db.storage, created.code).revision, holding.revision);
    assert.equal(readRow(db.storage, created.code).room.players[created.me].errand, 'pot');
    assert.equal(readRow(db.storage, created.code).room.memories.length, 0);

    const id = randomUUID();
    const given = await act(db.DB, host.token, created.code, 'potGive', pier, id);
    assert.equal(given.status, 200, JSON.stringify(given.body));
    assert.equal(given.body.errand, null);
    assert.equal(given.body.coins, 100000);
    assert.equal(given.body.memories.length, 1);
    assert.equal(given.body.memories[0].caption, caption);
    assert.equal(typeof given.body.memories[0].id, 'string');
    assert.equal(typeof given.body.memories[0].at, 'number');
    const saved = readRow(db.storage, created.code);
    assert.equal(saved.revision, holding.revision + 1);
    assert.equal(saved.room.memories.length, 1);
    assert.equal(saved.room.memories[0].caption, caption);
    assert.deepEqual(Object.keys(saved.room.memories[0]).sort(), ['at', 'caption', 'id']);
    assert.equal(Object.hasOwn(saved.room.players[created.me], 'errand'), false);
    assert.equal(saved.room.players[created.me].coins, 100000);
    assert.equal(saved.room.players[created.me].location.landmark, 'ninh-kieu');

    const replay = await act(db.DB, host.token, created.code, 'potGive', pier, id);
    assert.equal(replay.status, 200, JSON.stringify(replay.body));
    assert.equal(replay.body.errand, null);
    assert.equal(replay.body.memories.length, 1);
    assert.equal(replay.body.memories[0].id, given.body.memories[0].id);
    assert.equal(replay.body.memories[0].caption, caption);
    assert.equal(replay.body.coins, 100000);
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, saved.revision);
    assert.equal(after.room.memories.length, 1);
    assert.equal(after.room.memories[0].id, saved.room.memories[0].id);
    assert.equal(after.room.players[created.me].coins, 100000);
  });

  test('ở landmark khác thì lỗi', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    assert.equal(mine(created).location.landmark, null);

    const takeHome = await act(db.DB, host.token, created.code, 'potTake', market);
    assertFail(takeHome, 'Nhận chậu ở chợ Ninh Kiều.');
    const giveHome = await act(db.DB, host.token, created.code, 'potGive', pier);
    assertFail(giveHome, 'Giao chậu ở bến Ninh Kiều.');
    const home = readRow(db.storage, created.code);
    assert.equal(home.revision, 0);
    assert.equal(home.room.memories.length, 0);
    assert.equal(home.room.players[created.me].coins, 100000);
    assert.equal(home.room.players[created.me].location.landmark, null);
    assert.equal(Object.hasOwn(home.room.players[created.me], 'errand'), false);

    const traveled = await act(db.DB, host.token, created.code, 'atlasTravel', caiRang);
    assert.equal(traveled.status, 200, JSON.stringify(traveled.body));
    assert.equal(mine(traveled.body).location.landmark, 'cai-rang');
    assert.equal(traveled.body.coins, 100000);
    assert.equal(traveled.body.errand, null);
    const there = readRow(db.storage, created.code);

    const take = await act(db.DB, host.token, created.code, 'potTake', market);
    assertFail(take, 'Nhận chậu ở chợ Ninh Kiều.');
    const give = await act(db.DB, host.token, created.code, 'potGive', pier);
    assertFail(give, 'Giao chậu ở bến Ninh Kiều.');
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, there.revision);
    assert.equal(after.room.players[created.me].location.landmark, 'cai-rang');
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.memories.length, 0);
    assert.equal(Object.hasOwn(after.room.players[created.me], 'errand'), false);
  });
});
