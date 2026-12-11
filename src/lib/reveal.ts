import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Gentle entrance for anything marked data-reveal. Content is ALWAYS visible without
 * JavaScript and for people who prefer reduced motion: the hidden state is only added
 * here, right before the observer starts (never hide content in plain CSS).
 */
export function useReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'));
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) {
        el.classList.add('is-in');
        continue;
      }
      el.classList.add('reveal-ready');
      io.observe(el);
    }
    return () => io.disconnect();
  }, [pathname]);
}
