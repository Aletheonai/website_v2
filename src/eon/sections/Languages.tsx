import { ChapterHead } from '../../app/components/ChapterHead';
import { Section } from '../../app/components/Section';
import { LiveCallMap } from '../../app/components/signature';

/*
 * Languages: the page's one obsidian band before the closing one, so the gold calls read on the map in both themes.
 * The live map across the full width, the number as one big figure. Eon is not limited to a short list, so no list of
 * languages: the number alone. Source: DOCS/4_Product_overview (Languages): 36 supported.
 */
export function Languages() {
  return (
    <Section id="languages" tone="band" flush className="eon-sec eon-sec--end" labelledBy="languages-title">
      <ChapterHead num="05" label="Languages" note="Calls around the world" />
      <div className="mt-8 flex flex-col gap-x-10 gap-y-6 md:flex-row md:items-end md:justify-between lg:mt-10">
        <h2 id="languages-title" className="title max-w-[14ch]">
          Calls in the local language.
        </h2>
        <p className="flex items-baseline gap-3">
          <span className="numeral">36</span>
          <span className="lead">languages</span>
        </p>
      </div>

      <div className="mt-9 lg:mt-14">
        <LiveCallMap density="section" />
      </div>
    </Section>
  );
}
