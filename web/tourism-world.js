import {horizontalMeters} from './world-scale.js';
import {terrainPattern} from './terrain-textures.js';
import {tourProfiles} from './tour-profiles.js';
import {paintFeatured,featuredStops} from './featured-landmarks.js';
import {sceneStands} from './ninh-kieu.js';
import {provinces} from './vietnam-catalog.js';
import {villageScene} from './village-scenes.js';
import {environmentRow} from './district-art.js';
import {paintCultivation} from './field-art.js';
import {floraProp,paintGouacheProp,regionForFamily} from './village-gouache.js';

const provinceByPlace=new Map();
for(const province of provinces){
  if(province.place?.key)provinceByPlace.set(province.place.key,province.code);
  for(const extra of province.extras||[])if(extra?.key)provinceByPlace.set(extra.key,province.code);
}
export function familyKeyForLandmark(model){
  if(model?.terrainKey)return model.terrainKey;
  const code=provinceByPlace.get(model?.key);
  if(!code)return 'central-plain';
  const terrain=model.terrain;
  const area=model.key==='cong-to-vo'||terrain==='coast'?'island':
    ['mountain','temple','cave'].includes(terrain)?'mountain':
    terrain==='farm'?'foothills':'plain';
  return villageScene({province:code,area}).key;
}
export function houseKindFor(region){
  switch(region){
    case 'highland': return 'stilt';
    case 'mekong': return 'pavilion';
    case 'delta': return 'cottage';
    case 'north-mount': return 'cottage';
    case 'foothill': return 'cottage';
    case 'volcanic': return 'coastal-house';
    case 'central': return 'coastal-house';
    default: {
      const unexpected=region;
      void unexpected;
      return 'cottage';
    }
  }
}
function cultivationScene(model,horizon){
  return {
    seed:model.seed||1,
    district:0,
    districtLine:[[0,horizon],[100,horizon]],
    layout:{features:model.feature==='terraces'?'terraces':undefined},
    walkways:[],
    buildings:[]
  };
}
let landmarkDraw=null;

const coastKinds=new Set(['river','coast','lake','wetland','cave']);
const colors={
  trees:['#385947','#426a4b','#60824d','#779853','#a0a859'],
  roofs:['#744834','#99523b','#b46b42','#d88e5a']
};
const viewpoints={
  'cau-rong':[70,42],
  'chua-minh-duc':[78,69],
  'nui-thien-an':[30,65],
  'cong-to-vo':[64,65],
  'cai-rang':[36,68]
};

