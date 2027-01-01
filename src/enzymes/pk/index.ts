import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { pk as mechanism } from './mechanism';

/**
 * Perfil cualitativo: transferencia del fosforilo, enolato como intermediario y
 * una caída grande al pasar a la forma ceto. La primera cima cae donde se
 * detiene el dibujo del estado de transición.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.14, 0.0],
  [0.43, 0.8],
  [0.57, 0.1],
  [0.68, 0.1],
  [0.86, 0.5],
  [1.0, -0.9],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const pyruvateKinase: ReactionModule = {
  key: 'pk',
  category: 'glycolysis',
  tabLabel: { en: 'Pyruvate kinase', es: 'Piruvato quinasa' },
  title: {
    en: 'Pyruvate kinase (PK)',
    es: 'Piruvato quinasa (PK)',
  },
  equation: {
    en: 'phosphoenolpyruvate + ADP + H⁺ &nbsp;→&nbsp; pyruvate + ATP &nbsp;·&nbsp; EC 2.7.1.40',
    es: 'fosfoenolpiruvato + ADP + H⁺ &nbsp;→&nbsp; piruvato + ATP &nbsp;·&nbsp; EC 2.7.1.40',
  },
  summary: {
    en: 'Step 10 of glycolysis: the second ATP. The phosphoryl group passes to ADP and the enol that is left turns into pyruvate.',
    es: 'Paso 10 de la glucólisis: el segundo ATP. El fosforilo pasa al ADP y el enol que queda se convierte en piruvato.',
  },
  steps: [
    step(0, 0,
      { en: 'Substrates in the active site', es: 'Sustratos en el sitio activo' },
      {
        en: 'Phosphoenolpyruvate and ADP bind with two Mg²⁺ ions. Lys269 sits near the phosphate, and a water molecule lies below C3, next to Thr327. Numbering is that of the rabbit muscle enzyme.',
        es: 'El fosfoenolpiruvato y el ADP se unen junto a dos iones Mg²⁺. Lys269 queda cerca del fosfato, y una molécula de agua está bajo el C3, junto a Thr327. La numeración es la de la enzima de músculo de conejo.',
      }),
    step(0.14, 0,
      { en: 'ADP attacks the phosphorus', es: 'El ADP ataca el fósforo' },
      {
        en: 'An oxygen of the β-phosphate attacks the phosphorus of phosphoenolpyruvate from the side opposite to the enol oxygen, which leaves.',
        es: 'Un oxígeno del fosfato β ataca el fósforo del fosfoenolpiruvato por el lado opuesto al oxígeno del enol, que sale.',
      }, true),
    step(0.32, 1,
      { en: 'Transition state', es: 'Estado de transición' },
      {
        en: 'Three oxygens lie in a plane around phosphorus, with the incoming and leaving oxygens at the ends. The nearby positive charges compensate the negative ones.',
        es: 'Tres oxígenos quedan en un plano alrededor del fósforo, y en los extremos el que entra y el que sale. Las cargas positivas cercanas compensan las negativas.',
      }),
    step(0.5, 2,
      { en: 'ATP and pyruvate enolate', es: 'ATP y enolato del piruvato' },
      {
        en: 'ATP is made. Pyruvate is still in its enolate form, with the negative charge on the oxygen and a C2=C3 double bond.',
        es: 'Ya hay ATP. El piruvato sigue como enolato, con la carga negativa en el oxígeno y un doble enlace C2=C3.',
      }),
    step(0.66, 2,
      { en: 'Water protonates the enolate', es: 'El agua protona el enolato' },
      {
        en: 'The oxygen pair rebuilds the C=O bond, and the C2=C3 electrons take a proton from the water molecule.',
        es: 'El par del oxígeno vuelve a formar el enlace C=O, y los electrones del C2=C3 toman un protón de la molécula de agua.',
      }, true),
    step(1, 3,
      { en: 'Pyruvate', es: 'Piruvato' },
      {
        en: 'Pyruvate, the keto form, is left. The hydroxide recovers a proton from the solvent and the products leave.',
        es: 'Queda el piruvato, en su forma ceto. El hidróxido recupera un protón del solvente y salen los productos.',
      }),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.43, label: { en: 'phosphoryl transfer', es: 'transferencia del fosforilo' } },
      { x: 0.86, label: { en: 'protonation', es: 'protonación' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'The change from enol to keto drives the reaction', es: 'El paso de enol a ceto impulsa la reacción' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'Phosphoryl transfer is in line, with inversion at phosphorus. According to M-CSA the proton comes from a water molecule at the active site, made more acidic by Thr327 and the divalent metal, and is added stereospecifically to one face (2-si) of the enolate. In the human PKM enzymes the residues are Lys270 and Thr328.',
      es: 'La transferencia del fosforilo es en línea, con inversión en el fósforo. Según M-CSA, el protón viene de una molécula de agua del sitio activo, que Thr327 y el metal divalente vuelven más ácida, y se agrega de forma estereoespecífica por una cara (2-si) del enolato. En las enzimas PKM humanas los residuos son Lys270 y Thr328.',
    },
    {
      en: 'Not drawn: the K⁺ ion that activates the mammalian enzyme, Arg72, Arg119, the protein ligands of Mg²⁺ and the coordination bonds. The positions of the ions are schematic and the energy diagram is qualitative.',
      es: 'No se dibujan el ion K⁺ que activa la enzima de mamíferos, Arg72, Arg119, los ligandos proteicos del Mg²⁺ ni los enlaces de coordinación. La posición de los iones es esquemática y el diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 326: pyruvate kinase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/326' },
    { label: 'UniProt P14618: human PKM', url: 'https://www.uniprot.org/uniprotkb/P14618' },
  ],
  quiz: [
    {
      question: { en: 'Why is this reaction so favourable?', es: '¿Por qué esta reacción es tan favorable?' },
      options: [
        { correct: false, text: { en: 'Because the substrate is oxidised by NAD⁺', es: 'Porque el sustrato se oxida con NAD⁺' } },
        { correct: false, text: { en: 'Because a C–C bond is broken', es: 'Porque se rompe un enlace C–C' } },
        { correct: true, text: { en: 'Because the enol released turns into the much more stable keto form', es: 'Porque el enol que se libera pasa a la forma ceto, mucho más estable' } },
      ],
      explanation: {
        en: 'In phosphoenolpyruvate the phosphate traps the enol. Once it leaves, tautomerisation pulls the reaction towards the products.',
        es: 'En el fosfoenolpiruvato el fosfato mantiene atrapado el enol. Al salir, la tautomerización arrastra la reacción hacia los productos.',
      },
    },
    {
      question: { en: 'What protonates the C3 of the enolate?', es: '¿Qué protona el C3 del enolato?' },
      options: [
        { correct: false, text: { en: 'The ATP just formed', es: 'El ATP recién formado' } },
        { correct: true, text: { en: 'A water molecule held at the active site', es: 'Una molécula de agua retenida en el sitio activo' } },
        { correct: false, text: { en: 'The K⁺ ion', es: 'El ion K⁺' } },
      ],
      explanation: {
        en: 'Thr327 and the divalent metal make that water a better acid.',
        es: 'Thr327 y el metal divalente hacen que esa agua sea un mejor ácido.',
      },
    },
    {
      question: { en: 'What do this step and phosphoglycerate kinase have in common?', es: '¿Qué tienen en común este paso y la fosfoglicerato quinasa?' },
      options: [
        { correct: true, text: { en: 'A phosphoryl group passes directly from the substrate to ADP', es: 'Un fosforilo pasa directamente del sustrato al ADP' } },
        { correct: false, text: { en: 'Both use a proton gradient to make ATP', es: 'Ambas usan un gradiente de protones para formar ATP' } },
        { correct: false, text: { en: 'Both go through a phosphorylated histidine', es: 'Ambas pasan por una histidina fosforilada' } },
      ],
      explanation: {
        en: 'Both are substrate-level phosphorylation, the way glycolysis makes ATP.',
        es: 'Las dos son fosforilaciones a nivel de sustrato, la forma en que la glucólisis produce ATP.',
      },
    },
  ],
  mechanism,
};
