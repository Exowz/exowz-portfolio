'use client';

import { useState } from 'react';
import { bootJustPlayed } from '@/lib/boot';

/**
 * True when the intro just finished, so home content should animate in. False
 * on a server-rendered load: the content is already painted, and an initial
 * opacity of 0 would hide it until JavaScript runs. Read once per mount, so
 * the server render and hydration agree.
 */
export function useBootEntrance(): boolean {
  const [entrance] = useState(bootJustPlayed);
  return entrance;
}
