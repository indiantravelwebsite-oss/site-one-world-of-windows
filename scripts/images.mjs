// Builds responsive variants from assets/source/*.jpg into public/img/<name>/.
// Landscape widths for wide windows, 4:5 portrait crops (focal-point based) for phones.
import sharp from 'sharp';
import { readdirSync, mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';

const SRC = 'assets/source';
const OUT = 'public/img';
const WIDTHS = [640, 960, 1440, 2000, 2800];
const PORTRAIT_WIDTHS = [480, 720, 1080];
// focal point as fraction of width/height, used to position the portrait crop
const FOCAL = {
  'tr-cappadocia-dawn': [0.45, 0.55],
  'ch-lucerne-mist': [0.5, 0.55],
  'th-phangnga-dusk': [0.5, 0.5],
  'gr-meteora-dusk': [0.5, 0.45],
  'tr-bosphorus-haze': [0.5, 0.45],
  'id-tegalalang-overcast': [0.5, 0.55],
  'jp-kiyomizu-dusk': [0.4, 0.5],
  'ae-creek-abra': [0.5, 0.55],
  'ae-dunes-dusk': [0.5, 0.5],
  'ch-grindelwald-film': [0.5, 0.5],
  'it-venice-fog': [0.55, 0.45],
  'no-hamnoy-overcast': [0.42, 0.45],
  'eg-giza-sunset': [0.55, 0.62],
  'in-varanasi-haze': [0.5, 0.42],
  'nz-milford-overcast': [0.32, 0.45],
  'za-tablebay-sunset': [0.47, 0.55],
  'hr-dubrovnik-evening': [0.4, 0.45],
  'pt-lisbon-dusk': [0.5, 0.55],
  'es-alhambra-latesun': [0.4, 0.55],
  'cn-guilin-haze': [0.6, 0.55],
  'ca-moraine-sunrise': [0.55, 0.5],
  'jo-wadirum-haze': [0.5, 0.5],
  'eg-luxor-dusk': [0.42, 0.6],
  'id-tegalalang-cloud': [0.5, 0.6],
  'th-cheowlan-haze': [0.6, 0.6],
  'sg-supertrees-dusk': [0.5, 0.66],
  'ca-spiritisland-overcast': [0.5, 0.5],
  'jp-chureito-winter': [0.6, 0.45],
};
const MANIFEST_PATH = 'src/data/image-manifest.json';
const manifest = existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) : {};
const only = process.argv.slice(2);
for (const file of readdirSync(SRC).filter(f => f.endsWith('.jpg'))) {
  const name = basename(file, '.jpg');
  if (only.length && !only.includes(name)) continue;
  const input = sharp(join(SRC, file)).rotate();
  const meta = await input.metadata();
  const dir = join(OUT, name); if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const [fx, fy] = FOCAL[name] || [0.5, 0.5];
  const entry = { width: meta.width, height: meta.height, focal: [fx, fy], landscape: [], portrait: [] };
  for (const w of WIDTHS) {
    if (w > meta.width) continue;
    for (const fmt of ['avif', 'webp', 'jpg']) {
      const out = join(dir, `w${w}.${fmt}`);
      const pipe = input.clone().resize({ width: w, withoutEnlargement: true });
      if (fmt === 'avif') await pipe.avif({ quality: 52, effort: 4 }).toFile(out);
      else if (fmt === 'webp') await pipe.webp({ quality: 74 }).toFile(out);
      else await pipe.jpeg({ quality: 78, mozjpeg: true, progressive: true }).toFile(out);
    }
    entry.landscape.push(w);
  }
  // portrait 4:5 crop around the focal point
  const targetRatio = 4 / 5;
  let cw = meta.width, ch = meta.height;
  if (meta.width / meta.height > targetRatio) cw = Math.round(meta.height * targetRatio); else ch = Math.round(meta.width / targetRatio);
  const left = Math.min(Math.max(Math.round(meta.width * fx - cw / 2), 0), meta.width - cw);
  const top = Math.min(Math.max(Math.round(meta.height * fy - ch / 2), 0), meta.height - ch);
  for (const w of PORTRAIT_WIDTHS) {
    if (w > cw) continue;
    for (const fmt of ['avif', 'webp', 'jpg']) {
      const out = join(dir, `p${w}.${fmt}`);
      const pipe = input.clone().extract({ left, top, width: cw, height: ch }).resize({ width: w });
      if (fmt === 'avif') await pipe.avif({ quality: 52, effort: 4 }).toFile(out);
      else if (fmt === 'webp') await pipe.webp({ quality: 74 }).toFile(out);
      else await pipe.jpeg({ quality: 78, mozjpeg: true, progressive: true }).toFile(out);
    }
    entry.portrait.push(w);
  }
  // tiny blurred placeholder for the first frame
  const tiny = await input.clone().resize({ width: 24 }).jpeg({ quality: 40 }).toBuffer();
  entry.placeholder = `data:image/jpeg;base64,${tiny.toString('base64')}`;
  manifest[name] = entry;
  console.log(name, `${meta.width}x${meta.height}`, 'landscape', entry.landscape.join('/'), 'portrait', entry.portrait.join('/'));
}
writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 1));
