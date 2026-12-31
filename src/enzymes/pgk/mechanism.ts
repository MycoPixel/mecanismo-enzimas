/**
 * Fosfoglicerato quinasa (numeración de la enzima humana), en el sentido
 * glucolítico: 1,3-BPG + ADP → 3-fosfoglicerato + ATP. Notación en
 * engine/chem.ts.
 *
 * Transferencia directa del fosforilo, en línea: se dibuja el estado de
 * transición y los tres oxígenos del fósforo se invierten como un paraguas.
 * Lys219 pasa del fosfato α al fosforilo que se transfiere.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const O = atom('O');
const N = atom('N');
const P = atom('P');
const Mg = atom('Mg');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });
/** Oxígeno de fosfato que no reacciona: sin pares libres, para no recargar. */
const Op = (x: number, y: number, extra: Extra = {}) => O(x, y, { noLp: true, ...extra });

export const pgk: Mechanism = {
  atoms: {
    // 1,3-bisfosfoglicerato
    o3: O(-5.1, 0.55, { h: 1, group: 'PO₃²⁻', noLp: true }),
    c3: C(-4.05, 0, { h: 2 }),
    c2: C(-3.05, 0.55, { h: 1 }),
    o2: O(-3.05, 1.65, { h: 1 }),
    c1: C(-2.05, 0),
    oc: O(-2.05, -1.1),
    o1: O(-1.05, 0.55),
    // fosforilo que se transfiere
    pg: P(0.3, 0.55),
    op: Op(0.65, -0.6),
    om1: Op(0.45, 1.75, { q: -1 }),
    om2: Op(1.35, 1.25, { q: -1 }),
    // ADP: fosfato β explícito; el resto es AMP
    ob: O(2.45, 0.55, { q: -1 }),
    pb: P(3.55, 0.55),
    obd: Op(3.55, -0.55),
    obm: Op(3.55, 1.65, { q: -1 }),
    oab: Op(4.65, 0.55),
    amp: R('AMP', 5.85, 0.55),
    mg: Mg(2.35, 2.6, { q: 2 }),
    // Lys219, junto al fosfato α
    nz: N(4.75, -1.35, { h: 3, q: 1 }),
    lys: R('Lys219', 5.75, -2.2),
  },
  bonds: [
    'o3-c3', 'c3-c2', 'c2:o2', 'c2-c1', 'c1=oc', 'c1-o1',
    'o1-pg', 'pg=op', 'pg<om1', 'pg:om2',
    'ob-pb', 'pb=obd', 'pb-obm', 'pb-oab', 'oab-amp',
    'nz-lys',
  ],
  stages: [
    // 0 · el oxígeno β del ADP ataca el fósforo
    { arrows: ['ob>pg', 'pg-o1>o1'] },
    // 1 · estado de transición: bipirámide trigonal
    {
      move: { pg: [0.7, 0.55], op: [0.7, -0.65], om1: [0.25, 1.75], om2: [1.3, 1.6], nz: [1.95, -1.45], lys: [3.0, -2.35] },
      ts: { partial: [['o1', 'pg'], ['pg', 'ob']], delta: { o1: 'δ−', ob: 'δ−' } },
    },
    // 2 · 3-fosfoglicerato y ATP
    { move: { pg: [1.2, 0.55], op: [0.9, -0.6], om1: [0.9, 1.75], om2: [0.15, 1.25] } },
  ],
};
