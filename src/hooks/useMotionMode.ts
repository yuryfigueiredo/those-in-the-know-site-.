'use client';

import { useEffect, useState } from 'react';

export function useMotionMode() {
  const [mode, setMode] = useState({ desktop: false, reduced: false });

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMode({ desktop: mqDesktop.matches, reduced: mqReduced.matches });
    update();
    mqDesktop.addEventListener('change', update);
    mqReduced.addEventListener('change', update);
    return () => {
      mqDesktop.removeEventListener('change', update);
      mqReduced.removeEventListener('change', update);
    };
  }, []);

  return mode;
}