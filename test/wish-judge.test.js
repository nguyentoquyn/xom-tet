import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import worker from '../server/worker.js';
import {sceneResidents} from '../web/npc-catalog.js';

const schema = readFileSync('drizzle/0000_neighborhoods.sql', 'utf8').replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
const chosen = 'Cô Hạnh chọn lời chúc vì có hoa mai.';
const declined = 'Cô Hạnh chưa chọn, vì lời chúc không có hoa mai.';
const hanh = sceneResidents(false).find(npc => npc.id === 'me-hanh');

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-wish-'));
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
async function openMatch(DB, token, code, game, stake) {
  const opened = await act(DB, token, code, 'matchOpen', {game, stake, penalties:['tea', 'gate']});
  assert.equal(opened.status, 200, JSON.stringify(opened.body));
  return opened.body;
}
async function sitDown(DB, code, name) {
  const neighbor = keyPair();
  const joined = await call(DB, '/api/join', {method:'POST', token:neighbor.token, body:{code, name}});
  assert.equal(joined.status, 200, JSON.stringify(joined.body));
  const sat = await act(DB, neighbor.token, code, 'matchJoin', {match:joined.body.match.id});
  assert.equal(sat.status, 200, JSON.stringify(sat.body));
  return {id:joined.body.me, token:neighbor.token};
}
function setWords(storage, code, words) {
  const row = readRow(storage, code);
  assert.equal(row.room.match.status, 'play');
  row.room.match.words = words;
  storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(row.room), code);
  const stamped = readRow(storage, code);
  assert.deepEqual(stamped.room.match.words, words);
  assert.equal(stamped.revision, row.revision);
}
function assertJudge(result, picked, playerId) {
  assert.deepEqual(result.judge, {
    id:'me-hanh',
    name:hanh.name,
    taste:['hoa mai'],
    picked,
    reason:picked ? chosen : declined
  });
  assert.deepEqual(hanh.taste, ['hoa mai']);
  assert.equal(result.ranking.length, 1);
  assert.equal(result.ranking[0].id, playerId);
  assert.equal(result.ranking[0].score, picked ? 1 : 0);
  assert.deepEqual(result.winners, picked ? [playerId] : []);
}

describe('giám khảo Chúc Tết', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('lời chúc đủ từ khóa nhưng không có hoa mai thì 0 điểm', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người chúc');
    const opened = await openMatch(db.DB, host.token, created.code, 'wishes', 0);
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    const words = ['quýt', 'áo dài'];
    setWords(db.storage, created.code, words);
    const wished = await act(db.DB, host.token, created.code, 'matchWish', {
      match:opened.match.id,
      text:'Chúc một năm mới có quýt và có áo dài thật vui.'
    });
    assert.equal(wished.status, 200, JSON.stringify(wished.body));
    assert.equal(wished.body.match.status, 'result');
    assert.equal(wished.body.coins, 100000);
    assert.equal(wished.body.match.npcSeats, undefined);
    assertJudge(wished.body.match.result, false, created.me);
    const row = readRow(db.storage, created.code);
    assert.deepEqual(row.room.match.words, words);
    assert.equal(row.room.match.npcSeats, undefined);
    assert.deepEqual(row.room.match.ids, [created.me]);
    assert.deepEqual(row.room.match.votes, {});
    assert.equal(Object.hasOwn(row.room.players, 'me-hanh'), false);
    assert.equal(row.room.players[created.me].coins, 100000);
    assertJudge(row.room.match.result, false, created.me);
  });

  test('lời chúc có hoa mai thì Cô Hạnh chọn và cho 1 điểm', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người chúc');
    const opened = await openMatch(db.DB, host.token, created.code, 'wishes', 0);
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    const words = ['hoa mai', 'đồng hồ'];
    setWords(db.storage, created.code, words);
    const wished = await act(db.DB, host.token, created.code, 'matchWish', {
      match:opened.match.id,
      text:'Chúc một năm mới có hoa mai và có đồng hồ thật vui.'
    });
    assert.equal(wished.status, 200, JSON.stringify(wished.body));
    assert.equal(wished.body.match.status, 'result');
    assert.equal(wished.body.coins, 100000);
    assert.equal(wished.body.match.npcSeats, undefined);
    assertJudge(wished.body.match.result, true, created.me);
    const row = readRow(db.storage, created.code);
    assert.deepEqual(row.room.match.words, words);
    assert.equal(row.room.players[created.me].coins, 100000);
    assert.deepEqual(row.room.match.ids, [created.me]);
    assert.equal(Object.hasOwn(row.room.players, 'me-hanh'), false);
    assertJudge(row.room.match.result, true, created.me);
  });

  test('hai người góp 0 xu gửi lời chúc thì vào bình chọn, chưa chấm', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Chủ chúc');
    const opened = await openMatch(db.DB, host.token, created.code, 'wishes', 0);
    const guest = await sitDown(db.DB, created.code, 'Lan');
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    assert.equal(started.body.match.status, 'play');
    const [first, second] = started.body.match.words;
    const text = `Chúc một năm mới có ${first} và có ${second} thật vui.`;
    const hostWish = await act(db.DB, host.token, created.code, 'matchWish', {match:opened.match.id, text});
    assert.equal(hostWish.status, 200, JSON.stringify(hostWish.body));
    assert.equal(hostWish.body.match.status, 'play');
    assert.equal(hostWish.body.match.result, undefined);
    const guestWish = await act(db.DB, guest.token, created.code, 'matchWish', {match:opened.match.id, text});
    assert.equal(guestWish.status, 200, JSON.stringify(guestWish.body));
    assert.equal(guestWish.body.match.status, 'vote');
    assert.equal(guestWish.body.match.result, undefined);
    assert.equal(guestWish.body.coins, 100000);
    const row = readRow(db.storage, created.code);
    assert.equal(row.room.match.status, 'vote');
    assert.equal(row.room.match.result, undefined);
    assert.equal(row.room.players[created.me].coins, 100000);
    assert.equal(row.room.players[guest.id].coins, 100000);
    assert.deepEqual(row.room.match.ids, [created.me, guest.id]);
  });
});
