import {groundMeters,horizontalMeters,laneMeters,verticalMeters} from './world-scale.js';
import {walkableGround} from './navigation.js';
import {terrainPattern} from './terrain-textures.js';
import {districtLayout,laneY,streamAt} from './district-layouts.js';
import {attachPropLights,depthCanvas,drawEnvironmentObject} from './environment-art.js';
import {paintCultivation} from './field-art.js';
import {floraProp,paintGouacheProp,regionForFamily} from './village-gouache.js';
import {hamletExtras,hamletReady,isPaintedHamlet,paintHamletGround,paintHamletSprite,paintHamletTile} from './hamlet-paint.js';
const environments = {
  'nw-mountain': ['peaks','#a1c8ca','#688e89','#496d54','#889049','terrace','slate'],
  'ne-mountain': ['karst','#afcbc5','#708d82','#4b6f5e','#879568','stone','tile'],
  'central-mountain': ['forest','#b1c7a2','#708a6d','#4d7757','#9ba456','wood','tile'],
  'highland-mountain': ['highland','#a9c3bd','#6d8e83','#496d58','#a28a57','pine','thatch'],
  'north-foothills': ['hills','#b6ceba','#83a38a','#5a7954','#90a257','tea','tile'],
  'central-foothills': ['river','#b9d0bd','#74968c','#5e7d58','#9f9f63','orchard','tile'],
  'highland-foothills': ['highland','#b7cdb5','#78967a','#56744d','#ad8c58','coffee','thatch'],
  'south-foothills': ['hills','#c6d3a0','#8da889','#64826a','#a5a45d','orchard','tin'],
  'delta-plain': ['fields','#b8d0c1','#8ba588','#638252','#a5ac65','rice','brick'],
  'central-plain': ['fields','#afcfb9','#8ca491','#597e5b','#a4a863','rice','tile'],
  'mekong-plain': ['river','#b5d4c1','#78a192','#528168','#8ea25a','palm','tin'],
  'highland-plain': ['highland','#b1cace','#79998f','#56795e','#a78c57','coffee','thatch'],
  'north-island': ['bay','#add0cc','#719a91','#4c7973','#96975e','karst','slate'],
  'volcanic-island': ['island','#add0d4','#73a4a6','#51827a','#a9a169','garlic','tile'],
  'central-island': ['island','#b4d3d3','#78aaa5','#518a7d','#aba36d','palm','tile'],
  'south-island': ['island','#bfd6c8','#81a9a0','#528c78','#aea369','palm','tin']
};

const pointsBySection = [
  {home:[32,75],market:[15,63],gather:[85,84],festival:[79,62]},
  {home:[12,76],market:[34,63],gather:[85,80],festival:[58,65]},
  {home:[13,75],market:[25,62],gather:[86,83],festival:[78,63]},
  {home:[12,76],market:[46,61],gather:[85,84],festival:[71,64]}
];
const shoreTops = [
  [37,38,38,39,36,38,39,38,37],[37,38,39,38,41,41,38,38,37],
  [37,38,40,43,43,42,40,38,37],[37,38,40,40,38,37,38,38,37]
];
const earthTops = [
  [37,34,31,36,31,35,36,36,37],[37,35,32,33,36,34,37,36,37],
  [37,35,36,39,41,35,34,36,37],[37,36,31,32,31,33,36,36,37]
];
const groves = [
  [[4,63],[19,47],[50,50],[89,51],[95,60],[3,86],[14,92],[61,91],[98,86]],
  [[3,57],[26,49],[44,47],[69,46],[96,57],[5,88],[50,90],[67,93],[99,86]],
  [[4,59],[29,48],[49,44],[56,50],[70,50],[94,58],[4,87],[27,88],[87,86],[99,84]],
  [[3,62],[23,49],[36,49],[64,48],[85,48],[98,57],[5,89],[29,91],[65,88],[99,86]]
];

const doorOffsets={
  stilt:.265,pavilion:.32,'coastal-house':.49,cottage:.56,stall:.51,'flower-shop':.54,gate:.5,shed:.32
};
function assetForBuilding(kind,index){
  if(kind==='shed')return 'pavilion';
  if(kind==='coastal-house'&&index%3===1)return 'cottage';
  return kind;
}
export function environmentRow(familyKey){
  return environments[familyKey]||environments['central-plain'];
}
const familyKeyOf=scene=>scene?.terrainKey||scene?.key;
const dataOf=scene=>environmentRow(familyKeyOf(scene));
const regionOf=scene=>regionForFamily(familyKeyOf(scene));
const rect=(left,top,right,bottom)=>[[left,top],[right,top],[right,bottom],[left,bottom]];
const boundary=values=>values.map((y,i)=>[100*i/(values.length-1),y]);
const shore=data=>['bay','island','river'].includes(data[0]);
const pointAt=([x,y])=>({x,y,pinX:x,pinY:y-3.8});
const dryingCourt={
  outline:[[39.5,78.3],[55.4,76.5],[58.6,84.6],[55.1,89.6],[40.1,90.2],[37.8,84.4]],
  entrance:[46.1,83.3],
  props:[{kind:'drying-rack',x:53.1,y:81.0,w:4.2},{kind:'mai',x:40.25,y:81.6,w:3.1},
    {kind:'drying-rack',x:52.5,y:86.9,w:4.5}]
};
const marketPosts=[[31.5,65.3],[60.6,65.3]];

