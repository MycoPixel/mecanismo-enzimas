import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { pfk as mechanism } from './mechanism';

/**
 * Perfil cualitativo: una sola barrera y productos por debajo de los
 * reactivos. La cima cae donde se detiene el dibujo del estado de transición.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.22, 0.0],
  [0.8, 0.85],
  [1.0, -0.55],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const phosphofructokinase: ReactionModule = {
  key: 'pfk',
  category: 'glycolysis',
  tabLabel: { en: 'Phosphofructokinase', es: 'Fosfofructoquinasa' },
  title: {
    en: 'Phosphofructokinase 1 (PFK-1)',
    es: 'Fosfofructoquinasa 1 (PFK-1)',
  },
  equation: {
    en: 'D-fructose 6-phosphate + ATP &nbsp;→&nbsp; D-fructose 1,6-bisphosphate + ADP + H⁺ &nbsp;·&nbsp; EC 2.7.1.11',
    es: 'D-fructosa 6-fosfato + ATP &nbsp;→&nbsp; D-fructosa 1,6-bisfosfato + ADP + H⁺ &nbsp;·&nbsp; EC 2.7.1.11',
  },
  summary: {
    en: 'Step 3 of glycolysis: the second ATP is spent, on C1. It is the main control point of the pathway.',
    es: 'Paso 3 de la glucólisis: se gasta el segundo ATP, en el C1. Es el principal punto de control de la ruta.',
  },
  steps: [
    step(0, 0,
      { en: 'Substrates in the active site', es: 'Sustratos en el sitio activo' },
      {
        en: 'β-D-Fructofuranose 6-phosphate and MgATP bind, with the 1-hydroxyl between Asp127 and the γ-phosphate. Numbering is that of the E. coli enzyme.',
        es: 'Se unen la β-D-fructofuranosa 6-fosfato y el MgATP, con el hidroxilo 1 entre Asp127 y el fosfato γ. La numeración es la de la enzima de E. coli.',
      }),
    step(0.2, 0,
      { en: 'Asp127 activates the 1-hydroxyl', es: 'Asp127 activa el hidroxilo 1' },
      {
        en: 'Asp127 takes the proton from the 1-OH while that oxygen attacks the γ-phosphorus from the side opposite to ADP.',
        es: 'Asp127 toma el protón del 1-OH mientras ese oxígeno ataca el fósforo γ por el lado opuesto al ADP.',
      }, true),
    step(0.5, 1,
      { en: 'Transition state', es: 'Estado de transición' },
      {
        en: 'The bond to the sugar oxygen is forming as the bond to ADP breaks. Mg²⁺ and nearby arginines compensate the negative charge.',
        es: 'El enlace con el oxígeno del azúcar se forma a la vez que se rompe el enlace con el ADP. El Mg²⁺ y las argininas cercanas compensan la carga negativa.',
      }),
    step(1, 2,
      { en: 'Fructose 1,6-bisphosphate and ADP', es: 'Fructosa 1,6-bisfosfato y ADP' },
      {
        en: 'Fructose 1,6-bisphosphate and ADP leave. In the next step aldolase will cut the open-chain form of this sugar in two.',
        es: 'Salen la fructosa 1,6-bisfosfato y el ADP. En el paso siguiente la aldolasa cortará en dos la forma abierta de este azúcar.',
      }),
  ],
  energy: {
    curve,
    peaks: [{ x: 0.8, label: { en: 'phosphoryl transfer', es: 'transferencia del fosforilo' } }],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'Committed step: this sugar now goes on through glycolysis', es: 'Paso comprometido: este azúcar ya sigue por la glucólisis' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The enzyme is allosteric. The E. coli one is activated by ADP and inhibited by phosphoenolpyruvate. In mammals, high ATP and citrate slow it down, while AMP and fructose 2,6-bisphosphate activate it.',
      es: 'La enzima es alostérica. La de E. coli se activa con ADP y se inhibe con fosfoenolpiruvato. En mamíferos, el ATP alto y el citrato la frenan, mientras que el AMP y la fructosa 2,6-bisfosfato la activan.',
    },
    {
      en: 'M-CSA proposes Asp127 as the base (Asp128 in UniProt numbering), helped by Asp129. Proton transfer and phosphorylation are drawn as one step.',
      es: 'M-CSA propone a Asp127 como base (Asp128 en la numeración de UniProt), ayudado por Asp129. La transferencia del protón y la fosforilación se dibujan en un solo paso.',
    },
    {
      en: 'Not drawn: Arg72, Arg171, Thr125 and Gly11, which stabilise the charge, Asp103, which holds Mg²⁺, and the lone pairs of the oxygens that do not react. The energy diagram is qualitative.',
      es: 'No se dibujan Arg72, Arg171, Thr125 ni Gly11, que estabilizan la carga, Asp103, que sujeta el Mg²⁺, ni los pares libres de los oxígenos que no reaccionan. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 365: phosphofructokinase I (E. coli)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/365' },
    { label: 'UniProt P0A796: E. coli PfkA', url: 'https://www.uniprot.org/uniprotkb/P0A796' },
  ],
  quiz: [
    {
      question: { en: 'Why is this called the committed step of glycolysis?', es: '¿Por qué se llama paso comprometido de la glucólisis?' },
      options: [
        { correct: false, text: { en: 'Because it is the first one that uses ATP', es: 'Porque es el primero que usa ATP' } },
        { correct: false, text: { en: 'Because it breaks the sugar into two pieces', es: 'Porque corta el azúcar en dos partes' } },
        { correct: true, text: { en: 'Because it is irreversible and its product goes on through glycolysis', es: 'Porque es irreversible y su producto sigue por la glucólisis' } },
      ],
      explanation: {
        en: 'Glucose 6-phosphate and fructose 6-phosphate can still feed other pathways. That is why the cell regulates this point.',
        es: 'La glucosa 6-fosfato y la fructosa 6-fosfato aún pueden ir a otras rutas. Por eso la célula regula este punto.',
      },
    },
    {
      question: { en: 'What is the role of Asp127?', es: '¿Qué función cumple Asp127?' },
      options: [
        { correct: false, text: { en: 'It accepts the phosphate and then passes it on', es: 'Recibe el fosfato y después lo traspasa' } },
        { correct: true, text: { en: 'It takes the proton from the 1-OH, which can then attack phosphorus', es: 'Toma el protón del 1-OH, que así puede atacar al fósforo' } },
        { correct: false, text: { en: 'It protonates the ring oxygen to open it', es: 'Protona el oxígeno del anillo para abrirlo' } },
      ],
      explanation: {
        en: 'It is a general base, the same strategy as in hexokinase.',
        es: 'Es una base general, la misma estrategia que en la hexoquinasa.',
      },
    },
    {
      question: { en: 'In a mammalian cell with plenty of ATP, what happens to PFK-1?', es: 'En una célula de mamífero con mucho ATP, ¿qué le pasa a la PFK-1?' },
      options: [
        { correct: true, text: { en: 'It slows down, although ATP is also its substrate', es: 'Se frena, aunque el ATP también es su sustrato' } },
        { correct: false, text: { en: 'It speeds up, because there is more substrate', es: 'Se acelera, porque hay más sustrato' } },
        { correct: false, text: { en: 'It is not affected', es: 'No le afecta' } },
      ],
      explanation: {
        en: 'Besides the active site there is an inhibitory site for ATP: with energy to spare, glycolysis is braked.',
        es: 'Además del sitio activo hay un sitio inhibidor para el ATP: si sobra energía, la glucólisis se frena.',
      },
    },
  ],
  mechanism,
};
