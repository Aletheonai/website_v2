import { Check } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { Head } from './Head';

// Source: DOCS/4_Product_overview (Languages). Keep the three groups apart: tested, supported, not available.
const tested = ['Arabic, including Lebanese', 'English', 'French', 'Italian', 'Turkish'];

const supported = [
  'Bengali', 'Bulgarian', 'Chinese', 'Croatian', 'Czech', 'Danish', 'Dutch', 'Finnish', 'German', 'Greek', 'Hebrew',
  'Hindi', 'Hungarian', 'Indonesian', 'Japanese', 'Korean', 'Malay', 'Norwegian', 'Polish', 'Portuguese', 'Romanian',
  'Russian', 'Slovak', 'Spanish', 'Swedish', 'Tamil', 'Telugu', 'Thai', 'Ukrainian', 'Urdu', 'Vietnamese',
];

export function Languages() {
  return (
    <Section id="languages" tone="ivory" labelledBy="languages-title">
      <Head
        id="languages-title"
        eyebrow="Languages"
        title="36 languages. Five tested on live calls."
        intro="Eon opens each call in the language of the other side's country, and switches when asked."
      />

      <div className="mt-12 grid gap-x-8 gap-y-12 md:mt-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h3 className="flex items-baseline justify-between border-b border-text pb-3 font-semibold">
            Tested on live calls <span className="tabular-nums text-muted">5</span>
          </h3>
          <ul>
            {tested.map((lang) => (
              <li key={lang} className="flex items-center gap-3 border-b border-line py-3 text-lg font-medium">
                <Check aria-hidden="true" className="size-4 flex-none text-royal" strokeWidth={2.5} />
                {lang}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-8">
          <h3 className="flex items-baseline justify-between border-b border-line-strong pb-3 font-semibold">
            Supported, not yet tested on live calls <span className="tabular-nums text-muted">31</span>
          </h3>
          <ul className="grid grid-cols-2 gap-x-6 pt-3 text-muted sm:grid-cols-3 md:grid-cols-4">
            {supported.map((lang) => (
              <li key={lang} className="py-1.5">
                {lang}
              </li>
            ))}
          </ul>
          <p className="fine mt-6 border-t border-line pt-4">
            Not available yet: Albanian, Malayalam, Persian, Serbian, Slovenian, Swahili.
          </p>
        </div>
      </div>
    </Section>
  );
}
