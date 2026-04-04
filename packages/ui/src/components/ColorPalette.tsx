import { useState } from 'react';
import styles from './ColorPalette.module.css';

export interface ColorSwatch {
  hex: string;
  coverage_pct: number;
}

interface ColorPaletteProps {
  colors: ColorSwatch[];
}

export function ColorPalette({ colors }: ColorPaletteProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!colors.length) return null;

  return (
    <div className={styles.strip} role="list" aria-label="Color palette">
      {colors.map((color, i) => (
        <div
          key={`${color.hex}-${i}`}
          className={styles.swatch}
          role="listitem"
          style={{
            backgroundColor: color.hex,
            /* Proportional width with 2px minimum */
            flexGrow: color.coverage_pct,
            minWidth: '2px',
          }}
          onMouseEnter={() => setHoveredIndex(i)}
          onMouseLeave={() => setHoveredIndex(null)}
          aria-label={`${color.hex} — ${color.coverage_pct.toFixed(1)}%`}
        >
          {hoveredIndex === i && (
            <span className={styles.tooltip}>
              {color.hex}
              <br />
              {color.coverage_pct.toFixed(1)}%
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
