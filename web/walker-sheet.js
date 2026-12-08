import {paintWalker} from './walker-art.js';

export const FRAME_WIDTH=128,FRAME_HEIGHT=196,SHEET_MARGIN=3,SHEET_SPACING=6,EXTRUDE=3;
const COLUMNS=24;
const DIRECTIONS=['south','north','east','west'];
const COLUMN_STRIDE=FRAME_WIDTH+SHEET_SPACING;
const ROW_STRIDE=FRAME_HEIGHT+SHEET_SPACING;
export const SHEET_WIDTH=3216,SHEET_HEIGHT=808;
const directionRow={south:0,north:1,east:2,west:3,down:0,up:1,right:2,left:3};
const cache=new Map();
const stats={bakes:0,cellPaints:0};

if(EXTRUDE*2>SHEET_SPACING||EXTRUDE>SHEET_MARGIN)throw new Error('Extrusion bands would share pixels');
if(SHEET_MARGIN*2+COLUMNS*FRAME_WIDTH+(COLUMNS-1)*SHEET_SPACING!==SHEET_WIDTH)throw new Error('Sheet width');
if(SHEET_MARGIN*2+DIRECTIONS.length*FRAME_HEIGHT+(DIRECTIONS.length-1)*SHEET_SPACING!==SHEET_HEIGHT)throw new Error('Sheet height');

export function sheetStats(){
  return {bakes:stats.bakes,cellPaints:stats.cellPaints};
}

export function frameOrigin(direction,walking,phase){
  const row=Object.hasOwn(directionRow,direction)?directionRow[direction]:0;
  let column=0;
  if(walking){
    const angle=Number.isFinite(phase)?(phase%1+1)%1:0;
    column=Math.round(angle*COLUMNS)%COLUMNS;
  }
  return {x:SHEET_MARGIN+column*COLUMN_STRIDE,y:SHEET_MARGIN+row*ROW_STRIDE};
}

if(frameOrigin('south',false,0).x!==3||frameOrigin('south',false,0).y!==3)throw new Error('south-00');
if(frameOrigin('west',true,23/24).x!==3085||frameOrigin('west',true,23/24).y!==609)throw new Error('west-23');

function pairKey(look){
  const body=look?.body==='male'?'male':'female';
  const outfit=typeof look?.outfit==='string'&&look.outfit?look.outfit:'ao-dai-red';
  return body+'\0'+outfit;
}

// Repeat the cell's edge pixels, alpha included, into the 3 px outside the cell.
// Adjacent cells abut on that band and do not write the same destination pixel.
export function stampCell(ctx,image,originX,originY){
  const pad=EXTRUDE,sw=FRAME_WIDTH,sh=FRAME_HEIGHT,w=sw+pad*2,h=sh+pad*2;
  const out=ctx.createImageData(w,h);
  const src=image.data,dst=out.data;
  for(let y=0;y<h;y++){
    const sy=y<pad?0:y>=pad+sh?sh-1:y-pad;
    for(let x=0;x<w;x++){
      const sx=x<pad?0:x>=pad+sw?sw-1:x-pad;
      const si=(sy*sw+sx)*4,di=(y*w+x)*4;
      dst[di]=src[si];dst[di+1]=src[si+1];dst[di+2]=src[si+2];dst[di+3]=src[si+3];
    }
  }
  ctx.putImageData(out,originX-pad,originY-pad);
}

export function bakeSheet(document,look){
  const key=pairKey(look);
  const hit=cache.get(key);
  if(hit)return hit;
  const split=key.indexOf('\0');
  const body=key.slice(0,split),outfit=key.slice(split+1);
  const sheet=document.createElement('canvas');
  sheet.width=SHEET_WIDTH;sheet.height=SHEET_HEIGHT;
  const ctx=sheet.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const cell=document.createElement('canvas');
  cell.width=FRAME_WIDTH;cell.height=FRAME_HEIGHT;
  const cellCtx=cell.getContext('2d',{willReadFrequently:true});
  for(let row=0;row<DIRECTIONS.length;row++){
    const direction=DIRECTIONS[row];
    for(let column=0;column<COLUMNS;column++){
      // Column 0 is the standing pose. Columns 1..23 are walking at phase/24.
      const walking=column!==0;
      const phase=walking?column/COLUMNS:0;
      paintWalker(cell,{body,outfit,direction,walking,phase});
      const origin=frameOrigin(direction,walking,phase);
      if(origin.x!==SHEET_MARGIN+column*COLUMN_STRIDE||origin.y!==SHEET_MARGIN+row*ROW_STRIDE){
        throw new Error('Frame origin drifted from the column');
      }
      stampCell(ctx,cellCtx.getImageData(0,0,FRAME_WIDTH,FRAME_HEIGHT),origin.x,origin.y);
      stats.cellPaints++;
    }
  }
  stats.bakes++;
  const entry={canvas:sheet,frameOrigin};
  cache.set(key,entry);
  return entry;
}
