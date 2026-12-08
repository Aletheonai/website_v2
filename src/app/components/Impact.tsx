import { Section } from './Section';

// Figures our clients reported after working with us. Do not add a number without a source.
const stats = [
  { value: '40%', label: 'Faster workflows' },
  { value: '25x', label: 'Reduction in operational costs' },
  { value: '15%', label: 'Improvement in delivery quality' },
];

const method = [
  { title: 'A tested method', desc: 'The same frameworks, refined across several industries.' },
  { title: 'Agreed metrics', desc: 'We set the numbers to track before the work starts.' },
  { title: 'Support after launch', desc: 'We stay involved once your teams and agents are live.' },
];

export function Impact() {
  return (
    <Section id="impact" tone="dark" labelledBy="impact-title">
      <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-x-8">
        <div className="md:col-span-7">
          <span className="rule-gold" aria-hidden="true" />
          <p className="eyebrow mt-6">Results</p>
          <h2 id="impact-title" className="h-section mt-4">
            What changed for our clients
          </h2>
        </div>
        <p className="lead md:col-span-5">Improvements clients measured after working with us.</p>
      </div>

      <dl className="mt-12 grid border-t border-menu-line md:mt-16 md:grid-cols-3">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className={`flex flex-col-reverse gap-4 border-b border-menu-line py-8 md:border-b-0 md:py-10 ${
              i > 0 ? 'md:border-l md:pl-8' : ''
            } ${i < stats.length - 1 ? 'md:pr-8' : ''}`}
          >
            <dt className="text-menu-text">{stat.label}</dt>
            <dd className="stat text-white">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="grid gap-6 border-t border-menu-line pt-8 md:grid-cols-3 md:gap-x-8">
        {method.map((item) => (
          <li key={item.title}>
            <h3 className="font-semibold text-white">{item.title}</h3>
            <p className="mt-1 text-small text-menu-faint">{item.desc}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
