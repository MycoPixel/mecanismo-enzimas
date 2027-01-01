/**
 * Hexoquinasa (hexoquinasa I humana, dominio C-terminal):
 * α-D-glucosa + ATP → α-D-glucosa 6-fosfato + ADP + H⁺. Notación en
 * engine/chem.ts.
 *
 * Asp657 toma el protón del 6-OH a la vez que ese oxígeno ataca en línea el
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

export const hk: Mechanism = {
  atoms: {
    // α-D-glucosa
    c1: C(-4.75, -0.4, { h: 1 }),
    c2: C(-5.3, 0.55, { h: 1 }),
    c3: C(-4.75, 1.5, { h: 1 }),
    c4: C(-3.65, 1.5, { h: 1 }),
    c5: C(-3.1, 0.55, { h: 1 }),
    o5: O(-3.65, -0.4, { noLp: true }),
    o1: OH(-5.3, -1.35),
    o2: OH(-6.4, 0.55),
    o3: OH(-5.3, 2.45),
    o4: OH(-3.1, 2.45),
    c6: C(-2.15, 0.0, { h: 2 }),
    o6: O(-1.15, 0.55),
    h6: H(-1.15, 1.65),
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
    // Asp657, carboxilato
    od1: O(-1.15, 2.85, { q: -1 }),
    cg: C(-0.1, 3.45),
    od2: O(0.95, 2.85),
    asp: R('Asp657', -0.1, 4.6),
  },
  bonds: [
    'c1-o5', 'o5-c5', 'c1-c2', 'c2-c3', 'c3-c4', 'c4-c5',
    'c1<o1', 'c2<o2', 'c3:o3', 'c4<o4', 'c5:c6',
    'c6-o6', 'o6-h6',
    'pg=op', 'pg<om1', 'pg:om2', 'pg-ob',
    'ob-pb', 'pb=obd', 'pb-obm', 'pb-oab', 'oab-amp',
    'od1-cg', 'cg=od2', 'cg-asp',
  ],
  stages: [
    // 0 · Asp657 toma el protón y el O6 ataca el fósforo γ
    { arrows: ['od1>h6', 'h6-o6>o6', 'o6>pg', 'pg-ob>ob'] },
    // 1 · estado de transición
    {
      move: { pg: [0.45, 0.55], op: [0.45, -0.65], om1: [0.9, 1.65], om2: [0.05, 1.6] },
      ts: { partial: [['od1', 'h6'], ['h6', 'o6'], ['o6', 'pg'], ['pg', 'ob']], delta: { od1: 'δ−', ob: 'δ−' } },
    },
    // 2 · glucosa 6-fosfato y ADP
    { move: { h6: [-1.15, 1.9], pg: [0.0, 0.55], op: [0.3, -0.6], om1: [0.75, 1.5], om2: [-0.1, 1.7], ob: [2.05, 0.55] } },
  ],
};
