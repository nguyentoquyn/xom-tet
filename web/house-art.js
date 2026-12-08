import {constructionSize,exteriorDoorHeight,groundMeters,horizontalMeters} from './world-scale.js';
import {terrainPattern} from './terrain-textures.js';
import {depthCanvas,drawEnvironmentObject} from './environment-art.js';
const blueprints = {
  rural: {
    timber:'#665043', trim:'#a67b59', ceiling:'#48372e', plaster:'#d4b995', shade:'#7a6151',
    floor:['#ae8565','#7c5849'], seams:'#684636', tile:false,
    roof:'#a26746', ridge:'#6f4830', edge:'#4a3228', stripe:'#e2b377', facade:'#d6b68a', side:'#8c6951',
    cloth:'#8e442f', clothEdge:'#ce965e', stool:'#925f42', garden:false, wings:false,
  },
  tile: {
    timber:'#643a2d', trim:'#a76948', ceiling:'#4d3026', plaster:'#e0c8a1', shade:'#976653',
    floor:['#bf8668','#995e4c'], seams:'#834e3e', tile:true,
    roof:'#a75940', ridge:'#71372b', edge:'#5b3328', stripe:'#d98f62', facade:'#dcbe8f', side:'#a67f5a',
    cloth:'#9a3f3a', clothEdge:'#e0ad6b', stool:'#a16247', garden:false, wings:false,
  },
  garden: {
    timber:'#544638', trim:'#987456', ceiling:'#3d342e', plaster:'#deccaa', shade:'#8b7960',
    floor:['#bd9773','#906e50'], seams:'#78573f', tile:false,
    roof:'#486958', ridge:'#314c41', edge:'#273b34', stripe:'#809b70', facade:'#d4c49b', side:'#8c8c6e',
    cloth:'#526957', clothEdge:'#caa473', stool:'#7b7052', garden:true, wings:false,
  },
  manor: {
    timber:'#5b352d', trim:'#a66a43', ceiling:'#472e29', plaster:'#e5cfa6', shade:'#8e6453',
    floor:['#cc957b','#9e6952'], seams:'#834e41', tile:true,
    roof:'#803f36', ridge:'#573030', edge:'#462824', stripe:'#cf8956', facade:'#ead3a7', side:'#ac8a67',
    cloth:'#853632', clothEdge:'#e0b477', stool:'#95553f', garden:true, wings:true,
  },
};

