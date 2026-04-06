/**
 * Hex color validation and normalization utilities.
 *
 * Used by ColorPicker and theme-import logic to ensure
 * consistent `#RRGGBB` format throughout the system.
 */

/** Pattern for 3-digit shorthand hex: `#RGB` or `RGB` */
const HEX3 = /^#?([0-9a-fA-F]{3})$/;

/** Pattern for full 6-digit hex: `#RRGGBB` or `RRGGBB` */
const HEX6 = /^#?([0-9a-fA-F]{6})$/;

/**
 * Check whether a string is a valid hex color.
 * Accepts `#RGB`, `#RRGGBB`, `RGB`, and `RRGGBB`.
 */
export function isValidHex(str: string): boolean {
  return HEX3.test(str) || HEX6.test(str);
}

/**
 * Normalize a hex color string to uppercase `#RRGGBB` format.
 *
 * - Strips or adds the leading `#`
 * - Expands 3-digit shorthand (`#ABC` -> `#AABBCC`)
 * - Uppercases all characters
 *
 * Returns `null` for invalid input instead of throwing.
 */
export function normalizeHex(str: string): string | null {
  const match3 = str.match(HEX3);
  if (match3) {
    const [r, g, b] = match3[1];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }

  const match6 = str.match(HEX6);
  if (match6) {
    return `#${match6[1].toUpperCase()}`;
  }

  return null;
}
