'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionMode } from '@/hooks/useMotionMode';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  const { desktop, reduced } = useMotionMode();

  useEffect(() => {
    if (!desktop || reduced) return;

    const lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, [desktop, reduced]);

  return null;
}