import { ArrowRight } from 'lucide-react';
import { eonHref } from '../../links';
import { CallSnapshot } from '../eon/CallDemo';
import { Section } from '../Section';

const proof = [
  'Confirms a detail only when the other side confirms it.',
  'Flags every difference for your team to review.',
  'Tested on live calls in 5 languages. 36 supported.',
];

/** Home page block for Eon, the phone agent: short copy on the left, a finished call on the right. */
export function EonTeaser() {
  return (
    <Section id="eon" labelledBy="eon-title" innerClassName="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-x-8">
      <div className="lg:col-span-5">
        <p className="eyebrow flex items-center gap-2.5">
          <span className="live-dot" aria-hidden="true" />
          In production
        </p>
        <h2 id="eon-title" className="h-section mt-4">
          Eon, our phone agent
        </h2>
        <p className="lead mt-6">
          Eon calls each business on your list, checks the details in a natural conversation and writes the result
          back to your system.
        </p>

        <ul className="hairlines mt-10">
          {proof.map((item) => (
            <li key={item} className="py-4">
              {item}
            </li>
          ))}
        </ul>

        <a href={eonHref()} className="btn btn-ghost mt-8">
          See how Eon works
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <div className="lg:col-span-7 lg:flex lg:justify-end">
        <CallSnapshot className="w-full lg:max-w-[35rem]" />
      </div>
    </Section>
  );
}
