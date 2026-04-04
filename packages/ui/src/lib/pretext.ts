/**
 * Pretext integration for zero-DOM-reflow text measurement.
 *
 * @chenglou/pretext will be integrated when available.
 * For now, provides a fallback that uses a rough character-based estimate.
 * In production, this would use Pretext.prepare() and Pretext.layout()
 * to measure text layout without triggering reflows.
 */
export function measureText(
  text: string,
  _font: string,
  maxWidth: number
): { width: number; height: number } {
  // Rough estimate: ~8px per character at default font size,
  // 20px line height per wrapped line
  const charsPerLine = Math.max(1, Math.floor(maxWidth / 8));
  const lineCount = Math.ceil(text.length / charsPerLine);
  return { width: maxWidth, height: 20 * lineCount };
}
