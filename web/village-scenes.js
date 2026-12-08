import {atlasProvinces,atlasStart} from './territory.js';

const families={
  'nw-mountain':{caption:'Ruộng bậc thang và đường bản',nature:'pine',soil:'#997c48',tones:['#5d7245','#8eaa53','#beac5a']},
  'ne-mountain':{caption:'Nẻo đá vôi và xóm chân núi',nature:'stone',soil:'#9f8e77',tones:['#5b6250','#787c66','#b3a785']},
  'central-mountain':{caption:'Thung lũng và rừng miền Trung',nature:'wood',soil:'#906a45',tones:['#536d3e','#72924b','#b6af5b']},
  'highland-mountain':{caption:'Đồi thông và đất đỏ cao nguyên',nature:'pine',soil:'#b27148',tones:['#3f6552','#648260','#beb682']},
  'north-foothills':{caption:'Đồi chè và sân gạch',nature:'tea',soil:'#a57b55',tones:['#526e37','#739449','#a9ad62']},
  'central-foothills':{caption:'Triền đồi và khúc sông',nature:'wood',soil:'#c19359',tones:['#536d39','#7c8e4f','#d0b364']},
  'highland-foothills':{caption:'Vườn cà phê và đường đất đỏ',nature:'coffee',soil:'#b87042',tones:['#4c693d','#779451','#b7a85b']},
  'south-foothills':{caption:'Vườn cây và đường đất',nature:'orchard',soil:'#ba8c51',tones:['#4e763f','#779146','#b1a152']},
  'delta-plain':{caption:'Làng ven đê và ô ruộng',nature:'rice',soil:'#ae9267',tones:['#59713e','#8fac50','#bcab62']},
  'central-plain':{caption:'Đồng lúa và lối đi ven kênh',nature:'rice',soil:'#b99d65',tones:['#587944','#8e9f53','#c8bb6c']},
  'mekong-plain':{caption:'Vườn trái cây và bến nước',nature:'palm',soil:'#c69d63',tones:['#396747','#77984d','#b4b269']},
  'highland-plain':{caption:'Cánh đồng cao nguyên và đất đỏ',nature:'coffee',soil:'#b8754e',tones:['#677b4b','#8ea160','#c1b377']},
  'north-island':{caption:'Bến cá dưới núi đá vôi',nature:'boats',soil:'#bea780',tones:['#3f664c','#608967','#a5a979']},
  'volcanic-island':{caption:'Bờ đá núi lửa và luống tỏi',nature:'garlic',soil:'#a59979',tones:['#4c6a49','#86a35d','#b1b978']},
  'central-island':{caption:'Làng chài và vịnh cát',nature:'boats',soil:'#c5ac75',tones:['#4c7346','#729c55','#b8b873']},
  'south-island':{caption:'Bờ biển và rặng dừa',nature:'palm',soil:'#d2b684',tones:['#397856','#78a45b','#c3b767']}
};

