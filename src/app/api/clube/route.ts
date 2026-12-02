import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';

const MAX_BODY_BYTES = 1024;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10_000;
const hits = new Map<string, { count: number; reset: number }>();

function validEmail(email: string): boolean {
  if (email.length > 254 || /\s/.test(email)) return false;
  const at = email.indexOf('@');
  if (at < 1 || at !== email.lastIndexOf('@')) return false;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (local.length > 64 || domain.length > 253) return false;
  const dot = domain.lastIndexOf('.');
  return dot > 0 && dot < domain.length - 1 && !domain.includes('..');
}

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'corpo grande demais' }, { status: 413 });
  }

  let email: unknown;
  try {
    ({ email } = JSON.parse(text));
  } catch {
    return NextResponse.json({ error: 'corpo inválido' }, { status: 400 });
  }

  if (typeof email !== 'string') {
    return NextResponse.json({ error: 'e-mail inválido' }, { status: 400 });
  }
  const normalized = email.trim().toLowerCase();
  if (!validEmail(normalized)) {
    return NextResponse.json({ error: 'e-mail inválido' }, { status: 400 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const bucket = hits.get(ip);
  if (bucket && now < bucket.reset) {
    if (bucket.count >= RATE_LIMIT) {
      return NextResponse.json({ error: 'muitas tentativas' }, { status: 429 });
    }
    bucket.count += 1;
  } else {
    hits.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
  }

  const file = path.join(process.cwd(), '.data', 'clube.jsonl');
  await fs.mkdir(path.dirname(file), { recursive: true });
  let existing = '';
  try {
    existing = await fs.readFile(file, 'utf8');
  } catch {
    // first signup: file does not exist yet
  }
  if (!existing.includes(`"email":"${normalized}"`)) {
    await fs.appendFile(
      file,
      JSON.stringify({ email: normalized, at: new Date().toISOString() }) + '\n',
      'utf8'
    );
  }

  return NextResponse.json({ ok: true });
}