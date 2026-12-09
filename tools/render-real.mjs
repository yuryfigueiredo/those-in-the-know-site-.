import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const EXE = 'C:/Users/Yury/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const ROOT = path.resolve(import.meta.dirname, '..');
const [mode, w, h, out, dur, plate] = process.argv.slice(2);
const W = parseInt(w, 10), H = parseInt(h, 10);
const FPS = 30;
const DUR = parseFloat(dur);
const FRAMES = Math.round(FPS * DUR);
const tmp = fs.mkdtempSync(path.join(ROOT, '.render-'));
const framesDir = path.join(tmp, 'frames');
fs.mkdirSync(framesDir);

const browser = await chromium.launch({
  executablePath: EXE,
  args: ['--allow-file-access-from-files'],
});
const page = await browser.newPage({ viewport: { width: W, height: H } });
const plateUrl = 'file://' + path.resolve(ROOT, plate).replace(/\\/g, '/');
await page.goto(`file://${ROOT}/tools/real-loop.html?mode=${mode}&w=${W}&h=${H}&dur=${DUR}&plate=${encodeURIComponent(plateUrl)}`);
await page.waitForFunction(() => window.plateReady === true, { timeout: 15000 });
const t0 = Date.now();
for (let i = 0; i < FRAMES; i++) {
  await page.evaluate((t) => window.setT(t), i / FPS);
  await page.screenshot({ path: path.join(framesDir, `f_${String(i).padStart(4, '0')}.png`) });
}
const captureSec = (Date.now() - t0) / 1000;
await browser.close();

const outPath = path.join(ROOT, out);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const e0 = Date.now();
execFileSync('ffmpeg', [
  '-y', '-framerate', String(FPS), '-i', path.join(framesDir, 'f_%04d.png'),
  '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '31', '-b:v', '0',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outPath,
], { stdio: 'pipe' });
const encodeSec = (Date.now() - e0) / 1000;

const raw = execFileSync('ffmpeg', ['-i', outPath, '-vf', 'format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
const frameBytes = W * H;
const mae = (a, b) => {
  let sum = 0;
  for (let i = 0; i < frameBytes; i += 97) sum += Math.abs(raw[a * frameBytes + i] - raw[b * frameBytes + i]);
  return sum / Math.ceil(frameBytes / 97);
};
const n = raw.length / frameBytes;
const sizeMB = fs.statSync(outPath).size / 1048576;
console.log(JSON.stringify({
  mode, frames: FRAMES, captureSec: +captureSec.toFixed(1), encodeSec: +encodeSec.toFixed(1),
  sizeMB: +sizeMB.toFixed(2),
  mae_0_1: +mae(0, 1).toFixed(2),
  mae_mid: +mae(Math.floor(n / 2), Math.floor(n / 2) + 1).toFixed(2),
  mae_seam_last_first: +mae(n - 1, 0).toFixed(2),
}));
fs.rmSync(tmp, { recursive: true, force: true });