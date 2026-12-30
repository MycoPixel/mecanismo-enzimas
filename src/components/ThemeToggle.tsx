import type { ThemeChoice } from '../engine/useTheme';
import type { Lang } from '../engine/types';
import { tr, type UIKey } from '../i18n/strings';
import { Icon } from './icons';

const LABEL_KEY: Record<ThemeChoice, UIKey> = {
  system: 'themeSystem',
  light: 'themeLight',
  dark: 'themeDark',
};
const ICON = { system: 'auto', light: 'sun', dark: 'moon' } as const;

interface ThemeToggleProps {
  choice: ThemeChoice;
  onCycle: () => void;
  lang: Lang;
}

export function ThemeToggle({ choice, onCycle, lang }: ThemeToggleProps) {
  const label = tr(LABEL_KEY[choice], lang);
  return (
    <button
      className="chip-btn"
      onClick={onCycle}
      title={`${label}. ${tr('themeTitle', lang)}`}
      aria-label={`${tr('themeAria', lang)} ${label}. ${tr('themeAriaClick', lang)}`}
    >
      <Icon name={ICON[choice]} />
    </button>
  );
}
