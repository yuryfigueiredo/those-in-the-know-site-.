import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('C:/Users/Yury/pw-check/package.json');
const { chromium } = require('playwright-core');

const EXE = 'C:/Users/Yury/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.TITK_URL || 'http://localhost:3000';
const OUT = 'docs/v1-frames';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: EXE });

async function shoot(width, height, tag, mobile) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    ...(mobile ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}),
  });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-test="preloader"]', { state: 'hidden', timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${tag}-1-hero.png` });

  await page.evaluate(() => {
    const heroH = document.querySelector('#hero').offsetHeight;
    window.scrollTo(0, heroH + window.innerHeight * 1.1);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${tag}-2-manifesto.png` });

  await page.evaluate(() => {
    const spacer = document.querySelector('#drop01').closest('.pin-spacer') || document.querySelector('#drop01');
    window.scrollTo(0, spacer.offsetTop + 10);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${tag}-3-drop.png` });

  await page.evaluate(() => document.querySelector('#clube').scrollIntoView());
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${tag}-4-clube.png` });
  await ctx.close();
}

await shoot(1440, 900, 'desktop', false);
await shoot(390, 844, 'mobile', true);
await browser.close();
console.log('frames saved to ' + OUT);