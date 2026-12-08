import {horizontalMeters} from './world-scale.js';
import {floraProp,paintGouacheProp} from './village-gouache.js';

let drawing=null;
function sow(ctx,horizon,clips){
  if(!drawing?.ground)return;
  const regions=clips?.length?clips:[null];
  for(const clip of regions){
    ctx.save();
    if(clip){
      ctx.beginPath();
      clip.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      ctx.clip();
    }
    drawing.ground(ctx,horizon);
    ctx.restore();
  }
}
const rock = ['#263c3e','#35494b','#465556','#526162','#65726b'];
const gradient = (ctx,x0,y0,x1,y1,colors) => {
  const g=ctx.createLinearGradient(x0,y0,x1,y1);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
};
function polygon(ctx,points,fill,stroke,width=.22) {
  ctx.beginPath();
  for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);
  ctx.closePath();
  ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function line(ctx,points,stroke,width=.2) {
  ctx.beginPath();
  for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);
  ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
function oval(ctx,x,y,rx,ry,fill,angle=0) {
  ctx.fillStyle=fill;
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fill();
}
function rect(ctx,x,y,w,h,fill) {
  ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
}
function curve(ctx,start,segments,stroke,width) {
  ctx.beginPath();ctx.moveTo(...start);
  for(const points of segments)ctx.bezierCurveTo(...points);
  ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
const noise=n=>{const v=Math.sin(n*12.9898+78.233)*43758.5453;return v-Math.floor(v);};

function ripples(ctx,x0,y0,w,h,seed,tone='#e9efd05c',count=60) {
  for(let i=0;i<count;i++){
    const x=x0+noise(seed+i*5)*w,y=y0+noise(seed+i*9)*h;
    const len=.6+noise(seed+i*2)*4;
    curve(ctx,[x,y],[[x+len*.3,y-.14,x+len*.8,y+.08,x+len,y]],tone,.09+noise(i)*.09);
  }
}
function skyline(ctx,x,y,w,seed) {
  for(let i=0;i<28;i++){
    const px=x+i*w/28,pw=w/28*(.57+noise(i+seed)*.39);
    const h=1+noise(i*5+seed)*7;
    rect(ctx,px,y-h,pw,h,i%4===0?'#536676':i%3===0?'#455a65':'#394b54');
    if(i%6===0)line(ctx,[[px+pw/2,y-h],[px+pw/2,y-h-1.1]],'#92ae9d',.12);
    for(let k=1;k<h-1;k+=1.28) {
      if((i+Math.round(k))%3)rect(ctx,px+pw*.2,y-h+k,.32,.30,'#eed89b9e');
      if(i%2)rect(ctx,px+pw*.62,y-h+k+.14,.25,.22,'#a8cad2b9');
    }
  }
}
function bridge(ctx) {
  rect(ctx,0,0,100,54,gradient(ctx,0,0,0,54,['#738a8d','#385764','#456e74']));
  oval(ctx,80,15,10,3.5,'#d8c98d29');
  const bank=[[0,24],[13,24.3],[26,23.5],[42,25],[58,23.7],[72,24.2],[86,23],[100,22.6]];
  polygon(ctx,[[0,21],[100,19.6],...bank.slice().reverse()],'#5d765d');
  skyline(ctx,1,23.8,98,31);
  polygon(ctx,[...bank,[100,52],[82,54],[70,54],[55,52.7],[30,54],[16,51],[0,53]],gradient(ctx,40,25,40,54,['#416974','#497c83','#6ca5a0']));
  line(ctx,bank,'#a6b693',.5);
  ripples(ctx,1,25,95,27,17,'#cedbc06c',113);
  for(const bx of [18,37,55,73,87]){
    const by=44-(bx*.03);
    oval(ctx,bx+1,by+6.5,4,1.4,'#385d6377');
    polygon(ctx,[[bx-1.2,by],[bx+1.8,by-.3],[bx+1.9,by+6.8],[bx-.85,by+7.1]],'#a0a598');
    polygon(ctx,[[bx+1.8,by-.3],[bx+2.9,by+.1],[bx+2.8,by+6.5],[bx+1.9,by+6.8]],'#697c77');
    oval(ctx,bx,by+7.5,3.8,.28,'#e5b77b70');
  }
  polygon(ctx,[[3,40.7],[88,36],[98,44.5],[94,47.2],[8,50.2],[2,44.2]],'#43575e');
  polygon(ctx,[[2,40.1],[88,35.4],[98,43.7],[8,48.3]],gradient(ctx,50,38,50,48,['#a0b0a5','#7c9391','#4d666c']),'#d0d5b5',.33);
  line(ctx,[[3.5,40.9],[88,36.3],[96.1,43.7],[8.3,47.4],[3.5,40.9]],'#d8d5b3',.35);
  line(ctx,[[7.5,43.3],[91,39.2]],'#eee0ac',.17);
  for(let x=9;x<92;x+=3.7){
    const y=46.6-(x*.041);
    line(ctx,[[x,y],[x+1.02,y-.055]],'#ece6c5',.13);
    line(ctx,[[x-.9,y+.95],[x-.9,y-.95]],'#687d76',.16);
    oval(ctx,x-.9,y-1.0,.18,.12,'#ffe2a8');
  }
  // The continuous spine has the bridge's repeated golden arches and connects to the head.
  const spine=[[14,38.6,18,27.8,26,28.2],[33,28,30.7,39,37.9,39.1],[43,38.5,43.6,25.5,51.5,25.1],[60,24.8,57.9,37.6,65.1,37.9],[71.2,38,72,25.1,80,25.7],[84.4,24.6,86,32.2,88,33.6]];
  curve(ctx,[7.4,40.5],spine,'#a16a28',2.25);
  curve(ctx,[7.4,40.06],spine,'#f3b94e',1.64);
  ctx.save();
  ctx.setLineDash([.26,.64]);curve(ctx,[7.4,40.16],spine,'#ffe39a',.67);
  ctx.restore();
  for(const [x,y] of [[18,34.7],[24.6,29],[30.4,33],[39.6,39.5],[45.5,31.4],[51.8,26.1],[58.5,31.4],[66,38.3],[73,33.2],[79.2,26.6],[85.1,30.4]]){
    line(ctx,[[x,y],[x-.1,42.6-x*.031]],'#d99c445e',.23);
    oval(ctx,x,y,.5,.23,'#ffdf93');
  }
  polygon(ctx,[[86.6,33.6],[87.7,29.8],[89,30.5],[88.8,28.1],[91,29.8],[92,29],[92.6,30.7],[95.3,31.3],[94.6,32.4],[96,33.3],[92.7,33.6],[94.1,34.5],[91.7,35.2],[89.1,34.4]],'#edb74d','#9d652e',.23);
  oval(ctx,92.4,31.5,.36,.32,'#455454');
  oval(ctx,92.48,31.45,.12,.09,'#fff8c6');
  line(ctx,[[92.9,33],[95.1,32.7],[96,33.3]],'#765029',.20);
  curve(ctx,[89.5,30.8],[[87,29,87.2,27,85.4,26.3]],'#f2c36a',.3);
  curve(ctx,[92.8,33.2],[[95.9,32.6,95.7,35.7,98,35]],'#efc866',.27);
  polygon(ctx,[[0,53],[16,51],[30,54],[55,52.7],[70,54],[82,54],[100,52],[100,54],[82,56],[67,56],[53,55],[30,56],[15,53.5],[0,55]],'#99a487');
  sow(ctx,50,[[[0,50],[18,49],[20,58],[0,58]],[[82,49],[100,50],[100,58],[80,58]]]);
  polygon(ctx,[[89,43.1],[94,42.4],[98,47],[95,55.3],[90,55.4],[92.6,48.5]],'#b4b39a');
  for(let i=0;i<11;i++)line(ctx,[[90.5+i*.45,55.1],[92.8+i*.4,48]],'#8d9f8b',.15);
}

function ranges(ctx,y,palette,seed) {
  for(let j=0;j<palette.length;j++){
    const row=y+j*3.8;
    const points=Array.from({length:19},(_,i)=>[i*100/18,row-noise(seed+j*53+i*4)*(4.2+j*1.67)]);
    polygon(ctx,[...points,[100,row+11],[0,row+11]],palette[j]);
  }
}
function tree(ctx,x,y,s,seed){
  const region=drawing?.region||'central';
  const flora=drawing?.flora||'wood';
  const type=floraProp(flora,Math.abs(Math.trunc(Number(seed)))||0,region);
  paintGouacheProp(ctx,type,x,y,Math.max(1.35,s*4.8),false,region);
}
function roof(ctx,x,y,w,h,color='#7f3a2d') {
  ctx.beginPath();ctx.moveTo(x-w/2,y);
  ctx.quadraticCurveTo(x-w*.29,y-.1*h,x-w*.19,y-h);
  ctx.quadraticCurveTo(x,y-h*1.31,x+w*.19,y-h);
  ctx.quadraticCurveTo(x+w*.28,y-.1*h,x+w/2,y);
  ctx.quadraticCurveTo(x+w*.41,y+h*.23,x,y+h*.13);
  ctx.quadraticCurveTo(x-w*.41,y+h*.23,x-w/2,y);
  ctx.closePath();
  ctx.fillStyle=color;ctx.fill();
  ctx.save();ctx.clip();
  for(let i=-11;i<12;i++){
    const px=x+i*w/24;
    curve(ctx,[x+(px-x)*.45,y-h],[[x+(px-x)*.56,y-h*.6,px-w*.02,y-h*.24,px,y+h*.7]],i%2===0?'#c3724b84':'#562d2964',w*.009);
  }
  ctx.restore();
  curve(ctx,[x-w/2,y],[[x-w*.39,y+h*.19,x+w*.38,y+h*.19,x+w/2,y]],'#e2a371',h*.086);
  oval(ctx,x,y-h*1.16,h*.16,h*.11,'#e3bd84');
  line(ctx,[[x-w/2,y],[x-w*.54,y-h*.29]],'#daa06e',h*.13);
  line(ctx,[[x+w/2,y],[x+w*.54,y-h*.27]],'#daa06e',h*.13);
}
function temple(ctx,x,y,w,h,tiers=1,white=false) {
  oval(ctx,x,y+1.04,w*.5,h*.16,'#33443844');
  polygon(ctx,[[x-w*.39,y],[x+w*.34,y],[x+w*.45,y-h*.145],[x-w*.29,y-h*.15]],white?'#d8cdb4':'#ae9980');
  rect(ctx,x-w*.34,y-h*.6,w*.68,h*.45,white?'#e4dec4':'#a98251');
  polygon(ctx,[[x+w*.34,y-h*.6],[x+w*.44,y-h*.65],[x+w*.44,y-h*.21],[x+w*.34,y-h*.15]],white?'#a9ab9a':'#72694e');
  for(let i=-2;i<=2;i++){
    rect(ctx,x+i*w*.126-w*.043,y-h*.5,w*.086,h*.327,i===0?'#524237':white?'#95846b':'#74543d');
    rect(ctx,x+i*w*.126+w*.049,y-h*.56,w*.017,h*.39,white?'#af7861':'#874c35');
  }
  if(tiers>1){
    rect(ctx,x-w*.21,y-h*.8,w*.42,h*.3,white?'#dbd2b1':'#a88050');
    roof(ctx,x,y-h*.79,w*.72,h*.29,white?'#a24c34':'#75432f');
  }
  roof(ctx,x,y-h*.6,w,h*.31,white?'#b35636':'#834a32');
  for(let i=0;i<4;i++){
    const width=w*.3+i*w*.052,sy=y+i*h*.039;
    line(ctx,[[x-width/2,sy],[x+width/2,sy]],white?'#ddd8c3':'#cab6a0',h*.029);
  }
}
function stoneRail(ctx,x0,y0,x1,y1) {
  line(ctx,[[x0,y0],[x1,y1]],'#b2ab8a',.55);
  for(let i=0;i<=13;i++){
    const t=i/13,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
    line(ctx,[[x,y],[x,y-1.4]],'#c5b898',.42);
    oval(ctx,x,y-1.45,.23,.16,'#ddd1b0');
  }
  line(ctx,[[x0,y0-1],[x1,y1-1]],'#d7c9a8',.25);
}
function statue(ctx,x,y,h) {
  oval(ctx,x,y+2.25,7.1,1.4,'#485a4a55');
  polygon(ctx,[[x-5.8,y+1.2],[x+6,y+1.2],[x+6.8,y+2.7],[x-6.5,y+3.1]],'#aaa898');
  polygon(ctx,[[x-5,y-1.5],[x+5.2,y-1.5],[x+5.9,y+1.1],[x-5.7,y+1.4]],gradient(ctx,x-5,y-1,x+5,y+1,['#e4dac3','#b6b7a6','#e2dac7']));
  for(let i=-4;i<=4;i++)oval(ctx,x+i*.98,y-1.47,.75,.36,i%2===0?'#d7ccba':'#ede4cc',i*.13);
  ctx.beginPath();ctx.moveTo(x-2.5,y-1.7);
  ctx.bezierCurveTo(x-3.1,y-h*.21,x-1.9,y-h*.37,x-2.05,y-h*.56);
  ctx.bezierCurveTo(x-2.2,y-h*.65,x-3.25,y-h*.81,x-1.95,y-h*.85);
  ctx.bezierCurveTo(x-1.72,y-h*.94,x-1,y-h*.99,x+.72,y-h*.99);
  ctx.bezierCurveTo(x+2.21,y-h*.95,x+2.07,y-h*.84,x+1.8,y-h*.8);
  ctx.bezierCurveTo(x+3.0,y-h*.74,x+2.76,y-h*.57,x+2.45,y-h*.48);
  ctx.bezierCurveTo(x+1.53,y-h*.36,x+3.9,y-h*.12,x+3.75,y-1.65);
  ctx.bezierCurveTo(x+2.07,y-.57,x-.18,y-.96,x-2.5,y-1.7);
  ctx.closePath();
  ctx.fillStyle=gradient(ctx,x-3,y-h*.52,x+4,y-h*.5,['#d1cab5','#fbf4d9','#f5ecd6','#aaa997']);ctx.fill();
  const face=gradient(ctx,x-.6,y-h*.9,x+1.8,y-h*.9,['#e1d7bf','#faf0d7','#c9bfa8']);
  oval(ctx,x+.74,y-h*.869,1.16,h*.037,face,.05);
  line(ctx,[[x+.68,y-h*.877],[x+1.02,y-h*.877]],'#a49f89',.1);
  line(ctx,[[x+.8,y-h*.85],[x+1.08,y-h*.851]],'#aaa184',.09);
  curve(ctx,[x-.75,y-h*.904],[[x-.25,y-h*.935,x+1.69,y-h*.963,x+1.83,y-h*.899]],'#c4bca7',.26);
  curve(ctx,[x-.84,y-h*.81],[[x-.62,y-h*.73,x-.75,y-h*.63,x+.76,y-h*.58]],'#c7bca6',.43);
  curve(ctx,[x+1.92,y-h*.755],[[x+.94,y-h*.73,x+1.22,y-h*.69,x+1.92,y-h*.664]],'#a9a68f',.32);
  curve(ctx,[x+1.85,y-h*.667],[[x+2.76,y-h*.65,x+2.53,y-h*.587,x+2.87,y-h*.55]],'#efead3',.46);
  for(let i=0;i<6;i++){
    const fx=x-1.82+i*.69;
    curve(ctx,[x-.7+i*.43,y-h*(.56-i*.012)],[[fx-1,y-h*.44,fx+.32,y-h*.19,fx+.15,y-1.69]],i%2?'#fdf3d461':'#a39f8e77',.24);
  }
}
function stair(ctx,x,y,w,steps,depth,fill) {
  for(let i=0;i<steps;i++){
    const sw=w*(1+i*.046), sy=y+i*depth;
    polygon(ctx,[[x-sw*.5,sy],[x+sw*.5,sy],[x+sw*.5+.15,sy+depth*.76],[x-sw*.5-.15,sy+depth*.76]],fill[i%fill.length]);
  }
}
function minhDuc(ctx) {
  rect(ctx,0,0,100,51,gradient(ctx,0,0,0,48,['#a6b6a4','#aecabb','#748c82']));
  ranges(ctx,19,['#bac7ae','#a4b6a0','#75967c','#66876c'],44);
  polygon(ctx,[[0,26],[15,22],[31,23],[50,25],[58,30],[77,28],[100,23],[100,36],[78,33],[61,37],[50,35],[36,28],[14,26],[0,31]],'#87a9a7');
  ripples(ctx,2,25,92,8,15,'#cbdece9d',36);
  polygon(ctx,[[0,43],[17,35],[32,35],[47,31.5],[64,31],[72,34],[87,34.5],[100,39],[100,55],[0,56]],gradient(ctx,20,31,16,55,['#738e61','#89a06a','#5c7856']));
  sow(ctx,36);
  for(let i=0;i<51;i++){
    const px=4+noise(93+i*17)*91,py=35+noise(89+i*27)*16;
    if(px<24||px>85||py<40)tree(ctx,px,py,.46+noise(i*21)*.62,i*14);
  }
  polygon(ctx,[[15,42],[52,38],[82,40.5],[90,46],[79,50],[28,51],[12,49]],'#c7b9a2','#ebdec1',.40);
  polygon(ctx,[[12,49],[28,51],[79,50],[90,46],[89,48],[79,52],[28,53],[12,51]],'#9b9b85');
  stoneRail(ctx,13,48.6,48,50.2);
  stoneRail(ctx,65,49.6,89,46.1);
  stair(ctx,56.7,48.5,11.2,11,.63,['#b3ab93','#d5cbb3','#c8c0a7']);
  stoneRail(ctx,50.8,49.1,49,55.7);stoneRail(ctx,63,49.1,64.4,55.7);
  temple(ctx,29,45.8,20,9.8,2,true);
  temple(ctx,44,44.8,8,5.6,1,true);
  statue(ctx,69.5,45.4,36);
  for(let i=0;i<12;i++){
    const x=16+i*3.05;
    ellipseFlower(ctx,x,50.05+(12-i)*.035,i);
  }
}
function ellipseFlower(ctx,x,y,seed) {
  oval(ctx,x,y,.62,.31,'#688356');
  for(let i=0;i<4;i++){
    const dx=(noise(seed*11+i*59)-.5)*.83;
    const dy=-noise(i*29+seed)*.43;
    oval(ctx,x+dx,y+dy,.14,.10,i%2?'#e0ab75':'#e7cd91');
  }
}
function thienAn(ctx) {
  rect(ctx,0,0,100,54,gradient(ctx,0,0,0,54,['#a4bdaf','#aabfa1','#6c936f']));
  ranges(ctx,18,['#a8b7a4','#8ba98c','#77977a','#658975'],33);
  polygon(ctx,[[0,33],[10,30],[20,30],[31,34],[44,36],[63,32],[79,25],[100,24],[100,34],[84,32],[65,38],[47,44],[35,40],[23,35],[14,33],[0,39]],gradient(ctx,35,27,70,42,['#8eb4a6','#6f9e9d','#acc8a9']));
  ripples(ctx,3,30,91,10,32,'#d8debb9e',38);
  for(let i=0;i<8;i++){
    const y=29+i*.9;
    line(ctx,[[2,y],[12+i*.3,y-1.6],[18+i*.16,y-1.4]],'#9ab18591',.23);
    line(ctx,[[78,y-.8],[88,y-3.2],[98,y-3.3]],'#788d6491',.24);
  }
  // Broad, almost level summit above the Trà Khúc valley.
  polygon(ctx,[[8,51],[19,47],[23,39],[29,37],[36,34.3],[61,33.8],[68,36.7],[74,42],[81,48],[94,52],[100,55],[0,56]],gradient(ctx,48,34,49,54,['#7a9464','#71895c','#466b51','#789163']));
  sow(ctx,40);
  for(let i=0;i<49;i++){
    const x=9+noise(i*17+1)*86,y=37.3+noise(i*31)*17;
    if(x<32||x>65||y<41)tree(ctx,x,y,.42+noise(i*29)*.55,i*22);
  }
  polygon(ctx,[[34,43],[53,39.8],[68,43.5],[65,48],[47,50],[31,47.7]],'#bca982','#d0bb94',.32);
  temple(ctx,51,46.2,16.5,9.2,1);
  temple(ctx,36,46,9,5.5);
  temple(ctx,65.8,47,8,4);
  stair(ctx,49,48.5,8.8,10,.72,['#ada284','#c8bb98','#bcae8d']);
  stoneRail(ctx,32,48,42.4,49.5);stoneRail(ctx,55,50.1,66,48.4);
  for(let i=0;i<8;i++)ellipseFlower(ctx,57+i*1.42,50.45-i*.11,i);
}
function basalt(ctx,x,y,s,seed) {
  const h=s*(.6+noise(seed)*1.05),w=s*(.6+noise(seed*3)*.47);
  oval(ctx,x,y+s*.14,w*1.08,s*.27,'#1a3f4488');
  polygon(ctx,[[x-w,y],[x-w*.91,y-h*.64],[x-w*.35,y-h],[x+w*.54,y-h*.96],[x+w*.87,y-h*.53],[x+w*.74,y]],rock[seed%rock.length]);
  polygon(ctx,[[x-w*.91,y-h*.64],[x-w*.35,y-h],[x+w*.54,y-h*.96],[x+w*.02,y-h*.56],[x+w*.02,y-h*.32]],rock[(seed+2)%rock.length]);
  line(ctx,[[x+w*.28,y-h*.66],[x+w*.35,y-h*.45],[x+w*.14,y-h*.26],[x+w*.16,y-h*.07]],'#223d42',.12);
}
function toVo(ctx) {
  rect(ctx,0,0,100,58,gradient(ctx,0,0,0,58,['#9abfbd','#73abae','#398d99','#5faeab']));
  polygon(ctx,[[0,29],[10,27.9],[16,25.1],[23,26.2],[28,30],[38,30],[100,29],[100,31],[0,33]],'#a2bbb0');
  ripples(ctx,0,30,98,25,39,'#cae8d18e',90);
  polygon(ctx,[[0,44],[17,46],[29,44],[38,47],[47,46],[58,48],[67,47],[78,49],[84,48],[100,52],[100,57],[0,58]],'#749e8c');
  polygon(ctx,[[0,46],[17,47],[28,45.6],[39,48.4],[49,47],[58,49.4],[68,48.2],[78,51],[84,50],[100,53.7],[100,58],[0,59]],'#c2b68a');
  sow(ctx,48);
  line(ctx,[[0,46],[17,47],[29,45.6],[39,48.4],[49,47],[58,49.4],[68,48.2],[78,51],[84,50],[100,53.7]],'#e8e5c3',.53);
  for(let i=0;i<91;i++){
    const x=2+noise(i*17)*94,y=49.4+noise(i*5)*6.2;
    if(x<35||x>56)basalt(ctx,x,y,.4+noise(i*12)*1.64,20+i);
  }
  oval(ctx,50,50,24,3.78,'#30494455');
  // Keep the arch opening transparent so the tide stays visible through it.
  ctx.beginPath();
  const arch=[[22,51],[25.5,47],[29,43.4],[35.5,39.3],[40.2,35.6],[44,33.55],[49,32.2],
    [52,31.7],[55,31.9],[56.7,33.2],[59.5,33.6],[61.3,35.5],[64.4,35.95],[66.1,38.5],
    [69,39.7],[73,45.7],[77.6,47.9],[81,50.6],[68,51.5],[63.7,50.5],[57.8,50.6],
    [44,51.2],[38.6,50.6],[31,52]];
  arch.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  ctx.moveTo(39.2,50.8);ctx.bezierCurveTo(42.1,47.3,43.3,42.4,48.8,38.7);
  ctx.bezierCurveTo(53.8,35.1,57.3,39.1,59.7,42.1);ctx.bezierCurveTo(62.0,44.3,62.7,48.8,64.4,50.9);ctx.closePath();
  ctx.fillStyle=gradient(ctx,45,32,55,51,['#4a4e46','#393b34','#222e2c']);ctx.fill('evenodd');
  ctx.save();ctx.clip('evenodd');
  for(let i=0;i<53;i++){
    const x=25+noise(i*17+3)*53,y=34+noise(i*23+7)*17,len=2+noise(i*12)*8;
    polygon(ctx,[[x,y],[x+len*.48,y-1],[x+len,y-.5],[x+len*.88,y+.65],[x+len*.16,y+1.1]],rock[i%5]+'b3');
  }
  ctx.restore();
  for(const [x,y,s] of [[22,51,1.8],[69,52,1.45],[77,51,2.1],[33,51,1.2],[18,53,1.2],[82,51,1.15]])basalt(ctx,x,y,s,Math.round(x));
  ripples(ctx,39,48,22,2.5,132,'#e9f0ca9d',9);
}

function fruit(ctx,x,y,s,seed) {
  oval(ctx,x,y,s*.87,s*.45,'#a87849');
  oval(ctx,x,y-.13*s,s*.76,s*.31,'#77533d');
  for(let i=0;i<9;i++){
    const px=x+(noise(i*23+seed)-.5)*s*1.42,py=y-.14*s+(noise(i*17+seed)-.5)*s*.36;
    oval(ctx,px,py,.18*s,.12*s,['#e7ab56','#d7af57','#b8bc67','#e18553','#7d9d58'][(seed+i)%5]);
  }
}
function marketBoat(ctx,x,y,size,seed,cover) {
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  oval(ctx,.9,.85,8.3,1.28,'#26595a4b',-.05);
  polygon(ctx,[[-9,.7],[-7.7,-.9],[-3.8,-1.25],[6.7,-1.3],[9.7,-2.6],[8.4,.1],[7.1,2.1],[-6.3,2.3]],'#513f36','#855b3e',.3);
  polygon(ctx,[[-8.1,.03],[-5.5,-.96],[7,-1.45],[8.35,-1.93],[6.95,-.08],[-5.6,1.31]],'#a5784c');
  line(ctx,[[-8.65,.35],[-6.35,1.88],[7.45,1.4],[9.33,-1.75]],'#ce9b67',.28);
  for(let i=0;i<7;i++)line(ctx,[[-5.3+i*1.68,-.73],[-5.55+i*1.68,.93]],'#c6a0777a',.15);
  if(cover){
    for(const px of [-4,3.8]){
      line(ctx,[[px,-5.8],[px-.35,.29]],'#665143',.2);
      line(ctx,[[px+1.1,-5.8],[px+.8,-.41]],'#baa27b',.16);
    }
    const fabric=['#8aa89e','#a69469','#ad765c','#a3ab7d'][seed%4];
    polygon(ctx,[[-5.35,-6.05],[3.75,-6.42],[6,-4.6],[-2.71,-4.1]],fabric,'#d0c2a0',.16);
    polygon(ctx,[[-2.71,-4.1],[6,-4.6],[5.98,-4.00],[-2.58,-3.56]],'#6d7770');
    for(let k=0;k<5;k++)line(ctx,[[-5.2+k*1.94,-5.92],[-2.84+k*1.94,-4.16]],'#e6d9aa92',.085);
  }
  for(let i=0;i<5;i++)fruit(ctx,-5.3+i*2.12,.04-i*.15,.60+noise(i+seed)*.27,seed+i);
  line(ctx,[[5.2,-.4],[5.9,-9.2]],'#d3b177',.29);
  line(ctx,[[5.9,-8.8],[7.2,-8.52]],'#ccab76',.17);
  oval(ctx,6.9,-8.22,.48,.69,'#babb6a',-.21);
  oval(ctx,6.75,-8.41,.37,.26,'#d9c888');
  oval(ctx,7.27,-7.95,.21,.39,'#dab470',-.25);
  ripples(ctx,-9.8,2.45,19.0,1.0,seed,'#b6cbaeaa',6);
  ctx.restore();
}
function caiRang(ctx) {
  rect(ctx,0,0,100,55,gradient(ctx,0,0,0,55,['#a2bba8','#7fa991','#4c8079','#648e7c']));
  ranges(ctx,20,['#9bb09a','#809d84','#66896f'],68);
  polygon(ctx,[[0,23],[14,22],[30,23],[46,21],[62,22],[78,20],[100,20],[100,28],[88,28],[76,29],[59,28.5],[43,30],[28,27],[12,28],[0,28]],'#69866a');
  for(let i=0;i<16;i++) {
    const x=1+i*6.2,y=24+noise(i*7)*3;
    if(i%3===0)tree(ctx,x,y,.56+noise(i)*.34,17+i);
    else paintGouacheProp(ctx,'cottage',x+2.1,y,horizontalMeters(5),i%2===0,drawing?.region||'mekong');
  }
  polygon(ctx,[[0,28],[14,28],[28,27],[43,30],[59,28.5],[76,29],[88,28],[100,28],[100,48],[77,47],[57,52],[39,54],[15,56],[0,54]],gradient(ctx,56,25,44,56,['#628c80','#4e857b','#719b86']));
  sow(ctx,34,[[[0,32],[22,30],[24,78],[0,80]],[[78,30],[100,32],[100,80],[76,78]]]);
  ripples(ctx,0,28,97,26,26,'#d0d4b490',95);
  const boats=[[19,34,.52,2,0],[63,32,.45,7,1],[84,33,.57,11,0],[38,37,.68,5,1],[62,40,.68,9,0],[17,44,.79,14,1],[43,47,1,3,1],[69,47,.83,12,1],[91,43,.76,6,1]];
  for(const [x,y,s,seed,cover] of boats)marketBoat(ctx,x,y,s,seed,cover);
  polygon(ctx,[[56,57],[53.9,51.7],[58.7,48.8],[66,53.8],[65.3,56.9]],'#97754d');
  for(let i=0;i<9;i++){
    const t=i/9;
    line(ctx,[[55.8-t*1.9,56.3-t*4.4],[65.2-t*.52,56.1-t*4.4]],i%2===0?'#d4b681':'#b99565',.21);
  }
  stoneRail(ctx,57.4,56.2,54.5,51.7);
}

const scenes={
  'cau-rong':bridge,
  'chua-minh-duc':minhDuc,
  'nui-thien-an':thienAn,
  'cong-to-vo':toVo,
  'cai-rang':caiRang
};

export const featuredStops={
  'cau-rong':{x:92,y:54,label:'Lối lên cầu'},
  'chua-minh-duc':{x:57,y:57,label:'Bậc thềm chùa'},
  'nui-thien-an':{x:49,y:57,label:'Lối lên chùa Thiên Ấn'},
  'cong-to-vo':{x:43,y:57,label:'Điểm ngắm cổng đá'},
  'cai-rang':{x:59,y:60,label:'Cầu tàu chợ nổi'}
};

export function paintFeatured(ctx,key,place) {
  if(!Object.hasOwn(scenes,key))return false;
  drawing=place||null;
  ctx.save();
  ctx.lineCap='round';ctx.lineJoin='round';
  scenes[key](ctx);
  ctx.restore();
  drawing=null;
  return true;
}
