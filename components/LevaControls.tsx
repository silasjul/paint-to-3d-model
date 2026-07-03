'use client';

import { useEffect, useState } from 'react';
import { Leva } from 'leva';
import { usePaintbrushTweaks } from '@/hooks/leva/usePaintbrushTweaks';
import { useHdriTweaks } from '@/hooks/leva/useHdriTweaks';
import { usePaintTweaks } from '@/hooks/leva/usePaintTweaks';

export default function LevaControls() {
  usePaintbrushTweaks();
  useHdriTweaks();
  usePaintTweaks();

  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'h' && e.key !== 'H') return;
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable) return;
      setHidden((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return <Leva collapsed hidden={hidden} />;
}
