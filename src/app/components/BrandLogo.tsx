type BrandLogoProps = {
  /** Sets the height (e.g. h-7); the width follows the wordmark's proportions. */
  className?: string;
};

const LOGO_URL = `${import.meta.env.BASE_URL}logos/aletheon-logo.png`;

/**
 * The Aletheon wordmark. The PNG is used as a mask and filled with ink-text, so it follows the ground it sits on:
 * obsidian on the light page, ivory in the dark theme and inside .stay-dark (the footer) in both themes.
 */
export function BrandLogo({ className = 'h-7' }: BrandLogoProps) {
  const mask = `url("${LOGO_URL}") center / contain no-repeat`;

  return (
    <span
      role="img"
      aria-label="Aletheon"
      // The PNG carries built-in padding; the negative margin lines the wordmark up with the page grid.
      className={`-ml-[0.32em] block aspect-[1435/316] shrink-0 bg-ink-text ${className}`}
      style={{ WebkitMask: mask, mask }}
    />
  );
}
