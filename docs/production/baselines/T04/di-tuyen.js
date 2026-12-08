'use strict';

const scene = document.querySelector('#scene');
const objective = document.querySelector('#objective');
const address = document.querySelector('#location');
const actionButton = document.querySelector('#action');
const nightButton = document.querySelector('#night');
const wideButton = document.querySelector('#wide');
const routeMap = document.querySelector('#route-map');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const keys = {
  'w': [0, -1], 'a': [-1, 0], 's': [0, 1], 'd': [1, 0],
  'arrowup': [0, -1], 'arrowleft': [-1, 0], 'arrowdown': [0, 1], 'arrowright': [1, 0]
};
const held = new Set();
const view = { zoom: 1, camX: 0, panY: 0, night: false };
const painter = cityPainter(scene);
let player, journey, lastFrame, drawNeeded = true;

function resetRoute() {
  player = { ...layout.start, dir: 1, distance: 0, moving: false };
  journey = { stage: 'out', bike: 'home', flower: false };
  held.clear();
  setCamera(1);
  drawNeeded = true;
}

function setCamera(blend) {
  const frameWorldWidth = scene.width / view.zoom;
  const max = layout.width * layout.metre - frameWorldWidth;
  const desired = Math.max(0, Math.min(max, player.x * layout.metre - frameWorldWidth * .47));
  view.camX += (desired - view.camX) * blend;
  if (Math.abs(desired - view.camX) < .15) view.camX = desired;
  const vertical = Math.max(0, Math.min(145, (-player.d - 3) * 24));
  view.panY += (vertical - view.panY) * blend;
  if (Math.abs(vertical - view.panY) < .15) view.panY = vertical;
}

function closeTo(id) {
  const stand = layout.stand[id];
  return Math.hypot(player.x - stand.x, player.d - stand.d) <= stand.radius;
}

function nearbyAction() {
  if (journey.stage === 'done') return null;
  if (journey.stage === 'back' && journey.bike !== 'parked' && closeTo('home')) return 'home';
  if (journey.bike === 'home' && closeTo('bicycle')) return 'take';
  if (closeTo('parking')) {
    if (journey.bike === 'withPlayer') return 'park';
    if (journey.bike === 'parked') return 'take';
  }
  if (journey.stage === 'out' && journey.bike !== 'withPlayer' && closeTo('market')) return 'flower';
  if (journey.stage === 'deliver' && closeTo('pier')) return 'deliver';
  return null;
}

const prompts = {
  take: 'Dắt xe đạp', park: 'Gửi xe', flower: 'Nhận chậu cúc',
  deliver: 'Giao chậu cúc', home: 'Kết thúc ở hiên nhà'
};

function interact() {
  switch (nearbyAction()) {
    case 'take': journey.bike = 'withPlayer'; break;
    case 'park': journey.bike = 'parked'; break;
    case 'flower': journey.flower = true; journey.stage = 'deliver'; break;
    case 'deliver': journey.flower = false; journey.stage = 'back'; break;
    case 'home': journey.bike = 'home'; journey.stage = 'done'; break;
    default: return;
  }
  drawNeeded = true;
}

function updateHud() {
  const place = placeAt(player.x, player.d);
  if (address.textContent !== place) address.textContent = place;
  const action = nearbyAction();
  actionButton.hidden = action === null;
  if (action && actionButton.firstElementChild.textContent !== prompts[action]) {
    actionButton.firstElementChild.textContent = prompts[action];
  }
  let goal = 'Ghé chợ hoa bên bến';
  if (journey.stage === 'out' && journey.bike === 'withPlayer') goal = 'Gửi xe trước lối sang chợ';
  if (journey.stage === 'deliver') goal = 'Mang chậu cúc ra bến';
  if (journey.stage === 'back') goal = journey.bike === 'parked' ? 'Lấy xe rồi về hiên nhà' : 'Trở về hiên nhà';
  if (journey.stage === 'done') goal = 'Đã giao chậu cúc và về nhà';
  if (objective.textContent !== goal) objective.textContent = goal;
}

function move(dt) {
  let dx = 0, dd = 0;
  for (const key of held) { dx += keys[key][0]; dd += keys[key][1]; }
  const magnitude = Math.hypot(dx, dd);
  player.moving = false;
  if (!magnitude) return;
  const withBike = journey.bike === 'withPlayer';
  const distance = dt * (withBike ? 3.85 : 3.35) / magnitude;
  const x0=player.x, d0=player.d;
  const x=x0+dx*distance,d=d0+dd*distance;
  if (canStand(x,d,withBike)) {
    player.x=x;player.d=d;
  } else {
    if (canStand(x,d0,withBike)) player.x=x;
    if (canStand(player.x,d,withBike)) player.d=d;
  }
  const step=Math.hypot(player.x-x0,player.d-d0);
  if (step > 0) {
    player.distance+=step;
    player.moving=true;
    if (player.x!==x0) player.dir=Math.sign(player.x-x0);
  }
}

