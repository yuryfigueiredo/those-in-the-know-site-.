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

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);