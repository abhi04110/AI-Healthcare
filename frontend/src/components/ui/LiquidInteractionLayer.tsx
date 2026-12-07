import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'button, a[href], [role="button"], select, input[type="submit"], input[type="button"], [data-liquid]';

export function LiquidInteractionLayer() {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.matches) return;

    let activeEl: HTMLElement | null = null;

    const handlePointerMove = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;

      if (activeEl && activeEl !== target) {
        activeEl.style.removeProperty('--water-x');
        activeEl.style.removeProperty('--water-y');
      }
      activeEl = target;

      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      target.style.setProperty('--water-x', `${x.toFixed(1)}%`);
      target.style.setProperty('--water-y', `${y.toFixed(1)}%`);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;

      const target = (event.target as Element | null)?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      const size = target ? Math.max(96, Math.min(220, Math.max(target.offsetWidth, target.offsetHeight) * 1.15)) : 120;

      const ripple = document.createElement('span');
      ripple.className = 'water-click-ripple';
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;

      overlay.appendChild(ripple);

      const cleanup = () => {
        ripple.remove();
      };
      ripple.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 800);
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerdown', handlePointerDown);
      if (activeEl) {
        activeEl.style.removeProperty('--water-x');
        activeEl.style.removeProperty('--water-y');
      }
    };
  }, []);

  return <div ref={overlayRef} className="water-ripple-overlay" aria-hidden="true" />;
}
