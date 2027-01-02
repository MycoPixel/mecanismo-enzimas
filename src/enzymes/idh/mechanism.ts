/**
 * Isocitrato deshidrogenasa (EC 1.1.1.42, enzima de E. coli):
 * (2R,3S)-isocitrato + NADP⁺ → α-cetoglutarato + CO₂ + NADPH.
 * Notación en engine/chem.ts.
 *
 * Asp283 quita el H del OH y el C2 entrega un hidruro al NADP⁺ (oxalosuccinato);
 * sale el CO₂ del C3 dejando un enolato que sujeta el Mg²⁺, y Lys230 protona
 * el C3.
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

export const idh: Mechanism = {
  atoms: {
    // isocitrato: C2 lleva el OH; C3, el carboxilato que saldrá como CO₂
    c1: C(-1.1, 0),
    o1a: O(-1.65, -0.95, { q: -1 }),
    o1b: O(-1.65, 0.95),
    c2: C(0, 0),
    o2: O(0, -1.1),
    h2: H(1.1, 0),
    c3: C(0, 1.15, { h: 1 }),
    c4: C(-0.95, 1.75, { h: 2 }),
    c5: C(-2.0, 2.3),
    o5a: O(-3.0, 1.75, { q: -1 }),
    o5b: O(-2.0, 3.4),
    c6: C(1.15, 1.55),
    o6a: O(1.3, 2.65, { q: -1 }),
    o6b: O(2.15, 0.95),
    // Mg²⁺, unido al OH y al carboxilato del C1
    mg: Mg(-0.95, -1.85, { q: 2 }),
    // Asp283, la base
    ho: H(0.55, -1.85),
    od1: O(1.05, -2.8, { q: -1 }),
    cga: C(2.1, -2.8),
    od2: O(1.65, -3.8),
    asp: R('Asp283', 3.35, -2.8),
    // Lys230, protonada
    hk: H(0, 2.45),
    nz: N(0, 3.5, { h: 2, q: 1 }),
    lys: R('Lys230', 1.25, 4.0),
    // NADP⁺: anillo de nicotinamida
    c4n: C(3.0, 0, { h: 1 }),
    c3n: C(3.5, -0.87),
    c2n: C(4.5, -0.87, { h: 1 }),
    n1n: N(5.0, 0, { q: 1 }),
    c6n: C(4.5, 0.87, { h: 1 }),
    c5n: C(3.5, 0.87, { h: 1 }),
    am: C(3.0, -1.73, { h: 3, group: 'H₂NO' }),
    adpr: R('ADPR-P', 6.4, 0),
  },
  bonds: [
    'c1-o1a', 'c1=o1b', 'c1-c2', 'c2:o2', 'c2-h2', 'c2-c3',
    'c3-c4', 'c4-c5', 'c5-o5a', 'c5=o5b', 'c3<c6', 'c6-o6a', 'c6=o6b',
    'o2-ho',
    'od1-cga', 'cga=od2', 'cga-asp',
    'nz-hk', 'nz-lys',
    'c4n=c3n', 'c3n-c2n', 'c2n=n1n', 'n1n-c6n', 'c6n=c5n', 'c5n-c4n', 'c3n-am', 'n1n-adpr',
  ],
  stages: [
    // 0 · Asp283 toma el protón del OH y el H del C2 pasa como hidruro al NADP⁺
    { arrows: ['od1>ho', 'ho-o2>o2=c2', 'c2-h2>h2-c4n', 'c4n=c3n>c3n=c2n', 'c2n=n1n>n1n'] },
    // 1 · oxalosuccinato: el carboxilato del C3 sale como CO₂
    {
      move: { ho: [0.85, -2.35], h2: [2.1, -0.3] },
      restyle: ['c4n<h2'],
      arrows: ['o6a>o6a=c6', 'c6-c3>c3=c2', 'c2=o2>o2'],
    },
    // 2 · enolato y CO₂; Lys230 protona el C3
    {
      move: { o6b: [2.2, 2.35], c6: [3.25, 2.35], o6a: [4.3, 2.35] },
      arrows: ['o2>o2=c2', 'c2=c3>c3-hk', 'hk-nz>nz|-1.2'],
    },
    // 3 · α-cetoglutarato
    { move: { hk: [0.55, 2.05], nz: [0, 3.5] } },
  ],
};
