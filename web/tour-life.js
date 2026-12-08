import {attachPropLights,depthCanvas,drawEnvironmentObject} from './environment-art.js';
import {environmentRow} from './district-art.js';
import {floraProp,regionForFamily} from './village-gouache.js';
import {houseKindFor} from './tourism-world.js';
// Tourist stalls, visiting groups, and a small public play yard.
const coast = {
  food:'Nước dừa',gift:'Mô hình thuyền thúng',snackNote:'Dừa tươi được giữ mát trong thúng ở quầy ven biển.',
  giftNote:'Chiếc thuyền đan nhỏ có dây treo để mang về trang trí nhà.', colors:['#a76543','#d6c199','#5a826f'],roof:'reed'
};
const upland = {
  food:'Ngô nướng',gift:'Túi vải thổ cẩm',snackNote:'Quầy nhóm bếp than nhỏ và nướng ngô theo lượt.',
  giftNote:'Túi vải dệt có quai đeo, bày cùng các sọt tre đan.',colors:['#764a40','#c19366','#845a62'],roof:'tile'
};
const lowland = {
  food:'Chè nóng',gift:'Quạt nan',snackNote:'Chủ quán rót chè vào chén nhỏ và có ghế gỗ bên quầy.',
  giftNote:'Quạt làm từ nan tre, có tay cầm bằng gỗ.',colors:['#984c3b','#e2c18a','#456d61'],roof:'canvas'
};
const delta = {
  food:'Trái cây và trà mật ong',gift:'Giỏ đan mini',snackNote:'Quầy bến nước bày chôm chôm, nhãn và trái cây theo mùa.',
  giftNote:'Giỏ nhỏ có quai đan, lấy dáng từ những chiếc giỏ đi chợ.',colors:['#997449','#cab079','#6f805d'],roof:'reed'
};
const options = {
  'cau-rong':{...lowland,food:'Mì Quảng',gift:'Móc khóa Cầu Rồng',snackNote:'Quầy ven sông phục vụ mì Quảng với rau sống và bánh tráng.',giftNote:'Móc khóa hình rồng cuộn mình trên nhịp cầu.'},
  'chua-minh-duc':{...lowland,food:'Don Quảng Ngãi',gift:'Vòng hạt gỗ',snackNote:'Quầy trên lối vào bán don ăn kèm bánh tráng nướng.',giftNote:'Vòng hạt gỗ được bày cạnh các dây treo nhỏ.'},
  'nui-thien-an':{...upland,food:'Bánh đập',gift:'Quạt nan',snackNote:'Bánh tráng nướng kẹp lớp bánh ướt, chấm mắm nêm.',giftNote:'Quạt tre nhỏ để đội đi bộ dùng khi nghỉ chân.'},
  'cong-to-vo':{...coast,food:'Bún cá ngừ',gift:'Tỏi Lý Sơn',snackNote:'Quán trên bờ bán bún cá với rau sống và nước dùng cá ngừ.',giftNote:'Tỏi được đóng trong giỏ tre nhỏ đặt trước sạp.'},
  'cai-rang':delta,
  'ho-hoan-kiem':{...lowland,food:'Trà sen',gift:'Bưu thiếp Tháp Rùa',giftNote:'Bưu thiếp vẽ mái tháp nhìn từ bờ hồ.'},
  'doi-a1':{...upland,food:'Xôi nếp',gift:'Túi thổ cẩm',snackNote:'Xôi nếp nóng được gói trong lá để mang đi.'},
  'tra-tan-cuong':{...lowland,food:'Trà Tân Cương',gift:'Gói trà khô',giftNote:'Chè khô được gói trong giấy, buộc bằng dây lạt.'},
  'tranh-dong-ho':{...lowland,food:'Chè nóng',gift:'Tranh Đông Hồ thu nhỏ',giftNote:'Bản in nhỏ có các mảng màu và nét khắc để treo trong nhà.'},
  'pho-hien':{...lowland,food:'Trà long nhãn',gift:'Hộp long nhãn',snackNote:'Ly trà có nhãn sấy mềm, đặt trên khay gỗ.',giftNote:'Chủ sạp gói long nhãn khô vào hộp giấy.'},
  'phong-nha':{...upland,food:'Khoai deo',gift:'Bưu thiếp cửa hang',snackNote:'Khoai được cắt lát, phơi dẻo và bày trong rổ lót lá.',giftNote:'Bưu thiếp in phong cảnh sông và vòm đá.'},
  'dai-noi-hue':{...lowland,food:'Chè hạt sen',gift:'Nón bài thơ',snackNote:'Quầy chọn sen hạt nhỏ và rót chè vào chén sứ.',giftNote:'Chiếc nón lá có hình trang trí ẩn giữa các lớp lá.'},
  'ho-xuan-huong':{...upland,food:'Sữa đậu nành nóng',gift:'Bưu thiếp Đà Lạt',snackNote:'Quầy cạnh hồ dùng bình giữ ấm để rót sữa đậu nành.',giftNote:'Bưu thiếp vẽ bờ hồ và hàng thông.'},
  'ben-thanh':{...lowland,food:'Cà phê sữa đá',gift:'Mô hình Chợ Bến Thành',snackNote:'Quầy cà phê đặt phin và ly đá trên bàn gỗ.',giftNote:'Mô hình nhỏ có tháp đồng hồ đặc trưng của chợ.'},
  'cai-mon':{...delta,food:'Trái cây miệt vườn',gift:'Kẹo dừa',giftNote:'Kẹo dừa gói thành từng viên nhỏ.'},
  'phu-quoc':{...coast,food:'Nước dừa',gift:'Gói hồ tiêu',giftNote:'Hạt tiêu khô được gói vào túi giấy có nhãn nhỏ.'},
  'mui-ca-mau':{...delta,food:'Dừa tươi',gift:'Gói tôm khô',snackNote:'Chủ quầy chặt dừa ngay cạnh bến gỗ.',giftNote:'Tôm khô bày trong nia tre cạnh những giỏ nhỏ.'}
};

