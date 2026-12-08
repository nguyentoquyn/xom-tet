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
const market = {stop:'market'};
const scope = 'visit:ninh-kieu';
const npc = 'quynh';
const relation = scope + '|' + npc;
const greet = {npc, verb:'greet', scope};
const greetCaption = 'Mai đã chào hỏi Quỳnh.';
const potCaption = 'Mai đã giao chậu cúc ở bến Ninh Kiều.';

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-tour-greet-'));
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

describe('chào khách khi cầm chậu', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('Mai tới Ninh Kiều, cầm chậu rồi chào Quỳnh, xu không đổi', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    assert.equal(created.coins, 100000);

    const traveled = await act(db.DB, host.token, created.code, 'atlasTravel', ninhKieu);
    assert.equal(traveled.status, 200, JSON.stringify(traveled.body));
    assert.equal(mine(traveled.body).location.landmark, 'ninh-kieu');
    assert.equal(traveled.body.coins, 100000);
    const atMarket = readRow(db.storage, created.code);
    assert.equal(atMarket.room.players[created.me].location.landmark, 'ninh-kieu');
    assert.equal(atMarket.room.players[created.me].coins, 100000);

    const taken = await act(db.DB, host.token, created.code, 'potTake', market);
    assert.equal(taken.status, 200, JSON.stringify(taken.body));
    assert.equal(taken.body.errand, 'pot');
    assert.equal(taken.body.coins, 100000);
    const holding = readRow(db.storage, created.code);
    assert.equal(holding.room.players[created.me].errand, 'pot');
    assert.equal(holding.room.players[created.me].coins, 100000);
    assert.equal(holding.room.memories.some(item => item.caption === potCaption), false);

    const greeted = await act(db.DB, host.token, created.code, 'resident', greet);
    assert.equal(greeted.status, 200, JSON.stringify(greeted.body));
    assert.equal(greeted.body.residentRelations[relation], 1);
    assert.equal(greeted.body.errand, 'pot');
    assert.equal(greeted.body.coins, 100000);
    assert.deepEqual(greeted.body.memories.map(item => item.caption), [greetCaption]);
    const after = readRow(db.storage, created.code);
    assert.equal(after.room.players[created.me].residentRelations[relation], 1);
    assert.equal(after.room.players[created.me].errand, 'pot');
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.deepEqual(after.room.memories.map(item => item.caption), [greetCaption]);
  });
});
