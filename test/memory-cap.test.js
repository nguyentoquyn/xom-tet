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
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-mem-cap-'));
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

describe('trần kỷ niệm', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('xóm Mai đủ 30 kỷ niệm thì chào Cô Hạnh đẩy cũ-29 và giữ cũ-0', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const saved = readRow(db.storage, created.code);
    saved.room.players[created.me].residentReadyAt = 0;
    saved.room.memories = Array.from({length:30}, (_, i) => ({
      id:randomUUID(),
      caption:`cũ-${i}`,
      at:i
    }));
    db.storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(saved.room), created.code);

    const greeted = await act(db.DB, host.token, created.code, 'resident', greet);
    assert.equal(greeted.status, 200, JSON.stringify(greeted.body));
    assert.equal(greeted.body.memories.length, 30);
    assert.equal(greeted.body.memories[0].caption, 'Mai đã chào hỏi Cô Hạnh.');
    assert.equal(greeted.body.memories.some(memory => memory.caption === 'cũ-29'), false);
    assert.equal(greeted.body.memories.some(memory => memory.caption === 'cũ-0'), true);
    assert.equal(greeted.body.coins, 100000);
  });
});
