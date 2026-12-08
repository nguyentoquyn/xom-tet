import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import worker from '../server/worker.js';
import {games, marketItems} from '../web/rules.js';

const schema = readFileSync('drizzle/0000_neighborhoods.sql', 'utf8').replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
const neighborSeat = {id:'npc-market', name:'Hàng xóm'};
const needTwo = 'Ván góp xu cần ít nhất hai người.';
const unevenTeams = 'Trò đi chợ cần hai đội bằng người.';

function keyPair() {
  const token = randomBytes(24).toString('hex');
  const secret = createHash('sha256').update(token).digest('hex');
  return {token, secret};
}
function openDb() {
  const dir = mkdtempSync(join(tmpdir(), 'xom-tet-t23-'));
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
function assertNoMachineSeat(match) {
  assert.equal(match.npcSeats, undefined);
  assert.equal(match.ids.includes('npc-market'), false);
}

describe('ghế hoạt động', {concurrency:1}, () => {
  let db;
  before(() => { db = openDb(); });
  after(() => db?.close());

  test('games giữ tên và khai số ghế', () => {
    assert.equal(games.tray.name, 'Bưng mâm qua sân');
    assert.equal(games.market.name, 'Đi chợ với 50.000');
    assert.equal(games.wishes.name, 'Chúc Tết có từ khóa');
    assert.deepEqual(games.tray.seats, {real:1, npc:0});
    assert.deepEqual(games.market.seats, {real:1, npc:0, friendlyNpc:neighborSeat});
    assert.deepEqual(games.wishes.seats, {real:1, npc:0});
    assert.equal(Object.hasOwn(games.tray.seats, 'friendlyNpc'), false);
    assert.equal(Object.hasOwn(games.wishes.seats, 'friendlyNpc'), false);
  });

  test('đi chợ giao hữu một người có đúng một ghế Hàng xóm và không cộng xu', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Mai');
    const opened = await openMatch(db.DB, host.token, created.code, 'market', 0);
    assert.equal(opened.coins, 100000);
    assert.equal(opened.match.npcSeats, undefined);
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    assert.equal(started.body.match.status, 'play');
    assert.deepEqual(started.body.match.ids, [created.me]);
    assert.deepEqual(started.body.match.npcSeats, [neighborSeat]);
    assert.equal(started.body.coins, 100000);
    assert.equal(started.body.players.some(player => player.id === 'npc-market'), false);

    const refused = await act(db.DB, host.token, created.code, 'matchCancel', {match:opened.match.id});
    assert.equal(refused.status, 400);
    assert.equal(refused.body.error, 'Chỉ người mở ván được thực hiện.');
    const playing = readRow(db.storage, created.code);
    assert.deepEqual(playing.room.match.npcSeats, [neighborSeat]);
    assert.deepEqual(playing.room.match.ids, [created.me]);
    assert.equal(Object.hasOwn(playing.room.players, 'npc-market'), false);
    assert.equal(playing.room.players[created.me].coins, 100000);
    assert.deepEqual(Object.keys(playing.room.match.teams), [created.me]);

    for (const item of started.body.match.list) {
      const goods = marketItems.find(entry => entry.id === item);
      const shop = goods.a <= goods.b ? 'a' : 'b';
      const bought = await act(db.DB, host.token, created.code, 'matchMarket', {match:opened.match.id, item, shop});
      assert.equal(bought.status, 200, JSON.stringify(bought.body));
      assert.equal(bought.body.coins, 100000);
    }
    const done = await act(db.DB, host.token, created.code, 'matchMarket', {match:opened.match.id, item:'submit'});
    assert.equal(done.status, 200, JSON.stringify(done.body));
    assert.equal(done.body.match.status, 'result');
    assert.deepEqual(done.body.match.ids, [created.me]);
    assert.deepEqual(done.body.match.npcSeats, [neighborSeat]);
    assert.deepEqual(done.body.match.result.winners, [created.me]);
    assert.equal(done.body.match.result.ranking.length, 1);
    assert.equal(done.body.match.result.ranking[0].id, created.me);
    assert.ok(done.body.match.result.ranking[0].score >= 50000);
    assert.equal(done.body.coins, 100000);
    assert.equal(done.body.penalty, null);
    const row = readRow(db.storage, created.code);
    assert.equal(Object.keys(row.room.players).length, 1);
    assert.equal(row.room.players[created.me].coins, 100000);
    assert.equal(Object.hasOwn(row.room.players, 'npc-market'), false);
    assert.deepEqual(row.room.match.ids, [created.me]);
  });

  test('đi chợ góp 5000 hoặc 10000 với một người vẫn cần hai người thật', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Một ghế');
    for (const stake of [5000, 10000]) {
      const opened = await openMatch(db.DB, host.token, created.code, 'market', stake);
      assert.equal(opened.coins, 100000 - stake);
      const before = readRow(db.storage, created.code);
      const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
      assert.equal(started.status, 400);
      assert.equal(started.body.error, needTwo);
      const after = readRow(db.storage, created.code);
      assert.equal(after.revision, before.revision);
      assert.equal(after.room.players[created.me].coins, 100000 - stake);
      assert.equal(JSON.stringify(after.room), JSON.stringify(before.room));
      assert.equal(after.room.match.npcSeats, undefined);
      const cancelled = await act(db.DB, host.token, created.code, 'matchCancel', {match:opened.match.id});
      assert.equal(cancelled.status, 200, JSON.stringify(cancelled.body));
      assert.equal(cancelled.body.coins, 100000);
      assert.equal(cancelled.body.match, null);
    }
  });

  test('hai người thật góp 5000 đi chợ không thêm ghế máy', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Chủ');
    const opened = await openMatch(db.DB, host.token, created.code, 'market', 5000);
    const guest = await sitDown(db.DB, created.code, 'Lan');
    const before = readRow(db.storage, created.code);
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    assert.equal(started.body.match.status, 'play');
    assertNoMachineSeat(started.body.match);
    assert.deepEqual(started.body.match.ids, [created.me, guest.id]);
    const row = readRow(db.storage, created.code);
    assert.equal(row.revision, before.revision + 1);
    assert.equal(row.room.match.npcSeats, undefined);
    assert.deepEqual(row.room.match.ids, [created.me, guest.id]);
    assert.deepEqual(Object.keys(row.room.match.teams).sort(), [created.me, guest.id].sort());
    assert.equal(row.room.players[created.me].coins, 95000);
    assert.equal(row.room.players[guest.id].coins, 95000);
    assert.equal(Object.hasOwn(row.room.players, 'npc-market'), false);
    assert.equal(Object.keys(row.room.players).length, 2);
  });

  test('đi chợ giao hữu hai người không ghế máy, ba người vẫn phải chẵn', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Chủ chợ');
    const opened = await openMatch(db.DB, host.token, created.code, 'market', 0);
    const guest = await sitDown(db.DB, created.code, 'Lan');
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    assert.equal(started.body.match.status, 'play');
    assertNoMachineSeat(started.body.match);
    assert.deepEqual(started.body.match.ids, [created.me, guest.id]);
    assert.equal(started.body.coins, 100000);
    const paired = readRow(db.storage, created.code);
    assert.equal(paired.room.match.npcSeats, undefined);
    assert.equal(paired.room.players[created.me].coins, 100000);
    assert.equal(paired.room.players[guest.id].coins, 100000);

    const crowdHost = keyPair();
    const crowd = await createRoom(db.DB, crowdHost.token, 'Chủ đông');
    const crowdOpen = await openMatch(db.DB, crowdHost.token, crowd.code, 'market', 0);
    const first = await sitDown(db.DB, crowd.code, 'An');
    const second = await sitDown(db.DB, crowd.code, 'Bình');
    const before = readRow(db.storage, crowd.code);
    const rejected = await act(db.DB, crowdHost.token, crowd.code, 'matchStart', {match:crowdOpen.match.id});
    assert.equal(rejected.status, 400);
    assert.equal(rejected.body.error, unevenTeams);
    const after = readRow(db.storage, crowd.code);
    assert.equal(after.revision, before.revision);
    assert.equal(JSON.stringify(after.room), JSON.stringify(before.room));
    assert.equal(after.room.match.status, 'lobby');
    assert.equal(after.room.match.npcSeats, undefined);
    assert.deepEqual(after.room.match.ids, [crowd.me, first.id, second.id]);
    for (const id of after.room.match.ids) assert.equal(after.room.players[id].coins, 100000);
  });

  test('bưng mâm giao hữu không ghế máy, góp xu hai người vẫn bắt đầu', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người bưng');
    const opened = await openMatch(db.DB, host.token, created.code, 'tray', 0);
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    assert.equal(started.body.match.status, 'play');
    assert.equal(started.body.coins, 100000);
    assertNoMachineSeat(started.body.match);
    const solo = readRow(db.storage, created.code);
    assert.deepEqual(Object.keys(solo.room.match.trays), [created.me]);
    assert.equal(solo.room.match.npcSeats, undefined);
    assert.equal(solo.room.players[created.me].coins, 100000);

    const paidHost = keyPair();
    const paid = await createRoom(db.DB, paidHost.token, 'Chủ mâm');
    const paidOpen = await openMatch(db.DB, paidHost.token, paid.code, 'tray', 5000);
    const guest = await sitDown(db.DB, paid.code, 'Lan');
    const paidStart = await act(db.DB, paidHost.token, paid.code, 'matchStart', {match:paidOpen.match.id});
    assert.equal(paidStart.status, 200, JSON.stringify(paidStart.body));
    assert.equal(paidStart.body.match.status, 'play');
    assertNoMachineSeat(paidStart.body.match);
    assert.deepEqual(paidStart.body.match.ids, [paid.me, guest.id]);
    const row = readRow(db.storage, paid.code);
    assert.deepEqual(Object.keys(row.room.match.trays).sort(), [paid.me, guest.id].sort());
    assert.equal(row.room.match.npcSeats, undefined);
    assert.equal(row.room.players[paid.me].coins, 95000);
    assert.equal(row.room.players[guest.id].coins, 95000);
  });

  test('chúc Tết giao hữu không ghế máy, Cô Hạnh chấm theo hoa mai', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người chúc');
    const opened = await openMatch(db.DB, host.token, created.code, 'wishes', 0);
    const started = await act(db.DB, host.token, created.code, 'matchStart', {match:opened.match.id});
    assert.equal(started.status, 200, JSON.stringify(started.body));
    assert.equal(started.body.match.status, 'play');
    assertNoMachineSeat(started.body.match);
    assert.equal(started.body.coins, 100000);
    const [first, second] = started.body.match.words;
    const sentence = `Chúc một năm mới có ${first} và có ${second} thật vui.`;
    const wished = await act(db.DB, host.token, created.code, 'matchWish', {
      match:opened.match.id,
      text:sentence
    });
    assert.equal(wished.status, 200, JSON.stringify(wished.body));
    assert.equal(wished.body.match.status, 'result');
    assert.equal(wished.body.match.myVote, undefined);
    const picked = sentence.toLocaleLowerCase('vi').includes('hoa mai');
    const judge = wished.body.match.result.judge;
    assert.equal(judge.picked, picked);
    assert.equal(judge.reason, picked
      ? 'Cô Hạnh chọn lời chúc vì có hoa mai.'
      : 'Cô Hạnh chưa chọn, vì lời chúc không có hoa mai.');
    assert.deepEqual(wished.body.match.result.winners, picked ? [created.me] : []);
    assert.equal(wished.body.match.result.ranking.length, 1);
    assert.equal(wished.body.match.result.ranking[0].score, picked ? 1 : 0);
    assert.equal(wished.body.coins, 100000);
    assert.equal(wished.body.penalty, null);
    const row = readRow(db.storage, created.code);
    assert.equal(row.room.match.npcSeats, undefined);
    assert.equal(row.room.match.result.judge.picked, picked);
    assert.deepEqual(row.room.match.votes, {});
    assert.deepEqual(Object.keys(row.room.match.wishes), [created.me]);
    assert.equal(Object.hasOwn(row.room.players, 'npc-market'), false);
    assert.equal(row.room.players[created.me].coins, 100000);

    const paidHost = keyPair();
    const paid = await createRoom(db.DB, paidHost.token, 'Chúc góp');
    const paidOpen = await openMatch(db.DB, paidHost.token, paid.code, 'wishes', 10000);
    const before = readRow(db.storage, paid.code);
    const rejected = await act(db.DB, paidHost.token, paid.code, 'matchStart', {match:paidOpen.match.id});
    assert.equal(rejected.status, 400);
    assert.equal(rejected.body.error, needTwo);
    const after = readRow(db.storage, paid.code);
    assert.equal(after.revision, before.revision);
    assert.equal(JSON.stringify(after.room), JSON.stringify(before.room));
    assert.equal(after.room.players[paid.me].coins, 90000);
    assert.equal(after.room.match.npcSeats, undefined);
  });

  test('hủy ván đi chợ chỉ hoàn người trong ids', async () => {
    const host = keyPair();
    const created = await createRoom(db.DB, host.token, 'Người hủy');
    const opened = await openMatch(db.DB, host.token, created.code, 'market', 5000);
    const guest = await sitDown(db.DB, created.code, 'Lan');
    const before = readRow(db.storage, created.code);
    assert.deepEqual(before.room.match.ids, [created.me, guest.id]);
    assert.equal(before.room.players[created.me].coins, 95000);
    assert.equal(before.room.players[guest.id].coins, 95000);
    const cancelled = await act(db.DB, host.token, created.code, 'matchCancel', {match:opened.match.id});
    assert.equal(cancelled.status, 200, JSON.stringify(cancelled.body));
    assert.equal(cancelled.body.coins, 100000);
    assert.equal(cancelled.body.match, null);
    const row = readRow(db.storage, created.code);
    assert.equal(row.revision, before.revision + 1);
    assert.equal(row.room.match, null);
    assert.equal(row.room.players[created.me].coins, 100000);
    assert.equal(row.room.players[guest.id].coins, 100000);
    assert.equal(Object.hasOwn(row.room.players, 'npc-market'), false);
    assert.equal(Object.keys(row.room.players).length, 2);
  });
});
