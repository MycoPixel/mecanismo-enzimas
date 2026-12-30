import type { Lang } from '../engine/types';
import { tr } from '../i18n/strings';

interface LanguageToggleProps {
  lang: Lang;
  onToggle: () => void;
}

export function LanguageToggle({ lang, onToggle }: LanguageToggleProps) {
  return (
    <button
      className="chip-btn"
      onClick={onToggle}
      title={tr('langToggleTitle', lang)}
      aria-label={`${tr('langToggleTitle', lang)}: ${lang === 'en' ? 'English' : 'Español'}`}
    >
      {lang === 'en' ? 'EN' : 'ES'}
    </button>
  );
}
