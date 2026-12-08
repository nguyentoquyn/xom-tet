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
const greet = {npc, verb:'greet', scope};

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-relation-cap-'));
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
function seedRelations(storage, code, playerId) {
  const saved = readRow(storage, code);
  const player = saved.room.players[playerId];
  const relations = {};
  for (let i = 0; i < 96; i++) relations['seed-' + i] = 1;
  player.residentRelations = relations;
  player.residentReadyAt = 0;
  player.location = {province:'51', area:'plain', landmark:null};
  player.section = 0;
  player.inside = false;
  storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(saved.room), code);
}

describe('trần quan hệ cư dân', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('đủ 96 khóa thì chào me-hanh bỏ seed-0, giữ seed-1 và điểm mới ở cuối', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    seedRelations(db.storage, created.code, created.me);

    const greeted = await act(db.DB, host.token, created.code, 'resident', greet);
    assert.equal(greeted.status, 200, JSON.stringify(greeted.body));
    const relations = greeted.body.residentRelations;
    assert.equal(Object.keys(relations).length, 96);
    assert.equal(relations[relation], 1);
    assert.equal(Object.hasOwn(relations, 'seed-0'), false);
    assert.equal(relations['seed-1'], 1);
    assert.equal(Object.keys(relations).at(-1), relation);
    assert.equal(greeted.body.coins, 100000);

    const after = readRow(db.storage, created.code);
    const stored = after.room.players[created.me].residentRelations;
    assert.equal(Object.keys(stored).length, 96);
    assert.equal(stored[relation], 1);
    assert.equal(Object.hasOwn(stored, 'seed-0'), false);
    assert.equal(stored['seed-1'], 1);
    assert.equal(after.room.players[created.me].coins, 100000);
  });
});
