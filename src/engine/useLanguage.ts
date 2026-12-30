import { useCallback, useEffect, useState } from 'react';
import type { Lang } from './types';

import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'enzimas-lang';

function detectBrowserLang(): Lang {
  if (typeof navigator === 'undefined') return 'en';
  const candidates = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  const raw = (candidates[0] || 'en').toLowerCase();
  return raw.startsWith('es') ? 'es' : 'en';
}

function readInitialLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const stored = readStorage(STORAGE_KEY);
  return stored === 'en' || stored === 'es' ? stored : detectBrowserLang();
}

/**
 * Maneja el idioma de la UI: se autodetecta desde el navegador la primera
 * vez (navigator.language), y a partir de ahí respeta la elección explícita
 * del usuario, guardada en localStorage. Aplica el resultado como atributo
 * lang en <html>.
 */
export function useLanguage() {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    writeStorage(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  const toggle = useCallback(() => {
    setLangState((cur) => {
      const next: Lang = cur === 'en' ? 'es' : 'en';
      writeStorage(STORAGE_KEY, next);
      return next;
    });
  }, []);

  return { lang, setLang, toggle };
}
