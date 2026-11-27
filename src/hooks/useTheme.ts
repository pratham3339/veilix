/**
 * VEILIX Theme Hook
 * Manages light/dark/system theme preference via class on <html>
 * and localStorage persistence (theme preference only, no document data).
 */

import { useEffect, useState, useCallback } from 'react';
import type { Theme } from '@/types';

const STORAGE_KEY = 'veilix_theme_v1';

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light');
  const [resolved, setResolved] = useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = getStoredTheme();
    setTheme(stored);
    updateResolved(stored);
  }, []);

  const updateResolved = useCallback((t: Theme) => {
    if (typeof window === 'undefined') return;
    if (t === 'system') {
      setResolved(getSystemTheme());
    } else {
      setResolved(t);
    }
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(t === 'system' ? getSystemTheme() : t);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    updateResolved(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme, mounted, updateResolved]);

  // Listen to system preference changes when in system mode
  useEffect(() => {
    if (!mounted || theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => updateResolved('system');
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [theme, mounted, updateResolved]);

  return { theme, resolved, setTheme, mounted };
}