function seeded(seed) {
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function poly(ctx,points,color){
  ctx.fillStyle=color;ctx.beginPath();
  for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);
  ctx.closePath();ctx.fill();
}
function stroke(ctx,points,color,width=.4){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
  for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);ctx.stroke();
}
function ellipse(ctx,x,y,rx,ry,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
}
function gradient(ctx,y0,y1,start,end){
  const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,start);g.addColorStop(1,end);return g;
}
function rocks(ctx,random,x,y,w,h,stone){
  poly(ctx,[[x-w*.58,y],[x-w*.43,y-h*.66],[x-w*.13,y-h],[x+w*.21,y-h*.87],[x+w*.53,y-h*.48],[x+w*.64,y]],stone);
  poly(ctx,[[x-w*.13,y-h],[x+w*.21,y-h*.87],[x+w*.53,y-h*.48],[x+w*.64,y],[x+w*.08,y-h*.15]],'#263f3988');
  poly(ctx,[[x-w*.43,y-h*.66],[x-w*.13,y-h],[x+w*.08,y-h*.68],[x-w*.11,y-h*.38]],'#e6e1ba69');
  for(let n=0;n<16;n++){
    const xx=x+(random()-.5)*w*.9,yy=y-random()*h*.42;
    stroke(ctx,[[xx,yy],[xx+random()*1.2,yy-.45]],n%2?'#294c404d':'#d9d7aa55',.14);
  }
}
function tree(ctx,random,x,y,h) {
  void random;
  const region=landmarkDraw?.region||'central';
  const flora=landmarkDraw?.flora||'wood';
  const variant=Math.abs(Math.round(x*3+y))||0;
  paintGouacheProp(ctx,floraProp(flora,variant,region),x,y,Math.max(2.2,h*.55),false,region);
}
function roof(ctx,x,y,w,h,stone,accent,levels=1) {
  const wallH=h*.36, step=wallH/levels, side=w*.18;
  poly(ctx,[[x-w*.5,y],[x+w*.5,y],[x+w*.5+side,y-wallH*.30],[x-w*.5+side,y-wallH*.30]],'#504d395a');
  ctx.fillStyle=stone;ctx.fillRect(x-w/2,y-wallH,w,wallH);
  poly(ctx,[[x+w/2,y-wallH],[x+w/2+side,y-wallH-side*.29],[x+w/2+side,y-side*.29],[x+w/2,y]],'#483d3473');
  for(let i=0;i<levels;i++){
    const www=w*(1-i*.22),yy=y-wallH-i*step*.9;
    poly(ctx,[[x-www*.61,yy],[x-www*.38,yy-h*.23],[x-www*.18,yy-h*.32],[x+www*.28,yy-h*.34],[x+www*.53,yy-h*.12],[x+www*.65,yy]],i%2?colors.roofs[1]:colors.roofs[2]);
    stroke(ctx,[[x-www*.61,yy],[x,yy+.38],[x+www*.65,yy]],accent,.48);
    for(let j=0;j<7;j++)stroke(ctx,[[x-www*.31+j*www*.097,yy-h*.21],[x-www*.44+j*www*.137,yy-.17]],'#69433287',.18);
  }
  for(const gap of [-.32,0,.32]){
    ctx.fillStyle='#493e33';ctx.fillRect(x+w*gap-w*.07,y-wallH*.65,w*.14,wallH*.65);
    stroke(ctx,[[x+w*gap-w*.08,y-wallH*.64],[x+w*gap+w*.08,y-wallH*.64]],accent,.24);
  }
}
function boat(ctx,x,y,size,accent) {
  ellipse(ctx,x,y+.7,size*.52,.67,'#d8f0d749');
  poly(ctx,[[x-size*.56,y-.24],[x+size*.50,y-.47],[x+size*.37,y+.81],[x-size*.33,y+.87]],'#65462b');
  stroke(ctx,[[x-size*.48,y-.17],[x+size*.39,y-.27]],'#dbab71',.27);
  for(let i=0;i<5;i++)ellipse(ctx,x+(i-2)*size*.11,y-.22+(i%2)*.3,size*.06,.30,i%2?'#a4a357':accent);
  stroke(ctx,[[x-size*.18,y+.12],[x-size*.18,y-3.2]],'#9b784b',.18);
}
const frontShore=[[0,55],[13,53],[24,56],[33,58],[43,55],[56,56],[68,58],[82,54],[100,55],[100,100],[0,100]];
const waterBarrier=[[0,0],[100,0],[100,55],[82,54],[68,58],[56,56],[43,55],[33,58],[24,56],[13,53],[0,55]];
const entry={x:47,y:78};
function shapeKey(key){
  let seed=17;
  for(const c of key)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  return seed;
}

export function tourismScene(place) {
  const profile=tourProfiles[place.key];
  const seed=shapeKey(place.key);
  const wet=coastKinds.has(profile.terrain);
  const primary=featuredStops[place.key]||{x:46+(seed%11),y:62};
  const secondary=viewpoints[place.key]||[primary.x<53?72:25,72];
  const stops=place.key==='ninh-kieu'
    ?['home','bicycle','parking','market','pier'].map(id=>{
      const stand=sceneStands[id];
      return {id,x:stand.percent.x,y:stand.percent.y,label:stand.label};
    })
    :[
      {id:'visit',x:primary.x,y:primary.y,label:primary.label||(place.type==='shop'?'Quầy lưu niệm':place.type==='play'?'Điểm thử thách':'Điểm tham quan')},
      {id:'view',x:secondary[0],y:secondary[1],label:'Điểm ngắm cảnh'}
    ];
  const solid=wet?[waterBarrier]:[[[0,0],[100,0],[100,51],[84,51],[70,53],[53,54],[41,54],[23,52],[0,52]]];
  if(place.key==='cau-rong'){
    solid.splice(0,1,
      [[0,0],[100,0],[100,43],[91,39],[88,37],[7,41.5],[0,43]],
      [[0,48],[8,48.5],[55,46.1],[90.2,44.5],[91.4,48],[89.4,55.5],[68,57.8],[43,55],[25,56],[0,55]]);
  }
  solid.push([[1,77],[9,76],[17,78],[16,86],[0,88]],[[84,79],[93,76],[100,78],[100,94],[84,90]]);
  return {...profile,key:place.key,id:'place-'+place.key,seed,entry,stops,solid,
    ripples:place.key==='cau-rong'?[[8,26,80,5],[5,50,78,2]]:wet?[[8,36,80,12]]:[],wet};
}

