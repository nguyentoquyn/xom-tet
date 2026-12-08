import {outdoorSpan} from './world-scale.js';
import {loadHouseMaterials,loadTerrainTextures} from './terrain-textures.js';
import {paintCastShadows} from './lighting.js';
import {weatherLayer,weatherModes,daylightModes} from './weather.js';
import {environmentKit} from './environment-art.js';
import {residentActions} from './npc-catalog.js';
import {earlierResidentMemory,nextDayGreeting,yardMark} from './resident-recall.js';
import {errandSuffix} from './errand-label.js';
import {createGraphics} from './graphics.js';
import {districtProps} from './district-art.js';
import {hamletPropSolids,hamletReady,isPaintedHamlet,loadHamlet,whenHamletReady} from './hamlet-paint.js';
import {tourProps} from './tour-life.js';
import {nextFrame} from './frame-clock.js';
import {stages,products,games,marketItems,penalties,gifts} from './rules.js';
import {villageMovement} from './movement.js';
import {createAtlas,provinceLabel} from './atlas.js';
import {villageCamera} from './camera.js';
import {movingScenery} from './ambience.js';
import {gameScene,paintGameScene,outdoorHouse,tourDistrictNames} from './world-scenes.js';
import {defaultLook,housePlan,housePlans,houseRequirements,roofOptions,playerScope,tourPrices,wardrobeIds} from './homestead.js';
import {houseInteriorProps,paintHouseModel,yardObjects,yardProps} from './house-art.js';
import {regionForFamily} from './village-gouache.js';
import {villageScene} from './village-scenes.js';
import {walkerOutfits} from './walker-art.js';
import {sprite,walker,positionWalker,visitors} from './sprite-view.js';
import {atlasProvinces,atlasAreas,atlasStart,atlasPlace,atlasPlaces,souvenirPrice} from './territory.js';

const byId=(id)=>document.getElementById(id);
const sidebar=byId('sidebar');
const modal=byId('modal');
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(n)=>new Intl.NumberFormat('vi-VN').format(n);
const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');
const get=(name)=>localStorage.getItem('xom-tet.'+name);
const put=(name,value)=>localStorage.setItem('xom-tet.'+name,value);
const token=get('key')||key();
put('key',token);
const zones={
  home:{name:'Nhà của bạn',info:'Xem lô đất và công đoạn xây nhà',icon:'⌂',x:29,y:71},
  market:{name:'Chợ Tết',info:'Vật liệu, xưởng cưa và đồ trang trí',icon:'🧺',x:19,y:37},
  gather:{name:'Bãi gỗ và đá',info:'Tìm vật liệu dựng nhà',icon:'🪵',x:85,y:55},
  festival:{name:'Sân đình',info:'Giao hàng và rủ bạn mở ván',icon:'🏮',x:72,y:35}
};
const stock={log:{name:'Gỗ thô',icon:'🌿'},...products};
const slots=[[16,52],[34,52],[17,59],[36,59],[10,62],[41,60]];
const map=byId('map');
const houseArt=byId('house-art');
const sceneDetails=byId('scene-details');
const graphics=createGraphics(map,sceneDetails);
let activeScene=null,homeModel=null,homeYard=[],collisionKey='',tourStop=null,wrapping=false,wrapTimer=0,wardrobeDraft=null;
let panelVisible=false, roomMode='create', wideView=get('wide-view')==='true', pendingMove=null, moveInFlight=false, arrival=0;
let data=null, tab='world', zone='home', chosenGame='tray', decorItem='', dm='', vendor='materials';
let codeFromLink=(new URL(location.href)).searchParams.get('xom')||'';
let busy=false, serverOff=0, panelMarkup='', toastTimer=0, clockOffset=0, penaltyCount=0;
let lastCode=get('room')||'';
const actorNodes=new Map();
const now=()=>Date.now()+clockOffset;
const my=()=>data?.players.find(p=>p.id===data.me);
const person=(id)=>data?.players.find(p=>p.id===id);
const name=(id)=>person(id)?.name||'Xóm Tết';
const currentLocation=()=>my()?.location||atlasStart;
const currentPlace=()=>atlasPlace(atlasProvinces[currentLocation().province],currentLocation().landmark);
const zonePoint=(key)=>key==='home'&&activeScene?.roof&&homeModel?homeModel.entry:activeScene?.points?.[key]||zones[key];
const currentScope=()=>my()?playerScope(my()):'';
const sceneX=(scene,x)=>scene?.mirror?100-x:x;
const townGuests=visitors(byId('tour-visitors'),()=>{if(data&&!modal.open&&!panelVisible)updateLocationHint();});
let activeNpc=null,approachingNpc=null;
const seenNpcEvents=new Set();
const scenery=movingScenery(byId('world-ambient'));
const viewport=byId('world-viewport');
const wrapCapture=byId('wrap-capture');
const mapThumbnail=document.createElement('canvas');
const groundShadow=byId('world-shadows');
const horizon=byId('world-distance');
const weatherGlyph={clear:'sun',cloud:'cloud',rain:'rain',mist:'mist',wind:'wind'};
const weatherState={
  mode:Object.hasOwn(weatherModes,get('weather-mode'))?get('weather-mode'):'auto',
  daylight:Object.hasOwn(daylightModes,get('weather-hour'))?get('weather-hour'):'auto'
};
const weather=weatherLayer({
  map,ground:byId('weather-ground'),air:byId('weather-air'),preferences:()=>weatherState,
  shadowLayers(light){
    const layers=[...byId('scene-props').children,...byId('map-decor').children];
    if(activeScene?.roof)layers.push(houseArt);
    paintCastShadows(groundShadow,layers,light);
    return layers.flatMap(tile=>tile.dataset.lights?JSON.parse(tile.dataset.lights):[]);

  },
  changed({hour,weather},inside){
    const button=byId('weather-hud');
    const minutes=Math.floor(hour*60);
    const time=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
    const glyph=inside?'door':(weatherGlyph[weather]||'sun');
    if(button.dataset.glyph!==glyph){
      button.dataset.glyph=glyph;
      button.firstElementChild.innerHTML='<svg class="ui-icon" aria-hidden="true"><use href="/ui-icons.svg#'+glyph+'"/></svg>';
    }
    button.querySelector('b').textContent=inside?'Trong nhà':weatherModes[weather].name;
    button.lastElementChild.textContent=time;
    map.dataset.weather=inside?'interior':weather;
  }
});
mapThumbnail.width=160;mapThumbnail.height=90;
const houseItems={
  exit:{icon:'⌂',message:''},lamp:{icon:'✦',message:''},door:{icon:'▯',message:''},
  chair:{icon:'♧',message:'Đã đẩy ghế sang chỗ bên cạnh.'},tea:{icon:'♨',message:'Đã rót trà.'},chest:{icon:'▣',message:''}
};
const roadNames=['Xóm nhà','Làng ven đường','Đường dạo','Chợ Tết'];

