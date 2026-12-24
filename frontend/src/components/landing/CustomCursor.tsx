import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]';

/**
 * Active Theory–inspired precision industrial cursor for fine-pointer desktop devices.
 * - Automatically disabled on touch/mobile and when prefers-reduced-motion is active.
 * - Pure GPU-composited transform updates inside rAF; zero React re-renders on mousemove.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEnabled = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };
    syncEnabled();

    finePointer.addEventListener('change', syncEnabled);
    reducedMotion.addEventListener('change', syncEnabled);
    return () => {
      finePointer.removeEventListener('change', syncEnabled);
      reducedMotion.removeEventListener('change', syncEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovering = false;
    let pressed = false;
    let rafId = 0;
    let destroyed = false;

    const updateVisualState = () => {
      const opacity = visible ? '1' : '0';
      dot.style.opacity = opacity;
      ring.style.opacity = opacity;

      if (hovering) {
        ring.style.width = pressed ? '38px' : '48px';
        ring.style.height = pressed ? '38px' : '48px';
        ring.style.borderColor = 'rgba(53, 183, 161, 0.9)';
        ring.style.backgroundColor = 'rgba(53, 183, 161, 0.08)';
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(0.55)`;
        dot.style.backgroundColor = '#D9B77E';
      } else {
        ring.style.width = pressed ? '24px' : '32px';
        ring.style.height = pressed ? '24px' : '32px';
        ring.style.borderColor = 'rgba(53, 183, 161, 0.48)';
        ring.style.backgroundColor = 'transparent';
        dot.style.backgroundColor = '#35B7A1';
      }
    };

    const tick = () => {
      if (destroyed) return;
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;

      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${hovering ? 0.55 : pressed ? 1.35 : 1})`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        visible = true;
      }
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const isInteractive = Boolean(el?.closest(INTERACTIVE_SELECTOR));
      if (isInteractive !== hovering) {
        hovering = isInteractive;
        updateVisualState();
      } else {
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
    };

    const onDown = () => {
      pressed = true;
      updateVisualState();
    };

    const onUp = () => {
      pressed = false;
      updateVisualState();
    };

    const onLeave = () => {
      visible = false;
      hovering = false;
      pressed = false;
      updateVisualState();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] hidden lg:block">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-[#35B7A1]/50 opacity-0 will-change-transform"
        style={{
          transition: 'width 200ms cubic-bezier(0.22,1,0.36,1), height 200ms cubic-bezier(0.22,1,0.36,1), border-color 180ms ease, background-color 180ms ease, opacity 180ms ease',
        }}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#35B7A1] opacity-0 will-change-transform"
        style={{
          transition: 'background-color 180ms ease, opacity 180ms ease',
        }}
      />
    </div>
  );
}
