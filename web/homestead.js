import {stages} from './rules.js';
import {atlasPlotKey} from './territory.js';

export const districtCount=4;
export const housePlans={
  rural:{id:'rural',name:'Nhà gỗ mái thấp',price:0,description:'Hiên nhỏ, cửa gỗ và vườn trước.',extra:{}},
  tile:{id:'tile',name:'Nhà ba gian mái ngói',price:8000,description:'Mái ngói đất nung và hiên ba gian.',extra:{wood:4}},
  garden:{id:'garden',name:'Nhà vườn có hàng hiên',price:18000,description:'Hiên rộng, cửa chớp và giàn cây bên nhà.',extra:{stone:4,wood:8}},
  manor:{id:'manor',name:'Biệt thự sân vườn',price:32000,description:'Mái nhiều lớp và gian khách lát gạch.',extra:{stone:8,wood:12,tiles:1}}
};
export const housePlan=id=>Object.hasOwn(housePlans,id)?housePlans[id]:housePlans.rural;
export const roofOptions=[
  {bit:1,label:'Lợp mái trái'},
  {bit:2,label:'Lợp mái phải'},
  {bit:4,label:'Đặt ngói nóc'}
];
export const roomDefaults={lamp:true,door:false,chest:false,chair:0,tea:0};
export const wardrobeIds=['daily','garden','linen','city','ao-dai-red','ao-dai-jade','ao-dai-gold','ao-dai-blue'];
export const defaultLook={body:'female',outfit:'ao-dai-red'};
export const tourPrices={snack:1200,gift:3500};

export function houseRequirements(plan,stage) {
  const need={...stages[stage]?.need};
  for(const key of Object.keys(need))need[key]+=plan.extra[key]||0;
  return need;
}

export function playerScope(player) {
  const loc=player.location;
  const base=loc.landmark?'visit:'+loc.landmark:atlasPlotKey(loc);
  if(player.inside)return 'inside:'+base+':'+(player.visiting||player.id);
  return (player.section||0)?base+':'+player.section:base;
}
