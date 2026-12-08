import {constructionSize,horizontalMeters,outdoorSpan,verticalMeters} from './world-scale.js';
import {sceneResidents} from './npc-catalog.js';
import {villageScene} from './village-scenes.js';
import {tourismScene,paintTourism} from './tourism-world.js';
import {districtScene,paintDistrict} from './district-art.js';
import {hamletReady,isPaintedHamlet,paintHamletHome,paintHamletSite} from './hamlet-paint.js';
import {paintHouseInterior,houseInteriorModel,paintHouseModel,houseModelObstacles} from './house-art.js';
import {regionForFamily} from './village-gouache.js';
import {tourLife} from './tour-life.js';
import {housePlan,roomDefaults} from './homestead.js';

export const tourDistrictNames=['Địa danh','Phố hàng quán','Đường ngắm cảnh','Sân hội'];
const blankHouseRoom={...roomDefaults};


export function gameScene(location,place,player,home,objects) {
  const section=player?.section||0;
  if(player?.inside){
    const house=housePlan(home?.plan);
    const state=objects||blankHouseRoom;
    const model=houseInteriorModel(house,state);
    return {...model,id:'inside-'+player.id+'-'+house.id,kind:'inside',house,state,label:'Trong nhà',section:0,span:constructionSize(house.id).room};
  }
  if(!place){
    const scene=districtScene(villageScene(location),section);
    const residents=sceneResidents(false).map((npc,index)=>{
      if(scene.court&&index===0)return {...npc,route:[[29,71],[39,69],[45.7,76],scene.court.entrance,[40.5,85],[35,78]],
        greeting:'Nia ngoài sân phơi đã khô rồi. Cháu cứ theo lối gạch ra đường bờ lúa nhé.'};
      if(scene.layout.marketSquare){
        const p=scene.points.market,g=scene.points.festival;
        if(index===0)return {...npc,route:[[g.x,g.y+2],[g.x,g.y-7],[30,61],[p.x,p.y],[41,67],[26,69]]};
        if(index===2)return {...npc,route:[[p.x,p.y],[44,63],[55.7,64],[60.2,67],[47,67.4],[37.5,66]],
          greeting:'Quầy hoa ở dãy bên này. Qua cổng bên trái là tới sân hội nhé.'};
      }
      const lane=scene.walkways;
      const route=lane.slice(index%2,index%2+5).slice(1).map(([x,y])=>[x+index*4,y+(index%2?2:-2)]);
      return {...npc,route:[...route,...scene.layout.roadside.slice(0,3).map(([x,y])=>[x+index*7,y])]};
    });
    return {...scene,kind:'village',section,roof:section===0,npcs:residents,stops:[scene.discovery],span:outdoorSpan};
  }
  const tourist=tourismScene(place);
  const area=place.key==='cong-to-vo'||tourist.terrain==='coast'?'island':
    ['mountain','temple','cave'].includes(tourist.terrain)?'mountain':
    tourist.terrain==='farm'?'foothills':'plain';
  const village=villageScene({...location,area});
  const basis=section===0?tourist:districtScene({...village,id:tourist.id,seed:tourist.seed,palette:tourist.palette,tourism:true},section);
  const profile={...basis,title:tourist.title,note:tourist.note,feature:tourist.feature,
    terrain:tourist.terrain,palette:tourist.palette,key:place.key,terrainKey:village.key};
  const life=tourLife(profile,section);
  const discovery=section===0?null:{...basis.discovery,label:basis.discovery.label,title:basis.discovery.label,
    note:'Khám phá cảnh mô phỏng quanh '+place.name+'. '+basis.discovery.note};
  return {...profile,id:tourist.id+'-'+section,section,kind:'tour',life,span:outdoorSpan,npcs:sceneResidents(true),label:tourDistrictNames[section],
    solid:[...profile.solid,...life.solid],stops:[...(section===0?tourist.stops:[discovery]),...life.stops]};
}

export function paintGameScene(canvas,scene,panorama=null,grass=null,kit=null,textures=null,horizon=null,materials=null) {
  if(horizon)horizon.hidden=!(scene.trees&&scene.kind!=='inside');
  if(scene.kind==='inside'){
    paintHouseInterior(canvas,scene.house,scene.state,true,textures,materials);
    return;
  }
  if(scene.kind==='tour'&&scene.section===0)paintTourism(canvas,scene,false,kit,grass,textures);
  else paintDistrict(canvas,scene,false,true,panorama,grass,kit,textures,horizon);

}

export function outdoorHouse(scene,home) {
  const house={...housePlan(home?.plan),roofParts:home?.roofParts||0};
  const dimensions=constructionSize(house.id);
  const width=horizontalMeters(dimensions.span),height=verticalMeters(dimensions.height);
  const left=scene.plot.x-width/2,top=scene.plot.y-height*.88;
  const stage=home?.stage||0;
  const solid=houseModelObstacles(house,stage).map(poly=>poly.map(([x,y])=>[left+x/100*width,top+y/100*height]));
  const foot=top+height*.88;
  const entry={x:left+width*.46,y:top+height*.97+1.15};
  const snap=()=>!(isPaintedHamlet(scene)&&hamletReady());
  const paint=(canvas,materials)=>{
    const painted=isPaintedHamlet(scene)&&hamletReady();
    if(painted&&stage>=4&&paintHamletHome(canvas,width,height))return;
    if(painted&&paintHamletSite(canvas,stage,width,height))return;
    paintHouseModel(canvas,house,stage,materials,snap(),regionForFamily(scene.terrainKey||scene.key));
  };
  return {paint,solid,left,top,width,height,foot,entry};
}