export function districtScene(village,index=0){
  index=Math.min(3,Math.max(0,Number(index)||0));
  const data=dataOf(village);
  const channel=shore(data);
  const districtLine=boundary((channel?shoreTops:earthTops)[index]);
  const points=Object.fromEntries(Object.entries(pointsBySection[index]).map(([key,p])=>[key,pointAt(p)]));
  const layout=districtLayout(village,index,points);
  const buildings=layout.houses.map(([kind,x,y,w,service],i)=>{
    const type=assetForBuilding(kind,i),flip=kind!=='gate'&&(i+village.seed)%3===1;
    const door=doorOffsets[type]??.5;
    return {kind,type,flip,x,y,w,service,doorX:x+((flip?1-door:door)-.5)*w*1.02};
  });
  for(const building of buildings){
    if(!building.service)continue;
    const {service,doorX,y}=building;
    points[service]=pointAt([doorX,y+(service==='festival'?3.5:service==='gather'?3.6:3.1)]);
  }
  const stream=layout.stream;
  const court=village.id==='51-plain'&&!village.tourism&&index===0?dryingCourt:null;

  const trees=groves[index].map(([x,y],i)=>({
    x:Math.min(99,Math.max(1,x+((village.seed+i*7)%5)-2)),
    y,size:4.6+((i*13+village.seed)%9)*.46
  })).filter(({x,y,size})=>
    (!stream||y<39||Math.abs(x-streamAt(stream,y))>stream.width*.5+size*.17+1.35)&&
    Math.abs(y-laneY(layout.walk,x))>groundMeters(laneMeters[layout.main]/2)+1.1&&
    !buildings.some(building=>Math.abs(x-building.x)<building.w*.43+size*.15&&Math.abs(y-building.y)<4.9));
  const coastal=data[0]==='bay'||data[0]==='island';
  const southern=['palm','garlic'].includes(data[5]);
  const embellishments=[];
  const warm=['mien-trung','mien-nam'].includes(village.region);
  if(!layout.marketSquare&&(index===3||index===0)){
    for(const [x,y,w] of index===0?(court?[[18,80,3.5]]:[[18,80,3.5],[43,83,3.4]]):[[22,62,4.2],[33,62,4.1],[56,63,4.3],[71,64,4.1]]){
      if(warm)embellishments.push({x,y,w,kind:'mai'});
    }
  }
  if(coastal)for(const [x,y,w] of [[8,88,4],[81,89,4.4],[95,84,3.5]])embellishments.push({x,y,w,kind:index%2?'basket-boat':'basalt'});
  const borderGroups=index===0?[[10,77],[18,85],[51,91],[77,92],[93,79]]:
    index===3?[[18,67],[31,59],[60,61],[76,81],[92,91]]:[[16,85],[34,91],[51,79],[77,91],[91,79]];
  for(const [i,[x,y]] of borderGroups.entries()){
    if(stream&&Math.abs(x-streamAt(stream,y))<stream.width*.82)continue;
    embellishments.push({x,y,w:2.4+(i%2)*.7,kind:layout.plants[i%layout.plants.length]});
  }
  if(court)embellishments.push(...court.props);
  if(layout.marketSquare){
    embellishments.push({x:17.45,y:64.1,w:2.5,kind:'mai'},{x:26.7,y:64.1,w:2.5,kind:'mai'},
      {x:62.1,y:64.2,w:3.05,kind:'mai'},{x:53.9,y:65.3,w:2.02,kind:'garden'},
      {x:28.8,y:56.2,w:5.1,kind:'drum-platform'});
  }
  const pin=pointAt(court?court.entrance:index===0?[46,82]:index===1?[37,79]:index===2?[77,83]:[51,80]);
  const discovery={...pin,id:'scenery',icon:'✦',label:layout.sites[index],title:layout.sites[index],
    note:court?'Những nia tre được kê trên sân gạch. Lối rẽ qua sân nối đường bờ lúa với khu nhà.':'Quan sát '+layout.materials.join(', ')+'.',model:true};
  const solid=[
    [[0,0],[100,0],...districtLine.slice().reverse()],
    ...buildings.flatMap(({x,y,w,kind})=>kind==='gate'?
      [rect(x-w*.45,y-1.6,x-w*.22,y+.45),rect(x+w*.22,y-1.6,x+w*.45,y+.45)]:
      [rect(x-w*.40,y-w*.42,x+w*.43,y+.38)]),
    ...trees.map(({x,y,size})=>rect(x-size*.14,y-size*.27,x+size*.16,y+.65)),
    ...embellishments.map(({x,y,w})=>rect(x-w*.33,y-w*.18,x+w*.33,y+.35)),
    ...(layout.marketSquare?marketPosts.map(([x,y])=>rect(x-.21,y-.23,x+.21,y+.25)):[]),
    ...(stream?streamObstacles(stream):[]),rect(0,91,8,100),rect(91,91,100,100)
  ];
  const clear=walkableGround(solid);
  for(const building of buildings){
    if(!building.service)continue;
    const {service,doorX}=building;
    const start=points[service];
    const approach=[0,.8,1.6,2.4,3.2,4].flatMap(dy=>[0,-.85,.85,-1.7,1.7,-2.55,2.55]
      .map(dx=>[doorX+dx,start.y+dy])).find(([x,y])=>clear(x,y));
    if(approach)points[service]=pointAt(approach);
  }
  const ripples=channel?[[5,28,91,7]]:[];
  if(stream)ripples.push(...[49,56,83,92].map(y=>[streamAt(stream,y)-2,y,4,2]));
  return {...village,id:village.id+'-'+index,district:index,label:layout.labels[index]+' · '+village.label,
    districtLabel:layout.labels[index],mirror:false,solid,points,court,plot:{x:32,y:61},entry:{x:46,y:74},discovery,
    wrapY:70,ripples,walkways:layout.walk,districtLine,buildings,trees,channel,southern,embellishments,layout};
}

