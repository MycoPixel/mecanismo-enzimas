import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { pgk as mechanism } from './mechanism';

/**
 * Perfil cualitativo: una sola barrera y productos por debajo (reacción
 * favorable). La cima cae donde se detiene el dibujo del estado de transición.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.25, 0.0],
  [0.78, 0.85],
  [1.0, -0.5],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const phosphoglycerateKinase: ReactionModule = {
  key: 'pgk',
  category: 'glycolysis',
  tabLabel: { en: 'Phosphoglycerate kinase', es: 'Fosfoglicerato quinasa' },
  title: {
    en: 'Phosphoglycerate kinase (PGK)',
    es: 'Fosfoglicerato quinasa (PGK)',
  },
  equation: {
    en: '1,3-bisphosphoglycerate + ADP &nbsp;⇌&nbsp; 3-phosphoglycerate + ATP &nbsp;·&nbsp; EC 2.7.2.3',
    es: '1,3-bisfosfoglicerato + ADP &nbsp;⇌&nbsp; 3-fosfoglicerato + ATP &nbsp;·&nbsp; EC 2.7.2.3',
  },
  summary: {
    en: 'Step 7 of glycolysis: the first ATP, by direct transfer of a phosphoryl group to ADP with Mg²⁺.',
    es: 'Paso 7 de la glucólisis: el primer ATP, por transferencia directa de un fosforilo al ADP con ayuda de Mg²⁺.',
  },
  steps: [
    step(0, 0,
      { en: 'Ternary complex', es: 'Complejo ternario' },
      {
        en: 'The two lobes of the enzyme close over 1,3-bisphosphoglycerate and Mg²⁺–ADP, leaving water out. Lys219 starts next to the α-phosphate of ADP (drawn inside AMP). Numbering is that of the human enzyme.',
        es: 'Los dos lóbulos de la enzima se cierran sobre el 1,3-bisfosfoglicerato y el Mg²⁺–ADP y dejan fuera el agua. Lys219 parte junto al fosfato α del ADP (incluido en AMP). La numeración es la de la enzima humana.',
      }),
    step(0.2, 0,
      { en: 'ADP attacks the phosphorus', es: 'El ADP ataca el fósforo' },
      {
        en: 'An oxygen of the β-phosphate attacks the phosphorus of the acyl phosphate from the side opposite to the leaving group, as in an SN2 reaction.',
        es: 'Un oxígeno del fosfato β ataca el fósforo del acil fosfato por el lado opuesto al grupo saliente, como en una SN2.',
      }, true),
    step(0.5, 1,
      { en: 'Transition state', es: 'Estado de transición' },
      {
        en: 'Phosphorus has five neighbours in a trigonal bipyramid: three oxygens in a plane, and the incoming and leaving oxygens at the ends. Lys219 moves to the transferring group and, with Mg²⁺, balances its charge.',
        es: 'El fósforo tiene cinco vecinos en una bipirámide trigonal: tres oxígenos en un plano, y en los extremos el que entra y el que sale. Lys219 se desplaza hasta el grupo que se transfiere y, con el Mg²⁺, compensa su carga.',
      }),
    step(1, 2,
      { en: 'ATP and 3-phosphoglycerate', es: 'ATP y 3-fosfoglicerato' },
      {
        en: 'The carboxylate leaves, giving 3-phosphoglycerate. The other three oxygens have flipped like an umbrella: the configuration at phosphorus is inverted. The enzyme opens and releases the products.',
        es: 'Sale el carboxilato y queda 3-fosfoglicerato. Los otros tres oxígenos se han dado vuelta como un paraguas: la configuración del fósforo se invierte. La enzima se abre y libera los productos.',
      }),
  ],
  energy: {
    curve,
    peaks: [{ x: 0.78, label: { en: 'transition state', es: 'estado de transición' } }],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'Inversion of configuration at phosphorus', es: 'Inversión de la configuración en el fósforo' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The direct, in-line transfer is supported by the inversion at phosphorus and by crystal structures with analogues of the transition state (MgF₃⁻ and AlF₄⁻). The drawing shows a concerted process; it does not settle how far each bond has formed or broken at the top of the barrier.',
      es: 'La transferencia directa en línea se apoya en la inversión en el fósforo y en estructuras cristalinas con análogos del estado de transición (MgF₃⁻ y AlF₄⁻). El dibujo muestra un proceso concertado; no define cuánto se ha formado o roto cada enlace en lo alto de la barrera.',
    },
    {
      en: 'Arg38, Lys215 and backbone NH groups that also hold the transferring phosphoryl are not drawn, nor are the lone pairs of the oxygens that do not react. The energy diagram is qualitative.',
      es: 'No se dibujan Arg38, Lys215 ni los NH del esqueleto que también sujetan el fosforilo que se transfiere, ni los pares libres de los oxígenos que no reaccionan. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 40: phosphoglycerate kinase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/40' },
    { label: 'Cliff et al. (2010). J. Am. Chem. Soc. 132:6507', url: 'https://pubmed.ncbi.nlm.nih.gov/20397725/' },
    { label: 'Serimbetov et al. (2017): human PGK with a MgF₃⁻ transition-state analogue', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5594045/' },
  ],
  quiz: [
    {
      question: { en: 'How is ATP made in this step?', es: '¿Cómo se forma el ATP en este paso?' },
      options: [
        { correct: false, text: { en: 'By oxidative phosphorylation, using a proton gradient', es: 'Por fosforilación oxidativa, con un gradiente de protones' } },
        { correct: true, text: { en: 'By substrate-level phosphorylation', es: 'Por fosforilación a nivel de sustrato' } },
        { correct: false, text: { en: 'By joining adenosine to three free phosphates', es: 'Uniendo adenosina con tres fosfatos libres' } },
      ],
      explanation: {
        en: 'The phosphoryl group passes directly from a high-energy substrate to ADP.',
        es: 'El fosforilo pasa directamente desde un sustrato de alta energía al ADP.',
      },
    },
    {
      question: { en: 'What does the inversion of configuration at phosphorus indicate?', es: '¿Qué indica que se invierta la configuración del fósforo?' },
      options: [
        { correct: true, text: { en: 'A single direct transfer, with attack opposite to the leaving group', es: 'Una sola transferencia directa, con ataque opuesto al grupo saliente' } },
        { correct: false, text: { en: 'That the phosphoryl group first rests on an enzyme residue', es: 'Que el fosforilo pasa primero por un residuo de la enzima' } },
        { correct: false, text: { en: 'That the carbon C2 changes from D to L', es: 'Que el carbono C2 cambia de D a L' } },
      ],
      explanation: {
        en: 'A phosphoenzyme intermediate would need two transfers, and two inversions would give overall retention.',
        es: 'Un intermediario fosfoenzima exigiría dos transferencias, y dos inversiones darían retención neta.',
      },
    },
    {
      question: { en: 'What is Mg²⁺ for?', es: '¿Para qué sirve el Mg²⁺?' },
      options: [
        { correct: false, text: { en: 'It gains and loses electrons to oxidise the substrate', es: 'Gana y pierde electrones para oxidar el sustrato' } },
        { correct: false, text: { en: 'It hydrolyses the acyl phosphate with water', es: 'Hidroliza el acil fosfato con agua' } },
        { correct: true, text: { en: 'It neutralises negative charge and positions the phosphates', es: 'Neutraliza carga negativa y orienta los fosfatos' } },
      ],
      explanation: {
        en: 'Two groups full of negative charge would repel each other. Kinases use Mg²⁺ to bring them together.',
        es: 'Dos grupos cargados negativamente se repelen. Las quinasas usan Mg²⁺ para acercarlos.',
      },
    },
  ],
  mechanism,
};
