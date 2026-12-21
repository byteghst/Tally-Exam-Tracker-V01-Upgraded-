import { motion, useReducedMotion } from 'framer-motion';

const BARS = [[376, 92], [515, 89], [651, 88], [787, 91]] as const;

interface TallyMarkProps {
  size?: number;
  className?: string;
  /** Bars rise, then the stroke sweeps across. */
  animate?: boolean;
}

/**
 * The Tally logo, exactly as designed: a black tile with four white bars and
 * one orange stroke. Drawn as inline SVG from the same measurements as the
 * launcher icon (scripts/build-icons.mjs), so the logo inside the app and the
 * icon on the home screen can never drift apart.
 */
export function TallyMark({ size = 32, className, animate = false }: TallyMarkProps) {
  const still = useReducedMotion();
  const play = animate && !still;

  return (
    <svg width={size} height={size} viewBox="0 0 1254 1254" aria-hidden focusable="false" className={className}>
      <rect width="1254" height="1254" rx="274" fill="#000000" />
      {BARS.map(([x, width], i) => (
        <motion.rect
          key={x}
          x={x}
          width={width}
          fill="#FFFFFF"
          initial={play ? { y: 927, height: 0 } : false}
          animate={{ y: 316, height: 611 }}
          transition={{ delay: i * 0.09, duration: 0.4, ease: 'easeOut' }}
        />
      ))}
      <motion.polygon
        points="248,702 1006,374 1006,474 248,801"
        fill="#FE5018"
        initial={play ? { clipPath: 'inset(0% 0% 0% 100%)' } : false}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ delay: 0.5, duration: 0.35 }}
      />
    </svg>
  );
}
