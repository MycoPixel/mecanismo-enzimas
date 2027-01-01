/**
 * Lactato deshidrogenasa, en el sentido de la fermentación:
 * piruvato + NADH + H⁺ → L-lactato + NAD⁺. Notación en engine/chem.ts.
 * Numeración clásica de las LDH (en la LDHA humana, His193, Arg169).
 *
 * El NADH entrega como hidruro el H pro-R de su C4 al carbonilo del piruvato
 * y His195, protonada, entrega su protón al oxígeno.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });

export const ldh: Mechanism = {
  atoms: {
    // piruvato
    c1: C(-1.1, 0),
    oa: O(-1.65, -0.95, { q: -1 }),
    ob: O(-1.65, 0.95),
    c2: C(0, 0),
    o2: O(0, -1.1),
    c3: C(0, 1.1, { h: 3 }),
    // Arg171, guanidinio que sujeta el carboxilato
    nh1: N(-3.0, -0.95, { h: 2 }),
    nh2: N(-3.0, 0.95, { h: 2, q: 1 }),
    cz: C(-3.6, 0),
    ne: N(-4.7, 0, { h: 1 }),
    arg: R('Arg171', -5.8, 0),
    // His195, protonada
    ho: H(0.45, -2.0),
    ne2: N(0.8, -2.75, { q: 1 }),
    cd2: C(-0.09, -3.4, { h: 1 }),
    cg: C(0.25, -4.45),
    nd1: N(1.35, -4.45, { h: 1 }),
    ce1: C(1.69, -3.4, { h: 1 }),
    his: R('His195', -0.75, -5.2),
    // Asp168, unido al otro N de la histidina
    od1: O(2.55, -4.95, { q: -1 }),
    cga: C(3.6, -4.95),
    od2: O(4.15, -4.0),
    asp: R('Asp168', 4.45, -5.85),
    // NADH: anillo de dihidronicotinamida, con el H pro-R explícito
    hr: H(1.35, 0),
    c4n: C(2.3, 0, { h: 1 }),
    c3n: C(2.8, -0.87),
    c2n: C(3.8, -0.87, { h: 1 }),
    n1n: N(4.3, 0),
    c6n: C(3.8, 0.87, { h: 1 }),
    c5n: C(2.8, 0.87, { h: 1 }),
    am: C(2.3, -1.73, { h: 3, group: 'H₂NO' }),
    adpr: R('ADPR', 5.55, 0),
  },
  bonds: [
    'c1-oa', 'c1=ob', 'c1-c2', 'c2=o2', 'c2-c3',
    'cz-nh1', 'cz=nh2', 'cz-ne', 'ne-arg',
    'ne2-ho', 'ne2-cd2', 'cd2=cg', 'cg-nd1', 'nd1-ce1', 'ce1=ne2', 'cg-his',
    'od1-cga', 'cga=od2', 'cga-asp',
    'c4n<hr', 'c4n-c3n', 'c3n=c2n', 'c2n-n1n', 'n1n-c6n', 'c6n=c5n', 'c5n-c4n', 'c3n-am', 'n1n-adpr',
  ],
  stages: [
    // 0 · el NADH cede el hidruro al C2 y el oxígeno toma el protón de His195
    { arrows: ['n1n>c2n', 'c2n=c3n>c3n=c4n', 'c4n-hr>hr-c2', 'c2=o2>o2', 'o2>ho', 'ho-ne2>ne2'] },
    // 1 · estado de transición
    {
      move: { hr: [1.15, 0], ho: [0.4, -1.9] },
      ts: { partial: [['c4n', 'hr'], ['hr', 'c2'], ['o2', 'ho'], ['ho', 'ne2']], delta: { o2: 'δ−', n1n: 'δ+' } },
    },
    // 2 · L-lactato y NAD⁺
    { move: { hr: [1.05, 0], ho: [0.9, -1.4] }, restyle: ['c2:hr'] },
  ],
};
