import { useState, useMemo } from 'react';
import type { ReactionModule, ReactionCategory, Lang } from '../engine/types';
import { CATEGORIES, CATEGORY_NAMES, tr } from '../i18n/strings';
import { MechanismSvg } from '../engine/MechanismSvg';
import { figureBox, filmOf } from '../engine/timeline';

interface HomeProps {
  reactions: ReactionModule[];
  onSelect: (key: string) => void;
  lang: Lang;
}

/** Miniatura: el primer dibujo con flechas, que es el que identifica al mecanismo. */
function Thumbnail({ reaction }: { reaction: ReactionModule }) {
  const { scenes } = filmOf(reaction.mechanism);
  const scene = scenes.find((s) => s.arrows.length > 0) ?? scenes[0];
  return <MechanismSvg a={scene} arrows={1} box={figureBox(scene)} title="" />;
}

export function Home({ reactions, onSelect, lang }: HomeProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<ReactionCategory | 'all'>('all');

  const filteredReactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reactions.filter((r) => {
      if (selectedCat !== 'all' && r.category !== selectedCat) return false;
      if (!q) return true;
      const titleMatch = r.title[lang].toLowerCase().includes(q) || r.title.en.toLowerCase().includes(q) || r.title.es.toLowerCase().includes(q);
      const summaryMatch = r.summary[lang].toLowerCase().includes(q) || r.summary.en.toLowerCase().includes(q) || r.summary.es.toLowerCase().includes(q);
      const eqMatch = r.equation[lang].toLowerCase().includes(q);
      const keyMatch = r.key.toLowerCase().includes(q);
      return titleMatch || summaryMatch || eqMatch || keyMatch;
    });
  }, [reactions, search, selectedCat, lang]);

  const categories: (ReactionCategory | 'all')[] = ['all', ...CATEGORIES.filter((c) => reactions.some((r) => r.category === c))];

  return (
    <div>
      <h1 className="home-title">{tr('homeTitle', lang)}</h1>
      <p className="home-sub">{tr('homeSub', lang)}</p>

      <div className="home-search-bar">
        <input
          type="search"
          className="search-input"
          aria-label={tr('searchPlaceholder', lang)}
          placeholder={tr('searchPlaceholder', lang)}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        </div>

      <div className="category-filter-row">
        {categories.map((cat) => {
          const label = cat === 'all' ? tr('allCategories', lang) : CATEGORY_NAMES[cat][lang];
          const count = cat === 'all' ? reactions.length : reactions.filter((r) => r.category === cat).length;
          return (
            <button
              key={cat}
              className="cat-pill"
              aria-pressed={selectedCat === cat}
              onClick={() => setSelectedCat(cat)}
            >
              {label} <span className="cat-count">{count}</span>
            </button>
          );
        })}
      </div>

      {filteredReactions.length === 0 ? (
        <div className="no-results-box">
          <p>{tr('noResults', lang)}</p>
          <button className="text-btn" onClick={() => { setSearch(''); setSelectedCat('all'); }}>
            {tr('showAll', lang)}
          </button>
        </div>
      ) : (
        CATEGORIES.map((cat) => {
          const group = filteredReactions.filter((r) => r.category === cat);
          if (group.length === 0) return null;
          return (
            <section key={cat} className="home-group">
              <h2 className="section-title">{CATEGORY_NAMES[cat][lang]}</h2>
              <div className="home-grid">
                {group.map((r) => (
                  // Es un enlace de verdad: se puede copiar o abrir en otra pestaña.
                  <a
                    key={r.key}
                    className="reaction-card"
                    href={`#${r.key}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                      e.preventDefault();
                      onSelect(r.key);
                    }}
                  >
                    <Thumbnail reaction={r} />
                    <h3 dangerouslySetInnerHTML={{ __html: r.title[lang] }} />
                    <p className="summary">{r.summary[lang]}</p>
                  </a>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
