import {nextFrame,stopFrame} from './frame-clock.js';
import {screenAspect} from './world-scale.js';

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const calm=matchMedia('(prefers-reduced-motion: reduce)');

// Pick the camera magnification before drawing. A zoom always applies to the
// whole world, including people, feet, hit targets and collision geometry.
export function cameraFrame(viewW,viewH,span,kind,wide=false){
  const indoors=kind==='inside';
  const mobile=viewW<620;
  const lowerScale=mobile?29:38;
  const outdoorsScale=clamp(Math.min(viewW*.050,viewH*.050),lowerScale,56);
  const indoorsScale=Math.min(78,Math.max(mobile?38:43,(viewH-188)*screenAspect/span));
  const zoom=(indoors?indoorsScale:outdoorsScale)*(wide?.84:1);
  const width=Math.ceil(indoors?span*zoom:Math.max(viewW*1.04,viewH*screenAspect,span*zoom));
  const height=width/screenAspect;
  return {viewW,viewH,width,height,metersToPixels:width/span};
}

export function villageCamera({viewport,world,span}){
  let dims={viewW:0,viewH:0,width:0,height:0,metersToPixels:0};
  let actor={x:46,y:74},x=0,y=0,last=0,frame=0;
  let targetX=0,targetY=0,kind='village',wide=false;
  const horizon=world.querySelector('.world-distance');
  let shown='',shifted='';

  function paint(){
    const next='translate3d('+(-x).toFixed(2)+'px,'+(-y).toFixed(2)+'px,0)';
    if(next!==shown){world.style.transform=next;shown=next;}
    // The parallax used to be a custom property on the whole map, so every camera step restyled every descendant.
    const shift=(calm.matches?0:(x-(dims.width-dims.viewW)/2)*.09).toFixed(2)+'px';
    if(horizon&&shift!==shifted){horizon.style.transform='translate3d('+shift+',0,0)';shifted=shift;}
  }

  function bound(position,size,view,axis){
    if(size>=view)return clamp(position,0,size-view);
    return (size-view)*(axis==='y'&&kind==='inside'?.44:.5);
  }

  function target(immediate=false){
    const {viewW:w,viewH:h,width,height}=dims;
    const px=actor.x*width/100,py=actor.y*height/100;
    const center=kind==='tour'?.71:.66;
    const goalX=immediate?px-w*.5:clamp(targetX,px-w*.60,px-w*.40);
    const goalY=immediate?py-h*center:clamp(targetY,py-h*(center+.12),py-h*(center-.15));
    targetX=bound(goalX,width,w,'x');targetY=bound(goalY,height,h,'y');
  }

  function animate(time){
    frame=0;
    const dt=last?Math.min(85,time-last):16;
    last=time;
    const ease=calm.matches?1:1-Math.exp(-dt/85);
    x+=(targetX-x)*ease;y+=(targetY-y)*ease;
    if(Math.abs(targetX-x)<.15&&Math.abs(targetY-y)<.15){x=targetX;y=targetY;last=0;paint();return;}
    paint();frame=nextFrame(animate);
  }

  function snap(point){
    actor={x:point.x,y:point.y};
    target(true);x=targetX;y=targetY;
    if(frame)stopFrame(frame);
    frame=0;last=0;paint();
  }

  function resize(){
    const {clientWidth:w,clientHeight:h}=viewport;
    if(!w||!h)return;
    dims=cameraFrame(w,h,span(),kind,wide);
    world.style.width=dims.width+'px';world.style.height=dims.height+'px';
    world.style.setProperty('--meters-to-pixels',dims.metersToPixels.toFixed(3)+'px');
    snap(actor);
  }

  new ResizeObserver(resize).observe(viewport);
  resize();
  return {
    snap,
    setScene(value){kind=value;viewport.dataset.kind=value;resize();},
    viewWide(value){wide=value;resize();},
    follow(point){
      actor={x:point.x,y:point.y};target();
      if(!frame&&(Math.abs(x-targetX)>.15||Math.abs(y-targetY)>.15))frame=nextFrame(animate);
    }
  };
}
