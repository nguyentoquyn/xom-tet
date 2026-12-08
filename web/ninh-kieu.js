import {horizontalMeters,outdoorSpan} from './world-scale.js';

// Mét tuyến T04 → phần trăm cảnh đang chơi. Trục phần trăm: 0 là trái hoặc trên,
// 100 là phải hoặc dưới, cùng không gian actor.x / actor.y. Thước là outdoorSpan
// (world-scale.js). Không thêm px/m. Không dùng gốc pixel 696 của trang oblique.
//
// Ngang — x mét trên chiều rộng 112 m của tuyến:
//   x% = horizontalMeters(x) * outdoorSpan / routeWidth = x * 100 / 112
//   x = 0 → 0% (mép trái). x = 112 → 100% (mép phải). Tăng sang phải.
//
// Dọc — d mét, có chủ đích, không chia cho 112:
//   y% = depthOriginPercent + horizontalMeters(d) = 70 + d * 100 / outdoorSpan
//   Mốc 0: d = 0 nằm ở 70% (vạch lối đi ngoài trời của cảnh đang chơi).
//   d tăng thì y% tăng, tức xuống dưới màn hình, cùng chiều bo-cuc.js.
//   d âm (về phía sông) đi lên.
//
// Bán kính stand giữ nguyên mét. 100/112 % mỗi mét ngang khác 100/outdoorSpan
// % mỗi mét dọc, nên không gộp bán kính thành một số phần trăm. Không kẹp 0–100.

export const routeWidth=112;
export const depthOriginPercent=70;
export const place={
  key:'ninh-kieu',
  name:'Phố hoa Ninh Kiều',
  province:'92'
};

export const stands={
  home:{x:10.15,d:-.78,radius:1.36,label:'Hiên nhà'},
  bicycle:{x:13.55,d:.47,radius:1.33,label:'Xe đạp'},
  parking:{x:34.7,d:-.64,radius:1.47,label:'Gửi xe'},
  market:{x:62.25,d:-3.25,radius:1.21,label:'Chợ hoa'},
  pier:{x:96.40,d:-8.10,radius:1.16,label:'Bến sông'}
};

export const zones={
  porch:{x:[6.25,16.6],d:[-1.43,.93],label:'Hiên nhà'},
  street:{x:[3.4,51.4],d:[.35,4.85],label:'Phố ven sông'},
  parking:{x:[28.6,41.45],d:[-1.85,.72],label:'Bãi gửi xe'},
  crossing:{x:[45.1,50.65],d:[-2.35,3.8],label:'Lối sang chợ'},
  quay:{x:[43.6,107.2],d:[-5.75,-.58],label:'Lối ven sông'},
  ramp:{x:[93.12,99.42],d:[-7.65,-5.44],label:'Dốc xuống bến'},
  pier:{x:[92.45,100.05],d:[-9.55,-7.40],label:'Bến sông'}
};

export function scenePercent(x,d){
  return {
    x:horizontalMeters(x)*outdoorSpan/routeWidth,
    y:depthOriginPercent+horizontalMeters(d)
  };
}

export function mapStand(stand){
  return {label:stand.label,x:stand.x,d:stand.d,radius:stand.radius,percent:scenePercent(stand.x,stand.d)};
}

export function mapZone(zone){
  const [x0,x1]=zone.x,[d0,d1]=zone.d;
  const a=scenePercent(x0,d0),b=scenePercent(x1,d1);
  return {label:zone.label,x:[a.x,b.x],y:[a.y,b.y]};
}

export const sceneStands=Object.fromEntries(Object.entries(stands).map(([key,stand])=>[key,mapStand(stand)]));
export const sceneZones=Object.fromEntries(Object.entries(zones).map(([key,zone])=>[key,mapZone(zone)]));
