import {laneY} from './district-layouts.js';
import {paintCultivation} from './field-art.js';
import {paintGouacheProp} from './village-gouache.js';
import {groundMeters,laneMeters,screenAspect} from './world-scale.js';
import {yardMarkPoints} from './resident-recall.js';

// Paintings for the Quảng Ngãi rice hamlet only. The 2×2 palette snap
// and the nearest terrain filter stay on every other scene.
const files={
  rice:'/hamlet/rice.webp',dirt:'/hamlet/dirt.webp',brick:'/hamlet/brick.webp',
  cottage:'/hamlet/cottage.webp',coastal:'/hamlet/coastal.webp',stall:'/hamlet/stall.webp',
  mai:'/hamlet/mai.webp',rack:'/hamlet/rack.webp',hen:'/hamlet/hen.webp',
  jar:'/hamlet/jar.webp',pot:'/hamlet/pot.webp'
};
// Door column measured on the painting. Collision still uses doorOffsets.
const imageDoor={coastal:0.72,cottage:0.72,stall:0.5};
let images=null,ready=false,started=false;
const waiters=[];

export function isPaintedHamlet(scene){
  return Boolean(scene?.court&&scene.id==='51-plain-0'&&!scene.tourism);
}
export function hamletReady(){return ready;}
export function hamletImages(){return images;}

export function whenHamletReady(fn){
  if(ready)fn();
  else waiters.push(fn);
}

export function loadHamlet(){
  if(started||typeof Image==='undefined')return;
  started=true;
  images={};
  const keys=Object.keys(files);
  let pending=keys.length,failed=false;
  const settle=()=>{
    if(--pending>0)return;
    if(failed)return;
    ready=true;
    for(const fn of waiters.splice(0))fn();
  };
  for(const key of keys){
    const img=new Image();
    img.onload=()=>{images[key]=img;settle();};
    img.onerror=()=>{failed=true;settle();};
    img.src=files[key];
  }
}

export function spriteCenter(doorX,doorFraction,drawW,flip){
  const f=flip?1-doorFraction:doorFraction;
  return doorX-(f-.5)*drawW;
}

