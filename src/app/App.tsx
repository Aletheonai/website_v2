import { Toaster } from 'sonner';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Clients } from './components/Clients';
import { Approach } from './components/Approach';
import { EonTeaser } from './components/home/EonTeaser';
import { Impact } from './components/Impact';
import { Testimonials } from './components/Testimonials';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { useInPageLinks } from './useInPageLinks';

export default function App() {
  useInPageLinks();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation />
      <main id="main" className="pt-16">
        <Hero />
        <Clients />
        <Approach />
        <EonTeaser />
        <Impact />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <Toaster position="bottom-right" richColors toastOptions={{ style: { fontFamily: 'inherit' } }} />
    </>
  );
}
