import { copyFile } from 'node:fs/promises';

await copyFile('dist/index.html', 'dist/404.html');
console.log('GitHub Pages fallback copied: dist/404.html');
