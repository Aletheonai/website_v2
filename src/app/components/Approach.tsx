import type { ComponentType } from 'react';
import { ArrowRight } from 'lucide-react';
import { chooseInterest, type InterestId } from '../interest';
import { homeHref } from '../links';
import { Pinned } from './engine';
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
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function Header() {
  return (
    <>
      <p className="eyebrow">Approach</p>
      <h2 id="approach-title" className="title mt-5">
        Three stages, one team
      </h2>
    </>
  );
}

function Cta({ stage, onFocus }: { stage: Stage; onFocus?: () => void }) {
  return (
    <a
      href={homeHref('contact')}
      onClick={() => chooseInterest(stage.interest)}
      onFocus={onFocus}
      className="btn btn-ghost -ml-px self-start px-0"
    >
      {stage.cta}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}

/** Keyboard users tabbing to a stage that is not on screen yet: bring the story to that stage. */
function scrollToStage(i: number) {
  const track = document.getElementById(PIN_ID);
  if (!track) return;
  const travel = track.offsetHeight - window.innerHeight;
  const top = track.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top + travel * ((i + 0.55) / stages.length), behavior: 'instant' as ScrollBehavior });
}

/*
 * Desktop (≥ 1024px, motion allowed): a pinned story. The left column holds the title, a huge numeral and the
 * active stage; the right one a deck of three product panels. Scrolling works each stage's panel through its day,
 * then the next panel slides in front and the previous one steps back. Native scroll; the reader can always pass.
 */
function Story({ p }: { p: number }) {
  const n = stages.length;
  const active = Math.min(n - 1, Math.floor(p * n));
  const local = (i: number) => clamp01(p * n - i);

  return (
    <div className="shell grid h-full grid-cols-12 items-center gap-x-8 pb-10 pt-24">
      <div className="col-span-5 flex h-full flex-col justify-center">
        <Header />

        <div className="hm-story mt-10 xl:mt-14">
          {stages.map((stage, i) => (
            <div
              key={stage.name}
              className={`hm-story__item ${i === active ? 'is-active' : i < active ? 'is-past' : ''}`}
            >
              <p className="hm-story__num numeral" aria-hidden="true">
                {stage.num}
              </p>
              <h3 className="hm-story__name">
                <span className="sr-only">{stage.num} </span>
                {stage.name}
              </h3>
              <p className="hm-story__line">{stage.line}</p>
              <Cta stage={stage} onFocus={() => i !== active && scrollToStage(i)} />
            </div>
          ))}
        </div>

        {/* The three stages as a rail: each segment fills as its stage is worked through. */}
        <ol className="hm-rail mt-10 xl:mt-12" aria-hidden="true">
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

      <div className="col-span-7 col-start-6">
        <div className="hm-deck">
          {stages.map(({ name, Panel }, i) => {
            const depth = active - i; // > 0: behind the active panel; < 0: still to come
            return (
              <div
                key={name}
                className="hm-deck__card"
                data-depth={depth > 0 ? Math.min(depth, 2) : depth < 0 ? 'next' : 0}
                aria-hidden={i !== active}
              >
                <Panel t={i < active ? 1 : i > active ? 0 : local(i)} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Phones, tablets and reduced motion: the three chapters stacked, each panel playing once when it is seen. */
function StackedStage({ stage }: { stage: Stage }) {
  const [ref, t] = useAutoProgress();
  const { Panel } = stage;
  return (
    <li className="grid gap-8 border-t border-line-strong pt-8 md:grid-cols-12 md:gap-x-8 md:pt-10">
      <div className="flex flex-col md:col-span-5">
        <p className="hm-story__num numeral" aria-hidden="true">
          {stage.num}
        </p>
        <h3 className="hm-story__name">
          <span className="sr-only">{stage.num} </span>
          {stage.name}
        </h3>
        <p className="mt-3 max-w-[24rem] text-muted">{stage.line}</p>
        <div className="mt-4">
          <Cta stage={stage} />
        </div>
      </div>
      <div ref={ref} className="md:col-span-7">
        <Panel t={t} />
      </div>
    </li>
  );
}

function Stacked() {
  return (
    <div className="shell section">
      <Header />
      <ol className="mt-12 grid gap-14 md:mt-16 md:gap-20">
        {stages.map((stage) => (
          <StackedStage key={stage.name} stage={stage} />
        ))}
      </ol>
    </div>
  );
}

export function Approach() {
  return (
    <section id="approach" aria-labelledby="approach-title" className="bg-page">
      <Pinned id={PIN_ID} length={3.2} stackedBelow={1024} stacked={<Stacked />}>
        {(p) => <Story p={p} />}
      </Pinned>
    </section>
  );
}
