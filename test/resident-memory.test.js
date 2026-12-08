import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import worker from '../server/worker.js';

const schema = readFileSync('drizzle/0000_neighborhoods.sql', 'utf8').replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
const greet = {npc:'me-hanh', verb:'greet', scope:'51:plain'};

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-t19-'));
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
function state(DB, token, code) {
  return call(DB, '/api/state', {token, code});
}

describe('kỷ niệm cư dân', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('chào Cô Hạnh còn một kỷ niệm sau khi sự kiện ngắn hết hạn, gửi lại cùng mã không thêm', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const id = randomUUID();
    const greeted = await act(db.DB, host.token, created.code, 'resident', greet, id);
    assert.equal(greeted.status, 200, JSON.stringify(greeted.body));
    assert.equal(greeted.body.memories.length, 1);
    assert.equal(greeted.body.memories[0].caption, 'Mai đã chào hỏi Cô Hạnh.');
    assert.equal(typeof greeted.body.memories[0].id, 'string');
    assert.equal(typeof greeted.body.memories[0].at, 'number');
    assert.equal(greeted.body.residentRelations['51:plain|me-hanh'], 1);
    assert.equal(greeted.body.residentEvents.length, 1);

    const saved = readRow(db.storage, created.code);
    assert.equal(saved.revision, 1);
    assert.equal(saved.room.memories.length, 1);
    assert.deepEqual(Object.keys(saved.room.memories[0]).sort(), ['at', 'caption', 'id']);
    saved.room.residentEvents[0].at = Date.now() - 10000;
    db.storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(saved.room), created.code);

    const loaded = await state(db.DB, host.token, created.code);
    assert.equal(loaded.status, 200, JSON.stringify(loaded.body));
    assert.equal(loaded.body.residentEvents.length, 0);
    assert.equal(loaded.body.memories.length, 1);
    assert.equal(loaded.body.memories[0].caption, 'Mai đã chào hỏi Cô Hạnh.');
    assert.equal(loaded.body.memories[0].id, greeted.body.memories[0].id);

    const replay = await act(db.DB, host.token, created.code, 'resident', greet, id);
    assert.equal(replay.status, 200, JSON.stringify(replay.body));
    assert.equal(replay.body.memories.length, 1);
    assert.equal(replay.body.memories[0].id, greeted.body.memories[0].id);
    const after = await state(db.DB, host.token, created.code);
    assert.equal(after.status, 200);
    assert.equal(after.body.memories.length, 1);
    assert.equal(after.body.memories[0].caption, 'Mai đã chào hỏi Cô Hạnh.');
    const row = readRow(db.storage, created.code);
    assert.equal(row.revision, 1);
    assert.equal(row.room.memories.length, 1);
    assert.equal(row.room.players[created.me].residentRelations['51:plain|me-hanh'], 1);
    assert.equal(row.room.players[created.me].coins, 100000);
  });
});
