// One art pixel is a 2×2 screen block. Curves are averaged, then snapped to the
// locked palette, so the blit cannot keep a soft edge.

const PALETTE=parse([
  '#140e12','#241410','#3a2a22','#3f2a1e','#6b4834','#8d6844',
  '#6e382c','#9f543c','#c56d49','#a24333',
  '#c4a56c','#e4c98e','#f3dcb0','#fff6e4','#e3b449','#ffd27a',
  '#2c4a38','#3e624c','#476a54','#6e8f4c','#7d9a55','#b7c57a',
  '#2f5558','#4d7c78','#6a9b92','#739b91','#b7d4cc',
  '#3c5840','#8a6848','#d2b48a','#6d5a3e','#c6a36a',
  '#7f9fad','#d5ebe4','#f6e2b0','#fff6d6'
]);

const WALKER=parse([
  '#342827','#554035','#322925','#252221',
  '#f9c492','#d69164','#ab624e','#eaba89','#ca8c65','#9e5749','#ffe6b8',
  '#d78977','#ad514e','#713a45','#556c77','#243844','#26323d','#f6c5a5','#503b34',
  '#9e8762','#735b3f','#46382e','#60726a','#31483d','#26352c','#dcc89f','#4b3627',
  '#add4cf','#70a4a6','#476a78','#d6cdb4','#9a8c72','#6d6455','#ebf0dc','#604138',
  '#637f8c','#3c5567','#24313e','#546568','#344449','#233236','#b9d6ca','#432d2d',
  '#d26240','#ac3b30','#6f2d24','#e5ccb3','#af9279','#897367','#efb970','#57382e',
  '#7cbe9c','#3e8c71','#24574f','#d9d2a9','#a99a79','#736850','#dbca79','#453d32',
  '#ecc378','#cf904e','#885031','#eee3be','#c1a582','#846758','#fff0ab','#633932',
  '#84a6b8','#486d98','#303e72','#d2dce0','#a1aebf','#676e89','#b9dbcc','#453740',
  '#e3b449','#fff6e4','#ffffff'
]);

const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
let lutBest=null,lutAlt=null,lutMix=null;

function parse(hexes){
  return hexes.map(hex=>[
    parseInt(hex.slice(1,3),16),
    parseInt(hex.slice(3,5),16),
    parseInt(hex.slice(5,7),16)
  ]);
}

function nearestPair(r,g,b){
  let i0=0,i1=1,d0=1e12,d1=1e12;
  for(let i=0;i<PALETTE.length;i++){
    const p=PALETTE[i];
    const dr=r-p[0],dg=g-p[1],db=b-p[2];
    const d=dr*dr+dg*dg+db*db;
    if(d<d0){d1=d0;i1=i0;d0=d;i0=i;}
    else if(d<d1){d1=d;i1=i;}
  }
  return [i0,i1,d0,d1];
}

function ensureLut(){
  if(lutBest)return;
  lutBest=new Uint8Array(32768);
  lutAlt=new Uint8Array(32768);
  lutMix=new Uint8Array(32768);
  for(let r=0;r<32;r++){
    for(let g=0;g<32;g++){
      for(let b=0;b<32;b++){
        const key=(r<<10)|(g<<5)|b;
        const [i0,i1,d0,d1]=nearestPair(r<<3,g<<3,b<<3);
        lutBest[key]=i0;
        lutAlt[key]=i1;
        const span=Math.sqrt(d1)-Math.sqrt(d0);
        lutMix[key]=span<28&&d1<3600?Math.round(16*Math.sqrt(d0)/(Math.sqrt(d0)+Math.sqrt(d1))):0;
      }
    }
  }
}

function paintBlocks(canvas,block,choose,keep){
  const w=canvas.width|0,h=canvas.height|0;
  if(w<block||h<block)return;
  const ctx=canvas.getContext('2d');
  let src;
  try{src=ctx.getImageData(0,0,w,h);}catch{return;}
  const s=src.data,out=ctx.createImageData(w,h),d=out.data;
  const cols=Math.ceil(w/block),rows=Math.ceil(h/block);
  for(let by=0;by<rows;by++){
    const y0=by*block,bh=Math.min(block,h-y0);
    for(let bx=0;bx<cols;bx++){
      const x0=bx*block,bw=Math.min(block,w-x0);
      let r=0,g=0,b=0,n=0;
      for(let oy=0;oy<bh;oy++){
        for(let ox=0;ox<bw;ox++){
          const i=((y0+oy)*w+(x0+ox))*4;
          if(s[i+3]<128)continue;
          r+=s[i];g+=s[i+1];b+=s[i+2];n++;
        }
      }
      let R=0,G=0,B=0,A=0;
      if(n>=bh*bw*keep){
        const color=choose(r/n|0,g/n|0,b/n|0,bx,by,y0);
        R=color[0];G=color[1];B=color[2];A=255;
      }
      for(let oy=0;oy<bh;oy++){
        const row=(y0+oy)*w;
        for(let ox=0;ox<bw;ox++){
          const i=(row+x0+ox)*4;
          d[i]=R;d[i+1]=G;d[i+2]=B;d[i+3]=A;
        }
      }
    }
  }
  ctx.setTransform(1,0,0,1,0,0);
  ctx.imageSmoothingEnabled=false;
  ctx.putImageData(out,0,0);
}

export function finishPixel(canvas){
  if(!canvas?.width)return;
  ensureLut();
  const sky=Math.floor(canvas.height*0.38);
  paintBlocks(canvas,2,(r,g,b,bx,by,y0)=>{
    const key=(r>>3)<<10|(g>>3)<<5|(b>>3);
    let index=lutBest[key];
    if(y0<sky&&lutMix[key]&&BAYER[(by&3)*4+(bx&3)]<lutMix[key])index=lutAlt[key];
    return PALETTE[index];
  },.5);
}

export function blockPixels(canvas,block=4){
  if(!canvas?.width)return;
  paintBlocks(canvas,block,(r,g,b)=>{
    let best=WALKER[0],score=1e12;
    for(const color of WALKER){
      const dr=r-color[0],dg=g-color[1],db=b-color[2];
      const scoreNext=dr*dr+dg*dg+db*db;
      if(scoreNext<score){score=scoreNext;best=color;}
    }
    return best;
  },.12);
}
