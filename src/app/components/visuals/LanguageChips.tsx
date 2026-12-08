/*
 * LanguageChips: the platform's chips (28px, 1px border, 4px radius). Proven languages are "on" chips (ink border,
 * semibold, a small tick); an optional last chip is plain (e.g. "36 languages"). They arrive one after another once.
 *
 *   <LanguageChips />                                   Arabic, English, French, Italian, Turkish (tested on live calls)
 *   <LanguageChips more="36 languages" />               …and a plain chip at the end
 *   <LanguageChips languages={['Arabic (Lebanese)', 'French']} tone="dark" />
 *
 * A list for screen readers (ul/li); the tick is decorative.
 */
import { Stagger } from '../motion/Reveal';
import './visuals.css';

export const PROVEN_LANGUAGES = ['Arabic', 'English', 'French', 'Italian', 'Turkish'];

type Props = {
  languages?: string[];
  /** A plain chip after the list. */
  more?: string;
  tone?: 'light' | 'dark';
  /** aria-label of the list. */
  label?: string;
  className?: string;
};

export function LanguageChips({
  languages = PROVEN_LANGUAGES,
  more,
  tone = 'light',
  label = 'Languages',
  className = '',
}: Props) {
  return (
    <Stagger
      as="ul"
      step={50}
      aria-label={label}
      className={`vx-chips ${className}`}
      data-tone={tone === 'dark' ? 'dark' : undefined}
    >
      {languages.map((lang) => (
        <li key={lang} className="vx-chip vx-chip--on">
          {lang}
        </li>
      ))}
      {more && <li className="vx-chip">{more}</li>}
    </Stagger>
  );
}
