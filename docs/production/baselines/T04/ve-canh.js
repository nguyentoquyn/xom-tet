'use strict';

function cityPainter(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const width = canvas.width, height = canvas.height;
  const { metre, depthMetre, originY } = layout;
  const worldWidth = layout.width * metre;
  const point = (x, d, z = 0) => [x * metre, originY + d * depthMetre - z * metre];
  const ground = document.createElement('canvas');
  ground.width = worldWidth;
  // Leave enough foreground for the bottom edge at the widest camera zoom.
  ground.height = Math.ceil(height / .84);
  let brush = ground.getContext('2d');
  let atlas = {};
  const ink = '#39382a', wood = '#77543e', litWood = '#b9895c';
  const paint = {
    road: '#92877c', stone: '#cbb691', sandstone: '#cbb891', plaster: '#e4c98e', roof: '#9f543c',
    red: '#a24333'
  };

  function randomFrom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function flat(x, y, w, h, color) {
    brush.fillStyle = color;
    brush.fillRect(x, y, w, h);
  }

  function shape(points, fill, stroke, weight = 1) {
    brush.beginPath();
    brush.moveTo(...points[0]);
    for (const p of points.slice(1)) brush.lineTo(...p);
    brush.closePath();
    brush.fillStyle = fill;
    brush.fill();
    if (stroke) {
      brush.strokeStyle = stroke;
      brush.lineWidth = weight;
      brush.stroke();
    }
  }

  function rule(points, color, weight = 1) {
    brush.beginPath();
    brush.moveTo(...points[0]);
    for (const p of points.slice(1)) brush.lineTo(...p);
    brush.strokeStyle = color;
    brush.lineWidth = weight;
    brush.lineCap = 'round';
    brush.stroke();
  }

  function dot(x, y, rx, ry, color, rotation = 0) {
    brush.beginPath();
    brush.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    brush.fillStyle = color;
    brush.fill();
  }

  function title(value, x, y, font, color, align = 'center') {
    brush.textAlign = align;
    brush.textBaseline = 'middle';
    brush.font = font;
    brush.fillStyle = color;
    brush.fillText(value, x, y);
  }

  function face(x, d, w, z, h, color) {
    const [px, py] = point(x, d, z + h);
    flat(px, py, w * metre, h * metre, color);
  }

  function slab(x, d, w, depth, z, backZ, color) {
    shape([point(x, d, backZ), point(x + w, d, backZ),
      point(x + w, d + depth, z), point(x, d + depth, z)], color);
  }

  function texture(x, y, w, h, seed, colors, count) {
    const rng = randomFrom(seed);
    for (let i = 0; i < count; i++) {
      const lx = rng() * w, ly = rng() * h;
      flat(x + lx, y + ly, Math.min(w - lx, 2 + rng() * 17), 1 + rng() * 2, colors[i % colors.length]);
    }
  }

  function tone(hex, delta) {
    const raw = String(hex).replace('#', '');
    const n = raw.length === 3 ? raw.split('').map(ch => ch + ch).join('') : raw;
    const value = parseInt(n.slice(0, 6), 16);
    const channel = shift => Math.max(0, Math.min(255, ((value >> shift) & 255) + delta));
    return '#' + [16, 8, 0].map(shift => channel(shift).toString(16).padStart(2, '0')).join('');
  }

  function litFace(x, d, w, z, h, color) {
    const [px, py] = point(x, d, z + h);
    const paintWidth = w * metre, paintHeight = h * metre;
    const wash = brush.createLinearGradient(px, py, px + paintWidth * .35, py + paintHeight);
    wash.addColorStop(0, tone(color, 22));
    wash.addColorStop(.62, color);
    wash.addColorStop(1, tone(color, -26));
    brush.fillStyle = wash;
    brush.fillRect(px, py, paintWidth, paintHeight);
  }

  function edgeOf(x, d, w) {
    rule([point(x,d), point(x+w,d)], '#fff0be6b', 2);
  }

  function terrain() {
    const edge = -5.78;
    const y = point(0, edge)[1];
    flat(0, y + 5, worldWidth, ground.height - y, '#ae9b7a');
    flat(0, y, worldWidth, 8, '#5c6b58');
    flat(0, y + 8, worldWidth, 9, '#ad9e7f');
    flat(0, y + 17, worldWidth, 8, '#decba3');
    const [_, promenadeTop] = point(0, -5.08);
    flat(0, promenadeTop, worldWidth, 198, paint.stone);
    for (let i = 0; i < 8; i++) {
      const py = promenadeTop + i * 23;
      rule([[0,py],[worldWidth,py]], '#8c786349', 1);
      for (let x = (i % 2) * 24; x < worldWidth; x += 54) flat(x, py, 1, 23, '#8c786335');
    }
    texture(0, promenadeTop, worldWidth, 193, 104, ['#f7e0a24b','#9e885d32','#827e5438'], 3000);

    const { street, porch, parking, crossing, ramp, pier } = layout.zones;
    slab(0, .35, street.x[1], 4.50, 0, 0, '#8a8176');
    const wear = randomFrom(19);
    for (let x = 0.6; x < street.x[1] - 1; x += 1.7 + wear() * 2.1) {
      const len = 1.2 + wear() * 2.4;
      slab(x, 1.05 + wear() * .7, len, .22 + wear() * .38, 0, 0, wear() > .5 ? '#9c9388' : '#7c746c');
      slab(x + wear() * .5, 2.7 + wear() * .55, len * .75, .18 + wear() * .32, 0, 0, wear() > .4 ? '#a0988c' : '#80786f');
    }
    slab(0, .35, street.x[1], .18, 0, 0, '#5f5a52');
    slab(0, 4.67, street.x[1], .18, 0, 0, '#645e56');
    texture(0, point(0,.35)[1], street.x[1] * metre, 4.50 * depthMetre, 44, ['#f8d9ac22','#534f3e22','#bfa58428'], 1400);
    edgeOf(0,.35,street.x[1]); edgeOf(0,4.85,street.x[1]);
    for (let i = 5; i < 42; i += 5) rule([point(i,2.68),point(i+1.58,2.68)], '#dac7a37d', 3);
    for (let i = 1; i < 48; i += 2.8) {
      if (i > 28.6 && i < 41.45) continue;
      flat(...point(i,.27),17,4, '#686c59');
      for(let o=3;o<16;o+=4) flat(point(i,.27)[0]+o,point(i,.27)[1]+1,1,2,'#a8a389');
    }
    slab(0,4.85,57.0,.62,.13,.13,'#a58d70');
    face(0,5.48,57.0,0,.13,'#998068');
    slab(0,5.48,57.0,3.95,0,0,'#b39a78');
    texture(0,point(0,5.48)[1],worldWidth,ground.height-point(0,5.48)[1],40,
      ['#e1bd8c37','#6e764b28','#baa28336'],2450);

    slab(porch.x[0], -1.56, porch.x[1]-porch.x[0],1.18,.15,.15,'#c4a27a');
    slab(porch.x[0], -.38, porch.x[1]-porch.x[0],.74,0,.15,'#d2b48c');
    for(let x=6.45;x<16.55;x+=.52) rule([point(x,-1.50,.15),point(x,-.38,.15)],'#8d6d4c66');
    for(let d=-1.48;d<-.42;d+=.36) rule([point(6.35,d,.15),point(16.5,d,.15)],'#8d6d4c55');
    slab(8.93,-1.22,2.42,.75,.15,.15,'#dec7a7');

    const lotWidth = parking.x[1] - parking.x[0];
    slab(parking.x[0],parking.d[0],lotWidth,parking.d[1]-parking.d[0],0,0,'#a99570');
    for (let x = 30.1; x <= 41; x += 1.42) {
      rule([point(x,-1.68),point(x,-.67)],'#f2d38fb7',2);
    }
    rule([point(29.25,-.66),point(41,-.66)],'#f2d38fb7',2);
    rule([point(29.52,.52),point(41,.52)],'#705b46ad',2);

    const crossLeft = crossing.x[0] + .28, crossRight = crossing.x[1] - .27;
    slab(crossLeft,-.63,crossRight-crossLeft,3.62,0,0,'#7d7669');
    for(let x=crossLeft+.25;x<crossRight-.15;x+=.68) slab(x,-.30,.35,2.42,0,0,'#e8d5a5');
    slab(crossLeft,-1.02,crossRight-crossLeft,.53,0,0,'#d69e58');
    for(let x=crossLeft+.12;x<crossRight-.10;x+=.22) dot(...point(x,-.83),2,2,'#f6ce89');
    for(const [x1,x2] of [[43.6,45.1],[50.65,107.2]]) {
      slab(x1,-.58,x2-x1,.26,.11,.11,'#c0ad87');
      face(x1,-.32,x2-x1,0,.11,'#776e57');
      rule([point(x1,-.56,.11),point(x2,-.56,.11)],'#f1d3a1',2);
    }
    for(const [x1,x2] of [[53.2,58.0],[69.7,82.4],[91.3,106.9]]) {
      const w=x2-x1;
      slab(x1,.53,w,1.44,.23,.23,'#737a58');
      face(x1,1.97,w,0,.23,'#917e5f');
      rule([point(x1,.54,.23),point(x2,.54,.23)],'#dec59a',3);
      rule([point(x1,1.97,.23),point(x2,1.97,.23)],'#b9a47e',4);
      const rng=randomFrom(Math.floor(x1*71));
      for(let i=0;i<w*14;i++){
        const p=point(x1+.13+rng()*(w-.26),.61+rng()*1.29,.31+rng()*.09);
        dot(...p,2.7+rng()*7,1.4+rng()*3,i%3?'#8a915f':'#9da774');
      }
    }

    slab(57.8,-5.6,22.8,1.92,0,0,'#c99876');
    for (let d = -5.48; d < -3.75; d += .35) {
      rule([point(57.9,d),point(80.48,d)],'#a4745d6e');
      for(let x=58.3+(Math.round(d*3)%2)*.26;x<=80.4;x+=.54) rule([point(x,d), point(x,d+.34)],'#a4745d5a');
    }
    // Timber landing is the same walk plane that the feet follow on the ramp.
    slab(ramp.x[0],-7.57,ramp.x[1]-ramp.x[0],1.95,0,-.24,'#82634f');
    slab(pier.x[0],pier.d[0],pier.x[1]-pier.x[0],pier.d[1]-pier.d[0],-.24,-.24,'#a0795b');
    for (let x = pier.x[0]+.2; x < pier.x[1]; x += .255) {
      rule([point(x,pier.d[0],-.24),point(x,pier.d[1],-.24)], '#674f43', 1.5);
    }
    for (let d=-7.52;d<-5.61;d+=.19) {
      rule([point(ramp.x[0],d,floorAt(96,d)),point(ramp.x[1],d,floorAt(96,d))],'#d2a17454',2);
    }
    rule([point(pier.x[0],pier.d[0],-.24),point(pier.x[1],pier.d[0],-.24)],'#433f32',5);
    for (const t of [-7.30,-5.59]) {
      rule([point(ramp.x[0],t,floorAt(96,t)),point(ramp.x[1],t,floorAt(96,t))],'#ecc58c',3);
    }
  }

  function hardShadow(x, d, w, z, strength = .24) {
    const p = point(x - w / 2, d, floorAt(x, d));
    const f = w * metre;
    const drift = Math.min(28, z * 11);
    const drop = Math.min(18, 4 + z * 3.2);
    brush.save();
    brush.globalAlpha = strength;
    shape([[p[0] + f * .08, p[1] + 2], [p[0] + f * .9, p[1] + 2],
      [p[0] + f * .82 + drift, p[1] + drop], [p[0] + f * .16 + drift * .45, p[1] + drop]], '#2a3128');
    brush.restore();
  }

  function post(x, d, h, color, w = .09) {
    face(x - w/2,d,w,floorAt(x,d),h,color);
  }

  function wallLamp(lamp) {
    const [px,py] = point(lamp.x, lamp.d, lamp.z);
    const bottom = point(lamp.x,lamp.d,floorAt(lamp.x,lamp.d));
    if(lamp.kind === 'street'){
      rule([bottom,[px,py-15],[px+9,py-26],[px+19,py-24],[px+22,py-12]], '#4c5140', 5);
      shape([[px-9,py-12],[px+9,py-12],[px+6,py+6],[px-6,py+6]], '#dec592', '#625542', 2);
      flat(px-11,py-13,22,4,'#564f3d');
    } else if(lamp.kind === 'post') {
      rule([bottom,[px,py-8]],'#634c3d',5);
      shape([[px-8,py-6],[px+8,py-6],[px+6,py+7],[px-6,py+7]], '#dec592','#57483a');
    } else {
      rule([[px,py-22],[px,py+15]],'#7a5034',2);
      dot(px,py,9,12,lamp.kind==='wall'?'#c8a168':paint.red);
      rule([[px-5,py-9],[px+5,py-9]],'#f0a56a',1.2);
      rule([[px-5,py+8],[px+5,py+8]],'#e3a468',1.2);
    }
  }

  function tree(x, d, size, seed) {
    const [px, py] = point(x, d);
    const rng = randomFrom(seed);
    rule([[px, py], [px - 4 * size, py - 36 * size], [px + 3 * size, py - 72 * size]], '#6b5340', Math.max(2, 5.2 * size));
    rule([[px - 1 * size, py - 30 * size], [px - 16 * size, py - 58 * size]], '#7a624c', Math.max(1.6, 2.4 * size));
    const clumps = [
      [0, -68, 32, 15, '#3e4a34'],
      [0, -78, 26, 18, '#5c6844'],
      [-18, -66, 18, 14, '#738058'],
      [16, -64, 17, 13, '#4e6042'],
      [-6, -94, 18, 12, '#8a9460'],
      [8, -84, 14, 11, '#6d7a50'],
      [0, -58, 22, 11, '#61724a']
    ];
    for (const [dx, dy, rx, ry, color] of clumps) {
      dot(px + dx * size, py + dy * size, rx * size, ry * size, color, rng() * .3);
    }
    dot(px - 8 * size, py - 80 * size, 7 * size, 4 * size, '#e4d7a066');
  }

  function fence() {
    const breaks = [[92.96,99.60]];
    let end = 0;
    for (const [gapStart,gapEnd] of breaks.concat([[112.0,112.0]])) {
      const d=-5.76;
      if(gapStart>end){
        for(const z of [.25,.69])rule([point(end,d,z),point(gapStart,d,z)], '#777a65', 3.3);
        for(let x=end+.12;x<=gapStart;x+=1.12){
          face(x,d,.10,0,.75,'#94947a');
          face(x-.028,d,.153,.74,.058,'#cfc7a0');
        }
      }
      end=gapEnd;
    }
    for(const x of [92.56,99.93]){
      const a=point(x,-9.5,.36), b=point(x,-7.45,.36), c=point(x,-5.52,.60);
      rule([a,b,c],'#6d5845',4);
      for(const d of [-9.5,-8.55,-7.5,-6.5,-5.53]){
        const z=floorAt(96,d);
        face(x-.055,d,.11,z,.62,'#8e6f52');
      }
    }
  }

  function opening(x, d, z, w, h) {
    face(x - .07, d, w + .14, z - .07, h + .12, '#6b4834');
    face(x, d, w, z, h, '#243038');
    rule([point(x + .08, d, z + h * .7), point(x + w * .4, d, z + h * .88)], '#d5e2e866', 1.5);
    rule([point(x + w / 2, d, z), point(x + w / 2, d, z + h)], '#c4a57a', 1.3);
    rule([point(x, d, z + h * .46), point(x + w, d, z + h * .46)], '#c4a57a', 1.1);
    face(x - .16, d, .12, z, h, '#7a5438');
    face(x + w + .04, d, .12, z, h, '#6a4a32');
    face(x - .1, d, w + .2, z - .08, .05, '#e7d3b0');
  }

  function roof(left, right, d, z, hue) {
    const frontL = point(left - .2, d + .1, z);
    const frontR = point(right + .2, d + .1, z);
    const backR = point(right + .52, d - 1.2, z + .76);
    const backL = point(left + .28, d - 1.2, z + .76);
    shape([frontL, frontR, point(right + .2, d + .1, z - .1), point(left - .2, d + .1, z - .1)], tone(hue, -34));
    shape([
      frontR, backR,
      point(right + .50, d - 1.18, z + .62),
      point(right + .18, d + .08, z - .10)
    ], tone(hue, -46));
    shape([frontL, frontR, backR, backL], hue);
    const mix = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    const courses = 8;
    for (let i = 1; i < courses; i++) {
      const t = i / courses;
      rule([mix(frontL, backL, t), mix(frontR, backR, t)], i % 2 ? tone(hue, -36) : tone(hue, 28), 2);
    }
    const seams = Math.max(4, Math.round((right - left) / .48));
    for (let row = 0; row < courses - 1; row++) {
      const t0 = row / courses, t1 = (row + .55) / courses;
      for (let s = 0; s < seams; s++) {
        const u = (s + (row % 2) * .5) / seams;
        if (u <= .04 || u >= .96) continue;
        const across = t => mix(mix(frontL, frontR, u), mix(backL, backR, u), t);
        rule([across(t0), across(t1)], tone(hue, -22), 1.15);
      }
    }
    rule([backL, backR], '#2c4638', 4.5);
    rule([backL, backR], '#8eae86', 1.5);
    rule([frontL, frontR], tone(hue, -46), 2.4);
  }

  function house(x, d, w, floors, wall, roofColor, h = floors === 2 ? 4.65 : 2.96, home = false) {
    const z = home ? .15 : 0;
    const eave = z + h;
    const topFront = point(x + w, d, eave);
    const footBack = point(x + w + .46, d - 1.16, z);
    const wash = brush.createLinearGradient(topFront[0], topFront[1], footBack[0], footBack[1]);
    wash.addColorStop(0, tone(wall, -46));
    wash.addColorStop(1, tone(wall, -82));
    shape([
      point(x + w, d, z), footBack,
      point(x + w + .48, d - 1.16, eave + .70), topFront
    ], wash);
    shape([
      point(x + w, d, z), footBack,
      point(x + w + .46, d - 1.16, z + .28),
      point(x + w, d, z + .28)
    ], '#5c4e42');
    litFace(x, d, w, z, h, wall);
    face(x, d, w, z, .28, '#7d6a52');
    face(x, d, w, eave - .18, .18, tone(wall, -32));
    const [px, py] = point(x, d, z + .42);
    const rng = randomFrom(Math.round(x * 19) + 5);
    for (let i = 0; i < 4; i++) {
      dot(px + rng() * w * metre * .8, py + rng() * 8, 16 + rng() * 22, 3 + rng() * 3.2, i % 2 ? '#5d6b4e55' : '#8a704833');
    }
    roof(x, x + w, d, eave, roofColor);
    const rows = floors === 2 ? [.95, 2.85] : [1.02];
    for (const base of rows) {
      for (const fraction of floors === 2 && base > 2 ? [.28, .72] : [.24, .74]) {
        opening(x + w * fraction - .36, d, z + base, .7, .78);
      }
    }
    if (floors === 2) face(x + .12, d, w - .24, z + h * .48, .055, '#c6ae86');
    const dw = home ? layout.door.width : .92;
    const dh = home ? layout.door.height : 2.05;
    const dx = home ? layout.door.x : x + w * .5;
    face(dx - dw / 2 - .08, d, dw + .16, z, dh + .06, '#6b4834');
    face(dx - dw / 2, d, dw, z, dh, home ? '#4a5c48' : '#6d5844');
    face(dx - dw / 2 + .08, d, dw - .16, z + .16, dh * .36, home ? '#3d4e3c' : '#5a4838');
    face(dx - dw / 2 + .08, d, dw - .16, z + dh * .56, dh * .32, home ? '#3d4e3c' : '#5a4838');
    rule([point(dx, d, z), point(dx, d, z + dh)], '#e7d3b0', 1.2);
    face(dx - dw / 2, d, .1, z, dh, '#8d6244');
    face(dx + dw / 2 - .1, d, .1, z, dh, '#c4a57a');
    dot(...point(dx + dw * .28, d, z + 1.02), 2.1, 2.1, '#e6c48a');
    if (home) {
      const sill = point(dx, d, z);
      rule([[sill[0] - dw * metre / 2, sill[1]], [sill[0] + dw * metre / 2, sill[1]]], '#e4c58e', 2.6);
      for (const side of [-1, 1]) {
        face(dx + side * .66 - .08, d, .16, z + .72, .86, '#a24333');
        for (let j = 0; j < 4; j++) dot(...point(dx + side * .66, d, z + .88 + j * .16), 1.4, 2.8, '#e3b449');
      }
    }
  }

  function bloom(px, py, variation, rng, amount = 22) {
    const color = {
      gold:['#ffce62','#eebc49','#ce9638','#ffde8b'],
      amber:['#d68d48','#e7a846','#e9bf69','#b76c35'],
      red:['#cd8574','#daab96','#925642','#e4b6a4']
    }[variation];
    for (let i = 0; i < amount; i++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng());
      const x = px + Math.cos(a) * r * 12, y = py + Math.sin(a) * r * 6;
      dot(x, y, 5.4 + rng() * 3.4, 3.6 + rng() * 2.1, color[i % color.length], a);
    }
  }

  function pot(x, d, z, rimWidth, bodyHeight) {
    const [px, py] = point(x, d, z);
    const sx = rimWidth * metre / 20, sy = bodyHeight * metre / 14;
    dot(px + sx, py + 2 * sy, 13 * sx, 3.1 * sy, '#3c403444');
    shape([[px - 10 * sx, py - 15 * sy], [px + 10 * sx, py - 15 * sy], [px + 7 * sx, py - sy], [px - 7 * sx, py - sy]], '#c4a07a', '#6e5340', 1.15);
    dot(px - 11 * sx, py - 8 * sy, 3.1 * sx, 2 * sy, '#a88462');
    dot(px + 11 * sx, py - 8 * sy, 3.1 * sx, 2 * sy, '#a88462');
    dot(px, py - 15.5 * sy, 11 * sx, 2.8 * sy, '#8d6b4e');
    dot(px, py - 16.6 * sy, 8.5 * sx, 1.6 * sy, '#ead3ae');
  }

  function flower(x, d, variant, seed, z = 0) {
    const rng = randomFrom(seed);
    pot(x, d, z, 20 / 54, 14 / 54);
    const [px, py] = point(x, d, z);
    for (let i = 0; i < 6; i++) {
      const dx = (rng() - .5) * 14;
      rule([[px + dx * .15, py - 16], [px + dx, py - 28 - rng() * 7]], '#4f6246', 1.25);
    }
    bloom(px, py - 32, variant, rng, 16);
  }

  function clothAwning(x, d, width, color, backZ, frontZ, sagZ) {
    const a = x - width / 2, b = x + width / 2;
    const backL = point(a - .06, d - 1.02, backZ);
    const backR = point(b + .06, d - 1.02, backZ);
    const frontR = point(b + .22, d + .08, frontZ);
    const frontL = point(a - .22, d + .08, frontZ);
    const sag = point((a + b) / 2, d + .16, sagZ);
    brush.beginPath();
    brush.moveTo(...backL);
    brush.lineTo(...backR);
    brush.lineTo(...frontR);
    brush.quadraticCurveTo(sag[0], sag[1], frontL[0], frontL[1]);
    brush.closePath();
    const wash = brush.createLinearGradient(backL[0], backL[1], frontL[0], frontL[1]);
    wash.addColorStop(0, tone(color, -18));
    wash.addColorStop(.45, color);
    wash.addColorStop(1, tone(color, 24));
    brush.fillStyle = wash;
    brush.fill();
    brush.strokeStyle = tone(color, -40);
    brush.lineWidth = 1.4;
    brush.stroke();
    const mid = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    for (let i = 1; i < 6; i++) rule([mid(backL, backR, i / 6), mid(frontL, frontR, i / 6)], '#f4e2c055', 1.2);
    rule([frontL, sag, frontR], tone(color, -36), 2);
  }

  function canopyStall(stall) {
    const { x, d, width: w, color, mix } = stall, a = x - w / 2, b = x + w / 2;
    for (const pole of [a + .14, b - .14]) {
      post(pole, d + .02, 2.24, '#6b4834', .11);
      post(pole, d - .9, 2.58, '#5c3e2e', .09);
    }
    slab(a + .1, d - .7, w - .2, .66, .88, .88, '#c4a06a');
    face(a + .1, d - .04, w - .2, .7, .16, '#8d6848');
    for (let t = a + .22; t < b - .12; t += .32) rule([point(t, d - .68, .88), point(t, d - .06, .88)], '#edd4b066', 1);
    face(a + .12, d - .02, w - .24, .2, .48, '#a67c52');
    const step = (w - .84) / 4;
    for (let i = 0; i < 5; i++) flower(a + .42 + i * step, d - .2, mix, 40 + i + Math.round(x * 3), .88);
    for (let i = 0; i < 4; i++) {
      const bx = a + .62 + i * ((w - 1.24) / 3);
      const [px, py] = point(bx, d - .55, .88);
      shape([[px - 5, py + 2], [px + 5, py + 2], [px + 3, py - 14], [px - 3, py - 14]], '#f4e7c8', '#c4a57a', 1);
      bloom(px, py - 16, mix, randomFrom(90 + i + Math.round(x)), 8);
    }
    clothAwning(x, d, w, color, 2.56, 2.2, 2.02);
    if (stall.name) sign(x, d + .02, 1.49, stall.name, 1.42);
    for (let i = 0; i < 3; i++) {
      const hx = a + .8 + i * ((w - 1.6) / 2);
      const [px, py] = point(hx, d + .06, 1.68);
      rule([[px, py - 6], [px, py + 7]], '#6b4834', 1.3);
      bloom(px, py + 9, mix, randomFrom(140 + i + Math.round(x)), 7);
    }
  }

  function sign(x,d,z,value,metres = 1.8) {
    const [px,py]=point(x,d,z);
    const w=metres*metre;
    flat(px-w/2,py-13,w,27,'#665344');
    flat(px-w/2+2,py-11,w-4,22,'#345548');
    rule([[px-w/2+5,py+10],[px+w/2-4,py+10]],'#bc9c6170');
    title(value,px,py,'700 13px "Segoe UI", sans-serif','#fff0c4');
  }

  function signPost(x, d, z, value, w) {
    post(x,d,z+.10,'#665745',.11);
    sign(x,d,z,value,w);
  }

  function rack(x, d, postH, postW, reach, railZ, legZ, postColor, railColor) {
    post(x, d, postH, postColor, postW);
    const near = point(x, d, railZ);
    const far = point(x + reach, d, railZ);
    if (legZ == null) rule([near, far], railColor, 4);
    else rule([near, far, point(x + reach, d, legZ)], railColor, 4);
  }

  function bollard(x,d) {
    post(x,d,.73,'#a77149',.13);
    face(x-.065,d,.13,.56,.17,'#efd29a');
  }

  function bicycle(x,d,dir,z=0) {
    const q = (offset,h) => point(x+offset*dir,d,z+h);
    const axle=.54, radius=.34, r=radius*metre;
    for(const dx of [-axle,axle]){
      const [px,py]=q(dx,radius);
      dot(px,py,r,r,'#33382d');dot(px,py,r-2.7,r-2.7,'#b3a58a');
      dot(px,py,r-4.2,r-4.2,'#aa9a7c');
      for (let i=0;i<7;i++){
        const a=i*Math.PI*2/7;
        rule([[px,py],[px+Math.cos(a)*(r-3),py+Math.sin(a)*(r-3)]],'#786f58',1.0);
      }
      brush.beginPath();
      brush.strokeStyle = '#3f7464';
      brush.lineWidth = 2.2;
      brush.arc(px, py, r + 1.6, Math.PI * 1.12, Math.PI * 1.88);
      brush.stroke();
    }
    rule([q(-.46, .76), q(-.08, .76)], '#5c4636', 2.6);
    rule([q(-.4, .76), q(-.5, .58)], '#5c4636', 1.6);
    rule([q(-.14, .76), q(-.2, .58)], '#5c4636', 1.6);
    rule([q(-axle,radius),q(-.26,.74),q(-.10,.43),q(-axle,radius)],'#3f7464',3.4);
    rule([q(-.10,.43),q(.37,.73),q(axle,radius)],'#386a5e',4);
    rule([q(-.26,.73),q(-.31,.91)],'#333e34',2.7);
    rule([q(-.45,.91),q(-.235,.91)],'#46382d',4.2);
    rule([q(.38,.73),q(.42,1.03),q(.57,1.03)],'#49493a',2.7);
    dot(...q(-.10,.43),4.5,4.5,'#676250');
  }

  function person(x, d, z, palette, h, dir, phase, carrying = false) {
    const [px, py] = point(x, d, z), s = h * metre;
    const walking = phase !== null;
    const swing = walking ? Math.sin(phase) : 0;
    const face = dir || 1;
    dot(px + 2, py + 2, s * .18, 3.4, '#2a312844');
    for (const side of [-1, 1]) {
      const step = swing * side;
      const fx = px + side * s * .07 + step * s * .08 * face;
      const lift = walking ? Math.max(0, -step) * s * .06 : 0;
      rule([[px + side * s * .045, py - s * .46], [fx, py - lift]], '#3a322c', Math.max(3.4, s * .07));
      shape([
        [fx - s * .045, py - lift],
        [fx + face * s * .05, py - lift - 1],
        [fx + face * s * .055, py - lift + s * .012],
        [fx - s * .04, py - lift + s * .015]
      ], '#6b4834');
    }
    const shoulder = py - s * .78, hem = py - s * .40;
    shape([
      [px - s * .13, shoulder], [px + s * .12, shoulder],
      [px + s * .15, hem], [px + s * .04, hem + s * .045],
      [px - s * .02, hem - s * .015], [px - s * .145, hem + s * .03]
    ], palette, '#243028', 1.2);
    shape([
      [px - s * .02, shoulder + s * .02],
      [px + s * .035, shoulder + s * .015],
      [px + s * .008, shoulder + s * .09]
    ], tone(palette, 30));
    for (const side of [-1, 1]) {
      const carry = carrying && side === Math.sign(face);
      const handY = py - s * (carry ? .62 : .50) + swing * side * s * .03;
      const handX = px + side * s * .16 - swing * side * s * .04;
      rule([[px + side * s * .09, shoulder + s * .05], [handX, handY]], palette, Math.max(3, s * .055));
      dot(handX, handY, s * .028, s * .03, '#e2b48a');
    }
    const headY = py - s * .90;
    dot(px + face * s * .012, headY, s * .085, s * .10, '#e4b48a');
    dot(px - face * s * .01, headY - s * .04, s * .092, s * .055, '#241e1a');
    dot(px + face * s * .04, headY + s * .012, 1.6, 1.6, '#2c221c');
    if (carrying) {
      const cx = px + dir * s * .16, cy = py - s * .56;
      shape([[cx - 8, cy - 5], [cx + 8, cy - 5], [cx + 6, cy + 6], [cx - 6, cy + 6]], '#c4a07a', '#6e5340', 1);
      dot(cx - 9, cy, 2.3, 1.5, '#a88462');
      dot(cx + 9, cy, 2.3, 1.5, '#a88462');
      bloom(cx, cy - 14, 'gold', randomFrom(11), 12);
    }
  }

  function boat() {
    const d=-9.45, x=103.65;
    const [px,py]=point(x,d);
    for (let i=0;i<6;i++) {
      dot(px+19-i*7,py+16+i*3,167-i*14,1.8,'#435e5140');
    }
    shape([[px-178,py-13],[px-142,py-19],[px+152,py-19],[px+193,py-32],
      [px+157,py+12],[px-138,py+14]], '#605c49', '#3f554a', 2);
    rule([[px-159,py-11],[px+166,py-12]],'#bc9971',3);
    for (let i = 0; i < 4; i++) rule([[px - 130, py - 6 + i * 5], [px + 145, py - 8 + i * 5]], '#4a463888', 1.3);
    dot(px + 36, py + 1, 11, 5, '#6b5340');
    for(const o of [-100,75]) rule([[px+o,py-15],[px+o,py-77]],'#6f6651',4);
    shape([[px-118,py-74],[px-84,py-101],[px+54,py-102],[px+91,py-74]],
      '#a7805b','#6c654f',1.5);
    for(let t=-95;t<83;t+=13)rule([[px+t,py-76],[px+t+12,py-99]],'#e3b98091',1);
    rule([[px-147,py-11],point(99.96,-8.98,-.14)],'#958268',2);
  }

  function bench() {
    const x=84.23,d=-4.93;
    for(const leg of [x+.14,x+2.37])post(leg,d,.46,'#74745e',.13);
    slab(x,d-.39,2.56,.39,.46,.46,'#9b7a52');
    face(x,d-.28,2.56,.62,.22,'#a58a63');
  }

  const stageProps = [
    { x: 3.7, d: -2.20, w: 5.5, h: 4.7, draw: () => house(.92,-2.20,5.35,2,'#e6d3aa','#9f543c',4.65) },
    { x: 11.2, d: layout.door.d, w: 8.4, h: 3, draw: () => house(6.71,layout.door.d,8.1,1,paint.plaster,paint.roof,2.96,true) },
    { x: 19.7, d: -1.66, w: 6, h: 4.65, draw: () => house(16.7,-1.66,5.76,2,'#ead7b0','#a85c40',4.65) },
    { x: 26.1, d: -1.84, w: 5, h: 4.65, draw: () => house(23.3,-1.84,5.35,2,'#d7dcc4','#8d4e38',4.65) },
    { x: 40.1, d: -2.23, w: 6.5, h: 2.96, draw: () => house(36.6,-2.23,6.65,1,'#e7d3aa','#8f4e36',2.96) },
    { x: 31.0, d: -1.27, w: 7, h: .61, draw: () => {
      const x = 33.35, d = -1.41;
      for (const dx of [0, 1.34, 2.68]) rack(x + dx, d, .72, .07, .67, .71, .03, '#54766b', '#54766b');
      for (let i = 0; i < 3; i++) rack(37.58 + i * 1.12, -1.47, .65, .10, .95, .55, null, '#776650', '#9d7752');
    } },
    ...layout.signs.map(p=>({ ...p,w:p.width,h:p.z,draw:()=>signPost(p.x,p.d,p.z,p.text,p.width) })),
    ...[[44.48,-.75],[51.41,-.65]].map(([x,d])=>({x,d,w:.13,h:.73,draw:()=>bollard(x,d)})),
    { x: layout.hall.x, d: layout.hall.d, w: layout.hall.width, h: 5.3, draw: () => {
      const { x,d,width:w } = layout.hall;
      const [left, bottom] = point(x-w/2,d);
      const pixels = w * metre, h = pixels * atlas.hall.height / atlas.hall.width;
      slab(x-w/2,d,w,.30,0,0,'#a68867');
      brush.drawImage(atlas.hall,left,bottom-h,pixels,h);
      sign(x,d,.77,'NHÀ LỒNG',1.94);
    } },
    ...layout.stalls.map(stall => ({ ...stall, w:stall.width, h:2.14, draw:()=>canopyStall(stall) })),
    { x: 86.1, d: -4.9, w:2.65, h:.83, draw:bench },
    ...[[15.06,-1.04,'amber',.15],[15.64,-1.1,'gold',.15],[57.3,-4.66,'red',0],[58.0,-4.57,'amber',0],
      [65.52,-4.74,'gold',0],[66.1,-4.76,'gold',0],[72.4,-4.69,'amber',0],[94.16,-4.82,'gold',0]]
      .map(([x,d,variant,z],i)=>({x,d,w:.5,h:.6,draw:()=>flower(x,d,variant,10+i,z)})),
    ...[[1.7,-1.57,1.05],[18.25,-2.7,.8],[45,-5.37,.95],[57.3,-5.69,.82],[83.9,-5.03,1.15],
      [103.7,-5.3,1.28],[105.7,-5.4,.9],[4.06,7.5,1.72],[29.1,8.55,2.2],[75.9,7.85,1.70],[106.8,7.90,1.77]]
      .map(([x,d,s],i)=>({x,d,w:.49,h:1.9,draw:()=>tree(x,d,s,79+i)})),
    ...layout.lamps.filter(lamp => lamp.id!=='sạp-cúc' && lamp.id!=='hiên').map(lamp => ({
      ...lamp,w:.10,h:lamp.z,draw:()=>wallLamp(lamp)
    })),
    {x:9.38,d:-1.45,w:.15,h:0,draw:()=>wallLamp(layout.lamps[0])},
    {x:62.25,d:-4.045,w:.15,h:0,draw:()=>wallLamp(layout.lamps.find(lamp=>lamp.id==='sạp-cúc'))},
    {x:64.48,d:-4.58,w:.29,h:1.61,draw:()=>person(64.48,-4.58,0,'#9c6745',1.61,-1,null)},
    {x:97.91,d:-8.80,w:.30,h:1.70,draw:()=>person(97.91,-8.80,floorAt(97.91,-8.80),'#6d8274',1.70,-1,null)}
  ];

  function lightSource(lamp) {
    const [x,y]=point(lamp.x,lamp.d,lamp.z);
    const r=lamp.range;
    const gradient=ctx.createRadialGradient(x,y,1,x,y,r);
    gradient.addColorStop(0,'rgba(255,213,144,'+(lamp.strength*.82)+')');
    gradient.addColorStop(.35,'rgba(255,191,110,'+(lamp.strength*.37)+')');
    gradient.addColorStop(1,'rgba(254,180,106,0)');
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,r*2,r*2);
    dot(x,y,4,4,'#ffe1a0');
    if(lamp.kind === 'street' || lamp.kind === 'post') {
      const [groundX,groundY]=point(lamp.x, lamp.d, floorAt(lamp.x,lamp.d));
      ctx.save();
      ctx.translate(groundX+8,groundY);
      ctx.scale(1,.57);
      const pool=ctx.createRadialGradient(0,0,0,0,0,r*.69);
      pool.addColorStop(0,'rgba(255,221,162,'+(lamp.strength*.36)+')');
      pool.addColorStop(1,'rgba(255,221,162,0)');
      ctx.fillStyle=pool;ctx.fillRect(-r,-r,r*2,r*2);
      ctx.restore();
    }
  }

  function render(player, view, journey) {
    brush=ctx;
    ctx.resetTransform();
    flat(0,0,width,height,'#769a8c');
    const backdropShift=view.camX*.24;
    ctx.drawImage(atlas.river,-backdropShift,0,3020,566+view.panY*.46);
    // The moored boat is in scene coordinates. Only the bank across the river
    // moves on the parallax layer.
    ctx.setTransform(view.zoom,0,0,view.zoom,-view.camX*view.zoom,(1-view.zoom)*height*.48+view.panY);
    boat();
    const lo=Math.max(0,Math.floor(view.camX));
    const chunk=Math.min(worldWidth-lo,Math.ceil(width/view.zoom)+2);
    ctx.drawImage(ground,lo,0,chunk,ground.height,lo,0,chunk,ground.height);
    fence();
    const left=view.camX/metre-7, right=(view.camX+width/view.zoom)/metre+8;
    const props=stageProps.filter(p => p.x+p.w/2 >= left && p.x-p.w/2 <= right);
    if (!view.night) {
      for(const prop of props) if(prop.h>0)hardShadow(prop.x,prop.d,prop.w,prop.h,prop.w>2?.18:.25);
      hardShadow(player.x,player.d,.29,1.45,.24);
    }
    const actor={x:player.x,d:player.d,draw:()=>person(player.x,player.d,floorAt(player.x,player.d),
      '#506d58',1.61,player.dir,player.moving?player.distance*11:null,journey.flower)};
    const fixture = journey.bike==='home'?layout.stand.bicycle:layout.parked;
    const side=journey.bike==='withPlayer'? {
      x:player.x+.50*player.dir, d:player.d+.40
    } : fixture;
    const bike={ ...side,draw:()=>bicycle(side.x,side.d,journey.bike==='withPlayer'?player.dir:1,floorAt(side.x,side.d)) };
    props.concat(actor,bike).sort((a,b)=>a.d-b.d).forEach(p=>p.draw());

    if(view.night){
      ctx.save();
      ctx.resetTransform();
      flat(0,0,width,height,'#142744a4');
      const shade=ctx.createLinearGradient(0,0,0,700);
      shade.addColorStop(0,'#17334a72');shade.addColorStop(1,'#14253f00');
      ctx.fillStyle=shade;ctx.fillRect(0,0,width,700);
      ctx.restore();
      for(const lamp of layout.lamps.filter(lamp=>lamp.x>=left && lamp.x<=right))lightSource(lamp);
      // The warm water flecks below the pier lamp stay on the water surface.
      const landingLamp=layout.lamps.find(lamp=>lamp.kind==='post');
      const [refX,refY]=point(landingLamp.x,layout.zones.pier.d[0]-.1);
      for(let i=0;i<8;i++)dot(refX+(i%3-1)*10,refY-5-i*7,21+i*2,1.2,'#ffcf7d3d');
      // Repaint the reflective faces at the route decisions. The posts and
      // the unlit landmark lettering stay in the ambient layer.
      for(const p of layout.signs) {
        if(p.x>=left && p.x<=right)sign(p.x,p.d,p.z,p.text,p.width);
      }
    }
    ctx.resetTransform();
  }

  function loadImage(src) {
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>reject(Error('Không mở được '+src));
      image.src=src;
    });
  }

  async function load() {
    const [river,hall]=await Promise.all([loadImage('assets/bo-song-xa.png'),loadImage('assets/nha-long.png')]);
    atlas={river,hall};
    terrain();
  }

  return { load, render };
}
