import { Section } from '../../app/components/Section';
import { DotMap, LanguageChips } from '../../app/components/visuals';

// Source: DOCS/4_Product_overview (Languages) and the product brief: five proven on live calls, 36 supported.
const PROVEN = ['Arabic, incl. Lebanese', 'English', 'French', 'Italian', 'Turkish'];

export function Languages() {
  return (
    <Section id="languages" tone="ivory" labelledBy="languages-title">
      <div className="grid gap-x-8 gap-y-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="eyebrow">Languages</p>
          <h2 id="languages-title" className="h-section mt-4">
            Speaks the language of the place it calls.
          </h2>
          <p className="lead mt-6">Opens each call in the local language, and switches when asked.</p>
          <p className="eyebrow mt-10">Proven on live calls</p>
          <LanguageChips className="mt-3" languages={PROVEN} more="36 languages" label="Languages" />
        </div>

        <div className="vx-tile lg:col-span-7">
          <DotMap region="emea" labels to={['london', 'paris', 'rome', 'istanbul', 'dubai']} />
        </div>
      </div>
    </Section>
  );
}
