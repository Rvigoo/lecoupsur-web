'use client';

import React from 'react';
import { MotionConfig } from 'motion/react';

/** Global Motion configuration respecting user reduced-motion preferences. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
