import { assetUrl } from './content.js';
import { setFoodPoints } from './map-points.js';
import { DEFAULT_TERRAIN_PAINT, DYNASTY_TERRAIN_PAINT } from './map-paint.js';

export async function createAtlas(container, { foods, favorites, onSelect, onMove, onStatus, camera, signal }) {
  const [maplibregl] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')]);
  if (signal.aborted) throw new DOMException('Route left', 'AbortError');
  maplibregl.setWorkerUrl(assetUrl('vendor/maplibre-gl-worker.mjs'));
  let currentFoods = foods;
  let currentSaved = favorites;
  let currentEra = '';
  let disposed = false;
  let ready = false;
  const map = new maplibregl.Map({ container, center: [104, 35], zoom: 3.8, minZoom: 1.5, maxZoom: 7, localIdeographFontFamily: 'Noto Sans SC', style: {
    version: 8,
    sources: {
      terrain: { type: 'raster', tiles: [assetUrl('tiles/relief/{z}/{x}/{y}.webp')], tileSize: 256, minzoom: 3, maxzoom: 7 },
      atlas: { type: 'geojson', data: assetUrl('map/china-atlas-lines.geojson') },
    },
    layers: [
      { id: 'paper', type: 'background', paint: { 'background-color': '#eee6d6' } },
      { id: 'terrain-layer', type: 'raster', source: 'terrain', paint: DEFAULT_TERRAIN_PAINT },
      { id: 'province-lines', type: 'line', source: 'atlas', filter: ['==', ['get', 'kind'], 'boundary'], paint: { 'line-color': '#786b5b', 'line-width': 1, 'line-opacity': .48 } },
      { id: 'province-names', type: 'symbol', source: 'atlas', minzoom: 3.8, filter: ['==', ['get', 'kind'], 'boundary'], layout: { 'text-field': ['get', 'shapeNameZh'], 'text-size': 11, 'text-font': ['Noto Sans SC'] }, paint: { 'text-color': '#66705b', 'text-halo-color': '#f4eee4', 'text-halo-width': 1.5 } },
      { id: 'rivers', type: 'line', source: 'atlas', filter: ['==', ['get', 'kind'], 'river'], paint: { 'line-color': '#54796b', 'line-width': 1.4, 'line-opacity': .75 } },
    ],
  } });
  if (camera) map.jumpTo(camera);
  else map.fitBounds([[73, 18], [135, 54]], { padding: 28, maxZoom: 3.8, duration: 0 });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }), 'bottom-left');
  const resize = () => { if (!disposed) map.resize(); };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  function update(nextFoods, nextSaved, era = '') {
    currentFoods = nextFoods; currentSaved = nextSaved; currentEra = era;
    if (disposed || !ready) return;
    setFoodPoints(map, currentFoods, currentSaved, onSelect);
    Object.entries(DYNASTY_TERRAIN_PAINT[currentEra] || DEFAULT_TERRAIN_PAINT).forEach(([key, value]) => map.setPaintProperty('terrain-layer', key, value));
  }
  map.on('click', () => onSelect([]));
  map.on('load', () => {
    if (disposed) return;
    ready = true;
    container.dataset.ready = 'true';
    update(currentFoods, currentSaved, currentEra);
    onStatus('山河已展开');
  });
  map.on('moveend', () => { if (!disposed) onMove({ center: map.getCenter().toArray(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }); });
  map.on('error', event => { if (!disposed && !/abort|cancel/i.test(event.error?.message || '')) onStatus('部分地图资料暂不可用，下方仍可阅读全部美食。'); });
  function historical(slice) {
    if (disposed || !ready) return;
    if (map.getLayer('historical-map')) map.removeLayer('historical-map');
    if (map.getSource('historical-map')) map.removeSource('historical-map');
    if (slice) {
      map.addSource('historical-map', { type: 'image', url: assetUrl(slice.asset), coordinates: slice.coordinates });
      map.addLayer({ id: 'historical-map', type: 'raster', source: 'historical-map', paint: { 'raster-opacity': .24, 'raster-fade-duration': 0 } }, 'food-points-circles');
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    delete container.dataset.ready;
    observer.disconnect();
    signal.removeEventListener('abort', dispose);
    map.remove();
  }
  signal.addEventListener('abort', dispose, { once: true });
  return { update, historical, resize, dispose };
}
