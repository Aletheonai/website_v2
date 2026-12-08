import type { CSSProperties } from 'react';
import { Pinned } from '../../app/components/engine';
import { CallStory } from '../../app/components/signature';
// Not re-exported from the signature index (yet): imported from its file.
import { CALL_STORY_STEPS } from '../../app/components/signature/CallStory';

/*
 * How it works, told by scrolling: the section pins and the scroll drives CallStory through its four moments (the list
 * → the call → the checks → written back), the matching step lit on a progress rail beside it. Native scrolling, the
 * reader can always scroll past. Below 1024px and with reduced motion: the steps beside CallStory's composed final frame.
 * The steps' words carry the meaning; CallStory is decorative (it has its own text alternative).
 */
/** The four moments' words, from CallStory itself, so the text and the visual never drift apart. */
const STEPS = CALL_STORY_STEPS;

const TITLE = 'From your list to a written result.';

/** The step a progress falls in (0..3); each moment owns a quarter of the scroll. */
const stepAt = (p: number) => Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));

/** The steps on the rail. active: the lit step (pinned), or 'all' (the stacked layout). */
function Steps({ progress, active }: { progress: number; active: number | 'all' }) {
  return (
    <ol className="eon-steps" style={{ '--rail': progress } as CSSProperties}>
      {STEPS.map((step, i) => (
        <li
          key={step.title}
          className="eon-step"
          data-state={active === 'all' || i === active ? 'on' : i < active ? 'done' : 'off'}
          aria-current={i === active ? 'step' : undefined}
        >
          <span className="eon-step__num" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span>
            <span className="eon-step__title">{step.title}</span>
            <span className="eon-step__line">{step.line}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function PinnedStage({ progress }: { progress: number }) {
  const active = stepAt(progress);
  return (
    <div className="shell grid h-full items-center gap-x-12 pb-10 pt-24 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h2 id="how-it-works-title" className="title text-ink-text">
          {TITLE}
        </h2>
        <div className="mt-12">
          <Steps progress={progress} active={active} />
        </div>
      </div>
      <div className="eon-story lg:col-span-7">
        <CallStory progress={progress} />
      </div>
    </div>
  );
}

/** Phones, tablets and reduced motion: the steps, all lit, beside the composed final frame. */
function Stacked() {
  return (
    <div className="shell section grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <h2 id="how-it-works-title" className="title max-w-[16ch] text-ink-text">
          {TITLE}
        </h2>
        <div className="mt-10">
          <Steps progress={1} active="all" />
        </div>
      </div>
      <div className="eon-story eon-story--frame lg:col-span-7">
        <CallStory progress={1} />
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="on-dark on-night">
      <Pinned length={4} stackedBelow={1024} stacked={<Stacked />}>
        {(p) => <PinnedStage progress={p} />}
      </Pinned>
    </section>
  );
}
