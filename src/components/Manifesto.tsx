'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionMode } from '@/hooks/useMotionMode';

gsap.registerPlugin(ScrollTrigger);

const LINES = [
  'a gente não faz roupa pra todo mundo.',
  'faz pra quem entende o silêncio de uma peça bem cortada.',
  'algodão peruano. caimento oversized. sem logo gritando.',
  'quem veste se coloca no topo —',
  'não por dono da verdade:',
  'por saber que não é.',
  'desce a escada — e sobe cada vez mais.',
];

export default function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const { desktop, reduced } = useMotionMode();
  const animated = desktop && !reduced;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const lines = section.querySelectorAll('[data-test="manifesto-line"]');
    const quote = section.querySelector('[data-test="manifesto-quote"]');
    const final = section.querySelector('[data-test="manifesto-final"]');

    if (!animated) {
      gsap.set([lines, quote, final], { opacity: 1, filter: 'blur(0px)', y: 0 });
      gsap.set(section, { clearProps: 'backgroundColor' });
      return;
    }

    gsap.set(lines, { opacity: 0.08, filter: 'blur(6px)', y: 24 });
    gsap.set([quote, final], { opacity: 0, y: 20 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=160%',
        pin: true,
        scrub: 0.5,
      },
    });
    lines.forEach((line, i) => {
      tl.to(line, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1 }, i * 0.9);
    });
    tl.to(section, { backgroundColor: '#232327', duration: 2 }, 0);
    tl.to(quote, { opacity: 1, y: 0, duration: 1 }, '>-0.3');
    tl.to(final, { opacity: 1, y: 0, duration: 0.8 }, '>-0.1');
    tl.to({}, { duration: 0.6 });

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [animated]);

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="flex min-h-screen flex-col items-center justify-center bg-void px-5 pt-16"
    >
      <div className="mx-auto max-w-3xl space-y-5 text-center">
        {LINES.map((line) => (
          <p
            key={line}
            data-test="manifesto-line"
            className="font-display text-xl font-semibold uppercase leading-snug tracking-tight text-papel md:text-3xl"
          >
            {line}
          </p>
        ))}
        <p
          data-test="manifesto-quote"
          className="pt-6 font-editorial text-2xl italic text-spot md:text-3xl"
        >
          só pra quem sabe...
        </p>
        <p
          data-test="manifesto-final"
          className="pt-8 font-display text-lg font-bold uppercase tracking-tight text-papel [font-stretch:125%] md:text-xl"
        >
          those in the know
        </p>
      </div>
    </section>
  );
}