const names=['grass','earth','basalt','red','forest','sand','concrete','mud','boardwalk'];
const atlasCell=256;

export function loadTerrainTextures(ready){
  const textures={};
  const image=new Image();
  image.addEventListener('load',()=>{
    for(const [index,name] of names.entries()){
      const tile=document.createElement('canvas');
      tile.width=atlasCell;tile.height=atlasCell;
      tile.getContext('2d').drawImage(image,index%3*atlasCell,Math.floor(index/3)*atlasCell,atlasCell,atlasCell,0,0,atlasCell,atlasCell);
      textures[name]=tile;
      if(name==='boardwalk'){
        const grain=document.createElement('canvas');
        grain.width=112;grain.height=192;
        grain.getContext('2d').drawImage(tile,41,24,40,185,0,0,112,192);
        textures.woodgrain=grain;
      }
    }
    ready();
  },{once:true});
  image.src='/kits/terrain-materials.webp';
  return textures;
}

export function terrainPattern(ctx,tile,scale=.067){
  if(!tile)return null;
  const pattern=ctx.createPattern(tile,'repeat');
  pattern?.setTransform(new DOMMatrix().scale(scale,scale*1.25));
  return pattern;
}


// Building swatches stay separate so the village can paint while they load.
export function loadHouseMaterials(ready){
  const tiles={};
  const img=new Image();
  img.addEventListener('load',()=>{
    const size=img.width/2;
    for(const [i,key] of ['timber','tile','plaster','reed'].entries()){
      const tile=document.createElement('canvas');
      tile.width=size;tile.height=size;
      tile.getContext('2d').drawImage(img,i%2*size,Math.floor(i/2)*size,size,size,0,0,size,size);
      tiles[key]=tile;
    }
    ready();
  },{once:true});
  img.src='/kits/house-materials.webp';
  return tiles;
}
