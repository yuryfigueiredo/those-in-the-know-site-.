'use client';

import { useEffect, useRef, useState } from 'react';

interface AudioNodes {
  ctx: AudioContext;
  master: GainNode;
  oscillators: OscillatorNode[];
}

export default function SoundToggle() {
  const [on, setOn] = useState(false);
  const nodesRef = useRef<AudioNodes | null>(null);

  useEffect(() => {
    return () => {
      if (nodesRef.current) {
        nodesRef.current.oscillators.forEach((o) => {
          try {
            o.stop();
          } catch {}
        });
        nodesRef.current.ctx.close().catch(() => {});
        nodesRef.current = null;
      }
    };
  }, []);

  const startAmbient = () => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!nodesRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);

      filter.connect(master);
      master.connect(ctx.destination);

      // Warm minimal D-minor ambient pad (D2, A2, F3)
      const freqs = [73.42, 110.0, 174.61];
      const oscillators = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.detune.setValueAtTime(idx === 1 ? -4 : idx === 2 ? 4 : 0, ctx.currentTime);
        oscGain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.12, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      nodesRef.current = { ctx, master, oscillators };
    }

    const { ctx, master } = nodesRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 1.2);
  };

  const stopAmbient = () => {
    const nodes = nodesRef.current;
    if (!nodes) return;
    const { ctx, master } = nodes;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
  };

  const toggle = () => {
    if (on) {
      stopAmbient();
      setOn(false);
    } else {
      startAmbient();
      setOn(true);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Desativar som ambiente' : 'Ativar som ambiente'}
      className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-fumaca transition-colors hover:text-osso"
    >
      <span
        className={`h-1.5 w-1.5 rounded-full transition-colors ${
          on ? 'bg-spot' : 'bg-borda'
        }`}
      />
      <span>SOUND: {on ? 'ON' : 'OFF'}</span>
    </button>
  );
}