function isPalm(item){
  return item.kind==='tree'||item.kind==='mango'||item.kind==='palms'||item.kind==='bamboo';
}
function plateKey(item){
  if(isPalm(item))return null;
  if(item.kind==='garden')return 'pot';
  const type=item.type||item.kind;
  if(type==='coastal-house')return 'coastal';
  if(item.kind==='drying-rack')return 'rack';
  if(type==='cottage'||type==='stall'||type==='mai'||type==='hen'||type==='jar'||type==='pot')return type;
  return null;
}
function platePlace(item){
  const key=plateKey(item);
  const image=key&&images?.[key];
  const span=isPalm(item)?(item.size||item.w):item.w;
  if(!image||!(span>0))return null;
  const fitted=key==='mai'||key==='hen'||key==='jar'||key==='pot'||key==='rack'||isPalm(item);
  const drawW=isPalm(item)?span*.85:item.kind==='garden'?span*.5:fitted?span:span*1.02;
  const drawH=drawW*(image.height/image.width)*screenAspect;
  const flip=isPalm(item)?Math.round(item.x)%2===0:key==='rack'?item.x>53:Boolean(item.flip);
  const door=imageDoor[key];
  const cx=door==null?item.x:spriteCenter(item.doorX??item.x,door,drawW,flip);
  return {key,image,drawW,drawH,flip,cx,foot:item.y};
}
function drawPlate(ctx,place){
  ctx.save();
  ctx.translate(place.cx,place.foot);
  if(place.flip)ctx.scale(-1,1);
  ctx.drawImage(place.image,-place.drawW/2,-place.drawH,place.drawW,place.drawH);
  ctx.restore();
}
// Drying-court bricks. A palm whose crown would lie on them is pulled back.
// Same outline as district-art dryingCourt. The tree foot is not moved.
const courtBricks=[[39.5,78.3],[55.4,76.5],[58.6,84.6],[55.1,89.6],[40.1,90.2],[37.8,84.4]];
function inPoly(poly,x,y){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi||0.00001)+xi)hit=!hit;
  }
  return hit;
}
function onCourt(x,y){
  const margin=1.7;
  for(const [dx,dy] of [[0,0],[margin,0],[-margin,0],[0,margin*.7],[0,-margin*.7]]){
    if(inPoly(courtBricks,x+dx,y+dy))return true;
  }
  return false;
}
function clearOfCourt(x0,y0,x1,y1){
  let x=x1,y=y1;
  for(let n=0;n<10;n++){
    let hit=false;
    for(let t=.4;t<=1.001;t+=.12){
      if(onCourt(x0+(x-x0)*t,y0+(y-y0)*t)){hit=true;break;}
    }
    if(!hit)return [x,y];
    x=x0+(x-x0)*.8;
    y=y0+(y-y0)*.8;
  }
  return [x,y];
}
// Coconut in the house ramps: wood trunk, leaf crown, terracotta fruit.
// The foot stays on the tree point. No ink outline and no cast shadow.
function palmLayout(item){
  const span=item.size||item.w||4;
  const lean=Math.round(item.x)%2===0?-1:1;
  const rand=quote((Math.round(item.x*17)+Math.round(item.y*13)+4230)>>>0);
  const height=span*(2.55+rand()*.18);
  const crownX=item.x+lean*span*.2;
  const crownY=item.y-height*.8;
  const fronds=[];
  const specs=[
    [0,-.62,.08,.18,true,'#2c4638','#3d5c48'],
    [-1,-.58,.5,.24,true,'#2c4638','#3d5c48'],
    [1,-.5,.48,.24,true,'#2c4638','#3d5c48'],
    [-1,-.22,.72,.28,false,'#3d5c48','#476A54'],
    [1,-.16,.7,.28,false,'#3d5c48','#476A54'],
    [-1,.02,.88,.32,false,'#476A54','#6e8b68'],
    [1,.08,.86,.32,false,'#476A54','#6e8b68'],
    [-1,.22,.74,.3,false,'#3d5c48','#6e8b68'],
    [1,.26,.72,.3,false,'#3d5c48','#6e8b68']
  ];
  for(const [side,lift,reach,width,back,fill,edge] of specs){
    const beside=item.x>56&&item.y>84&&side<0?.62:1;
    const tipX=crownX+side*span*(reach*beside+rand()*.03);
    const tipY=crownY+span*(lift+rand()*.03);
    const [x,y]=clearOfCourt(crownX,crownY,tipX,tipY);
    fronds.push({x,y,w:span*width,back,fill,edge});
  }
  let minX=item.x-span*.28,maxX=item.x+span*.28,minY=crownY-span*.7,maxY=item.y+span*.04;
  for(const frond of fronds){
    minX=Math.min(minX,frond.x-frond.w);
    maxX=Math.max(maxX,frond.x+frond.w);
    minY=Math.min(minY,frond.y-frond.w);
    maxY=Math.max(maxY,Math.max(frond.y+frond.w,item.y));
  }
  return {span,lean,crownX,crownY,fronds,x:item.x,foot:item.y,
    left:minX-span*.08,top:minY-span*.08,width:maxX-minX+span*.16,height:maxY-minY+span*.12};
}
export function palmFrondTips(item){
  return palmLayout(item).fronds.map(frond=>({x:frond.x,y:frond.y}));
}
function palmBlade(ctx,x0,y0,x1,y1,w,fill,edge){
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1;
  let px=-dy/len,py=dx/len;
  if(px+py>0){px=-px;py=-py;}
  const mx=x0*.38+x1*.62,my=y0*.38+y1*.62+Math.min(w*.2,len*.08);
  ctx.beginPath();
  ctx.moveTo(x0+px*w*.28,y0+py*w*.28);
  ctx.quadraticCurveTo(mx+px*w*1.15,my+py*w*1.15,x1,y1);
  ctx.quadraticCurveTo(mx-px*w*1.05,my-py*w*1.05,x0-px*w*.22,y0-py*w*.22);
  ctx.closePath();
  ctx.fillStyle=fill;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x0+px*w*.05,y0+py*w*.05);
  ctx.quadraticCurveTo(mx+px*w*.55,my+py*w*.45,x1-dx*.08,y1-dy*.08);
  ctx.quadraticCurveTo(mx+px*w*.08,my+py*w*.02,x0,y0);
  ctx.fillStyle=edge;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x0,y0);
  ctx.quadraticCurveTo(mx-px*w*.08,my-py*w*.04,x1-dx*.2,y1-dy*.2);
  ctx.lineWidth=Math.max(w*.08,.04);
  ctx.strokeStyle='#2c4638';
  ctx.stroke();
}
function drawPalm(ctx,palm){
  const {span,lean,crownX,crownY,fronds,x,foot}=palm;
  for(const frond of fronds)if(frond.back)palmBlade(ctx,crownX,crownY,frond.x,frond.y,frond.w,frond.fill,frond.edge);
  const midX=(x+crownX)/2-lean*span*.04,midY=(foot+crownY)/2,neckY=crownY+span*.1;
  const ring=(y,cx,half)=>{
    ctx.beginPath();
    ctx.moveTo(cx-half,y);
    ctx.lineTo(cx+half*.4,y-span*.015);
    ctx.lineTo(cx+half,y+span*.02);
    ctx.closePath();
    ctx.fillStyle='#3e2a1e';
    ctx.fill();
  };
  ctx.beginPath();
  ctx.moveTo(x-span*.2,foot);
  ctx.quadraticCurveTo(x-span*.1,foot-span*.22,midX-span*.07,midY);
  ctx.lineTo(crownX-span*.04,neckY);
  ctx.lineTo(crownX+span*.05,neckY+span*.025);
  ctx.lineTo(midX+span*.08,midY);
  ctx.quadraticCurveTo(x+span*.11,foot-span*.18,x+span*.22,foot);
  ctx.closePath();
  ctx.fillStyle='#6B4834';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x-span*.15,foot);
  ctx.quadraticCurveTo(x-span*.06,foot-span*.16,midX-span*.035,midY);
  ctx.lineTo(crownX-span*.022,neckY+span*.008);
  ctx.lineTo(crownX-span*.002,neckY+span*.016);
  ctx.lineTo(midX-span*.004,midY);
  ctx.quadraticCurveTo(x-span*.015,foot-span*.12,x-span*.02,foot);
  ctx.closePath();
  ctx.fillStyle='#8d6849';
  ctx.fill();
  ctx.strokeStyle='#6B4834';
  ctx.lineWidth=Math.max(span*.016,.03);
  ctx.lineCap='round';
  for(let i=0;i<3;i++){
    const t=.3+i*.16;
    const bx=x-span*.12+(crownX-x)*t*.45;
    const by=foot+(neckY-foot)*t;
    ctx.beginPath();
    ctx.moveTo(bx-span*.01,by+span*.012);
    ctx.lineTo(bx+span*.012,by-span*.04);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x+span*.15,foot);
  ctx.quadraticCurveTo(x+span*.07,foot-span*.13,midX+span*.05,midY);
  ctx.lineTo(crownX+span*.034,neckY+span*.02);
  ctx.lineTo(crownX+span*.008,neckY+span*.012);
  ctx.lineTo(midX+span*.012,midY);
  ctx.quadraticCurveTo(x+span*.02,foot-span*.1,x+span*.035,foot);
  ctx.closePath();
  ctx.fillStyle='#3e2a1e';
  ctx.fill();
  ring(midY,midX,span*.055);
  ring(midY+(neckY-midY)*.55, (midX+crownX)/2,span*.04);
  for(const frond of fronds){
    if(frond.back)continue;
    const side=frond.x<crownX-span*.02?-1:1;
    palmBlade(ctx,crownX+side*span*.12,crownY+span*.03,frond.x,frond.y,frond.w,frond.fill,frond.edge);
  }
  ctx.beginPath();
  ctx.ellipse(crownX,crownY+span*.05,span*.08,span*.045,lean*.2,0,Math.PI*2);
  ctx.fillStyle='#2c4638';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(crownX-span*.04,crownY+span*.01,span*.08,span*.045,lean*.2,0,Math.PI*2);
  ctx.fillStyle='#476A54';
  ctx.fill();
  for(const [nx,ny] of [[-.1,.08],[.02,.12],[.1,.1],[lean*.04,.2]]){
    ctx.beginPath();
    ctx.ellipse(crownX+nx*span,crownY+ny*span,span*.07,span*.05,lean*.3,0,Math.PI*2);
    ctx.fillStyle='#6B4834';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(crownX+(nx-.028)*span,crownY+(ny-.03)*span,span*.032,span*.022,0,0,Math.PI*2);
    ctx.fillStyle='#9F543C';
    ctx.fill();
  }
}
function paintCodePalm(ctx,item){
  const span=item.size||item.w||4;
  paintGouacheProp(ctx,'palms',item.x,item.y,span,false,'central');
}
function builtBox(item){
  const span=item.w||4;
  if(item.kind==='gate')return {left:item.x-span*.62,top:item.y-span*1.28,width:span*1.24,height:span*1.4,foot:item.y};
  return {left:item.x-span*.58,top:item.y-span*.78,width:span*1.16,height:span*1.02,foot:item.y};
}
function drawGate(ctx,item){
  const x=item.x,y=item.y,s=item.w||4;
  const post=cx=>{
    ctx.beginPath();
    ctx.moveTo(cx-s*.09,y);
    ctx.lineTo(cx-s*.11,y-s*.92);
    ctx.lineTo(cx+s*.11,y-s*.86);
    ctx.lineTo(cx+s*.13,y);
    ctx.closePath();
    ctx.fillStyle='#6B4834';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx-s*.09,y);
    ctx.lineTo(cx-s*.11,y-s*.92);
    ctx.lineTo(cx-s*.02,y-s*.9);
    ctx.lineTo(cx,y);
    ctx.closePath();
    ctx.fillStyle='#E4C98E';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx+s*.13,y);
    ctx.lineTo(cx+s*.11,y-s*.86);
    ctx.lineTo(cx+s*.04,y-s*.88);
    ctx.lineTo(cx+s*.05,y);
    ctx.closePath();
    ctx.fillStyle='#3e2a1e';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx-s*.16,y-s*1.02);
    ctx.lineTo(cx+s*.16,y-s*1.06);
    ctx.lineTo(cx+s*.13,y-s*.84);
    ctx.lineTo(cx-s*.13,y-s*.82);
    ctx.closePath();
    ctx.fillStyle='#9F543C';
    ctx.fill();
  };
  ctx.beginPath();
  ctx.moveTo(x-s*.46,y-s*.78);
  ctx.lineTo(x+s*.46,y-s*.72);
  ctx.lineTo(x+s*.44,y-s*.5);
  ctx.lineTo(x-s*.44,y-s*.56);
  ctx.closePath();
  ctx.fillStyle='#6B4834';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x-s*.46,y-s*.78);
  ctx.lineTo(x+s*.1,y-s*.74);
  ctx.lineTo(x+s*.1,y-s*.62);
  ctx.lineTo(x-s*.44,y-s*.66);
  ctx.closePath();
  ctx.fillStyle='#8d6849';
  ctx.fill();
  post(x-s*.34);
  post(x+s*.34);
  ctx.beginPath();
  ctx.moveTo(x-s*.58,y-s*.78);
  ctx.lineTo(x-s*.04,y-s*1.22);
  ctx.lineTo(x+s*.58,y-s*.72);
  ctx.lineTo(x+s*.5,y-s*.58);
  ctx.lineTo(x-s*.02,y-s*1.04);
  ctx.lineTo(x-s*.5,y-s*.64);
  ctx.closePath();
  ctx.fillStyle='#9F543C';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x-s*.04,y-s*1.22);
  ctx.lineTo(x+s*.58,y-s*.72);
  ctx.lineTo(x+s*.5,y-s*.58);
  ctx.lineTo(x-s*.02,y-s*1.04);
  ctx.closePath();
  ctx.fillStyle='#6e382c';
  ctx.fill();
  for(let i=0;i<7;i++){
    const t=i/7;
    ctx.beginPath();
    ctx.moveTo(x-s*.5+t*s*.95,y-s*.7-Math.sin(t*Math.PI)*s*.42);
    ctx.lineTo(x-s*.46+t*s*.9,y-s*.62-Math.sin(t*Math.PI)*s*.38);
    ctx.strokeStyle='#E4C98E';
    ctx.lineWidth=s*.03;
    ctx.stroke();
  }
}
function drawPile(ctx,item){
  const x=item.x,y=item.y,s=item.w||4;
  const log=(x0,y0,x1,y1,thick)=>{
    ctx.beginPath();
    ctx.moveTo(x0,y0-thick*.35);
    ctx.lineTo(x1,y1-thick*.2);
    ctx.lineTo(x1,y1+thick*.45);
    ctx.lineTo(x0,y0+thick*.55);
    ctx.closePath();
    ctx.fillStyle='#6B4834';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x0,y0-thick*.35);
    ctx.lineTo(x1,y1-thick*.2);
    ctx.lineTo(x1,y1);
    ctx.lineTo(x0,y0+thick*.05);
    ctx.closePath();
    ctx.fillStyle='#8d6849';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x1,y1+thick*.1,thick*.42,thick*.28,.4,0,Math.PI*2);
    ctx.fillStyle='#9F543C';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x1-thick*.08,y1,thick*.16,thick*.1,0,0,Math.PI*2);
    ctx.fillStyle='#E4C98E';
    ctx.fill();
  };
  log(x-.26*s,y-.12*s,x+.14*s,y-.18*s,s*.28);
  log(x-.3*s,y-.02*s,x+.16*s,y-.08*s,s*.28);
  log(x-.24*s,y+.08*s,x+.18*s,y+.02*s,s*.28);
  log(x-.12*s,y-.16*s,x+.02*s,y+.12*s,s*.24);
}
function paintCodeBuilt(ctx,item){
  ctx.save();
  ctx.lineJoin='round';
  ctx.lineCap='round';
  if(item.kind==='gate')drawGate(ctx,item);
  else drawPile(ctx,item);
  ctx.restore();
}
export function paintHamletSprite(ctx,item){
  if(!ready)return false;
  if(isPalm(item)){paintCodePalm(ctx,item);return true;}
  if(item.kind==='gate'||item.kind==='pile'){paintCodeBuilt(ctx,item);return true;}
  const place=platePlace(item);
  if(!place)return false;
  ctx.imageSmoothingEnabled=true;
  drawPlate(ctx,place);
  return true;
}

