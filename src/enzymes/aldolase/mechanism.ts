/**
 * Aldolasa de clase I (músculo de conejo, numeración de las estructuras PDB),
 * en el sentido glucolítico: FBP → DHAP + G3P. Notación en engine/chem.ts.
 *
 * Sólo se escribe el complejo enzima-sustrato; el resto sale de las flechas.
 * Las transferencias de protón que en la enzima pasan por moléculas de agua se
 * dibujan directas.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });
const phosphate = (x: number, y: number) => O(x, y, { h: 1, group: 'PO₃²⁻', noLp: true });

export const aldolase: Mechanism = {
  atoms: {
    // fructosa 1,6-bisfosfato, forma abierta
    o1: phosphate(-2.0, 0),
    c1: C(-1.0, 0.55, { h: 2 }),
    c2: C(0, 0),
    o2: O(-0.55, -0.9),
    c3: C(1.0, 0.55, { h: 1 }),
    o3: O(1.0, 1.65, { h: 1 }),
    c4: C(2.0, 0, { h: 1 }),
    o4: O(2.0, -1.05),
    h4: H(2.75, -1.45),
    c5: C(3.0, 0.55, { h: 1 }),
    o5: O(3.0, 1.65, { h: 1 }),
    c6: C(4.0, 0, { h: 2 }),
    o6: phosphate(5.0, 0.55),
    // Lys229, neutra
    nz: N(0.75, -1.45, { h: 1 }),
    hn: H(1.3, -0.75),
    lys: R('Lys229', 0.45, -2.5),
    // Glu187, protonado
    hg: H(-1.55, -1.9),
    oe1: O(-2.4, -2.2),
    cd: C(-3.3, -1.7),
    oe2: O(-3.3, -0.65),
    glu: R('Glu187', -4.35, -2.3),
    // Asp33, desprotonado
    od1: O(3.6, -1.95, { q: -1 }),
    cg: C(4.55, -1.45),
    od2: O(4.55, -0.45),
    asp: R('Asp33', 5.55, -2.0),
    // Tyr363
    hy: H(2.1, 1.0),
    oy: O(2.45, 2.05),
    tyr: R('Tyr363', 3.85, 2.35),
  },
  bonds: [
    'o1-c1', 'c1-c2', 'c2=o2', 'c2-c3', 'c3:o3', 'c3-c4', 'c4:o4', 'o4-h4', 'c4-c5', 'c5<o5', 'c5-c6', 'c6-o6',
    'nz-hn', 'nz-lys',
    'hg-oe1', 'oe1-cd', 'cd=oe2', 'cd-glu',
    'od1-cg', 'cg=od2', 'cg-asp',
    'oy-hy', 'oy-tyr',
  ],
  stages: [
    // 0 · Michaelis → carbinolamonio
    { arrows: ['nz>c2', 'c2=o2>o2', 'o2>hg', 'hg-oe1>oe1'] },
    // 1 · el protón del N pasa a Glu187
    {
      move: { nz: [0.55, -1.05], lys: [0.55, -2.25], hn: [-0.3, -1.75], hg: [-1.25, -1.2], oe1: [-2.3, -2.2] },
      arrows: ['oe1>hn', 'hn-nz>nz'],
    },
    // 2 · deshidratación: base de Schiff
    { move: { hn: [-1.5, -2.2], hg: [-1.15, -0.8] }, arrows: ['nz>c2', 'c2-o2>o2', 'o2>hn', 'hn-oe1>oe1'] },
    // 3 · ruptura C3–C4
    {
      move: { nz: [0, -1.1], lys: [0.3, -2.3], o2: [-1.15, -1.0], hg: [-1.8, -1.5], hn: [-0.8, -1.85] },
      arrows: ['od1>h4', 'h4-o4>o4=c4', 'c3-c4>c2=c3', 'c2=nz>nz'],
    },
    // 4 · la enamina toma un protón de Tyr363; sale el G3P
    {
      move: {
        c4: [3.3, -0.25], o4: [3.3, -1.3], c5: [4.3, 0.3], o5: [4.3, 1.4], c6: [5.3, -0.25], o6: [6.3, 0.3],
        h4: [3.6, -2.45], od1: [4.4, -2.55], cg: [5.35, -2.05], od2: [6.35, -2.45], asp: [5.6, -3.05],
        hy: [1.95, 0.95], oy: [2.4, 1.95],
      },
      restyle: ['c3-o3'],
      arrows: ['nz>c2', 'c2=c3>c3-hy', 'hy-oy>oy'],
      note: '− G3P',
    },
    // 5 · hidrólisis: el agua ataca el iminio
    {
      remove: ['c4', 'o4', 'c5', 'o5', 'c6', 'o6'],
      move: { hy: [2.05, 0], oy: [2.6, 1.7], o2: [-1.0, -0.95] },
      arrows: ['oe1>hg', 'o2-hg>o2-c2', 'c2=nz>nz'],
    },
    // 6 · se protona el N de la carbinolamina
    { move: { o2: [-0.6, -0.9], nz: [0.6, -1.05], hg: [-1.65, -2.2], hn: [-1.35, -1.25] }, arrows: ['nz>hg', 'hg-oe1>oe1'] },
    // 7 · sale Lys229 y queda la DHAP
    { move: { hg: [-0.25, -1.55], hn: [-1.45, -1.3] }, arrows: ['o2>c2', 'c2-nz>nz', 'oe1>hn', 'hn-o2>o2'] },
    // 8 · Asp33 devuelve el protón a Tyr363
    {
      move: {
        o2: [0, -1.05], nz: [0.9, -2.0], lys: [0.6, -3.05], hg: [1.75, -1.6], hn: [-1.55, -1.9],
        h4: [3.5, 0.55], od1: [4.2, -0.15], cg: [5.15, -0.65], od2: [5.15, -1.7], asp: [6.2, -0.1], oy: [2.9, 1.55], tyr: [4.3, 1.85],
      },
      arrows: ['oy>h4', 'h4-od1>od1'],
    },
    // 9 · enzima regenerada
    { move: { h4: [2.6, 0.75], od1: [3.9, -0.25] } },
  ],
};
