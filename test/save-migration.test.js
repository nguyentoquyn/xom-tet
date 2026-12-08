import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import {addPlayer, advance, newRoom, normalizeLocation} from '../server/engine.js';
import worker from '../server/worker.js';

const schema = readFileSync('drizzle/0000_neighborhoods.sql', 'utf8').replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
const savedPlot = {stage:2, decor:{'0':'lantern'}, buildUntil:0, open:false, xongBy:null};

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function legacyPlayer(secret, now, fields = {}) {
  return {
    id:fields.id ?? randomUUID(), secret, name:fields.name ?? 'Người cũ',
    coins:fields.coins ?? 31500,
    goods:{log:0, wood:fields.wood ?? 7, stone:0, mortar:0, nails:0, tiles:0, lantern:0, apricot:0, table:0},
    stage:fields.stage ?? 2, decor:fields.decor ?? {'0':'lantern'}, buildUntil:0, open:fields.open ?? false, xongBy:null,
    inbox:[], lastSeen:now, gatheredAt:0, zone:'home', x:36, y:72, delivery:0, penalty:null, timeAt:0, operations:[]
  };
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-f1-'));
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
function putRoom(storage, room, revision = 0) {
  storage.prepare('INSERT INTO neighborhoods (code, revision, state) VALUES (?,?,?)')
    .run(room.code, revision, JSON.stringify(room));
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

describe('normalizeLocation', () => {
  test('người chơi cũ trả true và chuyển đúng một lô 51:plain', () => {
    const player = legacyPlayer('secret', 1);
    assert.equal(normalizeLocation(player), true);
    assert.deepEqual(player.plots['51:plain'], savedPlot);
    assert.deepEqual(player.location, {province:'51', area:'plain', landmark:null});
    assert.equal(player.homeKey, '51:plain');
    assert.deepEqual(player.stamps, {});
    assert.deepEqual(player.souvenirs, {});
    for (const field of ['stage', 'decor', 'buildUntil', 'open', 'xongBy']) assert.equal(Object.hasOwn(player, field), false);
    assert.equal(player.coins, 31500);
    assert.equal(player.goods.wood, 7);
    assert.equal(normalizeLocation(player), false);
  });

  test('người chơi mới trả false và không đổi hồ sơ', () => {
    const room = newRoom('AB2345');
    const player = addPlayer(room, 'secret', 'Mới', 10);
    const before = structuredClone(player);
    assert.equal(normalizeLocation(player), false);
    assert.deepEqual(player, before);
  });

  test('xóm hỗn hợp chỉ đổi người cũ, lần advance sau không ghi nữa', () => {
    const now = 20;
    const room = newRoom('CD6789');
    const modern = addPlayer(room, 'modern', 'Mới', now);
    modern.plots['92:plain'] = {stage:4, decor:{'1':'apricot'}, buildUntil:0, open:true, xongBy:'guest', plan:'tile', roofParts:7};
    modern.stamps = {'cai-rang':now};
    modern.souvenirs = {'cai-rang':1};
    modern.coins = 42000;
    const before = structuredClone(modern);
    const older = legacyPlayer('old-a', now, {name:'Cũ một'});
    const other = legacyPlayer('old-b', now, {name:'Cũ hai', stage:1, decor:{}, open:true, wood:3});
    room.players[older.id] = older;
    room.players[other.id] = other;
    assert.equal(advance(room, now), true);
    assert.deepEqual(modern, before);
    assert.deepEqual(older.plots['51:plain'], savedPlot);
    assert.deepEqual(other.plots['51:plain'], {stage:1, decor:{}, buildUntil:0, open:true, xongBy:null});
    assert.equal(Object.hasOwn(older, 'stage'), false);
    assert.equal(Object.hasOwn(other, 'stage'), false);
    assert.equal(advance(room, now), false);
  });
});

describe('SQLite adapter', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('singleLegacy: lastSeen mới vẫn ghi lô, hai lần đọc tăng revision 1, lần thứ ba tăng 0', async () => {
    const now = Date.now();
    const reader = keyPair();
    const player = legacyPlayer(reader.secret, now);
    const room = newRoom('EF2345');
    room.host = player.id;
    room.players[player.id] = player;
    putRoom(db.storage, room, 3);
    const first = await Promise.all([state(db.DB, reader.token, room.code), state(db.DB, reader.token, room.code)]);
    for (const response of first) {
      assert.equal(response.status, 200, JSON.stringify(response.body));
      const me = response.body.players.find(item => item.id === response.body.me);
      assert.equal(me.stage, 2);
      assert.equal(me.decor['0'], 'lantern');
      assert.equal(me.open, false);
      assert.equal(response.body.coins, 31500);
      assert.equal(response.body.goods.wood, 7);
    }
    const saved = readRow(db.storage, room.code);
    assert.equal(saved.revision, 4);
    assert.deepEqual(saved.room.players[player.id].plots['51:plain'], savedPlot);
    assert.equal(Object.hasOwn(saved.room.players[player.id], 'stage'), false);
    assert.ok(now - player.lastSeen < 8000);
    const third = await state(db.DB, reader.token, room.code);
    assert.equal(third.status, 200);
    assert.equal(readRow(db.storage, room.code).revision, 4);
  });

  test('mixedLegacy: hai người cũ được ghi, người có nhà Quảng Ngãi và Cần Thơ giữ nguyên', async () => {
    const now = Date.now();
    const oldKeys = [keyPair(), keyPair()];
    const modernKey = keyPair();
    const room = newRoom('GH6789');
    const modern = addPlayer(room, modernKey.secret, 'Mới', now);
    modern.plots['92:plain'] = {stage:4, decor:{'1':'apricot'}, buildUntil:0, open:true, xongBy:'guest', plan:'tile', roofParts:7};
    modern.stamps = {'cai-rang':now};
    modern.souvenirs = {'cai-rang':1};
    modern.coins = 42000;
    modern.look = {body:'male', outfit:'ao-dai-gold'};
    const before = JSON.parse(JSON.stringify(modern));
    const older = [legacyPlayer(oldKeys[0].secret, now, {name:'Cũ một'}), legacyPlayer(oldKeys[1].secret, now, {name:'Cũ hai', stage:1, decor:{}, open:true, wood:0})];
    for (const player of older) room.players[player.id] = player;
    putRoom(db.storage, room, 7);
    const reads = await Promise.all([state(db.DB, oldKeys[0].token, room.code), state(db.DB, oldKeys[0].token, room.code)]);
    assert.equal(reads[0].status, 200);
    const me = reads[0].body.players.find(item => item.id === reads[0].body.me);
    assert.equal(me.stage, 2);
    const saved = readRow(db.storage, room.code);
    assert.equal(saved.revision, 8);
    assert.deepEqual(saved.room.players[older[0].id].plots['51:plain'], savedPlot);
    assert.equal(saved.room.players[older[1].id].plots['51:plain'].stage, 1);
    assert.deepEqual(saved.room.players[modern.id], before);
    const third = await state(db.DB, oldKeys[0].token, room.code);
    assert.equal(third.status, 200);
    assert.equal(readRow(db.storage, room.code).revision, 8);
  });

  test('hai lần mở ván cùng lúc chỉ giữ 5.000 Xu một lần', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token);
    const open = {game:'tray', stake:5000, penalties:['tea', 'gate']};
    const responses = await Promise.all([
      act(db.DB, host.token, created.code, 'matchOpen', open),
      act(db.DB, host.token, created.code, 'matchOpen', open)
    ]);
    const statuses = responses.map(item => item.status).sort();
    assert.deepEqual(statuses, [200, 400]);
    const row = readRow(db.storage, created.code);
    assert.equal(row.revision, 1);
    assert.equal(row.room.players[created.me].coins, 95000);
    assert.equal(row.room.match.stake, 5000);
    assert.deepEqual(row.room.match.ids, [created.me]);
  });

  test('hai lần hủy cùng mã thao tác chỉ hoàn 5.000 Xu một lần', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người hủy');
    const opened = await act(db.DB, host.token, created.code, 'matchOpen', {game:'tray', stake:5000, penalties:['tea', 'pose']});
    assert.equal(opened.status, 200, JSON.stringify(opened.body));
    const before = readRow(db.storage, created.code);
    assert.equal(before.room.players[created.me].coins, 95000);
    const id = randomUUID();
    const responses = await Promise.all([
      act(db.DB, host.token, created.code, 'matchCancel', {match:before.room.match.id}, id),
      act(db.DB, host.token, created.code, 'matchCancel', {match:before.room.match.id}, id)
    ]);
    for (const response of responses) assert.equal(response.status, 200, JSON.stringify(response.body));
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, before.revision + 1);
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.match, null);
  });

  test('hai lần hủy khác mã vẫn chỉ hoàn một lần', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người hủy khác mã');
    const opened = await act(db.DB, host.token, created.code, 'matchOpen', {game:'wishes', stake:10000, penalties:['gate', 'pose']});
    assert.equal(opened.status, 200, JSON.stringify(opened.body));
    const before = readRow(db.storage, created.code);
    const responses = await Promise.all([
      act(db.DB, host.token, created.code, 'matchCancel', {match:before.room.match.id}),
      act(db.DB, host.token, created.code, 'matchCancel', {match:before.room.match.id})
    ]);
    assert.ok(responses.some(item => item.status === 200));
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, before.revision + 1);
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.match, null);
  });

  test('sảnh hết hạn hoàn Xu một lần cho hai lần đọc song song', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Sảnh cũ');
    const opened = await act(db.DB, host.token, created.code, 'matchOpen', {game:'market', stake:5000, penalties:['tea', 'gate']});
    assert.equal(opened.status, 200, JSON.stringify(opened.body));
    const before = readRow(db.storage, created.code);
    before.room.match.deadline = Date.now() - 1000;
    before.room.players[created.me].lastSeen = Date.now();
    db.storage.prepare('UPDATE neighborhoods SET state=? WHERE code=?').run(JSON.stringify(before.room), created.code);
    const reads = await Promise.all([state(db.DB, host.token, created.code), state(db.DB, host.token, created.code)]);
    for (const response of reads) {
      assert.equal(response.status, 200, JSON.stringify(response.body));
      assert.equal(response.body.coins, 100000);
      assert.equal(response.body.match, null);
    }
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, before.revision + 1);
    assert.equal(after.room.players[created.me].coins, 100000);
    assert.equal(after.room.match, null);
    await state(db.DB, host.token, created.code);
    assert.equal(readRow(db.storage, created.code).revision, after.revision);
  });

  test('một ghế không bắt đầu được ván góp Xu', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Một ghế');
    const opened = await act(db.DB, host.token, created.code, 'matchOpen', {game:'tray', stake:5000, penalties:['tea', 'gate']});
    assert.equal(opened.status, 200);
    const before = readRow(db.storage, created.code);
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:before.room.match.id});
    assert.equal(started.status, 400);
    assert.equal(started.body.error, 'Ván góp xu cần ít nhất hai người.');
    const after = readRow(db.storage, created.code);
    assert.equal(after.revision, before.revision);
    assert.equal(after.room.players[created.me].coins, 95000);
    assert.equal(JSON.stringify(after.room), JSON.stringify(before.room));
  });

  test('dọn đất và đổi áo ghi đồng thời, cả hai đều còn', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người xây');
    const responses = await Promise.all([
      act(db.DB, host.token, created.code, 'build', {}),
      act(db.DB, host.token, created.code, 'wardrobe', {body:'female', outfit:'ao-dai-jade'})
    ]);
    for (const response of responses) assert.equal(response.status, 200, JSON.stringify(response.body));
    const row = readRow(db.storage, created.code);
    const player = row.room.players[created.me];
    assert.equal(row.revision, 2);
    assert.equal(player.plots['51:plain'].stage, 1);
    assert.deepEqual(player.look, {body:'female', outfit:'ao-dai-jade'});
  });

  test('hai lệnh dọn đất song song chỉ tăng một giai đoạn', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Dọn một lần');
    const responses = await Promise.all([
      act(db.DB, host.token, created.code, 'build', {}),
      act(db.DB, host.token, created.code, 'build', {})
    ]);
    const statuses = responses.map(item => item.status).sort();
    assert.deepEqual(statuses, [200, 400]);
    const row = readRow(db.storage, created.code);
    assert.equal(row.revision, 1);
    assert.equal(row.room.players[created.me].plots['51:plain'].stage, 1);
    assert.equal(row.room.players[created.me].coins, 100000);
  });

  test('cùng mã thao tác không áp dụng lần thứ hai', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Một mã');
    const id = randomUUID();
    const first = await act(db.DB, host.token, created.code, 'wardrobe', {body:'male', outfit:'ao-dai-blue'}, id);
    const second = await act(db.DB, host.token, created.code, 'wardrobe', {body:'female', outfit:'ao-dai-gold'}, id);
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    const row = readRow(db.storage, created.code);
    assert.equal(row.revision, 1);
    assert.deepEqual(row.room.players[created.me].look, {body:'male', outfit:'ao-dai-blue'});
  });
});
