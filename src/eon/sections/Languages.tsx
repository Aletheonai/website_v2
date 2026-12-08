import { Section } from '../../app/components/Section';
import { LiveCallMap } from '../../app/components/signature';

/*
 * Languages: the call map as the section's one big visual, the number as one big figure. Eon is not limited to a
 * short list, so no list of languages: the number alone. Source: DOCS/4_Product_overview (Languages): 36 supported.
 * Wide screens: the title and the figure in a row above the map, the map across the full width.
 */
export function Languages() {
  return (
    <Section id="languages" tone="royal" labelledBy="languages-title">
      <div className="flex flex-col gap-x-10 gap-y-8 md:flex-row md:items-end md:justify-between">
        <h2 id="languages-title" className="title max-w-[14ch]">
          Calls in the local language.
        </h2>
        <p className="flex items-baseline gap-4">
          <span className="numeral">36</span>
          <span className="eon-numeral-label">languages</span>
        </p>
      </div>

      <div className="mt-10 md:mt-14">
        <LiveCallMap density="section" />
      </div>
    </Section>
  );
}
