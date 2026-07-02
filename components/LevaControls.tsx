'use client';

import { useEffect, useState } from 'react';
import { Leva } from 'leva';
import { useModelsTweaks } from '@/hooks/leva/useModelsTweaks';
import { useHdriTweaks } from '@/hooks/leva/useHdriTweaks';

export default function LevaControls() {
  useModelsTweaks();
  useHdriTweaks();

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
