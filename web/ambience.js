import {nextFrame,stopFrame,effectsInterval} from './frame-clock.js';
import {onStreamDeck,rhythmSound,surfaceFor} from './footstep-surface.js';
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
const villageWater={
  'central-foothills':[[88,67,11,22]],
  'central-plain':[[81,60,16,30]],
  'mekong-plain':[[82,62,15,26]],
  'north-island':[[85,55,13,34]],
  'volcanic-island':[[87,40,12,21]],
  'central-island':[[78,65,21,24]],
  'south-island':[[82,51,17,20]]
};

export function movingScenery(canvas) {
  const ctx=canvas.getContext('2d');
  let scene=null, frame=0, last=0, foot=-1, soundStep=-1, audio=null;
  const dust=[];
  function paintDust(time){
    for(let i=dust.length-1;i>=0;i--){
      const puff=dust[i],t=(time-puff.start)/(puff.wet?300:540);
      if(t>=1){dust.splice(i,1);continue;}
      ctx.fillStyle=puff.wet?'rgba(208,234,242,'+((1-t)*.68)+')':'rgba(219,190,137,'+((1-t)*.31)+')';
      const lift=puff.wet?Math.sin(t*Math.PI)*.62:t*.72;
      ctx.beginPath();ctx.ellipse(puff.x+puff.dx*t,puff.y-lift,
        puff.wet?.13:.21+.37*t,puff.wet?.11:.17+.14*t,0,0,Math.PI*2);ctx.fill();
    }
  }
  function stop() {if(frame)stopFrame(frame);frame=0;}
  function playStep(spec){
    if(!spec||!Number.isFinite(spec.frequency)||!Number.isFinite(spec.duration)||spec.duration<=0)return;
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Context)return;
    try{
      if(!audio)audio=new Context();
      if(audio.state==='suspended')void audio.resume().catch(()=>{});
      const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
      osc.type=spec.type;
      osc.frequency.setValueAtTime(spec.frequency,t);
      gain.gain.setValueAtTime(0.055,t);
      gain.gain.exponentialRampToValueAtTime(0.0001,t+spec.duration);
      osc.connect(gain);gain.connect(audio.destination);
      osc.start(t);osc.stop(t+spec.duration);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
    }catch{/* no output */}
  }
  function draw(time) {
    frame=nextFrame(draw);
    if(time-last<effectsInterval()||document.hidden||lessMotion.matches||!scene)return;
    last=time;
    if(canvas.width!==780||canvas.height!==440){canvas.width=780;canvas.height=440;}
    const seconds=time/1000;
    ctx.setTransform(7.8,0,0,4.4,0,0);
    ctx.clearRect(0,0,100,100);
    paintDust(time);
    if(scene.mirror){ctx.translate(100,0);ctx.scale(-1,1);}
    for(const water of scene.ripples||villageWater[scene.key]||[]){
      const [left,top,width,height]=water;
      for(let i=0;i<10;i++){
        const x=left+((i*31+seconds*.72)%17)/17*width;
        const y=top+((i*11)%13)/13*height;
        ctx.strokeStyle='rgba(255,251,214,'+(.13+.18*(Math.sin(seconds*2+i)*.5+.5))+')';
        ctx.lineWidth=.19;ctx.beginPath();
        ctx.ellipse(x,y,.65+(i%3)*.23,.24,0,.14,2.9);ctx.stroke();
      }
    }
    // Roots stay in the foreground while gusts bend the leaves.
    for(const [patch,center] of [8,21,79,94].entries()){
      for(let i=0;i<9;i++){
        const x=center+(i%5)*.51,y=84+patch%2*7+i*.15;
        const gust=Math.sin(seconds*1.8+x*.46+i*.36)*.52;
        const h=.62+i%4*.31;
        ctx.strokeStyle=i%3===0?'#e4c4689c':'#779b5dc9';
        ctx.lineWidth=.125;ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+gust*.38,y-h*.64,x+gust,y-h);ctx.stroke();
      }
    }
    const rains=canvas.parentElement?.dataset.weather==='rain';
    const market=scene.layout?.features==='square',shore=scene.layout?.features==='shore'||scene.layout?.features==='garlic';
    for(let i=0;i<(rains?0:market?14:6);i++){
      const w=i*17.375;
      const x=(((w+seconds*(.32+(i%4)*.12))%100)+100)%100;
      const y=(shore?22:48)+((i*13.27)%(shore?24:42))+Math.sin(seconds*.95+i)*1.1;
      const alpha=.05+.18*(Math.sin(seconds*1.8+i)*.5+.5);
      ctx.beginPath();
      ctx.fillStyle=market&&i%4===0?'rgba(255,217,126,'+alpha+')':'rgba(255,236,170,'+alpha*.58+')';
      ctx.ellipse(x,y,i%3===0?.22:.13,.2,.8,0,Math.PI*2);ctx.fill();
    }
    if(scene.feature==='boats'||scene.feature==='harbor'){
      const x=18+(seconds*.91)%57,y=32+Math.sin(seconds*1.5)*.38;
      ctx.fillStyle='#493423';ctx.beginPath();ctx.ellipse(x,y,1.72,.57,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#d7a256';ctx.fillRect(x-.9,y-.35,1.65,.46);
    }
    if(scene.feature==='waterfall'){
      const x=44+scene.seed%13;
      for(let i=0;i<18;i++){
        const line=i%8,xx=x-13+line*3.7+i%3*.33;
        const yy=(scene.wet?48:50)-15+(seconds*(5+i%3)+i*2.4)%13;
        ctx.strokeStyle='#eef9f486';ctx.lineWidth=.24;
        ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+.15,yy+.9);ctx.stroke();
      }
    }
    if(scene.key==='cau-rong'){
      for(let i=0;i<3;i++){
        const x=8+(seconds*(3.8+i*.15)+i*24)%83,y=44.5-x*.053;
        ctx.fillStyle=['#c99d6b','#713c34','#365762'][i];
        ctx.fillRect(x,y,1.36,.52);
        ctx.fillStyle='#c4d4c9';ctx.fillRect(x+.26,y-.24,.65,.31);
        ctx.fillStyle='#343d39';ctx.fillRect(x+.2,y+.42,.24,.19);ctx.fillRect(x+1,y+.42,.24,.19);
      }
    }
  }
  return {
    footsteps(point){
      if(!scene||!point){foot=-1;soundStep=-1;return;}
      const weather=canvas.parentElement?.dataset.weather;
      const surface=surfaceFor(point,scene,weather);
      if(!point.walking){foot=-1;soundStep=-1;return;}
      const step=Math.floor(point.phase*2);
      const sound=rhythmSound(point.phase,soundStep,surface,lessMotion);
      if(sound)playStep(sound);
      soundStep=step;
      if(lessMotion.matches){foot=-1;return;}
      if(onStreamDeck(point,scene)){foot=-1;return;}
      if(foot!==-1 && step!==foot){
        const start=performance.now(),x=point.x+(step?.33:-.33),wet=weather==='rain';
        for(const dx of [-.43,.18,.65])dust.push({x:x+dx*.4,y:point.y,start,dx,wet});
        if(dust.length>21)dust.splice(0,3);
      }
      foot=step;
    },
    set(next){
      scene=next;dust.length=0;foot=-1;soundStep=-1;stop();
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
      if(scene&&!lessMotion.matches)frame=nextFrame(draw);
    }
  };
}
