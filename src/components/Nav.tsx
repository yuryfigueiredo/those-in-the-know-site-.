'use client';

import Symbol from './Symbol';
import MagneticButton from './MagneticButton';
import SoundToggle from './SoundToggle';
import useSectionActivity from '@/hooks/useSectionActivity';
import { acquireUrl } from '@/data/site';

const SECTION_IDS = ['hero', 'manifesto', 'drop01', 'clube'];

const LINKS = [
  { href: '#manifesto', label: 'manifesto' },
  { href: '#drop01', label: 'drop 01' },
  { href: '#clube', label: 'clube' },
];

export default function Nav() {
  const active = useSectionActivity(SECTION_IDS);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 h-16 border-b border-borda bg-void/80 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#hero" aria-label="Those in the Know — início" className="block w-12">
          <Symbol activeCount={active} className="w-full" />
        </a>
        <div className="hidden items-center gap-8 font-mono text-xs text-fumaca sm:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-osso">
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-5">
          <SoundToggle />
          <MagneticButton
            href={acquireUrl('nav')}
            className="inline-block border border-borda px-4 py-2 font-mono text-xs tracking-widest text-papel transition-colors hover:border-spot hover:text-spot"
          >
            ADQUIRIR ↗
          </MagneticButton>
        </div>
      </div>
    </nav>
  );
}