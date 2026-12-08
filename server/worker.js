import {newRoom, addPlayer, advance, act, view} from './engine.js';

const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json = (value,status=200)=>Response.json(value,{status,headers});
const error=(message,status=400)=>json({error:message},status);
const get = (db,code)=>db.prepare('SELECT revision,state FROM neighborhoods WHERE code=?').bind(code).first();
const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
const digest=async (token)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('');
const authenticated=(room,key)=>Object.values(room.players).find(p=>p.secret===key);
async function gameRequest(request,db,path) {
  if (!db) return error('Máy chủ chưa kết nối được kho lưu của xóm.',503);
  const token=request.headers.get('X-Game-Key')||'';
  if(!/^[a-f0-9]{48}$/.test(token))return error('Phiên chơi chưa hợp lệ.',401);
  const key=await digest(token);
  const isCreation=path==='/api/create';
  const isJoin=path==='/api/join';
  const isAct=path==='/api/act';
  const methodAllowed=(path==='/api/state'&&request.method==='GET')||((isCreation||isJoin||isAct)&&request.method==='POST');
  if(!methodAllowed)return error('Không tìm thấy đường dẫn.',404);
  let payload={};
  if(request.method==='POST') {
    if((request.headers.get('Content-Length')||0)>6000)return error('Nội dung quá dài.',413);
    try {
      const text=await request.text();
      if(text.length>6000)return error('Nội dung quá dài.',413);
      payload=JSON.parse(text);
      if(!payload||typeof payload!=='object'||Array.isArray(payload))return error('Yêu cầu không hợp lệ.');
    } catch {return error('Yêu cầu không hợp lệ.');}
  }
  const now=Date.now();
  if(isCreation) {
    const name=String(payload.name??'').trim().slice(0,22);
    if(!name)return error('Nhập tên trước khi tạo xóm.');
    for(let attempt=0;attempt<5;attempt++) {
      const code=roomCode();
      const room=newRoom(code);
      const p=addPlayer(room,key,name,now);
      const row=await db.prepare('INSERT OR IGNORE INTO neighborhoods (code, state) VALUES (?,?)').bind(code,JSON.stringify(room)).run();
      if(row.meta.changes===1)return json(view(room,p,now));
    }
    return error('Chưa tạo được mã xóm. Thử lại nhé.',503);
  }
  const url=new URL(request.url);
  const code=String(payload.code||url.searchParams.get('code')||'').toUpperCase();
  if(!/^[A-Z2-9]{6}$/.test(code))return error('Mã xóm gồm 6 ký tự.');
  for(let attempt=0;attempt<9;attempt++) {
    const row=await get(db,code);
    if(!row)return error('Mã xóm này chưa tồn tại.',404);
    const room=JSON.parse(row.state);
    if(Number.isFinite(room.saveVersion)&&room.saveVersion>1)return error('Bản lưu này mới hơn game đang chạy.',409);
    let p=authenticated(room,key);
    if(!p&&!isJoin)return error('Bạn chưa vào xóm này.',401);
    let changed=advance(room,now);
    try {
      if(isJoin&&!p) {
        if(!String(payload.name??'').trim())return error('Nhập tên trước khi vào xóm.');
        p=addPlayer(room,key,payload.name,now);
        changed=true;
      }
      if(now-p.lastSeen>8000 || isJoin) {p.lastSeen=now;changed=true;}
      if(isAct) {
        if(typeof payload.op!=='string'||!/^[a-f\d-]{20,64}$/i.test(payload.id??''))return error('Thao tác không hợp lệ.');
        if(!p.operations.includes(payload.id)) {
          act(room,p,payload.op,payload.data&&typeof payload.data==='object'?payload.data:{},now);
          p.operations=[...p.operations,payload.id].slice(-40);p.lastSeen=now;changed=true;
          advance(room,now);
        }
      }
    } catch(e) {return error(e.message);}
    if(!changed)return json(view(room,p,now));
    const updated=await db.prepare('UPDATE neighborhoods SET state=?, revision=revision+1 WHERE code=? AND revision=?')
      .bind(JSON.stringify(room),code,row.revision).run();
    if(updated.meta.changes===1)return json(view(room,p,now));
  }
  return error('Xóm đang bận. Thử lại một lần nhé.',409);
}
export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if (path.startsWith('/api/')) {
      try {return await gameRequest(request,env.DB,path);}
      catch(err) {console.error('Room request failed',err.message);return error('Xóm đang gián đoạn. Thử lại sau một lát nhé.',503);}
    }
    const asset=ASSETS[path==='/'?'/index.html':path];
    if(!asset)return new Response('Không tìm thấy trang.',{status:404});
    const [type,body]=asset;
    const content=type==='image/webp'?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body;
    return new Response(content,{headers:{...headers,'Content-Type':type,'Cache-Control':path.includes('.webp')?'public, max-age=3600':'no-cache'}});
  }
};
