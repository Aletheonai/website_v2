/*
 * Reveal, InView and Stagger: the three triggers. Each renders one element (`as`, default div) and adds `.is-in` to it
 * the first time it reaches the reader; the motion itself is CSS in src/styles/index.css. Reduced motion → shown at once.
 *
 *   <Reveal>…</Reveal>                                   fade + 12px rise, 500ms, ease-standard
 *   <Reveal as="li" delay={120} distance={16}>…</Reveal> later, a little further
 *   <Reveal fade>…</Reveal>                              fade only (large blocks, product screens)
 *
 *   <Stagger as="ul" className="hairlines">              each child reveals 70ms after the previous one (12 max)
 *     <li>…</li><li>…</li><li>…</li>
 *   </Stagger>
 *
 *   <InView as="svg" viewBox="…">                         no motion of its own: a trigger (.draw-scope) for the
 *     <path className="draw" pathLength={1} d="…" />     .draw / .draw-x elements inside it
 *   </InView>
 *
 * Use them for things that *build*: rows, a list, a figure, a chart. Not on every heading and paragraph.
 */
import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useInView, type InViewOptions } from './useInView';

type TriggerProps = {
  /** The element to render. Default 'div'. */
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** IntersectionObserver options (threshold, rootMargin, initial). */
  inView?: Omit<InViewOptions, 'once'>;
  /** Any other attribute is passed to the element (id, aria-*, role, viewBox…). */
  [attr: string]: unknown;
};

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

export function Reveal({
  as: Tag = 'div',
  className,
  style,
  delay = 0,
  distance,
  fade = false,
  inView: options,
  children,
  ...rest
}: TriggerProps & {
  /** ms before it starts (after it comes into view). */
  delay?: number;
  /** Rise in px (8–16). Default 12 (--reveal-distance). */
  distance?: number;
  /** Fade only, no rise. */
  fade?: boolean;
}) {
  const [ref, inView] = useInView<HTMLElement>(options);
  const vars: Record<string, string> = {};
  if (delay) vars['--reveal-delay'] = `${delay}ms`;
  if (distance !== undefined) vars['--reveal-y'] = `${distance}px`;
  return (
    <Tag
      ref={ref}
      className={cx('reveal', fade && 'reveal-fade', inView && 'is-in', className)}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function Stagger({
  as: Tag = 'div',
  className,
  style,
  step,
  delay = 0,
  inView: options,
  children,
  ...rest
}: TriggerProps & {
  /** ms between two children. Default 70 (--stagger-step). */
  step?: number;
  /** ms before the first child. */
  delay?: number;
}) {
  const [ref, inView] = useInView<HTMLElement>(options);
  const vars: Record<string, string> = {};
  if (step !== undefined) vars['--stagger-step'] = `${step}ms`;
  if (delay) vars['--stagger-delay'] = `${delay}ms`;
  return (
    <Tag ref={ref} className={cx('stagger', inView && 'is-in', className)} style={{ ...vars, ...style }} {...rest}>
      {children}
    </Tag>
  );
}

export function InView({ as: Tag = 'div', className, style, inView: options, children, ...rest }: TriggerProps) {
  const [ref, inView] = useInView<HTMLElement>(options);
  return (
    <Tag ref={ref} className={cx('draw-scope', inView && 'is-in', className)} style={style} {...rest}>
      {children}
    </Tag>
  );
}
