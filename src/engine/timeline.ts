/**
 * Qué se ve en cada instante t de la reacción. Cada paso narrado ocupa el
 * tramo hasta el siguiente y muestra uno o más dibujos: primero se trazan las
 * flechas y, al final del tramo, los átomos viajan al dibujo que viene.
 */
import { buildDrawings, type Mechanism } from './chem';
import { layout, type Scene } from './geometry';
import { clamp, smoothstep } from './math';
import type { Lang, ReactionStep } from './types';

export interface Frame {
  /** índice de la etapa (dibujo) del mecanismo */
  d: number;
  arrows?: boolean;
}

export interface Moment {
  from: number;
  to: number;
  morph: number;
  arrows: number | null;
}

export interface Film {
  scenes: Scene[];
  /** caja común a todos los dibujos, para que la animación no salte */
  box: [number, number, number, number];
}

const cache = new WeakMap<Mechanism, Film>();

export function filmOf(mechanism: Mechanism): Film {
  let film = cache.get(mechanism);
  if (!film) {
    const scenes = buildDrawings(mechanism).map((d) => layout(d));
    const x0 = Math.min(...scenes.map((s) => s.box[0]));
    const y0 = Math.min(...scenes.map((s) => s.box[1]));
    const x1 = Math.max(...scenes.map((s) => s.box[0] + s.box[2]));
    const y1 = Math.max(...scenes.map((s) => s.box[1] + s.box[3]));
    film = { scenes, box: [x0, y0, x1 - x0, y1 - y0] };
    cache.set(mechanism, film);
  }
  return film;
}

/** Caja de una figura suelta: recortada a su contenido, con un ancho mínimo para no agigantarla. */
export function figureBox(scene: Scene): [number, number, number, number] {
  const [x, y, w, h] = scene.box;
  const width = Math.max(w, 330);
  const height = Math.max(h, 130);
  return [x - (width - w) / 2, y - (height - h) / 2, width, height];
}

interface Slot extends Frame {
  start: number;
  end: number;
}

function slots(steps: ReactionStep[]): Slot[] {
  return steps.flatMap((step, i) => {
    const end = i + 1 < steps.length ? steps[i + 1].t : 1;
    const span = (end - step.t) / step.frames.length;
    return step.frames.map((frame, k) => ({ ...frame, start: step.t + k * span, end: step.t + (k + 1) * span }));
  });
}

export function momentAt(steps: ReactionStep[], t: number): Moment {
  const all = slots(steps);
  let i = 0;
  while (i + 1 < all.length && t >= all[i + 1].start - 0.0005) i++;
  const slot = all[i];
  const next = all[i + 1];
  const length = slot.end - slot.start;
  const p = length > 0 ? clamp((t - slot.start) / length, 0, 1) : 1;
  const morphs = next !== undefined && next.d !== slot.d;
  return {
    from: slot.d,
    to: morphs ? next.d : slot.d,
    morph: morphs ? smoothstep(clamp((p - 0.7) / 0.3, 0, 1)) : 0,
    arrows: slot.arrows ? smoothstep(clamp((p - 0.06) / 0.44, 0, 1)) : null,
  };
}

/** Instante en que un paso se ve mejor: con sus flechas completas y antes de transformarse. */
export function restingT(steps: ReactionStep[], index: number): number {
  const step = steps[index];
  const end = index + 1 < steps.length ? steps[index + 1].t : 1;
  if (end <= step.t) return step.t;
  const span = (end - step.t) / step.frames.length;
  const withArrows = Math.max(0, step.frames.findIndex((f) => f.arrows));
  return step.t + span * (withArrows + 0.6);
}

/** Nombre del paso al que pertenece el dibujo `d`; el último dibujo es el del último paso. */
export function sceneLabel(steps: ReactionStep[], total: number, d: number, lang: Lang): string {
  if (d === total - 1) return steps[steps.length - 1].label[lang];
  const step =
    steps.find((s) => s.frames.some((f) => f.d === d && f.arrows)) ?? steps.find((s) => s.frames.some((f) => f.d === d));
  return step?.label[lang] ?? '';
}
