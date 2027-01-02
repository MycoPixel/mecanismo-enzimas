import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { e2 as mechanism } from './mechanism';

/** Perfil cualitativo: un intermediario entre dos barreras, y dos tioésteres de energía parecida. */
const curve = profileCurve([
  [0.0, 0.0],
  [0.22, 0.0],
  [0.4, 0.75],
  [0.5, 0.45],
  [0.72, 0.7],
  [1.0, -0.05],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const dihydrolipoylAcetyltransferase: ReactionModule = {
  key: 'e2',
  category: 'pyruvate',
  tabLabel: { en: 'Dihydrolipoyl acetyltransferase (E2)', es: 'Dihidrolipoil acetiltransferasa (E2)' },
  title: {
    en: 'Dihydrolipoyl acetyltransferase (E2)',
    es: 'Dihidrolipoil acetiltransferasa (E2)',
  },
  equation: {
    en: 'S⁸-acetyldihydrolipoamide-E2 + CoA &nbsp;⇌&nbsp; dihydrolipoamide-E2 + acetyl-CoA &nbsp;·&nbsp; EC 2.3.1.12',
    es: 'S⁸-acetildihidrolipoamida-E2 + CoA &nbsp;⇌&nbsp; dihidrolipoamida-E2 + acetil-CoA &nbsp;·&nbsp; EC 2.3.1.12',
  },
  summary: {
    en: 'Second part of the pyruvate dehydrogenase complex: the acetyl group passes from the lipoyl arm to coenzyme A.',
    es: 'Segunda parte del complejo piruvato deshidrogenasa: el grupo acetilo pasa del brazo lipoílo a la coenzima A.',
  },
  steps: [
    step(0, 0,
      { en: 'Acetyl-lipoamide and coenzyme A', es: 'Acetil-lipoamida y coenzima A' },
      {
        en: 'The lipoyl arm brings the acetyl group made in E1, and CoA enters from the other side. Numbering is that of E2 from Azotobacter vinelandii.',
        es: 'El brazo lipoílo trae el acetilo formado en E1, y la CoA entra por el otro lado. La numeración es la de la E2 de Azotobacter vinelandii.',
      }),
    step(0.18, 0,
      { en: 'CoA attacks the thioester', es: 'La CoA ataca el tioéster' },
      {
        en: 'His610 takes the proton from the thiol of CoA, and the sulfur attacks the carbonyl carbon of the acetyl group.',
        es: 'His610 toma el protón del tiol de la CoA, y el azufre ataca el carbono del carbonilo del acetilo.',
      }, true),
    step(0.5, 1,
      { en: 'Tetrahedral intermediate', es: 'Intermediario tetraédrico' },
      {
        en: 'The oxygen carries a negative charge, which the hydroxyl of Ser558 stabilises. The C=O forms again, S8 leaves and takes the proton from His610.',
        es: 'El oxígeno tiene una carga negativa, que el hidroxilo de Ser558 estabiliza. Se vuelve a formar el C=O, sale el S8 y toma el protón de His610.',
      }, true),
    step(1, 2,
      { en: 'Acetyl-CoA and dihydrolipoamide', es: 'Acetil-CoA y dihidrolipoamida' },
      {
        en: 'Acetyl-CoA leaves towards the Krebs cycle. The arm, now with two thiols, moves to E3 to be oxidised.',
        es: 'El acetil-CoA sale hacia el ciclo de Krebs. El brazo, ahora con dos tioles, se mueve a E3 para oxidarse.',
      }),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.4, label: { en: 'attack of CoA', es: 'ataque de la CoA' } },
      { x: 0.72, label: { en: 'release of lipoamide', es: 'salida de la lipoamida' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'One acetyl-CoA made', es: 'Se ha formado un acetil-CoA' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The role of His610 as a base comes from the comparison with chloramphenicol acetyltransferase. Work on the related succinyltransferase (E2o) of E. coli argues that its histidine mainly stabilises the intermediate instead.',
      es: 'El papel de His610 como base viene de la comparación con la cloranfenicol acetiltransferasa. Un trabajo con la succiniltransferasa relacionada (E2o) de E. coli propone que su histidina sobre todo estabiliza el intermediario.',
    },
    {
      en: 'In A. vinelandii E2, changing Ser558 to alanine lowers activity about 200-fold, and changing His610 to cysteine about 500-fold.',
      es: 'En la E2 de A. vinelandii, cambiar Ser558 por alanina reduce la actividad unas 200 veces, y cambiar His610 por cisteína unas 500 veces.',
    },
    {
      en: 'Both sides of the reaction are thioesters, so it is easily reversible. The energy diagram is qualitative.',
      es: 'A ambos lados de la reacción hay un tioéster, así que es fácilmente reversible. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'Hendle et al. (1995), Biochemistry 34:4287 (Ser558 and His610 of E2p)', url: 'https://rcsb.org/structure/1dpd' },
    { label: 'Mechanism of the E. coli E2o succinyltransferase (comparison)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5986005' },
  ],
  quiz: [
    {
      question: { en: 'What does E2 do?', es: '¿Qué hace E2?' },
      options: [
        { correct: false, text: { en: 'Removes CO₂ from pyruvate', es: 'Quita CO₂ al piruvato' } },
        { correct: false, text: { en: 'Reduces NAD⁺ to NADH', es: 'Reduce NAD⁺ a NADH' } },
        { correct: true, text: { en: 'Moves the acetyl group from lipoamide to CoA', es: 'Pasa el acetilo de la lipoamida a la CoA' } },
      ],
      explanation: {
        en: 'CO₂ is removed by E1, and NADH is made by E3.',
        es: 'El CO₂ lo quita E1 y el NADH lo forma E3.',
      },
    },
    {
      question: { en: 'Which group attacks the acetyl thioester?', es: '¿Qué grupo ataca el tioéster de acetilo?' },
      options: [
        { correct: true, text: { en: 'The sulfur of coenzyme A', es: 'El azufre de la coenzima A' } },
        { correct: false, text: { en: 'The oxygen of Ser558', es: 'El oxígeno de Ser558' } },
        { correct: false, text: { en: 'The S6 of lipoamide', es: 'El S6 de la lipoamida' } },
      ],
      explanation: {
        en: 'Ser558 does not form a covalent intermediate; it only helps to stabilise the transition state.',
        es: 'Ser558 no forma un intermediario covalente; sólo ayuda a estabilizar el estado de transición.',
      },
    },
    {
      question: { en: 'Why is the lipoyl arm attached to E2 useful?', es: '¿Para qué sirve el brazo lipoílo unido a E2?' },
      options: [
        { correct: false, text: { en: 'It stores ATP for the complex', es: 'Guarda ATP para el complejo' } },
        { correct: true, text: { en: 'It carries the intermediate between the three active sites', es: 'Lleva el intermediario entre los tres sitios activos' } },
        { correct: false, text: { en: 'It holds CoA permanently', es: 'Sujeta la CoA de forma permanente' } },
      ],
      explanation: {
        en: 'The flexible arm visits E1, E2 and E3 in turn, so the intermediate never goes free.',
        es: 'El brazo flexible visita E1, E2 y E3 por turno, así que el intermediario nunca queda libre.',
      },
    },
  ],
  mechanism,
};
