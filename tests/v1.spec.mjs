import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Yury/pw-check/package.json');
const { chromium } = require('playwright-core');

const EXE = 'C:/Users/Yury/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.TITK_URL || 'http://localhost:3000';
const results = [];
function check(name, cond, detail = '') {
  results.push({ name, ok: !!cond, detail });
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
}

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(String(e)));

// ---- Task 1: shell renders with palette + 3 fonts ----
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
const shell = await page.evaluate(() => {
  const bg = getComputedStyle(document.body).backgroundColor;
  const disp = document.querySelector('[data-test="display"]');
  const edit = document.querySelector('[data-test="editorial"]');
  const mono = document.querySelector('[data-test="mono"]');
  return {
    bg,
    dispFont: disp ? getComputedStyle(disp).fontFamily : null,
    editFont: edit ? getComputedStyle(edit).fontFamily : null,
    monoFont: mono ? getComputedStyle(mono).fontFamily : null,
  };
});
check('T1 body background is void #0B0B0C', shell.bg === 'rgb(11, 11, 12)', shell.bg);
check('T1 display uses Archivo', /Archivo/i.test(shell.dispFont || ''), shell.dispFont);
check('T1 editorial uses Instrument Serif', /Instrument Serif/i.test(shell.editFont || ''), shell.editFont);
check('T1 mono uses IBM Plex Mono', /IBM Plex Mono/i.test(shell.monoFont || ''), shell.monoFont);
check('T1 no console errors', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 300));

// ---- Task 2: nav + symbol + magnetic button ----
const nav = await page.evaluate(() => {
  const n = document.querySelector('nav');
  if (!n) return null;
  const cs = getComputedStyle(n);
  const r = n.getBoundingClientRect();
  const rects = [...n.querySelectorAll('svg rect')];
  const acquire = [...n.querySelectorAll('a')].find((a) => /ADQUIRIR/i.test(a.textContent));
  return {
    position: cs.position,
    height: Math.round(r.height),
    rectCount: rects.length,
    fills: rects.map((x) => getComputedStyle(x).fill),
    acquireHref: acquire ? acquire.href : null,
  };
});
check('T2 nav exists', !!nav);
check('T2 nav fixed 64px', nav && nav.position === 'fixed' && nav.height === 64, `${nav?.position} ${nav?.height}px`);
check('T2 symbol has 4 strokes', nav && nav.rectCount === 4, String(nav?.rectCount));
check('T2 acquire href exact', nav && nav.acquireHref === 'https://reserva.ink/thoseintheknow?utm_source=site&utm_campaign=drop01&utm_content=nav', nav?.acquireHref);
const SPOT = 'rgb(217, 164, 65)';
check('T2 at top stroke 1 is spot', nav && nav.fills[0] === SPOT && nav.fills[1] !== SPOT, JSON.stringify(nav?.fills));

await page.evaluate(() => document.querySelector('#drop01').scrollIntoView());
await page.waitForTimeout(400);
const fillsAtDrop = await page.evaluate(() =>
  [...document.querySelectorAll('nav svg rect')].map((x) => getComputedStyle(x).fill)
);
check('T2 at drop01 stroke 3 is spot', fillsAtDrop[2] === SPOT && fillsAtDrop[0] !== SPOT, JSON.stringify(fillsAtDrop));

const magnetic = await page.evaluate(() => {
  const a = [...document.querySelectorAll('nav a')].find((x) => /ADQUIRIR/i.test(x.textContent));
  const r = a.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
await page.mouse.move(magnetic.x, magnetic.y);
await page.mouse.move(magnetic.x + 18, magnetic.y + 10, { steps: 5 });
await page.waitForTimeout(300);
const magTransform = await page.evaluate(() => {
  const a = [...document.querySelectorAll('nav a')].find((x) => /ADQUIRIR/i.test(x.textContent));
  return getComputedStyle(a).transform;
});
check('T2 magnetic button displaces on hover', magTransform !== 'none' && magTransform !== 'matrix(1, 0, 0, 1, 0, 0)', magTransform);
await page.mouse.move(10, 400);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);