const houseMaterials=loadHouseMaterials(()=>{
  if(!activeScene)return;
  if(activeScene.kind==='inside'){
    delete sceneDetails.dataset.painted;drawActiveBackdrop();
  }
  if(activeScene.roof&&homeModel)homeModel.paint(houseArt,houseMaterials);
  weather.redrawShadows();
  drawMinimap(activeScene);
  if(panelVisible)paintPanelArt();
});
const panoramas=new Map();
const terrainTextures=loadTerrainTextures(()=>{
  if(activeScene){
    delete sceneDetails.dataset.painted;
    drawActiveBackdrop();drawMinimap(activeScene);
  }
});
const propKit=environmentKit(()=>{
  if(activeScene){delete sceneDetails.dataset.painted;drawActiveBackdrop();paintSceneProps(activeScene);paintYard();drawMinimap(activeScene);}
});
function standingRegion(){
  const scene=activeScene;
  const key=scene?.terrainKey||(scene?.kind==='village'?scene.key:null);
  return regionForFamily(key||villageScene(currentLocation()).key);
}
function paintYard(){
  byId('map-decor').replaceChildren(...yardProps(homeYard,propKit,standingRegion()));
  weather.redrawShadows();
}
const regionalKit=environmentKit(()=>{if(activeScene){paintSceneProps(activeScene);drawMinimap(activeScene);}},true);
loadHamlet();
whenHamletReady(()=>{
  if(!isPaintedHamlet(activeScene))return;
  delete sceneDetails.dataset.painted;
  drawActiveBackdrop();
  paintSceneProps(activeScene);
  if(homeModel)homeModel.paint(houseArt,houseMaterials);
  configureMovement();
  drawMinimap(activeScene);
});
function paintSceneProps(scene){
  const props=scene.kind==='inside'?houseInteriorProps(scene.house,scene.state):[
    ...(scene.trees?districtProps(scene,propKit,regionalKit):[]),...(scene.life?tourProps(scene,propKit):[])
  ];
  byId('scene-props').replaceChildren(...props);
  weather.redrawShadows();
}
const grass=new Image();
grass.addEventListener('load',()=>{
  if(activeScene?.trees){
    delete sceneDetails.dataset.painted;drawActiveBackdrop();drawMinimap(activeScene);
  }
},{once:true});
grass.src='/kits/ground-grass.webp';
function sceneryImage(scene){
  if(!scene.trees)return null;
  const key=scene.terrainKey||scene.key;
  if(!panoramas.has(key)){
    const pic=new Image();
    pic.addEventListener('load',()=>{
      if((activeScene.terrainKey||activeScene.key)===key && activeScene.trees){
        delete sceneDetails.dataset.painted;
        drawActiveBackdrop();drawMinimap(activeScene);
      }
    },{once:true});
    pic.src='/kits/'+key+'.webp';panoramas.set(key,pic);
  }
  const pic=panoramas.get(key);
  return pic.complete&&pic.naturalWidth?pic:null;
}
function drawActiveBackdrop() {
  map.classList.toggle('painted-hamlet',isPaintedHamlet(activeScene)&&hamletReady());
  if(activeScene&&isPaintedHamlet(activeScene))activeScene.yardMark=yardMark(data?.memories,data?.now);
  const stamp=activeScene?activeScene.id+'|'+(activeScene.yardMark?.kind||''):'';
  if(activeScene && sceneDetails.dataset.painted!==stamp){
    paintGameScene(sceneDetails,activeScene,sceneryImage(activeScene),grass.naturalWidth?grass:null,propKit,terrainTextures,horizon,houseMaterials);
    sceneDetails.dataset.painted=stamp;graphics.markDirty();
  }
}
function configureMovement() {
  const scene=activeScene;
  const owner=data?.visitingHome||my();
  const label=scene.id+'|'+(scene.roof?[owner?.plan,owner?.stage,owner?.roofParts,JSON.stringify(owner?.decor||{})].join(','):scene.kind==='inside'?scene.state.chair:'')+(isPaintedHamlet(scene)&&hamletReady()?'|props':'');
  if(label===collisionKey)return;
  const wasSame=collisionKey.startsWith(scene.id+'|');
  collisionKey=label;
  const model=scene.roof?outdoorHouse(scene,owner):null;
  homeModel=model;
  homeYard=model?yardObjects(model,owner?.decor):[];
  const props=isPaintedHamlet(scene)&&hamletReady()?hamletPropSolids(scene):[];
  const solid=model?[...scene.solid,...model.solid,...props,...homeYard.map(item=>item.footprint)]:[...scene.solid,...props];
  movement.obstacles(solid);
  townGuests.set(scene.npcs||[],solid);
  if(model){
    model.paint(houseArt,houseMaterials);
    for(const prop of ['left','top','width','height'])houseArt.style[prop]=model[prop]+'%';
    houseArt.style.zIndex=String(100+Math.round(model.foot));
    houseArt.dataset.foot=model.foot;
    const pin=byId('home-pin').closest('button');
    pin.style.left=model.entry.x+'%';pin.style.top=(model.entry.y-1)+'%';
    houseArt.dataset.lights=JSON.stringify(owner?.stage===4?[[23,67.3,3.05,.74],[64.4,64.8,3.0,.68],[21,59,2.2,.49],[63.2,53.8,2.1,.48]]
      .map(([x,y,radius,power])=>[model.left+x*model.width/100,model.top+y*model.height/100,radius,power]):[]);
    weather.redrawShadows();
  }
  paintYard();
  if(wasSame)movement.keepOnGround();
}
let geometryKey=null;
// Chỉ cảnh key ninh-kieu. bicycle bật xe; điểm dừng khác hoặc cảnh khác tắt. Không phím mới.
function syncBikePace(stopId){
  if(activeScene?.key!=='ninh-kieu'){movement.pace('walk');return;}
  if(stopId==='bicycle')movement.pace('bike');
  else if(stopId)movement.pace('walk');
}
function renderLandscape(location,place){
  const me=my(),owner=data?.visitingHome||me;
  const key=JSON.stringify([location.province,location.area,place?.key,me?.section||0,
    me?.inside?[me.id,owner?.plan,data?.objects]:null]);
  if(geometryKey===key){configureMovement();syncBikePace();return;}
  const scene=gameScene(location,place,me,owner,data?.objects);
  geometryKey=key;
  const changed=scene.id!==activeScene?.id;
  const contentsChanged=scene.kind==='inside'&&JSON.stringify(scene.state)!==JSON.stringify(activeScene?.state);
  if(!changed&&!contentsChanged){configureMovement();syncBikePace();return;}
  activeScene=scene;
  if(changed){tourStop=null;activeNpc=null;approachingNpc=null;}
  syncBikePace();
  map.dataset.scene=scene.id;
  map.dataset.kind=scene.kind;
  map.setAttribute('aria-label',scene.kind==='inside'?'Bên trong '+scene.house.name:place?place.name+' · '+scene.label:provinceLabel(atlasProvinces[location.province])+' · '+scene.label);
  const stops=byId('tour-stops');
  stops.innerHTML=(scene.stops||[]).filter(stop=>stop.id!=='exit').map(stop=>{
    const icon=stop.icon||houseItems[stop.id]?.icon||({snack:'♨',gift:'◇',play:'◎'}[stop.activity]||'⌖');
    return '<button type="button" class="tour-stop" data-tour="'+esc(stop.id)+'" aria-label="'+esc(stop.label)+'" style="left:'+(stop.pinX||stop.x)+'%;top:'+(stop.pinY||stop.y)+'%"><i aria-hidden="true">'+icon+'</i><span>'+esc(stop.label)+'</span></button>';
  }).join('');
  for(const pin of map.querySelectorAll('.pin')){
    const point=scene.points?.[pin.dataset.zone];
    if(point){pin.style.left=(point.pinX??point.x)+'%';pin.style.top=(point.pinY??point.y)+'%';}
  }
  configureMovement();
  if(changed)camera.setScene(scene.kind);
  delete sceneDetails.dataset.painted;
  drawActiveBackdrop();
  paintSceneProps(scene);
  weather.set(scene);
  if(changed)scenery.set(scene.kind==='inside'?null:scene);
  drawMinimap(scene);
}
function drawMinimap(scene){
  const minimap=byId('game-minimap');
  const thumbnailContext=mapThumbnail.getContext('2d');
  thumbnailContext.clearRect(0,0,160,90);
  if(!horizon.hidden)thumbnailContext.drawImage(horizon,0,0,160,90);
  thumbnailContext.drawImage(sceneDetails,0,0,160,90);
  const tiles=[...byId('scene-props').children,...byId('map-decor').children];
  if(scene.roof&&homeModel)tiles.push(houseArt);
  tiles.sort((a,b)=>Number(a.style.zIndex)-Number(b.style.zIndex));
  for(const tile of tiles)thumbnailContext.drawImage(tile,parseFloat(tile.style.left)*1.6,
    parseFloat(tile.style.top)*.9,parseFloat(tile.style.width)*1.6,parseFloat(tile.style.height)*.9);
  for(const point of (scene.kind==='village'?Object.values(scene.points):scene.stops||[])){
    thumbnailContext.beginPath();
    thumbnailContext.arc(point.x*1.6,point.y*.9,1.45,0,Math.PI*2);
    thumbnailContext.fillStyle='#f8d995';thumbnailContext.fill();
    thumbnailContext.strokeStyle='#453523';thumbnailContext.lineWidth=.55;thumbnailContext.stroke();
  }
  minimap.style.backgroundImage='url("'+mapThumbnail.toDataURL('image/webp',.72)+'")';
  minimap.dataset.mirror='false';
  minimap.firstElementChild.style.left=sceneX(scene,movement.position().x)+'%';
}

function paintViewport(picture){
  const view=viewport.getBoundingClientRect(),rect=map.getBoundingClientRect();
  picture.width=viewport.clientWidth;picture.height=viewport.clientHeight;
  const ctx=picture.getContext('2d');
  const pictureRect=[rect.x-view.x,rect.y-view.y,rect.width,rect.height];
  if(!horizon.hidden){
    const far=horizon.getBoundingClientRect();
    ctx.drawImage(horizon,far.x-view.x,far.y-view.y,far.width,far.height);
  }
  ctx.drawImage(sceneDetails,...pictureRect);
  ctx.globalAlpha=Number(map.style.getPropertyValue('--shadow-opacity'));
  ctx.drawImage(groundShadow,...pictureRect);
  ctx.globalAlpha=1;
  ctx.drawImage(byId('weather-ground'),...pictureRect);
  ctx.drawImage(byId('world-ambient'),...pictureRect);
  const layers=[...byId('scene-props').children,...byId('map-decor').children,...map.querySelectorAll('.avatar canvas')];
  if(!houseArt.hidden)layers.push(houseArt);
  function depth(tile){return Number((tile.closest('.avatar')||tile).style.zIndex)||0;}
  layers.sort((a,b)=>depth(a)-depth(b));
  for(const tile of layers){
    const box=tile.getBoundingClientRect();
    if(!box.width||!box.height)continue;
    if(tile.closest('.avatar')){
      ctx.drawImage(tile,box.x-view.x,box.y-view.y,box.width,box.height);
    }else ctx.drawImage(tile,box.x-view.x,box.y-view.y,box.width,box.height);
  }
  ctx.fillStyle=map.style.getPropertyValue('--world-shade')||'transparent';
  ctx.fillRect(0,0,picture.width,picture.height);
  ctx.drawImage(byId('weather-air'),...pictureRect);
}
function discoveryLog(){
  try{return JSON.parse(get('scenery-log')||'{}')||{};}catch{return {};}
}
function openSceneryLog(){
  const entries=Object.values(discoveryLog()).reverse();
  openModal('Sổ khám phá',entries.length?'<div class="scenery-log">'+entries.map(entry=>
    '<article><strong>'+esc(entry.title)+'</strong><span>'+esc(entry.province)+'</span></article>').join('')+'</div>':
    '<p>Đi bộ tới một điểm khám phá và ghi cảnh vào sổ.</p>');
}
function photoScenery(){
  const picture=document.createElement('canvas');
  paintViewport(picture);
  const image=picture.toDataURL('image/jpeg',.88);
  openModal('Ảnh trong xóm','<img class="scenery-photo" alt="Khung cảnh đang chơi" src="'+image+'">'+
    '<div class="actions"><a class="outline" href="'+image+'" download="Xom-Tet-Oi.jpg">Tải ảnh</a></div>');
}
async function wrapWorld(side,fromMenu=false){
  if(wrapping||activeScene.kind==='inside')return;
  if(busy){movement.resumeEdge();return;}
  wrapping=true;tourStop=null;pendingMove=null;closePanel();renderDestination(currentPlace());
  const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(animate)paintViewport(wrapCapture);
  const success=await action('wrap',{side,scope:currentScope(),fromMenu});
  if(success&&animate){
    viewport.style.setProperty('--wrap-in',side*100+'vw');
    viewport.style.setProperty('--wrap-out',-side*100+'vw');
    wrapCapture.hidden=false;viewport.classList.remove('world-wrapping');
    void viewport.offsetWidth;viewport.classList.add('world-wrapping');
    clearTimeout(wrapTimer);
    wrapTimer=setTimeout(()=>{viewport.classList.remove('world-wrapping');wrapCapture.hidden=true;},420);
  }
  wrapping=false;
  movement.resumeEdge();
}
const destinationCard=byId('destination-card');
let destinationMarkup='';
const atlasDialog=byId('atlas-dialog');
const atlas=createAtlas({dialog:atlasDialog,getPlayer:()=>my()?{...my(),stamps:data.stamps}:null,onTravel:async(target)=>{
  if(!data){atlasDialog.close();setTab('room');notice('Vào xóm để khởi hành.');return false;}
  pendingMove=null;
  if(!await action('atlasTravel',target))return false;
  if(!target.landmark&&!data.hasPlot)setTab('world');
  else {closePanel();render();}
  const province=atlasProvinces[target.province];
  notice('Đã đến '+(atlasPlace(province,target.landmark)?.name||provinceLabel(province))+'!');
  return true;
}});