function chooseStyle(model) {
  if(options[model.key])return options[model.key];
  if(model.feature==='boats'||model.terrain==='wetland')return delta;
  if(model.terrain==='mountain'||model.terrain==='cave'||model.feature==='terraces'||model.feature==='waterfall')return upland;
  if(model.terrain==='coast'||model.feature==='harbor')return coast;
  return lowland;
}
const blocks=[
  [{side:'snack',x:23,y:84},{side:'gift',x:76,y:84},{side:'play',x:53,y:88}],
  [{side:'snack',x:23,y:83},{side:'gift',x:50,y:84},{side:'gift',x:91,y:87}],
  [{side:'snack',x:32,y:59}],
  [{side:'snack',x:23,y:84},{side:'play',x:50,y:87},{side:'play',x:81,y:86}]
];

function stallShape({side,x,y}) {
  if(side==='play')return [[x-3.1,y-1.2],[x+3.1,y-1.2],[x+4.3,y+1.7],[x-4.3,y+1.7]];
  return [[x-5.9,y-3],[x-4.25,y-10.1],[x+4.4,y-10.5],[x+6.1,y-4],[x+4.8,y+.1],[x-4.9,y+.15]];
}

export function tourLife(model,section=0) {
  const style=chooseStyle(model);
  const scales={snack:.65,gift:.57,play:.84};
  const stalls=blocks[section%blocks.length].map(stall=>({...stall,scale:scales[stall.side]}));
  const stopTemplate={
    snack:{dx:3.7,dy:3.2,label:'Quán ăn',title:style.food,note:style.snackNote},
    gift:{dx:-3.8,dy:3.2,label:'Sạp lưu niệm',title:style.gift,note:style.giftNote},
    play:{dx:0,dy:-3.7,label:'Sân ném vòng',title:'Ném vòng',note:'Thử ném trúng những cọc tre cắm trên sân chơi.'}
  };
  return {
    stalls,style,
    stops:stalls.map(({x,y,side,scale},i)=>{
      const {dx,dy,...details}=stopTemplate[side];
      return {id:side+'-'+i,activity:side,x:x+dx*scale,y:y+dy*scale,...details};
    }),
    solid:stalls.map(stall=>stallShape(stall).map(([x,y])=>[stall.x+(x-stall.x)*stall.scale,stall.y+(y-stall.y)*stall.scale]))
  };
}

