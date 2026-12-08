import {avatarArtHeight} from './world-scale.js';
const ART_WIDTH=128, ART_HEIGHT=avatarArtHeight, FRAME_COUNT=24, CACHE_LIMIT=240;
const frameCache=new Map();
const lastFrame=new WeakMap();

export const walkerOutfits={
  'daily':{label:'Sơ mi ngày thường',season:'daily'},
  'garden':{label:'Áo bà ba và nón lá',season:'daily'},
  'linen':{label:'Bộ vải đũi',season:'daily'},
  'city':{label:'Áo khoác dạo phố',season:'daily'},
  'ao-dai-red':{label:'Áo dài Mai Đỏ',season:'tet'},
  'ao-dai-jade':{label:'Áo dài Ngọc Trúc',season:'tet'},
  'ao-dai-gold':{label:'Áo dài Nắng Xuân',season:'tet'},
  'ao-dai-blue':{label:'Áo dài Lam Gấm',season:'tet'}
};

const fabrics={
  'daily':{colors:['#d78977','#ad514e','#713a45'], trousers:['#556c77','#243844','#26323d'], trim:'#f6c5a5', shoe:'#503b34'},
  'garden':{colors:['#9e8762','#735b3f','#46382e'], trousers:['#60726a','#31483d','#26352c'], trim:'#dcc89f', shoe:'#4b3627', hat:true},
  'linen':{colors:['#add4cf','#70a4a6','#476a78'], trousers:['#d6cdb4','#9a8c72','#6d6455'], trim:'#ebf0dc', shoe:'#604138'},
  'city':{colors:['#637f8c','#3c5567','#24313e'], trousers:['#546568','#344449','#233236'], trim:'#b9d6ca', shoe:'#432d2d', jacket:true},
  'ao-dai-red':{colors:['#d26240','#ac3b30','#6f2d24'], trousers:['#e5ccb3','#af9279','#897367'], trim:'#efb970', shoe:'#57382e', motif:'mai'},
  'ao-dai-jade':{colors:['#7cbe9c','#3e8c71','#24574f'], trousers:['#d9d2a9','#a99a79','#736850'], trim:'#dbca79', shoe:'#453d32', motif:'truc'},
  'ao-dai-gold':{colors:['#ecc378','#cf904e','#885031'], trousers:['#eee3be','#c1a582','#846758'], trim:'#fff0ab', shoe:'#633932', motif:'mai'},
  'ao-dai-blue':{colors:['#84a6b8','#486d98','#303e72'], trousers:['#d2dce0','#a1aebf','#676e89'], trim:'#b9dbcc', shoe:'#453740', motif:'song'}
};

const ink='#342827', hairTones=['#554035','#322925','#252221'];
const skinTones=['#f9c492','#d69164','#ab624e'];
const handTones=['#eaba89','#ca8c65','#9e5749'];

function sweep(ctx,x1,y1,x2,y2, colors){
  const g=ctx.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  return g;
}

function shape(ctx,fill,draw,stroke=ink,width=.7){
  ctx.beginPath();draw(ctx);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
}

function line(ctx,color,width,draw){
  ctx.beginPath();draw(ctx);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}

function oval(ctx,x,y,a,b,color,tilt=0){
  ctx.beginPath();
  ctx.ellipse(x,y,a,b,tilt,0,Math.PI*2);
  ctx.fillStyle=color;ctx.fill();
}

function blossom(ctx,x,y,s,color,center='#dfa25b'){
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    oval(ctx,x+Math.sin(a)*s*.6,y+Math.cos(a)*s*.6,s*.42,s*.55,color,-a);
  }
  oval(ctx,x,y,s*.4,s*.4,center);
}

function steps(phase,walking){
  if(!walking)return [{z:0,lift:0,bend:0},{z:0,lift:0,bend:0}];
  return [0,.5].map(offset=>{
    const t=(phase+offset)%1;
    const swing=t>.59, s=swing?(t-.59)/.41:t/.59;
    // During stance the sole travels backward at a constant speed.
    const z=swing?1-2*(s*s*(3-2*s)):2*s-1;
    return {z,lift:swing?Math.sin(Math.PI*s):0,bend:swing?Math.sin(Math.PI*s*.93):Math.max(0,(z-.6)*.2)};
  });
}