export function hamletPropSolids(scene){
  if(!isPaintedHamlet(scene))return [];
  return hamletExtras(scene).map(item=>{
    const rx=item.w*(item.kind==='hen'?0.22:item.kind==='pot'?0.16:0.18);
    const ry=rx*.72;
    return [
      [item.x-rx,item.y-ry*.35],
      [item.x+rx,item.y-ry*.55],
      [item.x+rx*.85,item.y+ry],
      [item.x-rx*.8,item.y+ry*.8]
    ];
  });
}
export function hamletExtras(scene){
  const extras=[{kind:'hen',x:50.6,y:84.4,w:1.55},{kind:'pot',x:42.6,y:82.6,w:1.2}];
  for(const building of scene.buildings){
    if(building.kind!=='coastal-house'&&building.kind!=='cottage')continue;
    const side=building.flip?-1:1;
    extras.push({kind:'jar',x:building.doorX+side*1.15,y:building.y+1.05,w:1.35});
  }
  return extras;
}

// The finished player house uses the same painting. The canvas is the
// construction box; 46 and 88 are the existing entry and foot inside it.
export function paintHamletHome(canvas,widthPercent,heightPercent){
  const image=images?.coastal;
  if(!ready||!image||!(widthPercent>0)||!(heightPercent>0))return false;
  canvas.width=640;
  canvas.height=490;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);
  ctx.clearRect(0,0,100,100);
  ctx.imageSmoothingEnabled=true;
  // 50 matches a neighbor's width and sits between the two beds.
  const drawW=50;
  const drawH=drawW*(image.height/image.width)*(widthPercent/heightPercent)*screenAspect;
  const fraction=1-imageDoor.coastal;
  const cx=46-(fraction-.5)*drawW;
  ctx.save();
  ctx.translate(cx,88);
  ctx.scale(-1,1);
  ctx.drawImage(image,-drawW/2,-drawH,drawW,drawH);
  ctx.restore();
  return true;
}

