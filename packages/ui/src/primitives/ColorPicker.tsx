import { useState, useCallback, useId, type ChangeEvent } from 'react';
import { isValidHex, normalizeHex } from '../lib/hex';
import styles from './ColorPicker.module.css';

interface ColorPickerProps {
  /** Current hex color value (e.g. "#39FF14") */
  value: string;
  /** Called with a normalized #RRGGBB hex string on valid change */
  onChange: (hex: string) => void;
  /** Accessible label displayed above the picker */
  label?: string;
  /** Called when user clicks the reset button. Button hidden if omitted. */
  onReset?: () => void;
}

/**
 * ColorPicker — native color swatch + hex text input.
 *
 * Combines a circular `<input type="color">` swatch with a monospace
 * hex text field. Invalid hex input shows an inline error state.
 * An optional reset button restores a default value.
 */
export function ColorPicker({ value, onChange, label, onReset }: ColorPickerProps) {
  const autoId = useId();
  const inputId = label
    ? `color-${label.toLowerCase().replace(/\s+/g, '-')}`
    : `color-${autoId}`;

  const [textValue, setTextValue] = useState(value);
  const [error, setError] = useState<string | null>(null);

  /** Sync text field when the swatch changes (always valid) */
  const handleSwatchChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const hex = e.target.value.toUpperCase();
      setTextValue(hex);
      setError(null);
      onChange(hex);
    },
    [onChange],
  );

  /** Validate and propagate text input */
  const handleTextChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      setTextValue(raw);

      if (!raw) {
        setError(null);
        return;
      }

      if (isValidHex(raw)) {
        const normalized = normalizeHex(raw);
        if (normalized) {
          setError(null);
          onChange(normalized);
        }
      } else {
        setError('Invalid hex');
      }
    },
    [onChange],
  );

  /** Ensure the swatch gets a valid 6-digit lowercase hex */
  const swatchValue = normalizeHex(value)?.toLowerCase() ?? '#000000';

  return (
    <div className={styles.wrapper}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <div className={styles.controls}>
        <input
          type="color"
          id={inputId}
          className={styles.swatch}
          value={swatchValue}
          onChange={handleSwatchChange}
          aria-label={label ?? 'Color picker'}
        />

        <input
          type="text"
          className={`${styles.hexInput} ${error ? styles.hexInputError : ''}`}
          value={textValue}
          onChange={handleTextChange}
          placeholder="#000000"
          spellCheck={false}
          aria-label={`${label ?? 'Color'} hex value`}
          aria-invalid={error ? true : undefined}
        />

        {onReset && (
          <button
            type="button"
            className={styles.resetButton}
            onClick={onReset}
            aria-label={`Reset ${label ?? 'color'}`}
          >
            Reset
          </button>
        )}
      </div>

      {error && (
        <span className={styles.errorMessage} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
