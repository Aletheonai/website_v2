import { Toaster } from 'sonner';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Clients } from './components/Clients';
import { Approach } from './components/Approach';
import { EonProof } from './components/home/EonProof';
import { Testimonials } from './components/Testimonials';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { useInPageLinks } from './useInPageLinks';
import { useTheme } from './theme';
import './components/home/home.css';

/*
 * The home page: page ground (hero with Eon's live call, client logos, 01 Approach) → obsidian band (02 Eon) → page
 * (03 Clients) → obsidian (04 Contact, joined to the footer). The Results section (Impact.tsx) is off for now (owner,
 * 2026-12-08). One idea and one dominant visual per section.
 */
export default function App() {
  useInPageLinks();
  const [theme] = useTheme();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation current="home" />
      <main id="main">
        <Hero />
        <Clients />
        <Approach />
        <EonProof />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <Toaster theme={theme} position="bottom-right" richColors toastOptions={{ style: { fontFamily: 'inherit' } }} />
    </>
  );
}