const styleOf = house => blueprints[house?.id] || blueprints.rural;
const rectangle = (left, top, right, bottom) => [[left,top],[right,top],[right,bottom],[left,bottom]];
const between = (a,b,t) => a.map((n,i)=>n+(b[i]-n)*t);
function prng(seed){
  return ()=>{
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function path(ctx,points,close=false){
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  if(close)ctx.closePath();
}
function surfaceMaterial(ctx,face,tile,repeatsX,repeatsY,strength=.75){
  if(!tile)return;
  const a=face[0],b=face[1],d=face.at(-1);
  const x=tile.width*repeatsX,y=tile.height*repeatsY;
  const material=ctx.createPattern(tile,'repeat');
  if(!material)return;
  ctx.save();path(ctx,face,true);ctx.clip();
  ctx.transform((b[0]-a[0])/x,(b[1]-a[1])/x,(d[0]-a[0])/y,(d[1]-a[1])/y,a[0],a[1]);
  ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=strength;
  ctx.fillStyle=material;ctx.fillRect(-x,-y,x*3.6,y*3.1);
  ctx.restore();
}
function shape(ctx,points,fill,stroke,width=.18){
  path(ctx,points,true);
  ctx.fillStyle=fill;
  ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function line(ctx,points,color,width=.15){
  path(ctx,points);
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
}
function ellipse(ctx,x,y,rx,ry,color){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
}
function paintGradient(ctx,x,y,x2,y2,colors){
  const gradient=ctx.createLinearGradient(x,y,x2,y2);
  colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
  return gradient;
}
function shade(ctx,x,y,r,colors){
  const glow=ctx.createRadialGradient(x,y,0,x,y,r);
  colors.forEach((color,i)=>glow.addColorStop(i/(colors.length-1),color));
  return glow;
}
function noise(ctx,polygon,seed,density,base='#3e241c25',light='#ffe4ad34'){
  const random=prng(seed);
  const [left,top,right,bottom]=polygon.reduce(([x,y,X,Y],[px,py])=>[Math.min(x,px),Math.min(y,py),Math.max(X,px),Math.max(Y,py)],[100,100,0,0]);
  ctx.save();
  path(ctx,polygon,true);
  ctx.clip();
  for(let i=0;i<density;i++){
    const x=left+random()*(right-left), y=top+random()*(bottom-top);
    line(ctx,[[x,y],[x+random()*1.45+.16,y+random()*.12]],i%2?base:light,.06+random()*.10);
  }
  ctx.restore();
}
function frontBoard(ctx,points,palette){
  shape(ctx,points,palette.timber,'#392c2399',.28);
  const [a,b,c,d]=points;
  line(ctx,[between(a,d,.13),between(b,c,.13)],palette.trim,.14);
  line(ctx,[between(a,d,.80),between(b,c,.80)],'#2f211c66',.14);
}
function resetCanvas(canvas,w,h){
  canvas.width=w;
  canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(w/100,0,0,h/100,0,0);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  return ctx;
}

export const houseChairSlots = Object.freeze([
  Object.freeze({x:64,y:71}),
  Object.freeze({x:73,y:69}),
  Object.freeze({x:70,y:80}),
]);
const chairAt = state => houseChairSlots[state?.chair] || houseChairSlots[0];
const tablePad = [[41,57],[46,50],[56,48],[63,51],[65,57],[62,62],[51,64],[43,62]];

function fixtureScales(house){
  const span=constructionSize(house.id).room;
  return {table:1.62/(span*.214),chest:1.22/(span*.112)};
}
function scaledShape(poly,x,y,scale){
  return poly.map(([px,py])=>[x+(px-x)*scale,y+(py-y)*scale]);
}
function scaledPaint(ctx,x,y,scale,paint){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.translate(-x,-y);
  paint(ctx);ctx.restore();
}

export function houseInteriorModel(house, roomState={}){
  const chair=chairAt(roomState),fixtures=fixtureScales(house);
  const solid=[
    [[0,0],[100,0],[100,51],[79,40],[21,40],[0,52]],
    [[0,51],[7,48],[8,86],[5,96],[0,96]], [[93,47],[100,51],[100,96],[95,96],[92,87]],
    [[9,53],[20,48],[29,51],[31,64],[22,68],[11,65]],
    [[75,46],[89,49],[91,58],[84,60],[75,57]],
    scaledShape([[78,72],[90,73],[90,80],[80,81]],84,79.4,fixtures.chest),
    [[14,79],[22,77],[25,83],[22,89],[14,88]],
    rectangle(24,71,28,75),
    scaledShape(tablePad,52.8,61.9,fixtures.table),
    rectangle(chair.x-2.6,chair.y-2.5,chair.x+2.6,chair.y+1.8),
  ];
  const entry={x:50,y:88};
  const stops=[
    {id:'exit',x:50,y:92,label:'Ra sân'},
    {id:'lamp',x:31,y:75,label:'Đèn dầu'},
    {id:'door',x:49,y:44,label:'Cửa gỗ'},
    {id:'chair',x:chair.x-4.5,y:chair.y+2.9,label:'Đẩy ghế gỗ'},
    {id:'tea',x:53,y:65.6,label:'Rót trà'},
    {id:'chest',x:77.4,y:80.2,label:'Rương gỗ'},
  ];
  return {entry,solid,stops};
}

function interiorShell(ctx,p,textures,materials){
  const ground=[[0,51],[21,38],[79,38],[100,51],[100,100],[0,100]];
  shape(ctx,ground,paintGradient(ctx,11,41,62,100,p.floor));
  ctx.save();path(ctx,ground,true);ctx.clip();
  const grain=terrainPattern(ctx,textures?.[p.tile?'concrete':'woodgrain'],.059);
  if(grain){
    ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.64;
    ctx.fillStyle=grain;ctx.fillRect(0,37,100,63);
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  }
  const vanish=[51,-31];
  for(let i=-9;i<28;i++){
    const edge=[(i-.25)*6.7,100];
    line(ctx,[vanish,edge],p.seams,p.tile?.23:.18);
    line(ctx,[vanish,[edge[0]+.46,100]],'#fff0c752',.10);
  }
  for(let row=0;row<15;row++){
    const t=row/14;
    const y=43+t*t*58;
    if(p.tile){
      line(ctx,[[0,y],[100,y]],p.seams,.23);
      line(ctx,[[0,y+.27],[100,y+.27]],'#fae2ad56',.10);
    }else{
      for(let i=0;i<18;i++)if((i+row)%5===0){
        const x=(i-1)*7.2;
        line(ctx,[[x,y],[x+3.7+y*.024,y]],p.seams,.14);
      }
    }
  }
  ctx.restore();
  noise(ctx,ground,72,340);
  shape(ctx,[[1,69],[32,50],[59,48],[29,75]],'#fff0bd12');
  const sunny=[[10,45],[19,43],[63,76],[48,83],[25,73]];
  shape(ctx,sunny,paintGradient(ctx,12,48,63,82,['#ffedac68','#ffe8af34','#fbe5a700']));
  for(let a=0;a<3;a++){
    const q=21+a*3.6;
    line(ctx,[[q-6,46],[q+38,79-a*.5]],'#633e2433',.45);
  }
  const left=[[0,5],[21,15],[21,40],[0,52]], back=[[21,15],[79,15],[79,40],[21,40]], right=[[79,15],[100,5],[100,52],[79,40]];
  shape(ctx,left,paintGradient(ctx,2,3,17,45,[p.ceiling,p.shade,p.plaster]));
  shape(ctx,back,paintGradient(ctx,21,4,67,41,[p.shade,p.plaster]));
  shape(ctx,right,paintGradient(ctx,77,16,97,49,[p.shade,p.plaster,p.shade]));
  [left,back,right].forEach((wall,i)=>{
    surfaceMaterial(ctx,wall,materials?.plaster,i===1?2.05:1.15,1.05,.82);
    noise(ctx,wall,171+i*43,110,'#5a493533','#fff3cf30');
  });
  frontBoard(ctx,[[0,47],[21,36.6],[21,40.8],[0,52.2]],p);
  frontBoard(ctx,rectangle(21,36.6,79,40.9),p);
  frontBoard(ctx,[[79,36.6],[100,46.9],[100,52.2],[79,40.8]],p);
  shape(ctx,[[0,0],[100,0],[100,5],[79,16],[21,16],[0,5]],p.ceiling);
  noise(ctx,[[0,0],[100,0],[100,6],[79,16],[21,16],[0,6]],513,90,'#2a211952','#c498613a');
  for(let i=0;i<8;i++){
    const x=5+i*14;
    frontBoard(ctx,[[x-1.4,0],[x+2.4,0],[23+x*.55,17],[20+x*.55,17]],p);
  }
  frontBoard(ctx,rectangle(21,14.3,79,17.9),p);
  frontBoard(ctx,[[0,5],[21,14.3],[21,17.9],[0,9.9]],p);
  frontBoard(ctx,[[79,14.3],[100,4.8],[100,10],[79,17.9]],p);
  frontBoard(ctx,rectangle(20,17,22.5,41.2),p);
  frontBoard(ctx,rectangle(78,17,80.5,41.4),p);
  frontBoard(ctx,rectangle(0,10,2.5,53),p);
  frontBoard(ctx,rectangle(97.5,10,100,53),p);
}
function windowLeft(ctx,p){
  const frame=[[4.5,20.4],[17.6,25.1],[17.6,36.3],[4.5,41.1]];
  frontBoard(ctx,frame,p);
  const pane=[[6,22.4],[16.3,26],[16.3,35.5],[6,39.1]];
  ctx.save();path(ctx,pane,true);ctx.clip();
  shape(ctx,rectangle(4,21,18,41),paintGradient(ctx,12,21,12,40,['#96b8b1','#c6cf9d','#71915e']));
  shape(ctx,[[3,36],[8,29],[10.4,32],[14.1,27],[17.8,34],[19,42],[2,42]],'#708b66');
  for(let j=0;j<17;j++){
    const random=prng(j+102),x=6+random()*10,y=32+random()*6;
    ellipse(ctx,x,y,.45+random()*.6,.34,'#9f9e69');
  }
  ctx.restore();
  line(ctx,[[11.1,24.4],[11.1,37.4]],p.timber,.68);
  line(ctx,[[5.5,30.4],[17,30.9]],p.timber,.6);
  line(ctx,[[4,40.4],[18.1,35.9]],p.trim,.65);
  shape(ctx,[[3.4,19.6],[17.9,24],[17.5,26],[3.8,23.4]],p.cloth);
  for(let i=0;i<6;i++){
    const x=4.1+i*2.1,y=21.7+i*.43;
    line(ctx,[[x,y-1.06],[x+.12,y+.87]],p.clothEdge,.16);
  }
}
function doorTimber(ctx,p,open){
  const outer=rectangle(39,19.1,60.9,40.2);
  shape(ctx,outer,p.timber,'#402e24aa',.35);
  shape(ctx,rectangle(40.6,20.7,59.3,39.5),paintGradient(ctx,49,21,49,39,['#362e2c','#75634a']));
  if(open){
    shape(ctx,rectangle(42.9,23.1,57.1,38.9),paintGradient(ctx,45,23,49,40,['#a3b4a7','#b7ba83','#688b5c']));
    shape(ctx,[[43,34],[48,31],[52,33],[57.2,30.9],[57.2,38.9],[43,38.9]],'#687e54');
    shape(ctx,[[49,34],[51,34],[55,38.9],[44,38.9]],'#cec096');
    frontBoard(ctx,[[40.5,20.8],[44,19.4],[44,39.8],[40.5,39.5]],p);
    frontBoard(ctx,[[56.2,19.4],[59.3,20.8],[59.3,39.5],[56.2,39.8]],p);
    shape(ctx,[[44,39.4],[56.2,39.4],[61.5,47.8],[38.1,47.8]],paintGradient(ctx,50,39.4,50,47.8,['#ffdf8b71','#ffdf8b00']));
  }else{
    for(const x of [40.7,50.1]){
      frontBoard(ctx,rectangle(x,20.8,x+9.1,39.7),p);
      for(const y of [23,33]){
        shape(ctx,rectangle(x+1, y, x+7.9,y+5),p.shade,p.trim,.3);
        line(ctx,[[x+1.5,y+.7],[x+7.4,y+.7]],'#fff1c04a',.14);
      }
      ellipse(ctx,x<49?x+7.3:x+1.5,31.2,.38,.51,'#c99f67');
      ellipse(ctx,x<49?x+7.3:x+1.5,31.2,.18,.25,'#7c5648');
    }
  }
  frontBoard(ctx,rectangle(39,18.7,61.1,20.7),p);
  line(ctx,[[39.3,40.3],[60.9,40.3]],'#7c6750',.55);
  line(ctx,[[40.1,40.8],[60.3,40.8]],'#e1c49a',.24);
  const xValues=[36.3,63.6];
  for(const x of xValues){
    shape(ctx,rectangle(x,22.5,x+1.8,31.7),'#a74538','#d29c59',.18);
    for(let i=0;i<3;i++)line(ctx,[[x+.5,24+i*2],[x+1.25,24+i*2]],'#f3d392',.14);
  }
}
function wallPanel(ctx,p){
  const width=p.wings?10:7;
  const x=68-width/2;
  shape(ctx,rectangle(x,22,x+width,31),p.timber,p.trim,.27);
  shape(ctx,rectangle(x+.65,22.8,x+width-.65,30.2),'#dac9a3','#d1ad71',.12);
  shape(ctx,[[x+.9,28],[x+2.1,26],[x+3.5,27.2],[x+width-1,24.4],[x+width-.8,29.6],[x+.9,29.6]],'#818d67');
  ellipse(ctx,x+width*.7,24.7,.96,.58,'#dfb872');
  for(let i=0;i<5;i++)line(ctx,[[x+1+i*.61,29.2],[x+1.4+i*.61,29.08]],'#395f59',.18);
}
function carvedFretwork(ctx,x,y,w,h){
  shape(ctx,rectangle(x,y,x+w,y+h),'#63432d','#d1a56b',.25);
  for(let i=0;i<11;i++){
    const tx=x+.4+i*(w-.8)/11,ty=y+.3;
    line(ctx,[[tx,ty+h*.20],[tx+.3,ty],[tx+.64,ty+h*.25],[tx+1.03,ty+h*.06]],'#e4b87b',.12);
    line(ctx,[[tx+.16,ty+h*.60],[tx+.39,ty+h*.45],[tx+.72,ty+h*.64]],'#d8a76d',.10);
  }
}
function gardenWindow(ctx,p){
  const frame=[[84.9,20.55],[95.2,17.05],[95.2,37.45],[84.9,35.15]];
  frontBoard(ctx,frame,p);
  const panes=[[85.6,21.47],[94.47,18.47],[94.47,36.35],[85.6,34.6]];
  ctx.save();path(ctx,panes,true);ctx.clip();
  shape(ctx,rectangle(85,18,95,37),paintGradient(ctx,86,20,93,37,['#bfcbab','#a4b789','#627e58']));
  for(let i=0;i<6;i++){
    const offset=85.8+i*1.60;
    line(ctx,[[offset,33],[offset+.50,27-i*.25],[offset+.14,22.5]],i%2?'#788752':'#57744c',.35);
    ellipse(ctx,offset,30,.73,1.13,'#7c965db3');
    ellipse(ctx,offset+.7,28.6,.87,1.0,'#738e5ebd');
    line(ctx,[[offset+.8,18],[offset+.8,37]],p.timber,.32);
  }
  line(ctx,[[85,27],[95,26]],p.timber,.42);
  ctx.restore();
  line(ctx,[[84.5,35.2],[95.5,37.6]],p.trim,.51);
}
function lantern(ctx,x,y,s,p,lit){
  line(ctx,[[x,y-s*3],[x,y-s]],p.timber,s*.14);
  if(lit) ellipse(ctx,x,y+.4*s,4.2*s,3.7*s,shade(ctx,x,y,5*s,['#ffc16480','#f48b3900']));
  ellipse(ctx,x,y,s*1.28,s*1.39,paintGradient(ctx,x-s,y,x+s,y,['#803531','#d9724e','#933631']));
  for(const dx of [-.63,-.27,.27,.63]){
    ctx.beginPath();
    ctx.moveTo(x+dx*s*.42,y-s*1.26);
    ctx.quadraticCurveTo(x+dx*s*2,y,x+dx*s*.42,y+s*1.27);
    ctx.strokeStyle='#f0aa6882';ctx.lineWidth=s*.07;ctx.stroke();
  }
  line(ctx,[[x-s*.78,y-s*1.17],[x+s*.78,y-s*1.17]],'#ba9c56',s*.20);
  line(ctx,[[x-s*.78,y+s*1.17],[x+s*.78,y+s*1.17]],'#ba9c56',s*.16);
  for(const dx of [-.25,0,.25])line(ctx,[[x+dx*s*.6,y+s*1.31],[x+dx*s,y+s*2.08+dx*s*.4]],'#d5a351',s*.085);
}
function pottedBranch(ctx,x,y,s,flower,seed){
  const random=prng(seed);
  ellipse(ctx,x+.4*s,y+.75*s,3*s,.78*s,'#41281d41');
  shape(ctx,[[x-2.1*s,y-2.6*s],[x+2.1*s,y-2.6*s],[x+1.55*s,y+.42*s],[x-1.55*s,y+.42*s]],paintGradient(ctx,x-2*s,y,x+2*s,y,['#8b483c','#bd7953','#7b4637']),'#674236',.16*s);
  ellipse(ctx,x,y-2.6*s,2.23*s,.59*s,'#c48663');
  ellipse(ctx,x,y-2.65*s,1.83*s,.41*s,'#514031');
  const crown=[[0,-4],[-1.55,-6.2],[-3.35,-7.2],[-1,-8.5],[.8,-9.2],[2.86,-9.3],[3.3,-5.6],[1.62,-7.4],[-2.4,-9.75],[-.2,-11.3]];
  line(ctx,[[x,y-2.75*s],[x+.3*s,y-5*s],[x+.8*s,y-8.4*s]],'#65472d',.30*s);
  for(let i=1;i<crown.length;i++){
    const [dx,dy]=crown[i];
    const qx=x+dx*s,qy=y+dy*s;
    line(ctx,[[x+.2*s,y-(4+i%4*.9)*s],[qx-dx*.26*s,qy+.55*s],[qx,qy]],'#725235',.11*s);
    for(let j=0;j<4;j++){
      const ux=qx+(random()-.5)*1.10*s,uy=qy+(random()-.5)*1.2*s;
      ellipse(ctx,ux,uy,s*(.24+.16*random()),s*.22,j%3===0?'#d9b26d':flower);
      if(j%2===0)ellipse(ctx,ux,uy,s*.07,s*.07,'#8f543d');
    }
  }
}
function quilt(ctx,x,y,w,h,p){
  const corners=[[x-.7,y],[x+w,y-1.55],[x+w+.75,y+h],[x,y+h+1.05]];
  shape(ctx,corners,paintGradient(ctx,x,y,x+w,y+h,[p.cloth,p.clothEdge,p.cloth]),'#6d4e3d8b',.15);
  ctx.save();path(ctx,corners,true);ctx.clip();
  for(let i=0;i<10;i++){
    const gy=y-1+i*(h+1)/9;
    line(ctx,[[x-.3,gy+.7],[x+w+.3,gy-.4]],'#f6dca46e',.10);
  }
  for(let i=0;i<8;i++){
    const gx=x+i*w/7;
    line(ctx,[[gx-.5,y-1.5],[gx+.65,y+h+1.5]],'#603c385b',.12);
  }
  const shadeEdge=[[x+w*.76,y-1],[x+w,y-1.55],[x+w+.75,y+h],[x+w*.80,y+h+.3]];
  shape(ctx,shadeEdge,'#4d2d284a');
  ctx.restore();
}
function daybed(ctx,p){
  ellipse(ctx,20,65.5,10.8,3.2,'#49322555');
  const top=[[8.9,54.3],[21.4,48.8],[30,51.5],[21.8,58.5]];
  frontBoard(ctx,[[8.9,54.3],[21.8,58.5],[21.8,64.8],[8.9,61.2]],p);
  frontBoard(ctx,[[21.8,58.5],[30,51.5],[30,58.4],[21.8,64.8]],p);
  for(const [x,y] of [[10.2,60.9],[20.4,63.9],[28.9,57.6]]){
    shape(ctx,rectangle(x-.67,y-1,x+.69,y+3),p.timber,p.trim,.135);
  }
  shape(ctx,top,'#d6b989',p.trim,.25);
  line(ctx,[[9.8,54],[21.8,57.4],[29.5,51.8]],'#eed09d',.21);
  quilt(ctx,13,54.2,10.7,5.5,p);
  shape(ctx,[[12.7,52.4],[18,50.7],[20.7,52.1],[15.2,54]],'#dbc498','#a98a6e',.18);
  shape(ctx,[[15.2,54],[20.7,52.1],[20.2,53.2],[15.7,55]],'#bc9d78');
}
function sideboard(ctx,p){
  ellipse(ctx,83.6,57.2,7.2,2.2,'#452d2648');
  const top=[[74.8,45.4],[84.5,45.8],[90.8,49],[81.3,48.8]];
  frontBoard(ctx,[[75,45.6],[81.2,48.7],[81.2,56.9],[75,53.4]],p);
  frontBoard(ctx,[[81.2,48.7],[90.8,49],[90.8,57.15],[81.2,56.9]],p);
  shape(ctx,top,p.trim,'#543e30',.3);
  shape(ctx,rectangle(82.1,50,89.8,52.2),p.shade,'#e9bd8957',.15);
  ellipse(ctx,86,51.1,.43,.16,'#d8b179');
  if(p.garden)pottedBranch(ctx,85.6,48.6,.66,'#edbf75',251);
  ellipse(ctx,77.8,46.8,1.07,.35,'#584f41');
  shape(ctx,[[77.1,46.6],[76.8,44.2],[77.25,43.15],[78.45,43.15],[78.9,44.2],[78.55,46.6]],'#cee0d0','#557d6a',.13);
  for(const px of [77.1,77.55,78.2,78.55])line(ctx,[[px,44.1],[px-.05,45.8]],'#648b7c69',.125);
}
function wovenMat(ctx,p){
  const mat=[[34,51],[61,48],[71,66],[39,74],[30,63]];
  shape(ctx,mat,paintGradient(ctx,35,53,61,71,['#b69866','#c4a97c','#a58861']),'#795c4a',.36);
  ctx.save();path(ctx,mat,true);ctx.clip();
  for(let i=0;i<44;i++)line(ctx,[[28,43+i*.8],[74,39+i*.85]],i%7===0?p.cloth:'#ede3ab80',i%7===0?.33:.13);
  for(let i=0;i<80;i++)line(ctx,[[27+i*.62,48],[35+i*.6,77]],'#68472f42',.075);
  ctx.restore();
  if(p.wings){
    const border=[[35.4,52],[60.1,49.55],[69.4,65.25],[40.3,72.35],[32.1,63.1],[35.4,52]];
    line(ctx,border,'#884332',.7);
    const patternPath=[[40,57],[44.3,53.5],[49.2,55.9],[45.2,59.8],[40,57]];
    for(const [dx,dy] of [[0,0],[12.2,-1.8],[4.8,8],[17.1,6.2]])line(ctx,patternPath.map(([x,y])=>[x+dx,y+dy]),'#844939a8',.31);
  }
  for(let i=0;i<=16;i++){
    const [x,y]=between(mat[2],mat[3],i/16);
    line(ctx,[[x,y],[x+.14,y+.38]],p.clothEdge,.14);
  }
}
function teaTable(ctx,p,cups){
  ellipse(ctx,53.5,61.6,11.9,2.7,'#482e214c');
  for(const [x,y] of [[44.5,53.4],[44.1,58.6],[52,61.5],[62.05,56.4]]){
    frontBoard(ctx,[[x-.67,y],[x+.67,y],[x+.45,y+3],[x-.55,y+3]],p);
  }
  const top=[[42.6,52.4],[51.7,49.5],[60.2,50.6],[64,54.8],[59.1,59],[49.5,61.1],[43.7,57.9]];
  shape(ctx,top.map(([x,y])=>[x,y+1.05]),p.timber,'#463125c8',.20);
  shape(ctx,top,paintGradient(ctx,45,50,61,63,[p.trim,p.stool,p.timber]),'#e7b68075',.26);
  noise(ctx,top,211,62);
  shape(ctx,[[47.2,55],[52.6,53.1],[59,54.3],[54.5,57.9],[47.8,57.2]],'#684a37','#ddbb7c8c',.20);
  ellipse(ctx,53.3,54.7,2.9,1.25,'#42302455');
  ellipse(ctx,52.9,54.2,2.05,1.15,'#c4d6b4');
  ellipse(ctx,52.9,53.8,1.22,.53,'#789281');
  ellipse(ctx,52.95,53.31,.37,.23,'#c4d6b4');
  line(ctx,[[54.7,54],[55.5,53.88],[55.7,53.3]],'#c8dabb',.22);
  ctx.beginPath();ctx.ellipse(51.1,54.1,.69,.78,0,Math.PI*.56,Math.PI*1.46);ctx.strokeStyle='#c6d1af';ctx.lineWidth=.23;ctx.stroke();
  for(const [i,[x,y]] of [[49,55.7],[56,55],[54.7,56.4],[57,55.9]].entries()){
    ellipse(ctx,x+.12,y+.31,.82,.26,'#5137283f');
    ellipse(ctx,x,y,.64,.42,'#e8d9ac');
    ellipse(ctx,x,y-.15,.47,.23,i<cups?'#a96433':'#a9a587');
  }
}
function stool(ctx,p,x,y){
  ellipse(ctx,x+.3,y+.6,3.15,1.05,'#3f2b2850');
  for(const [ox,oy] of [[-2,.4],[1.75,.4],[-1.6,-1.25],[1.45,-1.25]]){
    const dx=x+ox,dy=y+oy;
    frontBoard(ctx,[[dx-.23,dy-2.7],[dx+.31,dy-2.75],[dx+.22,dy+.10],[dx-.26,dy+.10]],p);
  }
  const seat=[[x-2.4,y-2.6],[x-.4,y-4],[x+2.3,y-3.26],[x+2.5,y-1.9],[x+.20,y-1.11],[x-2.2,y-1.5]];
  shape(ctx,seat.map(([sx,sy])=>[sx,sy+.45]),p.timber);
  shape(ctx,seat,p.stool,p.trim,.22);
  noise(ctx,seat,94,20);
  for(const sx of [x-1.5,x-1.08,x+1.25,x+1.62])line(ctx,[[sx,y-2.3],[sx+.16,y-5.7]],p.timber,.25);
  frontBoard(ctx,[[x-1.47,y-5.76],[x+1.8,y-5.48],[x+1.69,y-4.55],[x-1.41,y-4.83]],p);
}
function chest(ctx,p,open){
  const x=79.1,y=79.4;
  ellipse(ctx,84,y+1,7.1,1.75,'#422c2148');
  const lid=[[x,y-5.5],[x+7.8,y-4.8],[x+11.2,y-7.1],[x+3.5,y-8]];
  frontBoard(ctx,[[x,y-5.5],[x+7.8,y-4.8],[x+7.8,y+.6],[x,y-.2]],p);
  frontBoard(ctx,[[x+7.8,y-4.8],[x+11.2,y-7.1],[x+11.2,y-2.2],[x+7.8,y+.6]],p);
  if(open){
    shape(ctx,lid,'#382b23',p.trim,.35);
    quilt(ctx,x+2.35,y-6.4,5.8,1.4,p);
    const lifted=[[x+3.5,y-8],[x+11.2,y-7.1],[x+11.2,y-13.5],[x+3.9,y-14.2]];
    frontBoard(ctx,lifted,p);
    line(ctx,[[x+4.1,y-13.4],[x+10.7,y-12.7]],p.clothEdge,.2);
  }else{
    shape(ctx,lid,paintGradient(ctx,x,y-7,x+8,y-3,[p.stool,p.timber]),p.trim,.25);
    noise(ctx,lid,76,27);
  }
  shape(ctx,rectangle(x+3.35,y-4.7,x+4.5,y-3.2),'#c99656','#82633f',.16);
  ellipse(ctx,x+3.91,y-3.92,.12,.20,'#5e4934');
  for(const px of [x+1.3,x+6.35])line(ctx,[[px,y-5.27],[px,y+.34]],'#ba91638b',.30);
}
function oilLamp(ctx,p,lit){
  const x=25.6,y=73.7;
  if(lit)ellipse(ctx,x,y-2,13.8,9.1,shade(ctx,x,y-2,14,['#ffce6177','#ffc6702b','#ffdb7900']));
  ellipse(ctx,x+.1,y+.4,1.55,.46,'#63380c62');
  ellipse(ctx,x,y,.96,.36,'#ad704b');
  shape(ctx,[[x-.65,y-.15],[x-.75,y-1.0],[x-.45,y-1.58],[x+.55,y-1.58],[x+.77,y-1.02],[x+.62,y-.15]],'#b97e4a','#6b4a37',.16);
  shape(ctx,[[x-.45,y-1.56],[x-.6,y-2.5],[x-.32,y-3.56],[x+.31,y-3.56],[x+.58,y-2.52],[x+.44,y-1.56]],lit?'#ffcf7577':'#bfd7ac56','#67584a',.15);
  if(lit){
    ellipse(ctx,x,y-2.49,.39,.73,'#ffdf7c');
    ellipse(ctx,x+.01,y-2.40,.18,.46,'#fff1b1');
  }
}
export function paintHouseInterior(canvas,house,roomState={},splitDepth=false,textures=null,materials=null){
  const ctx=resetCanvas(canvas,1500,864);
  const p=styleOf(house);
  interiorShell(ctx,p,textures,materials);
  windowLeft(ctx,p);
  const roomWidth=constructionSize(house.id).room;
  ctx.save();
  ctx.translate(50,40.5);
  const doorWidth=1.72/(roomWidth*.219),doorHeight=Math.min(1.26,2.08/(roomWidth*21.4/100*9/16));
  ctx.scale(doorWidth,doorHeight);
  ctx.translate(-50,-40.5);
  doorTimber(ctx,p,roomState.door);
  ctx.restore();
  wallPanel(ctx,p);
  if(p.garden)gardenWindow(ctx,p);
  if(p.wings)carvedFretwork(ctx,39.1,15.5,22.1,3.5);
  lantern(ctx,27.7,25.2,p.wings?1.62:1.32,p,roomState.lamp);
  if(p.wings)lantern(ctx,73.5,25.2,1.48,p,roomState.lamp);
  wovenMat(ctx,p);
  daybed(ctx,p);
  sideboard(ctx,p);
  if(!splitDepth)interiorObjects(house,roomState).forEach(item=>item.paint(ctx));
  const shadeFrame=paintGradient(ctx,50,73,50,100,['#291b1800','#281a1740']);
  shape(ctx,rectangle(0,73,100,100),shadeFrame);
  shape(ctx,[[40,92.9],[60,92.9],[62,95.8],[38,95.8]],'#5c4132','#dbab786d',.35);
  shape(ctx,[[38,95.8],[62,95.8],[63,97.3],[37,97.3]],'#997253','#614b3b99',.22);
}

function interiorObjects(house,state){
  const p=styleOf(house),chair=chairAt(state),fixtures=fixtureScales(house);
  return [
    {box:[39,47,28,19,64],paint:ctx=>scaledPaint(ctx,52.8,61.9,fixtures.table,()=>teaTable(ctx,p,Math.max(0,Math.min(4,Number(state.tea)||0))))},
    {box:[chair.x-4,chair.y-6.4,8,9,chair.y],paint:ctx=>stool(ctx,p,chair.x,chair.y)},
    {box:[76,64,16,19,80],paint:ctx=>scaledPaint(ctx,84,79.4,fixtures.chest,()=>chest(ctx,p,state.chest))},
    {box:[13,78,12,11,86],paint:ctx=>pottedBranch(ctx,18.8,86,1.27,p.garden?'#f3cd74':'#e6a487',151)},
    {box:[11,61,30,24,75],paint:ctx=>{
      ellipse(ctx,26,74.9,2.1,.51,'#70574444');
      shape(ctx,[[24.1,73.3],[26.8,72.7],[27.85,74],[24.7,74.65]],p.trim,p.timber,.19);
      oilLamp(ctx,p,state.lamp);
    }}
  ];
}
export function houseInteriorProps(house,state){
  return interiorObjects(house,state).map(({box,paint})=>{
    const {canvas,ctx}=depthCanvas(...box);
    paint(ctx);
    return canvas;
  });
}

const foundationTop=[[7.5,74],[66,66],[93,76],[80,92],[18,94],[6.5,87]];
const exteriorFootprints=[
  [],
  [foundationTop],
  [[[13,74],[26,61],[73,58],[89,66],[89,76],[73,83],[13,87]]],
  [[[13,69],[26,56],[73,54],[88,65],[88,76],[73,83],[13,87]]],
  [[[13,69],[26,56],[73,54],[88,65],[88,76],[73,83],[13,87]]]
];

export function houseModelObstacles(house,stage=4){
  return exteriorFootprints[Math.min(4,Math.max(0,Math.floor(Number(stage)||0)))];
}

function closedRegion(region){
  switch(region){
    case 'delta':
    case 'north-mount':
    case 'foothill':
    case 'central':
    case 'highland':
    case 'mekong':
    case 'volcanic':
      return region;
    default: {
      const unexpected=region;
      void unexpected;
      return 'central';
    }
  }
}
export function houseConstruction(region){
  return closedRegion(region)==='highland'?'raised':'plinth';
}
function roofKindFor(region){
  switch(region){
    case 'delta': return 'yinyang';
    case 'north-mount': return 'slate';
    case 'foothill': return 'tile';
    case 'central': return 'curved';
    case 'highland': return 'thatch';
    case 'mekong': return 'tin';
    case 'volcanic': return 'tile';
    default: {
      const unexpected=region;
      void unexpected;
      return 'curved';
    }
  }
}
function roofMaterial(materials,kind){
  switch(kind){
    case 'thatch': return materials?.reed??null;
    case 'tin':
    case 'slate': return null;
    case 'yinyang':
    case 'tile':
    case 'curved': return materials?.tile??null;
    default: {
      const unexpected=kind;
      void unexpected;
      return null;
    }
  }
}
function courseColor(kind,i){
  switch(kind){
    case 'slate': return ['#d5d8cc','#8d9488','#5c6560','#3e4844'][i%4];
    case 'thatch': return ['#f0d48a','#e3b449','#a68448','#6e5a32'][i%4];
    case 'tin': return ['#e7f3ef','#b7d0c8','#739b91','#3e5c56'][i%4];
    case 'yinyang':
    case 'tile':
    case 'curved': return ['#e0a07a','#c56d49','#9f543c','#6e382c'][i%4];
    default: {
      const unexpected=kind;
      void unexpected;
      return '#9f543c';
    }
  }
}
const courseInk='#3a2a22';
function paintCourses(ctx,top1,top2,edge2,edge1,kind){
  const rows=8,sag=kind==='curved'?2.4:0;
  const eaveMid=between(edge1,edge2,.5);
  const clip=sag?[top1,top2,edge2,[eaveMid[0],eaveMid[1]+sag],edge1]:[top1,top2,edge2,edge1];
  ctx.save();
  path(ctx,clip,true);
  ctx.clip();
  for(let i=0;i<rows;i++){
    const a=i/rows,b=(i+1)/rows;
    const row=t=>{
      const l=between(top1,edge1,t),r=between(top2,edge2,t),m=between(l,r,.5);
      return [l,[m[0],m[1]+sag*t],r];
    };
    const up=row(a),dn=row(b);
    shape(ctx,[up[0],up[1],up[2],dn[2],dn[1],dn[0]],courseColor(kind,i),courseInk,.2);
    if(kind==='tin')line(ctx,up,'#f4fffb',.12);
  }
  ctx.restore();
  line(ctx,sag?[edge1,[eaveMid[0],eaveMid[1]+sag],edge2]:[edge1,edge2],courseInk,.28);
}
function plinthColors(region){
  switch(region){
    case 'delta': return ['#c56d49','#9f543c','#7a4030','#6e382c'];
    case 'north-mount': return ['#d5d8cc','#8a9084','#5c6560','#3e4844'];
    case 'foothill': return ['#f3dcb0','#e4c98e','#c4a56c','#a89068'];
    case 'central': return ['#c56d49','#9f543c','#8d6844','#6e382c'];
    case 'mekong': return ['#c4a07a','#8d6844','#6b4834','#3f2a1e'];
    case 'volcanic': return ['#d4d0c4','#8a9084','#6e382c','#3e4844'];
    case 'highland': return ['#c4a07a','#8d6844','#6b4834','#3f2a1e'];
    default: {
      const unexpected=region;
      void unexpected;
      return ['#e4c98e','#c4a56c','#8d6844','#6b4834'];
    }
  }
}
function plinthCourses(ctx,polygon,colors){
  const ys=polygon.map(([,y])=>y);
  const top=Math.min(...ys),bot=Math.max(...ys);
  ctx.save();
  path(ctx,polygon,true);
  ctx.clip();
  for(let i=0;i<6;i++){
    const y0=top+(bot-top)*i/6,y1=top+(bot-top)*(i+1)/6;
    shape(ctx,[[-5,y0],[110,y0],[110,y1],[-5,y1]],colors[i%colors.length],courseInk,.18);
  }
  ctx.restore();
  line(ctx,polygon.concat([polygon[0]]),courseInk,.24);
}
function highlandUnderfloor(ctx){
  for(const [x,ground,top] of [[18,98,88],[40,97,86.5],[62,96,85],[84,97.2,86]]){
    ellipse(ctx,x+.35,ground,1.55,.52,'#3f2a1e66');
    shape(ctx,[[x-1.15,top],[x+1.15,top],[x+1.4,ground],[x-.9,ground]],'#6b4834',courseInk,.22);
    ellipse(ctx,x,top,1.2,.42,'#8d6844');
    line(ctx,[[x-1.05,(ground+top)/2],[x+1.15,(ground+top)/2]],courseInk,.16);
  }
  plinthCourses(ctx,[[14,86],[74,80.5],[88,87],[84,90.5],[20,92],[12,89]],['#c4a07a','#8d6844','#6b4834','#3f2a1e']);
}
function steps(ctx,p,wide,region){
  const size=wide?1.48:1;
  const tread=region==='delta'?'#9f543c':region==='north-mount'?'#8a9084':region==='highland'?'#6b4834':'#d9c19a';
  const riser=region==='delta'?'#6e382c':region==='mekong'?'#6b4834':p.side;
  for(let i=3;i>=0;i--){
    const y=84+i*1.99,x=47-i*.45;
    shape(ctx,[[x-12*size,y],[x+11*size,y-1.20],[x+14*size,y+.55],[x-10.5*size,y+2.09]],i%2?riser:tread,courseInk,.22);
    shape(ctx,[[x-10.5*size,y+2.09],[x+14*size,y+.55],[x+14*size,y+1.45],[x-10.5*size,y+3.02]],riser,courseInk,.18);
  }
}
function stageFoundation(ctx,p,stage,region){
  ellipse(ctx,51,83.5,46,12.7,'#262a1e20');
  ellipse(ctx,53,84.4,40,10,'#3529191e');
  if(stage===0){
    shape(ctx,foundationTop,'#cab18279','#dac094',.35);
    noise(ctx,foundationTop,265,85,'#65533660','#f7dcaa73');
    ctx.save();ctx.setLineDash([1.6,1]);
    line(ctx,[[9.8,77],[65.7,69],[88,77],[79.7,88],[18.8,91],[9,85],[9.8,77]],'#fff2c58e',.53);
    ctx.restore();
    for(const [x,y] of [[9,77],[18,90],[79.7,88],[88,77]]){
      line(ctx,[[x,y+.5],[x-.15,y-1.9]],'#8f7754',.55);
      shape(ctx,[[x-.15,y-2],[x+1.45,y-1.65],[x-.1,y-1.2]],'#deae67');
    }
    return;
  }
  if(region==='highland')highlandUnderfloor(ctx);
  else{
    shape(ctx,foundationTop.map(([x,y])=>[x,y+2.2]),'#79644f');
    plinthCourses(ctx,foundationTop,plinthColors(region));
    noise(ctx,foundationTop,916,160,'#6a574341','#fff0be53');
  }
  if(stage===1){
    const frame=[[17,75],[67,68],[86,76],[72,84],[23,87],[14,81]];
    line(ctx,frame.concat([frame[0]]),'#745c49',.7);
    for(const [i,[x,y]] of frame.entries()){
      shape(ctx,[[x-2,y],[x+2,y-.2],[x+2.1,y+1.2],[x-1.8,y+1.5]],'#856f5c');
      const top=y-9-i%3*3;
      frontBoard(ctx,[[x-.62,top],[x+.62,top-.17],[x+.55,y],[x-.55,y+.15]],p);
    }
  }
}
function regionalFace(ctx,region){
  const front=[[13,50.6],[73,44.9],[73,82.6],[13,87.4]];
  const [a,b,c,d]=front;
  const lit=[a,between(a,b,.58),between(d,c,.5),between(a,d,.42)];
  const shade=[between(a,b,.74),b,c,between(d,c,.72)];
  const band=[between(a,d,.8),between(b,c,.8),c,d];
  switch(region){
    case 'delta':
    case 'foothill':
    case 'volcanic':
      shape(ctx,lit,'#f3dcb0');
      shape(ctx,shade,'#c4a56c');
      break;
    case 'north-mount':
      shape(ctx,lit,'#eeeadc');
      shape(ctx,shade,'#5c6560');
      break;
    case 'central':
      shape(ctx,lit,'#f3dcb0');
      shape(ctx,shade,'#6b4834');
      break;
    case 'highland':
    case 'mekong':
      shape(ctx,lit,'#c4a07a');
      shape(ctx,shade,'#3f2a1e');
      break;
    default: {
      const unexpected=region;
      void unexpected;
      shape(ctx,lit,'#f3dcb0');
      shape(ctx,shade,'#c4a56c');
    }
  }
  shape(ctx,band,'#a89068');
  switch(region){
    case 'delta':
      shape(ctx,band,'#9f543c',courseInk,.2);
      for(let i=0;i<5;i++)line(ctx,[between(between(a,d,.8),d,i/4),between(between(b,c,.8),c,i/4)],courseInk,.18);
      break;
    case 'north-mount':
      shape(ctx,band,'#8a9084',courseInk,.2);
      for(let i=0;i<4;i++)line(ctx,[between(between(a,d,.78),d,i/3),between(between(b,c,.78),c,i/3)],'#3e4844',.18);
      break;
    case 'highland':
      shape(ctx,[between(a,d,.86),between(b,c,.86),c,d],'#6b4834',courseInk,.2);
      break;
    case 'mekong':
      shape(ctx,[between(a,d,.84),between(b,c,.84),c,d],'#8d6844',courseInk,.18);
      break;
    case 'foothill':
    case 'central':
    case 'volcanic':
      break;
    default: {
      const unexpected=region;
      void unexpected;
    }
  }
}
function panelWindow(ctx,p,x,y,s=1){
  shape(ctx,[[x-4.4*s,y-9.7*s],[x+4.4*s,y-10.3*s],[x+4.4*s,y-.4*s],[x-4.4*s,y+.2*s]],p.timber,p.trim,.32);
  shape(ctx,[[x-3.5*s,y-8.85*s],[x+3.5*s,y-9.3*s],[x+3.5*s,y-1.1*s],[x-3.5*s,y-.64*s]],paintGradient(ctx,x,y-9,x,y,['#5c774f','#799187','#9b9c74']),'#dec194',.21);
  line(ctx,[[x-.3*s,y-9],[x-.3*s,y-.64*s]],p.trim,.34);
  line(ctx,[[x-3.5*s,y-4.8*s],[x+3.5*s,y-5.1*s]],p.trim,.34);
  for(const dx of [-4.7,4.7])line(ctx,[[x+dx*s,y-9.2*s],[x+dx*s,y-.8*s]],p.ridge,.59);
}
function houseFacing(ctx,p,stage,materials,doorHeight,region){
  const front=[[13,50.6],[73,44.9],[73,82.6],[13,87.4]],side=[[73,44.9],[87.9,55],[88,75.5],[73,82.6]];
  shape(ctx,side,paintGradient(ctx,75,53,88,80,[p.facade,p.side,p.side]),'#5b4a3c',.36);
  shape(ctx,front,paintGradient(ctx,13,51,70,84,[p.facade,p.facade,p.side]),'#604d3e',.42);
  surfaceMaterial(ctx,front,materials?.[p.tile?'plaster':'timber'],1.95,1.12,.85);
  surfaceMaterial(ctx,side,materials?.[p.tile?'plaster':'timber'],.72,1.1,.74);
  const underEave=[[13,50.6],[73,44.9],[73,52],[13,58]];
  shape(ctx,underEave,paintGradient(ctx,16,47,16,59,['#3d2d246d','#3d2d2400']));
  noise(ctx,front,316,179,'#71584145','#fff0bf5e');
  noise(ctx,side,731,79,'#533f3348','#e9d1a43b');
  if(!p.tile){
    for(let x=15;x<74;x+=2.07)line(ctx,[[x,50.9-(x-15)*.095],[x,86.8-(x-15)*.078]],'#795c455e',.14);
  }else{
    for(let i=0;i<5;i++)line(ctx,[[13,74+i*2.75],[72.8,69.2+i*2.75]],'#8c695144',.14);
  }
  frontBoard(ctx,[[13,52],[73,46.6],[73,49.6],[13,55.1]],p);
  frontBoard(ctx,[[13,83.8],[73,78.8],[73,82.8],[13,87.6]],p);
  frontBoard(ctx,[[73,78.8],[88,72.6],[88,75.8],[73,82.8]],p);
  for(const x of [13.9,33,57.8,71.7]){
    const y=50.45-(x-14)*.093;
    frontBoard(ctx,[[x-.7,y],[x+.7,y-.18],[x+.7,y+36.4],[x-.65,y+36.5]],p);
  }
  regionalFace(ctx,region);
  const sill=82.3, lintel=sill-doorHeight;
  const door=[[36.8,lintel+.8],[53.5,lintel-.65],[53.5,sill-.55],[36.8,sill+.9]];
  shape(ctx,door,paintGradient(ctx,38,lintel,59,sill,['#624433','#462d23','#39251e']),'#513224',.9);
  surfaceMaterial(ctx,door,materials?.timber,.91,1.1,.38);
  line(ctx,[[36.8,sill+.9],[36.8,lintel+.8],[53.5,lintel-.65],[53.5,sill-.55]],'#d8a878',.6);
  line(ctx,[[45.1,lintel+.13],[45.1,sill+.15]],'#39281f',.48);
  if(stage>2){
    for(const x of [38.3,46.15]){
      shape(ctx,[[x,lintel+3],[x+5.4,lintel+2.49],[x+5.4,lintel+doorHeight*.53],[x,lintel+doorHeight*.55]],p.shade,'#a77953',.20);
      shape(ctx,[[x,lintel+doorHeight*.62],[x+5.4,lintel+doorHeight*.60],[x+5.4,sill-2],[x,sill-1.63]],p.shade,'#a77953',.20);
    }
    ellipse(ctx,44.2,sill-doorHeight*.42,.33,.47,'#f4c47e');
    ellipse(ctx,46.1,sill-doorHeight*.42,.33,.47,'#efb672');
  }
  panelWindow(ctx,p,23,73,1.1);
  panelWindow(ctx,p,64.4,69.5,.98);
  frontBoard(ctx,[[78,59.5],[84.8,62],[84.8,68.5],[78,67]],p);
  line(ctx,[[80.7,60.5],[80.7,67.5]],p.trim,.32);
  steps(ctx,p,p.wings,region);
}
function roofGeometry(ctx,p,parts,materials,region){
  const place=closedRegion(region);
  const kind=roofKindFor(place);
  const lift=place==='north-mount'||place==='highland'?7.2:place==='mekong'?-1.6:0;
  const spread=p.wings?3.4:p.tile?1.8:0;
  const ridgeLeft=[38,22-lift], ridgeRight=[70,17-lift];
  const frontLeft=[8.5-spread,48], frontRight=[74+spread*.55,40.7], rightSide=[93+spread*.45,49];
  const sideBottom=[74+spread*.35,58];
  const main=[ridgeLeft,ridgeRight,frontRight,frontLeft];
  const side=[ridgeRight,rightSide,sideBottom,frontRight];
  if(parts&2){
    paintCourses(ctx,ridgeRight,rightSide,sideBottom,frontRight,kind);
    surfaceMaterial(ctx,side,roofMaterial(materials,kind),.95,1.1,.35);
  }else{
    line(ctx,[ridgeRight,rightSide,sideBottom,frontRight],p.trim,.76);
  }
  shape(ctx,main,'#c4a3841c');
  for(let i=0;i<14;i++){
    const t=i/13;
    const a=between(ridgeLeft,ridgeRight,t),b=between(frontLeft,frontRight,t);
    line(ctx,[a,b],p.timber,.58);
    if(i%3===0)line(ctx,[a,b],p.trim,.21);
  }
  for(const [section,a,b] of [[1,0,.5],[2,.5,1]]){
    if(!(parts&section))continue;
    const roofTop1=between(ridgeLeft,ridgeRight,a),roofTop2=between(ridgeLeft,ridgeRight,b);
    const roofEdge1=between(frontLeft,frontRight,a),roofEdge2=between(frontLeft,frontRight,b);
    paintCourses(ctx,roofTop1,roofTop2,roofEdge2,roofEdge1,kind);
    const built=[roofTop1,roofTop2,roofEdge2,roofEdge1];
    surfaceMaterial(ctx,built,roofMaterial(materials,kind),1.04,1.33,.28);
    noise(ctx,built,369+section,40,'#482a2528','#ffe4ba28');
  }
  if(kind==='yinyang'&&(parts&1)){
    for(let i=0;i<16;i++){
      const point=between(frontLeft,frontRight,(i+.5)/16);
      const up=i%2===0;
      shape(ctx,[[point[0]-1.15,point[1]],[point[0],point[1]+(up?1.7:-.45)],[point[0]+1.15,point[1]]],up?'#c56d49':'#6e382c',courseInk,.14);
    }
  }
  line(ctx,[ridgeLeft,ridgeRight],parts&4?p.ridge:p.timber,parts&4?1.87:.63);
  if(parts&4)line(ctx,[[ridgeLeft[0],ridgeLeft[1]-.57],[ridgeRight[0],ridgeRight[1]-.57]],p.stripe,.42);
  if(p.wings&&(parts&4)){
    line(ctx,[[33.6,22.35-lift],[37.9,21.89-lift],[39.1,19.4-lift],[40.3,20.18-lift]],p.ridge,.83);
    line(ctx,[[67.8,16.9-lift],[71.6,16.4-lift],[72.8,13.35-lift],[74.3,13-lift]],p.ridge,.85);
    line(ctx,[[7.8-spread,47.9],[9.7-spread,47.32],[11.2-spread,45.35]],p.stripe,.39);
    line(ctx,[[73+spread*.55,40.86],[74.2+spread*.55,40.38],[75.2+spread*.55,38.15]],p.stripe,.37);
  }
}
function yardJar(ctx,x,y,watery){
  ellipse(ctx,x+.3,y+.55,2.3,.7,'#3f2a1e44');
  shape(ctx,[[x-1.8,y-3.2],[x+1.5,y-3.4],[x+2.1,y],[x-2.2,y+.2]],watery?'#739b91':'#c56d49',courseInk,.16);
  shape(ctx,[[x-1.4,y-2.6],[x-.2,y-2.8],[x-.3,y-.4],[x-1.6,y-.2]],watery?'#d5e6e1':'#e7c4a4');
  shape(ctx,[[x+.1,y-2.6],[x+1.3,y-2.5],[x+1.6,y-.2],[x+.3,y-.3]],watery?'#3e5c56':'#6e382c');
  ellipse(ctx,x,y-3.3,1.5,.45,watery?'#3e5c56':'#6e382c');
}
function porchRoof(ctx,porch,p,kind){
  paintCourses(ctx,porch[0],porch[1],porch[2],porch[3],kind);
  line(ctx,[porch[3],porch[2]],p.trim,.36);
}
function veranda(ctx,p,stage,region){
  const place=closedRegion(region);
  const kind=roofKindFor(place);
  if(place==='north-mount'){
    porchRoof(ctx,[[30,64],[58,60.5],[61,65],[32,69]],p,kind);
  }else if(p.garden){
    const porch=[[12,63],[72.3,56.4],[79.6,63.4],[16,74.5]];
    porchRoof(ctx,porch,p,kind);
    for(const [x,y] of [[16,73],[35.4,69.5],[57.3,65.5],[79.5,62.04]]){
      frontBoard(ctx,[[x-.47,y],[x+.54,y],[x+.54,y+15.3],[x-.48,y+15.3]],p);
      if(p.wings){
        shape(ctx,[[x-.81,y+12.8],[x+.82,y+12.52],[x+1.04,y+15.1],[x-.96,y+15.49]],'#b79b7c','#8b6e52',.21);
        line(ctx,[[x-.61,y+.81],[x+.67,y+.57]],'#dfba75',.43);
      }
    }
  }
  if(place==='foothill'){
    shape(ctx,[[14,78],[32,76],[34,84],[14,86]],'#c4a07a',courseInk,.18);
    shape(ctx,[[60,74],[86,76],[84,84],[58,82]],'#8d6844',courseInk,.18);
    for(const x of [18,26,64,72]){
      shape(ctx,[[x-2.2,86],[x+2.2,85.4],[x+2,81.6],[x-2,82.2]],'#476a54',courseInk,.16);
      shape(ctx,[[x-1.8,83.2],[x+.6,83],[x+.4,81.4],[x-1.6,81.8]],'#b7c57a');
      shape(ctx,[[x+.4,83],[x+2,82.8],[x+1.8,81.6],[x+.5,81.8]],'#2c4a38');
    }
  }
  if(place==='central'){
    for(const yard of [[[8,90],[26,88],[28,98],[6,99]],[[70,88],[92,86],[94,98],[68,99]],[[30,95],[66,93.5],[68,99.5],[28,99.5]]]){
      shape(ctx,yard,'#9f543c',courseInk,.18);
      line(ctx,[between(yard[0],yard[3],.5),between(yard[1],yard[2],.5)],courseInk,.16);
    }
  }
  if(place==='mekong'){
    shape(ctx,[[78,90],[98,88],[100,98],[76,99]],'#739b91');
    shape(ctx,[[82,92],[96,90],[97,95],[84,96]],'#d5e6e1');
    shape(ctx,[[86,93],[98,91.5],[99,96],[88,97]],'#3e5c56');
    for(let i=0;i<4;i++)line(ctx,[[74,86+i*1.5],[96,84+i*1.3]],courseInk,.16);
  }
  if(stage>=3&&place==='delta')yardJar(ctx,96,90,false);
  if(stage>=3&&place==='mekong')yardJar(ctx,96,90,true);
  if(stage>=3&&place==='volcanic'){
    yardJar(ctx,20,91,false);
    yardJar(ctx,96,90,false);
  }
  if(p.garden&&stage>=3){
    shape(ctx,[[78,86],[94,84],[96,94],[76,96]],'#476a54','#2c4a38',.16);
    shape(ctx,[[80,88],[90,86.6],[91,90],[81,91.2]],'#b7c57a');
    shape(ctx,[[88,87],[94,86],[95,91],[89,91.4]],'#2c4a38');
  }
  if(p.wings&&stage===4){
    for(const x of [3.2,12.4])shape(ctx,[[x,80],[x+1.5,79.6],[x+1.7,97],[x,97.4]],'#6b4834',courseInk,.2);
    paintCourses(ctx,[2.2,76],[15.2,74.6],[15.6,79],[2.4,80.2],kind);
  }
  if(stage===4){
    for(const [x,y,s] of [[21,59,1.13],[63.2,53.8,1.1]])lantern(ctx,x,y,s,p,false);
    pottedBranch(ctx,15.9,85.2,.80,p.garden?'#e7b455':'#e6a087',77);
    pottedBranch(ctx,76,85.3,p.wings?1.19:.85,p.garden?'#eac460':'#e2ab8b',91);
  }
}
function manorRidge(ctx,p,materials,region){
  const kind=roofKindFor(closedRegion(region));
  const roof=[[41.6,30.2],[51.1,19.2],[65.6,17.5],[73.8,25.1],[62.3,27.7]];
  shape(ctx,[[47,29],[62.3,25.3],[68.15,29.9],[62.8,35],[46.4,37.2]],p.timber,p.edge,.35);
  shape(ctx,[[48,29.2],[62.3,26.6],[62.4,32.4],[48,35.35]],p.facade,p.trim,.24);
  for(const x of [50.2,52.1,55.2,58.4,60.5])line(ctx,[[x,29.4-(x-50)*.16],[x,34.1-(x-50)*.19]],p.timber,.32);
  paintCourses(ctx,roof[1],roof[2],roof[4],roof[0],kind);
  surfaceMaterial(ctx,roof,roofMaterial(materials,kind),1,1,.28);
  line(ctx,[[48.1,19.9],roof[1],roof[2],[67.1,15.9],[68.3,15.8]],p.ridge,.85);
  line(ctx,[roof[0],roof[4],roof[3]],p.edge,.58);
  line(ctx,[[15.5,58.1],[71.6,50.8]],p.trim,.49);
  for(let i=0;i<14;i++){
    const x=17.2+i*3.75,y=57.5-i*.45;
    line(ctx,[[x,y],[x+.67,y+.56],[x+1.3,y-.05]],'#dfb175',.19);
  }
}

export function paintHouseModel(canvas,house,stage=4,materials=null,snap=true,region){
  void snap;
  const ctx=resetCanvas(canvas,640,490);
  const p=styleOf(house);
  const place=closedRegion(region);
  const progress=Math.min(4,Math.max(0,Math.floor(Number(stage)||0)));
  const doorHeight=100*exteriorDoorHeight/constructionSize(house?.id).height;
  stageFoundation(ctx,p,progress,place);
  if(progress<2)return;
  if(progress===2){
    for(const [x,y,top] of [[29,74,48.3],[81,71,48.3],[13,87,51],[34,85,49],[57,83,47],[72,81.6,45],[88,76,55]]){
      frontBoard(ctx,[[x-.72,top],[x+.78,top-.12],[x+.68,y-.12],[x-.58,y]],p);
    }
    frontBoard(ctx,[[12.2,51],[72,44.4],[72,47.1],[12.2,53.6]],p);
    frontBoard(ctx,[[72,44.4],[88.5,55],[88.5,57.3],[72,47.1]],p);
    line(ctx,[[13,73],[34,49]],p.trim,1.04);
    line(ctx,[[57,47],[72,75]],p.trim,1.04);
    roofGeometry(ctx,p,0,null,place);
    return;
  }
  houseFacing(ctx,p,progress,materials,doorHeight,place);
  roofGeometry(ctx,p,progress===4?7:house?.roofParts??1,materials,place);
  if(p.wings&&progress===4)manorRidge(ctx,p,materials,place);
  veranda(ctx,p,progress,place);
}


// Yard slots are in world meters relative to the façade, independent of the
// house sprite's padding. The porch approach stays clear in all four plans.
const yardSlots=[[-.43,.95],[.43,.95],[-.41,2.18],[.41,2.18],[-.50,3.42],[.50,3.42]];
export function yardObjects(model,decor={}){
  return Object.entries(decor).flatMap(([slot,kind])=>{
    const position=yardSlots[Number(slot)];
    if(!position||!['lantern','apricot','table'].includes(kind))return [];
    const [offset,meters]=position;
    const x=model.left+model.width*(.5+offset),y=model.foot+groundMeters(meters);
    const radius=horizontalMeters(kind==='table'?.65:kind==='apricot'?.28:.18);
    return [{kind,x,y,footprint:rectangle(x-radius,y-.64,x+radius,y+.63)}];
  });
}
export function yardProps(objects,kit,region){
  const outdoor=styleOf({id:'rural'});
  return objects.map(({kind,x,y})=>{
    const {canvas,ctx}=depthCanvas(x-3,y-6.8,6,8.1,y);
    if(kind==='apricot'){
      ellipse(ctx,x+.32,y+.1,1.24,.36,'#42513e65');
      if(!drawEnvironmentObject(ctx,kit,'mai',x,y,2.25,false,region))pottedBranch(ctx,x,y,.53,'#f5bd5b',71);
    }else if(kind==='table'){
      ctx.translate(x-52.8*.12,y-61.9*.12);ctx.scale(.12,.12);
      teaTable(ctx,outdoor,2);
    }else{
      ellipse(ctx,x+.35,y+.14,.7,.22,'#44312471');
      line(ctx,[[x,y],[x-.055,y-4.9],[x+.93,y-4.88]],'#624c35',.21);
      line(ctx,[[x+.02,y-.15],[x+.06,y-4.82]],'#ba9266',.09);
      lantern(ctx,x+.87,y-4.08,.65,outdoor,true);
      canvas.dataset.lights=JSON.stringify([[x+.87,y-4.08,2.4,.65]]);
    }
    return canvas;
  });
}
