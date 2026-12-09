'use client';

import { useEffect, useRef, useState } from 'react';
import Symbol from './Symbol';
import { CHECKOUT_URL, INSTAGRAM_URL } from '@/data/site';
import { useMotionMode } from '@/hooks/useMotionMode';

function useRioClock(): string {
  const [time, setTime] = useState('--:--:--');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function Footer() {
  const time = useRioClock();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'erro'; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [lit, setLit] = useState(0);
  const footerRef = useRef<HTMLElement>(null);
  const { reduced } = useMotionMode();

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    if (reduced) {
      setLit(4);
      return;
    }
    let step = 0;
    let id: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        id = setInterval(() => {
          step += 1;
          setLit(step);
          if (step >= 4) clearInterval(id);
        }, 220);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (id) clearInterval(id);
    };
  }, [reduced]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/clube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setFeedback({ kind: 'ok', text: 'bem-vindo ao clube.' });
        setEmail('');
      } else {
        setFeedback({ kind: 'erro', text: 'e-mail inválido. confere e tenta de novo.' });
      }
    } catch {
      setFeedback({ kind: 'erro', text: 'não deu pra enviar agora. tenta de novo.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <footer ref={footerRef} id="clube" className="border-t border-borda bg-void pt-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Symbol activeCount={lit} className="mx-auto w-full max-w-2xl opacity-90" />

        <div className="mx-auto mt-16 max-w-xl text-center">
          <p className="font-mono text-sm text-papel">
            entra pro clube. sem spam. só drop.
          </p>
          <form onSubmit={submit} className="mt-6 flex gap-3">
            <input
              data-test="clube-email"
              type="text"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu e-mail"
              aria-label="seu e-mail"
              aria-invalid={feedback?.kind === 'erro'}
              aria-describedby="clube-feedback"
              className="w-full border border-borda bg-carvao px-4 py-3 font-mono text-sm text-papel placeholder:text-fumaca focus:border-spot focus:outline-none"
            />
            <button
              data-test="clube-submit"
              type="submit"
              disabled={sending}
              className="shrink-0 border border-borda px-6 py-3 font-mono text-xs tracking-widest text-papel transition-colors hover:border-spot hover:text-spot disabled:opacity-50"
            >
              ENTRAR
            </button>
          </form>
          <p
            id="clube-feedback"
            data-test="clube-feedback"
            role="status"
            aria-live="polite"
            className={`mt-4 font-mono text-xs ${feedback ? (feedback.kind === 'ok' ? 'text-sucesso' : 'text-erro') : ''}`}
          >
            {feedback?.text ?? ''}
          </p>
        </div>

        <div className="mt-20 flex flex-col items-center justify-between gap-6 border-t border-borda py-8 font-mono text-xs text-fumaca md:flex-row">
          <span>
            RIO DE JANEIRO — <span data-test="rio-clock">{time}</span>
          </span>
          <div className="flex gap-8">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-osso">
              instagram ↗
            </a>
            <a href={CHECKOUT_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-osso">
              checkout ↗
            </a>
          </div>
          <span className="text-[10px]">checkout e entregas pela Reserva INK</span>
        </div>
      </div>
    </footer>
  );
}