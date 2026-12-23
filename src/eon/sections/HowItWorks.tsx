import { useEffect, useState, type CSSProperties } from 'react';
import { ChapterHead } from '../../app/components/ChapterHead';
import { Pinned, useMediaQuery, usePrefersReducedMotion } from '../../app/components/engine';
import { CALL_STORY_STEPS as STEPS, CallStory } from '../../app/components/signature';
import type { CallStoryPart } from '../../app/components/signature/CallStory';
import { useInView } from '../../app/components/motion';

/*
 * How it works, told by scrolling: from 768px the section pins under the section menu and the scroll drives CallStory
 * through its four moments (the list → the call → the checks → written back), each step's hairline filling as it goes.
 * Native scrolling, the reader can always scroll past. On phones the steps stack, each with its own moment, which
 * plays once when it comes into view. Reduced motion: the finished state, no pinning.
 * The steps' words carry the meaning; CallStory is decorative (it has its own text alternative).
 */
const clamp = (n: number) => Math.min(1, Math.max(0, n));

function Head() {
  return (
    <ChapterHead
      num="02"
      label="How it works"
      note="Four steps"
      title="From your list to a written result."
      titleId="how-it-works-title"
    />
  );
}

/** One step's words under its dot and hairline; `fill` (0..1) is how much of the hairline is drawn. */
function Step({ index, fill, state }: { index: number; fill: number; state: 'off' | 'on' | 'done' }) {
  const step = STEPS[index];
  return (
    <div className="eon-step" data-state={state} style={{ '--fill': fill } as CSSProperties}>
      <span className="eon-step__rule" aria-hidden="true" />
      <p className="eon-step__num" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </p>
      <div>
        <h3 className="eon-step__title">{step.title}</h3>
        <p className="eon-step__line">{step.line}</p>
      </div>
    </div>
  );
}

/** The whole story at a progress: the head, the four steps and the visual. The layout follows the window (eon.css). */
function Story({ progress }: { progress: number }) {
  const at = progress * STEPS.length;
  const active = Math.min(STEPS.length - 1, Math.floor(at));
  return (
    <div className="shell eon-how">
      <div className="eon-how__head">
        <Head />
      </div>
      <ol className="eon-how__steps">
        {STEPS.map((step, i) => (
          <li key={step.title} aria-current={i === active && progress < 1 ? 'step' : undefined}>
            <Step index={i} fill={clamp(at - i)} state={progress >= 1 || i < active ? 'done' : i === active ? 'on' : 'off'} />
          </li>
        ))}
      </ol>
      <div className="eon-how__story">
        <CallStory progress={progress} />
      </div>
    </div>
  );
}

// ---- Phones ----------------------------------------------------------------------------------------------------------

/** From where to where each moment plays (in moments; the story's own cross-fades are left out), and for how long. */
const PLAY: [from: number, to: number, ms: number][] = [
  [0, 0.99, 2200],
  [1, 1.99, 3200],
  [2, 2.89, 3200],
  [3, 4, 2600],
];

/** One step on a phone: its words, then its moment, played once when it comes into view. */
function PhoneStep({ index }: { index: CallStoryPart }) {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLLIElement>({ threshold: 0.45 });
  const [from, to, ms] = PLAY[index];
  const [share, setShare] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const x = Math.min(1, (now - start) / ms);
      setShare(x);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, ms]);

  const x = reduced ? 1 : share;
  return (
    <li ref={ref}>
      <Step index={index} fill={x} state="on" />
      <CallStory part={index} progress={(from + (to - from) * x) / 4} className="mt-6" />
    </li>
  );
}

function PhoneSteps() {
  return (
    <div className="shell">
      <Head />
      <ol className="mt-10 grid gap-14">
        {STEPS.map((step, i) => (
          <PhoneStep key={step.title} index={i as CallStoryPart} />
        ))}
      </ol>
    </div>
  );
}

export function HowItWorks() {
  const wide = useMediaQuery('(min-width: 768px)');
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="eon-sec eon-how-sec">
      <Pinned steps={4} stackedBelow={768} stacked={wide ? <Story progress={1} /> : <PhoneSteps />}>
        {(p) => <Story progress={p} />}
      </Pinned>
    </section>
  );
}
