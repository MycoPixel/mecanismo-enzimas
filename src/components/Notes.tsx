import type { Lang, ReactionModule } from '../engine/types';
import { tr } from '../i18n/strings';

export function Notes({ reaction, lang }: { reaction: ReactionModule; lang: Lang }) {
  if (!reaction.notes && !reaction.references) return null;
  return (
    <section className="notes panel">
      <h2 className="section-title">{tr('notesTitle', lang)}</h2>
      {reaction.notes?.map((note) => <p key={note.en}>{note[lang]}</p>)}
      {reaction.references && (
        <>
          <h3>{tr('referencesTitle', lang)}</h3>
          <ul>
            {reaction.references.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