// Regional art directions for the simulated residential zones.
const areas={
  '01':['ne-mountain','north-foothills','delta-plain',null,'lotus'],
  '04':['ne-mountain','north-foothills','delta-plain',null,'stone'],
  '08':['ne-mountain','north-foothills','delta-plain',null,'tea'],
  '11':['nw-mountain','north-foothills','delta-plain',null,'pine'],
  '12':['nw-mountain','north-foothills','delta-plain',null,'stone'],
  '14':['nw-mountain','north-foothills','delta-plain',null,'plum'],
  '15':['nw-mountain','north-foothills','delta-plain',null,'rice'],
  '19':['ne-mountain','north-foothills','delta-plain',null,'tea'],
  '20':['ne-mountain','north-foothills','delta-plain',null,'orchard'],
  '22':['ne-mountain','north-foothills','delta-plain','north-island','boats'],
  '24':['ne-mountain','north-foothills','delta-plain',null,'brick'],
  '25':['nw-mountain','north-foothills','delta-plain',null,'wood'],
  '31':['ne-mountain','north-foothills','delta-plain','north-island','stone'],
  '33':['ne-mountain','north-foothills','delta-plain','north-island','orchard'],
  '37':['ne-mountain','north-foothills','delta-plain','north-island','lotus'],
  '38':['central-mountain','north-foothills','central-plain','north-island','rice'],
  '40':['central-mountain','central-foothills','central-plain','central-island','wood'],
  '42':['central-mountain','central-foothills','central-plain','central-island','boats'],
  '44':['central-mountain','central-foothills','central-plain','central-island','stone'],
  '46':['central-mountain','central-foothills','central-plain','central-island','brick'],
  '48':['central-mountain','central-foothills','central-plain','central-island','palm'],
  '51':['central-mountain','central-foothills','central-plain','volcanic-island','garlic'],
  '52':['highland-mountain','highland-foothills','central-plain','central-island','coffee'],
  '56':['central-mountain','central-foothills','central-plain','central-island','boats'],
  '66':['highland-mountain','highland-foothills','highland-plain','central-island','coffee'],
  '68':['highland-mountain','highland-foothills','highland-plain','volcanic-island','pine'],
  '75':['highland-mountain','south-foothills','mekong-plain',null,'orchard'],
  '79':['central-mountain','south-foothills','mekong-plain','south-island','palm'],
  '80':['highland-mountain','south-foothills','mekong-plain',null,'stone'],
  '82':['central-mountain','south-foothills','mekong-plain',null,'lotus'],
  '86':['central-mountain','south-foothills','mekong-plain',null,'plum'],
  '91':['central-mountain','south-foothills','mekong-plain','south-island','rice'],
  '92':['central-mountain','south-foothills','mekong-plain',null,'boats'],
  '96':['central-mountain','south-foothills','mekong-plain','south-island','palm'],
};
const terrainIndex={mountain:0,foothills:1,plain:2,island:3};
const unit=(seed)=>((Math.imul(seed ^ (seed >>> 6), 214013) >>> 0)%10000)/10000;
const round=(n)=>Math.round(n*10)/10;
const sceneAsset=(key)=>'/scenes/villages/'+key+'.webp';
const anchors={
  'nw-mountain':[28,57,15,37,78,71,58,51],
  'ne-mountain':[30,58,17,36,75,63,61,54],
  'central-mountain':[31,58,14,36,71,76,68,41],
  'highland-mountain':[32,60,16,36,74,76,67,47],
  'north-foothills':[31,61,15,36,74,75,60,44],
  'central-foothills':[28,60,17,36,56,75,58,41],
  'highland-foothills':[29,62,16,35,67,74,66,43],
  'south-foothills':[31,59,14,36,76,72,68,39],
  'delta-plain':[30,59,16,34,64,74,62,44],
  'central-plain':[33,58,15,37,59,74,63,40],
  'mekong-plain':[32,60,16,34,49,75,55,43],
  'highland-plain':[31,57,16,34,67,76,68,43],
  'north-island':[31,58,16,35,48,76,57,43],
  'volcanic-island':[30,57,15,33,58,77,56,47],
  'central-island':[28,59,15,35,46,77,57,39],
  'south-island':[36,60,16,34,49,79,54,42]
};
const shoreScenes=new Set(['central-foothills','central-plain','mekong-plain','north-island','volcanic-island','central-island','south-island']);

