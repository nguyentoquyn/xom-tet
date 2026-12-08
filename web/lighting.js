// Each static prop is projected onto the ground from the same light angle.
// The baseline comes from the depth stack and stays in the original world coordinates.
const shadowSize={x:800,y:450};
export function paintCastShadows(canvas,layers,light){
  if(canvas.width!==shadowSize.x||canvas.height!==shadowSize.y){
    canvas.width=shadowSize.x;canvas.height=shadowSize.y;
  }
  const ctx=canvas.getContext('2d');
  ctx.resetTransform();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(light.shadow<.025)return;
  const sx=canvas.width/100,sy=canvas.height/100;
  ctx.scale(sx,sy);
  for(const layer of layers){
    const {style}=layer;
    const left=parseFloat(style.left),top=parseFloat(style.top);
    const width=parseFloat(style.width),height=parseFloat(style.height);
    const ground=Number(style.zIndex)-100;
    const foot=Number.isFinite(Number(layer.dataset.foot))?Number(layer.dataset.foot):ground;
    if(![left,top,width,height,foot].every(Number.isFinite)||height<=0)continue;
    const coverage=Math.max(0,Math.min(1,(foot-top)/height));
    if(!coverage)continue;
    ctx.save();
    ctx.transform(1,0,-light.shear,-light.length,foot*light.shear,foot*(1+light.length));
    ctx.drawImage(layer,0,0,layer.width,layer.height*coverage,left,top,width,height*coverage);
    ctx.restore();
  }
  ctx.globalCompositeOperation='source-in';
  ctx.fillStyle=light.shadowColor;
  ctx.fillRect(0,0,100,100);
  ctx.globalCompositeOperation='source-over';
}
