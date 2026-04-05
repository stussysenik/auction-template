import { useState, useRef, useCallback } from 'react';
import styles from './ColorPalette.module.css';

export interface ColorSwatch {
  hex: string;
  coverage_pct: number;
}

interface ColorPaletteProps {
  colors: ColorSwatch[];
}

export function ColorPalette({ colors }: ColorPaletteProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  const getIndexFromPosition = useCallback((clientX: number) => {
    if (!stripRef.current || !colors.length) return null;
    const rect = stripRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const pct = x / rect.width;

    const totalCoverage = colors.reduce((sum, c) => sum + c.coverage_pct, 0);
    let accumulated = 0;
    for (let i = 0; i < colors.length; i++) {
      accumulated += colors[i].coverage_pct / totalCoverage;
      if (pct <= accumulated) return i;
    }
    return colors.length - 1;
  }, [colors]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    const idx = getIndexFromPosition(e.clientX);
    setSelectedIndex(idx);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const idx = getIndexFromPosition(e.clientX);
    setSelectedIndex(idx);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleSwatchClick = (index: number) => {
    setSelectedIndex(selectedIndex === index ? null : index);
  };

  if (!colors.length) return null;

  const selected = selectedIndex !== null ? colors[selectedIndex] : null;

  return (
    <div className={styles.container} data-testid="color-palette">
      <div
        ref={stripRef}
        className={styles.strip}
        role="slider"
        aria-label="Color palette range slider"
        aria-valuemin={0}
        aria-valuemax={colors.length - 1}
        aria-valuenow={selectedIndex ?? undefined}
        aria-valuetext={selected ? `${selected.hex} — ${selected.coverage_pct.toFixed(1)}%` : undefined}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex((prev) => Math.min((prev ?? -1) + 1, colors.length - 1));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex((prev) => Math.max((prev ?? 1) - 1, 0));
          }
        }}
      >
        {colors.map((color, i) => (
          <div
            key={`${color.hex}-${i}`}
            className={`${styles.swatch} ${selectedIndex === i ? styles.swatchSelected : ''}`}
            style={{
              backgroundColor: color.hex,
              flexGrow: color.coverage_pct,
              minWidth: '2px',
            }}
            onClick={() => handleSwatchClick(i)}
            aria-label={`${color.hex} — ${color.coverage_pct.toFixed(1)}%`}
          />
        ))}
      </div>

      {selected && (
        <div className={styles.picker}>
          <div
            className={styles.pickerSwatch}
            style={{ backgroundColor: selected.hex }}
          />
          <div className={styles.pickerInfo}>
            <span className={styles.pickerHex}>{selected.hex}</span>
            <span className={styles.pickerCoverage}>{selected.coverage_pct.toFixed(1)}%</span>
          </div>
          <span className={styles.pickerIndex}>
            {(selectedIndex ?? 0) + 1} / {colors.length}
          </span>
        </div>
      )}
    </div>
  );
}
