/**
 * Citrato sintasa (EC 2.3.3.1): oxalacetato + acetil-CoA + H₂O → citrato + CoA,
 * según la propuesta de M-CSA. Notación en engine/chem.ts. Numeración de la
 * enzima de corazón de cerdo.
 *
 * Asp375 forma el enolato, que ataca la cara si del oxalacetato y da
 * (3S)-citril-CoA; el alcóxido activa el agua que hidroliza el tioéster.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const S = atom('S');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });

/** El agua de la hidrólisis, dibujada cuando ya se formó el citril-CoA. */
const water = {
  atoms: {
    ow: O(-1.1, -2.15, { h: 1 }),
    hw: H(-0.45, -1.75),
  },
  bonds: ['ow-hw'],
};

export const cs: Mechanism = {
  atoms: {
    // acetil-CoA
    cm: C(-1.8, 0.3, { h: 2 }),
    hm: H(-1.8, 1.35),
    cac: C(-2.8, -0.3),
    oth: O(-2.8, -1.4),
    sg: S(-3.8, 0.3),
    coa: R('CoA', -4.9, -0.3),
    // oxalacetato, con la cara si hacia el lector
    c2o: C(0, 0),
    o2o: O(0, -1.1),
    c1o: C(0, 1.15),
    o1a: O(-0.9, 1.75, { q: -1 }),
    o1b: O(0.95, 1.7),
    c3o: C(1.15, 0, { h: 2 }),
    c4o: C(2.15, 0.55),
    o4a: O(3.15, 0, { q: -1 }),
    o4b: O(2.15, 1.7),
    // Asp375
    od1: O(-2.1, 2.4, { q: -1 }),
    cgd: C(-3.1, 2.95),
    od2: O(-3.1, 4.05),
    asp: R('Asp375', -4.25, 2.4),
    // His274, puente de hidrógeno al oxígeno del tioéster
    n74: N(-2.8, -2.6, { h: 1, noLp: true }),
    c74a: C(-3.69, -3.25, { h: 1 }),
    c74g: C(-3.35, -4.3),
    n74b: N(-2.25, -4.3),
    c74e: C(-1.91, -3.25, { h: 1 }),
    his274: R('His274', -4.2, -5.0),
    // His320, puente de hidrógeno al carbonilo del oxalacetato
    n20: N(0.9, -2.25, { h: 1, noLp: true }),
    c20a: C(0.01, -2.9, { h: 1 }),
    c20g: C(0.35, -3.95),
    n20b: N(1.45, -3.95),
    c20e: C(1.79, -2.9, { h: 1 }),
    his320: R('His320', -0.4, -4.75),
  },
  bonds: [
    'cm-hm', 'cm-cac', 'cac=oth', 'cac-sg', 'sg-coa',
    'c2o=o2o', 'c2o-c1o', 'c1o-o1a', 'c1o=o1b', 'c2o-c3o', 'c3o-c4o', 'c4o-o4a', 'c4o=o4b',
    'od1-cgd', 'cgd=od2', 'cgd-asp',
    'n74-c74a', 'c74a=c74g', 'c74g-n74b', 'n74b=c74e', 'c74e-n74', 'c74g-his274',
    'n20-c20a', 'c20a=c20g', 'c20g-n20b', 'n20b=c20e', 'c20e-n20', 'c20g-his320',
  ],
  stages: [
    // 0 · Asp375 toma un protón del metilo: enolato del acetil-CoA
    { arrows: ['od1>hm', 'hm-cm>cm=cac', 'cac=oth>oth'] },
    // 1 · condensación aldólica con el oxalacetato
    { arrows: ['oth>cac', 'cac=cm>cm-c2o', 'c2o=o2o>o2o'] },
    // 2 · (3S)-citril-CoA: el alcóxido toma un protón del agua, que ataca el tioéster
    {
      move: { cm: [-1.2, 0], cac: [-2.2, -0.55], oth: [-2.2, -1.65], sg: [-3.3, 0], coa: [-4.4, -0.55] },
      restyle: ['c2o<cm'],
      add: water,
      arrows: ['o2o>hw', 'hw-ow>ow', 'ow>cac', 'cac=oth>oth'],
    },
    // 3 · intermediario tetraédrico: sale la CoA y toma el protón de Asp375
    {
      move: { hw: [0.85, -0.65], ow: [-1.55, -1.45], cac: [-2.2, -0.4], oth: [-2.9, -1.35], sg: [-3.3, 0.15], hm: [-2.55, 1.45] },
      arrows: ['oth>cac', 'cac-sg>sg', 'sg>hm', 'hm-od1>od1'],
    },
    // 4 · citrato y CoA
    {
      move: {
        cac: [-2.2, -0.5], oth: [-2.2, -1.6], ow: [-3.2, 0.05],
        sg: [-4.4, 1.0], coa: [-5.5, 0.45], hm: [-3.7, 1.35],
      },
    },
  ],
};
