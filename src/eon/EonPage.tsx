import { Toaster } from 'sonner';
import { Navigation } from '../app/components/Navigation';
import { Footer } from '../app/components/Footer';
import { useInPageLinks } from '../app/useInPageLinks';
import { useTheme } from '../app/theme';
import { Overview } from './sections/Overview';
import { Demo } from './sections/Demo';
import { HowItWorks } from './sections/HowItWorks';
import { Integrations } from './sections/Integrations';
import { Capabilities } from './sections/Capabilities';
import { Languages } from './sections/Languages';
import { UseCases } from './sections/UseCases';
import { Safeguards } from './sections/Safeguards';
import { Rollout } from './sections/Rollout';
import { ContactCta } from './sections/ContactCta';
import './eon.css';

/*
 * The Eon product page (/eon/): cinematic and dark-first (light when the visitor picks it: every section is built
 * with surface tokens, so it follows the theme by itself). One dominant visual per section, night and ivory in turn:
 *   overview (night: the live call console) → demo (night: the call replay in a product window) → how it works
 *   (night, pinned: the call story driven by scroll) → integrations (ivory: the system diagram) → capabilities (night:
 *   the live dashboard) → languages (dark band: the live call map) → use cases (ivory) → safeguards (night: the call
 *   rules) → rollout (ivory) → contact-cta (dark band) → footer (night).
 * Section ids are linked from the header, the footer and the home page: keep them. Facts come from the product
 * documents only (see each section's source note). Never name vendors or clients.
 */
export default function EonPage() {
  useInPageLinks();
  const [theme] = useTheme();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation current="eon" hero="dark" />
      <main id="main">
        <Overview />
        <Demo />
        <HowItWorks />
        <Integrations />
        <Capabilities />
        <Languages />
        <UseCases />
        <Safeguards />
        <Rollout />
        <ContactCta />
      </main>
      <Footer />
      <Toaster theme={theme} position="bottom-right" toastOptions={{ style: { fontFamily: 'inherit' } }} />
    </>
  );
}
