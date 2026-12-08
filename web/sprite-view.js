import {avatarFrameMeters} from './world-scale.js';
import {residentLines,residentBubble} from './npc-catalog.js';
import {createNavigation} from './navigation.js';
import {nextFrame,stopFrame} from './frame-clock.js';
import {bakeSheet,FRAME_HEIGHT,FRAME_WIDTH,SHEET_HEIGHT,SHEET_WIDTH} from './walker-sheet.js';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const backgroundSize=`${SHEET_WIDTH/FRAME_WIDTH*100}% ${SHEET_HEIGHT/FRAME_HEIGHT*100}%`;
const sheetUrl=new WeakMap();
const shown=new WeakMap();

function urlFor(canvas){
  let url=sheetUrl.get(canvas);
  if(!url){
    url=canvas.toDataURL();
    sheetUrl.set(canvas,url);
  }
  return url;
}

export function sprite(node,look,point={}){
  if(!node)return;
  const walking=Boolean(point.walking&&!reduced.matches);
  const baked=bakeSheet(node.ownerDocument||document,look);
  const url=urlFor(baked.canvas);
  const origin=baked.frameOrigin(point.direction||'south',walking,point.phase||0);
  // Map one 128×196 cell onto the element. The 3 px extrusion stays outside.
  const position=`${origin.x/(SHEET_WIDTH-FRAME_WIDTH)*100}% ${origin.y/(SHEET_HEIGHT-FRAME_HEIGHT)*100}%`;
  const state=shown.get(node);
  if(!state||state.url!==url){
    if(node.tagName==='CANVAS'){
      if(node.width!==FRAME_WIDTH)node.width=FRAME_WIDTH;
      if(node.height!==FRAME_HEIGHT)node.height=FRAME_HEIGHT;
    }
    node.style.backgroundImage=`url("${url}")`;
    node.style.backgroundRepeat='no-repeat';
    node.style.backgroundSize=backgroundSize;
    node.style.backgroundPosition=position;
    shown.set(node,{url,position});
    return;
  }
  if(state.position!==position){
    node.style.backgroundPosition=position;
    state.position=position;
  }
}

export function walker(name,kind='avatar'){
  const node=document.createElement('div');
  node.className='avatar '+kind;
  node.innerHTML='<span class="ground-shadow"></span><span class="body"><span class="sheet" aria-hidden="true"></span></span><small></small>';
  node.lastElementChild.textContent=name;
  node.lastElementChild.hidden=!name;
  return node;
}

export function positionWalker(node,look,point){
  // Feet stay on the percent point. The stylesheet already applies translate(-50%, -100%).
  // An inline translate3d every step was slower on this GPU, so motion stays on left/top.
  // Rewrite a property only when the string changes: z-index and height stay put while walking.
  const left=point.x+'%',top=point.y+'%';
  if(node.style.left!==left)node.style.left=left;
  if(node.style.top!==top)node.style.top=top;
  const stack=String(100+Math.round(point.y));
  if(node.style.zIndex!==stack)node.style.zIndex=stack;
  // Actor scale follows the same ruler as the doorway and furniture. The
  // frame is larger than the art, so size it by the visible crown and soles.
  const height=avatarFrameMeters(look.body).toFixed(4);
  if(node.style.getPropertyValue('--person-height')!==height)node.style.setProperty('--person-height',height);
  sprite(node.querySelector('.sheet'),look,point);
}

export function visitors(container,onChange) {
  let walkers=[],frame=0,last=0;
  function paint(item,now){
    const {node,npc,point}=item;
    positionWalker(node,npc,point);
    node.dataset.reaction=item.reactUntil>now?item.verb:'';
    node.querySelector('.npc-speech').hidden=!(item.reactUntil>now);
  }
  function draw(now){
    frame=nextFrame(draw);
    if(now-last<36)return;
    const dt=last?Math.min(now-last,110)/1000:0;
    last=now;
    for(const item of walkers){
      const {npc,legs,total}=item;
      const fleeing=item.verb==='hit'&&item.reactUntil>now;
      const walking=total>0&&!reduced.matches&&item.hold<now&&(fleeing||item.wait<now&&item.reactUntil<now);
      if(walking){
        const previous=item.travel;
        item.travel=(previous+dt*npc.speed*(fleeing?2.25:1))%total;
        if(item.travel<previous)item.wait=now+npc.pause*1000;
        const leg=legs.find(leg=>item.travel<leg.end)||legs.at(-1);
        const t=(item.travel-leg.start)/leg.size;
        item.point={x:leg.a.x+(leg.b.x-leg.a.x)*t,y:leg.a.y+(leg.b.y-leg.a.y)*t,
          direction:leg.direction,phase:item.travel/3.1};
      }
      item.point.walking=walking;
      paint(item,now);
    }
    onChange();
  }
  function get(id){return walkers.find(item=>item.npc.id===id);}
  return {
    get,
    nearest(distance,radius){
      let closest;
      for(const item of walkers){
        const d=distance(item.point.x,item.point.y);
        if(d<radius){closest=item;radius=d;}
      }
      return closest;
    },
    release(){for(const item of walkers)item.hold=0;},
    react(event,score=0){
      const item=get(event.npc);
      if(!item)return;
      item.hold=0;item.verb=event.verb;item.reactUntil=performance.now()+(event.verb==='hit'?4700:2700);
      item.node.querySelector('.npc-speech').textContent=residentBubble(event.verb,score);
      paint(item,performance.now());
    },
    set(list,solid){
      if(frame)stopFrame(frame);
      frame=0;last=0;container.replaceChildren();
      const navigation=list.length?createNavigation(solid):null;
      walkers=list.map((npc,index)=>{
        let total=0;
        const waypoints=npc.route.map(([x,y])=>navigation.safe({x,y}));
        const legs=waypoints.flatMap((a,i)=>{
          const route=navigation.path(a,waypoints[(i+1)%waypoints.length]);
          return route.flatMap((b,j)=>{
            const startPoint=j?route[j-1]:a,dx=b.x-startPoint.x,dy=b.y-startPoint.y;
            const size=Math.hypot(dx,dy*.57);
            if(size<.001)return [];
            const start=total;total+=size;
            return [{a:startPoint,b,size,start,end:total,
              direction:Math.abs(dx)>=Math.abs(dy)*.57?(dx>=0?'east':'west'):(dy>=0?'south':'north')}];
          });
        });
        const node=walker(npc.name,'npc');
        const button=document.createElement('button');
        button.type='button';button.className='npc-target';button.dataset.npc=npc.id;
        button.setAttribute('aria-label','Gặp '+npc.name+' · '+npc.role);
        const bubble=document.createElement('span');
        bubble.className='npc-speech';bubble.hidden=true;
        node.append(button,bubble);
        container.append(node);
        const travel=total>0?(index*9.6)%total:0;
        const leg=legs.find(seg=>travel<seg.end);
        const point=leg?{x:leg.a.x,y:leg.a.y,direction:leg.direction}:waypoints[0];
        const item={npc,node,point,total,legs,travel,hold:0,wait:0,reactUntil:0,verb:''};
        paint(item,performance.now());
        return item;
      });
      if(walkers.length)frame=nextFrame(draw);
    }
  };
}
