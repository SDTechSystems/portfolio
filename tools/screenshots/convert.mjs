// Makes the smaller WebP copies of the project screenshots in public/screenshots/:
// <name>-640.webp and <name>-1080.webp next to each <name>.png. Cards show a screenshot at
// 300-570 px wide, so phones download ~40 KB instead of the 1440 px PNG. The PNG stays as the
// full-size image (zoom dialog, browsers without WebP).
// Run it after adding or replacing a screenshot: node tools/screenshots/convert.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, '..', '..', 'public', 'screenshots');
export const widths = [640, 1080];

let made = 0;
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.png'))) {
  const name = file.slice(0, -4);
  for (const width of widths) {
    const target = path.join(dir, `${name}-${width}.webp`);
    if (fs.existsSync(target) && fs.statSync(target).mtimeMs >= fs.statSync(path.join(dir, file)).mtimeMs) continue;
    await sharp(path.join(dir, file)).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 6 }).toFile(target);
    made++;
  }
}
console.log(`Made ${made} WebP copies in public/screenshots/.`);
