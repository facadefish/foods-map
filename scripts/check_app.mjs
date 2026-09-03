import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const canonical = JSON.parse(await readFile('data/foods.json', 'utf8'));
const runtime = JSON.parse(await readFile('public/data/foods.json', 'utf8'));
const media = JSON.parse(await readFile('data/food-images.json', 'utf8'));
const runtimeMedia = JSON.parse(await readFile('public/data/food-images.json', 'utf8'));

assert.deepEqual(runtime, canonical, 'public/data/foods.json must match data/foods.json');
assert.deepEqual(runtimeMedia, media, 'public/data/food-images.json must match data/food-images.json');
assert.equal(canonical.length, 150, 'the app must ship the 150 reviewed records');
assert.equal(new Set(canonical.map(({ origin }) => origin.province)).size, 34);
assert.equal(new Set(canonical.map(({ name }) => name.trim())).size, canonical.length);
assert.equal(new Set(canonical.map(({ id }) => id)).size, canonical.length, 'food ids must be unique');
assert.ok(canonical.every(({ id, slug }) => /^food-\d{3}$/.test(id) && slug === id), 'food ids/slugs must be stable');
assert.ok(canonical.every(({ year }) => Number.isInteger(year) && year <= 1912));
assert.ok(canonical.every(({ source }) => !/search=|Special:Search|index\.php/.test(source)));

const assetRoot = process.argv.includes('--dist') ? 'dist' : 'public';
const mediaPaths = [media.fallback, ...Object.values(media.items).map(item => item.src)];
for (const mediaPath of mediaPaths) await access(resolve(assetRoot, mediaPath));
const atlas = JSON.parse(await readFile(resolve(assetRoot, 'map/china-atlas-lines.geojson'), 'utf8'));
const atlasFeatures = Array.isArray(atlas.features) ? atlas.features : [];
assert.equal(atlas.type, 'FeatureCollection', 'the map atlas must be a GeoJSON FeatureCollection');
assert.equal(atlasFeatures.filter(({ properties }) => properties?.kind === 'boundary').length, 34, 'the atlas must ship 34 real province boundary features');
assert.ok(atlasFeatures.filter(({ properties }) => properties?.kind === 'river').length >= 10, 'the atlas must ship real river features');
assert.match((atlas.source || []).join(' '), /geoBoundaries|Natural Earth/, 'the atlas must record its verifiable data sources');

const brandAssets = ['images/brand/brand-seal.png', 'images/brand/share-card-map-texture.webp', 'images/brand/discovery-flatlay.webp'];
for (const brandAsset of brandAssets) await access(resolve(assetRoot, brandAsset));
assert.equal(brandAssets.length, 3, 'the app must ship all 3 brand assets');

// maplibre worker：构建工具不会自动复制，缺了它产物地图整图不渲染（白板）。
const workerAssets = ['vendor/maplibre-gl-worker.mjs', 'vendor/maplibre-gl-shared.mjs'];
for (const workerAsset of workerAssets) await access(resolve(assetRoot, workerAsset));

if (process.argv.includes('--dist')) {
  const built = JSON.parse(await readFile('dist/data/foods.json', 'utf8'));
  assert.deepEqual(built, canonical, 'dist/data/foods.json must match data/foods.json');
}

console.log(`App data checks passed: 150 reviewed records, 34 provinces, atlas ${atlasFeatures.length} features, runtime copy in sync.`);
