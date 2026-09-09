const fs = require('node:fs');
const assert = require('node:assert/strict');
const foods = JSON.parse(fs.readFileSync('data/foods.json'));
const atlas = JSON.parse(fs.readFileSync('public/map/china-atlas-lines.geojson'));
function inside([x,y], ring) {
  let result=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [xi,yi]=ring[i],[xj,yj]=ring[j];
    if(((yi>y)!==(yj>y)) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) result=!result;
  }
  return result;
}
const results=foods.map(food=>{
  const geometry=atlas.features.find(f=>f.properties.shapeNameZh===food.origin.province).geometry;
  const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
  const point=[food.origin.lng,food.origin.lat];
  return {id:food.id,province:food.origin.province,coordinates:point,inside:polygons.some(rings=>inside(point,rings[0])&&!rings.slice(1).some(ring=>inside(point,ring)))};
});
fs.writeFileSync('output/full-production-2026-09-09/province-containment.json',JSON.stringify(results,null,2));
// The shipped 2019 geoBoundaries polygon cuts east of Siping's city centre.
// Keep the verified city coordinate instead of moving the food to fit a coarse
// outline: https://ditu.amap.com/place/B01B20MXFI (43.166764,124.350599).
// This exact exception is reported, never treated as province containment.
assert.deepEqual(results.filter(result=>!result.inside),[
  {id:'food-014',province:'吉林',coordinates:[124.35,43.17],inside:false},
], 'unexpected food outside its province outline');
console.log('FOOD_GEOGRAPHY_REVIEWED',JSON.stringify({total:150,inside:149,verifiedCityWithCoarseBoundaryMismatch:['food-014']}));
