/**
 * Piruvato quinasa (músculo de conejo, numeración de PDB 1PKN), en el sentido
 * glucolítico: fosfoenolpiruvato + ADP + H⁺ → piruvato + ATP. Notación en
 * engine/chem.ts.
 *
 * Primero el fosforilo pasa en línea al ADP y queda el enolato del piruvato;
 * después una molécula de agua lo protona en el C3.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const P = atom('P');
const Mg = atom('Mg');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });
/** Oxígeno de fosfato que no reacciona: sin pares libres, para no recargar. */
const Op = (x: number, y: number, extra: Extra = {}) => O(x, y, { noLp: true, ...extra });

export const pk: Mechanism = {
  atoms: {
    // fosfoenolpiruvato
    c3: C(-3.0, 0.55, { h: 2 }),
    c2: C(-2.05, 0),
    c1: C(-2.05, -1.1),
    oc: O(-3.0, -1.65),
    o1: O(-1.1, -1.65, { q: -1 }),
    oe: O(-1.05, 0.55),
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
    // los dos Mg²⁺
    mg1: Mg(2.35, 2.6, { q: 2 }),
    mg2: Mg(0.1, -1.95, { q: 2 }),
    // Lys269
    nz: N(2.15, -1.45, { h: 3, q: 1 }),
    lys: R('Lys269', 3.2, -2.3),
    // agua y Thr327
    hw: H(-3.45, 1.5),
    ow: O(-3.25, 2.85, { h: 1 }),
    ot: O(-1.85, 2.85, { h: 1 }),
    thr: R('Thr327', -0.6, 2.85),
  },
  bonds: [
    'c3=c2', 'c2-c1', 'c1=oc', 'c1-o1', 'c2-oe',
    'oe-pg', 'pg=op', 'pg<om1', 'pg:om2',
    'ob-pb', 'pb=obd', 'pb-obm', 'pb-oab', 'oab-amp',
    'nz-lys', 'hw-ow', 'ot-thr',
  ],
  stages: [
    // 0 · el oxígeno β del ADP ataca el fósforo
    { arrows: ['ob>pg', 'pg-oe>oe'] },
    // 1 · estado de transición: bipirámide trigonal
    {
      move: { pg: [0.7, 0.55], op: [0.7, -0.65], om1: [0.25, 1.75], om2: [1.3, 1.6] },
      ts: { partial: [['oe', 'pg'], ['pg', 'ob']], delta: { oe: 'δ−', ob: 'δ−' } },
    },
    // 2 · ATP y enolato del piruvato, que se protona en el C3
    {
      move: { pg: [1.2, 0.55], op: [0.9, -0.6], om1: [0.9, 1.75], om2: [0.15, 1.25] },
      arrows: ['oe>c2', 'c2=c3>c3-hw', 'hw-ow>ow|1.4'],
    },
    // 3 · piruvato
    { move: { ow: [-3.6, 3.0] } },
  ],
};
