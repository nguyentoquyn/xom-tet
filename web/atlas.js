import {provinces} from './vietnam-catalog.js';
import {villageScene} from './village-scenes.js';
import {districtScene,paintDistrict} from './district-art.js';
import {tourismScene,paintTourism} from './tourism-world.js';
import {atlasProvinces,atlasAreas,atlasAreaAvailable,atlasPlaces,atlasStart} from './territory.js';
import {canThoCommunes} from './can-tho-communes.js';

const regionNames={'mien-bac':'Miền Bắc','mien-trung':'Miền Trung','mien-nam':'Miền Nam'};
const regionColors={'mien-bac':'#748f70','mien-trung':'#9d9c65','mien-nam':'#628c7c'};
const placeTypes={view:'Tham quan',shop:'Mua sắm',play:'Chơi thử thách'};
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d');
export const provinceLabel=p=>p.code==='79'?'TP. Hồ Chí Minh':p.code==='75'?'TP. Đồng Nai':p.name;

export function createAtlas({dialog,onTravel,getPlayer}) {
  dialog.innerHTML=`
    <div class="atlas-shell">
      <header class="atlas-title">
        <div><small>SỔ HÀNH TRÌNH</small><h1 id="atlas-title">Bản đồ Việt Nam</h1></div>
        <button type="button" data-atlas="close" class="atlas-close" aria-label="Đóng bản đồ">×</button>
      </header>
      <div class="atlas-body">
        <section class="atlas-map" aria-label="Bản đồ hành chính Việt Nam">
          <canvas id="atlas-canvas" aria-label="Chọn một tỉnh hoặc thành phố trên bản đồ"></canvas>
          <div class="atlas-key"><span></span> Vị trí của bạn</div>
          <p id="atlas-map-status" class="atlas-map-status" role="status" hidden></p>
          <div class="atlas-tools">
            <button type="button" data-atlas="zoomIn" aria-label="Phóng to">+</button>
            <button type="button" data-atlas="zoomOut" aria-label="Thu nhỏ">−</button>
            <button type="button" data-atlas="reset" aria-label="Về toàn cảnh">⌂</button>
          </div>
          <div class="atlas-outliers">
            <button type="button" data-province="48" aria-label="Hoàng Sa, xem Đà Nẵng"><canvas data-inset="48"></canvas><span>Hoàng Sa</span></button>
            <button type="button" data-province="56" aria-label="Trường Sa, xem Khánh Hòa"><canvas data-inset="56"></canvas><span>Trường Sa</span></button>
          </div>
        </section>
        <section class="atlas-detail">
          <div class="atlas-search">
            <label for="atlas-picker">${provinces.length} tỉnh, thành phố</label>
            <select id="atlas-picker" aria-label="Chọn tỉnh, thành phố">${Object.entries(regionNames).map(([region,name])=>
              `<optgroup label="${name}">${provinces.filter(p=>p.region===region).sort((a,b)=>a.name.localeCompare(b.name,'vi')).map(p=>`<option value="${p.code}">${provinceLabel(p)}</option>`).join('')}</optgroup>`
            ).join('')}</select>
            <input id="atlas-filter" type="search" autocomplete="off" placeholder="Tìm tỉnh, thành phố" aria-label="Tìm tỉnh, thành phố">
            <div id="atlas-matches" class="atlas-matches" hidden></div>
          </div>
          <div id="atlas-info"></div>
        </section>
      </div>
      <footer class="atlas-source"><a href="https://danhmuchanhchinh.nso.gov.vn/Lich_Su_Moi.aspx" target="_blank" rel="noopener">Danh mục hành chính</a><span>Ranh giới giản lược từ GSO Việt Nam / UN OCHA,</span><a href="https://data.humdata.org/dataset/cod-ab-vnm" target="_blank" rel="noopener">HDX</a><a href="https://creativecommons.org/licenses/by/3.0/igo/legalcode" target="_blank" rel="noopener">CC BY 3.0 IGO</a></footer>
    </div>`;
  const canvas=dialog.querySelector('#atlas-canvas');
  const status=dialog.querySelector('#atlas-map-status');
  const ctx=canvas.getContext('2d');
  const info=dialog.querySelector('#atlas-info');
  const filter=dialog.querySelector('#atlas-filter');
  const matches=dialog.querySelector('#atlas-matches');
  const picker=dialog.querySelector('#atlas-picker');
  let selected=atlasStart.province;
  let paths=[], loaded, world=[], labels={};
  let zoom=1, offsetX=0, offsetY=0, hovered=null, drag=null;

  function project(lng,lat) {
    return [(lng-102)*0.947,23.5-lat];
  }
  function pathFor(polygons,toPoint) {
    const path=new Path2D();
    for(const polygon of polygons)for(const ring of polygon) {
      for(const [i,[lng,lat]] of ring.entries()) {
        const [x,y]=toPoint(lng,lat);
        if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
      }
      path.closePath();
    }
    return path;
  }
  function renderInsets() {
    for(const inset of dialog.querySelectorAll('[data-inset]')) {
      inset.width=180;inset.height=87;
      const g=inset.getContext('2d');
      const islands=world.find(f=>f.code===inset.dataset.inset)?.offshore||[];
      const xs=islands.flatMap(p=>p[0].map(([x])=>x));
      const ys=islands.flatMap(p=>p[0].map(([,y])=>y));
      if(xs.length===0)continue;
      const x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
      const scale=Math.min(162/(x1-x0),69/(y1-y0));
      const toPoint=(x,y)=>[90+(x-(x0+x1)/2)*scale,43+((y0+y1)/2-y)*scale];
      const border=pathFor(islands,toPoint);
      g.fillStyle=selected===inset.dataset.inset?'#f0bb64':'#8fa988';
      g.strokeStyle=g.fillStyle;
      g.lineWidth=1.7;
      g.fill(border,'evenodd');g.stroke(border);
    }
  }
  function redraw() {
    if(!dialog.open)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(width<10||height<10)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    const s=Math.min(height/17.3,width/8.8)*zoom;
    const baseX=width*.49-3.65*s+offsetX,baseY=height*.5-8.35*s+offsetY;
    const toPoint=(lng,lat)=>{const [x,y]=project(lng,lat);return [x*s+baseX,y*s+baseY];};
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.strokeStyle='#bdcba516';
    for(let y=9;y<=23;y+=2){
      const [,my]=toPoint(102,y);
      ctx.beginPath();ctx.moveTo(0,my);ctx.lineTo(width,my);ctx.stroke();
    }
    for(let x=102;x<=109;x+=2){
      const [mx]=toPoint(x,23);
      ctx.beginPath();ctx.moveTo(mx,0);ctx.lineTo(mx,height);ctx.stroke();
    }
    paths=world.map(f=>({...f,path:pathFor(f.land,toPoint)}));
    const ordered=[...paths.filter(f=>f.code!==selected),...paths.filter(f=>f.code===selected)];
    for(const f of ordered){
      ctx.fillStyle=f.code===selected?'#e3ad5c':f.code===hovered?'#aeb685':regionColors[atlasProvinces[f.code].region];
      ctx.strokeStyle=f.code===selected?'#ffe6a5':'#20342f';
      ctx.lineWidth=f.code===selected?1.7:.55;
      ctx.fill(f.path,'evenodd');ctx.stroke(f.path);
    }
    const spot=getPlayer()?.location?.province||atlasStart.province;
    const labelTargets=paths.map(f=>f.code).sort((a,b)=>Number(b===selected||b===spot)-Number(a===selected||a===spot));
    const occupied=[];
    for(const code of labelTargets){
      if(!labels['VN'+code])continue;
      const chosen=code===selected, size=chosen?13:(zoom>1.3?11:9.5);
      const [x,y]=toPoint(...labels['VN'+code]);
      const text=chosen?provinceLabel(atlasProvinces[code]):atlasProvinces[code].name;
      ctx.font=(chosen?'800 ':'650 ')+size+'px system-ui';
      const tw=ctx.measureText(text).width+8;
      const box={x:x-tw/2,y:y-size/2,w:tw,h:size+2};
      if(x<13||x>width-13||y<14||y>height-12)continue;
      if(!chosen&&occupied.some(b=>b.x<box.x+box.w&&b.x+b.w>box.x&&b.y<box.y+box.h&&b.y+b.h>box.y))continue;
      occupied.push(box);
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=chosen?5:3;ctx.strokeStyle=chosen?'#553a1d':'#243a31';
      ctx.strokeText(text,x,y);
      ctx.fillStyle=chosen?'#fff7df':'#f7f0dc';ctx.fillText(text,x,y);
    }
    if(labels['VN'+spot]) {
      const [x,y]=toPoint(...labels['VN'+spot]);
      ctx.beginPath();ctx.arc(x+8,y-10,4.5,0,Math.PI*2);
      ctx.fillStyle='#fff3b2';ctx.strokeStyle='#953d2a';ctx.lineWidth=2;
      ctx.fill();ctx.stroke();
    }
    renderInsets();
  }
  function setZoom(next,anchorX=canvas.clientWidth*.49,anchorY=canvas.clientHeight*.5) {
    const newZoom=Math.max(1,Math.min(4,next));
    const scale=newZoom/zoom;
    offsetX=(offsetX+canvas.clientWidth*.49-anchorX)*scale+anchorX-canvas.clientWidth*.49;
    offsetY=(offsetY+canvas.clientHeight*.5-anchorY)*scale+anchorY-canvas.clientHeight*.5;
    zoom=newZoom;
    if(zoom===1){offsetX=0;offsetY=0;}
    redraw();
  }
  function pick(clientX,clientY) {
    const rect=canvas.getBoundingClientRect(),x=(clientX-rect.left)*canvas.width/rect.width,y=(clientY-rect.top)*canvas.height/rect.height;
    return paths.find(f=>ctx.isPointInPath(f.path,x,y,'evenodd'))?.code;
  }
  function select(code) {
    if(!Object.hasOwn(atlasProvinces,code))return;
    selected=code;picker.value=code;
    filter.value='';matches.hidden=true;
    renderInfo();redraw();
  }
  function renderInfo() {
    const province=atlasProvinces[selected];
    const places=atlasPlaces(province);
    const player=getPlayer();
    const located=(player?.location?.province||atlasStart.province)===selected;
    const communeList=selected==='92'?`
      <h3>Đơn vị hành chính</h3>
      <ul class="atlas-communes">${canThoCommunes.map(name=>`<li>${name}</li>`).join('')}</ul>
      <p class="atlas-note">Tên chép từ cổng thành phố Cần Thơ ngày 08/12/2026. Đây không phải điểm du lịch và không đi được.</p>`:'';
    info.innerHTML=`
      <div class="atlas-province"><p>${province.city?'THÀNH PHỐ TRỰC THUỘC TRUNG ƯƠNG':'TỈNH'}${located?' <b>● Bạn đang ở đây</b>':''}</p><h2>${provinceLabel(province)}</h2></div>
      <h3>Khu ở trong game</h3>
      <div class="atlas-areas">${Object.entries(atlasAreas).filter(([key])=>atlasAreaAvailable(province,key)).map(([key,area])=>{
        const hasHome=player?.homes?.some(h=>h.province===selected&&h.area===key);
        const here=located&&(player?.location?.area||(!player?atlasStart.area:null))===key;
        const label=key==='island'?province.island:area.description;
        return `<button type="button" data-area="${key}"><canvas class="area-thumb" data-area-preview="${key}" aria-hidden="true"></canvas><span><strong>${area.name}</strong><small>${hasHome?'Có nhà của bạn':here?'Khu hiện tại':label}</small></span><b aria-hidden="true">›</b></button>`;
      }).join('')}</div>
      <h3>Điểm du lịch</h3>
      <div class="atlas-places">${places.map(place=>{
        return `<button type="button" data-place="${place.key}"><canvas class="place-thumb" data-tour-preview="${place.key}" aria-hidden="true"></canvas><span><small>${player?.stamps?.[place.key]?'✓ Đã ghé · ':''}${placeTypes[place.type]}</small><strong>${place.name}</strong><span>${place.description}</span></span><b aria-hidden="true">›</b></button>`;
      }).join('')}</div>
      <p class="atlas-note">Các khu ở là phân khu mô phỏng. Khu du lịch dành cho tham quan và các hoạt động tại điểm đến.</p>
      ${communeList}
    `;
    for(const canvas of info.querySelectorAll('[data-area-preview]')){
      paintDistrict(canvas,districtScene(villageScene({province:selected,area:canvas.dataset.areaPreview}),0),true);
    }
    for(const canvas of info.querySelectorAll('[data-tour-preview]')){
      const place=places.find(item=>item.key===canvas.dataset.tourPreview);
      paintTourism(canvas,tourismScene(place),true);
    }
  }
  async function loadMap() {
    if(!loaded)loaded=Promise.all(['/vietnam-boundaries.geojson','/vietnam-labels.json'].map(async url=>{
      const res=await fetch(url);
      if(!res.ok)throw Error('Unable to load map');
      return res.json();
    })).then(([geo,points])=>{
      labels=points;
      world=geo.features.map(f=>{
        const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
        const code=f.properties.adm1_pcode.slice(-2);
        const offshore=polygons.filter(p=>p[0][0][0]>109.65&&['48','56'].includes(code)&&p[0][0][1]<19);
        return {code,land:polygons.filter(p=>!offshore.includes(p)),offshore};
      });
      status.hidden=true;
      redraw();
    }).catch(()=>{loaded=null;status.hidden=false;status.textContent='Bản đồ hình chưa tải được. Bạn vẫn có thể chọn địa phương từ danh sách.';});
    return loaded;
  }
  picker.addEventListener('change',()=>select(picker.value));
  filter.addEventListener('input',()=>{
    const value=normalize(filter.value.trim());
    const found=value?provinces.filter(p=>normalize(provinceLabel(p)).includes(value)||p.code===value):[];
    matches.hidden=!value;
    matches.innerHTML=found.map(p=>`<button type="button" data-province="${p.code}">${provinceLabel(p)}</button>`).join('')||(value?'Không tìm thấy địa phương.':'');
  });
  dialog.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const {atlas,province,area,place}=button.dataset;
    if(atlas==='close')dialog.close();
    if(atlas==='zoomIn')setZoom(zoom*1.35);
    if(atlas==='zoomOut')setZoom(zoom/1.35);
    if(atlas==='reset'){zoom=1;offsetX=0;offsetY=0;redraw();}
    if(province)select(province);
    if(area||place){
      button.disabled=true;
      void onTravel({province:selected,area,landmark:place}).then(ok=>{if(ok&&dialog.open)dialog.close();})
        .finally(()=>{button.disabled=false;});
    }
  });
  canvas.addEventListener('pointerdown',e=>{
    drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag) {
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;
      if(drag.moved&&zoom>1){
        offsetX+=e.clientX-drag.lastX;offsetY+=e.clientY-drag.lastY;redraw();
      }
      drag.lastX=e.clientX;drag.lastY=e.clientY;return;
    }
    const code=pick(e.clientX,e.clientY);
    if(code!==hovered){hovered=code;canvas.style.cursor=code?'pointer':'grab';redraw();}
  });
  canvas.addEventListener('pointerup',e=>{
    if(drag&&!drag.moved){const code=pick(e.clientX,e.clientY);if(code)select(code);}
    drag=null;
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  canvas.addEventListener('pointerleave',()=>{if(!drag&&hovered){hovered=null;redraw();}});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const rect=canvas.getBoundingClientRect();
    setZoom(zoom*(e.deltaY<0?1.15:1/1.15),e.clientX-rect.left,e.clientY-rect.top);
  },{passive:false});
  new ResizeObserver(redraw).observe(canvas);
  return {
    open(code) {
      if(!dialog.open)dialog.showModal();
      select(code||getPlayer()?.location?.province||atlasStart.province);
      if(!world.length){status.hidden=false;status.textContent='Đang tải ranh giới…';}
      void loadMap();
    }
  };
}
