'use strict';

// Metres. d increases towards the bottom of the screen. The same boxes give the
// renderer and the walk test their road edges. Access is checked on the whole
// footprint even at seams shared by a pair of boxes.
const layout = {
  width: 112,
  originY: 696,
  metre: 54,
  depthMetre: 36.703125,
  zones: {
    porch:    { x: [6.25, 16.6], d: [-1.43, .93], label: 'Hiên nhà' },
    street:   { x: [3.4, 51.4], d: [.35, 4.85], label: 'Phố ven sông' },
    parking:  { x: [28.6, 41.45], d: [-1.85, .72], label: 'Bãi gửi xe' },
    crossing: { x: [45.1, 50.65], d: [-2.35, 3.8], label: 'Lối sang chợ' },
    quay:     { x: [43.6, 107.2], d: [-5.75, -.58], label: 'Lối ven sông' },
    ramp:     { x: [93.12, 99.42], d: [-7.65, -5.44], label: 'Dốc xuống bến' },
    pier:     { x: [92.45, 100.05], d: [-9.55, -7.40], label: 'Bến sông' }
  },
  stalls: [
    { x: 53.55, d: -4.17, width: 3.55, color: '#647457', mix: 'amber', name: '' },
    { x: 62.25, d: -4.08, width: 3.55, color: '#964f38', mix: 'gold', name: 'SẠP CÚC' },
    { x: 77.5, d: -4.15, width: 3.55, color: '#6c8069', mix: 'red', name: '' }
  ],
  fixedObstacles: [
    { x: [37.25, 40.85], d: [-1.84, -1.24] },
    { x: [43.75, 44.25], d: [.44, 1.08] },
    { x: [51.20, 51.62], d: [-.76, -.34] },
    { x: [84.0, 86.9], d: [-5.68, -4.87] }
  ],
  stand: {
    home: { x: 10.15, d: -.78, radius: 1.36, label: 'Hiên nhà' },
    bicycle: { x: 13.55, d: .47, radius: 1.33, label: 'Xe đạp' },
    parking: { x: 34.7, d: -.64, radius: 1.47, label: 'Gửi xe' },
    market: { x: 62.25, d: -3.25, radius: 1.21, label: 'Chợ hoa' },
    pier: { x: 96.40, d: -8.10, radius: 1.16, label: 'Bến sông' }
  },
  parked: { x: 35.35, d: -1.37 },
  start: { x: 10.15, d: -.46 },
  door: { x: 10.15, d: -1.53, width: .96, height: 2.12, z: .15 },
  hall: { x: 70.7, d: -6.05, width: 18.25 },
  signs: [
    { x:31.54, d:-1.58, z:2.02, text:'P · GỬI XE', width:1.92 },
    { x:43.98, d:.55, z:1.58, text:'ĐI BỘ →', width:1.63 },
    { x:48.34, d:-2.35, z:1.77, text:'CHỢ HOA →', width:2.06 },
    { x:89.1, d:-4.73, z:1.93, text:'BẾN SÔNG →', width:2.18 },
    { x:93.01, d:-5.67, z:1.39, text:'XUỐNG BẾN ↑', width:2.07 }
  ],
  lamps: [
    { id: 'hiên', x: 9.38, d: -1.49, z: 1.98, range: 154, strength: .65, kind: 'lantern' },
    { id: 'phố', x: 23.4, d: -.35, z: 3.05, range: 154, strength: .43, kind: 'street' },
    { id: 'gửi-xe', x: 32.15, d: -1.64, z: 2.65, range: 187, strength: .58, kind: 'street' },
    { id: 'qua-đường', x: 45.60, d: -.48, z: 2.85, range: 194, strength: .58, kind: 'street' },
    { id: 'sạp-cúc', x: 62.25, d: -4.08, z: 1.93, range: 154, strength: .78, kind: 'lantern' },
    { id: 'mặt-nhà-lồng-trái', x: 67.10, d: -6.03, z: 1.99, range: 104, strength: .36, kind: 'wall' },
    { id: 'mặt-nhà-lồng-phải', x: 74.3, d: -6.03, z: 1.99, range: 104, strength: .36, kind: 'wall' },
    { id: 'góc-kè', x: 86.5, d: -5.13, z: 2.91, range: 164, strength: .48, kind: 'street' },
    { id: 'đầu-dốc', x: 93.06, d: -5.58, z: 2.66, range: 194, strength: .57, kind: 'street' },
    { id: 'sàn-bến', x: 99.18, d: -8.80, z: 1.10, range: 119, strength: .65, kind: 'post' }
  ]
};

const inside = (box, x, d) => x >= box.x[0] && x <= box.x[1] && d >= box.d[0] && d <= box.d[1];
const walkZones = Object.values(layout.zones);
const obstacles = layout.fixedObstacles.concat(layout.stalls.map(stall => ({
  x: [stall.x - stall.width / 2, stall.x + stall.width / 2], d: [stall.d - .96, stall.d]
})));

function floorAt(x, d) {
  if (x >= 6.25 && x <= 16.6 && d < .36 && d >= -1.55) {
    return d <= -.38 ? .15 : .15 * (.36 - d) / .74;
  }
  if (x >= 92.45 && x <= 100.05 && d < -5.62 && d > -9.67) {
    return -.24 * Math.min(1, (-5.62 - d) / 1.83);
  }
  return 0;
}

function canStand(x, d, withBike) {
  const r = withBike ? .34 : .22;
  if (withBike && (x > 43.55 || (x > 41.45 && d < .70))) return false;
  return [[0, 0], [-r, 0], [r, 0], [0, -r], [0, r]].every(([dx, dd]) => {
    const px = x + dx, pd = d + dd;
    return walkZones.some(zone => inside(zone, px, pd)) && !obstacles.some(zone => inside(zone, px, pd));
  });
}

function placeAt(x, d) {
  if (d < -5.72 && x >= 92.45 && x <= 100.05) return layout.zones.pier.label;
  if (x >= 50.65 && x <= 81.9) return 'Chợ hoa';
  if (inside(layout.zones.quay, x, d)) return layout.zones.quay.label;
  if (inside(layout.zones.crossing, x, d)) return layout.zones.crossing.label;
  if (x >= 27.6 && x <= 42.1) return layout.zones.parking.label;
  return x < 16.6 ? layout.zones.porch.label : layout.zones.street.label;
}
