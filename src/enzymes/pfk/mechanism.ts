/**
 * Fosfofructoquinasa 1 (numeración de PfkA de E. coli, PDB 1PFK):
 * β-D-fructofuranosa 6-fosfato + ATP → β-D-fructofuranosa 1,6-bisfosfato +
 * ADP + H⁺. Notación en engine/chem.ts.
 *
 * Asp127 toma el protón del 1-OH a la vez que ese oxígeno ataca en línea el
 * fósforo γ del MgATP.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const P = atom('P');
const Mg = atom('Mg');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });
/** Oxígeno de fosfato que no reacciona: sin pares libres, para no recargar. */
const Op = (x: number, y: number, extra: Extra = {}) => O(x, y, { noLp: true, ...extra });
/** Hidroxilo de la glucosa que no reacciona. */
const OH = (x: number, y: number) => O(x, y, { h: 1, noLp: true });

export const pfk: Mechanism = {
  atoms: {
    // β-D-fructofuranosa 6-fosfato
    c2: C(-3.1, 0.55),
    c3: C(-3.9, 1.5, { h: 1 }),
    c4: C(-4.85, 0.95, { h: 1 }),
    c5: C(-4.85, -0.15, { h: 1 }),
    o5: O(-3.85, -0.4, { noLp: true }),
    o2: OH(-2.6, 1.65),
    o3: OH(-3.9, 2.65),
    o4: OH(-5.8, 1.5),
    c6: C(-5.8, -0.7, { h: 2 }),
    o6: O(-6.75, -0.15, { h: 1, group: 'PO₃²⁻', noLp: true }),
    c1: C(-2.15, 0.0, { h: 2 }),
    o1: O(-1.15, 0.55),
    h1: H(-1.15, 1.65),
    // MgATP: fosforilo γ y fosfato β explícitos; el resto es AMP
    pg: P(0.85, 0.55),
    op: Op(0.55, -0.6),
    om1: Op(0.95, 1.75, { q: -1 }),
    om2: Op(0.05, 1.35, { q: -1 }),
    ob: O(2.0, 0.55),
    pb: P(3.15, 0.55),
    obd: Op(3.15, -0.55),
    obm: Op(3.15, 1.65, { q: -1 }),
    oab: Op(4.25, 0.55),
    amp: R('AMP', 5.45, 0.55),
    mg: Mg(2.05, -1.0, { q: 2 }),
    // Asp127, carboxilato
    od1: O(-1.15, 2.85, { q: -1 }),
    cg: C(-0.1, 3.45),
    od2: O(0.95, 2.85),
    asp: R('Asp127', -0.1, 4.6),
  },
  bonds: [
    'c2-o5', 'o5-c5', 'c2-c3', 'c3-c4', 'c4-c5',
    'c2<o2', 'c3<o3', 'c4:o4', 'c5<c6', 'c2-c1',
    'c6-o6', 'c1-o1', 'o1-h1',
    'pg=op', 'pg<om1', 'pg:om2', 'pg-ob',
    'ob-pb', 'pb=obd', 'pb-obm', 'pb-oab', 'oab-amp',
    'od1-cg', 'cg=od2', 'cg-asp',
  ],
  stages: [
    // 0 · Asp127 toma el protón y el O1 ataca el fósforo γ
    { arrows: ['od1>h1', 'h1-o1>o1', 'o1>pg', 'pg-ob>ob'] },
    // 1 · estado de transición
    {
      move: { pg: [0.45, 0.55], op: [0.45, -0.65], om1: [0.9, 1.65], om2: [0.05, 1.6] },
      ts: { partial: [['od1', 'h1'], ['h1', 'o1'], ['o1', 'pg'], ['pg', 'ob']], delta: { od1: 'δ−', ob: 'δ−' } },
    },
    // 2 · fructosa 1,6-bisfosfato y ADP
    { move: { h1: [-1.15, 1.9], pg: [0.0, 0.55], op: [0.3, -0.6], om1: [0.75, 1.5], om2: [-0.1, 1.7], ob: [2.05, 0.55] } },
  ],
};
