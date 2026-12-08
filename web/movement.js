import {nextFrame,stopFrame} from './frame-clock.js';
import {createNavigation} from './navigation.js';
import {paceScale} from './bike-pace.js';

const keys={
  w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],
  arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]
};

export function villageMovement({map,onFrame,onStop,onBlocked,onEdge,canWrap,isActive}) {
  let position={x:31,y:74,face:1,direction:'south',phase:0,walking:false},navigation=createNavigation();
  let goal=null,route=[],frame=0,lastTime=0,speed=0,started=false,edgePending=false,paceMode='walk';
  const pressed=new Set();
  // Reading the map size inside a step forces layout after the style writes of the previous step.
  let viewW=1,viewH=1,parentH=650;
  function readView(){
    viewW=Math.max(1,map.clientWidth);
    viewH=Math.max(1,map.clientHeight);
    parentH=map.parentElement?.clientHeight||650;
  }
  readView();
  const viewObserver=new ResizeObserver(readView);
  viewObserver.observe(map);
  if(map.parentElement)viewObserver.observe(map.parentElement);
  const scaleY=()=>viewW/viewH;
  const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)/scaleY());
  const width=()=>viewW;
  // Hệ số nằm ngoài kẹp 115–174 để trần đi bộ không nuốt nhịp xe.
  const strideSpeed=()=>Math.max(115,Math.min(174,parentH*.20))*100/width()*paceScale(paceMode);

  function translate(dx,dy) {
    // Small substeps prevent a dropped frame from crossing a thin wall.
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.38));
    const startX=position.x,startY=position.y;
    for(let i=0;i<count;i++){
      const x=position.x+dx/count,y=position.y+dy/count;
      if(navigation.clear(x,y)){position.x=x;position.y=y;continue;}
      if(navigation.clear(x,position.y))position.x=x;
      if(navigation.clear(position.x,y))position.y=y;
    }
    const mx=position.x-startX,my=(position.y-startY)/scaleY();
    const traveled=Math.hypot(mx,my);
    if(traveled>.001){
      position.phase=(position.phase+traveled*viewW/100/Math.max(30,Math.min(62,parentH*.068)))%1;
      position.direction=Math.abs(mx)>=Math.abs(my)*.88?(mx<0?'west':'east'):(my<0?'north':'south');
      if(Math.abs(mx)>.025)position.face=mx<0?-1:1;
    }
    return traveled>.001;
  }
  function finish(destination) {
    lastTime=0;speed=0;goal=null;route=[];position.walking=false;
    onFrame(position,null);
    const wasMoving=started;started=false;
    if(wasMoving||destination)onStop(position,destination);
  }
  function tick(timestamp) {
    frame=0;
    if(edgePending)return;
    if(!isActive()){reset();return;}
    const dt=lastTime?Math.max(.001,Math.min((timestamp-lastTime)/1000,.085)):.017;
    lastTime=timestamp;
    const maxSpeed=strideSpeed();
    speed=Math.min(maxSpeed,speed+maxSpeed*dt*7.4);
    if(route.length) {
      const target=route[0];
      const braking=route.length===1?Math.min(1,Math.max(.55,distance(position,target)*width()/2500)):1;
      let remaining=dt*speed*1.22*braking;
      while(route.length&&remaining>.001) {
        const target=route[0],length=distance(position,target);
        if(length<=.035){route.shift();continue;}
        const hop=Math.min(1,remaining/length);
        const moved=translate((target.x-position.x)*hop,(target.y-position.y)*hop);
        started||=moved;
        if(!moved){finish();return;}
        if(distance(position,target)<.035)route.shift();
        if(hop<1)break;
        remaining-=length;
      }
      if(!route.length){finish(goal?.destination);return;}
      position.walking=true;
    } else if(pressed.size) {
      let dx=0,dy=0;
      for(const k of pressed){dx+=keys[k][0];dy+=keys[k][1];}
      const norm=Math.hypot(dx,dy);
      if(norm){
        const side=Math.sign(dx);
        if(side&&(side>0?position.x>95.72:position.x<4.28)&&canWrap?.(position.y)){
          edgePending=true;position.walking=false;onFrame(position,null);onEdge?.(side);return;
        }
        const step=speed*dt/norm;
        position.walking=translate(dx*step,dy*step*scaleY());
        started||=position.walking;
      }else position.walking=false;
    } else {finish();return;}
    onFrame(position,goal);
    animate();
  }
  function animate(){if(!frame&&!edgePending)frame=nextFrame(tick);}
  function reset() {
    if(frame)stopFrame(frame);
    frame=0;lastTime=0;speed=0;goal=null;route=[];pressed.clear();started=false;edgePending=false;position.walking=false;
    onFrame(position,null);
  }
  function adopt(x,y,continueWalk=false){
    const held=continueWalk?[...pressed]:[];
    reset();Object.assign(position,navigation.safe({x,y}));onFrame(position,null);
    for(const key of held)pressed.add(key);
    if(pressed.size)animate();
  }
  return {
    position:()=>position,
    reset,
    resumeEdge(){edgePending=false;lastTime=0;animate();},
    releaseKeys(){if(pressed.size){pressed.clear();animate();}},
    adopt,
    pace(mode){paceMode=mode==='bike'?'bike':'walk';},
    mounted(){return paceMode==='bike';},
    obstacles(regions){navigation=createNavigation(regions);},
    keepOnGround(){
      if(!navigation.clear(position.x,position.y))adopt(position.x,position.y);
    },
    distance(x,y){return distance(position,{x,y});},
    walk(x,y,destination=null) {
      pressed.clear();
      const target=navigation.safe({x,y});
      const proposed=navigation.path(position,target);
      if(!proposed.length){onBlocked?.();return;}
      const stop=proposed.at(-1);
      route=proposed;goal={...stop,destination};lastTime=0;
      onFrame(position,goal);animate();
    },
    keydown(e) {
      const key=e.key.toLowerCase();
      if(!keys[key]||!isActive()||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return false;
      goal=null;route=[];
      if(!edgePending&&!pressed.has(key)){
        const [dx,dy]=keys[key];
        position.walking=translate(dx*strideSpeed()*.018,dy*strideSpeed()*.018*scaleY());
        started||=position.walking;
        onFrame(position,null);
      }
      pressed.add(key);animate();return true;
    },
    keyup(e){if(pressed.delete(e.key.toLowerCase()))animate();}
  };
}
