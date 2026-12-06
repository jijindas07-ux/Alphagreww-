import { useEffect, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'alphagrew_theme';

function getSavedTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyThemeToDocument(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

let currentTheme: Theme = getSavedTheme();
const listeners = new Set<() => void>();

function setThemeState(nextTheme: Theme) {
  if (currentTheme === nextTheme) return;
  currentTheme = nextTheme;
  applyThemeToDocument(nextTheme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // Ignore storage quota/privacy mode errors
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Theme {
  return currentTheme;
}

// Ensure initial DOM state matches saved preference (defaulting to light)
applyThemeToDocument(currentTheme);

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, (): Theme => 'light');

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) {
        const next: Theme = event.newValue === 'dark' ? 'dark' : 'light';
        currentTheme = next;
        applyThemeToDocument(next);
        listeners.forEach((listener) => listener());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setTheme = (nextTheme: Theme) => {
    setThemeState(nextTheme);
  };

  const toggleTheme = () => {
    setThemeState(currentTheme === 'light' ? 'dark' : 'light');
  };

  return { theme, setTheme, toggleTheme, isDark: theme === 'dark' };
}