function isCreek(scene,x,y,margin=0){
  const stream=scene.layout?.stream;
  return stream&&y>=34&&Math.abs(x-streamAt(stream,y))<stream.width*.5*Math.max(.17,Math.min(1,(y-33)/18))+margin;
}
function streamBand(stream,start,end,margin=0){
  const length=Math.max(1,Math.ceil((end-start)/3));
  const ys=Array.from({length:length+1},(_,i)=>start+(end-start)*i/length);
  const radius=y=>stream.width*.5*Math.max(.17,Math.min(1,(y-33)/18))+margin;
  return [...ys.map(y=>[streamAt(stream,y)-radius(y),y]),
    ...ys.reverse().map(y=>[streamAt(stream,y)+radius(y),y])];
}
function streamObstacles(stream){
  return [streamBand(stream,33.5,stream.crossY-stream.halfDeck),streamBand(stream,stream.crossY+stream.halfDeck,100)];
}
function quote(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function shape(ctx,points,fill,stroke,width=.2){
  ctx.beginPath();
  for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function line(ctx,points,stroke,width=.2){
  ctx.beginPath();
  for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);
  ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
function tint(ctx,y1,y2,colors){
  const g=ctx.createLinearGradient(0,y1,0,y2);
  for(let n=0;n<colors.length;n++)g.addColorStop(n/(colors.length-1),colors[n]);
  return g;
}
function oval(ctx,x,y,rx,ry,fill){
  if(rx<=0||ry<=0)return;
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}
function shade(ctx,x,y,w,color='#213e303f'){
  oval(ctx,x+w*.18,y+.65,w*.61,w*.18,color);
}
function cloud(ctx,x,y,s){
  for(let i=0;i<7;i++)oval(ctx,x+(i-2)*s*.6,y+(i%3-1)*s*.067,s*(.54+i%3*.16),s*(.08+i%3*.025),'#fbf3d14d');
}
const wood='#745545', darkWood='#514538', roofColors={
  slate:['#575f50','#3e504c','#a4ad8d'],tile:['#a15a3e','#754838','#d59a63'],
  brick:['#aa6246','#754331','#d39364'],thatch:['#9f8550','#6c6740','#d0b174'],
  tin:['#5c7268','#45655f','#b1bbae']
};
function tree(ctx,random,x,y,s,flora,variant,region){
  void random;
  const place=region||'central';
  drawEnvironmentObject(ctx,null,floraProp(flora,variant,place),x,y,s,false,place);
}
function rock(ctx,x,y,w,h,stone='#777b68'){
  shade(ctx,x,y,w*.83);
  shape(ctx,[[x-w*.6,y],[x-w*.6,y-h*.42],[x-w*.24,y-h],[x+w*.28,y-h*.91],[x+w*.51,y-h*.51],[x+w*.59,y-h*.12],[x+w*.35,y+.10]],stone);
  shape(ctx,[[x-w*.24,y-h],[x+.11*w,y-h*.60],[x+.59*w,y-h*.12],[x+w*.51,y-h*.51],[x+w*.28,y-h*.91]],'#c3c7a25d');
  shape(ctx,[[x-.6*w,y],[x-.15*w,y-.2*h],[x+.51*w,y-h*.51],[x+.59*w,y-h*.12],[x+.35*w,y+.1]],'#2d534950');
}
function skyline(ctx,random,scene,data){
  const [nature,sky,haze,far]=data;
  ctx.fillStyle=tint(ctx,0,38,['#7f9fad',sky,'#f6e2b0']);ctx.fillRect(0,0,100,42);
  const sunX=scene.light==='eve'?76:22, sunY=scene.light==='eve'?12:9;
  oval(ctx,sunX,sunY,10,5.4,'#ffe3a340');
  oval(ctx,sunX,sunY,4.4,2.5,'#fff6d6');
  for(const [x,y,s] of [[14,8,8],[40,5.5,6.2],[66,9,7.4],[88,6,4.2]]){
    oval(ctx,x,y,s,s*.28,'#fff8e6cc');
    oval(ctx,x+s*.32,y+s*.1,s*.55,s*.18,'#ffe8b8aa');
  }
  const isSharp=nature==='peaks'||nature==='karst'||nature==='bay';
  for(let depth=0;depth<3;depth++){
    const ridge=[];
    for(let i=0;i<=41;i++){
      const u=i/41,x=u*100;
      const f=isSharp?Math.abs(Math.sin(i*.41+depth*.8))**(nature==='peaks'?1.8:.48)
        :(Math.sin(i*.36+depth*.71)+1)*.5;
      const amp=nature==='fields'?2.4:isSharp?11.5:6.5;
      ridge.push([x,24+depth*3.65-amp*f+(random()-.5)*(isSharp?2.8:1.15)]);
    }
    const near=nature==='fields'||nature==='river'?'#3e624c':'#53765da6';
    shape(ctx,[...ridge,[100,49],[0,49]],depth===0?'#d5ebe4':depth===1?far:near);
    line(ctx,ridge,depth===2?'#e3b449':depth?'#c6a36a':'#fff6e4',depth===2?.34:.22);
  }
  if(nature==='island'||nature==='bay'){
    ctx.fillStyle=tint(ctx,23,45,nature==='bay'?['#658d89','#6ca4a3','#91bab1']:['#5895a0','#6cb6b4','#9ad0bb']);
    ctx.fillRect(0,25.2,100,22);
    for(let n=0;n<6;n++){
      const x=4+n*18.1+random()*3, y=27+n%3*1.8, w=7+random()*7;
      const edge=[[x-w*.66,y],[x-w*.36,y-3.3],[x-w*.21,y-(nature==='bay'?9:4.5)],[x+w*.01,y-5.8],[x+w*.16,y-3.8],[x+w*.31,y-4.3],[x+w*.57,y]];
      shape(ctx,edge,n%2?'#668c7a':'#557f78');
      shape(ctx,[[x-w*.20,y-(nature==='bay'?9:4.5)],[x-w*.02,y-4],[x+w*.43,y],[x+w*.57,y],[x+w*.31,y-4.3],[x+w*.16,y-3.8],[x+w*.01,y-5.8]],'#a6b29a63');
      oval(ctx,x,y+.52,w*.55,.39,'#d4e0c37a');
    }
  }else if(nature==='river'){
    const band=[[0,26],[17,27.2],[34,25.5],[51,26.5],[64,29.6],[84,26.4],[100,28]];
    shape(ctx,[...band,[100,53],[0,53]],tint(ctx,26,47,['#83aba0','#8eb0a0','#81a494']));
    line(ctx,band,'#d6cc9d91',.24);
  }
  if(scene.channel){
    for(let i=0;i<3;i++){
      const x=15+i*32+random()*7,y=31.4+(i%2)*3.6,w=1.6+random()*1.4;
      oval(ctx,x,y+.35,w*.64,.18,'#e1edce9e');
      shape(ctx,[[x-w*.65,y-.16],[x+w*.62,y-.19],[x+w*.35,y+.39],[x-w*.43,y+.36]],'#795d3d','#e2c887',.11);
      line(ctx,[[x-.1,y-.1],[x-.23,y-1.14]],wood,.1);
      shape(ctx,[[x-.16,y-1.1],[x+.54,y-.25],[x-.12,y-.32]],'#e2ca96');
    }
  }
}
function smoothRoad(ctx,points){
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(let i=1;i<points.length-1;i++){
    const [x,y]=points[i],end=points[i+1];
    ctx.quadraticCurveTo(x,y,(x+end[0])/2,(y+end[1])/2);
  }
  ctx.lineTo(...points.at(-1));
}
function road(ctx,points,material,scale=1,surface=null){
  const colors={
    paved:['#807d62','#b2a183','#cdb899'],concrete:['#3c5840','#8a6848','#d2b48a'],
    stone:['#636657','#888576','#aca389'],red:['#725039','#a87953','#bb8a5c'],
    earth:['#747557','#a3946e','#cab089'],boardwalk:['#635342','#8f775c','#a88b66'],
    sand:['#a98f65','#c3aa7a','#d7bd89']
  }[material];
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const size=groundMeters(laneMeters[material]);
  for(const [i,w] of [size+2.1,size+1.0,size].entries()){
    smoothRoad(ctx,points);ctx.strokeStyle=colors[i];ctx.lineWidth=w*scale;ctx.stroke();
  }
  ctx.restore();
}
function cobbles(ctx,random,path,segment,material){
  const width=groundMeters(laneMeters[material]);
  for(let n=0;n<36;n++){
    const x=random()*100,y=laneY(path,x)+(random()-.5)*width*(segment===3?.7:.55);
    ctx.fillStyle=n%3===0?'#e3b449':n%3===1?'#8d6844':'#c4a56c';
    ctx.fillRect(x,y,.24,.14);
  }
}
function grassTuft(ctx,x,y,s,color){
  for(let i=0;i<5;i++){
    const dx=(i-2)*s*.25;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.28,y-s*.38,x+dx,y-s*(.65+i%3*.13));
    ctx.lineWidth=s*.075;ctx.strokeStyle=color;ctx.stroke();
  }
}
function ground(ctx,random,scene,data,textures){
  const [nature,,,,field,flora]=data;
  const lineTop=scene.districtLine;
  const reddish=flora==='coffee'||flora==='pine';
  const sand=nature==='island'||nature==='bay';
  const colors=sand?['#d6c39a',field,'#6d8661']:reddish?['#a9956a',field,'#826c51']:['#b6b379',field,'#6c8654'];
  const land=[...lineTop,[100,100],[0,100]];
  shape(ctx,land,tint(ctx,35,100,colors));
  if(scene.channel)line(ctx,lineTop,sand?'#fff6e4':'#c6a36a',.44);
  paintCultivation(ctx,random,scene,data);
  paintLandUse(ctx,random,scene,data);
  if(scene.layout.features==='square'){
    const plaza=scene.layout.marketSquare?.plaza||[[20,59],[34,53],[63,55],[86,57],[87,68],[69,78],[37,80],[23,71]];
    shape(ctx,plaza,scene.layout.marketSquare?'#af8e6e':'#aa967b','#8d825e',.42);
    ctx.save();ctx.clip();
    for(let row=52;row<81;row+=.77){
      line(ctx,[[12,row],[88,row+1]],'#d8c6a082',.08);
      for(let x=12;x<88;x+=2.38)line(ctx,[[x+row%2,row],[x+row%2+.1,row+.76]],'#776e5769',.06);
    }
    ctx.restore();
  }
  const material=scene.layout.features==='square'?'paved':scene.layout.main;
  const track=terrainPattern(ctx,textures?.[material==='stone'?'basalt':material==='paved'?'concrete':material],.05);
  if(scene.court)paintDryingCourt(ctx,scene.court);
  road(ctx,scene.layout.roadside,material,.57,track);
  for(const [key,p] of Object.entries(scene.points)){
    if(scene.buildings.some(building=>building.service===key&&key!=='gather'))continue;
    const nearY=laneY(scene.walkways,p.x);
    const footprint=[[p.x-2.4,nearY+.14],[p.x-.42,nearY-((nearY-p.y)*.54)],[p.x,p.y]];
    road(ctx,footprint,material,.48,track);
    oval(ctx,p.x,p.y,.57,.24,'#f5deb3b0');
  }
  for(const {y,kind,doorX,service} of scene.buildings){
    if(kind==='pile')continue;
    if(scene.layout.marketSquare&&doorX>15&&doorX<66&&kind!=='gate')continue;
    const nearY=laneY(scene.walkways,doorX),front=y+(kind==='gate'?-1:1.05);
    if(nearY>front+1.3){
      const approach=service&&scene.points[service];
      const foot=[doorX,front];
      const path=approach?[[approach.x,laneY(scene.walkways,approach.x)],[approach.x,approach.y],foot]:[[doorX+.65,nearY],foot];
      road(ctx,path,material,service==='festival'?.57:.40,track);
    }
  }
  if(scene.layout.marketSquare){
    road(ctx,scene.layout.marketSquare.behindGate,'earth',.48,terrainPattern(ctx,textures?.red));
    for(const [x,y] of [[31.7,62.5],[42,62.8],[51.2,63.5],[60.2,63.9]])oval(ctx,x,y,.54,.22,'#d8b68883');
  }
  if(scene.district===0&&!scene.tourism){
    const x=scene.plot.x-.75, y=laneY(scene.walkways,x);
    const court=[[19.9,57.6],[38.8,55.5],[44.9,61.8],[43.3,66.3],[21,67.0],[18.6,63.0]];
    shape(ctx,court,'#ae866334','#c5ae784b',.19);
    const trace=[[x-.7,y],[x-.24,scene.plot.y+5.4],[x,scene.plot.y+1.6]];
    road(ctx,trace,'earth',.43,terrainPattern(ctx,textures?.red));
    for(let i=0;i<6;i++){
      const py=scene.plot.y+2.7+i*.89,xx=x-.12-i*.069;
      const slab=[[xx-1.14,py],[xx+1.02,py-.12],[xx+1.21,py+.47],[xx-1.04,py+.6]];
      shape(ctx,slab,i%2?'#b98c68':'#c89e75','#906e53',.10);
      line(ctx,[slab[0],slab[1]],'#ead2a88c',.10);
    }
    for(const side of [-1,1]){
      for(let i=0;i<7;i++){
        const xx=x+side*(2.45+random()*.41),py=scene.plot.y+3.0+i*.70;
        oval(ctx,xx,py,.45,.24,'#4e664c74');
        grassTuft(ctx,xx,py,.45+random()*.24,i%2?'#5f8153':'#76954d');
        if(i%2===0)oval(ctx,xx-.09,py-.29,.14,.13,i%4?'#ddb56c':'#f2c98a');
      }
    }
  }
  road(ctx,scene.walkways,material,1,track);
  cobbles(ctx,random,scene.walkways,scene.district,material);

  if(material==='stone'||material==='boardwalk'){
    for(let x=3;x<100;x+=1.12){
      const y=laneY(scene.walkways,x);
      line(ctx,[[x,y-2.7],[x+.22,y-.5],[x-.1,y+2.7]],'#50453659',.094);
    }
  }
  if(material==='concrete'){
    for(let x=4;x<100;x+=8.5){
      const y=laneY(scene.walkways,x);
      line(ctx,[[x-.32,y-2.82],[x+.15,y-.43],[x+.42,y+2.86]],'#756e603e',.1);
    }
    const drainage=scene.walkways.map(([x,y])=>[x,y+4.1]);
    smoothRoad(ctx,drainage);ctx.strokeStyle='#676a52';ctx.lineWidth=.31;ctx.stroke();
    smoothRoad(ctx,drainage.map(([x,y])=>[x,y+.31]));
    ctx.strokeStyle='#d7d0ac9c';ctx.lineWidth=.12;ctx.stroke();
  }
  if(scene.layout.stream)paintCreek(ctx,random,scene.layout.stream,textures);
}

function paintDryingCourt(ctx,court){
  const rim=court.outline;
  const low=rim.map(([x,y])=>[x,y+.55]);
  shape(ctx,low,'#7b654b','#655d46',.32);
  shape(ctx,rim,tint(ctx,76,91,['#c49772','#b07a5b','#ad7758']),'#e0bd8a',.24);
  ctx.save();
  ctx.clip();
  const random=quote(51042);
  for(let row=0;row<17;row++){
    const y=76.6+row*.83;
    line(ctx,[[35,y+1.05],[60,y-.4]],'#885f4a99',.11);
    for(let col=0;col<17;col++){
      const x=35+col*1.58+(row%2)*.79,yy=y+(60-x)*.058;
      const glint=random();
      if(glint>.73)shape(ctx,[[x,yy],[x+1.52,yy-.08],[x+1.32,yy+.73],[x-.19,yy+.82]],
        glint>.91?'#e0a4755c':'#9d654c55');
      line(ctx,[[x,yy],[x-.18,yy+.83]],'#865a4b88',.10);
    }
  }
  ctx.restore();
  line(ctx,[...rim,rim[0]],'#ead0a192',.18);
}
function paintDryingRack(ctx,x,y,w){
  const h=2.05;
  shade(ctx,x,y,w*.58,'#4c332942');
  for(const dx of [-w*.33,w*.31]){
    line(ctx,[[x+dx-.43,y],[x+dx+.16,y-h]],'#674d37',.26);
    line(ctx,[[x+dx+.40,y],[x+dx+.01,y-h]],'#94704e',.20);
  }
  shape(ctx,[[x-w*.52,y-h],[x+w*.46,y-h-.3],[x+w*.60,y-h+.72],[x-w*.42,y-h+1.0]],
    '#a2794e','#624c33',.18);
  for(const sign of [-1,1]){
    const cx=x+sign*w*.24,cy=y-h+.32-sign*.12,rx=w*.24,ry=.60;
    oval(ctx,cx,cy-.16,rx,ry,'#d9bb79');
    oval(ctx,cx,cy-.14,rx*.81,ry*.70,'#a97b43');
    for(let i=0;i<12;i++){
      const k=(i*.618034)%1,a=i*2.399963;
      oval(ctx,cx+rx*.67*Math.cos(a)*k,cy-.14+ry*.67*Math.sin(a)*k,.09,.07,i%2?'#edd184':'#d0aa62');
    }
  }
}
function paintDrumPlatform(ctx,x,y,w){
  const deck=[[x-w*.50,y-1.75],[x+w*.32,y-2.38],[x+w*.55,y-.22],[x-w*.31,y+.46]];
  shape(ctx,deck.map(([px,py])=>[px,py+.50]),'#6e4f3c','#503d2f',.16);
  shape(ctx,deck,tint(ctx,y-2.4,y+.6,['#b68a63','#906348']),'#6e4a38',.14);
  for(let i=0;i<7;i++){
    const k=i/7;
    line(ctx,[[deck[0][0]+k*w*.81,deck[0][1]-.63*k],[deck[3][0]+k*w*.86,deck[3][1]-.68*k]],'#6149369e',.09);
  }
  const center=y-2.77;
  for(const dx of [-.9,.9])line(ctx,[[x+dx,y-.58],[x+dx*.62,center+.55]],'#49362c',.22);
  oval(ctx,x,center,.97,1.25,'#9a5140');
  oval(ctx,x-.22,center-.03,.74,1.08,'#5d3b30');
  oval(ctx,x-.24,center-.03,.64,.93,'#e0bb8a');
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;oval(ctx,x-.24+Math.sin(a)*.70,center-.03+Math.cos(a)*1.01,.066,.07,'#dfb577');
  }
}
function paintCreek(ctx,random,stream,textures){
  const banks=streamBand(stream,33.5,100,1.15);
  shape(ctx,banks,'#6d5a3e','#4e4634',.28);
  shape(ctx,streamBand(stream,33.5,100,.42),'#8a734f','#cbb58a55',.16);
  const water=streamBand(stream,33.5,100);
  shape(ctx,water,'#739b91','#2f5558',.18);
  ctx.save();
  ctx.beginPath();
  water.forEach(([px,py],n)=>n?ctx.lineTo(px,py):ctx.moveTo(px,py));
  ctx.closePath();ctx.clip();
  for(let i=0;i<8;i++){
    const y=42+i*6.2,x=streamAt(stream,y);
    ctx.fillStyle=i%2?'#b7d4cc':'#2f5558';
    ctx.fillRect(x-stream.width*.28,y,stream.width*.56,.28);
  }
  for(let i=0;i<7;i++){
    const y=62+i*5.2,x=streamAt(stream,y)+(i%2?1:-1)*stream.width*.18;
    oval(ctx,x,y,.55,.2,'#3f6d52');
    oval(ctx,x-.08,y-.05,.28,.12,'#d7ebe488');
    if(i%2===0)oval(ctx,x+.12,y-.16,.1,.08,i%4?'#e3b449':'#f4e4ec');
  }
  ctx.restore();
  const y=stream.crossY,x=stream.crossX,hw=stream.halfLength,hd=stream.halfDeck;
  shape(ctx,[[x-hw,y-hd],[x+hw,y-hd],[x+hw,y+hd],[x-hw,y+hd]],'#6f6049','#433e31',.33);
  for(let i=0;i<14;i++){
    const board=hw*2/14,xx=x-hw+i*board;
    shape(ctx,[[xx,y-hd],[xx+board,y-hd],[xx+board,y+hd],[xx,y+hd]],i%3===0?'#c3a57988':'#b3997666','#584936bb',.11);
    line(ctx,[[xx+.18,y-hd+.26],[xx+.23,y+hd-.24]],'#edce995e',.095);
  }
  paintRail(ctx,x,y-hd,hw);
  for(let i=0;i<85;i++){
    const yy=36+random()*64;
    if(Math.abs(yy-y)<6)continue;
    const radius=stream.width*.5*Math.max(.17,Math.min(1,(yy-33)/18));
    const xx=streamAt(stream,yy)+(i%2?1:-1)*(radius+.42+random()*.66);
    if(i%3===0)rock(ctx,xx,yy,.14+random()*.46,.19+random()*.35,'#817e68');
    else grassTuft(ctx,xx,yy,.28+random()*.42,i%2?'#596c3ec1':'#919749b3');
  }
}
function paintRail(ctx,x,y,hw){
  const height=verticalMeters(.86);
  line(ctx,[[x-hw,y-height],[x+hw,y-height]],'#5c4637',.45);
  line(ctx,[[x-hw,y-height-.18],[x+hw,y-height-.18]],'#d1ad82',.17);
  line(ctx,[[x-hw,y-height*.39],[x+hw,y-height*.39]],'#a3845c',.21);
  for(const portion of [-1,-.5,0,.5,1]){
    const dx=portion*hw;
    line(ctx,[[x+dx,y+.12],[x+dx,y-height-.28]],'#6e503a',.34);
    line(ctx,[[x+dx+.045,y-.19],[x+dx+.045,y-height-.12]],'#c3a176',.10);
  }
}
function paintLandUse(ctx,random,scene,data){
  void data;
  const feature=scene.layout.features;
  if(feature==='creek'){
    for(const [x,y,r] of [[17,46,8],[48,49,8],[82,45,9],[10,90,8],[89,93,9]]){
      const g=ctx.createRadialGradient(x,y,.2,x,y,r);
      g.addColorStop(0,'#294d376c');g.addColorStop(1,'#41604300');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
      for(let i=0;i<54;i++){
        const xx=x+(random()-.5)*r*1.9,yy=y+(random()-.5)*r*.74;
        if(!isCreek(scene,xx,yy,1.7))grassTuft(ctx,xx,yy,.24+random()*.52,i%2?'#4f6e47a0':'#c5b27192');
      }
    }
  }else if(feature==='shore'){
    for(const [x,y] of [[11,89],[88,89]]){
      oval(ctx,x,y,15,11,'#c7b18139');
      for(let i=0;i<26;i++)rock(ctx,x+(random()-.5)*17,y+(random()-.5)*9,.22+random()*.67,.27+random()*.32,'#888772');
    }
  }
}