const tau=Math.PI*2;
function fill(ctx,vertices,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  vertices.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();
}
function line(ctx,vertices,color,width=.1) {
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
  vertices.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.stroke();
}
function oval(ctx,x,y,rx,ry,color) {
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fill();
}
function strokeOval(ctx,x,y,rx,ry,color,width=.18) {
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.stroke();
}
function seeded(seed) {
  let state=seed>>>0;
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
}

function bowl(ctx,x,y,contents) {
  oval(ctx,x+.15,y+.23,.62,.22,'#322b2455');
  fill(ctx,[[x-.54,y-.08],[x+.54,y-.08],[x+.35,y+.27],[x-.33,y+.27]],'#d9d8bf');
  oval(ctx,x,y-.08,.55,.21,'#f4e8c9');
  oval(ctx,x,y-.08,.40,.133,contents);
  for(let i=0;i<4;i++)oval(ctx,x-.25+i*.14,y-.1+(i%2)*.062,.06,.026,i%2?'#d8ad54':'#5f7747');
}
function basket(ctx,x,y,size,tones,random) {
  const scale=size*.62;
  oval(ctx,x+.15,y+.42*scale,scale,.4*scale,'#26261e49');
  fill(ctx,[[x-scale,y],[x+scale,y],[x+scale*.67,y+scale*.58],[x-scale*.68,y+scale*.58]],'#9b683e');
  for(let i=0;i<7;i++){
    const xx=x-scale*.83+i*scale*.27;
    line(ctx,[[xx,y],[x+(xx-x)*.73,y+scale*.54]],i%2?'#d3a267':'#c18b57',.10*size);
  }
  oval(ctx,x,y,scale,scale*.54,'#d0a471');
  oval(ctx,x,y,scale*.88,scale*.40,'#725739');
  for(let i=0;i<11;i++){
    const xx=x+(random()-.5)*scale*1.62, yy=y+(random()-.61)*scale*.62;
    const color=tones[Math.floor(random()*tones.length)];
    oval(ctx,xx,yy,.14*size,.114*size,color);
    oval(ctx,xx-.047*size,yy-.029*size,.038*size,.029*size,'#fff8de66');
  }
}
function lantern(ctx,x,y) {
  line(ctx,[[x,y-.8],[x,y-.12]],'#644631',.12);
  oval(ctx,x,y,.3,.41,'#8d352a');
  oval(ctx,x,y-.04,.23,.36,'#ce614a');
  line(ctx,[[x-.2,y-.34],[x,y-.38],[x+.2,y-.34]],'#dec078',.12);
  line(ctx,[[x-.18,y+.3],[x+.18,y+.3]],'#d3ac60',.14);
  line(ctx,[[x,y+.31],[x,y+.66]],'#dd955b',.08);
}
function pottedPlant(ctx,x,y) {
  oval(ctx,x+.22,y+.19,.71,.23,'#2c2e2544');
  fill(ctx,[[x-.52,y-.47],[x+.52,y-.47],[x+.35,y+.2],[x-.35,y+.2]],'#a96d4b');
  oval(ctx,x,y-.49,.54,.14,'#654333');
  for(let i=0;i<5;i++){
    const dx=(i-2)*.28,dy=1.2+((i*7)%4)*.19;
    line(ctx,[[x,y-.48],[x+dx*.58,y-dy*.71],[x+dx,y-dy]],'#637447',.075);
    oval(ctx,x+dx,y-dy,.14,.085,i%2?'#a3a16a':'#708a50');
  }
}

