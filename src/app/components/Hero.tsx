import { ArrowRight } from 'lucide-react';
import { eonHref, homeHref } from '../links';

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="bg-page">
      <div className="shell pb-14 pt-16 md:pb-20 md:pt-28 lg:pt-32">
        <p className="eyebrow">Applied AI consulting</p>
        <h1 id="hero-title" className="h-display mt-6 max-w-[14ch]">
          Put AI to work in your operations.
        </h1>

        <div className="mt-12 grid gap-8 border-t border-line pt-8 md:mt-16 md:grid-cols-12 md:items-start md:gap-x-8">
          <p className="lead md:col-span-7 lg:col-span-6">
            We train your leaders, prepare your tools and data, and run agents that take on real tasks.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row md:col-span-5 md:justify-end lg:col-span-6">
            <a href={homeHref('contact')} className="btn btn-primary btn-lg">
              Book a call
            </a>
            <a href={eonHref()} className="btn btn-secondary btn-lg">
              See Eon
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
