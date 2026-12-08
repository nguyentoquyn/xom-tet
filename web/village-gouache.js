// Illustrated props for the live village. Feet stay on (x, y). One local unit
// equals `width` percent, which is `width * outdoorSpan / 100` meters. The
// 16/9 scale keeps that meter square on the percent canvas.
import {exteriorDoorHeight,outdoorSpan} from './world-scale.js';
const plasterLight='#f3dcb0', plaster='#e4c98e', plasterShade='#c4a56c';
const tile='#9f543c', tileDeep='#6e382c', tileLight='#c56d49';
const wood='#6b4834', woodLight='#8d6844', woodDeep='#3f2a1e';
const jade='#476a54', jadeDeep='#2c4a38', leaf='#7d9a55', leafLight='#b7c57a';
const gold='#e3b449', son='#a24333', ink='#3a2a22';
const water='#739b91';
const edge=.013;

let unitM=1;
function lu(meters){return meters/unitM;}
function fit(ctx,localTop,meters){ctx.scale(meters/(localTop*unitM),meters/(localTop*unitM));}

function mixer(type,x,y){
  let s=(2166136261^Math.round(x*50)^Math.imul(Math.round(y*50),16777619))>>>0;
  for(const ch of type)s=Math.imul(s^ch.codePointAt(0),16777619);
  return ()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
}

function poly(ctx,points,fill,stroke,width=.012){
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
}
function curve(ctx,points,stroke,width){
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();
}
function disc(ctx,x,y,rx,ry,fill){
  if(rx<=0||ry<=0)return;
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=fill;ctx.fill();
}
function wash(ctx,x0,y0,x1,y1,colors){
  const g=ctx.createLinearGradient(x0,y0,x1,y1);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}

function contact(ctx){
  disc(ctx,.06,.035,.46,.07,'#1d342866');
}

// Local door x is (doorOffsets fraction - 0.5) * 1.02, the same shift district-art
// uses for doorX. The fractions themselves stay where they are.
const DOOR={
  stilt:(.265-.5)*1.02,
  pavilion:(.32-.5)*1.02,
  'coastal-house':(.49-.5)*1.02,
  cottage:(.56-.5)*1.02,
  stall:(.51-.5)*1.02,
  'flower-shop':(.54-.5)*1.02,
  gate:(.5-.5)*1.02,
};

