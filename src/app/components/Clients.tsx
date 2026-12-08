// Logos, quiet and monochrome on the night ground right under the hero (home.css .hm-logo turns each file into a
// light single-colour mark). Heights are tuned per file: each has different built-in padding.
const clients = [
  { name: 'CMA CGM', logo: '/logos/cma-cgm-logo.png', note: 'With e-World', size: 'h-12 md:h-14' },
  { name: 'Café Najjar', logo: '/logos/cafe-najjar-logo.png', note: '', size: 'h-20 md:h-24' },
  { name: 'Eid Travel', logo: '/logos/eid-travel-logo.png', note: '', size: 'h-10 md:h-12' },
  { name: 'e-World', logo: '/logos/e-world-logo.jpg', note: '', size: 'h-7 md:h-9' },
];

export function Clients() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="on-dark on-night grain">
      <div className="shell grid gap-6 border-t border-ink-line py-10 md:py-12 lg:grid-cols-12 lg:items-center lg:gap-x-8">
        <h2 id="clients-title" className="eyebrow lg:col-span-3">
          Trained and worked with
        </h2>
        <ul className="grid grid-cols-2 gap-y-4 sm:grid-cols-4 lg:col-span-9">
          {clients.map((client) => (
            <li key={client.name} className="flex h-28 flex-col items-center justify-center gap-1 px-4">
              <img
                src={client.logo}
                alt={client.name}
                loading="lazy"
                className={`hm-logo ${client.size} w-auto max-w-full object-contain`}
              />
              {client.note && <p className="text-micro text-ink-faint">{client.note}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