function frame(time) {
  const dt=Math.min(.040,(time-(lastFrame??time))/1000);
  lastFrame=time;
  const wasMoving=player.moving;
  if (!routeMap.open) move(dt);
  const previousCam=view.camX, previousPan=view.panY;
  setCamera(motion.matches?1:1-Math.exp(-dt/.105));
  if (drawNeeded || player.moving || wasMoving || previousCam!==view.camX || previousPan!==view.panY) {
    painter.render(motion.matches?{...player,moving:false}:player,view,journey);
    updateHud();
    drawNeeded=false;
  }
  requestAnimationFrame(frame);
}

function drawMap() {
  const map=document.querySelector('#map');
  const c=map.getContext('2d');
  const mapPoint = (x,d) => [26 + x*6.48, 167 + d*10.4];
  c.fillStyle='#506f64';
  c.fillRect(0,0,map.width,map.height);
  c.fillStyle='#896e57';
  c.fillRect(0,mapPoint(0,-5.78)[1],map.width,map.height);
  c.font='600 15px "Segoe UI", sans-serif';
  c.fillStyle='#f0e3bb';
  c.fillText('SÔNG',25,37);
  for(const [id,zone] of Object.entries(layout.zones)){
    const [x,y]=mapPoint(zone.x[0],zone.d[0]);
    const [right,bottom]=mapPoint(zone.x[1],zone.d[1]);
    c.fillStyle=id==='street'||id==='parking'?'#b0a083':'#efc895';
    c.fillRect(x,y,right-x,bottom-y);
  }
  const route=[
    [10.15,-.78],[10.15,2],[34.7,2],[34.7,-.64],[34.7,2],[47.6,2],
    [47.6,-2.2],[62.25,-2.2],[62.25,-3.25],[62.25,-2.2],[96.4,-2.2],[96.4,-8.10]
  ];
  c.beginPath();
  for (const [i,p] of route.entries()) {
    if (i===0) c.moveTo(...mapPoint(...p));
    else c.lineTo(...mapPoint(...p));
  }
  c.lineWidth=2;
  c.strokeStyle='#694730';
  c.setLineDash([4,4]);
  c.stroke(); c.setLineDash([]);
  const pins=[
    [layout.stand.home,'Hiên nhà',1],
    [layout.stand.parking,'Gửi xe',1],
    [{x:48,d:2},'Sang đường',1],
    [layout.stand.market,'Chợ hoa',-1],
    [layout.stand.pier,'Bến sông',-1]
  ];
  for(const [{x,d},name,side] of pins){
    const [px,py]=mapPoint(x,d);
    const labelY=py+side*40;
    c.strokeStyle='#f4e7c9';
    c.beginPath();c.moveTo(px,py);c.lineTo(px,labelY-side*10);c.stroke();
    c.fillStyle='#48594b';
    c.beginPath();c.arc(px,py,5,0,Math.PI*2);c.fill();
    c.textAlign='center';c.fillStyle='#fff2d2';c.fillText(name,px,labelY);
  }
  const [px,py]=mapPoint(player.x,player.d);
  c.beginPath();c.arc(px,py,6,0,Math.PI*2);c.fillStyle='#f6e6ab';c.fill();
  c.lineWidth=2;c.strokeStyle='#403b31';c.stroke();
}

function connectControls() {
  window.addEventListener('keydown', event => {
    if (routeMap.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const key=event.key.toLowerCase();
    if (Object.hasOwn(keys,key)) {
      held.add(key); event.preventDefault();
    } else if (key==='f' && !event.repeat) {
      interact(); event.preventDefault();
    }
  });
  window.addEventListener('keyup',event=>held.delete(event.key.toLowerCase()));
  window.addEventListener('blur',()=>held.clear());
  actionButton.onclick=()=>{ interact(); scene.focus({preventScroll:true}); };
  nightButton.onclick=()=>{
    view.night=!view.night;
    nightButton.setAttribute('aria-pressed',String(view.night));
    nightButton.textContent=view.night?'Trời chiều':'Lên đèn';
    drawNeeded=true;
  };
  wideButton.onclick=()=>{
    view.zoom=view.zoom===1?.84:1;
    wideButton.setAttribute('aria-pressed',String(view.zoom<1));
    wideButton.textContent=view.zoom<1?'Nhìn gần':'Nhìn rộng';
    setCamera(1);
    drawNeeded=true;
  };
  document.querySelector('#reset').onclick=()=>{ resetRoute(); scene.focus({preventScroll:true}); };
  document.querySelector('#show-map').onclick=()=>{ held.clear(); drawMap(); routeMap.showModal(); };
  routeMap.addEventListener('close',()=>scene.focus({preventScroll:true}));
}

painter.load().then(()=>{
  resetRoute();
  connectControls();
  requestAnimationFrame(frame);
}).catch(error=>{
  objective.textContent=error.message;
  console.error(error);
});