export function villageScene(location=atlasStart) {
  const province=atlasProvinces[location.province]||atlasProvinces[atlasStart.province];
  const area=Object.hasOwn(terrainIndex,location.area)?location.area:atlasStart.area;
  const signature=areas[province.code];
  const key=signature[terrainIndex[area]]||'central-island';
  const family=families[key];
  const seed=parseInt(province.code,10)*67+(terrainIndex[area]+1)*271;
  const shift=unit(seed)*2-1;
  const delta=unit(seed+89)*2-1;
  const [px,py,mx,my,gx,gy,fx,fy]=anchors[key];
  const groundPlot={x:round(px+shift*3),y:round(py+delta*2)};
  const mirror=province.code!=='51'&&unit(seed+367)>.51;
  const light=['sun','cloud','eve'][province.code==='51'?0:Math.floor(unit(seed+493)*3)];
  const points={
    home:{x:round(groundPlot.x+3),y:round(groundPlot.y+14),pinX:round(groundPlot.x+2),pinY:round(groundPlot.y+9)},
    market:{x:round(mx+delta*2),y:round(my+shift*2),pinX:round(mx+delta*2),pinY:round(my-6+shift*2)},
    gather:{x:round(gx+shift*3),y:round(gy+delta*3),pinX:round(gx+shift*3),pinY:round(gy-7+delta*3)},
    festival:{x:round(fx+delta*3),y:round(fy+shift*3),pinX:round(fx+delta*3),pinY:round(fy-6+shift*3)}
  };
  if(mirror)for(const point of Object.values(points)){
    point.x=round(100-point.x);point.pinX=round(100-point.pinX);
  }
  const plot={x:mirror?round(100-groundPlot.x):groundPlot.x,y:groundPlot.y};
  const motif=province.code==='51'&&area!=='island'?(area==='plain'?'rice':'wood'):signature[4];
  return {...family,region:province.region,id:province.code+'-'+area,seed,area,key,points,plot,groundPlot,mirror,light,motif,shore:shoreScenes.has(key),
    image:sceneAsset(key),label:area==='island'&&province.island?province.island+' · '+family.caption:family.caption};
}

export const villageFamilies=Object.keys(families);

function ellipse(ctx,x,y,rx,ry,fill) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=fill;ctx.fill();
}
function polygon(ctx,coordinates,fill) {
  ctx.beginPath();
  coordinates.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
function line(ctx,points,width,color) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}

function plant(ctx,type,x,y,size,scene,seed) {
  const [dark,leaf,light]=scene.tones;
  ellipse(ctx,x+size*.08,y+size*.02,size*.37,size*.09,'#263b2654');
  if(type==='stone'){
    polygon(ctx,[[x-size*.35,y],[x-size*.32,y-size*.23],[x+.01*size,y-size*.44],[x+size*.32,y-size*.22],[x+size*.24,y]],'#7b847a');
    polygon(ctx,[[x+size*.01,y-size*.44],[x+size*.32,y-size*.22],[x+size*.24,y],[x-size*.03,y-size*.09]],'#a0a392');
    return;
  }
  if(type==='boats'){
    ellipse(ctx,x,y,size*.51,size*.15,'#afdbc343');
    polygon(ctx,[[x-size*.48,y-size*.08],[x+size*.42,y-size*.1],[x+size*.28,y+size*.12],[x-size*.25,y+size*.12]],'#855433');
    line(ctx,[[x-size*.39,y-size*.06],[x+size*.31,y-size*.054]],2,'#e4b07a');
    if(seed%2)line(ctx,[[x-size*.17,y-size*.13],[x+size*.07,y+size*.11]],2,'#c98d54');
    return;
  }
  if(type==='rice'||type==='tea'||type==='coffee'||type==='garlic'){
    const amount=type==='tea'||type==='coffee'?6:9;
    for(let i=0;i<amount;i++){
      const xx=x+(i/(amount-1)-.5)*size*.8, yy=y-(i%2)*size*.075;
      if(type==='tea'||type==='coffee') {
        ellipse(ctx,xx,yy,size*.124,size*.065,dark);
        ellipse(ctx,xx-size*.011,yy-size*.014,size*.112,size*.055,leaf);
        if(type==='coffee'&&i%2===0)ellipse(ctx,xx,yy-size*.021,1.8,1.6,'#a23e36');
      } else {
        line(ctx,[[xx-size*.04,yy-size*.21],[xx,yy],[xx+size*.057,yy-size*.19]],1.1,leaf);
        line(ctx,[[xx,yy],[xx+size*.012,yy-size*.24]],.85,light);
      }
    }
    return;
  }
  if(type==='lotus'){
    ellipse(ctx,x,y,size*.48,size*.17,'#356b60b0');
    for(let i=0;i<5;i++){
      const px=x+(unit(seed+i*17)-.5)*size*.74,py=y+(unit(seed+i*23)-.5)*size*.21;
      ellipse(ctx,px,py,size*.082,size*.038,leaf);
      if(i%2===0)ellipse(ctx,px,py-size*.038,size*.026,size*.038,'#d08d9e');
    }
    return;
  }
  if(type==='brick'){
    const w=size*.32,h=size*.15;
    polygon(ctx,[[x-w,y],[x+w,y],[x+w,y-h],[x-w,y-h]],'#947356');
    polygon(ctx,[[x-w*1.15,y-h],[x,y-h*1.9],[x+w*1.11,y-h]],'#99705c');
    return;
  }
  line(ctx,[[x,y],[x-size*.05,y-size*.55]],size*.07,'#72563b');
  if(type==='palm'){
    for(let i=0;i<7;i++){
      const angle=i*1.05+seed*.09;
      const dx=Math.cos(angle)*size*.33,dy=Math.sin(angle)*size*.17;
      line(ctx,[[x-size*.05,y-size*.55],[x+dx*.67,y-size*.57+dy],[x+dx,y-size*.51+dy]],size*.065,i%2?leaf:dark);
    }
    return;
  }
  if(type==='pine'){
    for(let i=0;i<4;i++){
      const px=x-size*.041, py=y-size*(.88-i*.118), w=size*(.09+i*.046);
      polygon(ctx,[[px,py],[px-w,py+size*.25],[px+w,py+size*.21]],i%2?leaf:dark);
    }
    return;
  }
  for(let i=0;i<9;i++){
    const px=x+(unit(seed+i*23)-.5)*size*.61,py=y-size*(.43+unit(seed+i*13)*.3);
    ellipse(ctx,px,py,size*.12,size*.095,i%3===0?dark:leaf);
    if(i%2===0&&(type==='orchard'||type==='plum')){
      ellipse(ctx,px+size*.023,py-size*.016,size*.026,size*.022,type==='plum'?'#e7b2af':'#db9f49');
    }
  }
}

