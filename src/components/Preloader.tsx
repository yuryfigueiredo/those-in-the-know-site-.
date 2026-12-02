'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Symbol from './Symbol';

export default function Preloader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (document.documentElement.dataset.intro === 'done') {
      setDone(true);
      return;
    }
    const root = rootRef.current;
    if (!root) return;
    const strokes = root.querySelectorAll('rect');
    gsap.set(strokes, { scaleX: 0, transformOrigin: '0% 50%' });
    const tl = gsap.timeline({
      onComplete: () => {
        try {
          sessionStorage.setItem('titk_intro_v1', '1');
        } catch {}
        document.documentElement.dataset.intro = 'done';
        setDone(true);
      },
    });
    strokes.forEach((stroke, i) => {
      tl.to(stroke, { scaleX: 1, duration: 0.28, ease: 'power2.out' }, i * 0.35);
      tl.call(() => {
        if (counterRef.current) counterRef.current.textContent = `0${i + 1} / 04`;
      }, [], i * 0.35);
    });
    tl.to({}, { duration: 0.2 });
    return () => {
      tl.kill();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      data-test="preloader"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-void"
    >
      <Symbol activeCount={4} className="w-40 md:w-56" />
      <span
        ref={counterRef}
        className="absolute bottom-8 left-8 font-mono text-xs text-fumaca"
      >
        00 / 04
      </span>
    </div>
  );
}