function notice(message,error=false) {
  const node=byId('toast');
  node.textContent=message;
  node.hidden=false;
  node.className='toast'+(error?' err':'');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{node.hidden=true;},3500);
}
async function api(path,payload) {
  const options={headers:{'X-Game-Key':token},cache:'no-store'};
  if(payload) {
    options.method='POST';options.headers['Content-Type']='application/json';options.body=JSON.stringify(payload);
  }
  const response=await fetch('/api/'+path,options);
  const result=await response.json().catch(()=>null);
  if(!result||!response.ok) {const err=new Error(result?.error||'Chưa kết nối được với xóm.');err.status=response.status;throw err;}
  return result;
}
function sync(result,adopt=false) {
  const samePlayer=data?.code===result.code&&data?.me===result.me;
  const previous=currentScope();
  data=result;clockOffset=result.now-Date.now();serverOff=0;
  if (!samePlayer||adopt||previous!==currentScope()) {
    zone=my().zone;
    renderLandscape(currentLocation(),currentPlace());
    movement.adopt(sceneX(activeScene,my().x),my().y,adopt==='wrap');
    camera.snap(movement.position());
  }
  for(const event of data.residentEvents||[]){
    if(seenNpcEvents.has(event.id))continue;
    seenNpcEvents.add(event.id);
    if(seenNpcEvents.size>128)seenNpcEvents.delete(seenNpcEvents.values().next().value);
    const score=data.residentRelations?.[currentScope()+'|'+event.npc]||0;
    townGuests.react(event,score);
    if(event.verb==='hit'&&event.actor===data.me){
      const attacker=actorNodes.get(data.me),target=townGuests.get(event.npc);
      if(attacker&&target){
        const sign=target.point.x<movement.position().x?-1:1;
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          attacker.querySelector('.body .sheet')?.animate([
            {translate:'0 0'},{translate:sign*13+'px -3px',offset:.32},{translate:'0 0'}
          ],{duration:270,easing:'ease-out'});
        }
      }
    }
  }
  render();
}
async function connect(kind,payload) {
  if(busy)return;
  busy=true;
  try {
    const result=await api(kind,payload);
    lastCode=result.code;put('room',lastCode);put('name',payload.name||get('name')||'');
    if(codeFromLink&&codeFromLink!==result.code)codeFromLink='';
    history.replaceState({},'',location.pathname+(codeFromLink?'?xom='+encodeURIComponent(codeFromLink):''));
    tab='world';panelVisible=false;sync(result,true);map.focus({preventScroll:true});notice('Bạn đã vào Xóm '+result.code+'.');
  } catch(e){notice(e.message,true);} finally{busy=false;}
}
async function action(op, details={}, message='') {
  if(busy){notice('Đang thực hiện thao tác trước đó…');return false;}
  if(!data){setTab('room');notice('Vào xóm để thực hiện thao tác này.');return false;}
  busy=true;
  try {
    sync(await api('act',{code:data.code,op,data:details,id:key()}),['visit','atlasTravel','wrap','homeSection','insideEnter','insideExit'].includes(op)?op:false);
    if(message)notice(message);
    return true;
  } catch(e){notice(e.message,true);return false;}
  finally{busy=false;void saveMove();}
}
function gameAction(op,more={}) {return action(op,{match:data?.match?.id,...more});}
function setTab(next) {
  movement.reset();
  if(next==='wardrobe'&&tab!==next)wardrobeDraft=null;
  tab=next;panelVisible=true;panelMarkup='';render();
}
function closePanel() {
  panelVisible=false;sidebar.hidden=true;updateLocationHint();
  map.focus({preventScroll:true});
}
async function saveMove() {
  if(!pendingMove||!data||busy||moveInFlight)return;
  const snapshot=pendingMove;
  const room=data.code;
  pendingMove=null;moveInFlight=true;
  try {
    const result=await api('act',{code:room,op:'move',data:snapshot,id:key()});
    if(data?.code===room&&currentScope()===snapshot.scope)sync(result);
  } catch(e) {
    if(data?.code===room&&!pendingMove&&e.status===409)pendingMove=snapshot;
  } finally {
    moveInFlight=false;
    if(pendingMove)setTimeout(()=>void saveMove(),160);
  }
}
function go(next) {
  if(!data){setTab('room');return;}
  arrival++;closePanel();
  if(currentPlace()){atlas.open();return;}
  if(my().inside){goTour('exit');return;}
  const point=zonePoint(next);
  const home=data.visitingHome||my();
  movement.walk(point.x,point.y,next==='home'&&activeScene.roof&&home.stage===4?'enter':next);
}
function showHome(){
  if(!data){setTab('room');return;}
  const me=my();
  if(me.inside){void handle('exitQuick');return;}
  if(me.visiting){void action('visit').then(ok=>{if(ok)showHome();});return;}
  if(currentPlace()||!data.hasPlot){
    const [province,area]=me.homeKey.split(':');
    void action('atlasTravel',{province,area}).then(ok=>{if(ok)showHome();});
    return;
  }
  if(me.section){
    void action('homeSection').then(ok=>{if(ok)showHome();});
    return;
  }
  zone='home';
  setTab('world');
}
function interactNearby(){
  const near=byId('interaction-hint').dataset.nearest;
  if(!near)return false;
  if(near.startsWith('npc:'))meetResident(near.slice(4));
  else if(near.startsWith('stop:'))goTour(near.slice(5));
  else if(near==='enter')void handle('enterHouse');
  else go(near);
  return true;
}
function goTour(id) {
  if(!data)return;
  const stop=activeScene?.stops?.find(point=>point.id===id);
  if(!stop)return;
  tourStop=null;closePanel();renderDestination(currentPlace());
  movement.walk(stop.x,stop.y,'stop:'+id);
}
let hintWhileWalking=false;
function updateLocationHint() {
  const hint=byId('interaction-hint');
  const dismount=byId('dismount');
  const point=movement.position(),scene=activeScene;
  if(!scene)return;
  dismount.hidden=!(scene.key==='ninh-kieu'&&movement.mounted());
  if(point.walking){
    if(hintWhileWalking){
      hint.hidden=!hint.dataset.nearest;
      byId('nearby-actions').hidden=!hint.dataset.nearest&&dismount.hidden;
      return;
    }
    hintWhileWalking=true;
  }else hintWhileWalking=false;
  const ready=Boolean(data)&&!panelVisible&&!point.walking&&!tourStop&&!modal.open&&!atlasDialog.open;
  let nearest='',hintLabel='';
  if(ready&&scene.stops){
    const stop=scene.stops.find(stop=>movement.distance(stop.x,stop.y)<3.25);
    if(stop){nearest='stop:'+stop.id;hintLabel=stop.label;}
  }
  if(!nearest&&ready&&scene.kind==='village'){
    nearest=Object.keys(zones).find(key=>{const p=zonePoint(key);return movement.distance(p.x,p.y)<3.8;})||'';
    if(nearest)hintLabel=zones[nearest].name;
    if(nearest==='home'&&scene.roof&&(data.visitingHome||my()).stage===4){nearest='enter';hintLabel='Vào nhà';}
  }
  if(!nearest&&ready&&!modal.open){
    const resident=townGuests.nearest(movement.distance,4.6);
    if(resident){nearest='npc:'+resident.npc.id;hintLabel='Gặp '+resident.npc.name;}
  }
  hint.hidden=!nearest;
  byId('nearby-actions').hidden=!nearest&&dismount.hidden;
  if(hint.dataset.nearest!==nearest){
    hint.dataset.nearest=nearest;
    if(nearest)hint.querySelector('span').textContent=hintLabel;
  }
  for(const button of map.querySelectorAll('.pin')){
    const active=String(button.dataset.zone===(nearest==='enter'?'home':nearest));
    if(button.dataset.active!==active)button.dataset.active=active;
  }
  for(const button of map.querySelectorAll('.tour-stop')){
    const focused=String(nearest==='stop:'+button.dataset.tour||tourStop===button.dataset.tour);
    if(button.dataset.active!==focused)button.dataset.active=focused;
  }
}
async function useInterior(id){
  if(id==='exit'){await action('insideExit',{},'Đã ra sân.');return;}
  const before=data.objects;
  let message=houseItems[id]?.message;
  if(id==='lamp')message=before.lamp?'Đã tắt đèn.':'Đã bật đèn.';
  if(id==='door')message=before.door?'Đã khép cửa gỗ.':'Đã mở cửa gỗ.';
  if(id==='chest')message=before.chest?'Đã đóng rương.':'Đã mở rương.';
  await action('insideUse',{object:id},message);
}
const movement=villageMovement({
  map,
  isActive:()=>Boolean(data)&&!modal.open&&!atlasDialog.open&&!panelVisible,
  onBlocked:()=>notice('Lối này bị chắn. Thử chọn một đoạn đường khác.'),
  canWrap:y=>!my()?.inside&&Math.abs(y-70)<3,
  onEdge:side=>void wrapWorld(side),
  onFrame(point,goal) {
    camera.follow(point);
    scenery.footsteps(point);
    const avatar=actorNodes.get(my()?.id);
    if(avatar)positionWalker(avatar,my()?.look||defaultLook,point);
    const mark=byId('destination');mark.hidden=!goal;
    if(goal){mark.style.left=goal.x+'%';mark.style.top=goal.y+'%';}
    const dot=byId('game-minimap').firstElementChild;
    const dotLeft=sceneX(activeScene,point.x)+'%',dotTop=point.y+'%';
    if(dot.style.left!==dotLeft)dot.style.left=dotLeft;
    if(dot.style.top!==dotTop)dot.style.top=dotTop;
    updateLocationHint();
  },
  onStop(point,destination) {
    if(!data)return;
    if(destination?.startsWith('npc:')){
      const id=destination.slice(4);
      approachingNpc=null;
      const item=townGuests.get(id);
      if(item&&movement.distance(item.point.x,item.point.y)<5.1)showResident(item);
      else {townGuests.release();notice('Đến gần hơn để gặp người đó.');}
    }
    else if(destination==='enter'){pendingMove=null;void action('insideEnter',{},'Đã vào nhà.');return;}
    else if(destination?.startsWith('stop:')){
      const stop=destination.slice(5);
      syncBikePace(stop);
      if(my().inside){void useInterior(stop);}
      else{tourStop=stop;render();}
    }else if(destination){
      zone=destination;
      if(zone==='home'&&my().section){pendingMove=null;void action('homeSection').then(ok=>{if(ok)setTab('world');});return;}
      setTab('world');
    }
    pendingMove={zone,x:sceneX(activeScene,point.x),y:point.y,scope:currentScope()};void saveMove();
  }
});
const camera=villageCamera({viewport,world:map,span:()=>activeScene?.span||outdoorSpan});
camera.viewWide(wideView);
camera.snap(movement.position());
const btn=(text,handler,classes='outline',extra='')=>'<button type="button" class="'+classes+'" '+handler+' '+extra+'>'+text+'</button>';
const op=(name,value='')=>'data-op="'+name+'" data-value="'+esc(value)+'"';
const nav=(name)=>'data-tab="'+name+'"';
const row=(icon,title,details,actionMarkup='')=>'<div class="row"><i>'+icon+'</i><div class="row-text"><strong>'+title+'</strong><small>'+details+'</small></div>'+actionMarkup+'</div>';
const headMark={'✿':'lantern','♧':'house','⌖':'sign','⌂':'house','♙':'shirt','🪵':'wood','🧺':'basket','🏮':'lantern','✉':'chat','🧧':'lantern','▣':'basket','♜':'more'};
const head=(iconName,title,desc='')=>'<div class="panel-head"><div><h2>'+title+'</h2>'+(desc?'<p class="copy">'+desc+'</p>':'')+'</div><span class="panel-icon">'+(headMark[iconName]?icon(headMark[iconName]):iconName)+'</span></div>';
const qty=(k)=>data?.goods[k]||0;
const roomLink=()=>location.origin+'/?xom='+data.code;