// Stages 0–3 stay inside the construction box. The door column is x 46
// and the foot is y 88, matching the finished painting. Stage 0 is stakes
// and cord, not the old foundation slab.
export function paintHamletSite(canvas,stage,widthPercent,heightPercent){
  const level=Math.floor(Number(stage)||0);
  if(!ready||!(widthPercent>0)||!(heightPercent>0)||level>=4)return false;
  canvas.width=640;
  canvas.height=490;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);
  ctx.clearRect(0,0,100,100);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  const fill=(points,color)=>{
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
  };
  const stake=(x,y)=>{
    fill([[x-.7,y],[x+.5,y-.15],[x+.35,y-7.2],[x-.85,y-7]],'#6B4834');
    fill([[x-.7,y],[x-.15,y-.05],[x-.3,y-7.1],[x-.85,y-7]],'#8d6849');
    fill([[x-.9,y-7.3],[x+.55,y-7.45],[x+.4,y-6.5],[x-1,y-6.4]],'#E4C98E');
  };
  const cord=(a,b)=>{
    ctx.beginPath();
    ctx.moveTo(a[0],a[1]);
    ctx.lineTo(b[0],b[1]);
    ctx.strokeStyle='#8d6849';
    ctx.lineWidth=.35;
    ctx.stroke();
  };
  const corners=[[30,64],[72,60],[78,86],[34,88]];
  if(level<1){
    cord(corners[0],corners[1]);
    cord(corners[1],corners[2]);
    cord(corners[2],corners[3]);
    cord(corners[3],corners[0]);
    for(const point of corners)stake(point[0],point[1]);
    fill([[62,80],[70,79.4],[71,84.6],[63,85.2]],'#9F543C');
    fill([[63.2,80.4],[66.4,80],[66.8,84.2],[63.6,84.6]],'#6e382c');
    return true;
  }
  fill([[30,70],[40,68.4],[40,88],[36,90]],'#8a6246');
  fill([[52,67.8],[74,66],[80,84],[72,88],[52,89.4]],'#8a6246');
  const course=(x1,y1,x2,y2)=>{
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
  };
  for(let i=0;i<6;i++){
    const u=(i+.55)/6.5;
    const xL=30+(36-30)*u,yL=70+(90-70)*u;
    const xR=74+(72-74)*u,yR=66+(88-66)*u;
    const cut=(x)=>{
      const t=(x-xL)/(xR-xL||0.00001);
      return [x,yL+(yR-yL)*t];
    };
    ctx.strokeStyle=i%2?'#6e382c':'#E4C98E';
    ctx.lineWidth=.35;
    course(xL,yL,...cut(40));
    course(...cut(52),xR,yR);
  }
  fill([[40,86.2],[52,85.4],[52,89.2],[40,90]],'#c89e75');
  if(level<2)return true;
  const front=[[30,58],[40,56.2],[52,55.6],[74,53.4],[74,76.2],[52,77.6],[40,78],[30,79.2]];
  const side=[[74,53.4],[82,60],[82,84.6],[74,76.2]];
  fill(side,'#8d6849');
  fill(front,'#E4C98E');
  fill([[30,58],[40,56.2],[40,62],[30,64]],'#E4C98E');
  fill([[74,53.4],[82,60],[82,66],[74,60]],'#6B4834');
  for(const x of [32,46,62,72]){
    fill([[x-.8,level>2?48:56],[x+.7,level>2?47.4:55.4],[x+.7,78],[x-.8,79]],'#6B4834');
    fill([[x-.8,level>2?48:56],[x,level>2?47.7:55.7],[x,78.4],[x-.8,79]],'#8d6849');
  }
  fill([[40,62],[52,60.8],[52,88],[40,89.2]],'#3e2a1e');
  fill([[41.2,63.2],[46,62.6],[46,87.4],[41.2,88.2]],'#6B4834');
  if(level<3){
    ctx.beginPath();
    ctx.moveTo(28,58);
    ctx.lineTo(54,46);
    ctx.lineTo(84,54);
    ctx.strokeStyle='#6B4834';
    ctx.lineWidth=.8;
    ctx.stroke();
    return true;
  }
  fill([[28,58],[54,44],[84,54],[78,60],[54,52],[32,64]],'#9F543C');
  fill([[54,44],[84,54],[78,60],[54,52]],'#6e382c');
  for(let i=1;i<=5;i++){
    const t=i/6;
    ctx.beginPath();
    ctx.moveTo(28+(54-28)*t,58+(44-58)*t);
    ctx.lineTo(32+(54-32)*t,64+(52-64)*t);
    ctx.strokeStyle='#E4C98E';
    ctx.lineWidth=.35;
    ctx.stroke();
  }
  return true;
}

