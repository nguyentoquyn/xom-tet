// Pure footstep surface. No audio files and no browser globals.
import {groundMeters,laneMeters} from './world-scale.js';

const STEP_SOUNDS={
  dirt:{frequency:128,duration:0.05,type:'triangle'},
  wood:{frequency:392,duration:0.028,type:'square'},
  wet:{frequency:210,duration:0.042,type:'sine'}
};
const boardwalkHalf=groundMeters(laneMeters.boardwalk)/2;

function raining(weather){
  return weather==='rain'||weather?.weather==='rain';
}
function reducedOn(reduced){
  return reduced===true||reduced?.matches===true;
}
function nearPath(point,path,half){
  if(!Array.isArray(path)||path.length===0)return false;
  if(!Number.isFinite(point?.x)||!Number.isFinite(point?.y))return false;
  let best=Infinity;
  const last=path.length-1;
  for(let i=0;i<(path.length===1?1:last);i++){
    const a=path[Math.min(i,last)],b=path[Math.min(i+1,last)];
    const x1=a?.[0],y1=a?.[1],x2=b?.[0],y2=b?.[1];
    if(!Number.isFinite(x1)||!Number.isFinite(y1)||!Number.isFinite(x2)||!Number.isFinite(y2))continue;
    const dx=x2-x1,dy=y2-y1,len=dx*dx+dy*dy;
    const t=len===0?0:Math.max(0,Math.min(1,((point.x-x1)*dx+(point.y-y1)*dy)/len));
    const dist=Math.hypot(point.x-(x1+dx*t),point.y-(y1+dy*t));
    if(dist<best)best=dist;
  }
  return best<=half;
}

export function onStreamDeck(point,scene){
  const stream=scene?.layout?.stream;
  if(!stream||!point)return false;
  return Math.abs(point.y-stream.crossY)<stream.halfDeck+.45
    && Math.abs(point.x-stream.crossX)<stream.halfLength+.7;
}
function onBoardwalk(point,scene){
  if(scene?.layout?.main!=='boardwalk')return false;
  const path=scene.walkways||scene.layout?.walk;
  return nearPath(point,path,boardwalkHalf);
}

export function surfaceFor(point,scene,weather){
  if(raining(weather))return 'wet';
  if(onStreamDeck(point,scene)||onBoardwalk(point,scene))return 'wood';
  return 'dirt';
}
export function stepSound(surface){
  const spec=STEP_SOUNDS[surface]||STEP_SOUNDS.dirt;
  return {frequency:spec.frequency,duration:spec.duration,type:spec.type};
}
export function rhythmSound(phase,previous,surface,reduced){
  if(!Number.isFinite(phase))return null;
  const step=Math.floor(phase*2);
  const crossed=previous!==-1&&step!==previous;
  if(!crossed||reducedOn(reduced))return null;
  return stepSound(surface);
}
