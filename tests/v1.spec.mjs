import { createRequire } from 'node:module';
import fs from 'node:fs';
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
page.on('console', (m) => {
  // hero.mp4 404 is expected until the real Veo loop is uploaded to public/videos/
  const loc = m.location()?.url || '';
  if (m.type() === 'error' && !m.text().includes('hero.mp4') && !loc.includes('hero.mp4')) consoleErrors.push(m.text());
});
page.on('pageerror', (e) => consoleErrors.push(String(e)));

// ---- Task 1: shell renders with palette + 3 fonts ----
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForSelector('[data-test="preloader"]', { state: 'hidden', timeout: 6000 }).catch(() => {});
const shell = await page.evaluate(() => {
  const bg = getComputedStyle(document.body).backgroundColor;
  const disp = document.querySelector('[data-test="display"]');
  const edit = document.querySelector('[data-test="manifesto-quote"]');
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

// ---- Task 3: preloader + hero ----
const hero = await page.evaluate(() => {
  const lines = [...document.querySelectorAll('[data-test="wordmark-line"]')];
  const video = document.querySelector('[data-test="hero-video"]');
  const fallback = document.querySelector('[data-test="hero-fallback"]');
  const grain = document.querySelector('[data-test="grain"]');
  return {
    words: lines.map((l) => l.textContent.trim()),
    lefts: lines.map((l) => Math.round(l.getBoundingClientRect().left)),
    videoSrc: video ? video.getAttribute('src') : null,
    videoOpacity: video ? getComputedStyle(video).opacity : null,
    fallbackVisible: fallback ? getComputedStyle(fallback).display !== 'none' && getComputedStyle(fallback).opacity !== '0' : false,
    grainPointerEvents: grain ? getComputedStyle(grain).pointerEvents : null,
  };
});
check('T3 wordmark 4 lines', JSON.stringify(hero.words) === JSON.stringify(['THOSE', 'IN', 'THE', 'KNOW']), JSON.stringify(hero.words));
check('T3 wordmark stepped indent', hero.lefts.length === 4 && hero.lefts.every((v, i) => i === 0 || v > hero.lefts[i - 1]), JSON.stringify(hero.lefts));
check('T3 video slot points to /videos/hero.mp4', hero.videoSrc === '/videos/hero.mp4', hero.videoSrc);
check('T3 missing video keeps elegant fallback visible', hero.fallbackVisible && hero.videoOpacity === '0', `fallback=${hero.fallbackVisible} videoOpacity=${hero.videoOpacity}`);
check('T3 grain overlay is pointer-transparent', hero.grainPointerEvents === 'none', hero.grainPointerEvents);

// fresh session: preloader shows, finishes <= 1.8s, sets sessionStorage
const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const p2 = await ctx2.newPage();
await p2.goto(BASE, { waitUntil: 'domcontentloaded' });
const preloaderEarly = await p2.evaluate(() => {
  const el = document.querySelector('[data-test="preloader"]');
  return el ? getComputedStyle(el).display !== 'none' : false;
});
check('T3 preloader visible on first visit', preloaderEarly);
await p2.waitForSelector('[data-test="preloader"]', { state: 'hidden', timeout: 2500 });
const introKey = await p2.evaluate(() => sessionStorage.getItem('titk_intro_v1'));
check('T3 preloader finishes <= 2.5s and marks session', !!introKey, introKey);
await p2.reload({ waitUntil: 'domcontentloaded' });
const preloaderOnReload = await p2.evaluate(() => {
  const el = document.querySelector('[data-test="preloader"]');
  return el ? getComputedStyle(el).display !== 'none' : false;
});
check('T3 preloader skipped on reload (same session)', !preloaderOnReload);
await ctx2.close();

// reduced motion: no preloader, content readable
const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const p3 = await ctx3.newPage();
await p3.goto(BASE, { waitUntil: 'domcontentloaded' });
const rm = await p3.evaluate(() => {
  const el = document.querySelector('[data-test="preloader"]');
  return { preloaderHidden: !el || getComputedStyle(el).display === 'none' };
});
check('T3 reduced-motion hides preloader', rm.preloaderHidden);
await ctx3.close();

// ---- Task 4: Lenis + manifesto ----
const lenisDesktop = await page.evaluate(() => document.documentElement.classList.contains('lenis'));
check('T4 Lenis active on desktop', lenisDesktop);

await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(400);
const manifestoStart = await page.evaluate(() => {
  const lines = [...document.querySelectorAll('[data-test="manifesto-line"]')];
  return {
    count: lines.length,
    opacities: lines.map((l) => Number(getComputedStyle(l).opacity)),
    quote: document.querySelector('[data-test="manifesto-quote"]')?.textContent || '',
    final: document.querySelector('[data-test="manifesto-final"]')?.textContent.trim() || '',
  };
});
check('T4 manifesto has >= 5 lines', manifestoStart.count >= 5, String(manifestoStart.count));
check('T4 later lines hidden before reveal', manifestoStart.opacities.length >= 5 && manifestoStart.opacities[4] < 0.5, JSON.stringify(manifestoStart.opacities));
check('T4 Sócrates quote present', /só sei que nada sei/i.test(manifestoStart.quote), manifestoStart.quote);
check('T4 ends with if you know, you know.', manifestoStart.final === 'if you know, you know.', manifestoStart.final);

await page.evaluate(() => {
  // pinned section becomes fixed (offsetTop 0); use unpinned hero height as anchor
  const heroH = document.querySelector('#hero').offsetHeight;
  window.scrollTo(0, heroH + window.innerHeight * 1.2);
});
await page.waitForTimeout(900);
const manifestoMid = await page.evaluate(() =>
  [...document.querySelectorAll('[data-test="manifesto-line"]')].map((l) => Number(getComputedStyle(l).opacity))
);
check('T4 scroll reveals later lines', manifestoMid[4] > manifestoStart.opacities[4], JSON.stringify(manifestoMid));

// mobile: no Lenis, all lines readable
const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const pM = await ctxM.newPage();
await pM.goto(BASE, { waitUntil: 'networkidle' });
await pM.waitForSelector('[data-test="preloader"]', { state: 'hidden', timeout: 6000 }).catch(() => {});
const mobile = await pM.evaluate(() => {
  document.querySelector('#manifesto').scrollIntoView();
  return { lenis: document.documentElement.classList.contains('lenis') };
});
await pM.waitForTimeout(600);
const mobileOpacities = await pM.evaluate(() =>
  [...document.querySelectorAll('[data-test="manifesto-line"]')].map((l) => Number(getComputedStyle(l).opacity))
);
check('T4 mobile has no Lenis', !mobile.lenis);
check('T4 mobile lines all readable', mobileOpacities.every((o) => o > 0.9), JSON.stringify(mobileOpacities));

// reduced motion: everything readable immediately
const ctxR = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const pR = await ctxR.newPage();
await pR.goto(BASE, { waitUntil: 'networkidle' });
const rmLines = await pR.evaluate(() => ({
  lenis: document.documentElement.classList.contains('lenis'),
  opacities: [...document.querySelectorAll('[data-test="manifesto-line"]')].map((l) => Number(getComputedStyle(l).opacity)),
}));
check('T4 reduced-motion: no Lenis, lines readable', !rmLines.lenis && rmLines.opacities.every((o) => o > 0.9), JSON.stringify(rmLines));
await ctxR.close();

// ---- Task 5: drop 01 gallery ----
const drop = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('[data-test="piece-card"]')];
  return {
    count: cards.length,
    codes: cards.map((c) => c.querySelector('[data-test="piece-code"]')?.textContent.trim()),
    prices: cards.map((c) => c.querySelector('[data-test="piece-price"]')?.textContent.trim()),
    hrefs: cards.map((c) => [...c.querySelectorAll('a')].find((a) => /ADQUIRIR/i.test(a.textContent))?.href),
    specs: cards.map((c) => c.querySelector('[data-test="piece-specs"]')?.textContent || ''),
    trackFlex: (() => { const t = document.querySelector('[data-test="drop-track"]'); return t ? getComputedStyle(t).flexDirection : null; })(),
    pinned: !!document.querySelector('#drop01')?.closest('.pin-spacer') || !!document.querySelector('.pin-spacer #drop01'),
  };
});
check('T5 three piece cards', drop.count === 3, String(drop.count));
check('T5 codes TITK-01/03..03/03', JSON.stringify(drop.codes) === JSON.stringify(['TITK-01/03', 'TITK-02/03', 'TITK-03/03']), JSON.stringify(drop.codes));
check('T5 price R$ 249 on all', drop.prices.every((p) => p === 'R$ 249'), JSON.stringify(drop.prices));
check('T5 UTM per piece', JSON.stringify(drop.hrefs) === JSON.stringify([
  'https://reserva.ink/thoseintheknow?utm_source=site&utm_campaign=drop01&utm_content=peca01',
  'https://reserva.ink/thoseintheknow?utm_source=site&utm_campaign=drop01&utm_content=peca02',
  'https://reserva.ink/thoseintheknow?utm_source=site&utm_campaign=drop01&utm_content=peca03',
]), JSON.stringify(drop.hrefs));
check('T5 material + fit + honest null specs', drop.specs.every((s) => /algodão peruano/.test(s) && /oversized/.test(s) && /—/.test(s)), JSON.stringify(drop.specs));
check('T5 desktop track is horizontal and pinned', drop.trackFlex === 'row' && drop.pinned, `${drop.trackFlex} pinned=${drop.pinned}`);