export function regionForFamily(familyKey){
  switch(familyKey){
    case 'delta-plain': return 'delta';
    case 'nw-mountain':
    case 'ne-mountain':
    case 'north-island': return 'north-mount';
    case 'north-foothills': return 'foothill';
    case 'central-mountain':
    case 'central-foothills':
    case 'central-plain':
    case 'central-island': return 'central';
    case 'highland-mountain':
    case 'highland-foothills':
    case 'highland-plain': return 'highland';
    case 'mekong-plain':
    case 'south-foothills':
    case 'south-island': return 'mekong';
    case 'volcanic-island': return 'volcanic';
    default: {
      const unexpected=familyKey;
      void unexpected;
      return 'central';
    }
  }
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

function roofKind(region){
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

function blossomKind(region){
  switch(region){
    case 'delta':
    case 'north-mount':
    case 'foothill': return 'peach';
    case 'central':
    case 'highland':
    case 'mekong':
    case 'volcanic': return 'mai';
    default: {
      const unexpected=region;
      void unexpected;
      return 'mai';
    }
  }
}

export function floraProp(flora,variant,region){
  const n=Math.abs(Math.trunc(Number(variant))||0);
  const place=closedRegion(region);
  switch(flora){
    case 'rice': return n%2===0?'bamboo':'areca';
    case 'palm': return 'palms';
    case 'pine': return 'pine';
    case 'terrace': return 'pine';
    case 'tea': return 'tea';
    case 'wood': return 'wood';
    case 'orchard': return n%2===0?'mango':'banana';
    case 'mango': return 'mango';
    case 'banana': return 'banana';
    case 'coffee': return 'coffee';
    case 'stone': return 'stone-tree';
    case 'karst': return 'karst-tree';
    case 'garlic': return 'garlic';
    case 'mai': return blossomKind(place);
    default: {
      const unexpected=flora;
      void unexpected;
      return 'wood';
    }
  }
}

function roofPalette(kind){
  switch(kind){
    case 'slate': return ['#d5d8cc','#8d9488','#5c6560','#3e4844'];
    case 'thatch': return ['#f0d48a','#e3b449','#a68448','#6e5a32'];
    case 'tin': return ['#e7f3ef','#b7d0c8',water,'#3e5c56'];
    case 'yinyang':
    case 'tile':
    case 'curved': return ['#e0a07a',tileLight,tile,tileDeep];
    default: {
      const unexpected=kind;
      void unexpected;
      return ['#e0a07a',tileLight,tile,tileDeep];
    }
  }
}
function roofPitch(kind){
  switch(kind){
    case 'slate':
    case 'thatch': return 1.32;
    case 'tin': return .78;
    case 'yinyang':
    case 'tile':
    case 'curved': return 1;
    default: {
      const unexpected=kind;
      void unexpected;
      return 1;
    }
  }
}

function roofCourses(ctx,cx,eave,w,rise,kind){
  const colors=roofPalette(kind);
  const pitch=roofPitch(kind);
  const left=cx-w*.5,right=cx+w*.5;
  const ridgeL=cx-w*.18,ridgeR=cx+w*.16;
  const ridge=eave-rise*pitch;
  const rows=kind==='tin'?6:8;
  const samples=5;
  const eaveAt=u=>{
    let y=eave;
    if(kind==='curved')y+=-.06+Math.sin(u*Math.PI)*.09;
    if(kind==='thatch'&&Math.round(u*samples)%2===0)y+=.012;
    return [left+(right-left)*u,y];
  };
  for(let i=0;i<rows;i++){
    const s0=i/rows,s1=(i+1)/rows;
    const band=[];
    for(let k=0;k<=samples;k++){
      const u=k/samples;
      const rx=ridgeL+(ridgeR-ridgeL)*u;
      const [ex,ey]=eaveAt(u);
      band.push([rx+(ex-rx)*s0,ridge+(ey-ridge)*s0]);
    }
    for(let k=samples;k>=0;k--){
      const u=k/samples;
      const rx=ridgeL+(ridgeR-ridgeL)*u;
      const [ex,ey]=eaveAt(u);
      band.push([rx+(ex-rx)*s1,ridge+(ey-ridge)*s1]);
    }
    const tone=i<2?colors[0]:i<5?colors[1+(i%2)]:colors[3];
    poly(ctx,band,tone,ink,edge);
    if(kind==='tin')curve(ctx,band.slice(0,samples+1),'#f4fffb',.008);
  }
  for(let i=0;i<4;i++){
    const s0=i/4,s1=(i+1)/4;
    const xR=right,yR=eave,xO=right+w*.14,yO=eave-rise*pitch*.18;
    const xRr=ridgeR,yRr=ridge,xOr=ridgeR+w*.08,yOr=ridge-rise*pitch*.12;
    poly(ctx,[
      [xRr+(xR-xRr)*s0,yRr+(yR-yRr)*s0],
      [xOr+(xO-xOr)*s0,yOr+(yO-yOr)*s0],
      [xOr+(xO-xOr)*s1,yOr+(yO-yOr)*s1],
      [xRr+(xR-xRr)*s1,yRr+(yR-yRr)*s1],
    ],colors[Math.min(3,i+1)],ink,edge);
  }
  if(kind==='yinyang'){
    for(let i=0;i<9;i++){
      const u=(i+.5)/9,x=left+(right-left)*u,up=i%2===0;
      poly(ctx,[[x-.035,eave],[x,eave+(up?.045:-.02)],[x+.03,eave]],up?colors[1]:colors[3],ink,.008);
    }
  }
  curve(ctx,[[ridgeL,ridge],[ridgeR,ridge]],kind==='tin'?'#e7f3ef':kind==='slate'?'#d5d8cc':'#f3d7a2',.016);
  curve(ctx,[[left,eave+.012],[right,eave+.012]],ink,.016);
}

function wallSkin(region){
  switch(region){
    case 'delta': return {base:plaster,lit:plasterLight,shade:plasterShade,side:'#b08960',stain:'#8d6844',courses:'brick'};
    case 'north-mount': return {base:'#d4d0c4',lit:'#eeeadc',shade:'#8a8e84',side:'#5c625c',stain:'#6e6a60',courses:'stone'};
    case 'foothill': return {base:plaster,lit:plasterLight,shade:plasterShade,side:'#a89068',stain:'#8d6844',courses:'none'};
    case 'central': return {base:'#efe0bc',lit:plasterLight,shade:wood,side:woodDeep,stain:'#a07848',courses:'none'};
    case 'highland': return {base:woodLight,lit:'#c4a07a',shade:woodDeep,side:'#3f2a1e',stain:'#3f2a1e',courses:'wood'};
    case 'mekong': return {base:woodLight,lit:'#d7c4a4',shade:wood,side:woodDeep,stain:'#5c4030',courses:'wood'};
    case 'volcanic': return {base:plaster,lit:plasterLight,shade:'#b08960',side:'#6a6e68',stain:'#6e382c',courses:'none'};
    default: {
      const unexpected=region;
      void unexpected;
      return {base:'#efe0bc',lit:plasterLight,shade:wood,side:woodDeep,stain:'#a07848',courses:'none'};
    }
  }
}

function brickCourses(ctx,left,right,foot){
  for(let i=0;i<4;i++){
    const y=foot-.012-i*.03;
    curve(ctx,[[left,y],[right,y]],tileDeep,.008);
    const shift=i%2?.04:0;
    for(let x=left+shift;x<right;x+=.08)curve(ctx,[[x,y],[x,y-.03]],tileDeep,.006);
  }
}
function stoneCourses(ctx,left,right,foot){
  for(let i=0;i<3;i++){
    const y=foot-.016-i*.045;
    curve(ctx,[[left,y],[right,y+(i%2?.01:-.008)]],'#3e4844',.009);
  }
}
function wallMasses(ctx,left,right,foot,top,skin,random){
  const stain=(random()-.5)*.03;
  poly(ctx,[[left,top],[right,top],[right,foot],[left,foot]],skin.base,ink,edge);
  const litR=left+(right-left)*.56;
  const span=foot-top;
  poly(ctx,[[left,top],[litR,top+.02],[litR,top+span*.62],[left,top+span*.7]],skin.lit,null);
  const shL=left+(right-left)*.74;
  poly(ctx,[[shL,top],[right,top],[right,foot],[shL+.01,foot]],skin.shade,null);
  const depth=(right-left)*.12;
  poly(ctx,[[right,top],[right+depth,top-span*.08],[right+depth,foot],[right,foot]],skin.side,null);
  const stainTop=foot-span*.16+stain;
  poly(ctx,[[left,stainTop],[right,stainTop+stain],[right,foot],[left,foot]],skin.stain,null);
  switch(skin.courses){
    case 'brick': brickCourses(ctx,left,right,foot); break;
    case 'stone': stoneCourses(ctx,left,right,foot); break;
    case 'wood':
      for(let i=0;i<4;i++)curve(ctx,[[left,foot-.03-i*.045],[right,foot-.03-i*.045]],woodDeep,.006);
      break;
    case 'none': break;
    default: {
      const unexpected=skin.courses;
      void unexpected;
    }
  }
}

function post(ctx,x,y0,y1,region){
  if(region==='highland'){
    poly(ctx,[[x-.018,y0],[x+.018,y0],[x+.014,y1],[x-.014,y1]],wood,null);
    disc(ctx,x,y1,.024,.011,woodLight);
    curve(ctx,[[x-.014,(y0+y1)*.5],[x+.014,(y0+y1)*.5]],woodDeep,.006);
    return;
  }
  if(region==='north-mount'){
    poly(ctx,[[x-.026,y0],[x+.028,y0],[x+.022,y1],[x-.02,y1]],'#8a9084',ink,edge);
    curve(ctx,[[x-.024,y0-.04],[x+.024,y0-.04]],'#3e4844',.008);
    return;
  }
  poly(ctx,[[x-.018,y0],[x+.02,y0],[x+.016,y1],[x-.016,y1]],region==='mekong'?woodLight:woodDeep,null);
  curve(ctx,[[x-.016,(y0+y1)*.5],[x+.016,(y0+y1)*.5]],woodDeep,.006);
}

function deckBoards(ctx,left,right,floor,reach){
  poly(ctx,[[left-reach,floor],[right+reach+.04,floor],[right+reach+.08,floor+.065],[left-reach+.04,floor+.07]],woodLight,ink,edge);
  for(let i=0;i<5;i++)curve(ctx,[[left-reach,floor+.012+i*.012],[right+reach+.05,floor+.01+i*.012]],woodDeep,.006);
  curve(ctx,[[left-reach,floor+.07],[right+reach+.08,floor+.065]],ink,edge);
}
function roundDeck(ctx,left,right,floor,door){
  const reachL=left-.1,reachR=right+.14;
  for(let x=reachL+.06;x<=reachR-.04;x+=(reachR-reachL)/5){
    if(Math.abs(x-door)<.08)continue;
    post(ctx,x,.03,floor,'highland');
  }
  deckBoards(ctx,reachL,reachR,floor,0);
}
function woodDeck(ctx,left,right,floor,place,door){
  for(let x=left+.04;x<=right-.02;x+=(right-left)/4){
    if(Math.abs(x-door)<.07)continue;
    post(ctx,x,.02,floor,place);
  }
  deckBoards(ctx,left,right,floor,.02);
}
function stonePlinth(ctx,left,right,floor){
  poly(ctx,[[left-.03,.02],[right+.05,.02],[right,floor],[left,floor]],'#8a9084',ink,edge);
  poly(ctx,[[left-.02,.0],[left+(right-left)*.55,-.01],[left+(right-left)*.5,floor],[left,floor]],'#eeeadc',null);
  poly(ctx,[[right-.08,floor],[right+.04,.01],[right+.05,.02],[right,floor]],'#5c625c',null);
  stoneCourses(ctx,left-.02,right+.02,.0);
}
function narrowPorch(ctx,left,right,floor){
  poly(ctx,[[left+.04,floor],[right-.02,floor],[right,floor+.05],[left+.06,floor+.05]],'#8a9084',ink,edge);
  curve(ctx,[[left+.06,floor+.05],[right,floor+.05]],ink,edge);
}
function lowPorch(ctx,left,right,floor){
  const front=Math.min(-.015,floor+.08);
  poly(ctx,[[left,floor],[right,floor],[right+.04,front],[left-.02,front]],woodLight,ink,edge);
  poly(ctx,[[right-.06,floor],[right+.04,front],[right+.02,front+.015],[right-.08,floor]],woodDeep,null);
  curve(ctx,[[left-.02,front],[right+.04,front]],ink,edge);
}
function threshold(ctx,x,foot,w){
  poly(ctx,[[x-w,foot+.012],[x+w,foot+.012],[x+w*.9,foot-.02],[x-w*.9,foot-.02]],plasterShade,ink,edge);
  poly(ctx,[[x-w,foot+.012],[x+w,foot+.012],[x+w,foot+.032],[x-w,foot+.032]],'#8d6a48',ink,edge);
}
function brickYard(ctx,door){
  poly(ctx,[[door-.28,.05],[door+.28,.045],[door+.22,-.015],[door-.22,-.012]],tile,ink,.01);
  for(let i=0;i<4;i++)curve(ctx,[[door-.24,.032-i*.014],[door+.24,.028-i*.014]],tileDeep,.006);
}
function teaRow(ctx,left,right,foot,door){
  const span=right-left;
  for(let i=0;i<4;i++){
    const x=left+.06+i*(span-.12)/3,y=foot+.012;
    if(Math.abs(x-door)<.14)continue;
    poly(ctx,[[x-.05,y],[x+.05,y],[x+.045,y-.07],[x-.045,y-.07]],jade,ink,.008);
    poly(ctx,[[x-.04,y-.05],[x+.015,y-.052],[x+.01,y-.078],[x-.038,y-.072]],leafLight,null);
    poly(ctx,[[x+.01,y-.05],[x+.045,y-.046],[x+.04,y-.07],[x+.012,y-.066]],jadeDeep,null);
  }
}
function canal(ctx){
  poly(ctx,[[-.12,.05],[.5,.04],[.52,.095],[-.08,.105]],water,null);
  poly(ctx,[[-.02,.058],[.32,.05],[.3,.078],[.0,.084]],'#d5e6e1',null);
  poly(ctx,[[.18,.055],[.48,.048],[.46,.082],[.16,.078]],'#3e5c56',null);
}
function woodColumns(ctx,left,right,foot,top,door){
  for(const x of [left+.03,door-.11,door+.11,right-.03]){
    poly(ctx,[[x-.015,foot],[x+.016,foot],[x+.012,top],[x-.014,top]],wood,ink,.008);
    poly(ctx,[[x-.012,foot],[x-.002,foot],[x-.004,top],[x-.012,top]],woodLight,null);
  }
}
function openRail(ctx,left,right,floor,door,skin){
  const rail=floor-.1;
  poly(ctx,[[left,rail],[door-.1,rail],[door-.1,floor],[left,floor]],skin.base,ink,edge);
  poly(ctx,[[left,rail],[door-.16,rail],[door-.16,rail+.04],[left,rail+.03]],skin.lit,null);
  poly(ctx,[[door+.1,rail],[right,rail],[right,floor],[door+.1,floor]],skin.shade,ink,edge);
}
function openBay(ctx,x,foot,h){
  const gap=.08;
  poly(ctx,[[x-gap-.03,foot],[x-gap,foot],[x-gap,foot-h],[x-gap-.03,foot-h]],wood,ink,.008);
  poly(ctx,[[x+gap,foot],[x+gap+.03,foot],[x+gap+.03,foot-h],[x+gap,foot-h]],woodDeep,ink,.008);
}

function lantern(ctx,x,y,s){
  curve(ctx,[[x,y-s*.7],[x,y-s*.28]],wood,.012);
  disc(ctx,x,y,s*.22,s*.28,wash(ctx,x-s,y-s,x+s,y+s,[gold,'#e07a3a',son]));
  curve(ctx,[[x-s*.16,y-s*.05],[x+s*.16,y-s*.05]],'#fff1c4',.01);
  curve(ctx,[[x,y+s*.26],[x,y+s*.48]],son,.01);
}
function jar(ctx,x,y,s){
  disc(ctx,x,y+s*.08,s*.22,s*.06,'#1d342844');
  poly(ctx,[[x-s*.2,y-s*.42],[x+s*.16,y-s*.42],[x+s*.24,y],[x-s*.26,y]],tileLight,ink,.008);
  poly(ctx,[[x-s*.16,y-s*.36],[x-.02,y-s*.38],[x-.04,y-.08],[x-s*.18,y-.06]],'#e7c4a4',null);
  poly(ctx,[[x+.02,y-s*.34],[x+s*.14,y-s*.32],[x+s*.18,y-.04],[x+.04,y-.06]],tileDeep,null);
  disc(ctx,x-s*.02,y-s*.42,s*.16,s*.05,tileDeep);
}
function waterJar(ctx,x,y,s){
  disc(ctx,x,y+s*.08,s*.22,s*.06,'#1d342844');
  poly(ctx,[[x-s*.2,y-s*.42],[x+s*.16,y-s*.42],[x+s*.24,y],[x-s*.26,y]],water,ink,.008);
  poly(ctx,[[x-s*.16,y-s*.36],[x,y-s*.38],[x-.02,y-.08],[x-s*.18,y-.06]],'#d5e6e1',null);
  poly(ctx,[[x+.02,y-s*.36],[x+s*.14,y-s*.34],[x+s*.18,y-.04],[x+.04,y-.06]],'#3e5c56',null);
  disc(ctx,x-s*.02,y-s*.42,s*.16,s*.05,'#3e5c56');
}
function flowerPot(ctx,x,y,s,random){
  disc(ctx,x,y+s*.05,s*.28,s*.07,'#1d342844');
  poly(ctx,[[x-s*.22,y-s*.28],[x+s*.22,y-s*.28],[x+s*.16,y],[x-s*.16,y]],
    wash(ctx,x,y-s,x,y,['#e7c49a','#a56b45']),ink,.008);
  for(let i=0;i<5;i++){
    const a=i/5*Math.PI*2,px=x+Math.cos(a)*s*.2,py=y-s*(.42+random()*.16);
    curve(ctx,[[x,y-s*.3],[px,py]],jade,.012);
    disc(ctx,px,py,s*.1,s*.08,i%2?gold:'#f0d48a');
  }
}
function timberDoor(ctx,x,foot,w,h){
  const top=foot-h;
  poly(ctx,[[x-w*.5,top],[x+w*.5,top],[x+w*.5,foot],[x-w*.5,foot]],woodDeep,ink,.01);
  poly(ctx,[[x-w*.38,top+.03],[x-.02,top+.03],[x-.02,foot-.02],[x-w*.38,foot-.02]],woodLight,null);
  poly(ctx,[[x+.02,top+.03],[x+w*.38,top+.03],[x+w*.38,foot-.02],[x+.02,foot-.02]],wood,null);
  disc(ctx,x-.04,foot-h*.48,.012,.012,gold);
  disc(ctx,x+.05,foot-h*.48,.012,.012,gold);
}
function shutter(ctx,x,y,w,h){
  poly(ctx,[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]],'#243f38',wood,.01);
  poly(ctx,[[x-w*.72,y-h*.72],[x+w*.72,y-h*.72],[x+w*.72,y+h*.72],[x-w*.72,y+h*.72]],'#9fd0c4',null);
  poly(ctx,[[x,y-h*.72],[x+w*.72,y-h*.72],[x+w*.72,y+h*.72],[x,y+h*.72]],'#3f6f66',null);
  curve(ctx,[[x-w,y],[x+w,y]],woodLight,.008);
  curve(ctx,[[x,y-h],[x,y+h]],woodLight,.008);
}

function footprintOf(kind){
  switch(kind){
    case 'cottage':
      return {door:DOOR.cottage,span:.78,roofW:.96,rise:.34,wallH:.4,floor:-.04,doorW:.16,doorH:.3,open:false};
    case 'coastal-house':
      return {door:DOOR['coastal-house'],span:.7,roofW:1.05,rise:.42,wallH:.44,floor:-.16,doorW:.15,doorH:.32,open:false};
    case 'stilt':
      return {door:DOOR.stilt,span:.62,roofW:.92,rise:.32,wallH:.28,floor:-.34,doorW:.12,doorH:.22,open:false};
    case 'pavilion':
      return {door:DOOR.pavilion,span:.68,roofW:.98,rise:.36,wallH:.12,floor:-.08,doorW:.16,doorH:.26,open:true};
    default: {
      const unexpected=kind;
      void unexpected;
      return {door:DOOR.cottage,span:.78,roofW:.96,rise:.34,wallH:.4,floor:-.04,doorW:.16,doorH:.3,open:false};
    }
  }
}
function floorFor(region){
  switch(region){
    case 'highland': return -lu(1.7);
    case 'mekong': return -lu(1.1);
    case 'delta':
    case 'foothill':
    case 'north-mount':
    case 'central':
    case 'volcanic': return -lu(0.15);
    default: {
      const unexpected=region;
      void unexpected;
      return -lu(0.15);
    }
  }
}

function buildHouse(ctx,kind,region,random){
  const place=closedRegion(region);
  const foot=footprintOf(kind);
  const floor=floorFor(place);
  const skin=wallSkin(place);
  const left=-foot.span*.5,right=foot.span*.5;
  const wallH=place==='highland'?lu(2.3):lu(2.65);
  const doorH=lu(exteriorDoorHeight);
  const doorW=lu(0.96);
  const eave=floor-(foot.open?Math.max(wallH,lu(2.4)):wallH);
  contact(ctx);
  if(place==='mekong')canal(ctx);
  if(place==='central')brickYard(ctx,foot.door);
  if(place==='highland')roundDeck(ctx,left,right,floor,foot.door);
  else if(place==='mekong'||floor<-.2)woodDeck(ctx,left,right,floor,place,foot.door);
  else if(place==='north-mount')stonePlinth(ctx,left,right,Math.min(floor,-.04));
  else if(floor<-.07)woodDeck(ctx,left,right,floor,place,foot.door);
  if(place==='north-mount')narrowPorch(ctx,left,right,floor);
  else if(place==='foothill')lowPorch(ctx,left,right,floor);
  else if(place==='delta')threshold(ctx,foot.door,floor,.12);
  if(foot.open)openRail(ctx,left,right,floor,foot.door,skin);
  else wallMasses(ctx,left,right,floor,floor-wallH,skin,random);
  if(place==='central'&&!foot.open)woodColumns(ctx,left,right,floor,floor-wallH,foot.door);
  if(place==='foothill')teaRow(ctx,left,right,floor,foot.door);
  if(foot.open)openBay(ctx,foot.door,floor,Math.max(lu(1.6),wallH));
  else timberDoor(ctx,foot.door,floor,doorW,doorH);
  if(!foot.open)shutter(ctx,foot.door>0?left+.12:right-.12,floor-wallH*.55,.055,.055);
  if(foot.open||place==='highland'||place==='mekong'){
    const xs=foot.open?[left+.02,foot.door-.1,foot.door+.1,right-.02]:[left+.02,right-.02];
    for(const x of xs)post(ctx,x,floor,eave,place);
  }
  const riseM=roofKind(place)==='thatch'?1.8:roofKind(place)==='tin'?0.8:1.45;
  roofCourses(ctx,0,eave,foot.roofW,lu(riseM),roofKind(place));
  lantern(ctx,right-.04,eave+.04,.09);
  if(place==='delta')jar(ctx,left-.04,.0,.15);
  if(place==='mekong')waterJar(ctx,right+.06,.01,.14);
  if(place==='volcanic'){
    jar(ctx,left-.04,.0,.14);
    jar(ctx,right+.06,.01,.12);
  }
}

function cottage(ctx,random,region){buildHouse(ctx,'cottage',region,random);}
function coastalHouse(ctx,random,region){buildHouse(ctx,'coastal-house',region,random);}
function stiltHouse(ctx,random,region){buildHouse(ctx,'stilt',region,random);}
function pavilion(ctx,random,region){buildHouse(ctx,'pavilion',region,random);}

function stall(ctx,random,region,doorX=DOOR.stall){
  const place=closedRegion(region);
  const half=lu(1.775),eave=-lu(2.2),counter=-lu(0.88);
  contact(ctx);
  post(ctx,-half,0,eave,place);
  post(ctx,half,0,eave+lu(0.08),place);
  roofCourses(ctx,.02,eave,half*2,lu(0.7),roofKind(place));
  poly(ctx,[[-half+lu(0.08),counter],[half-lu(0.08),counter],[half,counter+lu(0.5)],[-half,counter+lu(0.52)]],woodLight,ink,.01);
  poly(ctx,[[-lu(0.2),counter],[half-lu(0.08),counter],[half,counter+lu(0.5)],[lu(0.1),counter+lu(0.48)]],wood,null);
  poly(ctx,[[-half,counter+lu(0.4)],[half,counter+lu(0.38)],[half,counter+lu(0.5)],[-half,counter+lu(0.52)]],woodDeep,null);
  const fruits=['#e07a32',leaf,'#f2d56a',son,'#7aaa58'];
  for(let i=0;i<8;i++)disc(ctx,-half+lu(0.35)+i*lu(0.4),counter-lu(0.15)-random()*lu(0.08),lu(0.11),lu(0.09),fruits[i%5]);
  threshold(ctx,doorX,0,lu(0.35));
  lantern(ctx,-half+lu(0.4),eave+lu(0.05),lu(0.28));
  lantern(ctx,half-lu(0.4),eave+lu(0.08),lu(0.28));
}
function flowerShop(ctx,random,region){
  stall(ctx,random,region,DOOR['flower-shop']);
  const row=-lu(2.55);
  for(let i=0;i<6;i++){
    const x=-lu(1.2)+i*lu(0.45);
    disc(ctx,x,row,lu(0.16),lu(0.14),i%2?gold:'#f4e2a4');
    disc(ctx,x,row,lu(0.06),lu(0.05),son);
  }
  poly(ctx,[[-lu(0.4),row-lu(0.15)],[lu(0.45),row-lu(0.15)],[lu(0.45),row+lu(0.2)],[-lu(0.4),row+lu(0.2)]],son,gold,.008);
  disc(ctx,lu(0.02),row,lu(0.1),lu(0.1),gold);
}
function gate(ctx,_random,region){
  const place=closedRegion(region);
  fit(ctx,0.8,3.4);
  contact(ctx);
  for(const x of [-.36,.36]){
    post(ctx,x,.0,-.62,place);
    if(place!=='highland'&&place!=='north-mount'){
      poly(ctx,[[x-.07,.0],[x+.08,.0],[x+.07,-.62],[x-.08,-.62]],
        place==='delta'?tileLight:woodLight,ink,edge);
    }
    lantern(ctx,x+(x<0?-.12:.12),-.48,.08);
  }
  roofCourses(ctx,0,-.58,.78,.26,roofKind(place));
  roofCourses(ctx,0,-.78,.5,.14,roofKind(place));
  poly(ctx,[[-.1,-.7],[.1,-.7],[.1,-.56],[-.1,-.56]],son,gold,.008);
  threshold(ctx,DOOR.gate,.0,.08);
}

function trunkMass(ctx,x,foot,top,thick){
  poly(ctx,[[x-thick,foot],[x+thick*.15,foot],[x+thick*.05,top],[x-thick*.7,top]],woodLight,null);
  poly(ctx,[[x+thick*.05,foot],[x+thick*.75,foot],[x+thick*.4,top],[x,top]],woodDeep,null);
  curve(ctx,[[x-thick*.15,foot],[x-thick*.05,top]],'#e7c8a0',Math.max(.008,thick*.28));
}
function limb(ctx,points,width=.016){
  curve(ctx,points,woodDeep,width);
  curve(ctx,points,woodLight,width*.35);
}
function segmentedTrunk(ctx,x,foot,top,thick){
  const segs=6,span=foot-top;
  for(let i=0;i<segs;i++){
    const y0=foot-span*i/segs,y1=foot-span*(i+1)/segs,k=1-i*.035;
    poly(ctx,[
      [x-thick*k,y0],[x+thick*.72*k,y0],[x+thick*.62*k,y1],[x-thick*.88*k,y1],
    ],i%2?wood:woodLight,null);
    curve(ctx,[[x-thick*k,y0],[x+thick*.72*k,y0]],woodDeep,.008);
  }
}
function frond(ctx,x,y,angle,length,color){
  const ex=x+Math.sin(angle)*length,ey=y-Math.cos(angle)*length*.42;
  poly(ctx,[
    [x,y],
    [x+Math.sin(angle-.35)*length*.18,y+.01],
    [ex,ey],
    [x+Math.sin(angle+.28)*length*.14,y+.03],
  ],color,null);
  curve(ctx,[[x,y],[ex,ey]],leafLight,.008);
}
function fruitBunch(ctx,x,y){
  curve(ctx,[[x,y],[x+.03,y+.14]],wood,.012);
  for(let i=0;i<5;i++)disc(ctx,x+(i-2)*.032,y+.1+(i%2)*.028,.026,.03,i%2?'#6b8f45':gold);
}
function leafMass(ctx,points,tone){
  const fill=tone==='lit'?leafLight:tone==='shade'?jadeDeep:jade;
  poly(ctx,points,fill,tone==='base'?ink:null,.008);
}

function mango(ctx){
  fit(ctx,0.85,6);
  contact(ctx);
  trunkMass(ctx,0,0,-.42,.06);
  limb(ctx,[[-.02,-.28],[-.22,-.4],[-.34,-.34]],.018);
  limb(ctx,[[.02,-.3],[.24,-.44],[.32,-.36]],.016);
  limb(ctx,[[0,-.38],[.04,-.55]],.014);
  leafMass(ctx,[[-.4,-.48],[-.16,-.78],[.14,-.8],[.38,-.52],[.12,-.4],[-.18,-.4]],'base');
  leafMass(ctx,[[-.34,-.58],[-.08,-.8],[.12,-.72],[.02,-.5]],'lit');
  leafMass(ctx,[[.04,-.5],[.36,-.62],[.34,-.42],[.08,-.4]],'shade');
  for(const [x,y] of [[-.12,-.5],[.16,-.58],[.02,-.66]]){
    poly(ctx,[[x,y-.05],[x+.035,y],[x+.01,y+.045],[x-.028,y+.02]],gold,null);
  }
}
function palms(ctx){
  fit(ctx,1,9);
  contact(ctx);
  segmentedTrunk(ctx,-.1,0,-.78,.045);
  segmentedTrunk(ctx,.16,0,-.62,.036);
  for(let i=0;i<5;i++)frond(ctx,-.1,-.76,(i-2)*.55,.5,i%2?leaf:jade);
  for(let i=0;i<5;i++)frond(ctx,.16,-.6,(i-2)*.5,.38,i%2?jade:leaf);
  fruitBunch(ctx,-.04,-.74);
}
function areca(ctx){
  fit(ctx,1,8);
  contact(ctx);
  segmentedTrunk(ctx,.02,0,-.86,.03);
  for(let i=0;i<6;i++)frond(ctx,.02,-.84,(i-2.5)*.42,.36,i%2?leaf:jadeDeep);
}
function bamboo(ctx,random){
  fit(ctx,1.05,6.5);
  contact(ctx);
  for(let i=0;i<6;i++){
    const x=-.2+i*.07,h=.5+random()*.4,lean=(i-2.5)*.02;
    poly(ctx,[[x,0],[x+.03,0],[x+lean+.02,-h],[x+lean,-h]],i%2?leafLight:leaf,null);
    poly(ctx,[[x+.012,0],[x+.03,0],[x+lean+.02,-h],[x+lean+.01,-h]],jadeDeep,null);
    for(let n=1;n<4;n++)curve(ctx,[[x,-h*n/4],[x+.03,-h*n/4]],jadeDeep,.006);
    poly(ctx,[[x+lean,-h],[x+lean-.08,-h-.1],[x+lean+.02,-h-.16],[x+lean+.1,-h-.06]],i%2?leaf:jade,null);
  }
}
function banana(ctx){
  fit(ctx,0.58,3.2);
  contact(ctx);
  trunkMass(ctx,0,0,-.32,.055);
  for(let i=0;i<5;i++){
    const a=(i-2)*.6;
    const tipX=Math.sin(a)*.58,tipY=-.5-Math.cos(a)*.08;
    poly(ctx,[[0,-.32],[Math.sin(a)*.12,-.4],[tipX,tipY],[Math.sin(a)*.16,-.28]],i%2?leaf:jade,null);
    poly(ctx,[[Math.sin(a)*.08,-.36],[tipX,tipY],[Math.sin(a)*.2,-.3]],i%2?jadeDeep:leafLight,null);
    curve(ctx,[[0,-.32],[tipX,tipY]],leafLight,.008);
  }
  for(let i=0;i<5;i++){
    const a=-.5+i*.25;
    poly(ctx,[
      [.02,-.2],
      [.02+Math.sin(a)*.04,-.14],
      [.04+Math.sin(a)*.1,-.02],
      [.0+Math.sin(a)*.04,-.06],
    ],i%2?gold:'#c4a04a',null);
  }
}
function pine(ctx){
  fit(ctx,0.95,8);
  contact(ctx);
  trunkMass(ctx,0,0,-.9,.04);
  const tiers=[[-.3,.32],[-.54,.24],[-.78,.15]];
  for(const [y,hw] of tiers){
    limb(ctx,[[0,y+.06],[-hw*.7,y+.02],[-hw,y+.04]],.012);
    limb(ctx,[[0,y+.05],[hw*.55,y],[hw*.9,y+.02]],.01);
    leafMass(ctx,[[-hw,y+.04],[0,y-.16],[hw*.85,y],[hw*.15,y+.1],[-hw*.2,y+.1]],'base');
    leafMass(ctx,[[-hw*.9,y],[0,y-.18],[.02,y-.02],[-hw*.15,y+.06]],'lit');
    leafMass(ctx,[[0,y-.08],[hw*.8,y+.02],[hw*.3,y+.1],[0,y+.04]],'shade');
  }
}
function tea(ctx){
  fit(ctx,0.25,1.1);
  contact(ctx);
  for(let i=0;i<3;i++){
    const y=-.02-i*.07,x0=-.4+i*.02,x1=.38-i*.02;
    poly(ctx,[[x0,y+.02],[x1,y+.015],[x1-.02,y-.01],[x0+.02,y]],'#6d5340',null);
    poly(ctx,[[x0,y],[x1,y-.005],[x1,y-.08],[x0,y-.075]],jade,ink,.008);
    poly(ctx,[[x0+.02,y-.05],[x1-.08,y-.055],[x1-.1,y-.09],[x0+.02,y-.082]],leafLight,null);
    poly(ctx,[[x1-.16,y-.04],[x1,y-.045],[x1,y-.08],[x1-.14,y-.07]],jadeDeep,null);
  }
}
function woodCrown(ctx){
  fit(ctx,1,10);
  contact(ctx);
  trunkMass(ctx,.02,0,-.5,.065);
  limb(ctx,[[.02,-.46],[-.24,-.58],[-.42,-.5]],.02);
  limb(ctx,[[0,-.48],[.28,-.62],[.46,-.52]],.018);
  limb(ctx,[[-.02,-.42],[.06,-.68]],.016);
  leafMass(ctx,[[-.48,-.56],[-.18,-.92],[.2,-.98],[.5,-.68],[.34,-.5],[-.08,-.48]],'base');
  leafMass(ctx,[[-.4,-.68],[-.1,-.98],[.18,-.88],[.02,-.58]],'lit');
  leafMass(ctx,[[.06,-.58],[.48,-.76],[.4,-.5],[.12,-.48]],'shade');
}
function coffee(ctx){
  fit(ctx,0.36,2.2);
  contact(ctx);
  trunkMass(ctx,0,0,-.22,.04);
  limb(ctx,[[0,-.16],[-.22,-.2]],.012);
  limb(ctx,[[0,-.16],[.24,-.2]],.012);
  leafMass(ctx,[[-.42,-.18],[-.16,-.34],[.22,-.32],[.4,-.16],[.08,-.14],[-.14,-.14]],'base');
  leafMass(ctx,[[-.34,-.22],[-.08,-.36],[.14,-.32],[.02,-.2]],'lit');
  leafMass(ctx,[[.04,-.2],[.36,-.26],[.36,-.15],[.08,-.14]],'shade');
  for(const [x,y] of [[-.18,-.24],[.06,-.28],[.22,-.2],[-.04,-.18]])disc(ctx,x,y,.022,.02,son);
}
function clingTree(ctx,x,y){
  trunkMass(ctx,x,y,y-.28,.03);
  limb(ctx,[[x,y-.16],[x-.16,y-.22],[x-.26,y-.16]],.012);
  limb(ctx,[[x,y-.18],[x+.14,y-.26],[x+.22,y-.18]],.01);
  leafMass(ctx,[[x-.22,y-.2],[x-.04,y-.36],[x+.08,y-.3],[x+.02,y-.18]],'base');
  leafMass(ctx,[[x-.16,y-.24],[x,y-.36],[x+.04,y-.24]],'lit');
  leafMass(ctx,[[x+.02,y-.22],[x+.2,y-.28],[x+.16,y-.16],[x+.04,y-.16]],'shade');
}
function stoneTree(ctx){
  fit(ctx,0.5,3.5);
  contact(ctx);
  poly(ctx,[[-.38,.02],[-.4,-.22],[-.12,-.36],[.08,-.16],[.06,.02]],'#b7b5a4',ink,.008);
  poly(ctx,[[-.12,-.36],[.02,-.2],[.08,-.16],[.0,-.32]],'#d4d0c0',null);
  poly(ctx,[[-.38,.02],[-.1,-.08],[.06,.02]],'#6e6c60',null);
  clingTree(ctx,.02,-.16);
}
function karstTree(ctx){
  fit(ctx,0.75,6);
  contact(ctx);
  poly(ctx,[[-.16,.02],[-.22,-.28],[-.06,-.7],[.08,-.62],[.1,-.2],[.14,.02]],'#8a9084',ink,.008);
  poly(ctx,[[-.06,-.7],[.04,-.4],[.1,-.22],[.08,-.62]],'#d5d8cc',null);
  poly(ctx,[[-.16,.02],[-.04,-.16],[.14,.02]],'#3e4844',null);
  clingTree(ctx,.02,-.4);
}
function bangTree(ctx,x){
  trunkMass(ctx,x,0,-.26,.04);
  limb(ctx,[[x,-.16],[x-.2,-.18],[x-.34,-.14]],.014);
  limb(ctx,[[x,-.2],[x+.18,-.22],[x+.32,-.16]],.014);
  leafMass(ctx,[[x-.34,-.16],[x-.08,-.3],[x+.06,-.26],[x-.02,-.14]],'base');
  leafMass(ctx,[[x-.06,-.22],[x+.3,-.32],[x+.34,-.2],[x+.04,-.16]],'lit');
  leafMass(ctx,[[x+.02,-.18],[x+.28,-.22],[x+.26,-.12],[x+.06,-.12]],'shade');
}
function garlic(ctx){
  fit(ctx,0.32,0.5);
  contact(ctx);
  poly(ctx,[[-.46,.02],[.05,.01],[.08,-.02],[-.42,-.03]],'#6d5340',null);
  for(let i=0;i<8;i++){
    const x=-.4+i*.055;
    curve(ctx,[[x,-.02],[x+.012,-.16],[x-.02,-.28]],i%2?leaf:jade,.012);
    curve(ctx,[[x+.008,-.02],[x+.02,-.14],[x, -.24]],leafLight,.006);
  }
  bangTree(ctx,.24);
}
function blossomTree(ctx,random,petal){
  fit(ctx,0.85,3.8);
  contact(ctx);
  limb(ctx,[[0,0],[-.02,-.22],[.04,-.42]],.026);
  const tips=[[-.32,-.58],[-.1,-.74],[.1,-.66],[.3,-.54],[.14,-.84]];
  for(const [x,y] of tips){
    limb(ctx,[[.02,-.32],[x*.45,-.46],[x,y]],.012);
    for(let n=0;n<3;n++)disc(ctx,x+(n-1)*.045+(random()-.5)*.02,y-(n%2)*.035,.032,.028,n===1?'#fff6d8':petal);
  }
}
function mai(ctx,random){blossomTree(ctx,random,gold);}
function peach(ctx,random){blossomTree(ctx,random,'#e7a0b8');}
function garden(ctx,random){
  fit(ctx,0.4,1.6);
  contact(ctx);
  poly(ctx,[[-.42,.02],[.36,-.02],[.4,.03],[-.38,.05]],'#6d5340',null);
  poly(ctx,[[-.36,-.02],[.32,-.08],[.34,.0],[-.34,.02]],'#8d6a44',null);
  const shrubs=[[-.22,-.02],[-.02,-.06],[.18,-.02]];
  for(const [x,y] of shrubs){
    limb(ctx,[[x,y],[x-.04,y-.16],[x+.02,y-.28]],.012);
    leafMass(ctx,[[x-.14,y-.1],[x-.02,y-.32],[x+.12,y-.26],[x+.08,y-.08]],'base');
    leafMass(ctx,[[x-.1,y-.16],[x,y-.32],[x+.04,y-.16]],'lit');
    leafMass(ctx,[[x+.02,y-.14],[x+.12,y-.22],[x+.1,y-.08]],'shade');
    disc(ctx,x+(random()-.5)*.08,y-.24-random()*.06,.03,.026,random()>.5?gold:son);
  }
  flowerPot(ctx,.34,-.02,.12,random);
}

function basalt(ctx){
  contact(ctx);
  poly(ctx,[[-.4,0],[-.42,-.28],[-.1,-.48],[.05,-.22],[.02,0]],
    wash(ctx,-.4,-.48,.1,0,['#b7b5a4','#6e6c60','#3e4038']),ink,.008);
  poly(ctx,[[-.05,0],[.02,-.36],[.28,-.5],[.46,-.2],[.4,0]],
    wash(ctx,0,-.5,.4,0,['#d4d0c0','#8a8778','#4a4c42']),null);
  poly(ctx,[[.1,-.08],[.2,-.22],[.38,-.12],[.3,0]],'#9a9788',null);
  for(const x of [-.2,.05,.3])curve(ctx,[[x,0],[x-.04,-.12],[x+.05,-.2]],leaf,.012);
}
function basketBoat(ctx){
  contact(ctx);
  poly(ctx,[[-.46,-.02],[-.3,-.28],[.32,-.3],[.48,-.04],[.2,.06],[-.24,.06]],
    wash(ctx,-.4,-.3,.4,.06,['#f0d2a4','#c49258','#8d5e34']),ink,.012);
  for(let i=0;i<5;i++){
    const t=i/4;
    curve(ctx,[[-.3+t*.62,-.26],[ -.05+t*.2,-.02]],woodDeep,.008);
  }
  curve(ctx,[[-.2,-.16],[.05,-.2],[.28,-.14]],'#7a4030',.01);
  disc(ctx,.02,-.16,.06,.04,'#e7d7b0');
}
function footbridge(ctx){
  contact(ctx);
  poly(ctx,[[-.48,-.02],[.48,-.02],[.5,-.12],[-.46,-.12]],
    wash(ctx,-.4,-.12,.4,0,['#e2c39a',wood]),ink,.01);
  for(let i=0;i<8;i++){
    const x=-.42+i*.12;
    curve(ctx,[[x,-.12],[x,-.02]],i%2?woodDeep:woodLight,.012);
  }
  curve(ctx,[[-.46,-.28],[.46,-.28]],woodDeep,.016);
  curve(ctx,[[-.46,-.2],[.46,-.2]],woodLight,.01);
  for(const x of [-.4,0,.4])curve(ctx,[[x,-.02],[x,-.3]],wood,.014);
}
function pile(ctx){
  contact(ctx);
  disc(ctx,-.12,-.08,.2,.1,wash(ctx,-.3,-.2,0,0,['#e8d2b0','#a67a52']));
  disc(ctx,.14,-.12,.18,.11,wash(ctx,0,-.2,.3,0,[woodLight,woodDeep]));
  for(let i=0;i<4;i++)curve(ctx,[[-.2+i*.08,0],[ -.16+i*.1,-.16]],woodLight,.012);
  disc(ctx,0,-.2,.1,.06,'#c4a06a');
}

const painters={
  cottage,'coastal-house':coastalHouse,stilt:stiltHouse,pavilion,stall,'flower-shop':flowerShop,
  gate,mango,palms,bamboo,banana,mai,peach,garden,basalt,'basket-boat':basketBoat,footbridge,pile,
  areca,pine,tea,wood:woodCrown,coffee,'stone-tree':stoneTree,'karst-tree':karstTree,garlic,
};

export function paintGouacheProp(ctx,type,x,y,width,flip=false,region){
  const draw=painters[type];
  if(!draw||!(width>0))return false;
  unitM=width*outdoorSpan/100;
  const random=mixer(type,x,y);
  const place=region==null?'central':closedRegion(region);
  ctx.save();
  ctx.translate(x,y);
  if(flip)ctx.scale(-1,1);
  ctx.scale(1,16/9);
  ctx.scale(width,width);
  ctx.lineCap='round';ctx.lineJoin='round';
  draw(ctx,random,place);
  ctx.restore();
  return true;
}