function leg(ctx,pose){
  const {hip,knee,ankle,palette,shoe,side,north,far}=pose;
  const [light,mid,dark]=palette;
  const [hx,hy]=hip,[kx,ky]=knee,[ax,ay]=ankle;
  const taper=side?3.6:4.8, hipW=side?6.8:7;
  const fabric=sweep(ctx,hx-hipW,hy,hx+hipW,hy+28,far?[mid,dark]:palette);
  shape(ctx,fabric,p=>{
    p.moveTo(hx-hipW,hy);p.bezierCurveTo(hx-hipW-1,hy+9,kx-5.8,ky-11,kx-4.9,ky);
    p.quadraticCurveTo(kx-5.2,ky+12,ax-taper,ay+1);p.quadraticCurveTo(ax,ay+3.3,ax+taper,ay);
    p.quadraticCurveTo(kx+5.2,ky+8,kx+5.4,ky);p.quadraticCurveTo(hx+hipW,hy+9,hx+hipW,hy);
  });
  line(ctx,far?'#ded0be30':light,.88,p=>{
    p.moveTo(hx-hipW*.59,hy+3);
    p.quadraticCurveTo(kx-2.4,ky-4,kx-2.1,ky+4);p.quadraticCurveTo(ax-2,ay-7,ax-1.8,ay-.25);
  });
  line(ctx,dark,1,p=>{p.moveTo(ax-taper+1.3,ay-2);p.quadraticCurveTo(ax,ay+.1,ax+taper-1,ay-2);});
  shape(ctx,sweep(ctx,ax-4,ay-1,ax+8,ay+7,[shoe,'#35272b']),p=>{
    p.moveTo(ax-3.8,ay+.2);p.quadraticCurveTo(ax-4.6,ay+4,ax-(side?4.3:5.8),ay+5.8);
    p.quadraticCurveTo(ax+(side?3:0),ay+8,ax+(side?9.6:5.9),ay+6.4);
    p.quadraticCurveTo(ax+(side?10.9:7.2),ay+4.9,ax+(side?6.2:4.1),ay+(north?2.1:2.6));
    p.lineTo(ax+3.9,ay-.2);
  });
  line(ctx,'#e3b58e75',.75,p=>{
    p.moveTo(ax-3.5,ay+5.8);p.quadraticCurveTo(ax+1,ay+6.8,ax+(side?8.8:4.8),ay+6.1);
  });
}

function arm(ctx,pose){
  const {shoulder,elbow,wrist,far,cloth,short}=pose;
  const [sx,sy]=shoulder,[ex,ey]=elbow,[wx,wy]=wrist;
  const [light,mid,dark]=cloth.colors;
  const endX=short?ex+(wx-ex)*.18:wx,endY=short?ey+(wy-ey)*.18:wy;
  const fabric=sweep(ctx,sx-6,sy,sx+5,sy+22,far?[mid,dark]:[light,mid,dark]);
  shape(ctx,fabric,p=>{
    p.moveTo(sx-4.7,sy-4);p.quadraticCurveTo(sx-8,sy+6,ex-3.5,ey-2);
    p.quadraticCurveTo(ex-3,ey+7,endX-2.5,endY+1);
    p.quadraticCurveTo(endX+1,endY+3,endX+3.5,endY);
    p.quadraticCurveTo(ex+5,ey+4,ex+3.3,ey-5);
    p.quadraticCurveTo(sx+5,sy+5,sx+4.3,sy);
  });
  if(short){
    shape(ctx,sweep(ctx,ex-3,ey+2,ex+5,wy,handTones),p=>{
      p.moveTo(endX-2.2,endY);p.quadraticCurveTo(wx-2.4,wy-8,wx-2.2,wy+1);
      p.lineTo(wx+2.6,wy+1);p.quadraticCurveTo(wx+3.1,wy-9,endX+2.8,endY);
    },ink,.52);
  }
  line(ctx,cloth.trim+'8a',.62,p=>{
    p.moveTo(endX-2.7,endY);p.quadraticCurveTo(endX+.2,endY+1.7,endX+2.9,endY);
  });
  shape(ctx,sweep(ctx,wx-4,wy,wx+4,wy+5,far?['#b97a56','#995649']:handTones),p=>{
    p.moveTo(wx-2.7,wy-1);p.quadraticCurveTo(wx-4.4,wy+2.5,wx-3.2,wy+4.4);
    p.lineTo(wx-1.1,wy+3.5);p.quadraticCurveTo(wx-1.7,wy+9,wx+.6,wy+8.4);
    p.quadraticCurveTo(wx+3.8,wy+6.5,wx+3.3,wy+.3);
  },ink,.52);
  if(!far)line(ctx,'#eec19b8a',.55,p=>{p.moveTo(wx+.15,wy+2);p.lineTo(wx+.25,wy+6.6);});
}