function paintRoof(ctx,x,y,style,random) {
  const [base,light,trim]=style.colors;
  fill(ctx,[[x-5.95,y-3.75],[x-4.18,y-10.05],[x+4.37,y-10.42],[x+6.12,y-4.05],[x+3.87,y-4.34],[x-5.9,y-3.38]],'#3e342a');
  if(style.roof==='canvas') {
    for(let i=0;i<12;i++){
      const topL=x-4.14+i*.71,bottomL=x-5.89+i*.995;
      fill(ctx,[[topL,y-10.04-i*.028],[topL+.72,y-10.07-i*.028],[bottomL+.998,y-3.78-i*.027],[bottomL,y-3.75-i*.027]],i%3===0?light:i%3===1?trim:base);
      oval(ctx,bottomL+.48,y-3.57-i*.027,.5,.238,i%3===0?'#caa96e':i%3===1?trim:base);
    }
    line(ctx,[[x-4.2,y-9.9],[x+4.35,y-10.27]],'#f6d09b91',.20);
    line(ctx,[[x-5.8,y-3.86],[x+5.9,y-4.16]],'#f8dba37a',.14);
  }else {
    fill(ctx,[[x-5.91,y-3.78],[x-4.2,y-10.02],[x+4.33,y-10.39],[x+6.03,y-4.04]],base);
    const lines=style.roof==='reed'?43:22;
    for(let i=0;i<lines;i++){
      const t=i/(lines-1),xx=x-4.1+8.38*t, bx=x-5.85+11.8*t;
      line(ctx,[[xx,y-9.99-.32*t],[bx,y-3.87-.21*t]],i%3===0?'#f6c98768':'#54392977',style.roof==='reed'?.105:.17);
    }
    if(style.roof==='tile'){
      for(let d=1;d<=7;d++){
        const yy=y-10+d*.855;
        line(ctx,[[x-4.16-d*.24,yy],[x+4.34+d*.235,yy-.34]],'#3c30296b',.114);
      }
    }else{
      for(let j=0;j<35;j++) {
        const t=random(),xx=x-5.85+11.8*t;
        line(ctx,[[xx,y-4.2],[xx-.06,y-3.9+random()*.53]],'#c8aa77',.16);
      }
    }
    line(ctx,[[x-4.24,y-10],[x-.1,y-10.18],[x+4.37,y-10.42]],light,.19);
  }
}

