import { Toaster } from 'sonner';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Clients } from './components/Clients';
import { Approach } from './components/Approach';
import { EonProof } from './components/home/EonProof';
import { Impact } from './components/Impact';
import { Testimonials } from './components/Testimonials';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { useInPageLinks } from './useInPageLinks';
import { useTheme } from './theme';
import './components/home/home.css';

/*
 * The home page's rhythm: night (hero + clients) → ivory (approach) → night (Eon) → graphite (results) → ivory
 * (testimonials) → night (contact, then the footer). One idea and one dominant visual per section.
 */
export default function App() {
  useInPageLinks();
  const [theme] = useTheme();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation hero="dark" />
      <main id="main">
        <Hero />
        <Clients />
        <Approach />
        <EonProof />
        <Impact />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <Toaster theme={theme} position="bottom-right" richColors toastOptions={{ style: { fontFamily: 'inherit' } }} />
    </>
  );
}
