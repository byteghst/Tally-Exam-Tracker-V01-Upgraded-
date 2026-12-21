import { motion, useReducedMotion } from 'framer-motion';

const CLIMB = 'M-4 176 L62 138 L104 150 L164 102 L210 120 L298 46';
const RIDGE = `${CLIMB} L352 104 L404 82`;
const EXAMS = [[62, 138], [164, 102]] as const;

/** A score climb: each dot is an exam, the dips are the bad days, the flag is the goal. */
export function ScoreMountain({ className }: { className?: string }) {
  const still = useReducedMotion();
  const appear = (delay: number) => ({
    initial: still ? false : ({ opacity: 0, scale: 0 } as const),
    animate: { opacity: 1, scale: 1 },
    transition: { delay, type: 'spring' as const, stiffness: 300, damping: 18 }
  });

  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden focusable="false" className={className}>
      <circle cx="298" cy="46" r="38" fill="#FE5018" opacity="0.14" />
      <path d="M-4 150 L70 84 L122 122 L214 62 L274 112 L342 76 L404 126 V204 H-4Z" fill="#26337A" />
      <path d={`${RIDGE} V204 H-4Z`} fill="#34479F" />
      <path d="M298 46 L272 68 L287 65 L297 76 L308 64 L322 72Z" fill="#FFFFFF" />
      <motion.path
        d={CLIMB}
        fill="none"
        stroke="#FE5018"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={still ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.3, duration: 1.6, ease: 'easeInOut' }}
      />
      {EXAMS.map(([x, y], i) => (
        <motion.circle key={x} cx={x} cy={y} r="6" fill="#FFFFFF" stroke="#FE5018" strokeWidth="3" {...appear(0.7 + i * 0.5)} />
      ))}
      <motion.g {...appear(1.85)} style={{ originX: 0, originY: 1 }}>
        <path d="M298 46 V14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <path d="M299 15 L324 22 L299 31Z" fill="#FE5018" />
      </motion.g>
      <path d="M-4 188 L90 166 L180 190 L286 160 L404 184 V204 H-4Z" fill="#1B2559" />
    </svg>
  );
}
