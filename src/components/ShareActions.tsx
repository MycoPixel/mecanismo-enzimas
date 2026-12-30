import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../engine/types';
import { tr } from '../i18n/strings';
import { Icon } from './icons';

/** Copiar el enlace de la enzima que se está viendo. */
export function ShareActions({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // sin permiso para el portapapeles: que se pueda copiar a mano
      window.prompt(tr('copyLinkManual', lang), window.location.href);
    }
  }

  return (
    <div className="share-row">
      <button className="action-btn" onClick={copyLink}>
        <Icon name="link" />
        <span aria-live="polite">{tr(copied ? 'linkCopied' : 'copyLink', lang)}</span>
      </button>
    </div>
  );
}
