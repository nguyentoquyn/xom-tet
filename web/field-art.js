// Replaces paintRiceQuilt and the crop half of paintLandUse — the full-width paddy stripes, the five rice blocks, and the terrace contour strokes — with ground-perspective parcels, stepped terraces, and soil beds. Export: paintCultivation(ctx, random, scene, data).

import {streamAt} from './district-layouts.js';

const water='#739B91', waterLit='#b7d4cb', waterShade='#4e756c';
const jade='#476A54', jadeLit='#6e9470', jadeShade='#2c4a38';
const bund='#C6A36A', bundLit='#E6D2A4', bundShade='#8C6840';
const gold='#E3B449', goldLit='#f3d78a', goldShade='#b8892e';
const tones=[
  {base:water, lit:waterLit, shade:waterShade, row:'#e7f3ee', wet:true},
  {base:jade, lit:jadeLit, shade:jadeShade, row:'#d5e4b0', wet:false},
  {base:gold, lit:goldLit, shade:goldShade, row:'#f8e7b0', wet:false}
];
const crops={
  tea:{color:jade, count:4, width:.22, fruit:null},
  coffee:{color:jade, count:3, width:.2, fruit:'#a24333'},
  orchard:{color:jade, count:3, width:.2, fruit:gold},
  garlic:{color:jadeLit, count:5, width:.11, fruit:'tick'}
};

