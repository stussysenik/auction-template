import { getContrastRatio, meetsAA } from '../lib/contrast';
import { isValidHex } from '../lib/hex';
import styles from './ContrastBadge.module.css';

interface ContrastBadgeProps {
  /** Foreground (text) hex color */
  foreground: string;
  /** Background hex color */
  background: string;
}

/**
 * ContrastBadge — displays a pass/fail WCAG AA pill with the
 * computed contrast ratio.
 *
 * Green pill for >= 4.5:1 (AA pass), red pill for fail.
 * Shows "---" if either color is invalid.
 */
export function ContrastBadge({ foreground, background }: ContrastBadgeProps) {
  const valid = isValidHex(foreground) && isValidHex(background);

  if (!valid) {
    return (
      <span className={`${styles.badge} ${styles.fail}`} aria-label="Invalid colors">
        <span>AA</span>
        <span className={styles.ratio}>---</span>
      </span>
    );
  }

  const ratio = getContrastRatio(foreground, background);
  const pass = meetsAA(foreground, background);
  const rounded = ratio.toFixed(1);

  return (
    <span
      className={`${styles.badge} ${pass ? styles.pass : styles.fail}`}
      role="status"
      aria-label={`Contrast ratio ${rounded} to 1, ${pass ? 'passes' : 'fails'} WCAG AA`}
    >
      <span>{pass ? 'AA Pass' : 'AA Fail'}</span>
      <span className={styles.ratio}>{rounded}:1</span>
    </span>
  );
}
