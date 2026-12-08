import {groundMeters,horizontalMeters,laneMeters} from './world-scale.js';
// Coordinates describe walkable game layouts. Real landmark models have a
// separate foreground and retain their own site references.
const familyByTerrain={
  'nw-mountain':'terrace','ne-mountain':'karst','central-mountain':'forest',
  'highland-mountain':'highland','north-foothills':'orchard','central-foothills':'river',
  'highland-foothills':'highland','south-foothills':'orchard','delta-plain':'field',
  'central-plain':'field','mekong-plain':'river','highland-plain':'highland',
  'north-island':'karst-coast','volcanic-island':'basalt-coast','central-island':'sand-coast',
  'south-island':'sand-coast'
};
const families={
  terrace:{
    labels:['Xóm trên sườn núi','Nương bậc thang','Lối qua khe','Chợ triền núi'],
    main:'stone', feature:'terraces', house:'stilt', plants:['bamboo','garden'],
    lanes:[[0,70],[14,70],[29,65],[43,67],[59,76],[79,78],[91,71],[100,70]],
    sites:['Hiên nhà sàn','Bờ ruộng bậc thang','Lối qua khe','Sạp hàng vùng cao'],
    materials:['gỗ sẫm','đá xếp','bậc đất và nương liền sườn']
  },
  karst:{
    labels:['Xóm chân núi đá','Vườn bên vách núi','Lối qua thung đá','Chợ dưới chân núi'],
    main:'stone',feature:'ring',house:'cottage',plants:['bamboo','basalt'],
    lanes:[[0,70],[12,66],[24,63],[41,63],[56,72],[69,79],[87,72],[100,70]],
    sites:['Bậc đá trong xóm','Bờ vườn chân núi','Lối thung đá','Sân hàng'],
    materials:['tường đá khô','đá vôi','vườn trong thung lũng']
  },
  forest:{
    labels:['Xóm ven rừng','Vườn cây dưới tán','Đường qua suối','Sân hội ven rừng'],
    main:'earth',feature:'creek',house:'stilt',plants:['bamboo','garden'],
    lanes:[[0,70],[17,74],[30,72],[42,66],[57,66],[69,71],[84,75],[100,70]],
    sites:['Giàn cây bên nhà','Vườn dưới tán cây','Cầu qua suối','Sân khách ven rừng'],
    materials:['tre và gỗ','suối nông','tán cây nhiều tầng']
  },
  highland:{
    labels:['Xóm trên đất đỏ','Vườn trên triền đỏ','Đường đồi thông','Sân hội Tây Nguyên'],
    main:'red',feature:'orchards',house:'stilt',plants:['garden','banana'],
    lanes:[[0,70],[13,69],[25,71],[35,78],[50,82],[69,74],[85,66],[100,70]],
    sites:['Hiên gỗ nhìn ra đồi','Hàng cây cà phê','Lối đất đỏ','Sân rộng ngày Tết'],
    materials:['đất đỏ','cây trồng theo hàng','nhà gỗ cao chân']
  },
  orchard:{
    labels:['Xóm triền đồi','Vườn cây trái','Đường quanh hồ','Chợ nông sản'],
    main:'earth',feature:'orchards',house:'cottage',plants:['mango','banana'],
    lanes:[[0,70],[15,72],[30,76],[47,75],[55,67],[68,62],[85,64],[100,70]],
    sites:['Gốc cây trong xóm','Vườn trái ven đồi','Bờ hồ của xóm','Sạp nông sản'],
    materials:['vườn cây lâu năm','lối đất quanh đồi','tán lá đổ bóng thấp']
  },
  river:{
    labels:['Xóm bờ nước','Bến xuồng nhỏ','Lối qua lạch','Chợ cạnh bến'],
    main:'boardwalk',feature:'creek',house:'pavilion',plants:['banana','garden'],
    lanes:[[0,70],[14,65],[28,64],[44,68],[58,72],[72,71],[83,64],[100,70]],
    sites:['Hiên nhìn ra nước','Bến xuồng','Cầu qua lạch','Sạp cạnh bến'],
    materials:['sàn gỗ','bờ nước','vườn cây bên lạch']
  },
  field:{
    labels:['Xóm ven ruộng','Đường bờ lúa','Mương và cầu nhỏ','Chợ hoa ngày Tết'],
    main:'concrete',feature:'paddies',house:'coastal-house',plants:['mango','garden'],
    lanes:[[0,70],[15,71],[27,70],[43,67],[55,67],[69,73],[87,74],[100,70]],
    sites:['Sân phơi trong xóm','Bờ lúa','Cầu qua mương','Gian hoa Tết'],
    materials:['bê tông','mương tưới','ruộng chia theo thửa']
  },
  'karst-coast':{
    labels:['Xóm bên vịnh','Bờ vịnh yên','Đường ven ghềnh','Bến chợ ven vịnh'],
    main:'stone',feature:'shore',house:'coastal-house',plants:['bamboo','basket-boat'],
    lanes:[[0,70],[11,67],[26,64],[42,72],[60,76],[75,76],[91,70],[100,70]],
    sites:['Hiên nhìn ra vịnh','Bến thấp','Bờ đá của xóm','Sạp cạnh bến'],
    materials:['đá ven biển','vịnh khuất gió','lối đá']
  },
  'basalt-coast':{
    labels:['Xóm đảo','Bờ đá núi lửa','Lối qua ruộng tỏi','Chợ bên bờ đá'],
    main:'stone',feature:'garlic',house:'coastal-house',plants:['basket-boat','garden'],
    lanes:[[0,70],[16,77],[28,79],[44,75],[56,69],[73,65],[90,66],[100,70]],
    sites:['Sân xóm đảo','Bờ đá sẫm','Luống tỏi','Gian hàng ven biển'],
    materials:['đá bazan','luống tỏi','tường chắn gió']
  },
  'sand-coast':{
    labels:['Xóm ven cát','Bến thuyền nhỏ','Lối dưới hàng dừa','Chợ xóm biển'],
    main:'sand',feature:'shore',house:'coastal-house',plants:['palms','basket-boat'],
    lanes:[[0,70],[15,64],[32,62],[48,65],[65,71],[81,74],[92,72],[100,70]],
    sites:['Sân nhà xóm biển','Bãi neo thuyền','Lối qua hàng dừa','Quầy ngoài bến'],
    materials:['gỗ bạc màu','cát','bãi thuyền']
  }
};
const plots=[
  [[8,51,4.6],[50,51,4.4],[74,50,5.3],[91,54,4.65]],
  [[11,49,4.1],[26,51,4.4],[53,52,5.2],[78,49,4.6],[91,52,4.2]],
  [[11,50,4.6],[31,49,4.5],[50,53,5],[77,52,4.2],[90,55,4.3]],
  [[9,52,4.5],[22,49,4.2],[51,49,5.1],[86,50,4.9]]
];
const sideRoutes=[
  [[14,65],[18,82],[35,87],[48,81]],
  [[24,63],[19,76],[29,87],[51,83],[65,73]],
  [[20,69],[23,81],[42,87],[60,87],[80,74]],
  [[21,70],[29,81],[49,86],[66,82],[83,71]]
];
const shifts=[0,3,-4,1];
const quangNgaiMarket={
  plaza:[[13,62],[21,54],[33,52],[57,53],[68,58],[66,68],[58,72],[25,73],[16,69]],
  behindGate:[[22,63.9],[22,60.5],[26,58.8],[33,59.6]],
  stalls:[['flower-shop',36,59.7,3.5,'market'],['stall',46,59.2,3.9],['flower-shop',56.5,60.3,3.4]],
  houses:[['coastal-house',8,50,4.5],['cottage',26,47,4.55],['pavilion',48,47,5.0],['coastal-house',74,49.4,4.7],['coastal-house',90,54,4.3]]
};

