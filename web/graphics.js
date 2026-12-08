import {useEngineClock} from './frame-clock.js';

const phaserURL='https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js';

export function createGraphics(map,source){
  const surface=document.createElement('div');
  surface.className='engine-surface';
  surface.setAttribute('aria-hidden','true');
  map.prepend(surface);

  let scene=null, game=null, picture=null, dirty=true, presentOnce=false, gated=false, contextWired=false;
  // Phaser's CanvasTexture calls getContext('2d', {willReadFrequently:true}) on the canvas
  // passed to addCanvas. Keep that readback off the live #scene-details canvas.
  const staging=document.createElement('canvas');
  const markDirty=()=>{dirty=true;};
  function copyTerrain(){
    if(staging.width!==source.width||staging.height!==source.height){
      staging.width=source.width;
      staging.height=source.height;
    }
    const context=staging.getContext('2d',{willReadFrequently:true});
    context.setTransform(1,0,0,1,0,0);
    context.clearRect(0,0,staging.width,staging.height);
    context.drawImage(source,0,0);
    return staging;
  }
  function synchronize(){
    if(!dirty||!scene||!game||!source.width||!source.height)return;
    if(game.renderer?.contextLost)return;
    dirty=false;
    if(game.renderer.type!==window.Phaser.WEBGL)return;
    const key='terrain';
    picture?.destroy();
    if(scene.textures.exists(key))scene.textures.remove(key);
    game.scale.resize(source.width,source.height);
    scene.textures.addCanvas(key,copyTerrain());
    const modes=window.Phaser?.Textures?.FilterMode;
    const filter=modes?.LINEAR;
    const texture=scene.textures.get(key);
    if(filter!=null&&texture?.setFilter)texture.setFilter(filter);
    picture=scene.add.image(0,0,key).setOrigin(0);
    presentOnce=true;
  }
  // Game.step order in Phaser 3.90: PRE_STEP, scene update (synchronize), preRender, renderer.render.
  // update runs before render in the same step, so the flag set here is consumed by that step's render.
  // preRender clears by default; skipping only render would wipe the static frame.
  function gatePresent(renderer){
    if(!renderer||gated||typeof renderer.render!=='function')return;
    gated=true;
    const present=renderer.render.bind(renderer);
    const prepare=renderer.preRender.bind(renderer);
    renderer.preRender=function(){
      if(renderer.type!==window.Phaser.WEBGL)return prepare();
      const clear=renderer.config.clearBeforeRender;
      if(!presentOnce)renderer.config.clearBeforeRender=false;
      try{return prepare();}
      finally{renderer.config.clearBeforeRender=clear;}
    };
    renderer.render=function(sceneArg,children,camera){
      if(renderer.type!==window.Phaser.WEBGL)return present(sceneArg,children,camera);
      if(!presentOnce||renderer.contextLost)return;
      presentOnce=false;
      return present(sceneArg,children,camera);
    };
  }
  const onContextLost=()=>{
    map.dataset.renderer='canvas2d';
    dirty=true;
  };
  const onContextRestored=()=>{
    synchronize();
    map.dataset.renderer='phaser-webgl';
  };
  function wireContext(renderer){
    if(!renderer||contextWired)return;
    contextWired=true;
    renderer.on('losewebgl',onContextLost);
    renderer.on('restorewebgl',onContextRestored);
  }

  map.dataset.renderer='canvas2d';
  const script=document.createElement('script');
  script.src=phaserURL;
  script.async=true;
  script.crossOrigin='anonymous';
  script.addEventListener('load',()=>{
    const Phaser=window.Phaser;
    if(!Phaser?.Game)return;
    try{
      game=new Phaser.Game({
        type:Phaser.AUTO, parent:surface, width:2,height:2,
        transparent:true, banner:false, input:{mouse:false,touch:false,keyboard:false,gamepad:false},
        audio:{noAudio:true},
        // The drawing buffer must survive frames that do not present. antialias stays on; powerPreference is untouched.
        render:{antialias:true,preserveDrawingBuffer:true},
        scene:{
          create(){
            scene=this;
            gatePresent(game.renderer);
            wireContext(game.renderer);
            synchronize();
            useEngineClock(callback=>game.events.on(Phaser.Core.Events.PRE_STEP,callback));
            map.dataset.renderer=game.renderer.type===Phaser.WEBGL?'phaser-webgl':'phaser-canvas';
          },
          update:synchronize
        }
      });
      gatePresent(game.renderer);
      wireContext(game.renderer);
      game.events.on('contextlost',onContextLost);
      game.events.on('contextrestored',onContextRestored);
    }catch(error){
      surface.replaceChildren();
      console.warn('Dùng trình dựng hình Canvas 2D.',error);
    }
  },{once:true});
  document.head.append(script);
  return {markDirty};
}
