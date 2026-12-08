import { Section } from '../../app/components/Section';
import { LiveCallMap } from '../../app/components/signature';
import { LanguageChips } from '../../app/components/visuals';

/*
 * Languages: calls going out on the live map, the number as one big figure, the five languages proven on live calls
 * as the platform's chips. Source: DOCS/4_Product_overview (Languages) and the product brief: five proven on live
 * calls, 36 supported. No list of the others.
 */
const PROVEN = ['Arabic, incl. Lebanese', 'English', 'French', 'Italian', 'Turkish'];

export function Languages() {
  return (
    <Section id="languages" tone="royal" labelledBy="languages-title">
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-4">
          <h2 id="languages-title" className="title">
            Calls in the local language.
          </h2>
          <p className="mt-10 flex items-baseline gap-4">
            <span className="numeral">36</span>
            <span className="eon-numeral-label">languages</span>
          </p>
          <p className="eon-chips-label mt-8">Proven on live calls</p>
          <LanguageChips tone="dark" className="mt-3" languages={PROVEN} label="Proven on live calls" />
        </div>

        <div className="lg:col-span-8">
          <LiveCallMap density="section" />
        </div>
      </div>
    </Section>
  );
}
