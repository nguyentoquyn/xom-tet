import {provinces} from './vietnam-catalog.js';

export const atlasProvinces=Object.fromEntries(provinces.map(province=>[province.code,province]));
export const atlasAreas={
  mountain:{name:'Miền núi',icon:'⛰',description:'Xóm ở vùng đồi núi.'},
  foothills:{name:'Trung du',icon:'🌿',description:'Xóm giữa những triền đồi.'},
  plain:{name:'Đồng bằng',icon:'🌾',description:'Xóm bên những cánh đồng.'},
  island:{name:'Hải đảo',icon:'⚓',description:'Xóm ở khu vực đảo.'}
};
export const atlasStart=Object.freeze({province:'51',area:'plain',landmark:null});
export const souvenirPrice=1500;

export function atlasAreaAvailable(province, area) {
  return Boolean(province&&Object.hasOwn(atlasAreas,area)&&(area!=='island'||province.island));
}
export function atlasPlaces(province) {
  return province?[province.place,...(province.extras||[])]:[];
}
export function atlasPlace(province,key) {
  return atlasPlaces(province).find(place=>place.key===key);
}
export function atlasPlotKey(location) {
  return location&&!location.landmark ? location.province+':'+location.area : null;
}
