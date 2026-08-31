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

if (process.argv.includes('--dist')) {
  const built = JSON.parse(await readFile('dist/data/foods.json', 'utf8'));
  assert.deepEqual(built, canonical, 'dist/data/foods.json must match data/foods.json');
}

console.log('App data checks passed: 150 reviewed records, 34 provinces, runtime copy in sync.');
