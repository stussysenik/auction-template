/**
 * WCAG 2.1 contrast-ratio utilities.
 *
 * Implements the relative-luminance formula from
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 * and the contrast-ratio formula from
 * https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 */

/**
 * Convert a single 8-bit sRGB channel (0-255) to its linear-light value.
 * Values <= 0.04045 use a simple division; above that, the standard
 * gamma-expansion curve applies.
 */
function sRGBtoLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/**
 * Parse a hex color string into [R, G, B] channels (0-255).
 * Accepts `#RGB`, `#RRGGBB`, `RGB`, and `RRGGBB`.
 */
function hexToRGB(hex: string): [number, number, number] {
  let h = hex.replace(/^#/, '');

  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }

  if (h.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(h)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }

  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/**
 * Calculate the relative luminance of a hex color.
 * Returns a value between 0 (darkest black) and 1 (lightest white).
 *
 * Formula: L = 0.2126 * R + 0.7152 * G + 0.0722 * B
 * where R, G, B are linearized sRGB values.
 */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRGB(hex);
  return (
    0.2126 * sRGBtoLinear(r) +
    0.7152 * sRGBtoLinear(g) +
    0.0722 * sRGBtoLinear(b)
  );
}

/**
 * Calculate the WCAG 2.1 contrast ratio between two hex colors.
 * Returns a value between 1 (no contrast) and 21 (maximum contrast).
 *
 * The ratio is always expressed as the lighter luminance over the darker,
 * so argument order does not matter.
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check whether two colors meet the WCAG AA contrast requirement
 * for normal text (ratio >= 4.5:1).
 */
export function meetsAA(hex1: string, hex2: string): boolean {
  return getContrastRatio(hex1, hex2) >= 4.5;
}
