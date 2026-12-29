// Turns the world-atlas land outlines into a small list of [lon,lat] rings.
const NM='/home/user/deps/node_modules/';
const topo=require(NM+'topojson-client');const land=require(NM+'world-atlas/land-110m.json');
const f=topo.feature(land,land.objects.land);const rings=[];
for(const ft of f.features){const g=ft.geometry;const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;
 for(const p of polys)rings.push(p[0].map(([x,y])=>[Math.round(x*10)/10,Math.round(y*10)/10]));}
require('fs').writeFileSync(__dirname+'/../src/js/land.js','/* Land outlines from world-atlas (Natural Earth) */\nwindow.LAND='+JSON.stringify(rings)+';\n');
console.log(rings.length);
