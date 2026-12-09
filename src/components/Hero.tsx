'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Symbol from './Symbol';
import { useMotionMode } from '@/hooks/useMotionMode';

const WORDMARK = ['THOSE', 'IN', 'THE', 'KNOW'];

export default function Hero() {
  const [videoReady, setVideoReady] = useState(false);
  const { reduced } = useMotionMode();
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    // canplay can fire before hydration attaches onCanPlay; readyState covers that race
    if (videoRef.current && videoRef.current.readyState >= 3) setVideoReady(true);
  }, []);

  useLayoutEffect(() => {
    const lines = rootRef.current?.querySelectorAll('[data-test="wordmark-line"]');
    if (!lines || lines.length === 0) return;
    if (reduced) {
      gsap.set(lines, { opacity: 1, y: 0, filter: 'blur(0px)' });
      return;
    }
    gsap.set(lines, { opacity: 0, y: 40, filter: 'blur(8px)' });
    let tl: gsap.core.Tween | null = null;
    const start = () => {
      tl = gsap.to(lines, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      });
    };
    if (document.documentElement.dataset.intro === 'done') {
      start();
      return () => {
        tl?.kill();
      };
    }
    const mo = new MutationObserver(() => {
      if (document.documentElement.dataset.intro === 'done') {
        mo.disconnect();
        start();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-intro'] });
    return () => {
      mo.disconnect();
      tl?.kill();
    };
  }, [reduced]);

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-16"
    >
      <div data-test="hero-fallback" className="absolute inset-0" aria-hidden="true">
        <svg
          viewBox="0 0 1200 800"
          className="absolute right-[-10%] top-1/2 h-[120%] -translate-y-1/2 opacity-60"
          fill="none"
        >
          <g stroke="var(--color-borda)" strokeWidth="2">
            <path d="M600 620 L760 540 L920 620 L760 700 Z" />
            <path d="M600 540 L760 460 L920 540 L760 620 Z" />
            <path d="M600 460 L760 380 L920 460 L760 540 Z" />
            <path d="M600 380 L760 300 L920 380 L760 460 Z" />
            <path d="M600 620 L600 380 M760 700 L760 460 M920 620 L920 380" />
            <path d="M760 300 L920 220 L1080 300 L920 380" stroke="var(--color-chumbo)" />
            <path d="M440 300 L600 220 L760 300 L600 380" stroke="var(--color-chumbo)" />
          </g>
          <path
            d="M600 380 L760 300 L920 380"
            stroke="var(--color-spot)"
            strokeWidth="2"
            opacity="0.7"
          />
        </svg>
        <div className="hero-light absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/60" />
      </div>

      {!reduced && (
        <video
          ref={videoRef}
          data-test="hero-video"
          src="/videos/hero-real.mp4"
          poster="/videos/hero-real-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setVideoReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${videoReady ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 md:px-8">
        <h1 data-test="display" className="font-display font-bold uppercase leading-[0.95] tracking-[-0.02em] text-papel [font-stretch:125%]">
          {WORDMARK.map((word, i) => (
            <span
              key={word}
              data-test="wordmark-line"
              className="block text-[clamp(3.5rem,11vw,9rem)]"
              style={{ marginLeft: `${i * 0.55}em` }}
            >
              {word}
            </span>
          ))}
        </h1>
        <p data-test="mono" className="mt-8 font-mono text-xs tracking-widest text-fumaca md:text-sm">
          conceitual luxury — rio de janeiro
        </p>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <Symbol activeCount={4} className="hero-cue w-16" />
      </div>
    </section>
  );
}