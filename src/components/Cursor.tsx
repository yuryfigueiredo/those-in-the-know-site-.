'use client';

import { useEffect, useRef, useState } from 'react';
import { useMotionMode } from '@/hooks/useMotionMode';

export default function Cursor() {
  const { desktop, reduced } = useMotionMode();
  const [fine, setFine] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const active = desktop && !reduced && fine;

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!active) return;
    document.documentElement.classList.add('titk-cursor');
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const hot = (e.target as Element).closest('a, button, input, [data-cursor]');
      dotRef.current?.setAttribute('data-state', hot ? 'hover' : 'idle');
      ringRef.current?.setAttribute('data-state', hot ? 'hover' : 'idle');
    };
    const loop = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move);
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove('titk-cursor');
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, [active]);

  if (!active) return null;
  return (
    <>
      <div ref={dotRef} data-test="cursor" data-state="idle" className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} data-test="cursor-ring" data-state="idle" className="cursor-ring" aria-hidden="true" />
    </>
  );
}