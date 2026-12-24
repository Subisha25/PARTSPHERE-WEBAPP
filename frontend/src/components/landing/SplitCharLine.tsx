import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { EASE_PREMIUM } from './MotionPrimitives';

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Splits a headline line into single individually animated characters (NO duplicate DOM glyphs).
 * Each character enters from alternating vertical directions inside a clipped mask and gently
 * responds on hover without ever duplicating text vertically.
 */
export function SplitCharLine({
  text,
  className = '',
  delayBase = 0,
  immediate = false,
}: {
  text: string;
  className?: string;
  delayBase?: number;
  immediate?: boolean;
}) {
  const chars = useMemo(
    () =>
      text.split('').map((ch, idx) => {
        const isSpace = ch === ' ';
        const dir = (idx % 2 === 0 ? 1 : -1) * (pseudoRand(idx + 5) > 0.72 ? -1 : 1);
        const delay = delayBase + idx * 0.028 + pseudoRand(idx + 11) * 0.03;
        return { key: `${idx}-${isSpace ? 'sp' : ch}`, ch, isSpace, dir, delay };
      }),
    [text, delayBase],
  );

  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      {chars.map((item) =>
        item.isSpace ? (
          <span key={item.key} className="inline-block w-[0.26em]" aria-hidden="true">
            &nbsp;
          </span>
        ) : (
          <span key={item.key} className="sp-char-mask" aria-hidden="true">
            {immediate ? (
              <motion.span
                initial={{ y: item.dir > 0 ? '105%' : '-105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.68, delay: item.delay, ease: EASE_PREMIUM }}
                className="sp-char-single"
              >
                {item.ch}
              </motion.span>
            ) : (
              <motion.span
                initial={{ y: item.dir > 0 ? '105%' : '-105%', opacity: 0 }}
                whileInView={{ y: '0%', opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: item.delay, ease: EASE_PREMIUM }}
                className="sp-char-single"
              >
                {item.ch}
              </motion.span>
            )}
          </span>
        ),
      )}
    </span>
  );
}
