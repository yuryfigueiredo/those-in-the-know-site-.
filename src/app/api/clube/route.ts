import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let email: unknown;
  try {
    ({ email } = await request.json());
  } catch {
    return NextResponse.json({ error: 'corpo inválido' }, { status: 400 });
  }

  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
    return NextResponse.json({ error: 'e-mail inválido' }, { status: 400 });
  }

  const dir = path.join(process.cwd(), '.data');
  await fs.mkdir(dir, { recursive: true });
  await fs.appendFile(
    path.join(dir, 'clube.jsonl'),
    JSON.stringify({ email: email.trim().toLowerCase(), at: new Date().toISOString() }) + '\n',
    'utf8'
  );

  return NextResponse.json({ ok: true });
}