await page.evaluate(() => {
  const heroH = document.querySelector('#hero').offsetHeight;
  const spacer = document.querySelector('#drop01').closest('.pin-spacer') || document.querySelector('#drop01');
  window.scrollTo(0, spacer.offsetTop + window.innerHeight * 0.8);
});
await page.waitForTimeout(900);
const trackX = await page.evaluate(() => {
  const t = document.querySelector('[data-test="drop-track"]');
  const m = getComputedStyle(t).transform;
  return m === 'none' ? 0 : Number(m.match(/matrix\(([^)]+)\)/)?.[1].split(',')[4] || 0);
});
check('T5 horizontal scroll moves track', trackX < -50, String(trackX));
const plaqueReach = await page.evaluate(() => {
  const section = document.querySelector('#drop01');
  const spacer = section.closest('.pin-spacer');
  window.scrollTo(0, spacer.offsetTop + 100);
  return null;
});
await page.waitForTimeout(1500);
const plaqueReach2 = await page.evaluate(() => {
  const section = document.querySelector('#drop01');
  const card = document.querySelector('[data-test="piece-card"]');
  const btn = [...card.querySelectorAll('a')].find((a) => /ADQUIRIR/i.test(a.textContent));
  return {
    vh: window.innerHeight,
    pinned: getComputedStyle(section).position === 'fixed',
    btnBottom: Math.round(btn.getBoundingClientRect().bottom),
  };
});
check('T5 plaque + acquire reachable inside pinned viewport', plaqueReach2.pinned && plaqueReach2.btnBottom <= plaqueReach2.vh, JSON.stringify(plaqueReach2));