function kiosk(ctx,stall,style,random) {
  const {x,y,side}=stall;
  const [base,light,trim]=style.colors;
  oval(ctx,x+.75,y+.34,6.75,1.12,'#302e2660');
  fill(ctx,[[x-5.2,y-.12],[x-3.5,y-1.49],[x+5.17,y-.72],[x+5.82,y+.1],[x+4.76,y+.65]],'#554935a5');
  fill(ctx,[[x-4.69,y-5.31],[x+4.22,y-5.41],[x+4.23,y-1.07],[x-4.57,y-.97]],'#6e573d');
  for(let i=0;i<15;i++){
    const xx=x-4.42+i*.56;
    line(ctx,[[xx,y-5],[xx-.04,y-1.08]],i%2?'#9a7451':'#77543d',.13);
  }
  fill(ctx,[[x+4.2,y-5.4],[x+5.01,y-5.83],[x+5.08,y-.79],[x+4.32,y-.21]],'#79614a');
  fill(ctx,[[x-5.05,y-2.38],[x+4.6,y-2.55],[x+4.55,y-.19],[x-5.02,y-.05]],trim);
  const grid=[-.19,-.65,-1.09,-1.53,-1.95];
  for(const d of grid)line(ctx,[[x-4.93,y+d],[x+4.53,y+d-.14]],'#44372f55',.09);
  fill(ctx,[[x-5.25,y-2.36],[x-4.62,y-3.14],[x+4.84,y-3.3],[x+5.04,y-2.55]],'#bf9b6c');
  line(ctx,[[x-5.24,y-2.38],[x+5.04,y-2.55]],'#e1ba8d',.16);
  for(const [dx,dy] of [[-4.8,0],[4.5,-.14]]){
    line(ctx,[[x+dx,y+dy],[x+dx,y-4.95]],'#503a2b',.28);
    line(ctx,[[x+dx+.078,y+dy-.17],[x+dx+.078,y-4.83]],'#ab8353',.09);
  }
  if(side==='snack') {
    const foodTones=style.roof==='reed'?['#c78743','#65794f','#aa584a']:['#cfa45b','#a06142','#d0b678'];
    basket(ctx,x-3.55,y-2.9,.98,foodTones,random);
    for(let i=0;i<3;i++)bowl(ctx,x-1.72+i*1.1,y-2.87-(i%2)*.19,light);
    oval(ctx,x+2.9,y-2.92,.84,.26,'#685a49');
    fill(ctx,[[x+2.13,y-3],[x+2.22,y-3.89],[x+3.41,y-3.9],[x+3.58,y-3.01]],'#9b9990');
    oval(ctx,x+2.85,y-3.87,.66,.19,'#d7cdb8');
    oval(ctx,x+2.84,y-4.01,.14,.08,'#604e3e');
    line(ctx,[[x+3.8,y-3.53],[x+4.03,y-3.51],[x+4.07,y-3.13],[x+3.65,y-3.1]],'#442e1c',.13);
  }else{
    const goods=style===options['cong-to-vo']?['#efe4cc','#dac7a9','#f0ead7']:['#e4ad65','#a65c54','#6d8470'];
    basket(ctx,x-3.57,y-2.92,.95,goods,random);
    basket(ctx,x+2.74,y-3.02,.88,goods,random);
    for(let i=0;i<5;i++){
      const xx=x-1.96+i*.83, y0=y-3.31-i*.05;
      fill(ctx,[[xx,y0],[xx+.55,y0+.04],[xx+.43,y0+.46],[xx-.11,y0+.4]],i%2?base:light);
      line(ctx,[[xx+.08,y0+.08],[xx+.36,y0+.11],[xx+.44,y0+.34]],'#725b48',.105);
    }
  }
  paintRoof(ctx,x,y,style,random);
  for(const dx of [-3.91,4.08])lantern(ctx,x+dx,y-3.57);
  for(let i=0;i<3;i++){
    const xx=x-1+i*.75;
    line(ctx,[[xx,y-3.98],[xx+.38,y-3.96]],'#ecd8a5a8',.15);
  }
  pottedPlant(ctx,x+(side==='snack'?5.24:-5.27),y+.1);
}
function playYard(ctx,stall,style,random) {
  const {x,y}=stall;
  const [,light,trim]=style.colors;
  const pad=[[x-7.3,y-3.1],[x-3.2,y-4.37],[x+4.85,y-3.6],[x+7.6,y-.22],[x+4.6,y+3.7],[x-5.1,y+3.62],[x-8,y+1.1]];
  fill(ctx,pad,'#6d5b4359');
  fill(ctx,pad.map(([xx,yy])=>[x+(xx-x)*.975,y+(yy-y)*.925]),'#cab589');
  for(let i=0;i<62;i++) {
    const xx=x+(random()-.5)*11.1, yy=y+(random()-.47)*5.5;
    oval(ctx,xx,yy,.06+random()*.14,.021+random()*.045,i%2?'#9e805646':'#f8ddb57a');
  }
  oval(ctx,x,y+.74,4.18,1.12,'#60503e55');
  fill(ctx,[[x-3.77,y+1.25],[x-2.5,y-1.45],[x+2.46,y-1.57],[x+3.86,y+1.27]],'#b4996e');
  for(let i=0;i<8;i++)line(ctx,[[x-2.5+i*.69,y-1.41],[x-3.38+i*.91,y+1.23]],'#8e7354',.09);
  line(ctx,[[x-3.77,y+1.26],[x+3.86,y+1.27]],'#6d553d',.18);
  for(let i=0;i<5;i++){
    const dx=(i-2)*1.22,by=y+.72-Math.abs(i-2)*.35;
    oval(ctx,x+dx+.34,by+.07,.49,.14,'#342c2456');
    line(ctx,[[x+dx,by],[x+dx+.15,by-1.11-Math.abs(i-2)*.29]],i%2?'#735841':trim,.26);
    line(ctx,[[x+dx+.12,by-.75],[x+dx+.17,by-1.17-Math.abs(i-2)*.29]],light,.12);
  }
  for(let i=0;i<4;i++) {
    strokeOval(ctx,x-4.33+i*.44,y+1.43-i*.08,.7,.21,i%2?'#9b4d3c':'#695f3b',.17);
  }
  const mastY=y+.86;
  for(const side of [-1,1]){
    const xx=x+side*5.25;
    oval(ctx,xx+.18,mastY+.80,.63,.22,'#2d291e54');
    line(ctx,[[xx,mastY+.75],[xx,mastY-2.66]],'#6e4d39',.20);
    line(ctx,[[xx-.028,mastY+.41],[xx-.033,mastY-2.62]],'#bb9664',.07);
  }
  line(ctx,[[x-5.27,mastY-2.65],[x,mastY-1.87],[x+5.27,mastY-2.65]],'#604c37',.082);
  for(let i=0;i<10;i++){
    const xx=x-4.8+i*1.05,yy=mastY-2-.65*Math.abs(xx-x)/5;
    fill(ctx,[[xx,yy],[xx+.68,yy-.02],[xx+.38,yy+.56]],i%2?trim:'#ae5541');
  }
  line(ctx,[[x-4.7,y-2.19],[x+4.7,y-2.19]],'#f1ddbcab',.13);
}

