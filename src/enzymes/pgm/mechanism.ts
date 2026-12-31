/**
 * Fosfoglicerato mutasa dependiente de 2,3-BPG (PGAM1 humana), en el sentido
 * glucolítico: 3-fosfoglicerato → 2-fosfoglicerato. Notación en engine/chem.ts.
 *
 * La enzima parte fosforilada en His11. Entrega ese fosforilo al O2, se forma
 * 2,3-bisfosfoglicerato, éste se da vuelta y His11 recupera el fosforilo del
 * C3. Glu89 es la base y el ácido general.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const P = atom('P');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });
/** Oxígeno de fosfato que no reacciona: sin pares libres, para no recargar. */
const Op = (x: number, y: number, extra: Extra = {}) => O(x, y, { noLp: true, ...extra });

export const pgm: Mechanism = {
  atoms: {
    // 3-fosfoglicerato
    c3: C(-0.6, 0, { h: 2 }),
    c2: C(0.6, 0, { h: 1 }),
    c1: C(1.25, 0.95),
    oc: O(0.7, 1.9),
    o1: O(2.35, 0.95, { q: -1 }),
    o2: O(1.25, -0.95),
    h: H(2.25, -0.9),
    o3: O(-1.25, -0.95),
    // fosforilo del C3
    pb: P(-1.75, -2.0),
    b1: Op(-0.75, -2.35),
    b2: Op(-2.85, -1.9, { q: -1 }),
    b3: Op(-2.05, -3.1, { q: -1 }),
    // fosforilo de la fosfohistidina
    pa: P(1.9, -2.45),
    a1: Op(0.8, -2.55),
    a2: Op(3.0, -2.35, { q: -1 }),
    a3: Op(0.95, -1.7, { q: -1 }),
    // His11, fosforilada en Nε2
    ne2: N(2.35, -3.48, { q: 1 }),
    cd2: C(1.58, -4.04, { h: 1 }),
    cg: C(1.87, -4.95),
    nd1: N(2.83, -4.95, { h: 1 }),
    ce1: C(3.12, -4.04, { h: 1 }),
    his: R('His11', 0.65, -5.23),
    // Glu89, carboxilato
    oe1: O(3.35, -0.2, { q: -1 }),
    cd: C(4.45, -0.2),
    oe2: O(5.0, 0.75),
    glu: R('Glu89', 5.4, -1.0),
  },
  bonds: [
    'c3-c2', 'c2<o2', 'c2-c1', 'c1=oc', 'c1-o1', 'o2-h', 'c3-o3',
    'o3-pb', 'pb=b1', 'pb<b2', 'pb:b3',
    'pa=a1', 'pa<a2', 'pa:a3',
    'pa-ne2', 'ne2-cd2', 'cd2=cg', 'cg-nd1', 'nd1-ce1', 'ce1=ne2', 'cg-his',
    'oe1-cd', 'cd=oe2', 'cd-glu',
  ],
  stages: [
    // 0 · Glu89 toma el H del O2 y el O2 ataca el fósforo de la fosfohistidina
    { arrows: ['oe1>h', 'h-o2>o2', 'o2>pa', 'pa-ne2>ne2'], note: '↻ 180°' },
    // 1 · 2,3-bisfosfoglicerato; His11 queda libre
    {
      move: {
        pa: [1.75, -2.0], a1: [0.75, -2.35], a2: [2.85, -1.9], a3: [2.05, -3.1], h: [2.35, -0.5],
        ne2: [2.8, -4.18], cd2: [2.03, -4.74], cg: [2.32, -5.65], nd1: [3.28, -5.65], ce1: [3.57, -4.74], his: [1.1, -5.93],
      },
    },
    // 2 · el intermediario se da vuelta (giro de 180°); His11 ataca el fosforilo del C3
    {
      move: {
        c3: [0.6, 0], c2: [-0.6, 0], c1: [-1.25, 0.95], oc: [-0.7, 1.9], o1: [-2.35, 0.95], o2: [-1.25, -0.95], o3: [1.25, -0.95],
        pa: [-1.75, -2.0], a1: [-0.75, -2.35], a2: [-2.85, -1.9], a3: [-2.05, -3.1],
        pb: [1.75, -2.0], b1: [0.75, -2.35], b2: [2.85, -1.9], b3: [0.9, -3.15],
        ne2: [2.35, -3.48], cd2: [1.58, -4.04], cg: [1.87, -4.95], nd1: [2.83, -4.95], ce1: [3.12, -4.04], his: [0.65, -5.23],
      },
      // tras el giro, lo que estaba atrás queda adelante
      restyle: ['c2:o2'],
      arrows: ['ne2>pb', 'pb-o3>o3', 'o3>h', 'h-oe1>oe1'],
    },
    // 3 · 2-fosfoglicerato y fosfoenzima regenerada
    { move: { pb: [1.9, -2.45], b1: [0.8, -2.55], b2: [3.0, -2.35], b3: [0.95, -1.7], h: [2.25, -0.9] } },
  ],
};