function horizonAt(scene,x){
  const line=scene.districtLine;
  if(!line?.length)return 38;
  if(x<=line[0][0])return line[0][1];
  const last=line[line.length-1];
  if(x>=last[0])return last[1];
  let i=1;
  while(i<line.length&&line[i][0]<x)i++;
  const [x0,y0]=line[i-1],[x1,y1]=line[i];
  const t=(x-x0)/(x1-x0||1);
  return y0+(y1-y0)*t;
}
function place(scene,sway,u,v){
  const depth=Math.pow(Math.max(0,Math.min(1,v)),1.35);
  const pinch=.36+.64*Math.max(0,Math.min(1,v));
  const x=Math.max(-1,Math.min(101,50+(u-.5)*100*pinch+sway*2.4*v));
  const y0=horizonAt(scene,Math.max(0,Math.min(100,x)));
  return [x,y0+1.05+(98.5-y0)*depth];
}
function cell(scene,sway,u0,u1,v0,v1){
  return [place(scene,sway,u0,v0),place(scene,sway,u1,v0),place(scene,sway,u1,v1),place(scene,sway,u0,v1)];
}
function mix(a,b,t){
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}
function at(quad,u,v){
  return mix(mix(quad[0],quad[1],u),mix(quad[3],quad[2],u),v);
}
function fill(ctx,pts,color){
  ctx.beginPath();
  pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
}
function centroid(pts){
  return [pts.reduce((s,p)=>s+p[0],0)/pts.length,pts.reduce((s,p)=>s+p[1],0)/pts.length];
}
function shrink(pts,dist){
  const c=centroid(pts);
  return pts.map(([x,y])=>{
    const dx=c[0]-x,dy=c[1]-y,len=Math.hypot(dx,dy)||1,m=Math.min(dist,len*.46);
    return [x+dx/len*m,y+dy/len*m];
  });
}
function span(quad){
  const xs=quad.map(p=>p[0]),ys=quad.map(p=>p[1]);
  return {w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};
}
function holds(quad){
  const box=span(quad);
  return box.w>1.35&&box.h>.45;
}
function toneFor(scene,index){
  const seed=Number(scene.seed)||0,district=Number(scene.district)||0;
  return tones[Math.abs(seed+district*2+index)%3];
}
function foreground(quad){
  return (quad[2][1]+quad[3][1])*.5>=74;
}
function sign(p,a,b){
  return (p[0]-b[0])*(a[1]-b[1])-(a[0]-b[0])*(p[1]-b[1]);
}
function pointInTri(p,a,b,c){
  const d1=sign(p,a,b),d2=sign(p,b,c),d3=sign(p,c,a);
  const neg=d1<0||d2<0||d3<0,pos=d1>0||d2>0||d3>0;
  return !(neg&&pos);
}
function pointInQuad(p,quad){
  return pointInTri(p,quad[0],quad[1],quad[2])||pointInTri(p,quad[0],quad[2],quad[3]);
}
function pointInPoly(x,y,poly){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
}
function distToSeg(x,y,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
  const t=len===0?0:Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/len));
  return Math.hypot(x-(a[0]+dx*t),y-(a[1]+dy*t));
}
function paths(scene){
  const list=[];
  if(scene.walkways?.length>1)list.push(scene.walkways);
  if(scene.layout?.roadside?.length>1)list.push(scene.layout.roadside);
  const gate=scene.layout?.marketSquare?.behindGate;
  if(gate?.length>1)list.push(gate);
  return list;
}
function nearPath(scene,x,y){
  for(const path of paths(scene)){
    for(let i=1;i<path.length;i++){
      if(distToSeg(x,y,path[i-1],path[i])<=1.6)return true;
    }
  }
  return false;
}
function pathCrosses(scene,quad){
  for(const path of paths(scene)){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      const steps=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.2));
      for(let s=0;s<=steps;s++){
        const t=s/steps;
        if(pointInQuad([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],quad))return true;
      }
    }
  }
  return false;
}
function inCourt(scene,x,y){
  const outline=scene.court?.outline;
  if(!outline?.length)return false;
  if(pointInPoly(x,y,outline))return true;
  for(let i=0;i<outline.length;i++){
    if(distToSeg(x,y,outline[i],outline[(i+1)%outline.length])<=.9)return true;
  }
  const entrance=scene.court?.entrance;
  return Boolean(entrance&&Math.hypot(x-entrance[0],y-entrance[1])<=1.6);
}
function inBuilding(scene,x,y){
  for(const b of scene.buildings||[]){
    if(!b.w)continue;
    const left=b.x-b.w*.5,right=b.x+b.w*.5;
    const top=b.y-Math.max(1.8,b.w*.55),bottom=b.y+1.5;
    if(x>=left&&x<=right&&y>=top&&y<=bottom)return true;
  }
  return false;
}
function inStream(scene,x,y){
  const stream=scene.layout?.stream;
  if(!stream||y<33)return false;
  const half=stream.width*.5*Math.max(.17,Math.min(1,(y-33)/18))+1.15;
  return Math.abs(x-streamAt(stream,y))<half;
}
function inPlaza(scene,x,y){
  const plaza=scene.layout?.marketSquare?.plaza;
  return Boolean(plaza&&pointInPoly(x,y,plaza));
}
function blockedPoint(scene,x,y){
  return inCourt(scene,x,y)||inBuilding(scene,x,y)||nearPath(scene,x,y)||inStream(scene,x,y)||inPlaza(scene,x,y);
}
function samples(quad){
  const pts=[];
  for(let row=0;row<=2;row++)for(let col=0;col<=2;col++)pts.push(at(quad,col/2,row/2));
  return pts;
}
function blocked(scene,quad){
  if(samples(quad).some(([x,y])=>blockedPoint(scene,x,y)))return true;
  if(pathCrosses(scene,quad))return true;
  const outline=scene.court?.outline;
  if(outline?.some(p=>pointInQuad(p,quad)))return true;
  if(outline){
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length];
      const steps=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.1));
      for(let s=0;s<=steps;s++){
        const t=s/steps,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
        if(pointInQuad(p,quad))return true;
      }
    }
  }
  const entrance=scene.court?.entrance;
  if(entrance&&pointInQuad(entrance,quad))return true;
  if((scene.buildings||[]).some(b=>{
    if(!b.w)return pointInQuad([b.x,b.y],quad);
    const left=b.x-b.w*.5,right=b.x+b.w*.5,top=b.y-Math.max(1.8,b.w*.55),bottom=b.y+1.5;
    return [[left,top],[right,top],[right,bottom],[left,bottom],[b.x,b.y]].some(p=>pointInQuad(p,quad));
  }))return true;
  const plaza=scene.layout?.marketSquare?.plaza;
  if(plaza?.some(p=>pointInQuad(p,quad)))return true;
  const stream=scene.layout?.stream;
  if(stream){
    for(let y=34;y<=100;y+=1.5){
      const x=streamAt(stream,y);
      const half=stream.width*.5*Math.max(.17,Math.min(1,(y-33)/18))+1.05;
      if(pointInQuad([x,y],quad)||pointInQuad([x-half,y],quad)||pointInQuad([x+half,y],quad))return true;
    }
  }
  return false;
}
function paintRows(ctx,quad,color,count,width){
  ctx.save();
  ctx.beginPath();
  quad.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.lineCap='round';
  for(let i=0;i<count;i++){
    const v=(i+.5)/count;
    const a=at(quad,.08,v),b=at(quad,.92,v);
    ctx.beginPath();
    ctx.moveTo(a[0],a[1]);
    ctx.lineTo(b[0],b[1]);
    ctx.stroke();
  }
  ctx.restore();
}
function paintReflection(ctx,quad,tone){
  const band=[at(quad,.08,.6),at(quad,.92,.6),at(quad,.88,.9),at(quad,.12,.9)];
  ctx.save();
  ctx.globalAlpha=tone.wet?0.5:0.3;
  fill(ctx,band,tone.lit);
  ctx.restore();
}
function paintSurface(ctx,quad,tone,near){
  fill(ctx,quad,tone.base);
  fill(ctx,[quad[0],at(quad,.64,0),at(quad,.36,1),quad[3]],tone.lit);
  fill(ctx,[at(quad,.52,0),quad[1],quad[2],at(quad,.7,1)],tone.shade);
  if(!near)return;
  paintReflection(ctx,quad,tone);
  paintRows(ctx,quad,tone.row,tone.wet?5:6,tone.wet?0.28:0.34);
}
function paintBundRing(ctx,quad,inset){
  const field=shrink(quad,inset);
  const ring=(outer,color)=>{
    ctx.beginPath();
    outer.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();
    if(!holds(field)){ctx.fillStyle=color;ctx.fill();return;}
    for(let i=field.length-1;i>=0;i--){
      const [x,y]=field[i];
      i===field.length-1?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill('evenodd');
  };
  ring(quad,bundShade);
  ring(shrink(quad,inset*.42),bund);
  ctx.beginPath();
  shrink(quad,inset*.2).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.strokeStyle=bundLit;
  ctx.lineWidth=.16;
  ctx.stroke();
}
function paintPlot(ctx,quad,tone,near,inset,ringsOnly){
  if(ringsOnly){
    paintBundRing(ctx,quad,inset);
    return;
  }
  fill(ctx,quad,bundShade);
  const berm=shrink(quad,inset*.42);
  fill(ctx,berm,bund);
  fill(ctx,[at(berm,0,0),at(berm,.7,0),at(berm,.4,.46),at(berm,0,.5)],bundLit);
  const field=shrink(quad,inset);
  if(holds(field))paintSurface(ctx,field,tone,near);
}
function jitter(scene,n){
  const s=(Number(scene.seed)||1)+n*17+(Number(scene.district)||0)*3;
  return [(((s*13)%17)/17-.5)*.016,(((s*7)%13)/13-.5)*.012];
}
function shifted(scene,sway,u0,u1,v0,v1,n){
  const [du,dv]=jitter(scene,n);
  const lo=Math.max(.012,u0+du),hi=Math.min(.988,u1+du);
  const top=Math.max(.02,v0+dv),bot=Math.min(.985,v1+dv);
  if(hi-lo<.03||bot-top<.018)return cell(scene,sway,u0,u1,v0,v1);
  return cell(scene,sway,lo,hi,top,bot);
}
function paintRiceParcels(ctx,scene,sway,band,ringsOnly){
  const [vStart,vEnd,cols]=band;
  let index=0;
  const rows=band[3]||1;
  for(let r=0;r<rows;r++){
    const v0=vStart+(vEnd-vStart)*r/rows;
    const v1=vStart+(vEnd-vStart)*(r+1)/rows;
    for(let c=0;c<cols;c++){
      const padU=.01,padV=.012;
      const u0=c/cols+padU,u1=(c+1)/cols-padU;
      const quad=shifted(scene,sway,u0,u1,v0+padV,v1-padV,index);
      index++;
      if(!holds(quad)||blocked(scene,quad))continue;
      paintPlot(ctx,quad,toneFor(scene,index),foreground(quad),1,ringsOnly);
    }
  }
}
function paintTerraces(ctx,scene,sway){
  const flights=[[.03,.21],[.23,.40],[.60,.78],[.80,.97]];
  const steps=6;
  let index=0;
  for(const [u0,u1] of flights){
    for(let i=0;i<steps;i++){
      const v0=.04+i/steps*.92;
      const vFront=.04+(i+.7)/steps*.92;
      const vToe=.04+(i+1)/steps*.92;
      const tread=cell(scene,sway,u0,u1,v0,vFront);
      const face=cell(scene,sway,u0-.012,u1+.012,vFront,vToe);
      index++;
      if(!holds(tread)||blocked(scene,tread)||blocked(scene,face))continue;
      fill(ctx,face,bundShade);
      const wall=shrink(face,.22);
      if(holds(wall))fill(ctx,wall,bund);
      fill(ctx,[face[0],face[1],at(face,.82,.38),at(face,.18,.38)],bundLit);
      paintPlot(ctx,tread,toneFor(scene,index),foreground(tread),.48);
    }
  }
}
function paintDots(ctx,quad,color,count){
  for(let i=0;i<count;i++){
    const p=at(quad,.16+(i+.5)/count*.68,.4+(i%2)*.24);
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.ellipse(p[0],p[1],.36,.15,0,0,Math.PI*2);
    ctx.fill();
  }
}
function paintTicks(ctx,quad,color){
  ctx.save();
  ctx.beginPath();
  quad.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle=color;
  ctx.lineWidth=.1;
  ctx.lineCap='round';
  for(let n=0;n<8;n++){
    const p=at(quad,(n+.5)/8,.64);
    ctx.beginPath();
    ctx.moveTo(p[0],p[1]);
    ctx.lineTo(p[0]+.05,p[1]-.72);
    ctx.stroke();
  }
  ctx.restore();
}
function paintBed(ctx,quad,flora,near){
  const crop=crops[flora]||crops.orchard;
  fill(ctx,quad,bundShade);
  const berm=shrink(quad,.3);
  fill(ctx,berm,bund);
  fill(ctx,[at(berm,0,0),at(berm,1,0),at(berm,.8,.36),at(berm,.14,.32)],bundLit);
  const soil=shrink(quad,.68);
  if(!holds(soil))return;
  fill(ctx,soil,flora==='coffee'?'#a68448':bund);
  fill(ctx,[at(soil,.42,.1),soil[1],soil[2],at(soil,.64,1)],flora==='coffee'?'#8C6840':bundShade);
  fill(ctx,[soil[0],at(soil,.58,0),at(soil,.28,.55),at(soil,0,.48)],bundLit);
  paintRows(ctx,soil,crop.color,crop.count,crop.width);
  if(crop.fruit==='tick'){
    if(near)paintTicks(ctx,soil,crop.color);
  }else if(crop.fruit)paintDots(ctx,soil,crop.fruit,4);
}
function paintBedPaths(ctx,scene,sway,zones,rows,columns){
  for(const [v0,v1] of zones){
    for(let i=1;i<columns.length;i++){
      const gapU0=columns[i-1][1],gapU1=columns[i][0];
      if(gapU1-gapU0>.12)continue;
      const spine=cell(scene,sway,gapU0+.004,gapU1-.004,v0,v1);
      if(blocked(scene,spine))continue;
      fill(ctx,spine,bundShade);
      fill(ctx,shrink(spine,.18),bund);
    }
    for(let r=1;r<rows;r++){
      const v=v0+(v1-v0)*r/rows;
      for(const [u0,u1] of columns){
        const gap=cell(scene,sway,u0,u1,v-.012,v+.012);
        if(blocked(scene,gap))continue;
        fill(ctx,gap,bundShade);
        fill(ctx,shrink(gap,.16),bundLit);
      }
    }
  }
}
function paintBeds(ctx,scene,sway,flora,waterEdge){
  const zones=waterEdge?[[.42,.60]]:[[.06,.38],[.72,.97]];
  const rows=waterEdge?2:3;
  const columns=waterEdge?[[.04,.26],[.30,.46],[.74,.96]]:[[.04,.45],[.55,.96]];
  paintBedPaths(ctx,scene,sway,zones,rows,columns);
  for(const [v0,v1] of zones){
    for(let r=0;r<rows;r++){
      const a=v0+(v1-v0)*r/rows+.014;
      const b=v0+(v1-v0)*(r+1)/rows-.014;
      for(const [u0,u1] of columns){
        const quad=cell(scene,sway,u0,u1,a,b);
        if(!holds(quad)||blocked(scene,quad))continue;
        paintBed(ctx,quad,flora,foreground(quad));
      }
    }
  }
}

export function cultivationKind(data,features){
  if(!data)return {kind:'none',bunds:false,quilt:false};
  const [nature,,,,,flora]=data;
  const feature=features&&typeof features==='object'?features.features:features;
  const mekong=nature==='river'&&flora==='palm';
  const rice=!mekong&&(nature==='fields'||flora==='rice');
  const terrace=feature==='terraces'||feature==='ring'||nature==='peaks';
  const beds=flora==='tea'||flora==='coffee'||flora==='orchard'||flora==='garlic';
  const kind=mekong?'mekong-garden':rice?'rice-parcels':terrace?'terraces':beds?'beds':'open-ground';
  const bunds=kind==='rice-parcels'||kind==='mekong-garden'||kind==='terraces'||kind==='beds';
  return {kind,bunds,quilt:false};
}
export function paintCultivation(ctx,random,scene,data,options){
  if(!ctx||!scene||!data)return;
  const [, ,,,, ,flora]=data;
  const kind=cultivationKind(data,scene.layout?.features).kind;
  const ringsOnly=options?.ringsOnly===true;
  const sway=(typeof random==='function'?random():.5)-.5;
  ctx.save();
  ctx.globalAlpha=1;
  ctx.lineJoin='round';
  ctx.lineCap='round';
  if(kind==='mekong-garden'){
    paintRiceParcels(ctx,scene,sway,[.04,.22,5,1],ringsOnly);
    if(!ringsOnly)paintBeds(ctx,scene,sway,'orchard',true);
  }else if(kind==='rice-parcels')paintRiceParcels(ctx,scene,sway,[.03,.98,10,8],ringsOnly);
  else if(!ringsOnly&&kind==='terraces')paintTerraces(ctx,scene,sway);
  else if(!ringsOnly&&kind==='beds')paintBeds(ctx,scene,sway,flora,false);
  ctx.restore();
}
