'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MagneticButton from './MagneticButton';
import { DROP01, formatPrice } from '@/data/drop01';
import { acquireUrl } from '@/data/site';
import { useMotionMode } from '@/hooks/useMotionMode';

gsap.registerPlugin(ScrollTrigger);

export default function DropGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [horizontal, setHorizontal] = useState(false);
  const [index, setIndex] = useState(1);
  const [progress, setProgress] = useState(0);
  const { desktop, reduced } = useMotionMode();
  const animated = desktop && !reduced;

  useEffect(() => {
    if (reduced) return;
    const vids = [
      ...(sectionRef.current?.querySelectorAll<HTMLVideoElement>('[data-test="drop-video"]') ?? []),
    ];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) video.play().catch(() => {});
          else video.pause();
        }
      },
      { threshold: 0.25 },
    );
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, [reduced]);

  useLayoutEffect(() => {
    setHorizontal(animated);
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    if (!animated) {
      gsap.set(track, { clearProps: 'x' });
      return;
    }

    const distance = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setProgress(self.progress);
          setIndex(Math.min(DROP01.length, Math.floor(self.progress * DROP01.length) + 1));
        },
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [animated]);

  return (
    <section
      ref={sectionRef}
      id="drop01"
      className="overflow-hidden bg-carvao pt-16"
    >
      <div className="mx-auto max-w-7xl px-5 pt-8 md:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-widest text-spot">drop 01 — arquivo</p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-papel [font-stretch:125%] md:text-4xl">
              Quatro peças. Nada a mais.
            </h2>
          </div>
          <p data-test="drop-counter" className="shrink-0 whitespace-nowrap font-mono text-xs tracking-widest text-fumaca">
            0{index} / 0{DROP01.length}
          </p>
        </div>
        <div className="mt-4 h-px w-full bg-borda">
          <div
            data-test="drop-progress"
            className="h-px origin-left bg-spot"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>

      <div
        ref={trackRef}
        data-test="drop-track"
        className={`mx-auto flex max-w-7xl gap-10 px-5 py-8 md:px-8 ${horizontal ? 'w-max flex-row items-stretch' : 'flex-col'}`}
      >
        {DROP01.map((piece, pieceIndex) => (
          <article
            key={piece.code}
            data-test="piece-card"
            className={`group border border-borda bg-chumbo ${horizontal ? 'w-[38vw] shrink-0' : 'w-full'}`}
          >
            <div className="relative h-[34vh] min-h-[200px] overflow-hidden bg-carvao">
              <div
                className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 55% at 50% 35%, rgba(217,164,65,0.14), transparent 70%), linear-gradient(180deg, var(--color-chumbo) 0%, var(--color-carvao) 100%)',
                }}
              />
              {!reduced && (
                <video
                  data-test="drop-video"
                  src="/videos/fabric-real.mp4"
                  muted
                  loop
                  playsInline
                  preload="none"
                  onLoadedMetadata={(e) => {
                    e.currentTarget.currentTime = pieceIndex * 2;
                  }}
                  className="absolute inset-0 h-full w-full object-cover opacity-80"
                />
              )}
              <span className="absolute bottom-4 right-5 font-display text-6xl font-bold uppercase text-borda [font-stretch:125%]">
                {piece.code.split('/')[0].replace('TITK-', '')}
              </span>
              <span className="absolute left-5 top-5 font-mono text-[10px] tracking-widest text-fumaca">
                amostra em produção
              </span>
            </div>

            <div className="space-y-3 border-t border-borda p-5">
              <p data-test="piece-code" className="font-mono text-xs tracking-widest text-spot">
                {piece.code}
              </p>
              <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-papel">
                {piece.name}
              </h3>
              <p data-test="piece-specs" className="font-mono text-xs leading-relaxed text-fumaca">
                {piece.material} · {piece.fit}
                <br />
                gramatura: {piece.weightGsm ? `${piece.weightGsm} g/m²` : '—'} · fio:{' '}
                {piece.yarnTitle ?? '—'}
              </p>
              <div className="flex items-center justify-between pt-2">
                <span data-test="piece-price" className="font-display text-2xl font-bold text-papel">
                  {formatPrice(piece.priceBRL)}
                </span>
                <MagneticButton
                  href={acquireUrl(piece.utmContent)}
                  className="inline-block border border-borda px-4 py-2 font-mono text-xs tracking-widest text-papel transition-colors hover:border-spot hover:text-spot"
                >
                  ADQUIRIR ↗
                </MagneticButton>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}