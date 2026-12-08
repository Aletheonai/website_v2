import { CountUp } from './motion';
import { Section } from './Section';

// Figures our clients reported after working with us. Do not add a number without a source.
const stats = [
  { value: '40%', label: 'Faster workflows' },
  { value: '25x', label: 'Lower operational costs' },
  { value: '15%', label: 'Better delivery quality' },
];

/** Results (graphite band): three huge figures counting up, a short label under each, the source in fine print. */
export function Impact() {
  return (
    <Section id="impact" tone="royal" grain labelledBy="impact-title" className="hm-impact">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
        <div>
          <p className="eyebrow">Results</p>
          <h2 id="impact-title" className="title mt-5">
            What changed for our clients
          </h2>
        </div>
        <p className="fine md:max-w-[16rem] md:text-right">Measured by our clients after working with us.</p>
      </div>

      <dl className="mt-14 grid border-t border-ink-line md:mt-20 md:grid-cols-3">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className={`flex flex-col-reverse gap-3 border-b border-ink-line py-10 md:border-b-0 md:py-14 ${
              i > 0 ? 'md:border-l md:pl-8 lg:pl-10' : ''
            }`}
          >
            <dt className="text-ink-muted">{stat.label}</dt>
            <dd className="hm-figure">
              <CountUp value={stat.value} delay={i * 180} duration={1400} />
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
