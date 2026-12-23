// The client logos in one quiet row under the hero's stage. home.css (.hm-logo) turns each colour file into a
// single-colour mark that reads on the page ground in both themes. Heights are tuned per file: each has different
// built-in padding.
const clients = [
  { name: 'CMA CGM', logo: '/logos/cma-cgm-logo.png', size: 'h-14 lg:h-16' },
  { name: 'Café Najjar', logo: '/logos/cafe-najjar-logo.png', size: 'h-20 lg:h-24' },
  { name: 'Eid Travel', logo: '/logos/eid-travel-logo.png', size: 'h-10 lg:h-12' },
  { name: 'e-World', logo: '/logos/e-world-logo.jpg', size: 'h-7 lg:h-9' },
];

export function Clients() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="paper">
      <div className="hm-clients shell">
        <h2 id="clients-title" className="label label-faint">
          Trained and worked with
        </h2>
        <ul className="hm-clients__row">
          {clients.map((client) => (
            <li key={client.name}>
              <img src={client.logo} alt={client.name} className={`hm-logo ${client.size}`} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
