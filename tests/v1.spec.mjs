import fs from 'node:fs';
import { chromium } from 'playwright-core';

const EXE = 'C:/Users/Yury/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.TITK_URL || 'http://localhost:3100';
const results = [];
function check(name, cond, detail = '') {
  results.push({ name, ok: !!cond, detail });
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
}

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const consoleErrors = [];
page.on('console', (m) => {
  // hero-real.mp4 is the photoreal-surreal loop rendered from the concrete penrose plate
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
check('T2 acquire href exact', nav && nav.acquireHref === 'https://shop.thoseintheknow.com.br/?utm_source=site&utm_campaign=drop01&utm_content=nav', nav?.acquireHref);
const SPOT = 'rgb(217, 164, 65)';
check('T2 at top stroke 1 is spot', nav && nav.fills[0] === SPOT && nav.fills[1] !== SPOT, JSON.stringify(nav?.fills));

await page.evaluate(() => document.querySelector('#drop01').scrollIntoView());
await page.waitForTimeout(750);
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
    videoReady: video ? video.readyState >= 3 : false,
    fallbackVisible: fallback ? getComputedStyle(fallback).display !== 'none' && getComputedStyle(fallback).opacity !== '0' : false,
    grainPointerEvents: grain ? getComputedStyle(grain).pointerEvents : null,
  };
});
check('T3 wordmark 4 lines', JSON.stringify(hero.words) === JSON.stringify(['THOSE', 'IN', 'THE', 'KNOW']), JSON.stringify(hero.words));
check('T3 wordmark stepped indent', hero.lefts.length === 4 && hero.lefts.every((v, i) => i === 0 || v > hero.lefts[i - 1]), JSON.stringify(hero.lefts));
check('T3 video slot points to /videos/hero-real.mp4', hero.videoSrc === '/videos/hero-real.mp4', hero.videoSrc);
check('T3 fallback under video, opacity gated by readiness', hero.fallbackVisible && (hero.videoReady ? hero.videoOpacity === '1' : hero.videoOpacity === '0'), `fallback=${hero.fallbackVisible} ready=${hero.videoReady} videoOpacity=${hero.videoOpacity}`);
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
const reloadErrors = [];
p2.on('console', (m) => { if (m.type() === 'error') reloadErrors.push(m.text()); });
p2.on('pageerror', (e) => reloadErrors.push(String(e)));
await p2.reload({ waitUntil: 'domcontentloaded' });
const preloaderOnReload = await p2.evaluate(() => {
  const el = document.querySelector('[data-test="preloader"]');
  return el ? getComputedStyle(el).display !== 'none' : false;
});
check('T3 preloader skipped on reload (same session)', !preloaderOnReload);
await p2.waitForTimeout(600);
const hydrationErrors = reloadErrors.filter((t) => /hydrat/i.test(t));
check('T3 reload with intro seen: no hydration mismatch', hydrationErrors.length === 0, hydrationErrors.join(' | ').slice(0, 200));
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
check('T4 whisper line present', /só pra quem sabe/i.test(manifestoStart.quote), manifestoStart.quote);
check('T4 ends with brand name', manifestoStart.final === 'those in the know', manifestoStart.final);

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
check('T5 four piece cards', drop.count === 4, String(drop.count));
check('T5 codes TITK-01/04..04/04', JSON.stringify(drop.codes) === JSON.stringify(['TITK-01/04', 'TITK-02/04', 'TITK-03/04', 'TITK-04/04']), JSON.stringify(drop.codes));
check('T5 prices 249/249/259/259', JSON.stringify(drop.prices) === JSON.stringify(['R$ 249', 'R$ 249', 'R$ 259', 'R$ 259']), JSON.stringify(drop.prices));
check('T5 UTM per piece', JSON.stringify(drop.hrefs) === JSON.stringify([
  'https://shop.thoseintheknow.com.br/?utm_source=site&utm_campaign=drop01&utm_content=oversized-preta',
  'https://shop.thoseintheknow.com.br/?utm_source=site&utm_campaign=drop01&utm_content=oversized-claras',
  'https://shop.thoseintheknow.com.br/?utm_source=site&utm_campaign=drop01&utm_content=peruano-branca',
  'https://shop.thoseintheknow.com.br/?utm_source=site&utm_campaign=drop01&utm_content=peruano-escuras',
]), JSON.stringify(drop.hrefs));
const specPins = [
  /algodão · oversized · preta/,
  /algodão · oversized · off-white & areia/,
  /algodão peruano · regular · branca/,
  /algodão peruano · regular · preta & marinho/,
];
check('T5 material + fit + honest null specs', drop.specs.length === 4 && drop.specs.every((s, i) => specPins[i].test(s) && /—/.test(s)), JSON.stringify(drop.specs));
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
    stacked: rects.length >= 2 && rects.every((r, i) => i === 0 || r.top >= rects[i - 1].bottom - 1),
    widths: rects.map((r) => Math.round(r.width)),
  };
});
check('T5 mobile stacks 4 cards full-width', dropMobile.count === 4 && dropMobile.stacked && dropMobile.widths.every((w) => w > 300 && w <= 390), JSON.stringify(dropMobile));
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
    hasCheckout: !!f.querySelector('a[href*="shop.thoseintheknow.com.br"]'),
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