const dropMobile = await pM.evaluate(() => {
  const cards = [...document.querySelectorAll('[data-test="piece-card"]')];
  const rects = cards.map((c) => c.getBoundingClientRect());
  return {
    count: cards.length,
    stacked: rects.length === 3 && rects[1].top >= rects[0].bottom - 1 && rects[2].top >= rects[1].bottom - 1,
    widths: rects.map((r) => Math.round(r.width)),
  };
});
check('T5 mobile stacks 3 cards full-width', dropMobile.count === 3 && dropMobile.stacked && dropMobile.widths.every((w) => w > 300 && w <= 390), JSON.stringify(dropMobile));
await ctxM.close();

// ---- Task 6: footer + clube ----
await page.evaluate(() => document.querySelector('#clube').scrollIntoView());
await page.waitForTimeout(600);
const footer = await page.evaluate(() => {
  const f = document.querySelector('#clube');
  const symbol = f.querySelector('svg');
  const clock = f.querySelector('[data-test="rio-clock"]');
  return {
    symbolWidth: symbol ? Math.round(symbol.getBoundingClientRect().width) : 0,
    copy: f.textContent.includes('entra pro clube. sem spam. só drop.'),
    clockText: clock ? clock.textContent.trim() : null,
    hasInstagram: !!f.querySelector('a[href*="instagram.com"]'),
    hasCheckout: !!f.querySelector('a[href*="reserva.ink"]'),
  };
});
check('T6 footer symbol large scale', footer.symbolWidth > 300, String(footer.symbolWidth));
check('T6 club copy exact', footer.copy);
check('T6 Rio clock format HH:MM:SS', /^\d{2}:\d{2}:\d{2}$/.test(footer.clockText || ''), footer.clockText);
check('T6 instagram + checkout links', footer.hasInstagram && footer.hasCheckout);
await page.waitForTimeout(1200);
const clockLater = await page.evaluate(() => document.querySelector('[data-test="rio-clock"]').textContent.trim());
check('T6 clock ticks', clockLater !== footer.clockText, `${footer.clockText} → ${clockLater}`);

await page.fill('[data-test="clube-email"]', 'nao-e-email');
await page.click('[data-test="clube-submit"]');
await page.waitForSelector('[data-test="clube-feedback"]', { timeout: 5000 });
const invalid = await page.evaluate(() => {
  const el = document.querySelector('[data-test="clube-feedback"]');
  return { text: el.textContent.trim(), color: getComputedStyle(el).color };
});
check('T6 invalid email shows error in #E05252', invalid.color === 'rgb(224, 82, 82)' && invalid.text.length > 0, JSON.stringify(invalid));

