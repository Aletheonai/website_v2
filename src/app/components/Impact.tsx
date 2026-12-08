import { CountUp, DrawRule } from './motion';
import { Section } from './Section';

// Figures our clients reported after working with us. Do not add a number without a source.
const stats = [
  { value: '40%', label: 'Faster workflows' },
  { value: '25x', label: 'Lower operational costs' },
  { value: '15%', label: 'Better delivery quality' },
];

const method = ['A tested method', 'Metrics agreed up front', 'Support after launch'];

export function Impact() {
  return (
    <Section id="impact" tone="royal" labelledBy="impact-title">
      <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-x-8">
        <div className="md:col-span-7">
          <DrawRule className="h-0.5 w-8 bg-gold" />
          <p className="eyebrow mt-6">Results</p>
          <h2 id="impact-title" className="h-section mt-4">
            What changed for our clients
          </h2>
        </div>
        <p className="lead md:col-span-5">Measured by our clients after working with us.</p>
      </div>

      <dl className="mt-12 grid border-t border-royal-line md:mt-16 md:grid-cols-3">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className={`flex flex-col-reverse gap-4 border-b border-royal-line py-8 md:border-b-0 md:py-12 ${
              i > 0 ? 'md:border-l md:pl-8' : ''
            } ${i < stats.length - 1 ? 'md:pr-8' : ''}`}
          >
            <dt className="text-royal-text">{stat.label}</dt>
            <dd className="text-[clamp(3.5rem,2.6rem+3.6vw,5.75rem)] font-medium leading-none tracking-[-0.045em] text-gold-light">
              <CountUp value={stat.value} delay={i * 150} duration={1000} />
            </dd>
          </div>
        ))}
      </dl>

      <ul className="flex flex-col gap-3 border-t border-royal-line pt-8 text-small text-royal-text sm:flex-row sm:gap-0">
        {method.map((item, i) => (
          <li key={item} className={i > 0 ? 'sm:border-l sm:border-royal-line sm:pl-6 sm:ml-6' : ''}>
            {item}
          </li>
        ))}
      </ul>
    </Section>
  );
}
