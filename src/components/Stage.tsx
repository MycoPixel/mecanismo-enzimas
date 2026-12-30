import type { ReactNode } from 'react';
import type { Lang, ReactionModule } from '../engine/types';
import { MechanismSvg } from '../engine/MechanismSvg';
import { filmOf, momentAt } from '../engine/timeline';
import { EnergyDiagram } from '../engine/EnergyDiagram';
import { tr } from '../i18n/strings';

interface StageProps {
  reaction: ReactionModule;
  t: number;
  stepIndex: number;
  lang: Lang;
  /** controles de reproducción, entre el dibujo y la leyenda */
  children: ReactNode;
}

/** La figura animada con todo lo que se mira junto a ella. Queda fija al recorrer los pasos. */
export function Stage({ reaction, t, stepIndex, lang, children }: StageProps) {
  const { mechanism, steps } = reaction;
  const film = filmOf(mechanism);
  const moment = momentAt(steps, t);
  const label = steps[stepIndex].label[lang];

  const radical = film.scenes.some((s) => s.radicals.length > 0);
  const partial = film.scenes.some((s) => s.ts);

  return (
    <div id="stage" className="stage">
      <p className="stage-caption">
        <span className="stage-count">
          {stepIndex + 1}/{steps.length}
        </span>
        {label}
      </p>
      <MechanismSvg
        a={film.scenes[moment.from]}
        b={film.scenes[moment.to]}
        morph={moment.morph}
        arrows={moment.arrows}
        box={film.box}
        title={label}
      />
      {children}
      <div className="stage-energy">
        <EnergyDiagram t={t} energy={reaction.energy} lang={lang} />
      </div>
      <ul className="legend">
        <li>
          <span className="key key-arrow" />
          {tr(radical ? 'legendHalf' : 'legendArrow', lang)}
        </li>
        {partial && (
          <li>
            <span className="key key-partial" />
            {tr('legendPartial', lang)}
          </li>
        )}
      </ul>
    </div>
  );
}