await page.fill('[data-test="clube-email"]', 'teste@exemplo.com');
await page.click('[data-test="clube-submit"]');
await page.waitForFunction(() => {
  const el = document.querySelector('[data-test="clube-feedback"]');
  return el && getComputedStyle(el).color === 'rgb(87, 178, 110)';
}, { timeout: 5000 });
const valid = await page.evaluate(() => document.querySelector('[data-test="clube-feedback"]').textContent.trim());
check('T6 valid email shows success in #57B26E', valid.length > 0, valid);
const jsonl = fs.readFileSync('.data/clube.jsonl', 'utf8');
check('T6 email persisted to .data/clube.jsonl', jsonl.includes('teste@exemplo.com'), jsonl.trim().split('\n').pop());

// ---- Task 7: review fixes ----
const videoAutoplay = await page.evaluate(() => {
  const v = document.querySelector('[data-test="hero-video"]');
  return v ? v.autoplay : null;
});
check('T7 hero video has autoplay', videoAutoplay === true, String(videoAutoplay));

await page.fill('[data-test="clube-email"]', 'sem-arroba');
await page.click('[data-test="clube-submit"]');
await page.waitForTimeout(600);
const a11y = await page.evaluate(() => {
  const input = document.querySelector('[data-test="clube-email"]');
  const fb = document.querySelector('[data-test="clube-feedback"]');
  return {
    ariaInvalid: input.getAttribute('aria-invalid'),
    describedby: input.getAttribute('aria-describedby'),
    fbRole: fb ? fb.getAttribute('role') : null,
    fbLive: fb ? fb.getAttribute('aria-live') : null,
  };
});
check('T7 form feedback announced (role=status aria-live)', a11y.fbRole === 'status' && a11y.fbLive === 'polite', JSON.stringify(a11y));
check('T7 input aria-invalid + describedby on error', a11y.ariaInvalid === 'true' && a11y.describedby === 'clube-feedback', JSON.stringify(a11y));

// API hardening (direct fetch)
const oversize = await fetch(BASE + '/api/clube', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'x'.repeat(20000) + '@e.com' }) });
check('T7 oversize payload rejected', oversize.status === 400 || oversize.status === 413, String(oversize.status));
const longLocal = await fetch(BASE + '/api/clube', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'a'.repeat(300) + '@exemplo.com' }) });
check('T7 overlong email rejected', longLocal.status === 400, String(longLocal.status));
const dedupEmail = `dedup-${Date.now()}@exemplo.com`;
await fetch(BASE + '/api/clube', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: dedupEmail }) });
await fetch(BASE + '/api/clube', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: dedupEmail }) });
const dedupCount = fs.readFileSync('.data/clube.jsonl', 'utf8').split('\n').filter((l) => l.includes(dedupEmail)).length;
check('T7 duplicate email stored once', dedupCount === 1, String(dedupCount));
let got429 = false;
for (let i = 0; i < 8; i++) {
  const r = await fetch(BASE + '/api/clube', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: `rl${i}-${Date.now()}@exemplo.com` }) });
  if (r.status === 429) { got429 = true; break; }
}
check('T7 rate limit kicks in', got429);

// resize across breakpoint reconfigures motion
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(800);
const afterShrink = await page.evaluate(() => ({
  lenis: document.documentElement.classList.contains('lenis'),
  track: getComputedStyle(document.querySelector('[data-test="drop-track"]')).flexDirection,
}));
check('T7 resize to mobile disables Lenis + stacks gallery', !afterShrink.lenis && afterShrink.track === 'column', JSON.stringify(afterShrink));
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(800);
const afterGrow = await page.evaluate(() => ({
  lenis: document.documentElement.classList.contains('lenis'),
  track: getComputedStyle(document.querySelector('[data-test="drop-track"]')).flexDirection,
}));
check('T7 resize to desktop re-enables Lenis + horizontal', afterGrow.lenis && afterGrow.track === 'row', JSON.stringify(afterGrow));

// reduced motion: no video element at all
const ctxV = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const pV = await ctxV.newPage();
await pV.goto(BASE, { waitUntil: 'networkidle' });
const rmVideo = await pV.evaluate(() => !!document.querySelector('[data-test="hero-video"]'));
check('T7 reduced-motion renders no video', !rmVideo);
await ctxV.close();

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);