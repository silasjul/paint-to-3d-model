'use client';

import { useState } from 'react';
import ReactDOM from 'react-dom';
import { useLoadingStore } from '@/stores/loadingStore';

export default function LoadingScreen() {
  const done = useLoadingStore((s) => s.assetsReady);
  const [removed, setRemoved] = useState(false);

  ReactDOM.preload('/loading_screen.png.png', { as: 'image' });

  if (removed) return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-black transition-opacity duration-1000 ease-out ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      onTransitionEnd={() => done && setRemoved(true)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/loading_screen.png.png" alt="" className="h-full w-full object-cover" />
    </div>
  );
}
