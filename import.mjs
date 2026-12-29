// Downloads the pictures listed in list.json, compresses them, and writes public/media/… plus report.json.
import { mkdirSync, writeFileSync, readFileSync, statSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
const list = JSON.parse(readFileSync('list.json', 'utf8'));
const report = {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, kind) {
  let err;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, { headers: { Accept: kind === 'video' ? '*/*' : 'image/*,*/*;q=0.8' }, signal: AbortSignal.timeout(120000) });
      const type = r.headers.get('content-type') || '';
      if (r.ok && (kind === 'video' || /image|octet/.test(type))) return Buffer.from(await r.arrayBuffer());
      err = `${r.status} ${type} ${r.headers.get('x-cld-error') || ''}`;
      if ([400, 401, 403, 404].includes(r.status)) break;
    } catch (e) { err = String(e.message || e); }
    await wait(1500 * (i + 1) ** 2);
  }
  throw new Error(err);
}
async function one({ url, out, kind }) {
  const file = 'public' + out;
  mkdirSync(dirname(file), { recursive: true });
  try {
    const buf = await get(url, kind);
    if (kind === 'video') {
      const t = 'tmp-' + out.replace(/\W/g, '') + '.bin';
      writeFileSync(t, buf);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', t, '-vf', "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))',scale=trunc(iw/2)*2:trunc(ih/2)*2", '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', file]);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '2', '-i', file, '-frames:v', '1', '-q:v', '3', file.replace(/\.mp4$/, '.jpg')]);
      rmSync(t);
      report[out] = { ok: true, from: buf.length, bytes: statSync(file).size };
    } else if (kind === 'exact') {
      const m = await sharp(buf).metadata();
      const img = out.endsWith('.png') ? sharp(buf).png({ compressionLevel: 9, palette: true, quality: 95 }) : sharp(buf).flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true });
      await img.toFile(file);
      report[out] = { ok: true, w: m.width, h: m.height, from: buf.length, bytes: statSync(file).size };
    } else {
      const src = sharp(buf, { failOn: 'none' }).rotate();
      const big = await src.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 76, effort: 5, smartSubsample: true }).toFile(file);
      const small = await src.clone().resize({ width: 800, height: 1000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(file.replace(/\.webp$/, '-sm.webp'));
      report[out] = { ok: true, w: big.width, h: big.height, sw: small.width, from: buf.length, bytes: big.size + small.size };
    }
  } catch (e) {
    report[out] = { ok: false, url, error: String(e.message || e).slice(0, 200) };
  }
}
const queue = [...list];
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await one(queue.shift()); }));
writeFileSync('report.json', JSON.stringify(report, null, 1));
const v = Object.values(report);
console.log(`RESULT ok ${v.filter((x) => x.ok).length} failed ${v.filter((x) => !x.ok).length} MB ${(v.reduce((s, x) => s + (x.bytes || 0), 0) / 1e6).toFixed(1)}`);
for (const [k, x] of Object.entries(report)) if (!x.ok) console.log('FAILED', k, x.error, x.url);