export function drawVillageForeground(canvas,scene) {
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const scale=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/1000,0,0,canvas.height/590,0,0);
  if(scene.mirror){ctx.translate(1000,0);ctx.scale(-1,1);}
  const {seed,groundPlot,soil,nature,motif,area}=scene;
  const dot=(n)=>unit(seed+n);
  const skew=dot(19)>.5?1:-1;
  // A small lane connects each plot to the village. Its line, bends, and paving vary by area.
  const px=groundPlot.x*10,py=groundPlot.y*5.9;
  const track=[[px+29,py+37],[px+59,py+53],[px+110+skew*13,py+52],[px+149+skew*34,py+71],[px+215+skew*20,py+63]];
  ctx.lineJoin='round';ctx.lineCap='round';ctx.globalAlpha=.66;
  line(ctx,track,area==='island'?11:16,'#554b3182');
  line(ctx,track,area==='island'?8:12,soil);
  for(let i=0;i<track.length-1;i++){
    const [x0,y0]=track[i],[x1,y1]=track[i+1];
    for(let t=.14;t<.95;t+=.21){
      ellipse(ctx,x0+(x1-x0)*t,y0+(y1-y0)*t,2.5+dot(i*23)*2,1.65,'#e0c48d8c');
    }
  }
  ctx.globalAlpha=.9;
  const positions=[
    [52+dot(21)*55,439+dot(45)*70],
    [118+dot(56)*26,466+dot(30)*53],
    [406+dot(77)*80,473+dot(52)*73],
    [682+dot(43)*43,449+dot(71)*84],
    [881+dot(98)*64,498+dot(22)*41],
    [767+dot(118)*92,514+dot(86)*41],
  ];
  positions.forEach(([x,y],i)=>{
    if(scene.shore&&i>=3)return;
    const useSignature=(i%2!==0||i===2);
    const type=useSignature?(motif==='boats'&&!scene.shore?'wood':motif):nature;
    for(let n=0;n<2+Math.floor(dot(i*29+191)*3);n++){
      const variation=dot(n*23+i*16+71);
      plant(ctx,type,x+n*(11+dot(i*13)*18),y-n*variation*9,(useSignature?43:33)+variation*34,scene,seed+i*31+n*17);
    }
  });
  ctx.globalAlpha=1;
}