function wall(ctx,x,y,w,h,depth,material){
  const [a,b]=material==='brick'?['#ca9f71','#936e53']:material==='thatch'?['#ad885c','#796443']:['#d7b78a','#968b6d'];
  shape(ctx,[[x-w*.47,y-h],[x+w*.45,y-h],[x+w*.45,y],[x-w*.47,y+.16]],tint(ctx,y-h,y,[a,b,a]),'#635742',.15);
  shape(ctx,[[x+w*.45,y-h],[x+w*.45+depth,y-h-depth*.42],[x+w*.45+depth,y-depth*.42],[x+w*.45,y]],'#a18b6c','#635a4e',.15);
  line(ctx,[[x-w*.47,y-.23],[x+w*.45,y-.38],[x+w*.45+depth,y-depth*.42-.38]],'#685f4e',.31);
  for(let n=0;n<4;n++){
    const yy=y-h+n*.2*h;
    line(ctx,[[x-w*.46,yy],[x+w*.449,yy]],material==='brick'?'#e5c49a55':'#e8cb9d40',.08);
  }
  for(let n=0;n<5;n++)oval(ctx,x-w*.38+n*w*.18,y-.02,w*.07,w*.022,n%2?'#5f6b4c55':'#8a936a66');
  for(const k of [-1,0,1]){
    const ww=w*(k===0?.104:.086),xx=x+k*w*.267;
    const yy=y-h*(k===0?.72:.78),hh=h*(k===0?.73:.44);
    ctx.fillStyle='#674c3b';ctx.fillRect(xx-ww*.62,yy-.16,ww*1.24,hh+.29);
    ctx.fillStyle=k===0?'#443d35':'#47635c';ctx.fillRect(xx-ww*.45,yy,ww*.90,hh);
    line(ctx,[[xx,yy],[xx,yy+hh]],'#d7bc8c8f',.11);
    if(k!==0)line(ctx,[[xx-ww*.48,yy+hh*.50],[xx+ww*.47,yy+hh*.50]],'#e0bb80af',.14);
  }
}
function roof(ctx,x,y,w,s,kind){
  const [a,b,c]=roofColors[kind]||roofColors.tile;
  const rr=[[x-w*.57,y],[x-w*.29,y-s*.88],[x+w*.38,y-s*.95],[x+w*.65,y]];
  shape(ctx,rr,tint(ctx,y-s,y,[c,a,b]),b,.21);
  shape(ctx,[[x+w*.38,y-s*.95],[x+w*.65,y],[x+w*.84,y-s*.30],[x+w*.62,y-s*1.12]],b,'#514a41',.13);
  const mix=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t];
  const eaveL=rr[0],ridgeL=rr[1],ridgeR=rr[2],eaveR=rr[3];
  for(let n=1;n<9;n++){
    const t=n/9;
    line(ctx,[mix(eaveL,ridgeL,t),mix(eaveR,ridgeR,t)],n%2?b+'aa':c+'90',.1);
  }
  for(let row=0;row<8;row++){
    const t0=row/9,t1=(row+.58)/9;
    for(let s=0;s<6;s++){
      const u=(s+(row%2)*.5)/6;
      if(u<.06||u>.94)continue;
      line(ctx,[mix(mix(eaveL,eaveR,u),mix(ridgeL,ridgeR,u),t0),mix(mix(eaveL,eaveR,u),mix(ridgeL,ridgeR,u),t1)],b+'66',.06);
    }
  }
  line(ctx,[[x-w*.61,y-.21],[x-w*.53,y+.02],[x+w*.63,y+.02],[x+w*.69,y-.24]],c,.18);
  line(ctx,[[x-w*.31,y-s*.88],[x+w*.38,y-s*.98],[x+w*.64,y-s*1.13]],c,.22);
}
function flowerPot(ctx,x,y,s){
  oval(ctx,x+.15*s,y+.14*s,s*.45,s*.15,'#304c3d55');
  shape(ctx,[[x-s*.31,y-s*.36],[x+s*.31,y-s*.36],[x+s*.21,y],[x-s*.17,y]],'#c4a07a','#775a42',.10*s);
  oval(ctx,x-s*.36,y-s*.16,s*.07,s*.04,'#8d5e42');
  oval(ctx,x+s*.36,y-s*.16,s*.07,s*.04,'#8d5e42');
  oval(ctx,x,y-s*.38,s*.32,s*.12,'#654d38');
  for(let i=0;i<7;i++){
    const xx=x+Math.sin(i*2.7)*s*.32,yy=y-s*(.5+i%3*.14);
    line(ctx,[[x,y-s*.38],[xx,yy]],'#607651',.14*s);
    oval(ctx,xx,yy,.125*s,.09*s,i%3===0?'#d99361':'#e8c66d');
  }
}
function lantern(ctx,x,y,s){
  line(ctx,[[x,y-s*.51],[x,y-s*.27]],'#644d38',.085*s);
  oval(ctx,x,y,s*.29,s*.24,'#ac4d37');
  oval(ctx,x-s*.063,y-s*.013,s*.187,s*.202,'#d77543');
  line(ctx,[[x,y+s*.23],[x,y+s*.43]],'#ab4d37',.105*s);
  line(ctx,[[x-s*.18,y-s*.15],[x+s*.15,y-s*.15]],'#f7c16c',.095*s);
}
function house(ctx,random,x,y,w,kind,style,index){
  shade(ctx,x,y,w);
  if(kind==='pile'){
    for(let i=0;i<6;i++){
      const px=x+(i%3-1)*w*.33,py=y-i*.35;
      rock(ctx,px,py,w*.30,1.0+i%2*.58);
    }
    for(let i=0;i<5;i++){
      const px=x-w*.54+i*w*.18,py=y+.4-i*.17;
      line(ctx,[[px,py],[px+w*.42,py-w*.11]],'#765437',w*.095);
      oval(ctx,px,py,w*.05,w*.037,'#ba9163');
    }
    return;
  }
  if(kind==='stall'){
    const f=w*.48,h=w*.47;
    line(ctx,[[x-f,y],[x-f,y-h]],wood,.31);
    line(ctx,[[x+f,y],[x+f,y-h]],wood,.31);
    const color=['#a75d44','#4d7564','#b48a51'][index%3];
    shape(ctx,[[x-f*1.25,y-h*.83],[x-f*.72,y-h*1.38],[x+f*.71,y-h*1.38],[x+f*1.24,y-h*.83]],
      tint(ctx,y-h*1.4,y-h*.80,['#ddae79',color,'#805a42']),'#6d5641',.16);
    for(let i=0;i<12;i++){
      const q=x-f*1.16+i*f*.197;
      oval(ctx,q,y-h*.83,w*.049,w*.037,i%2?'#d0aa78':color);
    }
    shape(ctx,[[x-f*.90,y-.25],[x+f*.90,y-.25],[x+f*.90,y-h*.32],[x-f*.90,y-h*.32]],'#9d7451','#604f3b',.17);
    line(ctx,[[x-f,y-h*.35],[x+f,y-h*.35]],'#e0b07b',.28);
    for(let i=0;i<4;i++)flowerPot(ctx,x-f*.62+i*f*.42,y-h*.62,.42+ (i%2)*.08);
    lantern(ctx,x+f*.88,y-h*.64,.86);
    return;
  }
  if(kind==='gate'){
    const l=x-w*.37,r=x+w*.37,h=w*.47;
    for(const post of [l,r]){
      ctx.fillStyle='#9b7d64';ctx.fillRect(post-.58,y-h,.94,h);
      ctx.fillStyle='#d8bb8f';ctx.fillRect(post-.60,y-h,.44,h);
      line(ctx,[[post-.64,y-.46],[post+.47,y-.46]],'#d5b68d',.32);
      lantern(ctx,post+Math.sign(x-post)*1.23,y-h*.60,1);
    }
    roof(ctx,x,y-h,w*.92,w*.27,style);
    roof(ctx,x-.1,y-h-w*.36,w*.70,w*.21,style);
    shape(ctx,[[x-w*.18,y-h+.57],[x+w*.18,y-h+.64],[x+w*.16,y-h+1.63],[x-w*.18,y-h+1.53]],'#824b3b','#e7c27e',.13);
    return;
  }
  const structure=kind==='shed'?'thatch':style;
  const onStilts=style==='thatch'&&index%2!==0;
  const raised=onStilts?w*.14:0;
  if(raised){
    for(const dx of [-.39,.35,.62])line(ctx,[[x+w*dx,y],[x+w*dx,y-raised-.46]],wood,.27);
    shape(ctx,[[x-w*.15,y],[x+w*.18,y],[x+w*.06,y-raised],[x-w*.10,y-raised]],'#806956');
    for(let i=0;i<4;i++)line(ctx,[[x-w*(.10+i*.012),y-raised+i*raised/4],[x+w*(.06+i*.028),y-raised+i*raised/4]],'#d4b690',.16);
  }
  wall(ctx,x,y-raised,w,w*.37,w*.20,structure);
  roof(ctx,x,y-raised-w*.35,w,w*.31,structure);
  if(index%3===0)lantern(ctx,x-w*.32,y-raised-w*.25,1.06);
  if(w>9)flowerPot(ctx,x+w*.53,y+.4,1.12);
}
function ropeLights(ctx,x1,y1,x2,y2,flagged){
  const dx=x2-x1,dy=y2-y1;
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+2.25,x2,y2);
  ctx.lineWidth=.14;ctx.strokeStyle='#5b4c3a';ctx.stroke();
  for(let i=0;i<11;i++){
    const q=(i+.4)/11,x=x1+dx*q,y=y1+dy*q+4.5*q*(1-q);
    if(flagged)shape(ctx,[[x,y],[x+.54,y+.06],[x+.2,y+.82]],['#a44c40','#d7aa5b','#72927b'][i%3]);
    else lantern(ctx,x,y+.23,.57);
  }
}
function regionalDetails(ctx,random,scene,data){
  const [, ,,,,flora]=data;
  const region=regionOf(scene);
  for(let i=0;i<6;i++){
    const x=6+i*17.7+random()*4,y=40+random()*3.5;
    tree(ctx,random,x,y,1.4+random()*1.7,flora,i,region);
  }
  const lanterns=scene.layout.marketSquare?[83,93]:scene.district===3?[26,65,87]:[7,53,94];
  for(const x of lanterns){
    const y=scene.district===3?61:48;
    line(ctx,[[x,y],[x-.12,y-4.4]],wood,.20);
    line(ctx,[[x-.14,y-4.28],[x+.67,y-4.1]],darkWood,.16);
    lantern(ctx,x+.56,y-3.69,.84);
  }
  if(scene.district===3&&!scene.layout.marketSquare){
    ropeLights(ctx,26,57.0,65,56.7,true);
    ropeLights(ctx,65,56.7,87,57.0,false);
  }
  if(flora==='stone'||flora==='karst'||data[0]==='island'){
    for(let i=0;i<12;i++){
      const x=8+i*7.3,y=84+(i%2)*6+random()*4;
      if(scene.district===0&&x>19&&x<44)continue;
      rock(ctx,x,y,.38+random()*1.25,.32+random()*.49,flora==='stone'?'#8c9381':'#747764');
    }
  }
  if(scene.motif==='lotus'){
    const x=67,y=88;
    oval(ctx,x,y,4.5,1.8,'#798e6d');
    for(let i=0;i<10;i++){
      const xx=x+Math.sin(i*2.9)*3.7,yy=y+Math.cos(i*2.9)*1.2;
      oval(ctx,xx,yy,.56,.22,'#658855');oval(ctx,xx,yy-.18,.18,.15,'#e6a387');
    }
  }
}
export function paintDistrict(canvas,scene,thumbnail=false,splitDepth=false,panorama=null,grass=null,kit=null,textures=null,horizon=null){
  const painted=isPaintedHamlet(scene)&&hamletReady();
  const width=thumbnail?176:painted?2400:1600,height=Math.round(width*9/16);
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(width/100,0,0,height/100,0,0);
  const random=quote((scene.seed||1289)+scene.district*7919);
  const data=dataOf(scene);
  let background=ctx;
  if(horizon){
    horizon.width=width;horizon.height=height;
    background=horizon.getContext('2d');
    background.setTransform(width/100,0,0,height/100,0,0);
  }
  const region=regionOf(scene);
  const flora=data[5];
  skyline(background,random,scene,data);
  ground(ctx,random,scene,data,textures);
  regionalDetails(ctx,random,scene,data);
  for(let i=0;i<27;i++){
    const x=(i*4.17+random()*1.8)%100,y=40+random()*4.6;
    if(scene.district===0&&x>17&&x<46)continue;
    drawEnvironmentObject(ctx,kit,floraProp(flora,i,region),x,y,1.4+random()*.95,i%3===0,region);
  }
  const props=depthProps(scene);
  if(painted&&!splitDepth){
    paintHamletGround(canvas,scene);
    props.push(...hamletExtras(scene));
    props.sort((a,b)=>a.y-b.y);
  }
  if(!splitDepth)for(const [i,item] of props.entries()){
    if(painted&&paintHamletSprite(ctx,item))continue;
    const {x,y,kind,w,size}=item;
    const span=kind==='tree'?size:w;
    const type=kind==='tree'?floraProp(flora,i,region):(item.type||kind);
    const flip=Boolean(item.flip);
    if(drawEnvironmentObject(ctx,kit,type,x,y,span,flip,region))continue;
    if(kind==='tree')tree(ctx,random,x,y,size,flora,i,region);
    else if(kind==='drying-rack')paintDryingRack(ctx,x,y,w);
    else if(kind==='drum-platform')paintDrumPlatform(ctx,x,y,w);
    else if(kind==='basalt'||kind==='basket-boat')rock(ctx,x,y,w,w*.25);
    else if(!paintGouacheProp(ctx,type,x,y,w,flip,region))house(ctx,random,x,y,w,kind,data[6],i);
  }
  if(scene.light!=='sun'){
    ctx.save();ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle=scene.light==='eve'?'#a24333':'#2f5558';
    ctx.globalAlpha=.18;ctx.fillRect(0,0,100,100);ctx.restore();
  }
  if(painted&&splitDepth)paintHamletGround(canvas,scene);
}