function tunic(ctx,pose){
  const {cloth,male,side,north,shift,flap}=pose;
  const [light,mid,dark]=cloth.colors;
  const shoulder=side?15.2:male?20:18, waist=side?10.2:male?14.2:12.5;
  const hip=side?13.4:male?15.5:16.2;
  const x=64+shift, sy=60, waistY=96, hem=cloth.motif?155:116;
  const lowerShift=cloth.motif?Math.sin(flap*6.283)*2.7:0;
  const fill=sweep(ctx,x-shoulder-2,sy-2,x+shoulder+4,hem-7,cloth.colors);
  if(cloth.motif){
    // The long split panels follow each leg with a small fabric lag.
    shape(ctx,sweep(ctx,x-hip,103,x+hip,hem,[dark,mid,dark]),p=>{
      p.moveTo(x-hip+1,106);p.bezierCurveTo(x-hip+2,121,x-hip+lowerShift-7,139,x-hip+lowerShift-5.5,hem-3);
      p.quadraticCurveTo(x+lowerShift-2,hem+1,x+2.9,hem-5);
      p.quadraticCurveTo(x+1.1,136,x+5.3,107);
    });
  }
  shape(ctx,fill,p=>{
    p.moveTo(x-5.4,sy-5);
    p.quadraticCurveTo(x-shoulder+2,sy-2,x-shoulder,sy+5);
    p.quadraticCurveTo(x-waist-2.3,sy+20,x-waist,waistY);
    p.quadraticCurveTo(x-hip+.2,106,x-hip-1.1,113);
    if(cloth.motif){
      p.bezierCurveTo(x-hip-.25,128,x-hip+lowerShift-6,143,x-hip+lowerShift-4,hem-1);
      p.quadraticCurveTo(x+2+lowerShift,hem+5,x+hip+lowerShift+3,hem-2);
      p.quadraticCurveTo(x+hip+lowerShift+.75,133,x+hip+1,112);
    }else{
      p.quadraticCurveTo(x+.35,hem+.45,x+hip+1,hem-3.5);
    }
    p.quadraticCurveTo(x+waist+1.4,102,x+waist,waistY-.25);
    p.quadraticCurveTo(x+shoulder-1.6,sy+11,x+shoulder,sy+6);
    p.quadraticCurveTo(x+shoulder-2,sy-1.4,x+5.7,sy-5);
  },ink,1.35);
  line(ctx,light+'9b',1.35,p=>{
    p.moveTo(x-shoulder+3.8,sy+5);p.quadraticCurveTo(x-waist+2.0,sy+19,x-waist+1.0,waistY);
    p.quadraticCurveTo(x-hip+4,101,x-hip+3.1,112);
  });
  for(const [yy,d] of [[78,-2.2],[96,1.2],[112,1.5]]){
    line(ctx,dark+'7b',1.1,p=>{
      p.moveTo(x-hip*.61,yy+d);p.quadraticCurveTo(x,yy+2.3,x+hip*.72,yy-d);
    });
  }
  if(cloth.motif){
    const seamX=x+hip*.66, seamHemX=seamX+lowerShift;
    line(ctx,cloth.trim,1.8,p=>{
      p.moveTo(x-5.1,sy+.8);
      p.quadraticCurveTo(x+shoulder*.28,sy+3,x+shoulder*.74,sy+11.3);
      p.quadraticCurveTo(x+waist-1.7,sy+26,seamX,107.9);
      p.quadraticCurveTo(seamHemX+2.0,132,seamHemX+5,hem-3);
      p.quadraticCurveTo(x+lowerShift,hem+2,x-hip+lowerShift-2.4,hem-2);
    });
    if(!north){
      for(let i=0;i<4;i++)oval(ctx,x+3.7+i*1.7,62.5+i*3.35,.92,.72,cloth.trim);
      const base=x+(side?3.5:7)+lowerShift;
      if(cloth.motif==='mai'){
        line(ctx,'#e4ac6dbd',.88,p=>{
          p.moveTo(base-11,hem-.5);p.quadraticCurveTo(base+1,hem-7,base+2,hem-22);
          p.moveTo(base-2,hem-9);p.quadraticCurveTo(base-3,hem-16,base-10,hem-19);
          p.moveTo(base+1,hem-15);p.quadraticCurveTo(base+6,hem-17,base+6,hem-25);
        });
        for(const [xx,yy,scale] of [[-10,-18,1.45],[-6,-13,1.25],[2,-22,1.65],[6,-25,1.45],[-4,-9,1.35],[4,-17,1.25],[-6,-5,1.15]]){
          blossom(ctx,base+xx,hem+yy,scale,cloth.trim,mid);
        }
      }else if(cloth.motif==='truc'){
        line(ctx,cloth.trim,1,p=>{p.moveTo(base-7,hem-2);p.lineTo(base+2,hem-27);p.moveTo(base-2,hem-3);p.lineTo(base+6,hem-24);});
        for(let i=0;i<5;i++){
          const bx=base-7+i*2.0,by=hem-4-i*4.9;
          oval(ctx,bx-2,by-1.4,2.9,.67,cloth.trim,.45);
          oval(ctx,bx+2.2,by+1,2.65,.59,'#dbdfac',-.48);
        }
      }else{
        for(let i=0;i<4;i++)line(ctx,cloth.trim,.82,p=>{
          p.moveTo(base-10,hem-4-i*2.7);p.bezierCurveTo(base-7,hem-10-i*2.7,base-3,hem-.7-i*2.7,base+7,hem-8.5-i*2.7);
        });
      }
    }
  }else if(!north){
    shape(ctx,cloth.trim,p=>{
      p.moveTo(x-1.1,sy+10);p.lineTo(x+2.4,sy+10);
      p.quadraticCurveTo(x+2.6,(sy+hem)*.5,x+1.5,hem-6);
      p.lineTo(x-1.2,hem-6);
    },null);
    line(ctx,cloth.trim+'b9',.87,p=>{p.moveTo(x+1,sy+6);p.quadraticCurveTo(x+2,sy+34,x+.7,hem-3);});
    for(let i=0;i<4;i++)oval(ctx,x+2.8,sy+14+i*9,.65,.7,cloth.trim);
    if(cloth.jacket){
      shape(ctx,'#bbd0c9',p=>{p.moveTo(x-5,sy);p.lineTo(x-1,sy+43);p.lineTo(x+5,sy);},null);
      line(ctx,'#87998f',1,p=>{p.moveTo(x-shoulder*.8,sy+5);p.quadraticCurveTo(x+7,sy+16,x+hip*.8,sy+35);});
      shape(ctx,'#936c4d',p=>{
        p.moveTo(x+hip*.6,sy+29);p.quadraticCurveTo(x+hip*1.2,sy+25,x+hip*1.25,sy+34);
        p.lineTo(x+hip*1.36,sy+44);p.quadraticCurveTo(x+hip*.92,sy+46,x+hip*.52,sy+43);
      });
    } else{
      line(ctx,dark+'c9',.85,p=>{p.moveTo(x+6.3,sy+28);p.lineTo(x+hip*.74,sy+28);p.lineTo(x+hip*.72,sy+35);p.lineTo(x+6.3,sy+36);p.lineTo(x+6.3,sy+28);});
    }
  }
  if(cloth.motif&&!north){
    shape(ctx,cloth.trim,p=>{
      p.moveTo(x-hip+lowerShift-2,hem-8);
      p.quadraticCurveTo(x+lowerShift,hem-2,x+hip+lowerShift+3,hem-7);
      p.lineTo(x+hip+lowerShift+2,hem-3);
      p.quadraticCurveTo(x+lowerShift,hem+3,x-hip+lowerShift-3,hem-2);
    },null);
  }
  if(north){
    line(ctx,light+'83',.9,p=>{p.moveTo(x-shoulder*.7,sy+9);p.quadraticCurveTo(x,sy+14,x+shoulder*.73,sy+8);});
    line(ctx,dark+'58',1,p=>{p.moveTo(x,sy+17);p.quadraticCurveTo(x-2,sy+32,x+1,sy+49);});
  }
  shape(ctx,sweep(ctx,x-5,sy-5,x+7,sy+3,[light,mid,dark]),p=>{
    p.moveTo(x-5,sy-7);p.quadraticCurveTo(x,sy-9,x+5.5,sy-6.5);
    p.lineTo(x+6,sy+.5);p.quadraticCurveTo(x+.6,sy+3.9,x-6,sy+.2);
  },ink,.7);
  line(ctx,cloth.trim+'b0',.75,p=>{p.moveTo(x-4.7,sy-6.8);p.quadraticCurveTo(x,sy-8.25,x+5,sy-6);});
}

