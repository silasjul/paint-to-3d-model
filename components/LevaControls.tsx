'use client';

import { Leva } from 'leva';
import { useCubeTweaks } from '@/hooks/leva/useCubeTweaks';

export default function LevaControls() {
  useCubeTweaks();

  return <Leva collapsed />;
}
