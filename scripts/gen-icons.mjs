// One-off generator for PWA PNG icons. Reads public/favicon.svg, outputs PNGs.
// Run with: node scripts/gen-icons.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = await readFile(path.join(root, 'public', 'favicon.svg'));

for (const size of [192, 512]) {
  const buf = await sharp(svg).resize(size, size).png().toBuffer();
  await writeFile(path.join(root, 'public', `icon-${size}.png`), buf);
  console.log(`Wrote public/icon-${size}.png (${buf.length} bytes)`);
}

const apple = await sharp(svg).resize(180, 180).png().toBuffer();
await writeFile(path.join(root, 'public', 'apple-touch-icon.png'), apple);
console.log(`Wrote public/apple-touch-icon.png (${apple.length} bytes)`);
