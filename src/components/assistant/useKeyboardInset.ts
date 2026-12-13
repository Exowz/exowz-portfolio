'use client';

import { useEffect, useState } from 'react';
import { keyboardInset } from './assistantLayout';

export function useKeyboardInset(enabled: boolean): number {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const viewport = window.visualViewport;
    if (!viewport) {
      setInset(0);
      return;
    }

    const update = () => setInset(keyboardInset(window.innerHeight, viewport));
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, [enabled]);

  return enabled && typeof window !== 'undefined' && window.visualViewport ? inset : 0;
}