function face(ctx,pose){
  const {male,side,north,shift,cloth}=pose;
  const x=64+shift, y=male?0:1.8, w=male?1.055:1;
  ctx.save();ctx.translate(x,16+y);ctx.scale(w*1.22,1.12);ctx.translate(0,-16);
  const hair=sweep(ctx,-11,19,13,50,hairTones);
  const skin=sweep(ctx,-12,29,15,50,skinTones);
  shape(ctx,sweep(ctx,-6,45,6,58,skinTones),p=>{
    p.moveTo(-5,44);p.lineTo(-5.15,55);p.quadraticCurveTo(.3,57.7,5.3,54.5);p.lineTo(4.8,44);
  });
  if(!male){
    oval(ctx,side?-9.8:-8,29,8.7,10.8,'#292420',-.37);
    oval(ctx,side?-11:-9.7,27.4,7.9,9.2,'#42322a',-.42);
    line(ctx,'#95715494',1,p=>{p.moveTo(-16,23.7);p.bezierCurveTo(-17,29.2,-13.1,33.7,-9.7,34.5);});
  }
  if(north){
    shape(ctx,hair,p=>{
      p.moveTo(-12.7,37.9);
      p.bezierCurveTo(-15,28.2,-9.6,17,-2.9,16.5);
      p.bezierCurveTo(7.3,15.1,13.8,21.5,14,28.4);
      p.quadraticCurveTo(14.7,41.5,7.5,47.7);
      p.quadraticCurveTo(3.9,51.2,-1.4,49.2);
      p.quadraticCurveTo(-11.5,50.2,-12.7,37.9);
    });
    oval(ctx,-12.1,39.2,2.75,3.6,'#be825f',-.38);
    oval(ctx,12.6,39.6,2.5,3.5,'#a86c54',.4);
  }else if(side){
    shape(ctx,skin,p=>{
      p.moveTo(-9.9,29.8);p.quadraticCurveTo(-3,19.5,8.9,25.2);
      p.bezierCurveTo(13.3,27,14.5,34.1,14.7,37.1);
      p.quadraticCurveTo(15.8,39.5,17.3,41.8);p.quadraticCurveTo(16.4,42.9,14.2,42.8);
      p.quadraticCurveTo(14.2,44.5,15,45.2);p.quadraticCurveTo(13.8,46,13.8,47.4);
      p.quadraticCurveTo(12.6,51.6,6,51.7);p.quadraticCurveTo(-3.5,51.4,-8.2,44.9);
      p.quadraticCurveTo(-12,39.7,-9.9,29.8);
    },'#5b3834',.65);
    oval(ctx,10.3,43,4,2.6,'#cc765f65',-.3);
    oval(ctx,-2.4,40.5,3.4,4.4,'#e8a471',-.27);
    line(ctx,'#a66955',.72,p=>{p.moveTo(-3.1,39.4);p.quadraticCurveTo(.4,38.4,-.7,42.9);});
    line(ctx,'#704639',.78,p=>{p.moveTo(6.6,36.3);p.quadraticCurveTo(9,34.7,12.7,36);});
    line(ctx,'#3d2927',.95,p=>{p.moveTo(7.4,38.9);p.quadraticCurveTo(10.4,37.8,12.9,38.7);});
    oval(ctx,11.34,39.25,1.04,1.32,'#442d27');
    oval(ctx,11.63,38.99,.32,.34,'#ffe3b9');
    line(ctx,'#9d543f',.77,p=>{p.moveTo(11.1,45.3);p.quadraticCurveTo(13.0,45.7,14.1,45.2);});
    if(!male)oval(ctx,-2.7,43.8,1.37,1.35,'#f0d194');
  }else{
    shape(ctx,skin,p=>{
      p.moveTo(-12.1,28.4);p.quadraticCurveTo(-4,18.3,7,22.6);
      p.quadraticCurveTo(13.6,25,13.4,35);p.quadraticCurveTo(13.9,45.8,6.5,50.5);
      p.quadraticCurveTo(1.8,53.5,-4,50.2);p.quadraticCurveTo(-12.1,47.7,-12.5,39.7);
    },'#583c31',.7);
    for(const s of [-1,1]){
      oval(ctx,s*12.4,39.4,2.2,3.3,'#d99165',s*.35);
      if(!male)oval(ctx,s*12.9,43,.86,1,'#f0d194');
      oval(ctx,s*7.8,43.9,3.2,1.83,'#d978605a');
      line(ctx,'#653c33',.9,p=>{p.moveTo(s*2.9,36.1);p.quadraticCurveTo(s*6.2,34.7,s*9,36);});
      line(ctx,'#503331',.94,p=>{p.moveTo(s*3.4,38.8);p.quadraticCurveTo(s*6.5,37.1,s*8.9,38.6);});
      oval(ctx,s*6.13,38.9,1.55,1.82,'#4c332b');
      oval(ctx,s*6.2-.28,38.4,.55,.48,'#fff0d0');
    }
    line(ctx,'#a45f46',.77,p=>{p.moveTo(.15,39.4);p.quadraticCurveTo(.5,41.7,-.66,43.45);p.quadraticCurveTo(.6,44.1,1.75,43.55);});
    line(ctx,'#9b5146',.94,p=>{p.moveTo(-2.7,46.65);p.quadraticCurveTo(0,47.7,2.95,46.45);});
  }
  if(!north){
    shape(ctx,hair,p=>{
      p.moveTo(-12.7,40.2);
      p.bezierCurveTo(-16.3,33.1,-13.8,23.3,-8.2,19.05);
      p.bezierCurveTo(-2.1,14.5,7,15.1,12,21.9);
      p.quadraticCurveTo(15.6,25.1,13.3,32.4);
      if(side){
        p.quadraticCurveTo(11.9,30.2,10.7,27.75);p.quadraticCurveTo(7.45,31.7,2.35,34.7);
        p.quadraticCurveTo(-3.75,38.6,-5.6,42.7);
      }else{
        p.quadraticCurveTo(10.3,32.8,8.1,28.25);p.quadraticCurveTo(3.8,31.75,-3.1,33.1);
        p.quadraticCurveTo(-9.3,35.2,-10.9,41.95);
      }
    });
  }
  for(let i=0;i<4;i++){
    line(ctx,i%2?'#a4896b8a':'#7d5c438d',.62,p=>{
      p.moveTo(-12.3+i*.5,30.6+i*1.35);
      p.bezierCurveTo(-9.6+i*1.55,22.1+i*.86,-1.7+i*3.0,19.3+i*1.0,5.15+i*1.55,21.1+i*1.4);
    });
  }
  if(!male&&cloth.motif&&!cloth.hat){
    blossom(ctx,-9.25,27.1,2.34,'#edc990','#b7784d');
    blossom(ctx,-13.2,29.65,1.38,'#e9b579','#cc8655');
  }
  if(cloth.hat)hat(ctx,side,north);
  ctx.restore();
}

