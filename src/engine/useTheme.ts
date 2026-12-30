import { useCallback, useEffect, useState } from 'react';

export type ThemeChoice = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'enzimas-theme';
const ORDER: ThemeChoice[] = ['system', 'light', 'dark'];

function readStoredChoice(): ThemeChoice {
  if (typeof window === 'undefined') return 'system';
  const stored = readStorage(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Maneja la preferencia de tema del usuario: 'system' sigue automáticamente
 * al sistema operativo (y reacciona si el usuario lo cambia en caliente),
 * 'light'/'dark' son elecciones explícitas que se guardan en localStorage.
 * Aplica el resultado como atributo data-theme en <html>, que es lo que
 * consume index.css.
 */
export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(readStoredChoice);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystemDark(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolved: ResolvedTheme = choice === 'system' ? (systemDark ? 'dark' : 'light') : choice;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolved);
  }, [resolved]);

  const cycle = useCallback(() => {
    setChoice((cur) => {
      const next = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length];
      writeStorage(STORAGE_KEY, next);
      return next;
    });
  }, []);

  return { choice, resolved, cycle };
}
