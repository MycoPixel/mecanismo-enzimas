/**
 * Componente E2 del complejo piruvato deshidrogenasa (EC 2.3.1.12):
 * S⁸-acetildihidrolipoamida + CoA-SH → dihidrolipoamida + acetil-CoA.
 * Notación en engine/chem.ts. Numeración de la E2 de Azotobacter vinelandii.
 *
 * His610 mueve el protón (del tiol de la CoA al S8) y Ser558 estabiliza el
 * intermediario tetraédrico.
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

export const e2: Mechanism = {
  atoms: {
    // acetilo sobre el S8 del brazo de dihidrolipoamida
    cac: C(0, 0),
    oac: O(0, -1.1),
    me: C(-1.15, 0, { h: 3 }),
    s8: S(1.3, 0),
    c8: C(2.3, 0.55, { h: 2 }),
    c7: C(3.3, 0, { h: 2 }),
    c6: C(4.3, 0.55, { h: 1 }),
    s6: S(4.3, 1.75, { h: 1 }),
    arm: R('E2', 5.45, 0),
    // coenzima A
    sg: S(-0.4, 1.75),
    hs: H(0.35, 2.25),
    coa: R('CoA', -1.6, 1.3),
    // His610, neutra
    neh: N(1.1, 2.8),
    cdh: C(0.21, 3.45, { h: 1 }),
    cgh: C(0.55, 4.5),
    ndh: N(1.65, 4.5, { h: 1, noLp: true }),
    ceh: C(1.99, 3.45, { h: 1 }),
    his: R('His610', -0.4, 5.3),
    // Ser558, puente de hidrógeno al oxígeno del carbonilo
    hse: H(0.95, -1.7),
    ose: O(1.8, -2.1),
    ser: R('Ser558', 3.0, -2.1),
  },
  bonds: [
    'cac=oac', 'cac-me', 'cac-s8', 's8-c8', 'c8-c7', 'c7-c6', 'c6-s6', 'c6<arm',
    'sg-hs', 'sg-coa',
    'neh-cdh', 'cdh=cgh', 'cgh-ndh', 'ndh-ceh', 'ceh=neh', 'cgh-his',
    'hse-ose', 'ose-ser',
  ],
  stages: [
    // 0 · His610 toma el protón de la CoA y el tiolato ataca el tioéster
    { arrows: ['neh>hs', 'hs-sg>sg', 'sg>cac', 'cac=oac>oac'] },
    // 1 · intermediario tetraédrico: sale el S8 y toma el protón de His610
    { move: { hs: [1.2, 1.75] }, arrows: ['oac>cac', 'cac-s8>s8', 's8>hs', 'hs-neh>neh'] },
    // 2 · acetil-CoA y dihidrolipoamida
    {
      move: {
        cac: [-0.6, 0], oac: [-0.6, -1.1], me: [-1.75, 0], sg: [-0.75, 1.45], coa: [-2.0, 1.95],
        s8: [1.4, 0], hs: [1.25, -0.95],
      },
    },
  ],
};
