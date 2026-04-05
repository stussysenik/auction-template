/**
 * Pretext — zero-DOM-reflow text measurement using an off-screen canvas.
 *
 * Canvas.measureText gives us the pixel width of a string at a given font
 * without touching the DOM or triggering layout/reflow. We then estimate
 * the number of wrapped lines given a container width and return the total
 * text block height. This lets GalleryGrid reserve the correct amount of
 * space for card text *before* the cards are painted, eliminating CLS.
 *
 * The API mirrors @chenglou/pretext's prepare/layout split so we can swap
 * in the real library later without changing call sites.
 */

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface PreparedText {
  text: string;
  fontFamily: string;
  fontSize: number;
}

/* ------------------------------------------------------------------ */
/*  prepare — capture text + font config (pure, no side effects)       */
/* ------------------------------------------------------------------ */

export function prepare(
  text: string,
  fontFamily: string,
  fontSize: number,
): PreparedText {
  return { text, fontFamily, fontSize };
}

/* ------------------------------------------------------------------ */
/*  layout — measure width via canvas and return estimated height      */
/* ------------------------------------------------------------------ */

/**
 * Singleton canvas so we don't allocate one per call.
 * Created lazily the first time layout() runs in a browser context.
 */
let _canvas: HTMLCanvasElement | null = null;

export function layout(prepared: PreparedText, containerWidth: number): number {
  // SSR / non-browser fallback
  if (typeof document === 'undefined') {
    return prepared.fontSize * 1.5;
  }

  if (!_canvas) {
    _canvas = document.createElement('canvas');
  }
  const ctx = _canvas.getContext('2d');
  if (!ctx) return prepared.fontSize * 1.5;

  ctx.font = `${prepared.fontSize}px ${prepared.fontFamily}`;
  const textWidth = ctx.measureText(prepared.text).width;
  const lineHeight = prepared.fontSize * 1.5;
  const lines = Math.max(1, Math.ceil(textWidth / containerWidth));
  return lines * lineHeight;
}

/* ------------------------------------------------------------------ */
/*  Legacy API — kept for backwards compatibility                      */
/* ------------------------------------------------------------------ */

export function measureText(
  text: string,
  _font: string,
  maxWidth: number,
): { width: number; height: number } {
  const prepared = prepare(text, _font || 'sans-serif', 16);
  const height = layout(prepared, maxWidth);
  return { width: maxWidth, height };
}