function hat(ctx,side,north){
  const cx=side?1.4:0;
  if(!north)line(ctx,'#815938a6',.67,p=>{
    p.moveTo(cx-17.5,32);p.quadraticCurveTo(cx-9,43,cx+3,49);p.quadraticCurveTo(cx+11,46,cx+15.8,34);
  });
  oval(ctx,cx,33.0,22.5,4.1,'#593e2cb8');
  shape(ctx,sweep(ctx,cx-15,21,cx+12,35,['#e6c998','#c9a672','#90704c']),p=>{
    p.moveTo(cx-22.5,33);
    p.bezierCurveTo(cx-16,27,cx-7.6,20.7,cx-1.7,15.8);
    p.quadraticCurveTo(cx,14.6,cx+1.9,16.3);
    p.quadraticCurveTo(cx+10.3,24,cx+22,33);
    p.quadraticCurveTo(cx+6,39.4,cx-22.5,33);
  },'#6d5139',.75);
  for(let i=0;i<4;i++){
    const r=(i+1)/5, z=cx-21*r,Y=16+(17*r);
    line(ctx,'#92694483',.56,p=>{
      p.moveTo(z,Y);p.quadraticCurveTo(cx+3*r,Y+4.6*r,cx+21*r,Y);
    });
  }
  line(ctx,'#ffe6b894',1.15,p=>{p.moveTo(cx-20.9,32.8);p.quadraticCurveTo(cx-2.65,36.95,cx+18.4,33.3);});
}

