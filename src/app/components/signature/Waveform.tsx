/*
 * Waveform: the voice waveform (canvas): mirrored bars that move with speech.
 * FIXED API:
 *   <Waveform speaker="eon" className="h-12 w-full" />
 *   speaker: 'eon' (the accent) | 'other' (the confirmed blue, light) | 'idle' (a low breathing line).
 *   Default 'idle'. A change of speaker blends colour and height smoothly (~300ms).
 * Look: 3px bars, 3px apart, in the accent or the confirmed blue of the ground it sits on (a white card or graphite).
 * Sizing: fills its box; give it a height (default h-12) and a width. Decorative: aria-hidden.
 * Reduced motion: a still frame (bars at rest for a speaker, a flat line when idle).
 *
 * WaveCanvas (internal) also takes `at` (seconds): a still frame at that time, for scroll-driven scenes (CallStory).
 */
import { useEffect, useRef } from 'react';
import { useCanvas, type Palette } from '@/app/components/engine';
import { mix } from './shared';

export type WaveformProps = {
  className?: string;
  speaker?: 'eon' | 'other' | 'idle';
};

type Speaker = NonNullable<WaveformProps['speaker']>;

/** Draw the wave at time t with amplitude amp (0 idle → 1 speaking) and colour weight m (0 Eon → 1 other). */
export function drawWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  px: number,
  t: number,
  amp: number,
  m: number,
  p: Palette,
) {
  const mid = h / 2;
  const half = Math.max(2, mid - 1);
  const bw = 3;
  const pitch = bw * 2;
  const n = Math.max(8, Math.floor(w / pitch));
  const x0 = (w - n * pitch + (pitch - bw)) / 2;
  const tone = mix(p.inkFaint, mix(p.accent, p.okBright, m), Math.min(1, amp * 1.6));

  // Speech: a syllable envelope over a travelling texture, bell-windowed so the ends taper.
  const syll = 0.62 + 0.38 * Math.abs(Math.sin(t * 4.7 + Math.sin(t * 1.3) * 2.2));
  const phrase = 0.82 + 0.18 * Math.sin(t * 0.85 + 1.1);
  ctx.fillStyle = tone;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const win = Math.pow(Math.sin(Math.PI * u), 0.6);
    const tex = Math.min(
      1,
      Math.abs(Math.sin(i * 1.9 + t * 4.1) * 0.62 + Math.sin(i * 0.77 - t * 6.4) * 0.34 + Math.sin(i * 3.3 + t * 1.2) * 0.34),
    );
    const speech = amp * win * syll * phrase * (0.18 + 0.82 * tex) * half;
    const rest = (1 - amp) * (1.6 + 0.55 * Math.sin(t * 1.7 - i * 0.24));
    const hh = Math.max(1.5, speech + rest);
    const x = Math.round((x0 + i * pitch) / px) * px;
    if (ctx.roundRect) ctx.roundRect(x, mid - hh, bw, hh * 2, bw / 2);
    else ctx.rect(x, mid - hh, bw, hh * 2);
  }
  ctx.fill();
}

export function WaveCanvas({ speaker = 'idle', at }: { speaker?: Speaker; at?: number }) {
  const target = useRef<Speaker>(speaker);
  target.current = speaker;
  const s = useRef({ amp: speaker === 'idle' ? 0 : 1, m: speaker === 'other' ? 1 : 0 });
  const still = at !== undefined;

  const { ref, invalidate } = useCanvas(
    ({ ctx, width, height, px, time, dt, reduced, palette }) => {
      const sp = target.current;
      const ta = sp === 'idle' ? 0 : 1;
      const tm = sp === 'other' ? 1 : sp === 'eon' ? 0 : s.current.m;
      if (reduced || still || !dt) {
        s.current = { amp: ta, m: tm };
      } else {
        const k = 1 - Math.exp(-dt * 9);
        s.current.amp += (ta - s.current.amp) * k;
        s.current.m += (tm - s.current.m) * k;
      }
      drawWave(ctx, width, height, px, still ? (at as number) : reduced ? 2.4 : time, s.current.amp, s.current.m, palette);
    },
    { animate: !still },
  );

  useEffect(() => {
    if (still) invalidate();
  }, [still, at, speaker, invalidate]);

  return <canvas ref={ref} className="canvas-fill" aria-hidden="true" />;
}

export function Waveform({ className = '', speaker = 'idle' }: WaveformProps) {
  const h = /(^|\s)(h-|size-)/.test(className) ? '' : 'h-12';
  return (
    <div aria-hidden="true" className={`relative block w-full ${h} ${className}`}>
      <WaveCanvas speaker={speaker} />
    </div>
  );
}
