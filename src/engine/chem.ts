/**
 * El modelo químico de un mecanismo, sin nada de dibujo.
 *
 * Un mecanismo se escribe como la molécula de partida más una lista de etapas.
 * Cada etapa tiene flechas curvas, y la etapa siguiente NO se escribe: se
 * obtiene aplicando esas flechas (enlaces y cargas). Así el dibujo no puede
 * contradecir a las flechas, y `scripts/check-mechanisms.mjs` rechaza
 * cualquier flecha que deje un átomo con una valencia imposible.
 *
 * Notación de flechas (ids de átomos):
 *   'o>c'        un par libre de o forma un enlace o–c
 *   'c-br>br'    el par del enlace c–br se va como par libre a br
 *   'c=o>o'      el par π sube al oxígeno
 *   'c1=c2>c2-h'  el par de c1=c2 pasa a formar c2–h (comparten c2)
 *   'cl.>cl-h'   un solo electrón (flecha de media punta) del radical cl
 *   'c-h>c.'     un solo electrón del enlace c–h queda en c
 *   'c-h.>cl~h'  un solo electrón del enlace c–h va al enlace que se forma
 *   'c1=c2>c1~c6' con '~' la punta apunta al medio del enlace que se forma
 * Se puede forzar la curva con un sufijo: 'o>c|1.4' (altura, y el signo el lado).
 */

export type Point = [number, number];

export interface AtomSpec {
  /** Elemento; 'B' es una base genérica. */
  el: string;
  at: Point;
  /** Hidrógenos o grupos que se escriben pegados y no se dibujan aparte (CH₃: 3). */
  h?: number;
  /** Carga formal inicial. */
  q?: number;
  /** Texto pegado al símbolo en vez del H automático (Ph₃, Et…). */
  group?: string;
  /** Mostrar el símbolo aunque sea un carbono con cadena. */
  label?: boolean;
  /** Electrones desapareados. */
  rad?: number;
  /** Rótulo completo en vez del símbolo: un residuo de la enzima (con el = 'R'). */
  tag?: string;
  /** No dibujar sus pares libres (oxígenos de fosfato que no participan). */
  noLp?: boolean;
}

/** 'a-b' simple · 'a=b' doble · 'a#b' triple · 'a<b' cuña desde a · 'a:b' rayada desde a */
export type BondSpec = string;

export interface Stage {
  /** Flechas de esta etapa. */
  arrows?: string[];
  /** Cambios de posición respecto de la etapa anterior. */
  move?: Record<string, Point>;
  /** Moléculas que aparecen en esta etapa. */
  add?: { atoms: Record<string, AtomSpec>; bonds?: BondSpec[] };
  /** Átomos que dejan de dibujarse. */
  remove?: string[];
  /** Cuñas/rayas (o enlaces planos) que cambian sólo en el dibujo. */
  restyle?: BondSpec[];
  /**
   * Estado de transición: enlaces parciales punteados, con δ. No cambia la
   * molécula; la etapa siguiente parte de la anterior.
   */
  ts?: { partial: [string, string][]; pi?: [string, string][]; delta?: Record<string, string> };
  /** Anotación sobre la flecha de reacción que lleva a la etapa siguiente. */
  note?: string;
}

export interface Mechanism {
  atoms: Record<string, AtomSpec>;
  bonds: BondSpec[];
  stages: Stage[];
}

export interface Atom extends AtomSpec {
  id: string;
  h: number;
  q: number;
  rad: number;
  /** Pares libres que hay que dibujar. */
  lp: number;
}

export interface Bond {
  a: string;
  b: string;
  order: number;
  style?: 'wedge' | 'hash';
  partial?: boolean;
  /** enlace σ completo con un π a medio formar (estado de transición) */
  piPartial?: boolean;
}

export interface Drawing {
  atoms: Atom[];
  bonds: Bond[];
  arrows: Arrow[];
  ts: boolean;
  delta: Record<string, string>;
  note?: string;
}

export interface Arrow {
  /** de dónde salen los electrones: átomo (par libre o radical) o enlace */
  from: string | [string, string];
  to: string | [string, string];
  half: boolean;
  /** la punta va al medio del enlace que se forma */
  middle: boolean;
  bend?: number;
}

const VALENCE: Record<string, number> = { H: 1, C: 4, N: 5, O: 6, F: 7, Cl: 7, Br: 7, I: 7, Mg: 2, P: 5, S: 6 };
const OCTET = new Set(['C', 'N', 'O', 'F', 'Cl', 'Br', 'I']);
const HETERO_WITH_PAIRS = new Set(['N', 'O', 'S', 'F', 'Cl', 'Br', 'I']);

