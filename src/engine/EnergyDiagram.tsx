import type { EnergyProfile, Lang } from './types';
import { clamp } from './math';
import { tr } from '../i18n/strings';

interface EnergyDiagramProps {
  t: number;
  energy: EnergyProfile;
  lang: Lang;
}

const W = 420;
const H = 124;
const PAD = 14;
const PLOT_TOP = 25;
const PLOT_BOTTOM = H - 24;
// límite inferior de las etiquetas, para que nunca se salgan del viewBox
const LABEL_MAX_Y = H - 4;

const SAMPLES = 200;

export function EnergyDiagram({ t, energy, lang }: EnergyDiagramProps) {
  // Muestreamos la curva para conocer su rango real. El diagrama se ajusta
  // solo: si la curva baja de 0 (reacción exotérmica) los productos quedan
  // por debajo de los reactivos, en vez de aplanarse contra el borde.
  const values: number[] = [];
  for (let i = 0; i <= SAMPLES; i++) values.push(energy.curve(clamp(i / SAMPLES, 0, 1)));

  // El 0 siempre entra en el rango: es el nivel de referencia de los
  // reactivos y sobre él se dibuja el eje horizontal.
  let eLo = Math.min(0, ...values);
  let eHi = Math.max(0, ...values);
  if (eHi - eLo < 1e-6) {
    eLo = -0.5;
    eHi = 0.5; // perfil plano: un rango cualquiera para no dividir por cero
  }
  const span = eHi - eLo;

  // e = eHi arriba (PLOT_TOP), e = eLo abajo (PLOT_BOTTOM)
  const curveY = (e: number) => PLOT_TOP + ((eHi - e) / span) * (PLOT_BOTTOM - PLOT_TOP);
  const curveYAt = (x: number) => curveY(energy.curve(clamp(x, 0, 1)));

  const points: string[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const x = i / SAMPLES;
    const px = PAD + x * (W - 2 * PAD);
    const py = curveY(values[i]);
    points.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }

  const markX = PAD + t * (W - 2 * PAD);
  const markY = curveYAt(t);

  // El eje va al nivel de los reactivos (e = 0).
  const axisY = curveY(0);
  // La etiqueta de productos se ancla a su propio nivel, pero nunca por encima
  // del eje: en una reacción casi isoenergética (como las de dos picos) los
  // productos están al mismo nivel y la etiqueta quedaría flotando sobre la
  // curva si la pegásemos estrictamente a su valor.
  const productsY = Math.max(curveYAt(1), axisY);

  return (
    <svg className="energy-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr('energyCoord', lang)}>
      <line x1={PAD} y1={axisY} x2={W - PAD} y2={axisY} stroke="var(--panel-border)" strokeWidth={1.5} />
      <path d={points.join(' ')} fill="none" stroke="var(--text-dim)" strokeWidth={2} />
      {energy.peaks.map((p) => {
        const px = PAD + p.x * (W - 2 * PAD);
        const py = curveYAt(p.x);
        return (
          <text
            key={`${p.label.en}-${p.x}`}
            x={px}
            y={p.below ? py + 18 : py - 10}
            textAnchor="middle"
            fontSize={14}
            fill="var(--text-muted)"
          >
            {p.label[lang]}
          </text>
        );
      })}
      <text x={PAD} y={Math.min(axisY + 18, LABEL_MAX_Y)} fontSize={13} fill="var(--text-muted)">
        {tr('energyReactants', lang)}
      </text>
      <text
        x={W - PAD}
        y={Math.min(productsY + 18, LABEL_MAX_Y)}
        textAnchor="end"
        fontSize={13}
        fill="var(--text-muted)"
      >
        {tr('energyProducts', lang)}
      </text>
      <circle cx={markX} cy={markY} r={9} fill="var(--e)" opacity={0.25} />
      <circle cx={markX} cy={markY} r={5} fill="var(--e)" />
    </svg>
  );
}