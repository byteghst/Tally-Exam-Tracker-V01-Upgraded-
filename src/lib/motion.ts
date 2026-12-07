import type { Transition, Variants } from 'framer-motion';

/**
 * Shared motion language: Material 3 Expressive "motion physics".
 * Movement and size use springy spatial motion (a little overshoot makes it feel
 * alive); colour and opacity use calm, non-bouncy effects motion. Everything
 * animates transform and opacity only, which keeps it smooth on mid-range phones.
 */

// Long, confident deceleration (used for fades and effects).
export const EASE_OUT: [number, number, number, number] = [0.34, 0.8, 0.34, 1];
// Spatial curves with overshoot, same as --ease-spatial* in globals.css.
export const EASE_SPATIAL: [number, number, number, number] = [0.38, 1.21, 0.22, 1];
export const EASE_SPATIAL_FAST: [number, number, number, number] = [0.42, 1.67, 0.21, 0.9];

/** Default spatial spring: quick with one soft overshoot. */
export const spring: Transition = { type: 'spring', stiffness: 380, damping: 26, mass: 0.8 };
/** Playful spring for small things (switches, pops, shape morphs). */
export const springBouncy: Transition = { type: 'spring', stiffness: 560, damping: 17, mass: 0.6 };
/** Calm spring for big surfaces (sheets, dialogs). */
export const springSlow: Transition = { type: 'spring', stiffness: 260, damping: 28, mass: 1 };

/** Parent variant: reveals its children one after another. */
export function staggerContainer(stagger = 0.07, delay = 0.04): Variants {
  return { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } };
}

/** Content springs up into place while fading in. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { ...spring, opacity: { duration: 0.35, ease: EASE_OUT } } }
};

/** A line drawing itself from left to right. */
export const drawX: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, ease: EASE_OUT } }
};

/** Text sliding up out of a clipped line (wrap in an overflow-hidden parent). */
export const maskUp: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 0.8, ease: EASE_SPATIAL } }
};

/** Small marks popping in with a springy overshoot; `custom` = index for a cascade. */
export const pop: Variants = {
  hidden: { scale: 0.3, opacity: 0 },
  show: (i: number = 0) => ({
    scale: 1,
    opacity: 1,
    transition: { ...springBouncy, delay: 0.2 + i * 0.05 }
  })
};
