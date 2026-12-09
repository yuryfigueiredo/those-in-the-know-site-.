import { gzipSync } from 'node:zlib';

const BASE = process.env.TITK_URL || 'http://localhost:3100';
const html = await (await fetch(BASE)).text();
const tags = [...html.matchAll(/<script[^>]*src="([^"]+)"[^>]*>/g)].filter((m) => !/noModule/.test(m[0]));
let raw = 0;
let gz = 0;
for (const m of tags) {
  const buf = Buffer.from(await (await fetch(BASE + m[1])).arrayBuffer());
  raw += buf.length;
  gz += gzipSync(buf).length;
}
console.log(JSON.stringify({ scripts: tags.length, rawKB: +(raw / 1024).toFixed(1), gzKB: +(gz / 1024).toFixed(1) }));