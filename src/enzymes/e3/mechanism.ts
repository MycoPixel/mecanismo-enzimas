/**
 * Componente E3 del complejo piruvato deshidrogenasa (EC 1.8.1.4):
 * dihidrolipoamida + NAD⁺ → lipoamida + NADH + H⁺. Notación en engine/chem.ts.
 * Numeración de la enzima humana madura (Cys45, Cys50, His452, Glu457).
 *
 * Los electrones pasan de la lipoamida al disulfuro Cys45–Cys50, de ahí al FAD
 * (por un aducto en C4a) y del FADH⁻ al NAD⁺.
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

/** NAD⁺, que entra cuando la lipoamida ya se fue. */
const nad = {
  atoms: {
    c4n: C(-2.05, -2.9, { h: 1 }),
    c3n: C(-2.55, -3.77),
    c2n: C(-3.55, -3.77, { h: 1 }),
    n1n: N(-4.05, -2.9, { q: 1 }),
    c6n: C(-3.55, -2.03, { h: 1 }),
    c5n: C(-2.55, -2.03, { h: 1 }),
    am: C(-2.05, -4.64, { h: 3, group: 'ONH₂' }),
    adpr: R('ADPR', -5.4, -2.9),
  },
  bonds: ['c4n=c3n', 'c3n-c2n', 'c2n=n1n', 'n1n-c6n', 'c6n=c5n', 'c5n-c4n', 'c3n-am', 'n1n-adpr'],
};

export const e3: Mechanism = {
  atoms: {
    // anillo de isoaloxazina del FAD
    c4a: C(0.866, -0.5),
    n5: N(0, -1),
    c5a: C(-0.866, -0.5),
    c9a: C(-0.866, 0.5),
    n10: N(0, 1),
    c10a: C(0.866, 0.5),
    c4f: C(1.732, -1),
    o4f: O(1.732, -2),
    n3f: N(2.598, -0.5, { h: 1, noLp: true }),
    c2f: C(2.598, 0.5),
    o2f: O(3.464, 1),
    n1f: N(1.732, 1),
    c6f: C(-1.732, -1, { h: 1 }),
    c7f: C(-2.598, -0.5),
    c8f: C(-2.598, 0.5),
    c9f: C(-1.732, 1, { h: 1 }),
    me7: C(-3.464, -1, { h: 3 }),
    me8: C(-3.464, 1, { h: 3 }),
    rib: R('ribitil-ADP', 0, 2.1),
    // disulfuro redox de la enzima
    s45: S(0.4, -3.3),
    s50: S(1.5, -3.1),
    cys45: R('Cys45', 0.9, -4.4),
    cys50: R('Cys50', 2.75, -3.1),
    // dihidrolipoamida en el brazo de E2
    s8: S(-1.2, -3.6),
    h8: H(-0.75, -4.4),
    s6: S(-1.4, -2.55),
    h6: H(-0.5, -2.75),
    c6: C(-2.45, -2.25, { h: 1 }),
    c7: C(-3.1, -3.15, { h: 2 }),
    c8: C(-2.25, -3.95, { h: 2 }),
    arm: R('E2', -3.6, -1.8),
    // His452 y Glu457 (de la otra subunidad)
    neh: N(-0.5, -5.3),
    cdh: C(-1.39, -5.95, { h: 1 }),
    cgh: C(-1.05, -7),
    ndh: N(0.05, -7, { h: 1, noLp: true }),
    ceh: C(0.39, -5.95, { h: 1 }),
    his: R('His452', -2.0, -7.5),
    od1: O(1.3, -7.35, { q: -1 }),
    cge: C(2.35, -7.35),
    od2: O(2.85, -6.4),
    glu: R('Glu457', 3.3, -8.2),
  },
  bonds: [
    'c4a=n5', 'n5-c5a', 'c5a-c9a', 'c9a-n10', 'n10-c10a', 'c10a-c4a',
    'c4a-c4f', 'c4f=o4f', 'c4f-n3f', 'n3f-c2f', 'c2f=o2f', 'c2f-n1f', 'n1f=c10a',
    'c5a=c6f', 'c6f-c7f', 'c7f=c8f', 'c8f-c9f', 'c9f=c9a', 'c7f-me7', 'c8f-me8', 'n10-rib',
    's45-s50', 's45-cys45', 's50-cys50',
    's8-h8', 's8-c8', 'c8-c7', 'c7-c6', 'c6-s6', 's6-h6', 'c6<arm',
    'neh-cdh', 'cdh=cgh', 'cgh-ndh', 'ndh-ceh', 'ceh=neh', 'cgh-his',
    'od1-cge', 'cge=od2', 'cge-glu',
  ],
  stages: [
    // 0 · His452 toma un protón y el S8 ataca el disulfuro
    { arrows: ['neh>h8', 'h8-s8>s8', 's8>s45', 's45-s50>s50'] },
    // 1 · disulfuro mixto: el S6 libera la lipoamida
    {
      move: { h8: [-0.5, -4.4], s45: [0.3, -3.3], s50: [1.5, -3.0] },
      arrows: ['s6>s8', 's8-s45>s45', 's45>h6', 'h6-s6>s6'],
    },
    // 2 · enzima reducida (EH₂): el tiolato de Cys50 se une al C4a del FAD
    {
      move: {
        s8: [-2.8, -3.6], s6: [-3.0, -2.55], c6: [-4.05, -2.25], c7: [-4.7, -3.15], c8: [-3.85, -3.95], arm: [-5.2, -1.8],
        h6: [-0.4, -2.0], s45: [0.35, -2.9], s50: [1.1, -2.35],
      },
      arrows: ['s50>c4a', 'c4a=n5>n5', 'n5>h6', 'h6-s45>s45'],
    },
    // 3 · aducto C4a: Cys45 rehace el disulfuro y quedan los electrones en el FAD
    {
      remove: ['s8', 's6', 'c6', 'c7', 'c8', 'arm'],
      move: { s50: [0.65, -1.75], s45: [0.35, -2.9], h6: [-0.4, -1.9] },
      arrows: ['s45>s50', 's50-c4a>c4a=c10a', 'c10a=n1f>n1f'],
    },
    // 4 · FADH⁻ entrega un hidruro al NAD⁺
    {
      move: { s50: [1.5, -3.1], s45: [0.4, -3.3], h6: [-0.5, -1.85] },
      add: nad,
      arrows: ['n1f>c10a', 'c10a=c4a>c4a=n5', 'n5-h6>h6-c4n', 'c4n=c3n>c3n=c2n', 'c2n=n1n>n1n'],
    },
    // 5 · NADH, FAD y disulfuro regenerados
    { move: { h6: [-1.3, -2.35] } },
  ],
};
