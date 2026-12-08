// One browser frame drives movement, camera, visitors and decorative effects.
// Only decorative work is throttled when frames consistently arrive late.
const callbacks=new Map();
let nextId=0, frame=0, last=0, elapsed=0, samples=0, low=false, externalClock=false;
export const effectsInterval=()=>low?100:50;
function wake(){
  if(!externalClock && !frame && callbacks.size && !document.hidden)frame=requestAnimationFrame(tick);
}
function tick(time){
  frame=0;
  if(document.hidden)return;
  if(last && time-last<200){
    samples++;
    elapsed+=time-last;
    if(samples>=60){
      const mean=elapsed/samples;
      low=low?mean>21:mean>28;
      document.documentElement.dataset.frameMs=mean.toFixed(1);
      elapsed=0;samples=0;
    }
  }
  last=time;
  const handles=[...callbacks.keys()];
  for(const id of handles){
    const fn=callbacks.get(id);
    callbacks.delete(id);
    if(fn){
      try{fn(time);}catch(error){reportError(error);}
    }
  }
  wake();
}
export function useEngineClock(subscribe){
  cancelAnimationFrame(frame);
  frame=0;last=0;elapsed=0;samples=0;externalClock=true;
  subscribe(time=>{if(callbacks.size)tick(time);});
}
export function nextFrame(fn){
  const id=++nextId;
  callbacks.set(id,fn);wake();return id;
}
export function stopFrame(id){callbacks.delete(id);}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0;elapsed=0;samples=0;}
  else wake();
});
