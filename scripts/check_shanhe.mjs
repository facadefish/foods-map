import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
// Vite owns .js ESM while the existing package remains CommonJS for its tools.
const readModule = async file => import(`data:text/javascript;base64,${(await readFile(file)).toString('base64')}`);
const { JOURNEYS } = await readModule('src/journey-data.js');
const { CULTURES } = await readModule('src/culture-data.js');
const { foodPointData } = await readModule('src/map-points.js');
const { ATLAS_FOODS } = await readModule('src/atlas-selection.js');
const { TASTE_QUESTIONS } = await readModule('src/taste-questions.js');

const root = process.argv.includes('--dist') ? 'dist' : 'public';
const json = async path => JSON.parse(await readFile(path, 'utf8'));
const foods = await json('data/foods.json');
const corpus = await json('data/food-culture.json');
assert.deepEqual(Object.keys(corpus.coverage).sort(), foods.map(f=>f.id).sort(), 'culture coverage must explicitly include every food');
assert.equal(Object.keys(corpus.items).length, 149);
for (const food of foods) assert.ok(corpus.items[food.id] || CULTURES[food.id], `${food.id}: reviewed content missing`);
for (const [id,entry] of Object.entries(corpus.items)) {
  assert.equal(entry.foodId,id);
  assert.ok(foods.some(f=>f.id===id));
  assert.equal(corpus.coverage[id],'source-reviewed');
  assert.ok(entry.scope && entry.reviewedAt && entry.sections.length>=2);
  for (const section of [...entry.sections,...entry.steps]) {
    assert.ok(section.sourceIds.length);
    for(const sourceId of section.sourceIds) assert.ok(corpus.sources[sourceId],`${id}: missing source ${sourceId}`);
  }
}
for(const source of Object.values(corpus.sources)) {
 assert.equal(new URL(source.url).protocol,'https:');
 assert.ok(source.publisher&&source.checkedAt&&source.verification);
}
assert.equal(ATLAS_FOODS.length,12);assert.equal(new Set(ATLAS_FOODS).size,12);
assert.equal(new Set(ATLAS_FOODS.map(id=>foods.find(f=>f.id===id).origin.province)).size,12);
for(const {id} of foods) {
  assert.ok(corpus.items[id]||CULTURES[id],`${id}: no reviewed content for featured food`);
  const image=await readFile(`${root}/images/atlas/${id}.webp`);
  assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
  assert.equal(image.toString('ascii',12,16),'VP8X');assert.ok(image[20]&0x10,`${id} missing alpha channel`);
  if (ATLAS_FOODS.includes(id)) { const question=TASTE_QUESTIONS[id];assert.ok(question&&question.options[question.answer]&&question.note); }
}
const stories = await json('data/food-stories.json');
for (const name of ['foods', 'food-images', 'food-stories', 'food-culture']) {
  assert.deepEqual(await json(`${root}/data/${name}.json`), await json(`data/${name}.json`), `${name} runtime mismatch`);
}
assert.equal(JOURNEYS.length, 12);
assert.equal(JOURNEYS.filter(journey=>journey.model).length, 4);
for (const journey of JOURNEYS) {
  const culture = CULTURES[journey.id];
  assert.ok(culture && culture.sources.length >= 2, `${journey.id} source trail missing`);
  for (const section of ['history', 'person', 'evolution']) assert.ok(culture[section].join('').length > 140, `${journey.id} incomplete ${section}`);
  const references = JSON.stringify(culture).matchAll(/\[(\d+)\]/g);
  for (const [, number] of references) assert.ok(culture.sources[Number(number) - 1], `${journey.id} dangling source ${number}`);
  culture.sources.forEach(source => assert.equal(new URL(source[2]).protocol, 'https:'));
  const illustration = await readFile(`${root}/images/culture/${journey.id}-scene.webp`);
  assert.equal(illustration.toString('ascii', 0, 4), 'RIFF');
  assert.equal(illustration.toString('ascii', 8, 12), 'WEBP');
  assert.ok(foods.some(food => food.id === journey.id));
  assert.ok(new Set(culture.sources.map(source=>source[2])).size >= 2, `${journey.id}: independent references missing`);
  if (!journey.model) continue;
  assert.ok(stories.stories.some(story => story.foodId === journey.id && story.evidenceGrade !== 'D' && story.defaultDisplay !== false));
  const portrait = await readFile(`${root}/models/shiwei/${journey.model}.png`);
  assert.equal(portrait.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(portrait.readUInt32BE(16), 640);
  assert.equal(portrait.readUInt32BE(20), 640);
}
const modelStats = [];
for (const name of ['shanhe-relief', ...JOURNEYS.map(journey => journey.model).filter(Boolean)]) {
  const buffer = await readFile(`${root}/models/shiwei/${name}.glb`);
  assert.equal(buffer.toString('ascii', 0, 4), 'glTF');
  assert.equal(buffer.readUInt32LE(4), 2);
  assert.equal(buffer.readUInt32LE(8), buffer.length);
  const gltf = JSON.parse(buffer.toString('utf8', 20, 20 + buffer.readUInt32LE(12)));
  let vertices = 0;
  assert.ok(gltf.materials.length > 0);
  for (const mesh of gltf.meshes) for (const primitive of mesh.primitives) {
    const position = gltf.accessors[primitive.attributes.POSITION];
    assert.equal(position.type, 'VEC3');
    assert.ok(position.count > 2 && position.min.every(Number.isFinite) && position.max.every(Number.isFinite));
    vertices += position.count;
  }
  assert.ok(vertices > 100, `${name} must contain real geometry`);
  modelStats.push({ name, vertices, bytes: buffer.length });
}
const points = foodPointData(foods, new Set([foods[0].id]));
const ids = points.features.flatMap(feature => JSON.parse(feature.properties.foodIds));
assert.deepEqual([...ids].sort(), foods.map(food => food.id).sort());
assert.equal(new Set(ids).size, 150);
assert.ok(points.features.some(feature => feature.properties.food_count > 1));
assert.equal(points.features.reduce((sum, feature) => sum + feature.properties.saved_count, 0), 1);
for (const file of ['NotoSerifSC-OFL.txt', 'NotoSansSC-OFL.txt', 'shiwei-assets.txt']) await access(`${root}/licenses/${file}`);
await access(`${root}/images/brand/shiwei-seal.svg`);
for (const name of ['maplibre-gl-worker', 'maplibre-gl-shared']) {
  const shipped = (await readFile(`${root}/vendor/${name}.mjs`, 'utf8')).replaceAll('\r\n', '\n');
  const installed = (await readFile(`node_modules/maplibre-gl/dist/${name}.mjs`, 'utf8')).replaceAll('\r\n', '\n');
  assert.equal(shipped, installed, `${name} version mismatch`);
}
console.log('SHANHE_CHECK_OK', JSON.stringify({ points: points.features.length, models: modelStats }));
