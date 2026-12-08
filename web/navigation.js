const left=4,right=96,top=9,bottom=93;
const step=1.6;
const columns=59, rows=54;

export function worldClamp(x,y) {
  return {x:Math.min(right,Math.max(left,x)),y:Math.min(bottom,Math.max(top,y))};
}
function contains(polygon,x,y) {
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const [ax,ay]=polygon[i], [bx,by]=polygon[j];
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
const footprint=[[0,0],[-.64,0],[.64,0],[0,-1],[0,1]];
const moves=[[-1,0],[0,-1],[1,0],[0,1],[-1,-1],[1,-1],[1,1],[-1,1]];

export function walkableGround(obstacles) {
  const regions=obstacles.map(polygon=>{
    const x=polygon.map(vertex=>vertex[0]),y=polygon.map(vertex=>vertex[1]);
    return {polygon,minX:Math.min(...x),maxX:Math.max(...x),minY:Math.min(...y),maxY:Math.max(...y)};
  });
  return (x,y)=>{
    if(x<left||x>right||y<top||y>bottom)return false;
    return !regions.some(({polygon,minX,maxX,minY,maxY})=>
      x>=minX-.7&&x<=maxX+.7&&y>=minY-1&&y<=maxY+1&&
      footprint.some(([dx,dy])=>contains(polygon,x+dx,y+dy)));
  };
}

export function createNavigation(obstacles=[]) {
  const clear=walkableGround(obstacles);
  function lineClear(a,b) {
    const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/.55));
    for(let i=1;i<=count;i++){
      if(!clear(a.x+(b.x-a.x)*i/count,a.y+(b.y-a.y)*i/count))return false;
    }
    return true;
  }
  const open=new Uint8Array(columns*rows);
  const points=Array.from({length:open.length},(_,i)=>{
    const point={x:left+(i%columns)*step,y:top+Math.floor(i/columns)*step};
    if(clear(point.x,point.y))open[i]=1;
    return point;
  });
  function nearest(point,visibleFrom=null) {
    let chosen=-1,best=Infinity;
    for(let i=0;i<open.length;i++){
      if(!open[i])continue;
      const q=points[i],metric=(q.x-point.x)**2+(q.y-point.y)**2*.52;
      if(metric>=best||(visibleFrom&&!lineClear(visibleFrom,q)))continue;
      chosen=i;best=metric;
    }
    return chosen;
  }
  function safe(point) {
    const clamped=worldClamp(point.x,point.y);
    return clear(clamped.x,clamped.y)?clamped:points[nearest(clamped)]||clamped;
  }
  function path(from,to) {
    const start=safe(from),end=safe(to);
    if(lineClear(start,end))return [end];
    const a=nearest(start,start), b=nearest(end,end);
    if(a<0||b<0)return [];
    const distance=(i,j)=>Math.hypot(points[i].x-points[j].x,(points[i].y-points[j].y)*.57);
    const cost=new Float64Array(open.length).fill(Infinity),previous=new Int32Array(open.length).fill(-1);
    const frontier=[a],queued=new Uint8Array(open.length);queued[a]=1;cost[a]=0;
    while(frontier.length){
      let next=0,score=Infinity;
      for(let i=0;i<frontier.length;i++){
        const f=cost[frontier[i]]+distance(frontier[i],b);
        if(f<score){next=i;score=f;}
      }
      const i=frontier[next];
      frontier[next]=frontier.at(-1);frontier.pop();queued[i]=0;
      if(i===b){
        const chain=[end];let p=b;
        while(p!==-1){chain.push(points[p]);p=previous[p];}
        chain.reverse();
        const route=[];let cursor=start,index=0;
        while(index<chain.length){
          let furthest=index;
          while(furthest+1<chain.length&&lineClear(cursor,chain[furthest+1]))furthest++;
          route.push(chain[furthest]);cursor=chain[furthest];index=furthest+1;
        }
        return route;
      }
      const x=i%columns,y=Math.floor(i/columns);
      for(const [dx,dy] of moves){
        const xx=x+dx,yy=y+dy,n=yy*columns+xx;
        if(xx<0||xx>=columns||yy<0||yy>=rows||!open[n])continue;
        if(dx&&dy&&(!open[y*columns+xx]||!open[yy*columns+x]))continue;
        const stepCost=cost[i]+Math.hypot(dx,dy*.57);
        if(stepCost>=cost[n]||!lineClear(points[i],points[n]))continue;
        cost[n]=stepCost;previous[n]=i;
        if(!queued[n]){queued[n]=1;frontier.push(n);}
      }
    }
    return [];
  }
  return {clear,safe,path};
}
