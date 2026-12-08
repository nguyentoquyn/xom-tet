import {nextFrame,effectsInterval} from './frame-clock.js';

export const weatherModes={
  auto:{name:'Tự động',icon:'◈'},clear:{name:'Trời quang',icon:'☀'},
  cloud:{name:'Nhiều mây',icon:'☁'},rain:{name:'Mưa rào',icon:'☂'},
  mist:{name:'Sương mỏng',icon:'≋'},wind:{name:'Gió mạnh',icon:'◇'}
};
export const daylightModes={
  auto:{name:'Theo giờ trong game'},
  morning:{name:'Bình minh',hour:6.6},
  noon:{name:'Ban ngày',hour:11.6},
  dusk:{name:'Chiều muộn',hour:17.2},
  night:{name:'Ban đêm',hour:21.3}
};
const dayLength=840000;
const born=performance.timeOrigin;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const wrap=(value,max)=>(value%max+max)%max;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const createSeed=(seed)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

export function gameLight(hour,weather,inside=false,lamp=false){
  const sun=clamp(Math.sin((hour-5.1)/14*Math.PI),0,1);
  const dusk=sun>0&&sun<.56;
  const wet=weather==='rain';
  const gray=weather==='cloud'||wet||weather==='mist';
  return {
    shadow:inside?(lamp?.21:.11):sun>.05?(gray?.12:.47)*(.58+sun*.42):.075,
    shear:inside?.28:hour<12?.82:.78*-1,
    length:inside?.32:dusk?.51:.29,
    shadowColor:inside?'#43271e':'#1c2d30',
    lantern:inside?Number(lamp):clamp((.70-sun)/.64,0,1),
    warm:inside?.045:dusk?.13:gray?.01:.029,
    shade:inside?'rgba(36,24,21,'+((1-sun)*(lamp?.20:.38)).toFixed(3)+')':
      'rgba(12,29,49,'+((1-sun)*(sun>.05?.30:.5)+(wet?.09:gray?.059:0)).toFixed(3)+')'
  };
}
function conditions(scene,mode,daylight){
  const elapsed=Date.now()-born;
  const hour=daylightModes[daylight].hour??wrap(9.3+elapsed/dayLength*24,24);
  const family=scene.layout?.family;
  const patterns=scene.wet||family?.includes('coast')?['clear','wind','cloud','rain']:
    ['forest','karst','terrace','highland'].includes(family)||scene.terrain==='mountain'?['clear','mist','cloud','rain']:
      ['clear','cloud','rain','clear','wind'];
  const slot=Math.floor(elapsed/193000);
  const weather=mode==='auto'?patterns[slot%patterns.length]:mode;
  return {hour,weather};
}

function roadPuddles(scene){
  if(scene.kind==='inside')return [];
  const road=scene.walkways||[[0,70],[22,70],[50,71],[72,70],[100,70]];
  const rand=createSeed(scene.seed||94);
  const spots=[];
  for(let i=0;i<13;i++){
    const x=7+i*7.02+rand();
    const right=road.findIndex(([px])=>px>=x);
    if(right<1)continue;
    const [lx,ly]=road[right-1],[rx,ry]=road[right];
    const y=ly+(ry-ly)*(x-lx)/(rx-lx)+(rand()-.5)*2.6;
    const stream=scene.layout?.stream;
    if(stream&&Math.abs(stream.topX-x)<10)continue;
    spots.push({x,y,rx:.5+rand()*1.4,phase:rand()});
  }
  return spots;
}

