import { Toaster } from 'sonner';
import { Navigation } from '../app/components/Navigation';
import { Footer } from '../app/components/Footer';
import { Section } from '../app/components/Section';
import { CallDemo } from '../app/components/eon/CallDemo';
import { useInPageLinks } from '../app/useInPageLinks';
import { Overview } from './sections/Overview';
import { HowItWorks } from './sections/HowItWorks';
import { Capabilities } from './sections/Capabilities';
import { Integrations } from './sections/Integrations';
import { Languages } from './sections/Languages';
import { UseCases } from './sections/UseCases';
import { Safeguards } from './sections/Safeguards';
import { Rollout } from './sections/Rollout';
import { ContactCta } from './sections/ContactCta';
import './eon.css';

/*
 * The Eon product page (/eon/). Section ids are linked from the header, the footer and the home page: keep them.
 * Facts come from the product documents only (see each section's source note). Never name vendors or clients.
 */
export default function EonPage() {
  useInPageLinks();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation current="eon" />
      <main id="main" className="pt-16">
        <Overview />

        <Section id="demo" tone="ivory" labelledBy="demo-title" className="!pt-14 md:!pt-20">
          <h2 id="demo-title" className="h-section">
            One call, start to finish.
          </h2>
          <CallDemo className="mt-8 md:mt-10" />
        </Section>

        <HowItWorks />
        <Capabilities />
        <Integrations />
        <Languages />
        <UseCases />
        <Safeguards />
        <Rollout />
        <ContactCta />
      </main>
      <Footer />
      <Toaster position="bottom-right" toastOptions={{ style: { fontFamily: 'inherit' } }} />
    </>
  );
}
