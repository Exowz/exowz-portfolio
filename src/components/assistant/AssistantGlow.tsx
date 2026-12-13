'use client';

import { useEffect } from 'react';
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { GlowMode } from './assistantLayout';

export function AssistantGlow({ mode }: { mode: GlowMode }) {
  const reduceMotion = useReducedMotion();
  const rotate = useMotionValue(0);
  const speed = useSpring(30, { bounce: 0, visualDuration: 0.8 });

  useEffect(() => {
    speed.set(mode === 'busy' ? 110 : 30);
  }, [mode, speed]);

  useEffect(() => {
    if (reduceMotion) rotate.set(0);
  }, [reduceMotion, rotate]);

  useAnimationFrame((_time, delta) => {
    if (reduceMotion) return;
    rotate.set((rotate.get() + speed.get() * delta / 1000) % 360);
  });

  return (
    <motion.div
      aria-hidden
      className="assistant-glow"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
      animate={reduceMotion ? { opacity: mode === 'busy' ? 1 : 0.75 } : { opacity: mode === 'busy' ? 1 : 0.75, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', bounce: 0, visualDuration: 0.6 }}
    >
      <div className="assistant-glow__bloom">
        <motion.div className="assistant-glow__spin" style={{ rotate, x: '-50%', y: '-50%' }} />
      </div>
      <div className="assistant-glow__line">
        <motion.div className="assistant-glow__spin" style={{ rotate, x: '-50%', y: '-50%' }} />
      </div>
    </motion.div>
  );
}
