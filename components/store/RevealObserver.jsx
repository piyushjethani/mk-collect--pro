'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.rv'));
    if (els.length === 0) return;

    const revealIfVisible = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 40) {
        el.classList.add('in');
        return true;
      }
      return false;
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '60px 0px 60px 0px' }
    );

    els.forEach((el, idx) => {
      if (el.classList.contains('in')) return;
      el.style.transitionDelay = `${(idx % 4) * 60}ms`;
      if (!revealIfVisible(el)) {
        io.observe(el);
      }
    });

    return () => io.disconnect();
  }, [pathname]);

  return null;
}
