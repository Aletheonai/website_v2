import { Section } from '../../app/components/Section';
import { bookDemoHref, demoHref } from '../hrefs';

const facts = [
  { figure: 'In production', note: 'With a regional travel wholesaler', live: true },
  { figure: '36 languages', note: '5 tested on live calls' },
  { figure: '9:00–18:00', note: 'Calls in local time at the other end' },
  { figure: 'Not recorded', note: 'The written conversation is kept' },
];

export function Overview() {
  return (
    <Section id="overview" labelledBy="overview-title" className="!pb-12 md:!pb-16">
      <p className="eyebrow">A phone agent by Aletheon AI</p>
      <h1 id="overview-title" className="mt-5 max-w-4xl">
        <span className="h-display block">Eon</span>
        <span className="h-section mt-3 block text-muted">Calls, checks the details, writes the result back.</span>
      </h1>

      <div className="mt-8 lg:mt-10">
        <p className="lead">
          Eon takes a list from your system, calls each business or person, confirms only what it is sure of, and
          records every difference.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={bookDemoHref} className="btn btn-primary">
            Book a demo
          </a>
          <a href={demoHref} className="btn btn-secondary">
            Watch a call
          </a>
        </div>
      </div>

      <dl className="mt-14 grid grid-cols-2 border-t border-line lg:mt-20 lg:grid-cols-4">
        {facts.map((fact, i) => (
          <div
            key={fact.figure}
            className={`border-line pt-5 pb-1 pr-4 ${i % 2 === 1 ? 'pl-4 border-l' : ''} ${
              i > 1 ? 'mt-5 border-t lg:mt-0 lg:border-t-0' : ''
            } ${i === 2 ? 'lg:border-l lg:pl-4' : ''}`}
          >
            <dt className="flex items-center gap-2 font-semibold text-text">
              {fact.live && <span className="live-dot" aria-hidden="true" />}
              {fact.figure}
            </dt>
            <dd className="fine mt-1">{fact.note}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