function background(ctx,model,random,kit,texture,textures){
  void kit;
  void texture;
  const family=familyKeyForLandmark(model);
  const region=regionForFamily(family);
  const row=environmentRow(family);
  const flora=row[5];
  landmarkDraw={region,flora,family,row};
  const [sky,far,grass,,stone,accent]=model.palette;
  ctx.fillStyle=gradient(ctx,0,63,sky,'#fcdda6');ctx.fillRect(0,0,100,100);
  for(let i=0;i<8;i++){
    const x=i*15+random()*15,y=7+random()*9;
    ellipse(ctx,x,y,6+random()*3,.35+random()*.45,'#fff8dd80');
    ellipse(ctx,x+3.3,y+.7,4.3,.45,'#fff2d282');
  }
  for(let depth=0;depth<3;depth++){
    const hills=[[0,53]];
    for(let i=0;i<=26;i++){
      const x=i*100/26, slope=model.terrain==='mountain'||model.terrain==='cave'?13:6;
      const y=23+depth*7+Math.sin(i*.55+depth)*slope+(random()-.5)*slope*.7;
      hills.push([x,y]);
    }
    hills.push([100,65],[0,65]);poly(ctx,hills,depth===0?far:depth===1?grass:'#506d4888');
  }
  if(model.wet){
    ctx.fillStyle='#739b91';ctx.fillRect(0,31,100,35);
  }
  const basaltShore=model.key==='cong-to-vo';
  const land=model.wet?frontShore:[[0,47],[14,49],[28,48],[45,47],[62,49],[83,46],[100,45],[100,100],[0,100]];
  poly(ctx,land,basaltShore?'#5e6651':'#476a54');
  if(model.wet)stroke(ctx,frontShore.slice(0,9),model.terrain==='coast'?'#d2b48a':'#c6a36a',1.25);
  paintCultivation(ctx,random,cultivationScene(model,model.wet?56:46),row);
  for(const side of [0,1])for(let i=0;i<8;i++){
    const x=side?84+random()*13:3+random()*13,y=58+random()*28;
    if(basaltShore||i%5===0)rocks(ctx,random,x,y,1.8+random()*2,1.2+random()*2,stone);
    else paintGouacheProp(ctx,floraProp(flora,i+side*8,region),x,y,2.2+random()*2.4,side===1,region);
  }
  paintGouacheProp(ctx,houseKindFor(region),8,63,horizontalMeters(5.2),false,region);
  paintGouacheProp(ctx,houseKindFor(region),92,65,horizontalMeters(4.8),true,region);
  const verge=[[0,70],[18,70],[38,69.3],[51,70.8],[66,69.7],[83,70],[100,70]];
  stroke(ctx,verge,'#5e614dae',6.1);
  const lane=terrainPattern(ctx,textures?.earth,.048);
  stroke(ctx,verge,lane||(model.terrain==='coast'?'#baaa87':'#b6a17b'),4.9);
  for(let i=0;i<135;i++){
    const x=random()*100,y=68.2+random()*3.6;
    ellipse(ctx,x,y,.05+random()*.21,.06+random()*.13,i%3?'#ece2b45b':'#675c4162');
  }
  const [primary,view]=model.stops;
  const bendX=30+model.seed%17;
  stroke(ctx,[[6,91],[24,81],[bendX,77],[primary.x,primary.y],[view.x,view.y],[82,83],[94,92]],'#786749ad',5.9);
  stroke(ctx,[[6,90.8],[24,80.7],[bendX,76.7],[primary.x,primary.y-.2],[view.x,view.y-.2],[82,82.8],[94,91.8]],lane||accent,4.2);
  for(let i=0;i<44;i++){
    const x=19+random()*63,y=77+random()*9;
    if((i%3)===0)ellipse(ctx,x,y,.3,.13,'#e7c99c9e');
  }
  for(const stop of model.stops){
    ellipse(ctx,stop.x,stop.y,3.6,2.1,'#78684c');
    ellipse(ctx,stop.x,stop.y-.2,3.45,1.85,'#d4ba87');
    stroke(ctx,[[stop.x-2.3,stop.y],[stop.x+2.4,stop.y]],'#b19863',.18);
    for(const d of [-1,1]){
      const x=stop.x+d*3.25,y=stop.y-.61;
      stroke(ctx,[[x,y+.6],[x,y-1.9]],'#694f34',.22);
      ellipse(ctx,x,y-1.65,.29,.36,'#b64a3d');
    }
  }
}
function naturalFeature(ctx,model,random,x,y,stone,accent,grass) {
  if(model.feature==='waterfall'){
    for(let i=0;i<7;i++)rocks(ctx,random,x-19+i*6,y-3+(i%3),8,10+(i%2)*7,stone);
    for(let i=0;i<8;i++){
      const xx=x-13+i*3.7,yy=y-19+i%2*4;
      poly(ctx,[[xx,yy],[xx+1.2,yy+.3],[xx+1.9,y+1],[xx-.45,y+1]],i%2?'#e0ece8':'#bddad4');
      ellipse(ctx,xx+.65,y+1,1.85,.48,'#eff4dca8');
    }
    return;
  }
  if(model.feature==='caves'){
    rocks(ctx,random,x,y,37,29,stone);
    rocks(ctx,random,x-20,y-1,19,18,stone);
    ctx.save();ctx.translate(x,y+.35);ctx.scale(1,.86);
    ctx.fillStyle='#172b2a';ctx.beginPath();ctx.ellipse(0,0,9.7,12.8,0,Math.PI,2*Math.PI);ctx.fill();ctx.restore();
    for(let i=0;i<5;i++)boat(ctx,x-13+i*5.6,y+4+i%2,.9+random()*2,accent);
    return;
  }
  if(model.feature==='terraces'||model.feature==='fields')return;
  if(model.feature==='rocks'||model.feature==='arch'){
    for(let i=0;i<8;i++)rocks(ctx,random,x-22+i*6.3,y-(i%3)*2,5+random()*10,6+random()*18,stone);
    return;
  }
  if(['boats','harbor'].includes(model.feature)){
    if(model.terrain==='cave'){
      rocks(ctx,random,x-18,y-4,22,24,stone);rocks(ctx,random,x+19,y-5,22,19,stone);
    }
    for(let i=0;i<7;i++)boat(ctx,x-22+i*6.4,y-10+i%3*2.8,4+random()*2,accent);
    stroke(ctx,[[x-11,y+2],[x-5,y-1],[x+15,y+.3]],'#bd9160',.9);
    return;
  }
  if(model.feature==='garden') {
    for(let i=0;i<12;i++){
      const xx=x-22+(i%6)*8.4,yy=y-6-Math.floor(i/6)*7.5;
      if(i%3===0)tree(ctx,random,xx,yy,9+random()*3,model.terrain);
      ellipse(ctx,xx,yy,3.4,1.9,grass);
      for(let j=0;j<14;j++){
        ellipse(ctx,xx+(random()-.5)*6,yy+(random()-.5)*3,.18,.28,['#e19c64','#d88377','#dedb90',accent][j%4]);
      }
    }
  }
}
function architecture(ctx,model,random,x,y,stone,accent) {
  if(model.feature==='tower'){
    if(model.key==='ho-hoan-kiem'){
      ellipse(ctx,x,y,13,4,'#778d5f');roof(ctx,x,y-1,8,13,'#9f9b82','#d3cdc0',3);
      stroke(ctx,[[x+13,y+7],[x+20,y+2],[x+29,y+1],[x+35,y+4]],'#923c33',1.17);
      stroke(ctx,[[x+13,y+6.1],[x+20,y+1.2],[x+29,y+.2],[x+35,y+3.1]],'#c05a44',.42);
      return;
    }
    for(let i=0;i<3;i++){
      const xx=x+(i-1)*7.3,yy=y-(i%2===0?3:0), h=i===1?15:9;
      roof(ctx,xx,yy,4.6,h,'#a8674f','#dfae76',3);
    }
    return;
  }
  if(model.feature==='market') {
    if(model.key==='ben-thanh'){
      roof(ctx,x,y-1,32,17,'#e1c79e','#f1dbaf');
      ctx.fillStyle='#d7ba88';ctx.fillRect(x-2.4,y-12,4.8,11);
      ellipse(ctx,x,y-10,1.15,1.2,'#f5ebcf');stroke(ctx,[[x,y-10.7],[x,y-10],[x+.6,y-9.8]],'#493a2c',.2);
      roof(ctx,x,y-12,4.8,4,'#dcbd88','#f2d6a1');
    }else{
      roof(ctx,x-7,y-2,13,11,stone,accent);roof(ctx,x+10,y-3,11,10,stone,accent);
    }
    for(let i=0;i<7;i++){
      const xx=x-19+i*6.4,yy=y+1.5+(i%2)*1.4;
      poly(ctx,[[xx-2,yy-2.1],[xx+2,yy-2.1],[xx+3,yy],[xx-3,yy]],i%2?'#be6c43':'#ad554c');
      stroke(ctx,[[xx-2.4,yy],[xx-2.4,yy+2.3]],'#765641',.21);
      stroke(ctx,[[xx+2.2,yy],[xx+2.2,yy+2.3]],'#765641',.21);
    }
    return;
  }
  if(model.feature==='gate'||model.feature==='pagoda'){
    const width=model.key==='dai-noi-hue'?43:25;
    for(let i=0;i<5;i++)stroke(ctx,[[x-width*.56,y-1+i*.68],[x+width*.55,y-1+i*.68]],i%2?stone:'#d2bc8e',.62);
    roof(ctx,x,y,width,model.key==='dai-noi-hue'?20:14,stone,accent,2);
    return;
  }
  if(model.feature==='monument'||model.feature==='statue'){
    poly(ctx,[[x-6,y],[x+6,y],[x+4.5,y-2],[x-4.5,y-2]],'#d1bc92');
    poly(ctx,[[x-3,y-2],[x+3,y-2],[x+.4,y-16],[x-.8,y-16]],stone);
    stroke(ctx,[[x+.3,y-15],[x+.3,y-20]],'#67534a',.3);
    poly(ctx,[[x+.3,y-20],[x+3.3,y-19.5],[x+3,y-17.8],[x+.3,y-18.4]],'#b85645');
    for(let i=0;i<8;i++)tree(ctx,random,x-17+i*4.5,y-3+(i%3),4.4,model.terrain);
  }
}
// Không có hàm xe: bicycle không vẽ. Parking không thêm vật. Một thuyền, không phủ sông.
const ninhKieuKind={home:'roof',bicycle:null,parking:null,market:'roof',pier:'boat'};
export function ninhKieuMarks(stands){
  return ['home','bicycle','parking','market','pier'].map(id=>{
    const {x,y}=stands[id].percent;
    return {id,kind:ninhKieuKind[id],x,y};
  });
}
function paintNinhKieu(ctx,model){
  const [,,,,stone,accent]=model.palette;
  for(const mark of ninhKieuMarks(sceneStands)){
    if(mark.id==='home')roof(ctx,mark.x,mark.y,5.5,4.5,stone,accent);
    else if(mark.id==='market')roof(ctx,mark.x,mark.y,8,3.6,stone,accent);
    else if(mark.id==='pier')boat(ctx,mark.x,mark.y,3.2,accent);
  }
}
export function paintTourism(canvas,model,thumbnail=false,kit=null,texture=null,textures=null) {
  const width=thumbnail?176:1440,height=Math.round(width*9/16);
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(width/100,0,0,height/100,0,0);
  const random=seeded(model.seed);
  const [,,,,stone,accent]=model.palette;
  background(ctx,model,random,kit,texture,textures);
  const family=familyKeyForLandmark(model);
  const region=regionForFamily(family);
  const row=environmentRow(family);
  const place={
    region,
    flora:row[5],
    ground(groundCtx,horizon){
      paintCultivation(groundCtx,seeded(model.seed||1),cultivationScene(model,horizon),row);
    }
  };
  if(model.key==='ninh-kieu')paintNinhKieu(ctx,model);
  else if(!paintFeatured(ctx,model.key,place)){
    const x=44+model.seed%13,y=model.wet?48:50;
    if(['tower','market','gate','pagoda','monument','statue'].includes(model.feature))architecture(ctx,model,random,x,y,stone,accent);
    else naturalFeature(ctx,model,random,x,y,stone,accent,model.palette[2]);
  }
}
