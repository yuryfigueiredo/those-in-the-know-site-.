'use client';

import { useEffect, useState } from 'react';

export default function useSectionActivity(ids: string[]): number {
  const [active, setActive] = useState(1);

  useEffect(() => {
    const update = () => {
      const mid = window.innerHeight * 0.5;
      let current = 0;
      ids.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= mid) current = i;
      });
      setActive(current + 1);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);

  return active;
}