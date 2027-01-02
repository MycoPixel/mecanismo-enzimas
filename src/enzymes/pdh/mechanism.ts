/**
 * Componente E1 del complejo piruvato deshidrogenasa (EC 1.2.4.1), según la
 * propuesta de M-CSA para la enzima de Geobacillus stearothermophilus (PDB
 * 1w85): piruvato + lipoamida-E2 + H⁺ → S⁸-acetildihidrolipoamida-E2 + CO₂.
 * Notación en engine/chem.ts.
 *
 * El tautómero 4'-imino de la tiamina difosfato genera el iluro, que ataca el
 * piruvato; la enamina que queda tras descarboxilar ataca el S8 de la
 * lipoamida.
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

/** Brazo de lipoamida de E2 y His128, que llegan cuando ya está la enamina. */
const lipoyl = {
  atoms: {
    s8: S(2.9, -0.9),
    s6: S(3.56, -0.01),
    c6: C(4.61, -0.35, { h: 1 }),
    c7: C(4.61, -1.45, { h: 2 }),
    c8: C(3.56, -1.79, { h: 2 }),
    e2: R('E2', 5.75, 0.15),
    // His128, protonada
    hb: H(3.25, 0.95),
    neb: N(2.95, 1.8, { q: 1 }),
    cdb: C(2.06, 2.45, { h: 1 }),
    cgb: C(2.4, 3.5),
    ndb: N(3.5, 3.5, { h: 1, noLp: true }),
    ceb: C(3.84, 2.45, { h: 1 }),
    hisb: R('His128', 1.5, 4.25),
  },
  bonds: [
    's8-s6', 's6-c6', 'c6-c7', 'c7-c8', 'c8-s8', 'c6<e2',
    'neb-hb', 'neb-cdb', 'cdb=cgb', 'cgb-ndb', 'ndb-ceb', 'ceb=neb', 'cgb-hisb',
  ],
};

export const pdh: Mechanism = {
  atoms: {
    // tiazolio de la tiamina difosfato
    c2t: C(0, 0),
    h2: H(0.65, -0.65),
    n3t: N(-1.09, -0.17, { q: 1 }),
    c4t: C(-1.59, 0.81),
    c5t: C(-0.81, 1.59),
    s1t: S(0.17, 1.09, { noLp: true }),
    me4: C(-2.6, 1.25, { h: 3 }),
    pp: R('CH₂CH₂OPP', -0.6, 2.75),
    // puente CH₂ y aminopirimidina, como tautómero 4'-imino
    ch2: C(-2.0, -0.45, { h: 2 }),
    c5p: C(-1.85, -1.5),
    c4p: C(-0.98, -2.0),
    n4p: N(-0.11, -1.5, { h: 1 }),
    n3p: N(-0.98, -3.0, { noLp: true }),
    c2p: C(-1.85, -3.5),
    n1p: N(-2.72, -3.0, { h: 1 }),
    c6p: C(-2.72, -2.0, { h: 1 }),
    me2: C(-1.85, -4.55, { h: 3 }),
    // Glu59, carboxilato unido al N1'
    od1: O(-3.75, -2.35, { q: -1 }),
    cge: C(-4.75, -2.95),
    od2: O(-4.75, -4.05),
    glu: R('Glu59', -5.8, -2.35),
    // piruvato
    ca: C(1.7, -1.15),
    ok: O(1.7, -2.2),
    me: C(1.7, -0.05, { h: 3 }),
    c1: C(2.8, -1.15),
    oa: O(3.35, -2.1, { q: -1 }),
    ob: O(3.35, -0.2),
    // His271, protonada
    ho: H(2.05, -3.0),
    nea: N(2.35, -3.75, { q: 1 }),
    cda: C(1.46, -4.4, { h: 1 }),
    cga: C(1.8, -5.45),
    nda: N(2.9, -5.45, { h: 1, noLp: true }),
    cea: C(3.24, -4.4, { h: 1 }),
    hisa: R('His271', 0.8, -6.1),
  },
  bonds: [
    'c2t-h2', 'c2t=n3t', 'n3t-c4t', 'c4t=c5t', 'c5t-s1t', 's1t-c2t', 'c4t-me4', 'c5t-pp',
    'n3t-ch2', 'ch2-c5p',
    'c5p-c4p', 'c4p=n4p', 'c4p-n3p', 'n3p=c2p', 'c2p-n1p', 'n1p-c6p', 'c6p=c5p', 'c2p-me2',
    'od1-cge', 'cge=od2', 'cge-glu',
    'ca=ok', 'ca-me', 'ca-c1', 'c1-oa', 'c1=ob',
    'nea-ho', 'nea-cda', 'cda=cga', 'cga-nda', 'nda-cea', 'cea=nea', 'cga-hisa',
  ],
  stages: [
    // 0 · el N4' imino toma el H del C2: se forma el iluro
    { arrows: ['n4p>h2', 'h2-c2t>c2t'] },
    // 1 · el iluro ataca el carbonilo del piruvato
    { move: { h2: [0.55, -0.9] }, arrows: ['c2t>ca', 'ca=ok>ok', 'ok>ho', 'ho-nea>nea'] },
    // 2 · lactil-ThDP: descarboxilación
    {
      move: {
        h2: [0.25, -2.25],
        ca: [1.2, -0.9], ok: [1.3, -2.0], me: [1.2, 0.2], c1: [2.3, -0.9], oa: [2.85, -1.85], ob: [2.85, 0.05],
        ho: [1.75, -2.75],
      },
      arrows: ['oa>c1', 'c1-ca>ca=c2t', 'c2t=n3t>n3t'],
    },
    // 3 · enamina: ataca el S8 de la lipoamida
    {
      move: { c1: [4.4, -3.0], oa: [3.35, -3.0], ob: [5.45, -3.0] },
      add: lipoyl,
      arrows: ['n3t>c2t', 'c2t=ca>ca-s8', 's8-s6>s6', 's6>hb', 'hb-neb>neb'],
    },
    // 4 · aducto tetraédrico: se elimina el iluro
    {
      remove: ['c1', 'oa', 'ob'],
      move: {
        s8: [2.5, -0.9], s6: [3.16, -0.01], c6: [4.21, -0.35], c7: [4.21, -1.45], c8: [3.16, -1.79], e2: [5.35, 0.15],
        hb: [3.05, 0.85],
      },
      arrows: ['nea>ho', 'ho-ok>ok=ca', 'ca-c2t>c2t'],
    },
    // 5 · el iluro recupera un protón del N4'
    {
      move: {
        h2: [0.55, -0.9],
        ca: [1.75, -1.15], ok: [1.75, -2.25], me: [1.75, -0.05],
        s8: [2.9, -0.9], s6: [3.56, -0.01], c6: [4.61, -0.35], c7: [4.61, -1.45], c8: [3.56, -1.79], e2: [5.75, 0.15],
        hb: [3.4, 0.75], ho: [2.05, -3.0],
      },
      arrows: ['c2t>h2', 'h2-n4p>n4p'],
    },
    // 6 · cofactor listo y grupo acetilo en la lipoamida
    {},
  ],
};
