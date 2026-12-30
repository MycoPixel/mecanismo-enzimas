/**
 * Gliceraldehído 3-fosfato deshidrogenasa (músculo de conejo; en la humana son
 * Cys152 e His179), en el sentido glucolítico: G3P + NAD⁺ + Pᵢ → 1,3-BPG.
 * Notación en engine/chem.ts.
 *
 * Cys149 y His176 parten como par iónico (tiolato / imidazolio). El H del C1
 * pasa al NAD⁺ como hidruro.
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

/** Anillo de nicotinamida del NAD⁺, con el C4 en (x, y). `s` distingue las moléculas. */
const nad = (s: string, x: number, y: number) => ({
  atoms: {
    [`c4${s}`]: C(x, y, { h: 1 }),
    [`c3${s}`]: C(x + 0.5, y - 0.87),
    [`c2${s}`]: C(x + 1.5, y - 0.87, { h: 1 }),
    [`n1${s}`]: N(x + 2, y, { q: 1 }),
    [`c6${s}`]: C(x + 1.5, y + 0.87, { h: 1 }),
    [`c5${s}`]: C(x + 0.5, y + 0.87, { h: 1 }),
    [`am${s}`]: C(x, y - 1.73, { h: 3, group: 'H₂NO' }),
    [`adpr${s}`]: R('ADPR', x + 3.25, y),
  },
  bonds: [
    `c4${s}=c3${s}`, `c3${s}-c2${s}`, `c2${s}=n1${s}`, `n1${s}-c6${s}`, `c6${s}=c5${s}`, `c5${s}-c4${s}`,
    `c3${s}-am${s}`, `n1${s}-adpr${s}`,
  ],
});

const first = nad('n', 2.2, 0.75);

export const gapdh: Mechanism = {
  atoms: {
    // D-gliceraldehído 3-fosfato
    c1: C(0, 0),
    o1: O(0, -1.1),
    h1: H(0.95, 0.55),
    c2: C(-1.0, 0.55, { h: 1 }),
    o2: O(-1.0, 1.65, { h: 1 }),
    c3: C(-2.0, 0, { h: 2 }),
    o3: O(-3.05, 0.55, { h: 1, group: 'PO₃²⁻', noLp: true }),
    // Cys149, tiolato
    s: S(-1.2, -0.95, { q: -1 }),
    cys: R('Cys149', -2.45, -1.55),
    // His176, protonada
    ho: H(0.65, -1.45),
    ne2: N(1.2, -2.05, { q: 1 }),
    cd2: C(0.43, -2.61, { h: 1 }),
    cg: C(0.72, -3.52),
    nd1: N(1.68, -3.52, { h: 1 }),
    ce1: C(1.97, -2.61, { h: 1 }),
    his: R('His176', -0.5, -3.8),
    ...first.atoms,
  },
  bonds: [
    'c1=o1', 'c1-h1', 'c1-c2', 'c2:o2', 'c2-c3', 'c3-o3',
    's-cys',
    'ho-ne2', 'ne2-cd2', 'cd2=cg', 'cg-nd1', 'nd1-ce1', 'ce1=ne2', 'cg-his',
    ...first.bonds,
  ],
  stages: [
    // 0 · el tiolato ataca el aldehído
    { arrows: ['s>c1', 'c1=o1>o1', 'o1>ho', 'ho-ne2>ne2'] },
    // 1 · tiohemiacetal: oxidación, el hidruro pasa al NAD⁺
    {
      move: { s: [-1.0, -0.6], o1: [0.1, -1.1], ho: [0.8, -1.4], h1: [1.05, 0.55] },
      arrows: ['ne2>ho', 'ho-o1>o1=c1', 'c1-h1>h1-c4n', 'c3n=c4n>c2n=c3n', 'c2n=n1n>n1n'],
      note: '+ NAD⁺, Pᵢ',
    },
    // 2 · tioéster y NADH
    { move: { o1: [0, -1.1], s: [-1.15, -0.8], ho: [0.65, -1.45], h1: [1.55, 0.15] } },
    // 3 · sale el NADH, entra NAD⁺ y el fosfato ataca el tioéster
    {
      remove: [...Object.keys(first.atoms), 'h1'],
      add: (() => {
        const next = nad('b', 3.6, 0.75);
        return { atoms: { op: O(0.95, 0.95, { h: 1, q: -1, group: 'PO₃H⁻' }), ...next.atoms }, bonds: next.bonds };
      })(),
      arrows: ['op>c1', 'c1=o1>o1'],
    },
    // 4 · intermediario tetraédrico: sale Cys149
    { move: { op: [0.9, 0.65] }, arrows: ['o1>c1', 'c1-s>s'] },
    // 5 · 1,3-bisfosfoglicerato
    { move: { s: [-1.4, -1.35], cys: [-2.65, -1.95] } },
  ],
};
