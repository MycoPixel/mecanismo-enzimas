/**
 * Fosfoglucosa isomerasa (numeración de la estructura de la enzima de conejo):
 * α-D-glucosa 6-fosfato → β-D-fructofuranosa 6-fosfato. Notación en
 * engine/chem.ts.
 *
 * El anillo se abre, Glu357 mueve el protón de C2 a C1 a través de un
 * cis-enediolato y el anillo vuelve a cerrarse, ahora de cinco miembros.
 * C1 y C2 quedan a la izquierda, con la glutamato al frente de ambos.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });
/** Hidroxilo del azúcar que no reacciona. */
const OH = (x: number, y: number) => O(x, y, { h: 1, noLp: true });

export const pgi: Mechanism = {
  atoms: {
    // α-D-glucosa 6-fosfato
    c1: C(-0.95, -0.55, { h: 1 }),
    c2: C(-0.95, 0.55),
    c3: C(0, 1.1, { h: 1 }),
    c4: C(0.95, 0.55, { h: 1 }),
    c5: C(0.95, -0.55, { h: 1 }),
    o5: O(0, -1.1),
    c6: C(1.9, -1.1, { h: 2 }),
    o6: O(2.85, -0.55, { h: 1, group: 'PO₃²⁻', noLp: true }),
    o1: O(-1.9, -1.1),
    h1: H(-2.4, -1.75),
    o2: O(-1.9, 1.1),
    ho2: H(-2.5, 1.85),
    h2: H(-2.1, 0.3),
    o3: OH(0, 2.25),
    o4: OH(1.9, 1.1),
    // His388, protonada
    hh: H(0, -2.05),
    ne: N(0, -3.05, { q: 1 }),
    cd2: C(-0.77, -3.61, { h: 1 }),
    cg: C(-0.48, -4.52),
    nd1: N(0.48, -4.52, { h: 1 }),
    ce1: C(0.77, -3.61, { h: 1 }),
    his: R('His388', -1.65, -4.9),
    // Lys518, neutra
    nz: N(-3.1, -2.5, { h: 2 }),
    lys: R('Lys518', -4.2, -3.1),
    // Glu357, carboxilato
    oe1: O(-3.45, 0.1, { q: -1 }),
    cd: C(-4.55, 0.1),
    oe2: O(-5.1, 1.05),
    glu: R('Glu357', -5.5, -0.75),
    // agua del sitio activo
    ow: O(-4.1, 2.9, { h: 1 }),
    hw: H(-3.15, 2.9),
  },
  bonds: [
    'c1-o5', 'o5-c5', 'c1-c2', 'c2-c3', 'c3-c4', 'c4-c5',
    'c1<o1', 'c2<o2', 'c3:o3', 'c4<o4', 'c5:c6', 'c6-o6',
    'c2-h2', 'o1-h1', 'o2-ho2',
    'hh-ne', 'ne-cd2', 'cd2=cg', 'cg-nd1', 'nd1-ce1', 'ce1=ne', 'cg-his',
    'nz-lys',
    'oe1-cd', 'cd=oe2', 'cd-glu',
    'ow-hw',
  ],
  stages: [
    // 0 · apertura: Lys518 toma el H del O1 y His388 protona el O del anillo
    { arrows: ['nz>h1', 'h1-o1>o1', 'o1>c1', 'c1-o5>o5', 'o5>hh', 'hh-ne>ne'] },
    // 1 · aldehído abierto: Glu357 toma el protón de C2
    {
      move: {
        o5: [0.35, -1.45], hh: [-0.4, -2.15], nz: [-3.55, -2.75], lys: [-4.65, -3.35], h1: [-3.05, -2.3],
        ne: [0, -3.25], cd2: [-0.77, -3.81], cg: [-0.48, -4.72], nd1: [0.48, -4.72], ce1: [0.77, -3.81], his: [-1.65, -5.1],
      },
      arrows: ['oe1>h2', 'h2-c2>c2=c1', 'c1=o1>o1'],
    },
    // 2 · cis-enediolato: una molécula de agua pasa un protón de O2 a O1
    {
      move: {
        h2: [-4.3, 0.1], oe1: [-5.05, 0.1], cd: [-6.15, 0.1], oe2: [-6.7, 1.05], glu: [-7.1, -0.75],
        ow: [-3.3, 0], hw: [-2.65, -0.65], ho2: [-2.6, 0.75],
      },
      // C2 queda plano
      restyle: ['c2-o2'],
      arrows: ['o1>hw', 'hw-ow>ow', 'ow>ho2', 'ho2-o2>o2'],
    },
    // 3 · el otro enediolato: Glu357 devuelve el protón, ahora en C1
    {
      move: {
        hw: [-2.45, -1.7], ow: [-4.1, 2.9], ho2: [-3.15, 2.9],
        h2: [-2.65, 0.1], oe1: [-3.45, 0.1], cd: [-4.55, 0.1], oe2: [-5.1, 1.05], glu: [-5.5, -0.75],
      },
      arrows: ['o2>c2', 'c2=c1>c1-h2', 'h2-oe1>oe1'],
    },
    // 4 · cetosa abierta: el O5 ataca el carbonilo de C2
    {
      move: {
        o1: [-1.65, -1.5], hw: [-2.4, -2.0], h2: [-2.05, -0.35], h1: [-2.4, 1.75],
        o5: [-0.1, -0.75], hh: [-0.15, -1.75],
        nz: [-3.1, 2.15], lys: [-3.1, 3.35], ow: [-4.9, -2.2], ho2: [-3.95, -2.2],
        oe1: [-3.7, 0.1], cd: [-4.8, 0.1], oe2: [-5.35, 1.05], glu: [-5.75, -0.75],
        ne: [0, -3.05], cd2: [-0.77, -3.61], cg: [-0.48, -4.52], nd1: [0.48, -4.52], ce1: [0.77, -3.61], his: [-1.65, -4.9],
      },
      arrows: ['ne>hh', 'hh-o5>o5', 'o5>c2', 'c2=o2>o2', 'o2>h1', 'h1-nz>nz'],
    },
    // 5 · β-D-fructofuranosa 6-fosfato
    {
      move: {
        c2: [-0.8, 0.15], c1: [-1.75, -0.4], h2: [-2.75, -0.15], o1: [-1.75, -1.5], hw: [-2.65, -1.8],
        o2: [-1.75, 0.85], h1: [-2.7, 1.0], hh: [-0.15, -2.05],
        nz: [-3.4, 2.3], lys: [-3.4, 3.5],
      },
      restyle: ['c2:o2'],
    },
  ],
};
