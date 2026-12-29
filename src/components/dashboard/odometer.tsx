import type { CSSProperties } from 'react';
import styles from './odometer.module.css';

function Digit({ digit, index, loading }: { digit: number; index: number; loading: boolean }) {
  const steps = 10 + digit;
  const duration = loading ? 650 + index * 150 : 850 + Math.min(index, 5) * 40;

  return (
    <span className={styles.digit}>
      <span className={styles.digitWidth}>{digit}</span>
      <span className={styles.reel} style={{ '--steps': steps, '--duration': `${duration}ms` } as CSSProperties}>
        {Array.from({ length: steps + 1 }, (_, step) => (
          <span key={step}>{step % 10}</span>
        ))}
      </span>
    </span>
  );
}

export function Odometer({ value }: { value: string | null }) {
  if (value === null) {
    return (
      <>
        <span className="sr-only">Loading count</span>
        <span aria-hidden="true" className={`${styles.loading} opacity-50 motion-reduce:hidden`}>
          {[0, 1, 2].map((index) => <Digit key={index} digit={0} index={index} loading />)}
        </span>
        <span aria-hidden="true" className="hidden opacity-50 motion-reduce:inline">—</span>
      </>
    );
  }

  if (!/[1-9]/.test(value)) return <>{value}</>;

  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" key={value}>
        {Array.from(value, (character, index) => (
          /[0-9]/.test(character)
            ? <Digit key={index} digit={Number(character)} index={index} loading={false} />
            : <span key={index}>{character}</span>
        ))}
      </span>
    </>
  );
}