export function paintHamletTile(item){
  if(!ready||typeof document==='undefined')return null;
  if(item.kind==='gate'||item.kind==='pile'){
    const box=builtBox(item);
    const {left,top,width,height,foot}=box;
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(2,Math.ceil(width*32));
    canvas.height=Math.max(2,Math.ceil(height*18));
    canvas.className='depth-prop';
    canvas.dataset.foot=String(foot);
    canvas.dataset.prop=item.kind;
    canvas.style.cssText='left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%;z-index:'+(100+Math.round(foot));
    const ctx=canvas.getContext('2d');
    const sx=canvas.width/width,sy=canvas.height/height;
    ctx.setTransform(sx,0,0,sy,-left*sx,-top*sy);
    paintCodeBuilt(ctx,item);
    return canvas;
  }
  if(isPalm(item)){
    const span=item.size||item.w||4;
    const left=item.x-span*1.15,top=item.y-span*2.15,width=span*2.3,height=span*2.4,foot=item.y;
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(2,Math.ceil(width*32));
    canvas.height=Math.max(2,Math.ceil(height*18));
    canvas.className='depth-prop';
    canvas.dataset.foot=String(foot);
    canvas.dataset.prop='palms';
    canvas.style.cssText='left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%;z-index:'+(100+Math.round(foot));
    const ctx=canvas.getContext('2d');
    const sx=canvas.width/width,sy=canvas.height/height;
    ctx.setTransform(sx,0,0,sy,-left*sx,-top*sy);
    paintGouacheProp(ctx,'palms',item.x,item.y,span,false,'central');
    return canvas;
  }
  const place=platePlace(item);
  if(!place)return null;
  const {key,drawW,drawH,cx,foot}=place;
  const pad=.35;
  const left=cx-drawW/2-pad,top=foot-drawH-pad,width=drawW+pad*2,height=drawH+pad*2;
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(2,Math.ceil(width*32));
  canvas.height=Math.max(2,Math.ceil(height*18));
  canvas.className='depth-prop';
  canvas.dataset.foot=String(foot);
  canvas.dataset.prop=key;
  canvas.style.cssText='left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%;z-index:'+(100+Math.round(foot));
  const ctx=canvas.getContext('2d');
  const sx=canvas.width/width,sy=canvas.height/height;
  ctx.setTransform(sx,0,0,sy,-left*sx,-top*sy);
  ctx.imageSmoothingEnabled=true;
  drawPlate(ctx,place);
  return canvas;
}

