import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

interface ScrollFloatTextProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'down';
  as?: 'div' | 'h1' | 'h2' | 'h3' | 'p';
}

function ScrollFloatText({
  children,
  className = '',
  direction = 'up',
  as = 'div',
}: ScrollFloatTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Tracks this element's own scroll progress through the viewport, so the
  // effect stays correct after layout shifts (images loading, language
  // changes) instead of relying on a position captured once at mount.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const rawY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    direction === 'up' ? [40, 0, -40] : [-40, 0, 40]
  );
  const rawOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  const y = prefersReducedMotion ? 0 : rawY;
  const opacity = prefersReducedMotion ? 1 : rawOpacity;

  const MotionTag = (motion as unknown as Record<string, typeof motion.div>)[as] ?? motion.div;

  return (
    <MotionTag ref={ref} style={{ y, opacity }} className={className}>
      {children}
    </MotionTag>
  );
}

export default ScrollFloatText;
