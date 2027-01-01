/**
 * Enolasa (numeración de la enzima de levadura), en el sentido glucolítico:
 * 2-fosfoglicerato → fosfoenolpiruvato + H₂O. Notación en engine/chem.ts.
 *
 * Eliminación E1cB: Lys345 neutra quita el H del C2, los dos Mg²⁺ estabilizan
 * el enolato y después sale el OH del C3, protonado por Glu211.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const Mg = atom('Mg');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });

export const enolase: Mechanism = {
  atoms: {
    // 2-fosfoglicerato
    c3: C(-0.95, 0.55, { h: 2 }),
    c2: C(0, 0),
    c1: C(0.95, 0.55),
    oa: O(2.0, 0.0, { q: -1 }),
    ob: O(0.95, 1.65),
    o2: O(0.55, -0.95, { h: 1, group: 'PO₃²⁻', noLp: true }),
    h: H(-0.55, -0.95),
    o3: O(-2.0, 0.0, { h: 1 }),
    // los dos Mg²⁺
    mg1: Mg(3.2, 0.55, { q: 2 }),
    mg2: Mg(2.9, -0.95, { q: 2 }),
    // Lys345, neutra
    nz: N(-1.65, -1.9, { h: 2 }),
    lys: R('Lys345', -2.75, -2.55),
    // Glu211, protonado
    he: H(-2.75, 0.75),
    oe1: O(-2.75, 1.85),
    cd: C(-3.75, 2.4),
    oe2: O(-4.75, 1.85),
    glu: R('Glu211', -3.75, 3.5),
  },
  bonds: [
    'c3-c2', 'c2-c1', 'c1-oa', 'c1=ob', 'c2<o2', 'c2:h', 'c3-o3',
    'nz-lys',
    'he-oe1', 'oe1-cd', 'cd=oe2', 'cd-glu',
  ],
  stages: [
    // 0 · Lys345 quita el H del C2 y se forma el enolato
    { arrows: ['nz>h', 'h-c2>c2=c1', 'c1=ob>ob'] },
    // 1 · enolato: la carga vuelve y expulsa el OH, que Glu211 protona
    {
      move: { h: [-0.95, -1.45], o2: [0, -1.1] },
      // el C2 queda plano
      restyle: ['c2-o2'],
      arrows: ['ob>c1', 'c1=c2>c2=c3', 'c3-o3>o3', 'o3>he', 'he-oe1>oe1'],
    },
    // 2 · fosfoenolpiruvato y agua
    { move: { o3: [-2.75, -0.2], he: [-2.3, 0.65] } },
  ],
};
