/*
 * The website's motion toolkit (docs/aletheon-design-guide.md, "Motion"). The hooks say when; CSS in
 * src/styles/index.css says how (.reveal, .stagger, .draw, .draw-x, .count, .lift, arrow nudge, .underline-draw).
 */
export { usePrefersReducedMotion } from './usePrefersReducedMotion';
export { useInView, useActive, usePageVisible, type InViewOptions } from './useInView';
export { Reveal, Stagger, InView } from './Reveal';
export { CountUp, parseCount } from './CountUp';
export { DrawPath, DrawRule } from './Draw';
