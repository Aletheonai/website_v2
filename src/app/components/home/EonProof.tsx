import { ArrowRight } from 'lucide-react';
import { eonHref } from '../../links';
import { Section } from '../Section';
import { LiveDashboard } from '../signature';

/**
 * Home page block for Eon (night): a short title, one line, and the operations dashboard, large, as an example of
 * the work. The Eon page tells the rest.
 */
export function EonProof() {
  return (
    <Section
      id="eon"
      tone="night"
      grain
      labelledBy="eon-title"
      className="hm-eon overflow-hidden"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
        <div className="lg:col-span-7">
          <p className="eyebrow">Product</p>
          <h2 id="eon-title" className="title mt-5">
            Eon, our phone agent
          </h2>
        </div>
        <div className="lg:col-span-5">
          <p className="lead">It calls and answers for you, checks the details and writes the result back.</p>
          <a href={eonHref()} className="btn btn-ghost hm-link-on-dark mt-6 px-0">
            See how Eon works
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="hm-eon__stage mt-12 md:mt-16">
        <LiveDashboard />
      </div>
    </Section>
  );
}
