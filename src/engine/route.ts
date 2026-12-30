/** La reacción y la vista van en el fragmento del URL (#sn2, #sn2/esquema) para poder compartirlas. */
export type ViewMode = 'anim' | 'scheme' | 'quiz';

export interface Route {
  key: string;
  mode: ViewMode;
}

const SLUG: Record<ViewMode, string> = { anim: '', scheme: 'esquema', quiz: 'quiz' };

export function parseRoute(hash: string, exists: (key: string) => boolean): Route | null {
  const [key, slug = ''] = hash.replace(/^#/, '').split('/');
  if (!exists(key)) return null;
  const mode = (Object.keys(SLUG) as ViewMode[]).find((m) => SLUG[m] === slug) ?? 'anim';
  return { key, mode };
}

export const routeHash = ({ key, mode }: Route) => `#${key}${SLUG[mode] ? `/${SLUG[mode]}` : ''}`;