export function laneY(path,x){
  const i=path.findIndex(([px])=>px>=x);
  if(i===-1)return path.at(-1)[1];
  if(i===0)return path[0][1];
  const [x1,y1]=path[i-1],[x2,y2]=path[i];
  return y1+(y2-y1)*(x-x1)/(x2-x1);
}
export function streamAt(stream,y){
  return stream.topX+(stream.bottomX-stream.topX)*(y-44)/56+Math.sin((y-48)*.14)*1.54;
}

export function districtLayout(village,section,points){
  const family=familyByTerrain[village.key]||'field', style=families[family];
  const salt=village.seed%7-3;
  let walk=style.lanes.map(([x,y],index)=>[x,index===0||index===style.lanes.length-1?70:y+shifts[section]+salt*.43]);
  const roadside=sideRoutes[section].map(([x,y],i)=>[x+(i===0?0:salt),y+(i===0?0:shifts[section]*.52)]);
  const features=section===3?'square':section===2&&style.feature!=='shore'&&style.feature!=='garlic'?'creek':style.feature;
  const stream=features==='creek'?{
    topX:64+salt*.4,bottomX:64+salt*.4+((section+1)%2?4:-3),
    width:horizontalMeters(3.65),halfDeck:groundMeters((laneMeters[style.main]+.30)/2)
  }:null;
  if(stream){
    let y=70;
    for(let i=0;i<4;i++)y=laneY(walk,streamAt(stream,y));
    stream.crossY=y;stream.crossX=streamAt(stream,y);
    stream.halfLength=stream.width/2+horizontalMeters(1.12);
    const approach=stream.halfLength+horizontalMeters(.95);
    const left=stream.crossX-approach,right=stream.crossX+approach;
    walk=[...walk.filter(([x])=>x<left),[left,y],[right,y],...walk.filter(([x])=>x>right)];
  }
  const marketSquare=section===3&&village.id==='51-plain'&&!village.tourism?quangNgaiMarket:null;
  const residences=marketSquare?.houses||plots[section].map(([x,y,meters],index)=>[
    index===2&&section===3?'pavilion':style.house,
    x+salt*.63,y+shifts[section]*.45,meters
  ]);
  const sites=[];
  if(!village.tourism){
    const {market,festival,gather}=points;
    if(marketSquare)sites.push(...marketSquare.stalls,['gate',22,64,4.2,'festival']);
    else sites.push([section===3?'flower-shop':'stall',market.x,market.y-5.45,3.6,'market'],
      ['gate',festival.x,festival.y-4.5,3.6,'festival']);
    sites.push(['pile',gather.x+1,gather.y-3.55,3.2,'gather']);
  }
  sites.push(...residences);
  if(section===3&&!marketSquare)sites.push(['flower-shop',28,60,3.25],['stall',60,57.5,3.6],['pavilion',81,60,3.9]);
  const houses=[];
  for(const [kind,cx,y,meters,service] of sites){
    const w=horizontalMeters(meters);
    const offsets=service?[0,-3.2,3.2,-6.4,6.4,-9.6,9.6,-12.8,12.8]:[0,-3.2,3.2,-6.4,6.4];
    for(const shift of offsets){
      const x=cx+shift;
      if(x-w*.5<.5||x+w*.5>99.5)continue;
      if(stream&&Math.abs(x-streamAt(stream,y))<(w+stream.width)*.51+.8)continue;
      if(section===0&&!village.tourism&&x+w*.5>22&&x-w*.5<43&&y>46&&y<67)continue;
      if(houses.some(([,px,py,pw])=>Math.abs(px-x)<(pw+w)*.47+.6&&Math.abs(py-y)<6.8))continue;
      houses.push([kind,x,y,w,service]);
      break;
    }
  }
  return {family,...style,walk,roadside,houses,features,stream,marketSquare};
}