export function paintTourLife(canvas,model,life=tourLife(model),{clear=true}={}) {
  if(!canvas.width||!canvas.height)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const sx=canvas.width/100,sy=canvas.height/100;
  const seed=(model.seed||173)+life.stalls[0].x*31;
  const random=seeded(seed);
  ctx.save();
  ctx.setTransform(sx,0,0,sy,0,0);
  if(clear)ctx.clearRect(0,0,100,100);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  for(const stall of life.stalls){
    ctx.save();ctx.translate(stall.x,stall.y);ctx.scale(stall.scale,stall.scale);ctx.translate(-stall.x,-stall.y);
    if(stall.side==='play')playYard(ctx,stall,life.style,random);
    else kiosk(ctx,stall,life.style,random);
    ctx.restore();
  }
  ctx.restore();
}

// Store each stand in a tightly cropped bitmap. Its baseline shares the actors'
// depth scale, so a visitor crossing behind a roof is naturally occluded.
export function tourProps(scene,kit){
  const {stalls,style}=scene.life;
  const random=seeded((scene.seed||173)+stalls[0].x*31);
  const tiles=stalls.map(stall=>{
    const {x,y,scale}=stall;
    const {canvas:tile,ctx}=depthCanvas(x-10*scale,y-25*scale,20*scale,30*scale,y);
    ctx.translate(x,y);ctx.scale(scale,scale);ctx.translate(-x,-y);
    if(stall.side==='play')playYard(ctx,stall,style,random);
    else if(stall.side==='snack'&&kit?.naturalWidth&&style.roof!=='reed'){
      oval(ctx,stall.x+.8,stall.y+.3,6.9,1.28,'#283c255e');
      drawEnvironmentObject(ctx,kit,'stall',stall.x,stall.y,13.2,false,regionForFamily(scene.terrainKey||scene.key));
      attachPropLights(tile,kit,'stall',stall.x,stall.y,13.2*scale,false);
    }else {
      kiosk(ctx,stall,style,random);
      tile.dataset.lights=JSON.stringify([[-3.91,-3.57],[4.08,-3.57]].map(([x,y])=>[stall.x+x*scale,stall.y+y*scale,2.2,.6]));
    }
    return tile;
  });
  return scene.section===0?[...tiles,...landmarkDepth(scene,kit)]:tiles;
}

function landmarkDepth(scene,kit){
  const family=scene.terrainKey||'central-plain';
  const region=regionForFamily(family);
  const flora=environmentRow(family)[5];
  const kind=houseKindFor(region);
  const spots=[
    {tree:true,x:24,y:84,size:5.4,variant:0},
    {tree:true,x:76,y:80,size:5,variant:1},
    {x:14,y:90,w:6.2,type:kind,flip:false,region},
    {x:88,y:88,w:5.6,type:kind,flip:true,region}
  ];
  if(scene.key==='ninh-kieu'){
    spots.push(
      {x:74,y:66,w:4.8,type:'pavilion',flip:false,region:'mekong'},
      {x:93,y:70,w:4.4,type:'stilt',flip:true,region:'mekong'}
    );
  }
  return spots.map(spot=>{
    if(spot.tree){
      const span=spot.size,type=floraProp(flora,spot.variant,region);
      const {canvas:tile,ctx}=depthCanvas(spot.x-span*1.2,spot.y-span*2.85,span*2.4,span*3.15,spot.y);
      drawEnvironmentObject(ctx,kit,type,spot.x,spot.y+.25,span,spot.variant%2===1,region);
      tile.dataset.prop=type;
      return tile;
    }
    const span=spot.w;
    const {canvas:tile,ctx}=depthCanvas(spot.x-span*1.2,spot.y-span*2.85,span*2.4,span*3.15,spot.y);
    drawEnvironmentObject(ctx,kit,spot.type,spot.x,spot.y+.25,span,spot.flip,spot.region);
    tile.dataset.prop=spot.type;
    return tile;
  });
}
