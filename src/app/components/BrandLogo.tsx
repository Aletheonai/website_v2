type BrandLogoProps = {
  /** Sets the height (e.g. h-7); the width follows the wordmark's proportions. */
  className?: string;
  /**
   * 'royal' (default; the old name): obsidian, for surfaces that are light in both themes. 'white': the ink-text
   * colour, for ink surfaces: ivory in the dark theme, obsidian in the light one, ivory again inside .stay-dark.
   */
  tone?: 'royal' | 'white';
  /** @deprecated use tone="white" */
  inverted?: boolean;
};

const LOGO_URL = `${import.meta.env.BASE_URL}logos/aletheon-logo.png`;

/**
 * The Aletheon wordmark. The PNG is used as a mask and filled with a palette colour, so the logo always matches the
 * tokens (the file itself is the old purple): obsidian (text) on light, ink-text on ink (so it follows the theme).
 */
export function BrandLogo({ className = 'h-7', tone = 'royal', inverted = false }: BrandLogoProps) {
  const white = inverted || tone === 'white';
  const mask = `url("${LOGO_URL}") center / contain no-repeat`;

  return (
    <span
      role="img"
      aria-label="Aletheon"
      // The PNG carries built-in padding; the negative margin lines the wordmark up with the page grid.
      className={`-ml-1.5 block shrink-0 aspect-[1435/316] ${white ? 'bg-ink-text' : 'bg-text'} ${className}`}
      style={{ WebkitMask: mask, mask }}
    />
  );
}
