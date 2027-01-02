import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { e3 as mechanism } from './mechanism';

/** Perfil cualitativo: ordena intermediarios y barreras, no son energías medidas. */
const curve = profileCurve([
  [0.0, 0.0],
  [0.08, 0.0],
  [0.2, 0.55],
  [0.25, 0.25],
  [0.36, 0.45],
  [0.41, 0.05],
  [0.52, 0.45],
  [0.57, 0.2],
  [0.68, 0.5],
  [0.73, 0.3],
  [0.88, 0.75],
  [1.0, 0.1],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = true) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const dihydrolipoylDehydrogenase: ReactionModule = {
  key: 'e3',
  category: 'pyruvate',
  tabLabel: { en: 'Dihydrolipoyl dehydrogenase (E3)', es: 'Dihidrolipoil deshidrogenasa (E3)' },
  title: {
    en: 'Dihydrolipoyl dehydrogenase (E3)',
    es: 'Dihidrolipoil deshidrogenasa (E3)',
  },
  equation: {
    en: 'dihydrolipoamide-E2 + NAD⁺ &nbsp;⇌&nbsp; lipoamide-E2 + NADH + H⁺ &nbsp;·&nbsp; EC 1.8.1.4',
    es: 'dihidrolipoamida-E2 + NAD⁺ &nbsp;⇌&nbsp; lipoamida-E2 + NADH + H⁺ &nbsp;·&nbsp; EC 1.8.1.4',
  },
  summary: {
    en: 'Third part of the pyruvate dehydrogenase complex: lipoamide is oxidised again through a disulfide of the enzyme and FAD, and NADH is made.',
    es: 'Tercera parte del complejo piruvato deshidrogenasa: la lipoamida se vuelve a oxidar a través de un disulfuro de la enzima y del FAD, y se forma NADH.',
  },
  steps: [
    step(0, 0,
      { en: 'Dihydrolipoamide reaches E3', es: 'La dihidrolipoamida llega a E3' },
      {
        en: 'The enzyme has a disulfide between Cys45 and Cys50 next to the FAD, and a His452–Glu457 pair that belongs to the other subunit. Numbering is that of the mature human enzyme.',
        es: 'La enzima tiene un disulfuro entre Cys45 y Cys50 junto al FAD, y una pareja His452–Glu457 que pertenece a la otra subunidad. La numeración es la de la enzima humana madura.',
      }, false),
    step(0.08, 0,
      { en: 'Disulfide exchange', es: 'Intercambio de disulfuros' },
      {
        en: 'His452 takes a proton from the lipoamide and the thiolate attacks the sulfur of Cys45. The Cys45–Cys50 bond breaks.',
        es: 'His452 toma un protón de la lipoamida y el tiolato ataca el azufre de Cys45. Se rompe el enlace Cys45–Cys50.',
      }),
    step(0.25, 1,
      { en: 'Lipoamide is released', es: 'Se libera la lipoamida' },
      {
        en: 'The other sulfur of the substrate attacks the mixed disulfide. The lipoamide ring closes, already oxidised, and Cys45 keeps the proton.',
        es: 'El otro azufre del sustrato ataca el disulfuro mixto. Se cierra el anillo de la lipoamida, ya oxidada, y Cys45 se queda con el protón.',
      }),
    step(0.41, 2,
      { en: 'Cysteine adds to FAD', es: 'La cisteína se une al FAD' },
      {
        en: 'The thiolate of Cys50, which was interacting with the flavin, adds to its C4a. N5 takes the proton from Cys45.',
        es: 'El tiolato de Cys50, que estaba interactuando con la flavina, se adiciona a su C4a. El N5 toma el protón de Cys45.',
      }),
    step(0.57, 3,
      { en: 'Electrons pass to the flavin', es: 'Los electrones pasan a la flavina' },
      {
        en: 'The thiolate of Cys45 attacks the sulfur of Cys50. The disulfide forms again and the pair of electrons stays on the flavin, which becomes FADH⁻.',
        es: 'El tiolato de Cys45 ataca el azufre de Cys50. Se vuelve a formar el disulfuro y el par de electrones queda en la flavina, que pasa a FADH⁻.',
      }),
    step(0.73, 4,
      { en: 'Hydride to NAD⁺', es: 'Hidruro al NAD⁺' },
      {
        en: 'NAD⁺ sits next to the flavin. FADH⁻ gives it the hydrogen of N5 as a hydride and is FAD again.',
        es: 'El NAD⁺ queda junto a la flavina. El FADH⁻ le entrega el hidrógeno del N5 como hidruro y vuelve a ser FAD.',
      }),
    step(1, 5,
      { en: 'NADH and oxidised enzyme', es: 'NADH y enzima oxidada' },
      {
        en: 'NADH leaves. The proton held by His452 goes to the solvent, and the enzyme is ready for the next lipoyl arm.',
        es: 'Sale el NADH. El protón que retenía His452 pasa al solvente, y la enzima queda lista para el siguiente brazo lipoílo.',
      }, false),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.2, label: { en: 'disulfide exchange', es: 'intercambio de disulfuros' } },
      { x: 0.88, label: { en: 'hydride to NAD⁺', es: 'hidruro al NAD⁺' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'The lipoyl arm is oxidised again and can go back to E1', es: 'El brazo lipoílo está oxidado otra vez y puede volver a E1' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The drawing shows S8 attacking first and the proton reaching N5 directly from Cys45. These are drawing choices: the sources read do not settle them.',
      es: 'El dibujo muestra que ataca primero el S8 y que el protón llega al N5 directamente desde Cys45. Son decisiones de dibujo: las fuentes consultadas no las resuelven.',
    },
    {
      en: 'The flavin C4a adduct is a proposed intermediate that is hard to observe.',
      es: 'El aducto en el C4a de la flavina es un intermediario propuesto y difícil de observar.',
    },
    {
      en: 'The same E3 is also part of the α-ketoglutarate and branched-chain ketoacid dehydrogenase complexes.',
      es: 'Esta misma E3 forma parte también de los complejos de la α-cetoglutarato deshidrogenasa y de la deshidrogenasa de cetoácidos ramificados.',
    },
    {
      en: 'The energy diagram is qualitative.',
      es: 'El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'Benen et al. (1991): His-Glu diad of A. vinelandii lipoamide dehydrogenase (proposed mechanism)', url: 'https://backend.production.deepblue-documents.lib.umich.edu/server/api/core/bitstreams/05ca025b-163e-4a6f-b85b-e712948d1731/content' },
    { label: 'Argyrou & Blanchard: flavin intermediates in M. tuberculosis lipoamide dehydrogenase', url: 'https://einstein.elsevierpure.com/en/publications/the-lipoamide-dehydrogenase-from-mycobacterium-tuberculosis-permi-2' },
    { label: 'Structure of human dihydrolipoamide dehydrogenase (residues and numbering)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7275779' },
  ],
  quiz: [
    {
      question: { en: 'What receives the electrons from dihydrolipoamide first?', es: '¿Quién recibe primero los electrones de la dihidrolipoamida?' },
      options: [
        { correct: false, text: { en: 'NAD⁺', es: 'El NAD⁺' } },
        { correct: true, text: { en: 'A disulfide of the enzyme', es: 'Un disulfuro de la enzima' } },
        { correct: false, text: { en: 'The FAD', es: 'El FAD' } },
      ],
      explanation: {
        en: 'They go to the Cys45–Cys50 disulfide, then to FAD and finally to NAD⁺.',
        es: 'Van al disulfuro Cys45–Cys50, después al FAD y por último al NAD⁺.',
      },
    },
    {
      question: { en: 'Which atom of the flavin gives the hydride to NAD⁺?', es: '¿Qué átomo de la flavina entrega el hidruro al NAD⁺?' },
      options: [
        { correct: false, text: { en: 'N1', es: 'El N1' } },
        { correct: false, text: { en: 'C4a', es: 'El C4a' } },
        { correct: true, text: { en: 'N5', es: 'El N5' } },
      ],
      explanation: {
        en: 'FADH⁻ carries the hydrogen on N5; the negative charge sits on the N1 side.',
        es: 'El FADH⁻ lleva el hidrógeno en el N5; la carga negativa queda del lado del N1.',
      },
    },
    {
      question: { en: 'Why is E3 needed for the complex to keep working?', es: '¿Por qué hace falta E3 para que el complejo siga funcionando?' },
      options: [
        { correct: true, text: { en: 'It oxidises the lipoyl arm so that it can accept another acetyl', es: 'Oxida el brazo lipoílo para que pueda recibir otro acetilo' } },
        { correct: false, text: { en: 'It attaches CoA to the acetyl group', es: 'Une la CoA al grupo acetilo' } },
        { correct: false, text: { en: 'It regenerates thiamine diphosphate', es: 'Regenera la tiamina difosfato' } },
      ],
      explanation: {
        en: 'Reduced lipoamide has no disulfide left for the enamine of E1 to attack.',
        es: 'La lipoamida reducida no tiene disulfuro que la enamina de E1 pueda atacar.',
      },
    },
  ],
  mechanism,
};
