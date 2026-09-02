import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const storyPath = process.argv[2] || 'data/food-stories.json';
const storyData = JSON.parse(await readFile(resolve(storyPath), 'utf8'));
const foods = JSON.parse(await readFile('data/foods.json', 'utf8'));
const foodIds = new Set(foods.map(food => food.id));
const stories = storyData.stories;
const requiredFields = [
  'foodId', 'timeline', 'period', 'region', 'claimType', 'statement', 'ancientMethod',
  'modernMethod', 'evidenceGrade', 'sourceTitle', 'sourceUrl', 'edition', 'chapterOrPage',
  'quote', 'license', 'reviewStatus',
];

assert.equal(storyData.schemaVersion, 1, 'food stories schemaVersion must be 1');
assert.ok(Array.isArray(stories), 'food stories must contain a stories array');
assert.ok(stories.length >= 5 && stories.length <= 10, 'pilot must contain 5-10 stories');

const seenFoodIds = new Set();
const gradeCounts = { A: 0, B: 0, C: 0, D: 0 };
for (const [index, story] of stories.entries()) {
  const label = `stories[${index}]`;
  for (const field of requiredFields) assert.ok(story[field], `${label}.${field} is required`);
  assert.ok(foodIds.has(story.foodId), `${label}.foodId must exist in data/foods.json`);
  assert.ok(!seenFoodIds.has(story.foodId), `${label}.foodId must be unique in the pilot`);
  seenFoodIds.add(story.foodId);
  assert.ok(['A', 'B', 'C', 'D'].includes(story.evidenceGrade), `${label}.evidenceGrade must be A/B/C/D`);
  gradeCounts[story.evidenceGrade] += 1;
  assert.ok(Array.isArray(story.timeline) && story.timeline.length >= 2, `${label}.timeline needs at least two events`);
  let previousYear = null;
  for (const event of story.timeline) {
    assert.ok(Number.isInteger(event.year), `${label}.timeline years must be integers`);
    assert.ok(event.label && event.period && event.detail, `${label}.timeline events need label/period/detail`);
    if (previousYear !== null) assert.ok(event.year > previousYear, `${label}.timeline must be chronological`);
    previousYear = event.year;
  }
  const sourceUrl = new URL(story.sourceUrl);
  assert.ok(['http:', 'https:'].includes(sourceUrl.protocol), `${label}.sourceUrl must be HTTP(S)`);
  if (story.evidenceGrade === 'A' || story.evidenceGrade === 'B') {
    assert.ok(story.edition && story.chapterOrPage && story.quote, `${label} A/B evidence needs edition/chapterOrPage/quote`);
    assert.equal(story.defaultDisplay, true, `${label} A/B evidence must be default-visible`);
  }
  if (story.evidenceGrade === 'C') assert.match(story.statement, /推断|推测|不能|不足|后世/, `${label} C evidence must be marked as inference`);
  if (story.evidenceGrade === 'D') assert.equal(story.defaultDisplay, false, `${label} D evidence must not be default-visible`);
}

if (!process.argv[2]) {
  const runtime = JSON.parse(await readFile('public/data/food-stories.json', 'utf8'));
  assert.deepEqual(runtime, storyData, 'public/data/food-stories.json must match data/food-stories.json');
}

const defaultVisible = stories.filter(story => story.defaultDisplay !== false && story.evidenceGrade !== 'D').length;
console.log(`Food story checks passed: ${stories.length} pilot stories, ${defaultVisible} default-visible, grades A=${gradeCounts.A} B=${gradeCounts.B} C=${gradeCounts.C} D=${gradeCounts.D}.`);
