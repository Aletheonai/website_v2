/*
 * <Tilt> — a panel that leans slightly towards the cursor (≤ 4°) and springs back when it leaves.
 *
 *   <Tilt max={3} className="stage">
 *     <CallConsole />
 *   </Tilt>
 *
 * Fine pointers only; nothing with reduced motion or on touch (it renders a plain wrapper). The transform is written
 * to CSS variables (--tilt-x, --tilt-y) on the element, so moving the cursor never re-renders React. Spring-back is
 * the .tilt transition (--duration-settle, --ease-settle). The old `spotlight` prop (a cursor glow) is retired: glows
 * are banned, so it is accepted and ignored.
 */
import { useEffect, useRef, type ElementType, type ReactNode } from 'react';
import { REDUCED_MOTION, matches, useFinePointer } from './media';

type TiltProps = {
  /** Largest lean in degrees; clamped to 4. Default 3. */
  max?: number;
  /** @deprecated Retired (no glows); ignored. */
  spotlight?: boolean;
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

export function Tilt({ max = 3, as: Tag = 'div', className = '', children }: TiltProps) {
  const ref = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const limit = Math.min(Math.abs(max), 4);

  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || matches(REDUCED_MOTION)) return;
    let raf = 0;
    let rx = 0;
    let ry = 0;

    const write = () => {
      raf = 0;
      el.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      rx = -ny * limit;
      ry = nx * limit;
      el.classList.add('is-tracking');
      if (!raf) raf = requestAnimationFrame(write);
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      el.classList.remove('is-tracking');
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [fine, limit]);

  return (
    <Tag ref={ref} className={`tilt ${className}`}>
      {children}
    </Tag>
  );
}
