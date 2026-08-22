import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const canonical = JSON.parse(await readFile('data/foods.json', 'utf8'));
const runtime = JSON.parse(await readFile('public/data/foods.json', 'utf8'));

assert.deepEqual(runtime, canonical, 'public/data/foods.json must match data/foods.json');
assert.equal(canonical.length, 150, 'the app must ship the 150 reviewed records');
assert.equal(new Set(canonical.map(({ origin }) => origin.province)).size, 34);
assert.equal(new Set(canonical.map(({ name }) => name.trim())).size, canonical.length);
assert.ok(canonical.every(({ year }) => Number.isInteger(year) && year <= 1912));
assert.ok(canonical.every(({ source }) => !/search=|Special:Search|index\.php/.test(source)));

if (process.argv.includes('--dist')) {
  const built = JSON.parse(await readFile('dist/data/foods.json', 'utf8'));
  assert.deepEqual(built, canonical, 'dist/data/foods.json must match data/foods.json');
}

console.log('App data checks passed: 150 reviewed records, 34 provinces, runtime copy in sync.');
