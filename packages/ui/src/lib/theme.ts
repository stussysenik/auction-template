export function setTheme(themeName: string | null) {
  if (themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

export function getTheme(): string | null {
  return document.documentElement.getAttribute('data-theme');
}

export function applyTheme(themeName: string) {
  document.documentElement.dataset.theme = themeName;
}

export function clearTheme() {
  delete document.documentElement.dataset.theme;
}
