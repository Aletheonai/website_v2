import type { ComponentType, FocusEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { chooseInterest, type InterestId } from '../interest';
import { homeHref } from '../links';
import { ChapterHead } from './ChapterHead';
import { Pinned, usePinnedMode } from './engine';
import { AlignPanel, OperatePanel, PreparePanel, useAutoProgress } from './home/StageVisuals';

type Stage = {
  num: string;
  name: string;
  line: string;
  Panel: ComponentType<{ t: number }>;
  interest: InterestId;
  cta: string;
};

const stages: Stage[] = [
  {
    num: '01',
    name: 'Align',
    line: 'Workshops for leaders, hands-on training for teams.',
    Panel: AlignPanel,
    interest: 'training',
    cta: 'Plan a training',
  },
  {
    num: '02',
    name: 'Prepare',
    line: 'We audit your tools, workflows and data.',
    Panel: PreparePanel,
    interest: 'audit',
    cta: 'Request an audit',
  },
  {
    num: '03',
    name: 'Operate',
    line: 'Agents work in your tools. Your team approves.',
    Panel: OperatePanel,
    interest: 'agents',
    cta: 'Discuss an agent',
  },
];

const PIN_ID = 'approach-story';
const WIDE = 1024;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function Head({ rule }: { rule: boolean }) {
  return <ChapterHead num="01" label="Approach" title="Three stages, one team" titleId="approach-title" rule={rule} />;
}

/** A stage's words: huge numeral, name, one line, the link that opens the contact form on its topic. */
function StageText({ stage, onFocus }: { stage: Stage; onFocus?: (e: FocusEvent<HTMLAnchorElement>) => void }) {
  return (
    <>
      <p className="hm-story__num" aria-hidden="true">
        {stage.num}
      </p>
      <h3 className="hm-story__name">
        <span className="sr-only">{stage.num} </span>
        {stage.name}
      </h3>
      <p className="hm-story__line">{stage.line}</p>
      <a
        href={homeHref('contact')}
        onClick={() => chooseInterest(stage.interest)}
        onFocus={onFocus}
        className="link-action hm-story__cta"
      >
        {stage.cta}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </>
  );
}

/**
 * Keyboard users tabbing to a stage's link: bring the story to that stage, its panel worked through. A mouse click
 * focuses the link too and must not move the page under the pointer, hence :focus-visible.
 */
function scrollToStage(i: number, link: HTMLElement) {
  const track = document.getElementById(PIN_ID);
  if (!track || !link.matches(':focus-visible')) return;
  const { top, height } = track.getBoundingClientRect();
  const travel = height - window.innerHeight;
  const at = (-top / travel) * stages.length;
  if (at >= i && at < i + 1) return;
  window.scrollTo({ top: window.scrollY + top + travel * ((i + 0.8) / stages.length), behavior: 'instant' });
}

/*
 * Laptop and iPad landscape (1024px and wider, motion allowed): a pinned story. The left column holds the title, a huge
 * numeral and the active stage, over a rail of the three; the right one a deck of three product cards. Scrolling works
 * each stage's card through its day, then the next card slides in front and the previous one steps back. Native scroll;
 * the reader can always pass. Pinned centres the story in the window below the header: natural height, no h-full.
 */
function Story({ p }: { p: number }) {
  const n = stages.length;
  const active = Math.min(n - 1, Math.floor(p * n));
  const local = (i: number) => clamp01(p * n - i);

  return (
    <div className="shell hm-approach">
      <div className="hm-approach__text">
        <Head rule={false} />

        <div className="hm-story">
          {stages.map((stage, i) => (
            <div
              key={stage.name}
              className={`hm-story__item ${i === active ? 'is-active' : i < active ? 'is-past' : ''}`}
            >
              <StageText stage={stage} onFocus={(e) => scrollToStage(i, e.currentTarget)} />
            </div>
          ))}
        </div>

        {/* The three stages as a rail: each segment fills as its stage is worked through. */}
        <ol className="hm-rail" aria-hidden="true">
          {stages.map((stage, i) => (
            <li key={stage.name} className={i === active ? 'is-active' : ''}>
              <span className="hm-rail__track">
                <span style={{ transform: `scaleX(${local(i)})` }} />
              </span>
              <span className="hm-rail__label">
                {stage.num} {stage.name}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="hm-deck">
        {stages.map(({ name, Panel }, i) => {
          const depth = active - i; // > 0: behind the active card; < 0: still to come
          return (
            <div key={name} className="hm-deck__card" data-depth={depth < 0 ? 'next' : depth}>
              <Panel t={local(i)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** iPad portrait, phones and reduced motion: the stages stacked, each card playing once when it is seen. */
function StackedStage({ stage }: { stage: Stage }) {
  const [ref, t] = useAutoProgress();
  return (
    <li className="hm-stacked__stage">
      <div className="hm-stacked__text">
        <StageText stage={stage} />
      </div>
      <div ref={ref} className="hm-stacked__card">
        <stage.Panel t={t} />
      </div>
    </li>
  );
}

function Stacked() {
  return (
    <div className="shell section">
      <Head rule />
      <ol className="hm-stacked">
        {stages.map((stage) => (
          <StackedStage key={stage.name} stage={stage} />
        ))}
      </ol>
    </div>
  );
}

export function Approach() {
  const pinned = usePinnedMode(WIDE) === 'pinned';
  return (
    <section id="approach" aria-labelledby="approach-title" className={`paper ${pinned ? 'hm-approach--pinned' : ''}`}>
      <Pinned id={PIN_ID} steps={3} stackedBelow={WIDE} stacked={<Stacked />}>
        {(p) => <Story p={p} />}
      </Pinned>
    </section>
  );
}
