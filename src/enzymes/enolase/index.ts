import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { enolase as mechanism } from './mechanism';

/**
 * Perfil cualitativo: dos barreras con el enolato entre ambas, y productos casi
 * a la altura de los reactivos (ΔG°′ pequeña).
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.14, 0.0],
  [0.36, 0.8],
  [0.5, 0.4],
  [0.66, 0.4],
  [0.86, 0.85],
  [1.0, 0.05],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const enolaseReaction: ReactionModule = {
  key: 'enolase',
  category: 'glycolysis',
  tabLabel: { en: 'Enolase', es: 'Enolasa' },
  title: {
    en: 'Enolase',
    es: 'Enolasa',
  },
  equation: {
    en: '2-phosphoglycerate &nbsp;⇌&nbsp; phosphoenolpyruvate + H₂O &nbsp;·&nbsp; EC 4.2.1.11',
    es: '2-fosfoglicerato &nbsp;⇌&nbsp; fosfoenolpiruvato + H₂O &nbsp;·&nbsp; EC 4.2.1.11',
  },
  summary: {
    en: 'Step 9 of glycolysis: a dehydration in two stages, with two Mg²⁺ ions, that makes phosphoenolpyruvate.',
    es: 'Paso 9 de la glucólisis: una deshidratación en dos etapas, con dos iones Mg²⁺, que forma fosfoenolpiruvato.',
  },
  steps: [
    step(0, 0,
      { en: 'Substrate with two Mg²⁺', es: 'Sustrato con dos Mg²⁺' },
      {
        en: 'The carboxylate of 2-phosphoglycerate sits between two Mg²⁺ ions. Lys345 is neutral and Glu211 is protonated. Numbering is that of the yeast enzyme.',
        es: 'El carboxilato del 2-fosfoglicerato queda entre dos iones Mg²⁺. Lys345 está neutra y Glu211, protonado. La numeración es la de la enzima de levadura.',
      }),
    step(0.15, 0,
      { en: 'Lys345 removes the C2 proton', es: 'Lys345 quita el protón del C2' },
      {
        en: 'The lysine takes the proton next to the carboxylate. The electrons of that C–H bond form a C1=C2 double bond and push a pair onto an oxygen.',
        es: 'La lisina toma el protón vecino al carboxilato. Los electrones de ese enlace C–H forman un doble enlace C1=C2 y empujan un par hacia un oxígeno.',
      }, true),
    step(0.4, 1,
      { en: 'Enolate intermediate', es: 'Intermediario enolato' },
      {
        en: 'The carboxylate now carries two negative charges. The two Mg²⁺ ions compensate them, which makes removing such an unreactive proton possible.',
        es: 'El carboxilato tiene ahora dos cargas negativas. Los dos Mg²⁺ las compensan, y eso hace posible quitar un protón tan poco ácido.',
      }),
    step(0.6, 1,
      { en: 'The hydroxyl of C3 leaves', es: 'Sale el hidroxilo del C3' },
      {
        en: 'The negative charge returns to the carboxylate, the double bond moves to C2=C3 and the hydroxyl leaves as water, taking the proton from Glu211.',
        es: 'La carga negativa regresa al carboxilato, el doble enlace pasa a C2=C3 y el hidroxilo sale como agua, tomando el protón de Glu211.',
      }, true),
    step(1, 2,
      { en: 'Phosphoenolpyruvate and water', es: 'Fosfoenolpiruvato y agua' },
      {
        en: 'Phosphoenolpyruvate is left, with its phosphate on an enol. Pyruvate kinase will use it to make ATP in the next step.',
        es: 'Queda el fosfoenolpiruvato, con su fosfato sobre un enol. La piruvato quinasa lo usará en el paso siguiente para formar ATP.',
      }),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.36, label: { en: 'proton removal', es: 'salida del protón' } },
      { x: 0.86, label: { en: 'loss of water', es: 'salida del agua' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'An enol phosphate: high phosphoryl transfer potential', es: 'Un enol fosfato: alto potencial de transferencia de fosforilo' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The elimination is drawn as E1cB: first the proton, then the hydroxyl, with an enolate in between. In the crystal structure both Mg²⁺ ions bind the substrate, Lys345 is placed to act as the base and Glu211 is next to the C3 hydroxyl. In human α-enolase these residues are Lys343 and Glu210.',
      es: 'La eliminación se dibuja como E1cB: primero sale el protón y después el hidroxilo, con un enolato entre ambos. En la estructura cristalina los dos Mg²⁺ se unen al sustrato, Lys345 está en posición de actuar como base y Glu211 está junto al hidroxilo del C3. En la α-enolasa humana estos residuos son Lys343 y Glu210.',
    },
    {
      en: 'M-CSA also records an alternative proposal, which it rates lower: Lys396 as the base and His159 as the acid.',
      es: 'M-CSA también registra una propuesta alternativa, a la que da menor puntuación: Lys396 como base y His159 como ácido.',
    },
    {
      en: 'Not drawn: Lys396, His159, the protein ligands and water molecules around the Mg²⁺ ions, and their coordination bonds. The position of the ions is schematic and the energy diagram is qualitative.',
      es: 'No se dibujan Lys396, His159, los ligandos de la proteína ni las moléculas de agua que rodean a los Mg²⁺, ni sus enlaces de coordinación. La posición de los iones es esquemática y el diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 311: enolase (yeast)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/311' },
    { label: 'Larsen et al. (1996). Biochemistry 35:4349', url: 'https://pubmed.ncbi.nlm.nih.gov/8605183/' },
    { label: 'UniProt P06733: human α-enolase', url: 'https://www.uniprot.org/uniprotkb/P06733' },
  ],
  quiz: [
    {
      question: { en: 'In what order do the atoms of water leave?', es: '¿En qué orden salen los átomos del agua?' },
      options: [
        { correct: false, text: { en: 'The hydroxyl first, leaving a carbocation', es: 'Primero el hidroxilo, y queda un carbocatión' } },
        { correct: true, text: { en: 'The proton first, leaving an enolate (E1cB)', es: 'Primero el protón, y queda un enolato (E1cB)' } },
        { correct: false, text: { en: 'Both at once, as in an E2', es: 'Los dos a la vez, como en una E2' } },
      ],
      explanation: {
        en: 'Lys345 takes the proton of C2, the enolate forms and only then the hydroxyl of C3 leaves.',
        es: 'Lys345 toma el protón del C2, se forma el enolato y sólo después sale el hidroxilo del C3.',
      },
    },
    {
      question: { en: 'What do the two Mg²⁺ ions do?', es: '¿Qué hacen los dos Mg²⁺?' },
      options: [
        { correct: false, text: { en: 'They receive the electrons and are reduced', es: 'Reciben los electrones y se reducen' } },
        { correct: false, text: { en: 'They remove the proton from C2', es: 'Quitan el protón del C2' } },
        { correct: true, text: { en: 'They stabilise the negative charge of the intermediate', es: 'Estabilizan la carga negativa del intermediario' } },
      ],
      explanation: {
        en: 'With two positive ions next to the carboxylate, the C2 proton becomes much easier to remove.',
        es: 'Con dos iones positivos junto al carboxilato, el protón del C2 es mucho más fácil de quitar.',
      },
    },
    {
      question: { en: 'What does this dehydration achieve for glycolysis?', es: '¿Qué logra esta deshidratación para la glucólisis?' },
      options: [
        { correct: true, text: { en: 'It turns the phosphate into one that can be passed to ADP very favourably', es: 'Convierte el fosfato en uno que puede pasar al ADP de forma muy favorable' } },
        { correct: false, text: { en: 'It oxidises the substrate and produces NADH', es: 'Oxida el sustrato y produce NADH' } },
        { correct: false, text: { en: 'It splits the molecule into two two-carbon pieces', es: 'Corta la molécula en dos fragmentos de dos carbonos' } },
      ],
      explanation: {
        en: 'When phosphoenolpyruvate gives up its phosphate, the enol becomes pyruvate, which is much more stable.',
        es: 'Cuando el fosfoenolpiruvato entrega su fosfato, el enol pasa a piruvato, mucho más estable.',
      },
    },
  ],
  mechanism,
};
