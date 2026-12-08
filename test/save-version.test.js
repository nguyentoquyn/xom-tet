import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import worker from '../server/worker.js';

const schema = readFileSync('drizzle/0000_neighborhoods.sql', 'utf8').replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
const newerSave = 'Bản lưu này mới hơn game đang chạy.';

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-t35-'));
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
function readStored(storage, code) {
  return storage.prepare('SELECT revision, state FROM neighborhoods WHERE code=?').get(code);
}
function readRow(storage, code) {
  const row = readStored(storage, code);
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
function state(DB, token, code) {
  return call(DB, '/api/state', {token, code});
}
function stampSaveVersion(storage, code, saveVersion) {
  const prior = readStored(storage, code);
  const room = JSON.parse(prior.state);
  room.saveVersion = saveVersion;
  const stateText = JSON.stringify(room);
  storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(stateText, code);
  const stamped = readStored(storage, code);
  assert.equal(stamped.revision, prior.revision);
  assert.equal(stamped.state, stateText);
  return stamped;
}

describe('đời bản lưu', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('xóm mới không có saveVersion, GET vẫn 200; đời 2 giữ nguyên đĩa và trả 409', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const loaded = await state(db.DB, host.token, created.code);
    assert.equal(loaded.status, 200, JSON.stringify(loaded.body));
    const fresh = readStored(db.storage, created.code);
    assert.equal(Object.hasOwn(JSON.parse(fresh.state), 'saveVersion'), false);

    const stamped = stampSaveVersion(db.storage, created.code, 2);
    const refused = await state(db.DB, host.token, created.code);
    assert.equal(refused.status, 409);
    assert.equal(refused.body.error, newerSave);
    const acted = await act(db.DB, host.token, created.code, 'wardrobe', {body:'female', outfit:'ao-dai-jade'});
    assert.equal(acted.status, 409);
    assert.equal(acted.body.error, newerSave);

    const after = readStored(db.storage, created.code);
    assert.equal(after.revision, stamped.revision);
    assert.equal(after.state, stamped.state);
    assert.equal(JSON.parse(after.state).players[created.me].coins, 100000);
  });

  test('saveVersion bằng 1 vẫn đọc và ghi như xóm cũ', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Lan');
    const stamped = stampSaveVersion(db.storage, created.code, 1);
    const loaded = await state(db.DB, host.token, created.code);
    assert.equal(loaded.status, 200, JSON.stringify(loaded.body));
    assert.equal(readStored(db.storage, created.code).revision, stamped.revision);

    const acted = await act(db.DB, host.token, created.code, 'wardrobe', {body:'female', outfit:'ao-dai-jade'});
    assert.equal(acted.status, 200, JSON.stringify(acted.body));
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, stamped.revision + 1);
    assert.equal(after.room.saveVersion, 1);
    assert.deepEqual(after.room.players[created.me].look, {body:'female', outfit:'ao-dai-jade'});
    assert.equal(after.room.players[created.me].coins, 100000);
  });
});
