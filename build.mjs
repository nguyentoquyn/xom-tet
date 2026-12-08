import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
const files={
  'index.html':'text/html; charset=utf-8',
  'graphics.js':'text/javascript; charset=utf-8',
  'frame-clock.js':'text/javascript; charset=utf-8',
  'app.js':'text/javascript; charset=utf-8',
  'atlas.js':'text/javascript; charset=utf-8',
  'territory.js':'text/javascript; charset=utf-8',
  'vietnam-catalog.js':'text/javascript; charset=utf-8',
  'vietnam-boundaries.geojson':'application/geo+json; charset=utf-8',
  'vietnam-labels.json':'application/json; charset=utf-8',
  'movement.js':'text/javascript; charset=utf-8',
  'bike-pace.js':'text/javascript; charset=utf-8',
  'navigation.js':'text/javascript; charset=utf-8',
  'camera.js':'text/javascript; charset=utf-8',
  'ambience.js':'text/javascript; charset=utf-8',
  'footstep-surface.js':'text/javascript; charset=utf-8',
  'village-scenes.js':'text/javascript; charset=utf-8',
  'world-scenes.js':'text/javascript; charset=utf-8',
  'homestead.js':'text/javascript; charset=utf-8',
  'environment-art.js':'text/javascript; charset=utf-8',
  'village-gouache.js':'text/javascript; charset=utf-8',
  'pixel-present.js':'text/javascript; charset=utf-8',
  'terrain-textures.js':'text/javascript; charset=utf-8',
  'world-scale.js':'text/javascript; charset=utf-8',
  'ninh-kieu.js':'text/javascript; charset=utf-8',
  'weather.js':'text/javascript; charset=utf-8',
  'lighting.js':'text/javascript; charset=utf-8',
  'district-layouts.js':'text/javascript; charset=utf-8',
  'district-art.js':'text/javascript; charset=utf-8',
  'field-art.js':'text/javascript; charset=utf-8',
  'hamlet-paint.js':'text/javascript; charset=utf-8',
  'house-art.js':'text/javascript; charset=utf-8',
  'tour-life.js':'text/javascript; charset=utf-8',
  'walker-art.js':'text/javascript; charset=utf-8',
  'walker-sheet.js':'text/javascript; charset=utf-8',
  'npc-catalog.js':'text/javascript; charset=utf-8',
  'resident-recall.js':'text/javascript; charset=utf-8',
  'can-tho-communes.js':'text/javascript; charset=utf-8',
  'errand-label.js':'text/javascript; charset=utf-8',
  'sprite-view.js':'text/javascript; charset=utf-8',
  'tourism-world.js':'text/javascript; charset=utf-8',
  'tour-profiles.js':'text/javascript; charset=utf-8',
  'featured-landmarks.js':'text/javascript; charset=utf-8',
  'rules.js':'text/javascript; charset=utf-8',
  'styles.css':'text/css; charset=utf-8',
  'play-screen.css':'text/css; charset=utf-8',
  'ui-icons.svg':'image/svg+xml; charset=utf-8',
  'tet-player.webp':'image/webp',
};
for(const file of readdirSync('web/kits')){
  if(file.endsWith('.webp'))files['kits/'+file]='image/webp';
}
for(const file of readdirSync('web/hamlet')){
  if(file.endsWith('.webp'))files['hamlet/'+file]='image/webp';
}
const assets=Object.fromEntries(Object.entries(files).map(([file,mime])=>['/'+file,[mime,readFileSync('web/'+file,mime==='image/webp'?'base64':'utf8')]]));
const bundled=['web/vietnam-catalog.js','web/territory.js','web/rules.js','web/homestead.js','web/npc-catalog.js','server/engine.js','server/worker.js'].map((path)=>
  readFileSync(path,'utf8').replace(/^import .+;\r?\n/gm,'').replace(/^export (?=(?:const|function) )/gm,''));
mkdirSync('dist/server',{recursive:true});
mkdirSync('dist/.openai',{recursive:true});
writeFileSync('dist/server/index.js','const ASSETS = '+JSON.stringify(assets)+';\n'+bundled.join('\n'));
writeFileSync('dist/.openai/hosting.json',readFileSync('.openai/hosting.json'));