export const bondKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function parseBond(spec: BondSpec): Bond {
  const m = /^(\w+)([-=#<:])(\w+)$/.exec(spec);
  if (!m) throw new Error(`enlace mal escrito: ${spec}`);
  const [, a, kind, b] = m;
  const order = kind === '=' ? 2 : kind === '#' ? 3 : 1;
  const style = kind === '<' ? 'wedge' : kind === ':' ? 'hash' : undefined;
  return { a, b, order, style };
}

export function parseArrow(spec: string): Arrow {
  const [body, bendText] = spec.split('|');
  const [src, dst] = body.split('>');
  if (!src || !dst) throw new Error(`flecha mal escrita: ${spec}`);
  let half = false;
  const middle = dst.includes('~');
  const part = (text: string): string | [string, string] => {
    if (text.endsWith('.')) {
      half = true;
      text = text.slice(0, -1);
    }
    const bond = /^(\w+)[-=#<:~](\w+)$/.exec(text);
    return bond ? [bond[1], bond[2]] : text;
  };
  const from = part(src);
  // Un destino escrito como enlace en una flecha radical: 'cl.>cl-h'
  const to = part(dst);
  return { from, to, half, middle, bend: bendText === undefined ? undefined : Number(bendText) };
}

interface State {
  atoms: Map<string, Atom>;
  bonds: Map<string, Bond>;
}

function addAtoms(state: State, atoms: Record<string, AtomSpec>, bonds: BondSpec[]) {
  for (const [id, spec] of Object.entries(atoms)) {
    if (state.atoms.has(id)) throw new Error(`átomo repetido: ${id}`);
    state.atoms.set(id, { ...spec, id, h: spec.h ?? 0, q: spec.q ?? 0, rad: spec.rad ?? 0, lp: 0 });
  }
  for (const text of bonds) {
    const bond = parseBond(text);
    if (!state.atoms.has(bond.a) || !state.atoms.has(bond.b)) throw new Error(`enlace a un átomo que no existe: ${text}`);
    state.bonds.set(bondKey(bond.a, bond.b), bond);
  }
}

export function degreeSum(state: { bonds: Iterable<Bond> }, id: string): number {
  let total = 0;
  for (const b of state.bonds) if (!b.partial && (b.a === id || b.b === id)) total += b.order;
  return total;
}

/** Pares libres según la valencia; lanza si la estructura es imposible. */
function settle(state: State) {
  for (const atom of state.atoms.values()) {
    const valence = VALENCE[atom.el];
    if (valence === undefined) {
      atom.lp = atom.el !== 'R' && atom.q < 0 ? 1 : 0; // 'R' es un residuo, sin pares
      continue;
    }
    const bonded = degreeSum({ bonds: state.bonds.values() }, atom.id) + atom.h;
    const free = valence - atom.q - bonded - atom.rad;
    if (atom.el === 'Mg') {
      atom.lp = 0;
      if (free !== 0) throw new Error(`Mg ${atom.id} con valencia imposible`);
      continue;
    }
    if (free < 0 || free % 2 !== 0) throw new Error(`valencia imposible en ${atom.el} "${atom.id}" (quedan ${free} e⁻)`);
    const pairs = free / 2;
    if (OCTET.has(atom.el) && 2 * pairs + 2 * bonded + atom.rad > 8) throw new Error(`${atom.el} "${atom.id}" pasa el octeto`);
    if (atom.el === 'H' && bonded + pairs > 1) throw new Error(`H "${atom.id}" con dos enlaces`);
    atom.lp = !atom.noLp && (HETERO_WITH_PAIRS.has(atom.el) || (atom.el === 'C' && atom.q < 0)) ? pairs : 0;
  }
}

function apply(state: State, arrows: Arrow[]) {
  const atom = (id: string) => {
    const a = state.atoms.get(id);
    if (!a) throw new Error(`no existe el átomo ${id}`);
    return a;
  };
  const change = (a: string, b: string, by: number) => {
    const key = bondKey(a, b);
    const bond = state.bonds.get(key) ?? { a, b, order: 0 };
    const order = bond.order + by;
    if (order < 0) throw new Error(`no hay enlace ${a}-${b} que romper`);
    if (order === 0) state.bonds.delete(key);
    else state.bonds.set(key, { ...bond, order, style: order === 1 ? bond.style : undefined });
  };

  for (const arrow of arrows) {
    const { from, to, half } = arrow;
    if (half) {
      // un electrón: media unidad de enlace y un radical
      if (typeof from === 'string') {
        atom(from).rad -= 1;
        if (typeof to === 'string') throw new Error('una flecha radical desde un átomo va a un enlace');
        change(to[0], to[1], 0.5);
      } else if (typeof to === 'string') {
        atom(to).rad += 1;
        change(from[0], from[1], -0.5);
      } else {
        change(from[0], from[1], -0.5);
        change(to[0], to[1], 0.5);
      }
      continue;
    }
    if (typeof from === 'string') {
      // par libre → enlace nuevo (o π nuevo)
      const other = typeof to === 'string' ? to : to.find((x) => x !== from);
      if (!other) throw new Error('flecha de par libre sin destino');
      change(from, other, 1);
      atom(from).q += 1;
      atom(other).q -= 1;
    } else if (typeof to === 'string') {
      if (!from.includes(to)) throw new Error(`el par de ${from.join('-')} no puede saltar a ${to}`);
      const lost = from[0] === to ? from[1] : from[0];
      change(from[0], from[1], -1);
      atom(lost).q += 1;
      atom(to).q -= 1;
    } else {
      const pivot = from.find((x) => to.includes(x));
      if (!pivot) throw new Error(`los enlaces ${from.join('-')} y ${to.join('-')} no comparten átomo`);
      const a = from[0] === pivot ? from[1] : from[0];
      const c = to[0] === pivot ? to[1] : to[0];
      change(from[0], from[1], -1);
      change(pivot, c, 1);
      atom(a).q += 1;
      atom(c).q -= 1;
    }
  }
  for (const b of state.bonds.values()) {
    if (!Number.isInteger(b.order)) throw new Error(`enlace ${b.a}-${b.b} con un solo electrón: falta una flecha`);
  }
}

const snapshot = (state: State) => ({
  atoms: [...state.atoms.values()].map((a) => ({ ...a })),
  bonds: [...state.bonds.values()].map((b) => ({ ...b })),
});

/** Todos los dibujos de un mecanismo, uno por etapa. */
export function buildDrawings(mechanism: Mechanism): Drawing[] {
  const state: State = { atoms: new Map(), bonds: new Map() };
  addAtoms(state, mechanism.atoms, mechanism.bonds);
  let pending: Arrow[] = [];

  return mechanism.stages.map((stage, index) => {
    try {
      if (!stage.ts) {
        apply(state, pending);
        pending = [];
      }
      for (const id of stage.remove ?? []) {
        if (!state.atoms.delete(id)) throw new Error(`no se puede quitar ${id}`);
        for (const [key, b] of state.bonds) if (b.a === id || b.b === id) state.bonds.delete(key);
      }
      if (stage.add) addAtoms(state, stage.add.atoms, stage.add.bonds ?? []);
      for (const [id, at] of Object.entries(stage.move ?? {})) {
        const a = state.atoms.get(id);
        if (!a) throw new Error(`no se puede mover ${id}`);
        state.atoms.set(id, { ...a, at });
      }
      for (const text of stage.restyle ?? []) {
        const bond = parseBond(text);
        const old = state.bonds.get(bondKey(bond.a, bond.b));
        if (!old || old.order !== bond.order) throw new Error(`restyle cambia la química: ${text}`);
        state.bonds.set(bondKey(bond.a, bond.b), bond);
      }
      settle(state);
      const arrows = (stage.arrows ?? []).map(parseArrow);
      if (!stage.ts) pending = arrows;
      const drawing: Drawing = {
        ...snapshot(state),
        arrows,
        ts: Boolean(stage.ts),
        delta: stage.ts?.delta ?? {},
        note: stage.note,
      };
      if (stage.ts) {
        for (const [a, b] of stage.ts.partial) {
          const key = bondKey(a, b);
          const old = drawing.bonds.findIndex((x) => bondKey(x.a, x.b) === key);
          if (old >= 0) drawing.bonds[old] = { ...drawing.bonds[old], partial: true };
          else drawing.bonds.push({ a, b, order: 1, partial: true });
        }
        for (const [a, b] of stage.ts.pi ?? []) {
          const i = drawing.bonds.findIndex((x) => bondKey(x.a, x.b) === bondKey(a, b));
          if (i >= 0) drawing.bonds[i] = { ...drawing.bonds[i], piPartial: true };
        }
        // los pares y cargas completos no se dibujan sobre un estado de transición
        for (const atom of drawing.atoms) if (atom.id in drawing.delta) atom.q = 0;
      }
      return drawing;
    } catch (error) {
      throw new Error(`etapa ${index + 1}: ${(error as Error).message}`, { cause: error });
    }
  });
}
