import {paintGouacheProp} from './village-gouache.js';

const frames={
  mango:[5, 49, 379, 442],
  palms:[384, 19, 383, 474],
  bamboo:[778, 24, 364, 469],
  mai:[1158, 96, 371, 398],
  cottage:[8, 607, 376, 318],
  stall:[396, 586, 362, 346],
  gate:[771, 570, 364, 363],
  basalt:[1152, 606, 374, 331],
};

export function environmentKit(ready,regional=false){
  const sprites=new Image();
  sprites.addEventListener('load',ready,{once:true});
  if(regional)sprites.frames=regionalFrames;
  sprites.src=regional?'/kits/regional-objects.webp':'/kits/village-objects.webp';
  return sprites;
}

export function drawEnvironmentObject(ctx,kit,type,x,y,width,flip=false,region){
  if(paintGouacheProp(ctx,type,x,y,width,flip,region))return true;
  if(!kit?.naturalWidth)return false;
  const frame=(kit.frames||frames)[type];
  if(!frame)return false;
  const [sx,sy,sw,sh]=frame;
  // Scene coordinates use percentages of a 16:9 canvas.
  const height=width*sh/sw*16/9;
  ctx.save();
  ctx.translate(x,y);
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(kit,sx,sy,sw,sh,-width/2,-height,width,height);
  ctx.restore();
  return true;
}

const regionalFrames={
  'coastal-house':[12, 44, 370, 456],
  'stilt':[382, 29, 389, 457],
  'pavilion':[773, 116, 398, 381],
  'garden':[1177, 59, 345, 428],
  'basket-boat':[8, 609, 367, 360],
  'flower-shop':[375, 554, 371, 421],
  'footbridge':[746, 609, 426, 348],
  'banana':[1172, 538, 355, 428],
};

export function depthCanvas(left,top,width,height,baseline){
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(width*8)*2;canvas.height=Math.ceil(height*4.5)*2;
  canvas.className='depth-prop';
  canvas.dataset.foot=baseline;
  canvas.style.cssText='left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%;z-index:'+(100+Math.round(baseline));
  const sx=canvas.width/width,sy=canvas.height/height;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(sx,0,0,sy,-left*sx,-top*sy);
  ctx.lineCap='round';ctx.lineJoin='round';
  return {canvas,ctx};
}

const propLightPoints={
  'coastal-house':[[.37,.81,2.2,.55],[.33,.41,2.1,.45]],
  cottage:[[.57,.75,2.5,.60],[.36,.58,1.8,.45]],
  pavilion:[[.5,.55,2.2,.55]],
  stall:[[.27,.41,2.25,.70],[.70,.38,2.2,.64]],
  gate:[[.20,.58,1.6,.38],[.79,.58,1.6,.38]],
  'flower-shop':[[.52,.60,2.5,.55]]
};

export function attachPropLights(tile,kit,kind,x,y,width,flip){
  const region=(kit?.frames||frames)[kind];
  const lights=propLightPoints[kind];
  if(!region||!lights)return;
  const height=width*region[3]/region[2]*16/9;
  tile.dataset.lights=JSON.stringify(lights.map(([px,py,radius,power])=>[
    x+((flip?1-px:px)-.5)*width,y-(1-py)*height,radius,power
  ]));
}
