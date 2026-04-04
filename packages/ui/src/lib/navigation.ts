/**
 * Navigate with View Transitions API support.
 *
 * Uses the View Transitions API (document.startViewTransition) when available
 * for smooth cross-page transitions. Falls back to immediate navigation
 * on browsers that don't support it yet.
 */
export function navigateWithTransition(navigate: (path: string) => void, path: string) {
  if (document.startViewTransition) {
    document.startViewTransition(() => navigate(path));
  } else {
    navigate(path);
  }
}
