import {residentActions,sceneResidents} from '../web/npc-catalog.js';
import { stages, products, games, marketItems, penalties, gifts } from '../web/rules.js';
import {atlasProvinces,atlasAreaAvailable,atlasStart,atlasPlace,atlasPlotKey,souvenirPrice} from '../web/territory.js';

import {defaultLook,districtCount,housePlans,housePlan,houseRequirements,playerScope,roofOptions,roomDefaults,tourPrices,wardrobeIds} from '../web/homestead.js';

const random = (max) => crypto.getRandomValues(new Uint32Array(1))[0] % max;
const uid = () => crypto.randomUUID();
const check = (ok, msg) => { if (!ok) throw new Error(msg); };
const label = (obj, key) => Object.hasOwn(obj, key) ? obj[key] : undefined;
const minute = 60000;
const clampText = (value, limit) => String(value ?? '').trim().slice(0, limit);
const active = (p, now) => now - p.lastSeen < 22000;
const say = (room, p, text, now, to = null) => {
  room.chat.push({id:uid(),from:p?.id ?? null,to,text,at:now});
  room.chat = room.chat.slice(-100);
};
const saveMemory = (room, caption, now) => {
  room.memories.unshift({id:uid(),caption,at:now});
  room.memories = room.memories.slice(0,30);
};
const initialPlot=()=>({stage:0,decor:{},buildUntil:0,open:true,xongBy:null,plan:'rural',roofParts:0});
const ownPlot=p=>p.plots[atlasPlotKey(p.location)];
export function normalizeLocation(p) {
  if (p.plots) return false;
  const startingKey=atlasPlotKey(atlasStart);
  p.plots={[startingKey]:{
    stage:p.stage??0,decor:p.decor??{},buildUntil:p.buildUntil??0,open:p.open??true,xongBy:p.xongBy??null
  }};
  p.location={...atlasStart};
  p.homeKey=startingKey;
  p.stamps={};
  p.souvenirs={};
  delete p.stage; delete p.decor; delete p.buildUntil; delete p.open; delete p.xongBy;
  return true;
}
function requirePlot(p) {
  check(!p.location.landmark,'Đi đến khu dân cư để dựng nhà.');
  check(!p.visiting,'Bạn đang ghé nhà người khác.');
  const plot=ownPlot(p);
  check(plot,'Hãy chọn Lập nhà ở đây để nhận lô đất.');
  return plot;
}
function landAt(p,location) {
  p.location=location;
  p.zone='home';p.section=0;p.inside=false;
  p.x=location.landmark?47:46;p.y=location.landmark?78:74;
  p.visiting=null;p.visitKey=null;p.visitReturn=null;
}
function plotSummary(key,plot) {
  const [province,area]=key.split(':');
  return {key,province,area,stage:plot.stage,open:plot.open,plan:housePlan(plot.plan).id};
}
export function newRoom(code) {
  return {code, host:null, players:{}, chat:[], jobs:[], match:null, memories:[]};
}
export function addPlayer(room, secret, name, now) {
  const existing = Object.values(room.players).find((p)=>p.secret===secret);
  if (existing) return existing;
  check(Object.keys(room.players).length < 8,'Xóm đã đủ 8 người.');
  const p = {
    id:uid(), secret, name:clampText(name,22)||'Hàng xóm', coins:100000,
    goods:{log:0,wood:0,stone:0,mortar:0,nails:0,tiles:0,lantern:0,apricot:0,table:0},
    plots:{[atlasPlotKey(atlasStart)]:initialPlot()}, location:{...atlasStart}, homeKey:atlasPlotKey(atlasStart),
    stamps:{}, souvenirs:{}, inbox:[], lastSeen:now,
    gatheredAt:0, zone:'home', x:36, y:72, section:0, inside:false, look:{...defaultLook}, visiting:null, delivery:0, penalty:null, xongBy:null,
    timeAt:0, operations:[]
  };
  room.players[p.id]=p;
  room.host ||= p.id;
  say(room,null,p.name+' vừa về xóm.',now);
  return p;
}
function pay(p, amount) {
  check(p.coins>=amount,'Ví chưa đủ Xu Tết.');
  p.coins-=amount;
}
function resource(p,key,n) {
  check(p.goods[key]>=n,'Kho chưa đủ vật liệu.');
  p.goods[key]-=n;
}
function takeMaterials(p,need) {
  for(const [k,n] of Object.entries(need))check(p.goods[k]>=n,'Kho thiếu '+n+' '+products[k].name.toLowerCase()+'.');
  for(const [k,n] of Object.entries(need))resource(p,k,n);
}
function build(room,p,hire,now) {
  const plot=requirePlot(p);
  check(!plot.buildUntil,'Thợ đang làm, chờ một lát nhé.');
  check(plot.stage<3,'Lợp từng phần mái để hoàn thành nhà.');
  if(hire)check(plot.stage===2,'Có thể thuê thợ ở công đoạn dựng khung.');
  const plan=housePlan(plot.plan);
  if(hire||plot.stage===0)pay(p,hire?8000:plan.price);
  takeMaterials(p,houseRequirements(plan,plot.stage));
  if(hire)plot.buildUntil=now+12000;
  else plot.stage++;
}
function installRoof(room,p,a,now) {
  const plot=requirePlot(p);
  const mask=plot.roofParts||0;
  check(plot.stage===3&&!plot.buildUntil,'Dựng khung nhà trước khi lợp mái.');
  check(roofOptions.some(part=>part.bit===a.part)&&!(mask&a.part),'Phần mái này đã được lợp.');
  check(a.part!==4||mask===3,'Lợp hai bên trước khi đặt ngói nóc.');
  if(!mask)takeMaterials(p,houseRequirements(housePlan(plot.plan),3));
  plot.roofParts=mask|a.part;
  if(plot.roofParts===7){
    plot.stage=4;
    saveMemory(room,p.name+' đã hoàn thành '+housePlan(plot.plan).name.toLocaleLowerCase('vi')+'.',now);
  }
}
function enteredPlot(room,p) {
  const guest=p.visiting&&room.players[p.visiting];
  return guest?guest.plots[p.visitKey||guest.homeKey]:ownPlot(p);
}
function moveCoordinate(value,min,max,fallback) {
  return Math.round(Math.max(min,Math.min(max,Number(value)||fallback))*100)/100;
}
function settle(room,m,now) {
  const ranked=m.ids.map(id=>({id,score:0,ms:0}));
  let wishJudge=null;
  if (m.game==='tray') {
    for (const r of ranked) {
      const t=m.trays[r.id];
      r.score=Number(t.done)*100+t.goods;
      r.ms=t.done ? t.finished-m.started : Number.MAX_SAFE_INTEGER;
    }
  } else if(m.game==='market') {
    for (const r of ranked) {
      const team=m.teams[r.id];
      const basket=m.carts[team];
      r.score=basket.done ? basket.balance+50000 : Object.keys(basket.items).length;
      r.ms=basket.done?basket.finished-m.started:Number.MAX_SAFE_INTEGER;
    }
  } else {
    const hanh=m.game==='wishes'&&m.ids.length===1&&m.stake===0?sceneResidents(false).find(n=>n.id==='me-hanh'):null;
    for (const r of ranked) {
      r.score=Object.values(m.votes).filter(id=>id===r.id).length;
      if (hanh&&m.wishes[r.id]) {
        const picked=hanh.taste.every(word=>m.wishes[r.id].toLocaleLowerCase('vi').includes(word));
        r.score=picked?1:0;
        wishJudge={id:hanh.id,name:hanh.name,taste:hanh.taste.slice(),picked,
          reason:picked?'Cô Hạnh chọn lời chúc vì có hoa mai.':'Cô Hạnh chưa chọn, vì lời chúc không có hoa mai.'};
      }
    }
  }
  ranked.sort((a,b)=>b.score-a.score||a.ms-b.ms);
  const best=ranked[0];
  const worst=ranked.at(-1);
  const winners=ranked.filter(r=>r.score===best.score&&r.ms===best.ms).map(r=>r.id);
  const losers=ranked.filter(r=>r.score===worst.score&&r.ms===worst.ms).map(r=>r.id);
  const validWin=m.game==='market' ? best.score>=50000 && (m.ids.length===1 || winners.length===m.ids.length/2) : (winners.length===1 && best.score>=(m.game==='tray'?100:1));
  const awarded=ranked.map((r)=>({...r,name:room.players[r.id].name}));
  if (validWin && m.ids.length>1) {
    const share=m.stake*m.ids.length/winners.length;
    for (const id of winners) room.players[id].coins+=share;
    if (m.game==='market' || losers.length===1) {
      for (const id of losers) room.players[id].penalty={choices:m.penalties,chosen:null};
    }
  } else {
    for (const id of m.ids) room.players[id].coins+=m.stake;
  }
  m.status='result';
  m.result={ranking:awarded,winners:validWin ? winners : [], refunded:!validWin && m.stake>0,at:now};
  if(wishJudge)m.result.judge=wishJudge;
}
function startGame(m,now) {
  m.status='play';
  m.started=now;
  m.deadline=now+(m.game==='market'?65000: m.game==='wishes'?50000:45000);
  if(m.game==='tray') {
    m.track=Array.from({length:6},()=>['left','right','center'][random(3)]);
    m.trays=Object.fromEntries(m.ids.map(id=>[id,{at:0,goods:5,done:false,finished:0,nextAt:now}]));
  }
  if(m.game==='market') {
    m.teams=Object.fromEntries(m.ids.map((id,i)=>[id,i%2]));
    const items=[...marketItems];
    m.list=Array.from({length:4},()=>items.splice(random(items.length),1)[0].id);
    m.carts=[0,1].map(()=>({balance:50000,items:{},done:false,finished:0}));
  }
  if(m.game==='wishes') {
    const options=[['quýt','áo dài'],['lì xì','trà đào'],['mứt gừng','mèo'],['hoa mai','đồng hồ']];
    m.words=options[random(options.length)];
    m.wishes={}; m.votes={};
  }
}
export function advance(room,now) {
  let changed=false;
  for(const p of Object.values(room.players)) {
    if(normalizeLocation(p)) changed=true;
    for(const plot of Object.values(p.plots)) {
      if(!plot.buildUntil||plot.buildUntil>now)continue;
      plot.buildUntil=0;plot.stage++;changed=true;
      say(room,null,'Thợ đã dựng xong khung nhà của '+p.name+'.',now);
    }
  }
  for(const job of room.jobs) {
    if(job.status!=='done' && job.status!=='expired' && job.until<=now) {
      job.status='expired'; room.players[job.owner].coins+=job.cost; changed=true;
    }
  }
  const m=room.match;
  if(!m) return changed;
  if(m.status==='lobby' && now>=m.deadline) {
    for(const id of m.ids) room.players[id].coins+=m.stake;
    room.match=null; return true;
  }
  if(m.status==='play' && m.game==='wishes' && (Object.keys(m.wishes).length===m.ids.length || m.deadline<=now)) {
    if(Object.keys(m.wishes).length<2) settle(room,m,now);
    else {m.status='vote';m.deadline=now+35000;}
    return true;
  }
  if (['play','vote'].includes(m.status) && (
    m.deadline<=now ||
    (m.game==='tray'&&Object.values(m.trays).every(t=>t.done)) ||
    (m.game==='market'&&m.carts.slice(0,m.ids.length===1?1:2).every(c=>c.done)) ||
    (m.status==='vote'&&Object.keys(m.votes).length===m.ids.length)
  )) {
    settle(room,m,now);
    return true;
  }
  return changed;
}
function actionAllowed(room,p,id) {
  const other=Object.hasOwn(room.players,id)?room.players[id]:null;
  check(other && other.id!==p.id,'Không thấy người hàng xóm này.');
  return other;
}
function attachNpcSeats(m) {
  const seats=games[m.game].seats;
  const fill=seats&&seats.npc===0?seats.friendlyNpc:null;
  if(!fill||m.stake!==0||m.ids.length!==seats.real) return;
  m.npcSeats=[{id:fill.id,name:fill.name}];
}
function handleMatch(room,p,op,a,now) {
  const m=room.match;
  if(op==='matchOpen') {
    check(!m || m.status==='result','Xóm đang có một ván.');
    check(label(games,a.game),'Không tìm thấy trò.');
    check([0,5000,10000].includes(a.stake),'Mức góp không hợp lệ.');
    const choices=[...new Set(Array.isArray(a.penalties)?a.penalties.filter(k=>label(penalties,k)):[])].slice(0,2);
    check(choices.length===2,'Chọn hai hình phạt.');
    pay(p,a.stake);
    room.match={id:uid(),owner:p.id,game:a.game,stake:a.stake,penalties:choices,ids:[p.id],status:'lobby',deadline:now+2*minute,predictions:{}};
    say(room,null,p.name+' mở ván '+games[a.game].name+'.',now);
    return;
  }
  check(m && a.match===m.id,'Ván chơi đã đổi.');
  if(op==='matchJoin') {
    check(m.status==='lobby'&&!m.ids.includes(p.id),'Ván đã bắt đầu hoặc bạn đã tham gia.');
    pay(p,m.stake);m.ids.push(p.id);delete m.predictions[p.id];return;
  }
  if(op==='matchPredict') {
    check(m.status==='lobby'&&!m.ids.includes(p.id)&&m.ids.includes(a.target),'Bạn chỉ được dự đoán trước khi ván bắt đầu.');
    check(!m.predictions[p.id],'Bạn đã chốt dự đoán.');
    m.predictions[p.id]=a.target;return;
  }
  if(op==='matchStart'||op==='matchCancel') {
    check(m.owner===p.id&&m.status==='lobby','Chỉ người mở ván được thực hiện.');
    if(op==='matchCancel') {for(const id of m.ids)room.players[id].coins+=m.stake;room.match=null;}
    else {
      check(m.ids.length>1 || m.stake===0,'Ván góp xu cần ít nhất hai người.');
      check(m.game!=='market'||m.ids.length===1||m.ids.length%2===0,'Trò đi chợ cần hai đội bằng người.');
      attachNpcSeats(m);
      startGame(m,now);
    }
    return;
  }
  if(op==='matchMemory') {
    check(m.status==='result'&&!m.saved,'Ván này đã được lưu hoặc chưa kết thúc.');
    const caption=clampText(a.caption,90);
    saveMemory(room,games[m.game].name+(caption?' · '+caption:''),now);m.saved=true;return;
  }
  check(m.ids.includes(p.id),'Bạn đang xem ván này.');
  if(op==='matchVote') {
    check(m.status==='vote' && m.wishes[a.target] && a.target!==p.id && !m.votes[p.id],'Phiếu bình chọn không hợp lệ.');
    m.votes[p.id]=a.target; return;
  }
  check(m.status==='play','Ván đã kết thúc.');
  if(op==='matchTray') {
    check(m.game==='tray','Ván này dùng luật khác.');
    const t=m.trays[p.id]; 
    check(!t.done && t.nextAt<=now && ['left','center','right'].includes(a.move),'Chờ tới đoạn tiếp theo.');
    if(m.track[t.at]!==a.move) t.goods=Math.max(0,t.goods-1);
    t.at++;t.nextAt=now+425;
    if(t.at===m.track.length){t.done=true;t.finished=now;}
    return;
  }
  if(op==='matchMarket') {
    check(m.game==='market','Ván này dùng luật khác.');
    const basket=m.carts[m.teams[p.id]];
    check(!basket.done,'Đội đã giao đơn.');
    if(a.item==='submit') {
      check(m.list.every(id=>basket.items[id]),'Đơn hàng còn thiếu món.');
      basket.done=true;basket.finished=now;return;
    }
    const item=marketItems.find(x=>x.id===a.item);
    check(item && m.list.includes(item.id),'Món này không có trong đơn.');
    const price=a.shop==='a'?item.a:item.b;
    check(!basket.items[item.id]&&price<=basket.balance,'Đã mua món này hoặc không đủ ngân sách.');
    basket.items[item.id]=price;basket.balance-=price;return;
  }
  if(op==='matchWish') {
    check(m.game==='wishes'&&!m.wishes[p.id],'Bạn đã gửi lời chúc hoặc ván dùng luật khác.');
    const line=clampText(a.text,160);
    check(line.length>=12&&m.words.every(word=>line.toLocaleLowerCase('vi').includes(word)),'Viết một lời chúc có đủ hai từ khóa.');
    m.wishes[p.id]=line;return;
  }
  throw new Error('Thao tác chưa được hỗ trợ.');
}
export function act(room,p,op,a,now) {
  if(op.startsWith('match')) {handleMatch(room,p,op,a,now);return;}
  switch(op) {
    case 'atlasTravel': {
      const province=atlasProvinces[a.province];
      check(province&&Object.hasOwn(atlasProvinces,a.province),'Địa phương không tồn tại.');
      const place=a.landmark?atlasPlace(province,a.landmark):null;
      check(a.landmark ? place : atlasAreaAvailable(province,a.area),'Điểm đến không hợp lệ.');
      landAt(p,{province:province.code,area:place?null:a.area,landmark:place?place.key:null});
      if(ownPlot(p))p.homeKey=atlasPlotKey(p.location);
      break;
    }
    case 'atlasClaim': {
      const key=atlasPlotKey(p.location);
      check(key&&!p.visiting,'Chọn khu dân cư để nhận lô đất.');
      if(!p.plots[key])p.plots[key]=initialPlot();
      p.homeKey=key;
      break;
    }
    case 'atlasStamp': {
      const place=atlasPlace(atlasProvinces[p.location.province],p.location.landmark);
      check(place,'Hãy ghé một điểm du lịch.');
      if(place.type==='play')check(a.answer===p.location.province,'Thử lại nhé. Đáp án là địa phương có điểm đến này.');
      p.stamps[place.key] ||= now;
      break;
    }
    case 'atlasSouvenir': {
      const place=atlasPlace(atlasProvinces[p.location.province],p.location.landmark);
      check(place?.type==='shop','Điểm này không có quầy lưu niệm.');
      pay(p,souvenirPrice);
      p.souvenirs[place.key]=(p.souvenirs[place.key]||0)+1;
      break;
    }
    case 'move': {
      const scope=playerScope(p);
      if((a.scope&&a.scope!==scope)||(!a.scope&&(p.location.landmark||p.inside||p.section)))break;
      p.x=moveCoordinate(a.x,4,96,46);p.y=moveCoordinate(a.y,9,93,74);
      if(p.location.landmark||p.inside)break;
      p.zone=['home','market','gather','festival'].includes(a.zone)?a.zone:'home';
      if(p.zone!=='home'){p.visiting=null;p.visitKey=null;p.visitReturn=null;}
      break;
    }
    case 'resident': {
      const scope=playerScope(p);
      check(!p.inside&&a.scope===scope,'NPC đã ở khu khác.');
      const resident=sceneResidents(Boolean(p.location.landmark)).find(npc=>npc.id===a.npc);
      check(resident&&Object.hasOwn(residentActions,a.verb),'Không gặp được người này.');
      const action=residentActions[a.verb];
      const id=scope+'|'+resident.id;
      const current=p.residentRelations?.[id]||0;
      check(!(a.verb==='greet'&&current<=-3),'Người này đang tránh bạn.');
      check(!(a.verb==='apologize'&&current>=0),'Chưa có gì để xin lỗi.');
      check((p.residentReadyAt||0)<=now,'Chờ người đó phản ứng một lát.');
      const relations=p.residentRelations||={};
      const score=Math.max(-8,Math.min(8,(relations[id]||0)+action.change));
      p.residentRelations=Object.fromEntries([...Object.entries(relations).filter(([key])=>key!==id),[id,score]].slice(-96));
      p.residentReadyAt=now+action.delay;
      room.residentEvents=(room.residentEvents||[]).filter(event=>now-event.at<9000).slice(-23);
      room.residentEvents.push({id:uid(),npc:resident.id,verb:a.verb,actor:p.id,scope,at:now});
      saveMemory(room,p.name+' đã '+action.label.toLocaleLowerCase('vi')+' '+resident.name+'.',now);
      break;
    }
    case 'wrap': {
      check(!p.inside&&a.scope===playerScope(p)&&(a.side===1||a.side===-1),'Lối này không nối sang khu kế tiếp.');
      p.section=((p.section||0)+a.side+districtCount)%districtCount;
      p.x=a.side===1?4.5:95.5;p.y=70;
      if(a.fromMenu===true){
        const localMarket=p.location.province==='51'&&p.location.area==='plain'&&!p.location.landmark&&p.section===3;
        p.x=localMarket?39:46;p.y=localMarket?72:74;
      }
      break;
    }
    case 'homeSection':
      check(!p.location.landmark&&!p.inside,'Bạn đang ở một điểm tham quan hoặc trong nhà.');
      p.section=0;p.x=32;p.y=75;p.zone='home';
      break;
    case 'wardrobe':
      check(['female','male'].includes(a.body)&&wardrobeIds.includes(a.outfit),'Bộ trang phục không hợp lệ.');
      p.look={body:a.body,outfit:a.outfit};
      break;
    case 'plan': {
      const plot=requirePlot(p);
      check(plot.stage===0,'Chọn mẫu trước khi bắt đầu dựng nhà.');
      check(Object.hasOwn(housePlans,a.id),'Mẫu nhà chưa có trong danh mục.');
      plot.plan=a.id;
      break;
    }
    case 'roof':
      installRoof(room,p,a,now);break;
    case 'insideEnter': {
      const plot=enteredPlot(room,p);
      check(!p.location.landmark&&!p.section&&!p.inside&&plot?.stage===4,'Cần hoàn thành nhà trước khi vào.');
      check(!p.visiting||plot.open||active(room.players[p.visiting],now),'Chủ nhà đang vắng và đã đóng cửa.');
      p.inside=true;p.zone='home';p.x=50;p.y=88;
      break;
    }
    case 'insideExit':
      check(p.inside,'Bạn đang ở ngoài nhà.');
      p.inside=false;p.x=32;p.y=75;
      break;
    case 'insideUse': {
      const plot=enteredPlot(room,p);
      check(p.inside&&plot?.stage===4&&Object.hasOwn(roomDefaults,a.object),'Hãy đi vào nhà và tới gần đồ vật.');
      const objects=plot.objects||={...roomDefaults};
      if(a.object==='chair')objects.chair=(objects.chair+1)%3;
      else if(a.object==='tea')objects.tea=(objects.tea+1)%5;
      else objects[a.object]=!objects[a.object];
      break;
    }
    case 'tourPurchase': {
      check(p.location.landmark&&Object.hasOwn(tourPrices,a.kind),'Hãy ghé quầy trong khu du lịch.');
      pay(p,tourPrices[a.kind]);
      const goods=p.tourGoods||={snack:0,gift:0};
      goods[a.kind]++;
      break;
    }
    case 'visit': {
      if(!a.target) {
        landAt(p,p.visitReturn||p.location);
        break;
      }
      const other=actionAllowed(room,p,a.target);
      const key=a.plot||other.homeKey;
      const plot=Object.hasOwn(other.plots,key)?other.plots[key]:null;
      check(plot,'Người này chưa lập nhà ở khu vực đó.');
      const delivery=room.jobs.some(j=>j.owner===other.id&&j.taker===p.id&&j.status==='taken');
      check(plot.open||active(other,now)||delivery,'Chủ nhà đang vắng và chưa mở cửa đón khách.');
      p.visitReturn=p.visiting?(p.visitReturn||{...atlasStart}):p.location;
      const [province,area]=key.split(':');
      p.location={province,area,landmark:null};p.section=0;p.inside=false;
      p.visiting=other.id;p.visitKey=key;p.zone='home';p.x=28;p.y=75;
      break;
    }
    case 'open': requirePlot(p).open=Boolean(a.value);break;
    case 'xong': {
      const other=actionAllowed(room,p,p.visiting);
      const plot=other.plots[p.visitKey||other.homeKey];
      check(plot&&(plot.open||active(other,now)),'Nhà đang đóng cửa.');
      check(plot.stage>=4 && !plot.xongBy,'Nhà chưa xong hoặc đã có người xông đất.');
      plot.xongBy=p.id;saveMemory(room,p.name+' xông đất nhà '+other.name+'.',now);break;
    }
    case 'gather': {
      check(['log','stone'].includes(a.kind),'Chọn gỗ hoặc đá.');
      check(now-p.gatheredAt>=850,'Đợi một chút rồi thu gom tiếp.');
      p.goods[a.kind]+=4;p.gatheredAt=now;break;
    }
    case 'mill': {
      const amount=p.goods.log;check(amount>0,'Cần gỗ thô từ bãi gỗ.');
      p.goods.log=0;p.goods.wood+=amount;break;
    }
    case 'buy': {
      const item=label(products,a.item);
      check(item,'Mặt hàng đã hết.');
      const qty=[1,4,8].includes(a.qty)&&['wood','stone'].includes(a.item)?a.qty:1;
      pay(p,item.price*qty);p.goods[a.item]+=qty;break;
    }
    case 'sell': {
      check(['wood','stone','log'].includes(a.item),'Tiệm chỉ thu mua gỗ và đá.');
      resource(p,a.item,4);p.coins+=a.item==='wood'?1600:a.item==='stone'?900:1200;break;
    }
    case 'build': build(room,p,a.hire===true,now);break;
    case 'place': {
      check(label(products,a.item)?.decor,'Hãy chọn một vật trang trí.');
      const plot=requirePlot(p);
      check(plot.stage>=1,'Dọn lô đất trước khi bày đồ.');
      check(Number.isInteger(a.slot)&&a.slot>=0&&a.slot<=5,'Vị trí không hợp lệ.');
      const old = plot.decor[a.slot];
      if(old===a.item)break;
      resource(p,a.item,1);
      if(old)p.goods[old]++;
      plot.decor[a.slot]=a.item;break;
    }
    case 'unplace': {
      const plot=requirePlot(p);
      const old=plot.decor[a.slot];check(label(products,old)?.decor,'Vị trí đang trống.');
      p.goods[old]++;delete plot.decor[a.slot];break;
    }
    case 'chat': {
      const text=clampText(a.text,220);
      check(text,'Nhập lời nhắn trước nhé.');
      if(a.to)actionAllowed(room,p,a.to);
      say(room,p,text,now,a.to||null);break;
    }
    case 'gift': {
      const other=actionAllowed(room,p,a.target);
      check(label(gifts,a.item),'Chọn một món để lì xì.');
      check(other.inbox.length<35,'Hộp thư của bạn ấy đang đầy.');
      resource(p,a.item,1);
      other.inbox.unshift({id:uid(),from:p.id,item:a.item,note:clampText(a.note,140),open:false});break;
    }
    case 'giftOpen': {
      const gift=p.inbox.find(g=>g.id===a.id);check(gift&&!gift.open,'Phong bao đã mở.');
      gift.open=true;p.goods[gift.item]++;break;
    }
    case 'npcStart':
      check(p.zone==='market','Ghé chợ để nhận đơn.');
      check(!p.delivery || now-p.delivery>3*minute,'Bạn đã nhận một đơn.');
      p.delivery=now;break;
    case 'npcDone':
      check(p.zone==='festival','Mang giỏ quà đến sân đình.');
      check(p.delivery&&now-p.delivery>=3000&&now-p.delivery<=3*minute,'Cần nhận đơn ở chợ rồi giao tại sân đình.');
      p.delivery=0;p.coins+=4000;break;
    case 'potTake':
      check(p.location.landmark==='ninh-kieu'&&a.stop==='market','Nhận chậu ở chợ Ninh Kiều.');
      check(!p.errand,'Bạn đang cầm chậu.');
      p.errand='pot';break;
    case 'potGive':
      check(p.location.landmark==='ninh-kieu'&&a.stop==='pier','Giao chậu ở bến Ninh Kiều.');
      check(p.errand==='pot','Bạn chưa cầm chậu.');
      delete p.errand;saveMemory(room,p.name+' đã giao chậu cúc ở bến Ninh Kiều.',now);break;
    case 'jobPost': {
      check(!room.jobs.some(j=>j.owner===p.id&&['open','taken'].includes(j.status)),'Bạn đã có một đơn đang mở.');
      const cost=products.tiles.price+4000;
      pay(p,cost);room.jobs=room.jobs.slice(-30);
      room.jobs.push({id:uid(),owner:p.id,taker:null,pay:4000,cost,status:'open',until:now+5*minute});break;
    }
    case 'jobTake':
    case 'jobDeliver':
    case 'jobCancel': {
      const job=room.jobs.find(j=>j.id===a.id);
      check(job,'Không thấy đơn này.');
      if(op==='jobTake') {
        check(job.owner!==p.id&&job.status==='open','Đơn đã có người nhận.');
        job.taker=p.id;job.status='taken';job.picked=now;
      } else if(op==='jobDeliver') {
        check(p.visiting===job.owner&&job.taker===p.id&&job.status==='taken'&&now-job.picked>=2500,'Đơn chưa sẵn sàng để giao.');
        job.status='done';p.coins+=job.pay;room.players[job.owner].goods.tiles++;
      } else {
        check(job.owner===p.id&&job.status==='open','Chỉ hủy được đơn chưa có người nhận.');
        job.status='expired';p.coins+=job.cost;
      }
      break;
    }
    case 'penalty': {
      check(p.penalty?.choices.includes(a.kind)&&!p.penalty.chosen,'Chọn một hình phạt trong ván.');
      p.penalty.chosen=a.kind;break;
    }
    case 'penaltyDone': {
      check(p.penalty?.chosen,'Bạn chưa chọn hình phạt.');
      say(room,null,p.name+' vừa hoàn thành thử thách '+penalties[p.penalty.chosen].toLocaleLowerCase('vi')+'.',now);
      saveMemory(room,p.name+' · '+penalties[p.penalty.chosen],now);p.penalty=null;break;
    }
    default: throw new Error('Thao tác chưa được hỗ trợ.');
  }
}
export function view(room,p,now) {
  const players=Object.values(room.players).map(other=>{
    const {id,name,zone,x,y,visiting,lastSeen,penalty,location}=other;
    const plot=ownPlot(other);
    const homes=Object.entries(other.plots).map(([key,value])=>plotSummary(key,value));
    const primary=other.plots[other.homeKey];
    return {id,name,stage:plot?.stage??0,decor:plot?.decor??{},zone,x,y,visiting,location,
      plan:housePlan(plot?.plan).id,roofParts:plot?.stage===4?7:plot?.roofParts||0,look:other.look||defaultLook,section:other.section||0,inside:Boolean(other.inside),
      online:now-lastSeen<22000,open:plot?.open??false,xongBy:plot?.xongBy??null,
      penalty:penalty?.chosen,homeKey:other.homeKey,homes,acceptsGuests:primary?.open??false};
  });
  const myPlot=ownPlot(p);
  const host=p.visiting&&room.players[p.visiting];
  const guestKey=host&&(p.visitKey||host.homeKey);
  const guestPlot=guestKey&&host.plots[guestKey];
  const visitingHome=guestPlot ? {id:host.id,name:host.name,stage:guestPlot.stage,decor:guestPlot.decor,xongBy:guestPlot.xongBy, plan:housePlan(guestPlot.plan).id,roofParts:guestPlot.stage===4?7:guestPlot.roofParts||0} : null;
  const m=room.match;
  let match=null;
  if(m) {
    const {track,trays,wishes,votes,predictions,...base}=m;
    match={...base,guessByMe:predictions[p.id], predictionCount:Object.keys(predictions).length};
    if(base.game==='tray'&&trays&&trays[p.id]) match.tray={...trays[p.id], cue:track[trays[p.id].at],length:track.length};
    if(trays) match.completed=Object.values(trays).filter(t=>t.done).length;
    if(wishes) {
      match.wishCount=Object.keys(wishes).length;match.myWish=wishes[p.id];
      if(m.status==='vote'||m.status==='result') match.answers=Object.entries(wishes).map(([id,text])=>({id,text}));
      match.myVote=votes[p.id];
    }
  }
  return {code:room.code,me:p.id,host:room.host,coins:p.coins,errand:p.errand||null,goods:p.goods,buildUntil:myPlot?.buildUntil??0,delivery:p.delivery,
    visitingHome,hasPlot:Boolean(myPlot),stamps:p.stamps,souvenirs:p.souvenirs,
    objects:p.inside?{...roomDefaults,...(guestPlot||myPlot)?.objects}:null,tourGoods:p.tourGoods||{snack:0,gift:0},
    penalty:p.penalty,inbox:p.inbox,chat:room.chat.filter(msg=>!msg.to||msg.to===p.id||msg.from===p.id),
    residentRelations:p.residentRelations||{},
    residentEvents:(room.residentEvents||[]).filter(event=>event.scope===playerScope(p)&&now-event.at<7500),
    jobs:room.jobs,memories:room.memories,players,match,now};
}
