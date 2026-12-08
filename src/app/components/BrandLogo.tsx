type BrandLogoProps = {
  /** Sets the height (e.g. h-7); the width follows the wordmark's proportions. */
  className?: string;
  /** royal on light surfaces (default), white on the deep ink. */
  tone?: 'royal' | 'white';
  /** @deprecated use tone="white" */
  inverted?: boolean;
};

const LOGO_URL = `${import.meta.env.BASE_URL}logos/aletheon-logo.png`;

/**
 * The Aletheon wordmark. The PNG is used as a mask and filled with a palette colour, so the logo always matches the
 * tokens (the file itself is the old purple).
 */
export function BrandLogo({ className = 'h-7', tone = 'royal', inverted = false }: BrandLogoProps) {
  const white = inverted || tone === 'white';
  const mask = `url("${LOGO_URL}") center / contain no-repeat`;

  return (
    <span
      role="img"
      aria-label="Aletheon"
      // The PNG carries built-in padding; the negative margin lines the wordmark up with the page grid.
      className={`-ml-1.5 block shrink-0 aspect-[1435/316] ${white ? 'bg-white' : 'bg-royal'} ${className}`}
      style={{ WebkitMask: mask, mask }}
    />
  );
}