function depthProps(scene){
  return [...scene.buildings,...(scene.embellishments||[]),...scene.trees.map(tree=>({...tree,kind:'tree'}))].sort((a,b)=>a.y-b.y);
}
export function districtProps(scene,kit,regionalKit){
  const painted=isPaintedHamlet(scene)&&hamletReady();
  const data=dataOf(scene);
  const props=depthProps(scene);
  if(painted)props.push(...hamletExtras(scene));
  const tiles=props.map((item,index)=>{
    if(painted){
      const plate=paintHamletTile(item);
      if(plate)return plate;
    }
    const {x,y,kind,w,size}=item;
    const treeTile=kind==='tree', span=treeTile?size:w;
    const rise=Math.max(span*2.85,verticalMeters(treeTile?11:6));
    const half=Math.max(span*1.2,horizontalMeters(treeTile?6:3.2));
    const left=x-half,top=y-rise,width=half*2,height=rise+Math.max(span*.3,verticalMeters(.4));
    const {canvas:tile,ctx}=depthCanvas(left,top,width,height,y);
    const random=quote((scene.seed||1289)+scene.district*7919+(index+1)*1999);
    const flora=data[5];
    const region=regionOf(scene);
    const type=treeTile?floraProp(flora,index,region):(item.type||kind);
    tile.dataset.prop=type||kind;
    const scale=treeTile?1.08:kind==='gate'?.95:1.02;
    const flip=item.flip??(kind!=='gate'&&index%3===1);
    const source=type&&regionalKit?.frames?.[type]?regionalKit:kit;
    const drew=Boolean(type&&drawEnvironmentObject(ctx,source,type,x,y+.25,span*scale,flip,region));
    if(drew){
      attachPropLights(tile,source||{},type,x,y+.25,span*scale,flip);
      ctx.globalCompositeOperation='destination-over';
      shade(ctx,x,y,span*(treeTile?.52:.54),'#2c4a38');
      ctx.globalCompositeOperation='source-over';
      if(scene.layout.marketSquare&&item.service==='festival'){
        const capY=y-verticalMeters(2.68);
        shape(ctx,[[x-1.62,capY-.59],[x+1.62,capY-.59],[x+1.62,capY+.55],[x-1.62,capY+.55]],'#783c31','#e1be80',.11);
        ctx.fillStyle='#fff0bf';ctx.font='bold 1.04px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('SÂN HỘI',x,capY+.02,2.96);
      }
    }else if(treeTile)tree(ctx,random,x,y,size,flora,index,region);
    else if(kind==='drying-rack')paintDryingRack(ctx,x,y,w);
    else if(kind==='drum-platform')paintDrumPlatform(ctx,x,y,w);
    else if(kind==='basalt'||kind==='basket-boat')rock(ctx,x,y,w,w*.25);
    else if(!paintGouacheProp(ctx,type,x,y+.25,span*scale,flip,region))house(ctx,random,x,y,w,kind,data[6],index);
    return tile;
  });
  if(scene.layout.stream){
    const stream=scene.layout.stream,y=stream.crossY+stream.halfDeck,x=stream.crossX,hw=stream.halfLength;
    const {canvas:tile,ctx}=depthCanvas(x-hw-.5,y-3.6,hw*2+1,4.12,y);
    paintRail(ctx,x,y,hw);
    tiles.push(tile);
  }
  if(scene.layout.marketSquare){
    const [[left,y],[right]]=marketPosts;
    const {canvas:tile,ctx}=depthCanvas(left-.8,y-8.7,right-left+1.6,9.25,y);
    const top=y-verticalMeters(2.58);
    for(const x of [left,right]){
      line(ctx,[[x,y],[x,top-.22]],'#654533',.25);
      line(ctx,[[x-.07,y-.12],[x-.07,top-.16]],'#d4ab72',.075);
      oval(ctx,x,y,.39,.18,'#594b36');
    }
    ropeLights(ctx,left,top,right,top,true);
    lantern(ctx,left,top+.96,.79);
    lantern(ctx,right,top+.96,.79);
    tile.dataset.lights=JSON.stringify([[left,top+.96,2.5,.65],[right,top+.96,2.5,.65]]);
    tiles.push(tile);
  }
  return tiles;
}
