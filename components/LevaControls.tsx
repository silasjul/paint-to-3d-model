'use client';

import { useEffect, useState } from 'react';
import { LevaPanel, useCreateStore } from 'leva';
import { usePaintbrushTweaks } from '@/hooks/leva/usePaintbrushTweaks';
import { useHdriTweaks } from '@/hooks/leva/useHdriTweaks';
import { usePaintTweaks } from '@/hooks/leva/usePaintTweaks';
import { useGlassCardTweaks } from '@/hooks/leva/useGlassCardTweaks';

export default function LevaControls() {
  // Dedicated store + LevaPanel instead of the global <Leva />: hooks bound to a
  // store are never "global panel" hooks, so leva can't auto-mount its own
  // #leva__root panel (which ignores `hidden`) on strict-mode/HMR remounts.
  const store = useCreateStore();
  usePaintbrushTweaks(store);
  useHdriTweaks(store);
  usePaintTweaks(store);
  useGlassCardTweaks(store);

  const [hidden, setHidden] = useState(true);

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

  return <LevaPanel store={store} collapsed hidden={hidden} />;
}