function px(canvas){return [canvas.width/100,canvas.height/100];}
function trace(ctx,canvas,points){
  const [sx,sy]=px(canvas);
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x*sx,y*sy):ctx.moveTo(x*sx,y*sy));
}
function stroke(ctx,canvas,points){
  if(!points||points.length<2)return;
  const [sx,sy]=px(canvas);
  const p=points.map(([x,y])=>[x*sx,y*sy]);
  ctx.beginPath();
  ctx.moveTo(p[0][0],p[0][1]);
  if(p.length<3){
    for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);
  }else{
    for(let i=1;i<p.length-1;i++){
      const [x,y]=p[i],end=p[i+1];
      ctx.quadraticCurveTo(x,y,(x+end[0])/2,(y+end[1])/2);
    }
    ctx.lineTo(p.at(-1)[0],p.at(-1)[1]);
  }
  ctx.stroke();
}
function quote(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function inside(poly,x,y){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi||0.00001)+xi)hit=!hit;
  }
  return hit;
}
function nearLine(points,x,y,radius){
  if(!points||points.length<2)return false;
  const r2=radius*radius;
  for(let i=1;i<points.length;i++){
    const [x0,y0]=points[i-1],[x1,y1]=points[i];
    const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1;
    const t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/l2));
    const ex=x-(x0+dx*t),ey=(y-(y0+dy*t))*1.35;
    if(ex*ex+ey*ey<r2)return true;
  }
  return false;
}
function edge(ctx,canvas,a,b){
  const wobble=((a[0]*5+a[1]*3)%1-.5)*1.15;
  stroke(ctx,canvas,[a,[(a[0]+b[0])/2+wobble*.4,(a[1]+b[1])/2+wobble],b]);
}

