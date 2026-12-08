import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme';

type ThemeToggleProps = {
  /** Show the words next to the switch (the phone menu). The name is "Light mode" either way. */
  withLabel?: boolean;
  /** 'ink' (default): for the header over an ink hero and anything on SURFACE tokens. 'light': a surface that is
   * light in both themes (a light-hero header). */
  surface?: 'ink' | 'light';
  className?: string;
};

/**
 * The light/dark switch: a real toggle button ("Light mode", aria-pressed), a small sun/moon track with a knob under
 * the theme in force. Switching is instant (no reload) and remembered (src/app/theme.ts). Styles: .theme-switch in
 * src/styles/index.css.
 */
export function ThemeToggle({ withLabel = false, surface = 'ink', className = '' }: ThemeToggleProps) {
  const [theme, setTheme] = useTheme();
  const light = theme === 'light';

  return (
    <button
      type="button"
      aria-pressed={light}
      aria-label={withLabel ? undefined : 'Light mode'}
      title={light ? 'Switch to dark mode' : 'Switch to light mode'}
      onClick={() => setTheme(light ? 'dark' : 'light')}
      className={`theme-switch ${surface === 'light' ? 'theme-switch--light' : ''} ${
        withLabel ? 'theme-switch--labelled' : ''
      } ${className}`}
    >
      {withLabel && <span className="theme-switch__label">Light mode</span>}
      <span className="theme-switch__track" aria-hidden="true">
        <span className="theme-switch__knob" />
        <Sun className="theme-switch__icon theme-switch__icon--sun" strokeWidth={1.75} />
        <Moon className="theme-switch__icon theme-switch__icon--moon" strokeWidth={1.75} />
      </span>
    </button>
  );
}