// ---- Task 8: reference-inspired effects layer ----
const cursorBase = await page.evaluate(() => ({
  cursor: !!document.querySelector('[data-test="cursor"]'),
  htmlClass: document.documentElement.classList.contains('titk-cursor'),
  scrollbar: getComputedStyle(document.documentElement).scrollbarColor,
}));
check('T8 custom cursor active on desktop', cursorBase.cursor && cursorBase.htmlClass, JSON.stringify(cursorBase));
check('T8 scrollbar owned by palette', /35, 35, 39/.test(cursorBase.scrollbar) && /11, 11, 12/.test(cursorBase.scrollbar), cursorBase.scrollbar);
await page.mouse.move(700, 400);
await page.waitForTimeout(400);
const cursorPos = await page.evaluate(() => {
  const el = document.querySelector('[data-test="cursor"]');
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
check('T8 cursor dot follows pointer', !!cursorPos && Math.abs(cursorPos.x - 700) < 8 && Math.abs(cursorPos.y - 400) < 8, JSON.stringify(cursorPos));
await page.hover('nav a:has-text("ADQUIRIR")');
await page.waitForTimeout(350);
const ringHover = await page.evaluate(() => {
  const ring = document.querySelector('[data-test="cursor-ring"]');
  if (!ring) return null;
  return { state: ring.getAttribute('data-state'), w: ring.getBoundingClientRect().width };
});
check('T8 cursor ring expands on interactive hover', !!ringHover && ringHover.state === 'hover' && ringHover.w > 40, JSON.stringify(ringHover));

const ticker = await page.evaluate(() => {
  const t = document.querySelector('[data-test="ticker"]');
  if (!t) return null;
  return { text: t.textContent, anim: getComputedStyle(t.firstElementChild).animationName };
});
check('T8 ticker carries drop copy', !!ticker && /algodão peruano/.test(ticker.text) && /R\$ 249/.test(ticker.text), (ticker?.text || '').slice(0, 80));
check('T8 ticker marquee animates on desktop', !!ticker && ticker.anim !== 'none', ticker?.anim);

await page.evaluate(() => {
  const spacer = document.querySelector('#drop01').closest('.pin-spacer') || document.querySelector('#drop01');
  window.scrollTo(0, spacer.offsetTop + spacer.offsetHeight * 0.5);
});
await page.waitForTimeout(900);
const dropState = await page.evaluate(() => {
  const counter = document.querySelector('[data-test="drop-counter"]');
  const prog = document.querySelector('[data-test="drop-progress"]');
  const vids = [...document.querySelectorAll('[data-test="drop-video"]')];
  const m = prog ? getComputedStyle(prog).transform : '';
  const scale = m && m !== 'none' ? parseFloat(m.split('(')[1]) : 0;
  return {
    counter: counter?.textContent?.trim(),
    scale,
    vidCount: vids.length,
    srcs: vids.map((v) => v.getAttribute('src')),
    preload: vids[0]?.preload,
    playing: vids.filter((v) => !v.paused).length,
    times: vids.map((v) => +v.currentTime.toFixed(2)),
  };
});
check('T8 drop counter reads piece index', /^0[1-4] \/ 04$/.test(dropState.counter || ''), dropState.counter);
check('T8 drop progress line advances', dropState.scale > 0.05, String(dropState.scale));
check('T8 four fabric videos preload none', dropState.vidCount === 4 && dropState.preload === 'none', `${dropState.vidCount} ${dropState.preload}`);
check('T8 fabric videos point to /videos/fabric-real.mp4', dropState.srcs.length === 4 && dropState.srcs.every((s) => s === '/videos/fabric-real.mp4'), JSON.stringify(dropState.srcs));
check('T8 fabric video plays in view', dropState.playing >= 1, String(dropState.playing));
check('T8 fabric loops offset per piece', dropState.times.length === 4 && Math.max(...dropState.times) - Math.min(...dropState.times) > 1.5, JSON.stringify(dropState.times));
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(900);
const pausedOut = await page.evaluate(() => [...document.querySelectorAll('[data-test="drop-video"]')].every((v) => v.paused));
check('T8 fabric videos pause out of view', pausedOut);

const poster = await page.evaluate(() => document.querySelector('[data-test="hero-video"]')?.getAttribute('poster'));
const posterStatus = poster ? (await fetch(BASE + poster)).status : 0;
check('T8 hero poster present and served', poster === '/videos/hero-real-poster.jpg' && posterStatus === 200, `${poster} ${posterStatus}`);

// fresh session: staged hero entrance + footer ignite sequence
const ctxE = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const pE = await ctxE.newPage();
await pE.goto(BASE, { waitUntil: 'domcontentloaded' });
await pE.waitForSelector('[data-test="preloader"]', { state: 'hidden', timeout: 6000 });
const earlyOpacity = await pE.evaluate(() => getComputedStyle(document.querySelector('[data-test="wordmark-line"]')).opacity);
await pE.waitForTimeout(1600);
const lateOpacity = await pE.evaluate(() => getComputedStyle(document.querySelector('[data-test="wordmark-line"]')).opacity);
check('T8 hero wordmark enters staged', parseFloat(earlyOpacity) < 0.9, earlyOpacity);
check('T8 hero wordmark settles visible', lateOpacity === '1', lateOpacity);
await pE.evaluate(() => document.querySelector('#clube').scrollIntoView());
await pE.waitForTimeout(250);
const igniteMid = await pE.evaluate(() => [...document.querySelectorAll('#clube svg rect')].filter((r) => getComputedStyle(r).fill !== 'rgb(46, 46, 51)').length);
await pE.waitForTimeout(1600);
const igniteDone = await pE.evaluate(() => [...document.querySelectorAll('#clube svg rect')].filter((r) => getComputedStyle(r).fill !== 'rgb(46, 46, 51)').length);
check('T8 footer symbol ignites in sequence', igniteMid >= 1 && igniteMid < 4, String(igniteMid));
check('T8 footer symbol fully lit', igniteDone === 4, String(igniteDone));
await ctxE.close();

const ctxT8M = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const pT8M = await ctxT8M.newPage();
await pT8M.goto(BASE, { waitUntil: 'networkidle' });
const mobileCursor = await pT8M.evaluate(() => !!document.querySelector('[data-test="cursor"]'));
check('T8 no custom cursor on touch/mobile', !mobileCursor);
const mobileCounter = await pT8M.evaluate(() => {
  const el = document.querySelector('[data-test="drop-counter"]');
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { h: r.height, w: r.width };
});
check('T8 drop counter stays one line on mobile', !!mobileCounter && mobileCounter.h < 30 && mobileCounter.w > 40, JSON.stringify(mobileCounter));
await ctxT8M.close();

// reduced motion: no video element at all
const ctxV = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const pV = await ctxV.newPage();
await pV.goto(BASE, { waitUntil: 'networkidle' });
const rmVideo = await pV.evaluate(() => !!document.querySelector('[data-test="hero-video"]'));
check('T7 reduced-motion renders no video', !rmVideo);
const rmExtra = await pV.evaluate(() => ({
  cursor: !!document.querySelector('[data-test="cursor"]'),
  tickerAnim: getComputedStyle(document.querySelector('[data-test="ticker"]').firstElementChild).animationName,
  dropVideos: document.querySelectorAll('[data-test="drop-video"]').length,
  wordmark: getComputedStyle(document.querySelector('[data-test="wordmark-line"]')).opacity,
}));
check('T8 reduced-motion: no cursor', !rmExtra.cursor);
check('T8 reduced-motion: ticker static', rmExtra.tickerAnim === 'none', rmExtra.tickerAnim);
check('T8 reduced-motion: no fabric videos', rmExtra.dropVideos === 0, String(rmExtra.dropVideos));
check('T8 reduced-motion: wordmark instant', rmExtra.wordmark === '1', rmExtra.wordmark);
await ctxV.close();

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);