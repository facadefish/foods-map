// Spatial grouping keeps original coordinates. A coincident group always opens
// its full HTML list, including at the maximum map zoom.
export function foodPointData(foods, favorites) {
  const groups = new Map();
  for (const food of foods) {
    const key = `${food.origin.lng},${food.origin.lat}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(food);
  }
  return {
    type: 'FeatureCollection',
    features: [...groups.values()].map(group => ({
      type: 'Feature', id: group[0].id,
      geometry: { type: 'Point', coordinates: [group[0].origin.lng, group[0].origin.lat] },
      properties: { foodIds: JSON.stringify(group.map(food => food.id)), food_count: group.length, saved_count: group.filter(food => favorites.has(food.id)).length },
    })),
  };
}

export function setFoodPoints(map, foods, favorites, onFoods) {
  const data = foodPointData(foods, favorites);
  const source = map.getSource('food-points');
  if (source) { source.setData(data); return; }
  map.addSource('food-points', {
    type: 'geojson', data, cluster: true, clusterRadius: 52, clusterMaxZoom: 6,
    clusterProperties: { food_count: ['+', ['get', 'food_count']], saved_count: ['+', ['get', 'saved_count']] },
  });
  map.addLayer({
    id: 'food-points-circles', type: 'circle', source: 'food-points',
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['get', 'food_count'], 1, 9, 2, 17, 15, 23, 80, 29],
      'circle-color': ['case', ['>', ['get', 'saved_count'], 0], '#9c6239', '#37483a'],
      'circle-opacity': .93, 'circle-stroke-width': 2, 'circle-stroke-color': '#f4eee4',
    },
  });
  // Small local raster labels avoid adding a remote glyph service for digits.
  map.setMissingStyleImageResolver(id => {
    if (!/^food-count-\d+$/.test(id) || map.hasImage(id)) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 80;
    const context = canvas.getContext('2d');
    context.fillStyle = '#fcfaf5';
    context.font = '500 30px sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(id.slice(11), 40, 42);
    map.addImage(id, context.getImageData(0, 0, 80, 80), { pixelRatio: 2 });
  });
  map.addLayer({
    id: 'food-points-counts', type: 'symbol', source: 'food-points', filter: ['>', ['get', 'food_count'], 1],
    layout: { 'icon-image': ['concat', 'food-count-', ['to-string', ['get', 'food_count']]], 'icon-allow-overlap': true, 'icon-ignore-placement': true },
  });
  let requestId = 0;
  map.on('click', async event => {
    const point = event.point;
    const direct = map.queryRenderedFeatures(point, { layers: ['food-points-circles'] });
    const features = direct.length ? direct : map.queryRenderedFeatures([[point.x - 14, point.y - 14], [point.x + 14, point.y + 14]], { layers: ['food-points-circles'] });
    if (!features.length) { requestId += 1; return; }
    const feature = features.sort((a, b) => {
      const pa = map.project(a.geometry.coordinates);
      const pb = map.project(b.geometry.coordinates);
      return Math.hypot(pa.x - point.x, pa.y - point.y) - Math.hypot(pb.x - point.x, pb.y - point.y);
    })[0];
    const request = ++requestId;
    try {
      const leaves = feature.properties.cluster
        ? await map.getSource('food-points').getClusterLeaves(feature.properties.cluster_id, 150, 0)
        : [feature];
      if (request !== requestId || !map.getContainer().isConnected) return;
      const ids = [...new Set(leaves.flatMap(leaf => JSON.parse(leaf.properties.foodIds)))];
      onFoods(ids);
    } catch {
      // A filter or route can remove a cluster while its leaves are in flight.
      // The always-available HTML result list remains the equivalent path.
    }
  });
  map.on('mousemove', event => {
    map.getCanvas().style.cursor = map.queryRenderedFeatures(event.point, { layers: ['food-points-circles'] }).length ? 'pointer' : '';
  });
}