function roomPanel() {
  const entered=Boolean(data);
  if(entered) return head('♧','Mời bạn về xóm','Chia sẻ mã xóm hoặc gửi link mời.')+
    '<p class="badge-code">'+data.code+'</p><p class="small">'+data.players.length+' / 8 người đã vào xóm</p><div class="actions">'+
    btn('Sao chép link',op('copy'),'primary')+btn('Đổi xóm',op('switch'))+'</div>'+
    '<div class="sep"></div>'+btn('Xem hàng xóm',nav('neighbors'),'soft block');
  const joining=Boolean(codeFromLink)||roomMode==='join';
  return head('✿',joining?'Vào xóm của bạn bè':'Về xóm đón Tết')+
    '<form id="room-form"><label class="field"><span class="mini-label">Tên nhân vật</span><input name="name" maxlength="22" placeholder="Nhập tên bạn muốn dùng" value="'+esc(get('name'))+'" autocomplete="nickname" required></label>'+
    (joining?'<label class="field"><span class="mini-label">Mã xóm</span><input name="code" value="'+esc(codeFromLink)+'" maxlength="6" minlength="6" placeholder="Mã gồm 6 ký tự" autocomplete="off" required></label>':'')+
    '<div class="actions"><button class="primary grow" name="mode" value="'+(joining?'join':'create')+'">'+(joining?'Vào xóm':'Bắt đầu chơi')+'</button></div></form>'+
    (joining?btn('Tạo xóm mới',op('roomMode','create'),'link-btn'):btn('Vào bằng mã của bạn bè',op('roomMode','join'),'link-btn'))+
    (lastCode?'<div>'+btn('Tiếp tục xóm '+esc(lastCode),op('resume'),'link-btn')+'</div>':'');
}
function icon(name){
  return '<svg class="ui-icon" aria-hidden="true"><use href="/ui-icons.svg#'+name+'"/></svg>';
}
function placeButton(label,handler,symbol){
  return btn((symbol?icon(symbol):'<i aria-hidden="true">◈</i>')+'<strong>'+esc(label)+'</strong>',handler,'place-action');
}
function nearbyPanel(){
  const scene=activeScene;
  const inside=scene.kind==='inside';
  let choices=[];
  if(scene.kind==='village'){
    const labels=['home','market','festival','gather'];
    const symbols=['house','basket','lantern','wood'];
    choices=labels.map((label,i)=>placeButton(label==='home'?byId('home-pin').textContent:zones[label].name,
      'data-zone="'+label+'"',symbols[i]));
  }
  choices.push(...(scene.stops||[]).map(stop=>placeButton(stop.label,'data-tour="'+esc(stop.id)+'"',stop.id==='exit'?'door':null)));
  if(!inside)choices.push(placeButton('Bản đồ Việt Nam',op('atlasOpen'),'map'));
  const names=scene.kind==='tour'?tourDistrictNames:scene.layout?.labels||roadNames;
  const routes=inside?'':'<p class="place-section">Lối sang khu bên cạnh</p><div class="place-list">'+
    [placeButton(names[(scene.section+3)%4],'data-route="-1"','sign'),
      placeButton(names[(scene.section+1)%4],'data-route="1"','sign')].join('')+'</div>';
  return head('⌖',inside?'Trong nhà':'Đi quanh')+'<div class="place-list">'+choices.join('')+'</div>'+routes;
}
function morePanel(){
  const entries=[['bag','Kho đồ'],['neighbors','Bạn bè'],['inbox','Lì xì'],['games','Trò chơi'],['memories','Kỷ niệm'],['room','Mời bạn vào xóm']];
  return head('✿','Tiện ích trong xóm')+'<div class="place-list">'+
    entries.map(([key,label])=>placeButton(label,nav(key))).join('')+'</div>'+
    '<p class="place-section">Điều khiển</p><p class="copy">Nhấp hoặc chạm vào đất để đi. Bạn cũng có thể dùng WASD hay phím mũi tên, rồi nhấn F khi thấy nút tương tác.</p>';
}
function needText(need) {
  return Object.entries(need).map(([item,n])=>n+' '+products[item].name.toLocaleLowerCase('vi')).join(' · ');
}
function homePanel() {
  const me=my(), visiting=data.visitingHome, owner=visiting||me;
  if(!visiting&&!data.hasPlot)return head('⌂','Lô đất mới','Nhận lô đất ở '+esc(provinceLabel(atlasProvinces[me.location.province]))+'.')+
    btn('Lập nhà ở đây',op('atlasClaim'),'primary block')+
    '<div class="actions">'+btn('Bản đồ Việt Nam',op('atlasOpen'),'outline block')+'</div>';
  const plan=housePlan(owner.plan),next=stages[owner.stage],roof=owner.roofParts||0;
  let content=head('⌂',visiting?'Nhà '+esc(owner.name):plan.name,owner.stage===4?'Gian nhà đã hoàn thành.':plan.description);
  const labels=['Dọn đất','Làm nền','Dựng khung','Lợp từng phần mái'];
  content+='<canvas class="plan-preview" data-plan-preview="'+plan.id+'" data-plan-stage="'+(owner.stage||4)+'" data-roof="'+roof+'" aria-hidden="true"></canvas>';
  if(owner.stage===4)content+=btn('Vào nhà',op('enterHouse'),'primary block');
  if(visiting) {
    content+='<div class="actions">'+btn('Gửi lì xì',op('giftForm',owner.id),'soft')+btn('Rời nhà bạn',op('return'))+
      (owner.stage===4&&!owner.xongBy?btn('Xông đất',op('xong'),'soft'):'')+'</div>';
    if(owner.xongBy)content+='<p class="small">Xông đất bởi '+esc(name(owner.xongBy))+'.</p>';
    const delivery=data.jobs.find(j=>j.taker===me.id&&j.owner===owner.id&&j.status==='taken');
    if(delivery)content+=btn('Giao ngói cho chủ nhà',op('jobDeliver',delivery.id),'soft block');
    return content;
  }
  if(next){
    const need=houseRequirements(plan,owner.stage);
    const paidRoof=owner.stage===3&&roof>0;
    const enough=paidRoof||Object.entries(need).every(([k,n])=>qty(k)>=n);
    const affordable=owner.stage>0||data.coins>=plan.price;
    if(owner.stage===0)content+=btn('Xem bốn mẫu nhà',nav('plans'),'outline block');
    content+='<div class="progress" aria-label="'+owner.stage+' trên 4 công đoạn">'+labels.map((_,i)=>'<span class="'+(i<owner.stage?'done':'')+'"></span>').join('')+'</div>'+
      '<ol class="steps">'+labels.map((label,i)=>'<li class="'+(i<owner.stage?'made':i===owner.stage?'now':'')+'"><i>'+(i<owner.stage?'✓':i+1)+'</i><div><strong>'+label+'</strong>'+(i===owner.stage?'<small>'+esc(i===0?(plan.price?money(plan.price)+' xu tiền mẫu':'Mẫu miễn phí'):paidRoof?'Ngói đã được chuẩn bị':needText(need))+'</small>':'')+'</div></li>').join('')+'</ol>';
    if(data.buildUntil)content+='<p class="copy">Thợ đang dựng khung · <b class="time" data-until="'+data.buildUntil+'"></b></p>';
    else if(owner.stage===3){
      content+='<div class="roof-options">'+roofOptions.map(part=>btn((roof&part.bit?'✓ ':'')+part.label,op('roof',part.bit),'outline',enough&&!(roof&part.bit)&&(part.bit!==4||roof===3)?'':'disabled')).join('')+'</div>';
    }else{
      const price=owner.stage===0&&plan.price?' · '+money(plan.price)+' xu':'';
      content+='<div class="actions">'+btn(next.name+price,op('build'),'primary grow',enough&&affordable?'':'disabled')+
        (owner.stage===2&&enough?btn('Thuê thợ · 8.000 xu',op('hire'),'outline grow'):'')+'</div>';
    }
    if(!enough)content+='<div class="actions">'+btn('Mua vật liệu','data-zone="market"','outline grow')+btn('Kiếm vật liệu','data-zone="gather"','outline grow')+'</div>';
  }
  return content+'<div class="actions">'+btn('Trang trí',nav('decor'),'soft grow')+btn('Mời bạn',nav('room'),'outline grow')+'</div>'+
    '<label class="setting"><input type="checkbox" id="guest-open" '+(me.open?'checked':'')+'> Cho bạn ghé khi mình vắng</label>';
}
function plansPanel(){
  const owner=my();
  return head('⌂','Chọn mẫu nhà','Tiền mẫu được trừ khi bạn bắt đầu dựng nhà. Vật liệu mua hoặc thu gom riêng.')+
    '<div class="plan-grid">'+Object.values(housePlans).map(plan=>
    '<button type="button" class="plan-choice" '+op('housePlan',plan.id)+' aria-pressed="'+(owner.plan===plan.id)+'" '+(owner.stage?'disabled':'')+'>'+
    '<canvas data-plan-preview="'+plan.id+'" aria-hidden="true"></canvas><strong>'+esc(plan.name)+'</strong><small>'+(plan.price?money(plan.price)+' xu':'Miễn phí')+'</small><span>'+esc(plan.description)+'</span></button>').join('')+'</div>'+
    btn('Về công đoạn xây nhà',nav('world'),'primary block');
}
function wardrobePanel(){
  const look=wardrobeDraft||my().look||defaultLook;
  const outfits=season=>wardrobeIds.filter(id=>walkerOutfits[id].season===season).map(id=>
    '<button type="button" class="look-choice" '+op('outfit',id)+' aria-pressed="'+(look.outfit===id)+'"><canvas data-look-preview="'+id+'" data-body="'+look.body+'" aria-hidden="true"></canvas><span>'+esc(walkerOutfits[id].label)+'</span></button>').join('');
  return head('♙','Tủ trang phục','Chọn nhân vật và xem thử bộ đồ.')+
    '<div class="wardrobe-hero"><canvas data-look-preview="'+look.outfit+'" data-body="'+look.body+'" aria-label="Nhân vật đang thử đồ"></canvas><div>'+
    '<div class="actions">'+['female','male'].map(body=>btn(body==='female'?'Nữ':'Nam',op('body',body),look.body===body?'soft':'outline','aria-pressed="'+(look.body===body)+'"')).join('')+'</div>'+
    '<strong>'+esc(walkerOutfits[look.outfit].label)+'</strong></div></div>'+
    '<h3>Ngày thường</h3><div class="look-grid">'+outfits('daily')+'</div><h3>Ngày Tết</h3><div class="look-grid">'+outfits('tet')+'</div>'+
    btn('Mặc bộ này',op('wear'),'primary block');
}
function paintPanelArt(){
  for(const preview of sidebar.querySelectorAll('[data-plan-preview]')){
    const plan=housePlan(preview.dataset.planPreview);
    const stage=Number(preview.dataset.planStage)||4;
    paintHouseModel(preview,{...plan,roofParts:Number(preview.dataset.roof)||0},stage,houseMaterials,true,standingRegion());
  }
  for(const preview of sidebar.querySelectorAll('[data-look-preview]')){
    sprite(preview,{body:preview.dataset.body,outfit:preview.dataset.lookPreview});
  }
}
function gatherPanel() {
  return head('🪵','Bãi gỗ & đá','Thu gom bốn đơn vị vật liệu mỗi lượt. Gỗ thô đem sang xưởng cưa ở chợ.')+
    '<div class="supply"><div><b>🌿 Gỗ thô</b><small>'+qty('log')+' trong kho</small></div><div><b>🪨 Đá</b><small>'+qty('stone')+' trong kho</small></div></div><div class="actions">'+
    btn('Thu gom gỗ',op('gather','log'),'primary grow')+btn('Nhặt đá',op('gather','stone'),'soft grow')+'</div><div class="sep"></div>'+
    btn('Đến xưởng cưa','data-zone="market"','outline block')+
    '<p class="small">Gỗ đã xẻ '+qty('wood')+' / 16 · Đá '+qty('stone')+' / 8</p>';
}
function shopPanel() {
  let content=head('🧺','Chợ Tết','Mua vật liệu, xẻ gỗ hoặc nhận đơn giao hàng.')+
   '<div class="actions">'+btn('Vật liệu',op('vendor','materials'),vendor==='materials'?'soft':'outline')+
   btn('Đồ Tết',op('vendor','decor'),vendor==='decor'?'soft':'outline')+btn('Việc làm',op('vendor','jobs'),vendor==='jobs'?'soft':'outline')+'</div><div class="sep"></div>';
  if(vendor==='jobs') {
    content+=row('🎁','Đơn của tiệm','Giao giỏ quà cho sân đình · 4.000 xu',data.delivery?btn('Đi giao','data-zone="festival"'):btn('Nhận',op('npcStart'),'primary'));
    content+=row('🛖','Nhờ hàng xóm giao ngói','18.000 tiền ngói + 4.000 công',btn('Đăng đơn',op('jobPost')));
    const jobs=data.jobs.filter(j=>['open','taken'].includes(j.status));
    for(const j of jobs) {
      let a='';
      if(j.owner===data.me&&j.status==='open')a=btn('Hủy',op('jobCancel',j.id));
      else if(j.status==='open')a=btn('Nhận',op('jobTake',j.id),'soft');
      else if(j.taker===data.me)a=btn('Đi giao',op('visit',j.owner),'soft');
      content+=row('📦','Giao ngói nhà '+esc(name(j.owner)),j.status==='open'?'Công 4.000 xu':'Đã có người nhận',a);
    }
    return content;
  }
  const items=Object.entries(products).filter(([,p])=>Boolean(p.decor)===(vendor==='decor'));
  content+='<div class="shop">'+items.map(([k,p])=>'<button '+op('buyForm',k)+'><b>'+p.icon+' '+p.name+'</b><small>'+money(p.price)+' xu · Có '+qty(k)+'</small></button>').join('')+'</div>';
  if(vendor==='materials') {
    content+='<div class="sep"></div>'+row('🪚','Xưởng cưa','Đổi '+qty('log')+' gỗ thô thành gỗ đã xẻ',btn('Xẻ gỗ',op('mill'),'soft',qty('log')?'':'disabled'))+
      '<div class="actions">'+btn('Bán 4 gỗ',op('sell','wood'),'outline',qty('wood')>=4?'':'disabled')+btn('Bán 4 đá',op('sell','stone'),'outline',qty('stone')>=4?'':'disabled')+'</div>';
  }
  return content;
}
function festivalPanel() {
  return head('🏮','Sân đình','Tìm bạn, mở trò chơi hoặc xem kỷ niệm của xóm.')+
    (data.delivery?row('🎁','Giao giỏ quà','Công giao hàng · 4.000 xu',btn('Giao hàng',op('npcDone'),'primary')):'')+
    '<div class="actions">'+btn('Mở trò chơi',nav('games'),'primary grow')+btn('Sổ kỷ niệm',nav('memories'),'outline')+'</div>'+
    (data.penalty?penaltyPanel():'');
}
function neighborsPanel() {
  let content=head('♧','Hàng xóm','Mời bạn qua chơi hoặc ghé nhà chúc Tết.');
  for(const p of data.players) {
    const me=p.id===data.me;
    content+=row(me?'⌂':'♧',esc(p.name)+(me?' (bạn)':''),p.online?'Đang trong xóm':(p.acceptsGuests?'Có thể ghé khi vắng':'Chủ nhà đang vắng'),
      me?'':btn('Ghé nhà',op('visit',p.id),'soft',p.online||p.acceptsGuests?'':'disabled'));
    if(!me)content+='<div class="actions">'+btn('Nhắn riêng',op('dm',p.id))+btn('Lì xì',op('giftForm',p.id))+'</div>';
    const otherHomes=p.homes.filter(h=>h.key!==p.homeKey);
    if(!me&&otherHomes.length)content+='<details><summary>Nhà khác của '+esc(p.name)+'</summary>'+
      otherHomes.map(h=>row('⌂',esc(provinceLabel(atlasProvinces[h.province])),atlasAreas[h.area].name,
        btn('Ghé nhà',op('visitPlot',p.id+'|'+h.key),'soft',p.online||h.open?'':'disabled'))).join('')+'</details>';
  }
  return content+'<div class="sep"></div>'+btn('Mời thêm bạn',nav('room'),'primary block');
}
function chatPanel() {
  const list=data.chat.filter(m=>dm?((m.from===dm&&m.to===data.me)||(m.from===data.me&&m.to===dm)):!m.to);
  return head('✉',dm?'Nhắn '+esc(name(dm)):'Tin nhắn trong xóm','')+
    (dm?btn('Về chat chung',op('dm'),'link-btn'):'')+
    '<div class="chat-log" id="chat-log">'+(list.length?list.slice(-30).map(m=>'<div class="chat-msg '+(m.from===data.me?'mine':'')+'"><small>'+esc(m.from?name(m.from):'Xóm Tết')+'</small>'+esc(m.text)+'</div>').join(''):'<p class="empty">Gửi lời chào đầu tiên nhé.</p>')+'</div>'+
    '<form id="chat-form"><input name="text" maxlength="220" placeholder="Nhập lời nhắn" aria-label="Tin nhắn" required><button class="primary block" style="margin-top:7px">Gửi</button></form>';
}
function inboxPanel() {
  return head('🧧','Hộp lì xì','Phong bao và lời chúc mà bạn bè gửi.')+
    (data.inbox.length?data.inbox.map(g=>row(g.open?'🎁':'🧧',esc(name(g.from)),g.open?(esc(gifts[g.item])+' · '+esc(g.note||'Chúc mừng năm mới')):'Một phong bao mới',g.open?'':btn('Mở',op('giftOpen',g.id),'primary'))).join(''):'<p class="empty">Hộp thư đang trống.</p>')+
    btn('Gửi lì xì cho bạn',nav('neighbors'),'outline block');
}
function bagPanel() {
  return head('▣','Kho đồ','Vật liệu và đồ Tết đang có.')+
    '<div class="supply">'+Object.entries(stock).map(([k,p])=>'<div><b>'+p.icon+' '+p.name+'</b><small>'+qty(k)+'</small></div>').join('')+'</div>'+
    Object.entries(data.souvenirs).map(([key,count])=>{
      const place=Object.values(atlasProvinces).flatMap(atlasPlaces).find(place=>place.key===key);
      return row('🎁','Quà lưu niệm · '+esc(place?.name||key),'Số lượng: '+count);
    }).join('')+(data.tourGoods.snack?row('♨','Món ăn mua ở quán','Số lượng: '+data.tourGoods.snack):'')+
    (data.tourGoods.gift?row('◇','Quà mua ở sạp','Số lượng: '+data.tourGoods.gift):'')+
    (currentPlace()?'':btn('Trang trí nhà',nav('decor'),'primary block'));
}
function decorPanel() {
  const plot=my();
  if(currentPlace()||!data.hasPlot||data.visitingHome)return head('⌂','Trang trí nhà','Chọn một lô đất của bạn để trang trí.')+btn('Mở bản đồ',op('atlasOpen'),'primary block');
  return head('🏮','Trang trí nhà','Chọn món đồ, rồi chọn một vị trí quanh nhà.')+
    '<div class="shop">'+Object.entries(products).filter(([,p])=>p.decor).map(([k,p])=>
      '<button '+op('selectDecor',k)+' aria-pressed="'+(decorItem===k)+'" '+(qty(k)?'':'disabled')+'><b>'+p.icon+' '+p.name+'</b><small>Có '+qty(k)+'</small></button>').join('')+'</div>'+
    '<div class="slots">'+slots.map((_,i)=>'<button '+op('slot',i)+' aria-label="Vị trí '+(i+1)+'">'+(products[plot.decor[i]]?.icon||'＋')+'</button>').join('')+'</div>'+
    '<p class="small">'+(decorItem?'Bấm một ô để đặt '+esc(products[decorItem].name.toLowerCase())+'.':'Bấm vào đồ đã đặt để cất lại vào kho.')+'</p><div class="actions">'+
    btn('Chọn đồ khác',op('selectDecor'),'outline grow')+btn('Mua thêm đồ','data-zone="market" data-vendor="decor"','soft grow')+'</div>';
}
function memoriesPanel() {
  return head('▣','Bức tranh Tết','Những chuyện cả nhóm chọn giữ lại.')+
    (data.memories.length?data.memories.map(m=>row('🏮',esc(m.caption),new Date(m.at).toLocaleDateString('vi-VN'))).join(''):'<p class="empty">Kỷ niệm đầu tiên sẽ xuất hiện khi cả nhóm dựng nhà, chơi hoặc xông đất.</p>');
}
function penaltyPanel() {
  const p=data.penalty;
  if(!p)return '';
  if(!p.chosen)return '<div class="game-box"><strong>Chọn thử thách sau ván</strong><div class="actions">'+p.choices.map(k=>btn(penalties[k],op('penalty',k),'soft')).join('')+'</div></div>';
  const lines={
    tea:['Đặt chén lên khay','Rót trà','Bưng mời cả sân'],
    gate:['Mở cổng','Khoanh tay chào','Chúc mừng năm mới'],
    pose:['Chọn chỗ đứng','Tạo dáng thật vui','Chụp ảnh']
  };
  return '<div class="game-box"><strong>'+penalties[p.chosen]+'</strong><p class="small">Hoàn thành '+penaltyCount+' / 3 thao tác.</p>'+btn(lines[p.chosen][penaltyCount]||'Hoàn tất',op('penaltyStep'),'primary block')+'</div>';
}
function gamePanel() {
  const m=data.match;
  if(!m) return head('♜','Trò chơi ngày Tết','Chơi thử miễn phí hoặc mở một kèo Xu Tết.')+
    Object.entries(games).map(([k,g])=>row(g.icon,g.name,g.detail,btn('Chọn',op('game',k),chosenGame===k?'soft':'outline'))).join('')+
    btn('Mở ván '+games[chosenGame].name,op('openGame'),'primary block')+penaltyPanel();
  let content=head(games[m.game].icon,games[m.game].name,'')+penaltyPanel();
  if(m.status==='lobby') {
    content+='<p class="copy">'+(m.stake?money(m.stake)+' xu mỗi người':'Ván giao hữu')+' · '+m.ids.length+' người</p>'+
      '<p class="small">Thử thách: '+m.penalties.map(k=>penalties[k]).join(' hoặc ')+'.</p>'+
      m.ids.map(id=>row('♧',esc(name(id)),id===m.owner?'Chủ ván':'Đã tham gia')).join('');
    if(m.owner===data.me)content+='<div class="actions">'+btn('Bắt đầu',op('matchStart'),'primary grow')+btn('Hủy ván',op('matchCancel'))+'</div>';
    if(!m.ids.includes(data.me)) {
      content+=btn('Tham gia ván',op('matchJoin'),'primary block');
      if(!m.guessByMe)content+='<p class="small">Đứng xem và dự đoán vui</p><div class="actions">'+m.ids.map(id=>btn(esc(name(id)),op('matchPredict',id))).join('')+'</div>';
      else content+='<p class="small">Bạn dự đoán '+esc(name(m.guessByMe))+'.</p>';
    }
    return content;
  }
  if(m.status==='result') {
    content+=m.result.winners.length?'<p class="copy">Thắng ván: <strong>'+m.result.winners.map(id=>esc(name(id))).join(', ')+'</strong></p>':'<p class="copy">Ván kết thúc'+(m.result.refunded?' · Đã hoàn xu':'')+'.</p>';
    const reason=m.game==='wishes'&&m.result.judge&&typeof m.result.judge.reason==='string'?m.result.judge.reason:'';
    if(reason)content+='<p class="copy">'+esc(reason)+'</p>';
    content+=m.result.ranking.map((p,i)=>row(i===0?'✦':String(i+1),esc(p.name),
      m.game==='tray'?(p.score>=100?'Đã giao mâm · '+(p.score%100)+' món còn nguyên':'Chưa giao mâm'):
      m.game==='wishes'?p.score+' phiếu':p.score>=50000?'Tiền dư '+money(p.score-50000):'Chưa đủ đơn')).join('');
    if(m.guessByMe)content+='<p class="small">'+(m.result.winners.includes(m.guessByMe)?'Bạn đã dự đoán đúng!':'Bạn đã chọn '+esc(name(m.guessByMe))+'.')+'</p>';
    content+='<div class="actions">'+btn('Chơi ván mới',op('openGame'),'primary grow')+
      (m.saved?'':btn('Lưu kỷ niệm',op('memoryForm')) )+'</div>';
    return content;
  }
  content+='<div class="line"><span>'+(m.status==='vote'?'Đang bình chọn':'Đang chơi')+'</span><b class="time" data-until="'+m.deadline+'"></b></div>';
  if(!m.ids.includes(data.me))return content+'<p class="copy">Bạn đang xem. Kết quả sẽ hiện khi ván kết thúc.</p>';
  if(m.game==='tray') {
    const t=m.tray, cues={left:'Nghiêng phải · đỡ bên trái',right:'Nghiêng trái · đỡ bên phải',center:'Đường bằng · giữ thẳng'};
    return content+'<div class="game-box"><div class="line"><b>Đoạn '+Math.min(t.at+1,t.length)+' / '+t.length+'</b><b>'+t.goods+' món</b></div>'+
      '<div class="tray" data-cue="'+(t.cue||'center')+'">'+('🍊'.repeat(t.goods)||'—')+'</div>'+
      '<p class="copy">'+(t.done?'Đã giao mâm. Đang chờ '+m.completed+' / '+m.ids.length+' người.':cues[t.cue])+'</p>'+
      (t.done?'':'<div class="actions">'+[['left','Đỡ trái'],['center','Giữ thẳng'],['right','Đỡ phải']].map(([k,n])=>btn(n,op('matchTray',k),'outline grow')).join('')+'</div>')+'</div>';
  }
  if(m.game==='market') {
    const cart=m.carts[m.teams[data.me]];
    const seats=(m.npcSeats||[]).map(seat=>row('🧺',esc(seat.name),'Ghế cùng đi · 0 xu')).join('');
    return content+seats+'<div class="game-box"><div class="line"><strong>Đội '+(m.teams[data.me]+1)+'</strong><b>'+money(cart.balance)+' xu</b></div><p class="small">Cả đội dùng chung giỏ. Mua đủ 4 món và giữ nhiều xu nhất. Nếu bằng xu, đội giao sớm hơn thắng.</p>'+
      m.list.map(id=>{
        const i=marketItems.find(x=>x.id===id);
        return row(i.icon,i.name,cart.items[id]?'Đã mua · '+money(cart.items[id])+' xu':'So giá ở hai sạp',cart.items[id]?'✓':btn('A '+money(i.a),op('matchMarket',id+'|a'))+btn('B '+money(i.b),op('matchMarket',id+'|b')));
      }).join('')+
      (cart.done?'<p class="copy">Đã giao đơn, đang chờ kết quả.</p>':btn('Giao đơn',op('matchMarket','submit'),'primary block',m.list.every(i=>cart.items[i])?'':'disabled'))+'</div>';
  }
  if(m.status==='vote')return content+'<p class="copy">Chọn lời chúc bạn thích. Tên người viết đang được ẩn.</p>'+
    m.answers.map((a,i)=>row('✍️','Lời chúc '+(i+1),esc(a.text),a.id===data.me?'<small>Của bạn</small>':m.myVote?(m.myVote===a.id?'✓':''):btn('Bình chọn',op('matchVote',a.id),'soft'))).join('');
  return content+'<p class="copy">Từ khóa: <b>'+m.words.map(esc).join(' · ')+'</b></p>'+
    (m.myWish?'<div class="game-box">'+esc(m.myWish)+'</div><p class="small">Đã gửi '+m.wishCount+' / '+m.ids.length+' lời chúc.</p>':
    '<form id="wish-form"><label class="mini-label" for="wish-text">Lời chúc của bạn</label><textarea id="wish-text" name="text" maxlength="160" required></textarea><button class="primary block">Gửi lời chúc</button></form>');
}
function updateTimers() {
  document.querySelectorAll('[data-until]').forEach(el=>{
    const remaining=Math.max(0,Math.ceil((Number(el.dataset.until)-now())/1000));
    el.textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
  });
}
function renderDestination(place) {
  destinationCard.hidden=panelVisible||!tourStop;
  if(destinationCard.hidden)return;
  const province=atlasProvinces[currentLocation().province];
  const stop=activeScene.stops?.find(stop=>stop.id===tourStop);
  if(!stop){destinationCard.hidden=true;return;}
  if(stop.id==='scenery'){
    const saved=Boolean(discoveryLog()[activeScene.id]);
    const markup=btn('×',op('tourClose'),'panel-dismiss','aria-label="Đóng điểm khám phá"')+
      '<small class="place-heading">'+esc(provinceLabel(province).toUpperCase())+' · CẢNH MÔ PHỎNG</small>'+
      '<h2>'+esc(stop.title)+'</h2><p>'+esc(stop.note)+'</p><div class="actions">'+
      btn(saved?'Đã ghi sổ':'Ghi vào sổ khám phá',op('noteScenery'),'primary',saved?'disabled':'')+
      btn('Chụp cảnh',op('photoScenery'))+btn('Mở sổ',op('discoveryLog'))+'</div>';
    if(destinationMarkup!==markup){destinationCard.innerHTML=markup;destinationMarkup=markup;}
    return;
  }
  if(stop.activity){
    const activity=stop.activity;
    const buying=activity!=='play';
    const button=buying?btn('Mua · '+money(tourPrices[activity])+' xu',op('tourBuy',activity),'primary'):btn('Chơi ném vòng',op('ringOpen'),'primary');
    const markup=btn('×',op('tourClose'),'panel-dismiss','aria-label="Đóng quầy"')+
      '<small class="place-heading">'+esc(stop.label.toUpperCase())+' · HOẠT ĐỘNG MÔ PHỎNG</small><h2>'+esc(stop.title)+'</h2><p>'+esc(stop.note)+'</p><div class="actions">'+button+'</div>';
    if(destinationMarkup!==markup){destinationCard.innerHTML=markup;destinationMarkup=markup;}
    return;
  }
  if(!place){destinationCard.hidden=true;return;}
  const stamped=Boolean(data.stamps[place.key]);
  const view=tourStop==='view';
  let controls='';
  if(!view&&place.type==='play'&&!stamped) {
    const codes=Object.keys(atlasProvinces);
    const here=codes.indexOf(province.code);
    const answers=[province.code,codes[(here+5)%codes.length],codes[(here+13)%codes.length]].sort();
    controls='<p class="copy">'+esc(place.name)+' thuộc tỉnh, thành nào?</p><div class="actions">'+
      answers.map(code=>btn(esc(provinceLabel(atlasProvinces[code])),op('atlasStamp',code),'outline')).join('')+'</div>';
  } else if(!view) {
    controls='<div class="actions">'+(stamped?'':btn('Nhận dấu tham quan',op('atlasStamp'),'primary'))+
      (place.type==='shop'?btn('Mua quà lưu niệm · '+money(souvenirPrice)+' xu',op('atlasSouvenir'),'outline'):'')+'</div>';
  }
  if(place.key==='ninh-kieu'){
    const holding=data?.errand==='pot';
    const pot=stop.id==='market'&&!holding?btn('Nhận chậu cúc',op('potTake','market'),'primary')
      :stop.id==='pier'&&holding?btn('Giao chậu cúc',op('potGive','pier'),'primary'):'';
    if(pot)controls=controls?controls.replace('</div>',pot+'</div>'):'<div class="actions">'+pot+'</div>';
  }
  const sourceLink=String(place.source??'').startsWith('http')
    ?'<a href="'+esc(place.source)+'" target="_blank" rel="noopener">Đối chiếu tư liệu địa danh</a>':'';
  const markup=btn('×',op('tourClose'),'panel-dismiss','aria-label="Đóng thông tin điểm đến"')+
    '<small class="place-heading">'+(view?'ĐIỂM NGẮM CẢNH':'ĐIỂM DU LỊCH')+' · '+esc(provinceLabel(province).toUpperCase())+'</small>'+
    '<h2>'+esc(place.name)+'</h2><p>'+esc(view?activeScene.note:place.description)+'</p>'+
    (stamped&&!view?'<p>✓ Đã lưu dấu trong sổ hành trình</p>':'')+controls+
    '<p class="scene-credit">Phối cảnh mô phỏng. Quầy hàng, sân chơi và nhân vật thuộc game.</p>'+
    sourceLink;
  if(destinationMarkup!==markup){destinationCard.innerHTML=markup;destinationMarkup=markup;}
}
function render() {
  document.querySelectorAll('nav [data-tab]').forEach(b=>b.setAttribute('aria-selected',String(panelVisible&&b.dataset.tab===tab)));
  const unread=data?.inbox.filter(g=>!g.open).length||0;
  byId('wallet').textContent=money(data?.coins??100000);
  byId('unread').hidden=!unread;byId('unread').textContent=unread;
  byId('room-status').textContent=data?'Xóm '+data.code:'Vào xóm';
  const me=my();
  const home=data?.visitingHome||me;
  const location=currentLocation();
  const place=currentPlace();
  const province=atlasProvinces[location.province];
  renderLandscape(location,place);
  const scene=activeScene,inside=scene.kind==='inside';
  const residential=scene.kind==='village';
  byId('territory-label').textContent=provinceLabel(province)+' · '+(inside?'Trong nhà':place?'Du lịch':atlasAreas[location.area].name);
  for(const el of map.querySelectorAll('.pin'))el.hidden=!residential||!data;
  byId('tour-stops').hidden=!data;
  byId('house-exit').hidden=!inside||panelVisible;
  houseArt.hidden=!scene.roof;
  byId('map-decor').hidden=!scene.roof;
  if(inside){byId('locale').textContent=scene.house.name;byId('location-context').textContent='Chạm vào đồ vật hoặc dùng F khi đứng gần'+errandSuffix(data?.errand);}
  else if(place){byId('locale').textContent=place.name;byId('location-context').textContent=scene.label+' · '+(scene.section+1)+'/4'+errandSuffix(data?.errand);}
  else {
    byId('locale').textContent=scene.districtLabel||roadNames[scene.section];
    const context=scene.layout.marketSquare?'Dãy hàng hoa và sân hội':scene.court?'Khu nhà, sân phơi và đường bờ lúa':scene.label.split(' · ').slice(1).join(' · ');
    byId('location-context').textContent=context+' · '+(scene.section+1)+'/4'+errandSuffix(data?.errand);
  }
  renderDestination(place);
  if(!data)byId('location-context').textContent='';
  byId('profile-name').textContent=me?.name||'Xóm Tết Ơi!';
  sprite(byId('profile-look'),me?.look||defaultLook);
  byId('game-intro').hidden=Boolean(data)||panelVisible;
  for(const id of ['game-dock','game-help','world-tools'])byId(id).hidden=!data;
  byId('game-minimap').hidden=inside;
  const mode=byId('view-mode');
  mode.setAttribute('aria-pressed',String(wideView));
  mode.querySelector('span').textContent=wideView?'Nhìn gần':'Nhìn rộng';
  mode.setAttribute('aria-label',mode.querySelector('span').textContent);
  sidebar.hidden=!panelVisible;
  const homePin=byId('home-pin');
  homePin.textContent=scene.section?'Về khu nhà':home?.stage===4?'Vào nhà':me?.visiting?'Nhà '+home.name:data&&!data.hasPlot?'Lô đất mới':'Lô đất của bạn';
  homePin.closest('button').setAttribute('aria-label',homePin.textContent);
  const current=new Set();
  for(const [idx,p] of (data?.players||[{id:'guest',name:'',x:46,y:74,online:true}]).entries()){
    const local=p.id===me?.id;
    const sameHome=p.id===home?.id||p.visiting===home?.id;
    if(data&&!local&&(!p.online||playerScope(p)!==currentScope()||(!place&&!inside&&!scene.section&&p.zone==='home'&&!sameHome)))continue;
    if(p.id===home?.id&&me?.visiting&&p.visiting&&!local)continue;
    let avatar=actorNodes.get(p.id);
    if(!avatar){
      avatar=walker(local?'Bạn':p.name,local?'me':'neighbor');
      actorNodes.set(p.id,avatar);byId('actors').append(avatar);
    }
    let x=p.x,y=p.y;
    if(!local&&p.x===me?.x&&p.y===me?.y)x+=2+(idx%3)*1.4;
    const point=local?movement.position():{x:sceneX(activeScene,x),y};
    positionWalker(avatar,p.look||defaultLook,point);
    current.add(p.id);
  }
  for(const [id,node] of actorNodes)if(!current.has(id)){node.remove();actorNodes.delete(id);}
  let content;
  if(!data||tab==='room')content=roomPanel();
  else if(tab==='world')content=place||inside?'':({home:homePanel,market:shopPanel,gather:gatherPanel,festival:festivalPanel})[zone]();
  else content=({neighbors:neighborsPanel,chat:chatPanel,inbox:inboxPanel,bag:bagPanel,decor:decorPanel,games:gamePanel,memories:memoriesPanel,plans:plansPanel,wardrobe:wardrobePanel,places:nearbyPanel,more:morePanel}[tab]||homePanel)();
  const fieldFocused=sidebar.contains(document.activeElement)&&['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName);
  const draft=sidebar.querySelector('#wish-text')?.value||'';
  if(content!==panelMarkup&&(!panelMarkup||!fieldFocused||(tab==='games'&&data?.match?.status!=='play'))) {
    const scroll=sidebar.scrollTop;
    sidebar.innerHTML='<button class="panel-dismiss" data-op="dismiss" aria-label="Đóng bảng tương tác" type="button">×</button><div class="panel">'+content+'</div>';panelMarkup=content;
    if(draft&&byId('wish-text'))byId('wish-text').value=draft;
    sidebar.scrollTop=scroll;paintPanelArt();
    const chat=byId('chat-log');if(chat)chat.scrollTop=chat.scrollHeight;
  }
  updateTimers();updateLocationHint();
}

function openModal(title,body) {
  modal.innerHTML='<h2>'+title+'</h2>'+body+'<div class="actions">'+btn('Đóng',op('modalClose'))+'</div>';
  if(!modal.open)modal.showModal();
}
function weatherMenu(){
  const options=(items,choice,command)=>Object.entries(items).map(([value,item])=>
    btn((command==='weatherMode'&&weatherGlyph[value]?icon(weatherGlyph[value]):'')+item.name,op(command,value),'outline weather-choice',
      'aria-pressed="'+String(choice===value)+'"')).join('');
  openModal('Ánh sáng và thời tiết','<div class="weather-settings"><fieldset><legend>Thời tiết trong game</legend>'+
    '<div class="weather-options">'+options(weatherModes,weatherState.mode,'weatherMode')+'</div></fieldset>'+
    '<fieldset><legend>Thời điểm trong ngày</legend><div class="weather-options">'+
    options(daylightModes,weatherState.daylight,'weatherHour')+'</div></fieldset></div>');
}
function showResident(item){
  const {npc}=item;
  activeNpc=npc.id;
  item.hold=performance.now()+10000;
  const score=data.residentRelations?.[currentScope()+'|'+npc.id]||0;
  const mood=score<=-3?'Đang tránh bạn':score<0?'Hơi khó chịu':score>=3?'Thân thiện':'Bình thường';
  const recalled=earlierResidentMemory(data.memories,npc.name,data.now);
  const line=score<=-3?'Cho tôi yên một lúc nhé.':nextDayGreeting(recalled,npc.greeting,data.now);
  openModal(esc(npc.name),'<p class="resident-role">'+esc(npc.role)+' · '+mood+'</p>'+
    '<p class="resident-dialogue">'+esc(line)+'</p>'+(recalled?'<p class="small">'+esc(recalled.caption)+'</p>':'')+'<div class="actions resident-actions">'+
    Object.entries(residentActions).map(([verb,info])=>
      btn(info.label,op('resident',verb),verb==='hit'?'resident-hit':'outline',
        (verb==='apologize'&&score>=0||verb==='greet'&&score<=-3)?'disabled':'')).join('')+'</div>');
}
function meetResident(id){
  if(!data){setTab('room');return;}
  if(wrapping||modal.open)return;
  const item=townGuests.get(id);
  if(!item)return;
  townGuests.release();
  if(item.verb==='hit'&&item.reactUntil>performance.now()){
    notice(item.npc.name+' đang tránh bạn.');return;
  }
  closePanel();tourStop=null;renderDestination(currentPlace());
  if(movement.distance(item.point.x,item.point.y)<4.5){movement.reset();showResident(item);return;}
  approachingNpc=id;item.hold=performance.now()+18000;
  const point=movement.position(),dx=point.x-item.point.x,dy=point.y-item.point.y;
  const length=Math.max(1,Math.hypot(dx,dy));
  movement.walk(item.point.x+dx/length*2,item.point.y+dy/length*2,'npc:'+id);
}
modal.addEventListener('close',()=>{
  if(activeNpc){activeNpc=null;townGuests.release();updateLocationHint();map.focus({preventScroll:true});}
});
let ring=null;
function ringPosition(time){return (Math.sin((time-ring.start)*.0042)+1)/2;}
function startRingGame(){
  ring={start:performance.now(),thrown:0,score:0};
  openModal('Ném vòng','<p class="copy">Bấm Ném khi vạch chạy vào ô xanh. Bạn có ba lượt.</p><div class="ring-meter" aria-hidden="true"><i></i></div>'+
    '<p id="ring-result" role="status">Lượt 1 / 3</p>'+btn('Ném',op('ringThrow'),'primary block','id="ring-throw"'));
  const active=ring;
  const renderFrame=time=>{
    if(!modal.open||active!==ring||active.thrown>=3)return;
    modal.querySelector('.ring-meter i').style.left=(ringPosition(time)*100)+'%';
    nextFrame(renderFrame);
  };
  nextFrame(renderFrame);
}
function throwRing(){
  if(!ring||ring.thrown>=3)return;
  const target=ringPosition(performance.now());
  const hit=target>=.42&&target<=.58;
  ring.thrown++;if(hit)ring.score++;
  byId('ring-result').textContent=(hit?'Trúng cọc!':'Lệch cọc.')+' '+(ring.thrown===3?'Kết quả '+ring.score+' / 3.':'Lượt '+(ring.thrown+1)+' / 3');
  if(ring.thrown===3){
    const button=byId('ring-throw');button.textContent='Chơi lại';button.dataset.op='ringOpen';
  }
}

async function handle(opName,value) {
  switch(opName) {
    case 'weatherOpen': movement.reset();weatherMenu();return;
    case 'weatherMode':
    case 'weatherHour': {
      const changingMode=opName==='weatherMode';
      if(!Object.hasOwn(changingMode?weatherModes:daylightModes,value))return;
      weatherState[changingMode?'mode':'daylight']=value;
      put(changingMode?'weather-mode':'weather-hour',value);
      weather.refresh(true);modal.close();map.focus({preventScroll:true});return;
    }
    case 'homeQuick': showHome();return;
    case 'exitQuick': if(my()?.inside){movement.reset();void useInterior('exit');}return;
    case 'interact': interactNearby();return;
    case 'dismount': if(activeScene?.key!=='ninh-kieu'||!movement.mounted())return;movement.pace('walk');updateLocationHint();return;
    case 'viewMode':
      wideView=!wideView;put('wide-view',String(wideView));camera.viewWide(wideView);render();return;
    case 'roomMode':
      roomMode=value;
      if(value==='create')codeFromLink='';
      panelMarkup='';render();sidebar.querySelector('[name=name]')?.focus();return;
    case 'resident':{
      if(!activeNpc||!Object.hasOwn(residentActions,value))return;
      const item=townGuests.get(activeNpc);
      if(!item||movement.distance(item.point.x,item.point.y)>5.1){modal.close();return;}
      if(await action('resident',{npc:activeNpc,verb:value,scope:currentScope()}))modal.close();
      return;
    }
    case 'noteScenery': {
      const stop=activeScene?.stops?.find(point=>point.id==='scenery');
      if(!stop||tourStop!==stop.id||movement.distance(stop.x,stop.y)>5.1)return;
      const log=discoveryLog();
      log[activeScene.id]={title:stop.title,province:provinceLabel(atlasProvinces[currentLocation().province])};
      put('scenery-log',JSON.stringify(Object.fromEntries(Object.entries(log).slice(-180))));
      renderDestination(currentPlace());notice('Đã ghi cảnh vào sổ khám phá.');return;
    }
    case 'photoScenery': if(tourStop==='scenery')photoScenery();return;
    case 'discoveryLog': openSceneryLog();return;
    case 'dismiss': closePanel();render();return;
    case 'tourClose': tourStop=null;render();map.focus({preventScroll:true});return;
    case 'atlasOpen': movement.reset();atlas.open();return;
    case 'atlasClaim': action('atlasClaim',{},'Đã nhận lô đất.');return;
    case 'atlasStamp': action('atlasStamp',{answer:value},'Đã lưu dấu hành trình.');return;
    case 'atlasSouvenir': action('atlasSouvenir',{},'Quà lưu niệm đã vào kho.');return;
    case 'game': chosenGame=value;setTab('games',true);return;
    case 'vendor': vendor=value;panelMarkup='';render();return;
    case 'return': pendingMove=null;if(await action('visit')){zone='home';setTab('world');}return;
    case 'visit':
    case 'visitPlot': {
      const [target,plot]=value.split('|');
      pendingMove=null;
      if(await action('visit',{target,plot}))setTab('world');
      return;
    }
    case 'dm': dm=value;setTab('chat',true);return;
    case 'switch': codeFromLink='';data=null;pendingMove=null;movement.reset();setTab('room');return;
    case 'resume': try{tab='world';sync(await api('state?code='+encodeURIComponent(lastCode)));}catch(e){notice(e.message,true);}return;
    case 'copy': {
      try{await navigator.clipboard.writeText(roomLink());notice('Đã sao chép link mời.');}
      catch{openModal('Link mời vào xóm','<input readonly value="'+esc(roomLink())+'" aria-label="Link mời">');}
      return;
    }
    case 'modalClose': modal.close();return;
    case 'buyForm': {
      const item=products[value];
      openModal('Mua '+item.name.toLowerCase(),'<form id="buy-form" data-item="'+value+'"><p class="copy">'+money(item.price)+' xu mỗi món.</p>'+
        (['wood','stone'].includes(value)?'<label class="field"><span class="mini-label">Số lượng</span><select name="qty"><option>1</option><option>4</option><option>8</option></select></label>':'')+
        '<button class="primary block">Mua</button></form>');return;
    }
    case 'giftForm': {
      const choices=Object.entries(gifts).filter(([k])=>qty(k)>0);
      openModal('Lì xì cho '+esc(name(value)),choices.length?'<form id="gift-form" data-target="'+value+'"><label class="field"><span class="mini-label">Món quà</span><select name="item">'+
        choices.map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('')+'</select></label><label class="field"><span class="mini-label">Lời chúc</span><textarea name="note" maxlength="140" placeholder="Chúc mừng năm mới!"></textarea></label><button class="primary block">Gửi phong bao</button></form>':
        '<p class="copy">Bạn có thể mua đèn lồng, chậu mai hoặc bàn trà ở chợ để gửi.</p>'+btn('Ghé sạp đồ Tết','data-zone="market" data-vendor="decor"','primary'));return;
    }
    case 'openGame':
      if(!data){setTab('room',true);return;}
      openModal('Mở ván chơi','<form id="game-form"><label class="field"><span class="mini-label">Trò chơi</span><select name="game">'+
        Object.entries(games).map(([k,g])=>'<option value="'+k+'" '+(k===chosenGame?'selected':'')+'>'+g.name+'</option>').join('')+
        '</select></label><label class="field"><span class="mini-label">Mức xu mỗi người</span><select name="stake"><option value="0">Giao hữu · miễn phí</option><option value="5000">5.000 Xu Tết</option><option value="10000">10.000 Xu Tết</option></select></label>'+
        '<p class="small">Chọn hai thử thách cho người về cuối.</p>'+Object.entries(penalties).map(([k,n],i)=>'<label class="setting"><input type="checkbox" name="penalty" value="'+k+'" '+(i<2?'checked':'')+'> '+n+'</label>').join('')+
        '<button class="primary block" style="margin-top:12px">Mở ván</button></form>');return;
    case 'memoryForm': openModal('Lưu kỷ niệm','<form id="memory-form"><label class="field"><span class="mini-label">Chú thích</span><input name="caption" maxlength="90" placeholder="Ai làm rơi mấy quả quýt thế?"></label><button class="primary block">Lưu vào tranh</button></form>');return;
    case 'selectDecor':decorItem=value;render();return;
    case 'slot':if(decorItem)action('place',{item:decorItem,slot:Number(value)});else action('unplace',{slot:Number(value)});return;
    case 'gather': action('gather',{kind:value},value==='log'?'+4 gỗ thô':'+4 đá');return;
    case 'mill': action('mill',{},'Đã xẻ gỗ.');return;
    case 'sell': action('sell',{item:value},'Đã bán vật liệu.');return;
    case 'housePlan':
      if(await action('plan',{id:value})){zone='home';setTab('world');}
      return;
    case 'roof': action('roof',{part:Number(value)},'Đã lợp phần mái.');return;
    case 'enterHouse': {
      closePanel();render();
      const at=zonePoint('home');
      movement.walk(at.x,at.y,'enter');return;
    }
    case 'body': case 'outfit':
      wardrobeDraft={...(wardrobeDraft||my().look),[opName]:value};render();return;
    case 'wear':
      if(await action('wardrobe',wardrobeDraft||my().look,'Đã đổi trang phục.')){wardrobeDraft=null;closePanel();render();}
      return;
    case 'potTake': if(value==='market')action('potTake',{stop:'market'});return;
    case 'potGive': if(value==='pier')action('potGive',{stop:'pier'});return;
    case 'tourBuy':
      if(activeScene?.stops?.find(stop=>stop.id===tourStop)?.activity===value)void action('tourPurchase',{kind:value},'Đã đưa vào kho.');return;
    case 'ringOpen': startRingGame();return;
    case 'ringThrow': throwRing();return;
    case 'hire': action('build',{hire:true},'Thợ đã bắt đầu dựng khung.');return;
    case 'build': action('build',{},'Đã hoàn thành công đoạn.');return;
    case 'npcStart': action('npcStart',{},'Mang giỏ quà đến sân đình.');return;
    case 'npcDone': action('npcDone',{},'Đã giao hàng · +4.000 xu');return;
    case 'jobPost': openModal('Đặt giao lô ngói','<p class="copy">Trừ 22.000 xu gồm tiền ngói và công giao. Ngói về kho khi hàng xóm giao xong.</p>'+btn('Đặt giao ngói',op('jobConfirm'),'primary'));return;
    case 'jobConfirm': if(await action('jobPost',{},'Đã đăng việc giao ngói.'))modal.close();return;
    case 'jobTake': case 'jobDeliver': case 'jobCancel': action(opName,{id:value},opName==='jobDeliver'?'Đã giao ngói · +4.000 xu':'Đã cập nhật đơn.');return;
    case 'giftOpen': action('giftOpen',{id:value},'Quà đã vào kho.');return;
    case 'penalty':penaltyCount=0;action('penalty',{kind:value});return;
    case 'penaltyStep':
      if(penaltyCount<2){penaltyCount++;render();}
      else if(await action('penaltyDone',{},'Cả xóm đã thấy bạn hoàn thành thử thách!'))penaltyCount=0;
      return;
    case 'xong': action('xong',{},'Chúc mừng năm mới!');return;
    case 'matchJoin':case 'matchStart':case 'matchCancel': gameAction(opName);return;
    case 'matchPredict':case 'matchVote':gameAction(opName,{target:value});return;
    case 'matchTray':gameAction(opName,{move:value});return;
    case 'matchMarket':{const [item,shop]=value.split('|');gameAction(opName,{item,shop});return;}
  }
}

document.addEventListener('click',(e)=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.npc){meetResident(b.dataset.npc);return;}
  if(b.dataset.tab){if(b.dataset.tab==='chat')dm='';setTab(b.dataset.tab);if(!data&&b.dataset.tab==='room')sidebar.querySelector('[name=name]')?.focus();}
  if(b.dataset.zone){if(modal.open)modal.close();if(b.dataset.vendor)vendor=b.dataset.vendor;go(b.dataset.zone);}
  if(b.dataset.tour)goTour(b.dataset.tour);
  if(b.dataset.route){movement.reset();void wrapWorld(Number(b.dataset.route),true);}
  if(b.dataset.op)handle(b.dataset.op,b.dataset.value||'');
});
document.addEventListener('submit',async(e)=>{
  e.preventDefault();
  const form=e.target, fields=new FormData(form);
  if(form.id==='room-form')return connect(e.submitter?.value||'create',{name:fields.get('name'),code:String(fields.get('code')||'').trim()});
  if(form.id==='chat-form') {
    const text=fields.get('text');if(!text.trim())return;
    form.querySelector('input').blur();
    if(await action('chat',{text,to:dm}))form.reset();
  }
  if(form.id==='wish-form') {
    form.querySelector('textarea').blur();await gameAction('matchWish',{text:fields.get('text')});
  }
  if(form.id==='buy-form'&&await action('buy',{item:form.dataset.item,qty:Number(fields.get('qty')||1)},'Đã đưa vào kho.'))modal.close();
  if(form.id==='gift-form'&&await action('gift',{target:form.dataset.target,item:fields.get('item'),note:fields.get('note')},'Đã gửi phong bao.'))modal.close();
  if(form.id==='game-form') {
    const choice=fields.getAll('penalty');
    if(choice.length!==2){notice('Chọn đúng hai hình phạt.',true);return;}
    if(await action('matchOpen',{game:fields.get('game'),stake:Number(fields.get('stake')),penalties:choice})) {modal.close();setTab('games');}
  }
  if(form.id==='memory-form'&&await gameAction('matchMemory',{caption:fields.get('caption')})) {modal.close();notice('Đã lưu vào bức tranh Tết.');}
});
document.addEventListener('change',(e)=>{if(e.target.id==='guest-open'){e.target.blur();action('open',{value:e.target.checked});}});
map.addEventListener('click',e=>{
  if(e.target.closest('button'))return;
  if(approachingNpc){approachingNpc=null;townGuests.release();}
  if(!data){setTab('room');return;}
  const rect=map.getBoundingClientRect();
  arrival++;tourStop=null;closePanel();renderDestination(currentPlace());
  movement.walk((e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height);
});
document.addEventListener('keydown',e=>{
  if(!data||e.target.closest?.('input,textarea,select,[contenteditable]')||modal.open||atlasDialog.open)return;
  if(e.key==='Escape'&&panelVisible){closePanel();render();return;}
  if(e.key==='Escape'&&tourStop){void handle('tourClose');return;}
  if(e.key.toLowerCase()==='f'&&!panelVisible){
    if(interactNearby())e.preventDefault();
    return;
  }
  if(movement.keydown(e)){
    if(approachingNpc){approachingNpc=null;townGuests.release();}
    e.preventDefault();
    if(tourStop){tourStop=null;renderDestination(currentPlace());}
  }
});
document.addEventListener('keyup',e=>movement.keyup(e));
window.addEventListener('blur',()=>movement.releaseKeys());
setInterval(updateTimers,500);
setInterval(async ()=>{
  if(!data||busy||moveInFlight||document.hidden)return;
  const before=data;
  try{const result=await api('state?code='+data.code);if(data===before&&!busy)sync(result);}
  catch{if(++serverOff===3)notice('Đang thử kết nối lại với xóm…',true);}
},2200);
render();
if(lastCode&&(!codeFromLink||codeFromLink===lastCode))api('state?code='+encodeURIComponent(lastCode)).then(sync).catch(()=>{});
