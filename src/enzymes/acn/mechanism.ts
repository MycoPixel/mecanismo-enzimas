/**
 * Aconitasa (EC 4.2.1.3): citrato ⇌ cis-aconitato ⇌ (2R,3S)-isocitrato, según
 * la propuesta de M-CSA. Notación en engine/chem.ts. Numeración clásica de la
 * aconitasa mitocondrial (Ser642, His101, Asp100).
 *
 * Ser642 saca el H pro-R y His101 protona el OH, que sale como agua; el
 * cis-aconitato se da vuelta 180° y el agua entra en el otro carbono.
 */
import type { AtomSpec, Mechanism, Point } from '../../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const R = (tag: string, x: number, y: number) => atom('R')(x, y, { tag });

/** La molécula de agua que entra, distinta de la que salió. */
const water = {
  atoms: {
    ow: O(0, -1.15, { h: 1 }),
    hw: H(-0.8, -1.55),
  },
  bonds: ['ow-hw'],
};

/**
 * Posiciones del cis-aconitato dado vuelta: el espejo x' = 1.4 − x del dibujo
 * anterior, que equivale a girarlo 180° fuera del plano.
 */
const flipped: Record<string, Point> = {
  ca: [1.4, 0], cb: [0, 0],
  ch2: [2.55, -0.3], cs: [3.6, 0.15], s1: [3.75, 1.25], s2: [4.6, -0.45],
  a: [1.9, 1], a1: [2.85, 1.6], a2: [1.7, 2.1],
  b: [-0.5, 1], b1: [-0.3, 2.1], b2: [-1.45, 1.6],
};

export const acn: Mechanism = {
  atoms: {
    // citrato: ca lleva el OH; cb es el CH₂ del brazo pro-R
    ca: C(0, 0),
    oh: O(0, -1.15, { h: 1 }),
    ch2: C(-1.15, -0.3, { h: 2 }),
    cs: C(-2.2, 0.15),
    s1: O(-2.35, 1.25),
    s2: O(-3.2, -0.45, { q: -1 }),
    a: C(-0.5, 1),
    a1: O(-1.45, 1.6, { q: -1 }),
    a2: O(-0.3, 2.1),
    cb: C(1.4, 0, { h: 1 }),
    hb: H(1.4, -1.1),
    b: C(1.9, 1),
    b1: O(1.7, 2.1),
    b2: O(2.85, 1.6, { q: -1 }),
    // Ser642 como alcóxido
    os: O(2.3, -2.05, { q: -1 }),
    ser: R('Ser642', 3.5, -2.05),
    // His101, protonada, y Asp100
    hn: H(-0.65, -1.75),
    nhis: N(-1.2, -2.45, { q: 1 }),
    cd: C(-2.3, -2.44, { h: 1 }),
    cg: C(-2.64, -3.49),
    nd: N(-1.75, -4.14, { h: 1, noLp: true }),
    ce: C(-0.86, -3.49, { h: 1 }),
    his: R('His101', -3.75, -3.2),
    od: O(-0.6, -4.7, { q: -1 }),
    cgp: C(0.5, -4.7),
    od2: O(1.05, -3.75),
    asp: R('Asp100', 1, -5.7),
    // centro hierro–azufre que sujeta el OH y un carboxilato
    fes: R('Fe₄S₄', -2.2, -1.35),
  },
  bonds: [
    'ca:oh', 'ca-ch2', 'ch2-cs', 'cs=s1', 'cs-s2', 'ca-a', 'a-a1', 'a=a2',
    'ca-cb', 'cb<hb', 'cb-b', 'b=b1', 'b-b2',
    'os-ser',
    'nhis-hn', 'nhis-cd', 'cd=cg', 'cg-nd', 'nd-ce', 'ce=nhis', 'cg-his',
    'od-cgp', 'cgp=od2', 'cgp-asp',
  ],
  stages: [
    // 0 · Ser642 saca el H y el OH sale protonado por His101
    { arrows: ['os>hb', 'hb-cb>cb=ca', 'ca-oh>oh', 'oh>hn', 'hn-nhis>nhis'] },
    // 1 · cis-aconitato
    { move: { hb: [1.5, -1.65], hn: [-0.8, -1.55] } },
    // 2 · el cis-aconitato, dado vuelta, recibe otra molécula de agua
    {
      remove: ['oh', 'hn'],
      move: flipped,
      add: water,
      arrows: ['nhis>hw', 'hw-ow>ow', 'ow>cb', 'cb=ca>ca-hb', 'hb-os>os'],
    },
    // 3 · (2R,3S)-isocitrato
    { move: { hb: [1.4, -1.1], hw: [-0.65, -1.75] }, restyle: ['cb:ow', 'ca<hb'] },
  ],
};
