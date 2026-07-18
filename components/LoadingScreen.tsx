'use client';

import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

export default function LoadingScreen() {
  const [done, setDone] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    let started = useProgress.getState().active;
    const unsub = useProgress.subscribe((s) => {
      if (s.active) started = true;
      else if (started) setDone(true);
    });
    // Fallback in case all assets resolve before loading is ever observed (e.g. cached)
    const fallback = setTimeout(() => {
      if (!useProgress.getState().active) setDone(true);
    }, 2000);
    return () => {
      unsub();
      clearTimeout(fallback);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-1000 ease-out ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      onTransitionEnd={() => done && setRemoved(true)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/loading_screen.png.png" alt="" className="h-full w-full object-cover" />
    </div>
  );
}
