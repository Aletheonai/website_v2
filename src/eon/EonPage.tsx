import { Toaster } from 'sonner';
import { Navigation } from '../app/components/Navigation';
import { Footer } from '../app/components/Footer';
import { useInPageLinks } from '../app/useInPageLinks';
import { useTheme } from '../app/theme';
import { SectionMenu } from './SectionMenu';
import { Overview } from './sections/Overview';
import { Demo } from './sections/Demo';
import { HowItWorks } from './sections/HowItWorks';
import { Integrations } from './sections/Integrations';
import { Capabilities } from './sections/Capabilities';
import { Languages } from './sections/Languages';
import { UseCases } from './sections/UseCases';
import { Safeguards } from './sections/Safeguards';
import { ContactCta } from './sections/ContactCta';
import './eon.css';

/*
 * The Eon product page (/eon/), "Paper and stone": warm white (obsidian in the dark theme), large headlines, mono
 * chapters, the product inside stages (white cards in light, graphite in dark).
 *   overview (the live call console) → the section menu, which sticks → 01 a call (the voiced player) → 02 how it works
 *   (pinned: the call story driven by scroll) → 03 integrations (the system diagram) → 04 capabilities (the live
 *   dashboard) → 05 languages (the obsidian band: the live map) → 06 use cases → 07 safeguards (the call rules) →
 *   contact-cta (obsidian, joined to the footer).
 * Section ids are linked from the header, the footer, the home page and SectionMenu.tsx: keep them. Facts come from the
 * product documents only (see each section's source note). Never name vendors or clients.
 */
export default function EonPage() {
  useInPageLinks();
  const [theme] = useTheme();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation current="eon" />
      <main id="main" className="paper">
        <Overview />
        <SectionMenu />
        <Demo />
        <HowItWorks />
        <Integrations />
        <Capabilities />
        <Languages />
        <UseCases />
        <Safeguards />
        <ContactCta />
      </main>
      <Footer variant="slim" />
      <Toaster theme={theme} position="bottom-right" toastOptions={{ style: { fontFamily: 'inherit' } }} />
    </>
  );
}
