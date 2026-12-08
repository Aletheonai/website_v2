import type { CSSProperties } from 'react';
import { Stagger } from './motion';

// Each file has different built-in padding, so heights are tuned per logo to look optically even.
const clients = [
  { name: 'CMA CGM', logo: '/logos/cma-cgm-logo.png', note: 'In partnership with e-World', size: 'h-12 md:h-16' },
  { name: 'Café Najjar', logo: '/logos/cafe-najjar-logo.png', note: '', size: 'h-20 md:h-24' },
  { name: 'Eid Travel', logo: '/logos/eid-travel-logo.png', note: '', size: 'h-10 md:h-12' },
  { name: 'e-World', logo: '/logos/e-world-logo.jpg', note: '', size: 'h-7 md:h-9' },
];

export function Clients() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="section-tight border-t border-line bg-page">
      <div className="shell grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-x-8">
        <h2 id="clients-title" className="eyebrow lg:col-span-3">
          Trained and worked with
        </h2>

        <Stagger
          as="ul"
          step={90}
          style={{ '--reveal-y': '6px' } as CSSProperties}
          className="grid grid-cols-2 border-l border-t border-line sm:grid-cols-4 lg:col-span-9">
          {clients.map((client) => (
            <li
              key={client.name}
              className="flex h-32 flex-col items-center justify-center gap-1 border-b border-r border-line px-4"
            >
              <img
                src={client.logo}
                alt={client.name}
                loading="lazy"
                className={`${client.size} w-auto max-w-full object-contain opacity-80 mix-blend-multiply grayscale`}
              />
              {client.note && <p className="fine text-center">{client.note}</p>}
            </li>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
