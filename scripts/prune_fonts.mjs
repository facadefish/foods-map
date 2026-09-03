import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const FONT_WEIGHTS = [400, 500, 700];
const FONT_FAMILIES = [
  { packageName: 'noto-serif-sc', family: 'Noto Serif SC' },
  { packageName: 'noto-sans-sc', family: 'Noto Sans SC' },
];
const REQUIRED_TEXT = '新中式味觉漫游山水江南';
const EXTRA_PUNCTUATION = '，。、；：？！“”‘’（）《》·—…';

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function collectStrings(value, output) {
  if (typeof value === 'string') {
    output.push(value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach(item => collectStrings(item, output));
    return;
  }
  if (value && typeof value === 'object') {
    Object.values(value).forEach(item => collectStrings(item, output));
  }
}

function collectCharset() {
  const texts = [];
  for (const relativePath of ['data/foods.json', 'data/food-stories.json', 'data/food-images.json']) {
    collectStrings(readJson(path.join(ROOT, relativePath)), texts);
  }

  const atlas = readJson(path.join(ROOT, 'public/map/china-atlas-lines.geojson'));
  for (const feature of atlas.features || []) {
    const shapeName = feature?.properties?.shapeNameZh;
    if (typeof shapeName === 'string') texts.push(shapeName);
  }

  texts.push(
    fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8'),
    fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'),
    EXTRA_PUNCTUATION,
  );

  const codePoints = new Set();
  for (let codePoint = 0x20; codePoint <= 0x7e; codePoint += 1) codePoints.add(codePoint);
  for (const text of texts) {
    for (const character of text) codePoints.add(character.codePointAt(0));
  }
  return [...codePoints].sort((a, b) => a - b);
}

function parseUnicodeRange(unicodeRange) {
  return unicodeRange.split(',').map(token => {
    const value = token.trim().replace(/^U\+/i, '').toUpperCase();
    if (!value) throw new Error(`Empty unicode-range token in ${unicodeRange}`);
    if (value.includes('?')) {
      const start = Number.parseInt(value.replaceAll('?', '0'), 16);
      const end = Number.parseInt(value.replaceAll('?', 'F'), 16);
      return [start, end];
    }
    const [startValue, endValue = startValue] = value.split('-');
    return [Number.parseInt(startValue, 16), Number.parseInt(endValue, 16)];
  });
}

function intersectsCharset(ranges, codePoints) {
  return codePoints.some(codePoint => ranges.some(([start, end]) => codePoint >= start && codePoint <= end));
}

function intersectRanges(ranges, codePoints) {
  const hits = codePoints.filter(codePoint => ranges.some(([start, end]) => codePoint >= start && codePoint <= end));
  const result = [];
  for (const codePoint of hits) {
    const previous = result.at(-1);
    if (previous && previous[1] === codePoint - 1) previous[1] = codePoint;
    else result.push([codePoint, codePoint]);
  }
  return result;
}

function formatCodePoint(codePoint) {
  return `U+${codePoint.toString(16).toUpperCase()}`;
}

function formatRanges(ranges) {
  return ranges.map(([start, end]) => start === end ? formatCodePoint(start) : `${formatCodePoint(start)}-${end.toString(16).toUpperCase()}`).join(',');
}

function parseFontFaces(css, packageName, family, weight) {
  const matches = [...css.matchAll(/@font-face\s*\{([\s\S]*?)\}/g)];
  if (!matches.length) throw new Error(`No @font-face blocks found in ${packageName}/${weight}.css`);

  return matches.map((match, index) => {
    const block = match[1];
    const unicodeMatch = block.match(/unicode-range\s*:\s*([^;]+);/i);
    const sourceMatch = block.match(/src\s*:\s*([^;]+);/i);
    const woff2Match = sourceMatch?.[1].match(/url\(([^)]+\.woff2)\)/i);
    if (!unicodeMatch || !woff2Match) {
      throw new Error(`Missing unicode-range or woff2 source in ${packageName}/${weight}.css block ${index + 1}`);
    }

    const ranges = parseUnicodeRange(unicodeMatch[1]);
    const fileName = path.basename(woff2Match[1].replaceAll('"', '').replaceAll("'", ''));
    const relativeFile = `../node_modules/@fontsource/${packageName}/files/${fileName}`;
    return {
      family,
      weight,
      ranges,
      unicodeRange: unicodeMatch[1].trim(),
      fileName,
      relativeFile,
    };
  });
}

function main() {
  const codePoints = collectCharset();
  const selected = [];
  const allFaces = [];
  for (const { packageName, family } of FONT_FAMILIES) {
    for (const weight of FONT_WEIGHTS) {
      const cssPath = path.join(ROOT, 'node_modules', '@fontsource', packageName, `${weight}.css`);
      const faces = parseFontFaces(fs.readFileSync(cssPath, 'utf8'), packageName, family, weight);
      allFaces.push(...faces);
      selected.push(...faces.filter(face => intersectsCharset(face.ranges, codePoints)));
    }
  }

  const missingRequired = [...REQUIRED_TEXT].filter(character => {
    const codePoint = character.codePointAt(0);
    return !selected.some(face => face.ranges.some(([start, end]) => codePoint >= start && codePoint <= end));
  });
  if (missingRequired.length) {
    throw new Error(`Required text missing from selected font slices: ${missingRequired.join('、')}`);
  }

  for (const face of selected) {
    face.unicodeRange = formatRanges(intersectRanges(face.ranges, codePoints));
    face.css = [
      '@font-face {',
      `  font-family: '${face.family}';`,
      '  font-style: normal;',
      '  font-display: swap;',
      `  font-weight: ${face.weight};`,
      `  src: url(${face.relativeFile}) format('woff2');`,
      `  unicode-range: ${face.unicodeRange};`,
      '}',
    ].join('\n');
  }

  const output = [
    '/* Generated by scripts/prune_fonts.mjs. Do not edit by hand. */',
    `/* Charset code points: ${codePoints.length}; selected slices: ${selected.length}/${allFaces.length}. */`,
    ...selected.map(face => face.css),
    '',
  ].join('\n\n');
  const outputPath = path.join(ROOT, 'src', 'fonts.css');
  fs.writeFileSync(outputPath, output, 'utf8');

  const coverage = [...REQUIRED_TEXT].map(character => {
    const codePoint = character.codePointAt(0);
    const faces = selected.filter(face => face.ranges.some(([start, end]) => codePoint >= start && codePoint <= end));
    return `${character}=U+${codePoint.toString(16).toUpperCase()}:${faces.length}`;
  });
  console.log(`FONT_CHARSET_CODEPOINTS=${codePoints.length}`);
  console.log(`FONT_SLICES_SELECTED=${selected.length}/${allFaces.length}`);
  console.log(`FONT_WOFF2_ONLY=${selected.every(face => face.css.includes('.woff2') && !face.css.includes('.woff)'))}`);
  console.log(`REQUIRED_TEXT_COVERAGE ${coverage.join(' ')}`);
  console.log(`GENERATED=${path.relative(ROOT, outputPath)}`);
}

main();
