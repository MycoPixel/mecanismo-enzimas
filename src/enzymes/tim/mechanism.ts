/**
 * Triosa fosfato isomerasa (músculo de pollo, numeración de PDB 1TPH), en el
 * sentido glucolítico: DHAP → D-G3P. Notación en engine/chem.ts.
 *
 * Vía clásica: His95 neutra protona el O2 y, como imidazolato, retira el
 * protón del O1. El H que Glu165 quita del C1 es el pro-R y lo entrega en el C2.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });

export const tim: Mechanism = {
  atoms: {
    // dihidroxiacetona fosfato
    c1: C(1.15, 0, { h: 1 }),
    h1: H(1.75, 0.95),
    o1: O(1.75, -0.95),
    ho: H(2.75, -1.0),
    c2: C(0, 0),
    o2: O(-0.55, -0.95),
    c3: C(-0.55, 0.95, { h: 2 }),
    o3: O(-1.65, 0.95, { h: 1, group: 'PO₃²⁻', noLp: true }),
    // His95, neutra, con el H en Nε2
    he: H(0.15, -1.65),
    ne2: N(0.6, -2.45),
    cd2: C(-0.17, -3.01, { h: 1 }),
    cg: C(0.12, -3.92),
    nd1: N(1.08, -3.92),
    ce1: C(1.37, -3.01, { h: 1 }),
    his: R('His95', -1.1, -4.2),
    // Lys13, protonada
    nz: N(-2.45, -0.8, { h: 3, q: 1 }),
    lys: R('Lys13', -3.35, -1.75),
    // Glu165, carboxilato
    oe1: O(2.55, 1.55, { q: -1 }),
    cd: C(3.65, 1.55),
    oe2: O(4.2, 2.5),
    glu: R('Glu165', 4.6, 0.75),
  },
  bonds: [
    'c1:h1', 'c1-o1', 'o1-ho', 'c1-c2', 'c2=o2', 'c2-c3', 'c3-o3',
    'he-ne2', 'ne2-cd2', 'cd2=cg', 'cg-nd1', 'nd1=ce1', 'ce1-ne2', 'cg-his',
    'nz-lys',
    'oe1-cd', 'cd=oe2', 'cd-glu',
  ],
  stages: [
    // 0 · Glu165 quita el H pro-R de C1
    { arrows: ['oe1>h1', 'h1-c1>c1=c2', 'c2=o2>o2'] },
    // 1 · cis-enediolato: His95 protona el O2
    { arrows: ['o2>he', 'he-ne2>ne2'] },
    // 2 · cis-enediol: el imidazolato retira el H del O1
    { move: { he: [-1.3, -1.55], ho: [1.45, -1.7] }, arrows: ['ne2>ho', 'ho-o1>o1'] },
    // 3 · Glu165 entrega el H en C2
    {
      move: {
        ho: [0.75, -1.65], h1: [0.3, 1.2], oe1: [1.15, 1.75], cd: [2.25, 1.75], oe2: [2.8, 2.7], glu: [3.2, 0.95],
      },
      arrows: ['o1>c1', 'c1=c2>c2-h1', 'h1-oe1>oe1'],
    },
    // 4 · D-gliceraldehído 3-fosfato, enzima regenerada
    {
      move: { oe1: [1.6, 2.05], cd: [2.7, 2.05], oe2: [3.25, 3.0], glu: [3.65, 1.25], ho: [0.15, -1.65] },
      restyle: ['c2:h1'],
    },
  ],
};