export function weatherLayer({map,ground,air,changed,preferences,shadowLayers}){
  const low=ground.getContext('2d'),high=air.getContext('2d');
  let scene=null,lastDraw=0,lastClock=0,light=null,weather='clear',lamps=[],propLamps=[],puddles=[],drawKey='',queued=false,painted=false;
  function refresh(force=false){
    if(!scene)return;
    const {mode,daylight}=preferences();
    const current=conditions(scene,mode,daylight),inside=scene.kind==='inside';
    weather=inside?'interior':current.weather;
    light=gameLight(current.hour,current.weather,inside,scene.state?.lamp);
    const nextKey=[scene.id,weather,inside?scene.state.lamp:'',light.shear,light.length].join('|');
    if(force||nextKey!==drawKey){drawKey=nextKey;propLamps=shadowLayers(light);}
    map.style.setProperty('--world-shade',light.shade);
    map.style.setProperty('--warm-light',light.warm.toFixed(3));
    map.style.setProperty('--shadow-opacity',light.shadow.toFixed(3));
    map.style.setProperty('--actor-shadow-x',Math.round(light.shear*27)+'px');
    map.style.setProperty('--actor-shadow-y',Math.round(light.length*19)+'px');
    changed(current,inside);
  }
  function snapRect(ctx,x,y,w,h,color,alpha){
    const px=100/ctx.canvas.width,py=100/ctx.canvas.height;
    const sx=Math.round(x/px/2)*2*px,sy=Math.round(y/py/2)*2*py;
    ctx.globalAlpha=alpha;
    ctx.fillStyle=color;
    ctx.fillRect(sx,sy,Math.max(2*px,w),Math.max(2*py,h));
    ctx.globalAlpha=1;
  }
  function glows(ctx,seconds){
    if(light.lantern<.02)return;
    const px=100/ctx.canvas.width,py=100/ctx.canvas.height;
    for(const [x,y,r,power] of [...lamps,...propLamps]){
      const strength=light.lantern*(power+.045*Math.sin(seconds*3+x));
      const steps=[[r,.28],[r*.62,.5],[r*.28,.85]];
      for(const [radius,alpha] of steps){
        const rw=Math.max(2,Math.round(radius/px/2)*2)*px;
        const rh=Math.max(2,Math.round((radius*.62)/py/2)*2)*py;
        snapRect(ctx,x-rw/2,y-rh/2,rw,rh,'#ffd27a',Math.min(1,strength*alpha));
      }
    }
  }
  function drawPuddles(t){
    const frame=reduce.matches?0:Math.floor(t*2)%2;
    for(const {x,y,rx} of puddles){
      snapRect(low,x-rx,y-rx*.2,rx*2,rx*.45,'#2f5558',.7);
      snapRect(low,x-rx*(frame?.2:.55),y-rx*.05,rx*(frame?.9:.4),rx*.16,'#b7d4cc',.85);
    }
  }
  function drawRain(t){
    const count=reduce.matches?0:90;
    const py=100/high.canvas.height;
    for(let i=0;i<count;i++){
      const batch=i%3;
      const y=wrap(i*31.273+t*(52+batch*18),108)-4;
      const x=wrap(i*17.313-t*(5+batch*2),105);
      snapRect(high,x,y,0,(4+batch*2)*py,['#b7d4cc','#d5ebe4','#fff6e4'][batch],[.45,.7,.9][batch]);
    }
  }
  function drawFog(){
    for(let i=0;i<5;i++)snapRect(high,i*18,28+i*7,16,5,'#d5ebe4',.22);
  }
  function drawWind(t){
    if(reduce.matches)return;
    const px=100/high.canvas.width;
    for(let i=0;i<14;i++){
      const x=wrap(i*19.2+t*(9+i%4),107)-3;
      const y=33+(i*13.28)%64;
      snapRect(high,x,y,6*px,0,i%3?'#c6a36a':'#fff6e4',.8);
    }
  }
  function drawShimmer(t){
    if(!scene||scene.kind==='inside'||weather==='rain'||weather==='mist')return;
    const frame=reduce.matches?0:Math.floor(t*2)%2;
    for(let i=0;i<8;i++){
      const x=6+((i*13+frame*5)%88);
      const y=(i%2?84:52)+frame*2+(i%4);
      snapRect(high,x,y,0,0,'#e7f4ee',.95);
    }
  }
  function update(time){
    if(!scene)return;
    if(time-lastClock>1800){lastClock=time;refresh();}
    const particles=['rain','mist','wind'].includes(weather);
    const movingLights=light.lantern>.02;
    const shimmer=scene.kind!=='inside'&&weather!=='rain'&&weather!=='mist';
    const due=particles?effectsInterval():shimmer?400:132;
    if((particles||movingLights||shimmer||painted)&&time-lastDraw>=due){
      lastDraw=time;
      const seconds=reduce.matches?0:time/1000;
      low.clearRect(0,0,100,100);high.clearRect(0,0,100,100);
      if(weather==='rain'){drawPuddles(seconds);drawRain(seconds);}
      else if(weather==='mist')drawFog();
      else if(weather==='wind')drawWind(seconds);
      else drawShimmer(seconds);
      glows(high,seconds);
      painted=particles||movingLights||shimmer;
    }
    nextFrame(update);
  }
  for(const [canvas,ctx] of [[ground,low],[air,high]]){
    canvas.width=880;canvas.height=495;
    ctx.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);
  }
  return {
    set(next){
      scene=next;
      puddles=roadPuddles(next);
      lamps=next.kind==='inside'?[[25.6,71.25,4.8,.72]]:
        next.life?[]:next.district===3?[[26.6,57.3,3,.64],[65.6,57.3,3,.64],[87.6,57.3,3,.64]]:
          [[7.56,44.31,3,.62],[53.56,44.31,3,.62],[94.56,44.31,3,.62]];
      refresh(true);
      if(!queued){queued=true;nextFrame(update);}
    },
    refresh,
    redrawShadows(){if(light)propLamps=shadowLayers(light);}
  };
}