function drawWalker(ctx,body,outfit,tick,walking,dir){
  const side=dir==='east'||dir==='west', north=dir==='north', male=body==='male';
  const cloth=fabrics[outfit];
  const phase=tick/FRAME_COUNT;
  const stride=steps(phase,walking);
  const bounce=walking?Math.abs(Math.sin(phase*Math.PI*2))*1.85:0;
  const sway=walking?(side?.7:1.1)*Math.sin(phase*6.283):0;
  const y=111-bounce;
  ctx.save();ctx.translate(ART_WIDTH/2,0);
  ctx.scale(dir==='west'?-1.22:1.22,1);
  ctx.translate(-ART_WIDTH/2,0);
  ctx.lineCap='round';ctx.lineJoin='round';
  const poses=stride.map(({z,lift,bend},i)=>{
    const lr=i===0?-1:1, perspective=side?(i===0?-2.8:3.1):lr*7.7;
    const fore=side?-z*17:lr*(walking?1.5:1.8)-z*1.7;
    const behind=side?0:(north?1:-1)*z*8.9;
    const hip=[64+perspective+sway,y];
    const ankle=[64+perspective+fore,177.5+behind-lift*8+(side&&i===0?-2.2:0)];
    return {
      hip,ankle,knee:[(hip[0]+ankle[0])/2+(.35+bend)*5.4,(hip[1]+ankle[1])/2-3.7*bend],
      palette:cloth.trousers,shoe:cloth.shoe,side,north,far:i===0
    };
  });
  const arms=stride.map(({z,lift},i)=>{
    const lr=i===0?-1:1, shoulder=side?(i===0?-9.4:8.5):lr*(male?18:16.4);
    const swing=walking?z*(side?10.5:1.1):0;
    const ez=side?(i===0?1.7:-.1):lr*3.1;
    const x=64+shoulder+sway;
    return {
      shoulder:[x,65-bounce],elbow:[x+ez+swing*.57,82.8-bounce-lift*1.6],
      wrist:[x+ez+swing,105.6-bounce-lift*3.4],far:i===0,cloth,short:outfit==='daily'||outfit==='linen'
    };
  });
  leg(ctx,poses[0]);leg(ctx,poses[1]);arm(ctx,arms[0]);
  ctx.save();
  ctx.translate(0,-bounce);
  tunic(ctx,{cloth,male,side,north,shift:sway,flap:walking?phase-.1:.05});
  face(ctx,{cloth,male,side,north,shift:sway+(side?1.7:0)});
  ctx.restore();
  arm(ctx,arms[1]);
  ctx.restore();
}

