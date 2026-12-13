'use client';

import { useEffect, useRef } from 'react';
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { GLOW_RUSH_MS, GLOW_SPEED, glowOpacity, type GlowMode } from './assistantLayout';

export function AssistantGlow({ mode }: { mode: GlowMode }) {
  const reduceMotion = useReducedMotion();
  const rotate = useMotionValue(0);
  const speed = useSpring(GLOW_SPEED.idle, { bounce: 0, visualDuration: 0.8 });
  const previousMode = useRef(mode);

  useEffect(() => {
    const rush = previousMode.current === 'idle' && mode === 'busy';
    previousMode.current = mode;

    if (mode === 'idle') {
      speed.set(GLOW_SPEED.idle);
      return;
    }

    speed.set(rush ? GLOW_SPEED.rush : GLOW_SPEED.busy);
    if (!rush) return;

    const timer = window.setTimeout(() => speed.set(GLOW_SPEED.busy), GLOW_RUSH_MS);
    return () => window.clearTimeout(timer);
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
      animate={reduceMotion ? { opacity: glowOpacity(mode) } : { opacity: glowOpacity(mode), scale: 1 }}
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