export const hamletBeds=[
  [[21.4,59.1],[27.6,58.5],[28.2,62.4],[21.8,63.1]],
  [[34.4,58.6],[41.0,59.0],[41.6,62.9],[34.8,63.2]]
];

export function paintHamletGround(canvas,scene){
  if(!ready||!canvas?.width||!images?.rice)return;
  const ctx=canvas.getContext('2d');
  const [sx,sy]=px(canvas);
  const yard=[[19.9,57.6],[38.8,55.5],[44.9,61.8],[43.3,66.3],[21,67],[18.6,63]];
  const lane=groundMeters(laneMeters[scene.layout.main]||laneMeters.concrete);
  const [ex,ey]=scene.court.entrance;

  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.imageSmoothingEnabled=true;
  ctx.beginPath();
  scene.districtLine.forEach(([x,y],i)=>i?ctx.lineTo(x*sx,y*sy):ctx.moveTo(x*sx,y*sy));
  ctx.lineTo(canvas.width,canvas.height);
  ctx.lineTo(0,canvas.height);
  ctx.closePath();
  ctx.clip();

  const landTop=Math.min(...scene.districtLine.map(([,y])=>y))*sy;
  const cover=Math.max(canvas.width/images.rice.width,(canvas.height-landTop)/images.rice.height);
  ctx.drawImage(images.rice,(canvas.width-images.rice.width*cover)/2,landTop-6,images.rice.width*cover,images.rice.height*cover);

  ctx.save();
  ctx.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);
  ctx.globalAlpha=1;
  paintCultivation(ctx,quote((scene.seed||1289)+91),scene,['fields','#afcfb9','#8ca491','#597e5b','#a4a863','rice','tile'],{ringsOnly:true});
  ctx.restore();
  ctx.globalAlpha=1;
  ctx.lineCap='round';
  ctx.lineJoin='round';

  ctx.save();
  trace(ctx,canvas,yard);
  ctx.clip();
  const yx=yard.map(([x])=>x*sx),yy=yard.map(([,y])=>y*sy);
  const yMinX=Math.min(...yx),yMinY=Math.min(...yy),yMaxX=Math.max(...yx),yMaxY=Math.max(...yy);
  ctx.drawImage(images.dirt,yMinX-12,yMinY-12,yMaxX-yMinX+24,yMaxY-yMinY+24);
  ctx.restore();

  const worn=document.createElement('canvas');
  worn.width=canvas.width;
  worn.height=canvas.height;
  const mark=worn.getContext('2d');
  mark.lineCap='butt';
  mark.lineJoin='round';
  mark.strokeStyle='#fff';
  const road=(points,scale)=>{
    mark.lineWidth=Math.max(2,(lane*.74)*scale*sy);
    stroke(mark,canvas,points);
  };
  road(scene.walkways,1);
  road(scene.layout.roadside,.57);
  const homeX=scene.plot.x-.75,homeY=laneY(scene.walkways,homeX);
  road([[homeX-.7,homeY],[homeX-.24,scene.plot.y+5.4],[homeX,scene.plot.y+1.6]],.43);
  for(const [key,p] of Object.entries(scene.points)){
    if(scene.buildings.some(building=>building.service===key&&key!=='gather'))continue;
    const nearY=laneY(scene.walkways,p.x);
    road([[p.x-2.4,nearY+.14],[p.x-.42,nearY-((nearY-p.y)*.54)],[p.x,p.y]],.48);
  }
  road([[ex,laneY(scene.walkways,ex)],[ex,ey]],.62);
  for(const building of scene.buildings){
    if(building.kind==='pile')continue;
    const nearY=laneY(scene.walkways,building.doorX);
    const front=building.y+(building.kind==='gate'?-1:1.05);
    if(nearY<=front+1.3)continue;
    const approach=building.service&&scene.points[building.service];
    const foot=[building.doorX,front];
    road(approach?[[approach.x,laneY(scene.walkways,approach.x)],[approach.x,approach.y],foot]:[[building.doorX+.65,nearY],foot],building.service==='festival'?.57:.4);
  }
  mark.globalCompositeOperation='source-in';
  mark.drawImage(images.dirt,0,0,worn.width,worn.height);
  ctx.drawImage(worn,0,0);

  const beds=hamletBeds;
  for(const bed of beds){
    trace(ctx,canvas,bed);
    ctx.closePath();
    ctx.fillStyle='#6d7a45';
    ctx.fill();
    ctx.strokeStyle='#3e5230';
    ctx.lineWidth=Math.max(1,.12*sy);
    for(let i=1;i<=4;i++){
      const t=i/5;
      const ax=bed[0][0]+(bed[3][0]-bed[0][0])*t,ay=bed[0][1]+(bed[3][1]-bed[0][1])*t;
      const bx=bed[1][0]+(bed[2][0]-bed[1][0])*t,by=bed[1][1]+(bed[2][1]-bed[1][1])*t;
      stroke(ctx,canvas,[[ax,ay],[bx,by]]);
    }
  }

  const wear=quote((scene.seed||1289)+17);
  for(let i=0;i<6;i++){
    const py=scene.plot.y+2.7+i*.89,xx=homeX-.12-i*.069;
    const slab=[[xx-1.14,py],[xx+1.02,py-.12],[xx+1.21,py+.47],[xx-1.04,py+.6]];
    trace(ctx,canvas,slab);
    ctx.closePath();
    ctx.fillStyle=i%2?'#b98c68':'#c89e75';
    ctx.fill();
    ctx.strokeStyle='#906e53';
    ctx.lineWidth=Math.max(1,.1*sy);
    ctx.stroke();
  }
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      const xx=homeX+side*(2.45+wear()*.41),py=scene.plot.y+3+i*.7;
      ctx.beginPath();
      ctx.ellipse(xx*sx,py*sy,.45*sx,.24*sy,0,0,Math.PI*2);
      ctx.fillStyle='#4e664c74';
      ctx.fill();
    }
  }

  const court=scene.court.outline;
  ctx.save();
  trace(ctx,canvas,court);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle='#8a6246';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const xs=court.map(([x])=>x*sx),ys=court.map(([,y])=>y*sy);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const bw=13,bh=6,gap=1.4,tint=quote((scene.seed||1289)+5);
  let row=0;
  for(let y=minY-bh;y<maxY+bh;y+=bh+gap,row++){
    const shift=row%2?bw*.5:0;
    for(let x=minX-bw-shift;x<maxX+bw;x+=bw+gap){
      const n=tint();
      ctx.fillStyle=`rgb(${148+n*46|0},${70+n*30|0},${40+n*18|0})`;
      ctx.fillRect(x,y,bw,bh);
    }
  }
  ctx.restore();
  ctx.fillStyle='#6a4030';
  ctx.fillRect((ex-1.35)*sx,ey*sy,2.7*sx,.46*sy);
  paintYardDecal(ctx,sx,sy,scene.yardMark);
  ctx.restore();
}
function paintYardDecal(ctx,sx,sy,mark){
  if(!mark)return;
  const points=yardMarkPoints(mark.kind);
  if(!points.length)return;
  const p=(i)=>[points[i][0]*sx,points[i][1]*sy];
  if(mark.kind==='swept'){
    const [a,b]=[p(0),p(1)];
    ctx.beginPath();
    ctx.moveTo(a[0],a[1]);
    ctx.quadraticCurveTo((a[0]+b[0])/2,a[1]-sy*.35,b[0],b[1]);
    ctx.strokeStyle='#E4C98E';
    ctx.lineWidth=Math.max(3,.9*sy);
    ctx.stroke();
    ctx.strokeStyle='#c89e75';
    ctx.lineWidth=Math.max(2,.45*sy);
    ctx.stroke();
    return;
  }
  if(mark.kind==='mai'){
    const [x,y]=p(0);
    ctx.beginPath();
    ctx.ellipse(x,y,.85*sx,.5*sy,0,0,Math.PI*2);
    ctx.fillStyle='#9F543C';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x-sx*.35,y-sy*.55,.4*sx,.22*sy,-.5,0,Math.PI*2);
    ctx.fillStyle='#476A54';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x+sx*.2,y-sy*.62,.18*sx,.14*sy,0,0,Math.PI*2);
    ctx.fillStyle='#E3B449';
    ctx.fill();
    return;
  }
  if(mark.kind==='ruffle'){
    ctx.strokeStyle='#6e8b68';
    ctx.lineWidth=Math.max(2,.45*sy);
    for(let i=0;i<points.length;i++){
      const [x,y]=p(i);
      ctx.beginPath();
      ctx.moveTo(x-sx*.2,y+sy*.1);
      ctx.quadraticCurveTo(x+sx*.15,y-sy*.2,x+sx*.7,y-sy*.55);
      ctx.stroke();
    }
    return;
  }
  if(mark.kind==='shards'){
    ctx.fillStyle='#6e382c';
    for(let i=0;i<points.length;i++){
      const [x,y]=p(i);
      const flip=i?1:-1;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+flip*sx*.7,y+sy*.15);
      ctx.lineTo(x+flip*sx*.2,y+sy*.55);
      ctx.closePath();
      ctx.fill();
    }
  }
}