const directions={south:'south',north:'north',east:'east',west:'west',up:'north',down:'south',left:'west',right:'east'};
function options(input){
  const {body,outfit,phase,walking,direction}=input;
  const angle=Number.isFinite(phase)?(phase%1+1)%1:0;
  return {
    body:body==='male'?'male':'female',
    outfit:Object.hasOwn(fabrics,outfit)?outfit:'ao-dai-red',
    tick:walking?Math.round(angle*FRAME_COUNT)%FRAME_COUNT:0,
    walking:Boolean(walking),
    dir:Object.hasOwn(directions,direction)?directions[direction]:'south'
  };
}

export function paintWalker(canvas,input={}){
  const {body,outfit,tick,walking,dir}=options(input);
  const key=[body,outfit,walking?tick:'idle',dir].join('-');
  const resized=canvas.width!==ART_WIDTH||canvas.height!==ART_HEIGHT;
  if(canvas.width!==ART_WIDTH)canvas.width=ART_WIDTH;
  if(canvas.height!==ART_HEIGHT)canvas.height=ART_HEIGHT;
  if(!resized&&lastFrame.get(canvas)===key)return;
  lastFrame.set(canvas,key);
  const ctx=canvas.getContext('2d');
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ART_WIDTH,ART_HEIGHT);
  if(!canvas.ownerDocument){
    drawWalker(ctx,body,outfit,tick,walking,dir);
    return;
  }
  let frame=frameCache.get(key);
  if(!frame){
    frame=canvas.ownerDocument.createElement('canvas');
    frame.width=ART_WIDTH;frame.height=ART_HEIGHT;
    drawWalker(frame.getContext('2d'),body,outfit,tick,walking,dir);
    frameCache.set(key,frame);
    if(frameCache.size>CACHE_LIMIT)frameCache.delete(frameCache.keys().next().value);
  }
  ctx.drawImage(frame,0,0);
}
