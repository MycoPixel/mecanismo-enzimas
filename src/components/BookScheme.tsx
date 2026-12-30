import { Fragment } from 'react';
import type { Lang, ReactionModule } from '../engine/types';
import { MechanismSvg } from '../engine/MechanismSvg';
import { figureBox, filmOf, sceneLabel } from '../engine/timeline';
import { tr } from '../i18n/strings';

interface BookSchemeProps {
  reaction: ReactionModule;
  lang: Lang;
}

/**
 * El mecanismo completo de una vez, como en un libro: cada estructura con sus
 * flechas, unida a la siguiente por una flecha de reacción.
 */
export function BookScheme({ reaction, lang }: BookSchemeProps) {
  const { scenes } = filmOf(reaction.mechanism);
  const { steps } = reaction;
  const shown = scenes
    .map((scene, d) => ({ scene, d }))
    .filter(({ scene, d }) => scene.arrows.length > 0 || scene.ts || d === scenes.length - 1);

  return (
    <section className="scheme" aria-label={tr('schemeTitle', lang)}>
      <h2 className="section-title">{tr('schemeTitle', lang)}</h2>
      <p className="section-hint">{tr('schemeHint', lang)}</p>

      <div className="scheme-flow">
        {shown.map(({ scene, d }, i) => {
          const box = figureBox(scene);
          const label = sceneLabel(steps, scenes.length, d, lang);
          return (
            <Fragment key={d}>
              <figure className="scheme-fig" style={{ flexBasis: box[2] * 0.9 }}>
                <MechanismSvg a={scene} arrows={scene.arrows.length ? 1 : null} box={box} title={label} />
                <figcaption>{label}</figcaption>
              </figure>
              {i < shown.length - 1 && (
                <div className="scheme-arrow">
                  {scene.note && <span>{scene.note}</span>}
                  <svg viewBox="0 0 48 12" aria-hidden="true">
                    <path d="M1 6H38" stroke="var(--ink)" strokeWidth={1.8} strokeLinecap="round" />
                    <path d="M47 6 35 1.500 38 6l-3 4.500z" fill="var(--ink)" />
                  </svg>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
