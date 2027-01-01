import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { hk as mechanism } from './mechanism';

/**
 * Perfil cualitativo: una sola barrera y productos por debajo de los
 * reactivos. La cima cae donde se detiene el dibujo del estado de transición.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.22, 0.0],
  [0.8, 0.85],
  [1.0, -0.6],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const hexokinase: ReactionModule = {
  key: 'hk',
  category: 'glycolysis',
  tabLabel: { en: 'Hexokinase', es: 'Hexoquinasa' },
  title: {
    en: 'Hexokinase (HK)',
    es: 'Hexoquinasa (HK)',
  },
  equation: {
    en: 'D-glucose + ATP &nbsp;→&nbsp; D-glucose 6-phosphate + ADP + H⁺ &nbsp;·&nbsp; EC 2.7.1.1',
    es: 'D-glucosa + ATP &nbsp;→&nbsp; D-glucosa 6-fosfato + ADP + H⁺ &nbsp;·&nbsp; EC 2.7.1.1',
  },
  summary: {
    en: 'Step 1 of glycolysis: one ATP is spent to phosphorylate glucose on C6.',
    es: 'Paso 1 de la glucólisis: se gasta un ATP para fosforilar la glucosa en el C6.',
  },
  steps: [
    step(0, 0,
      { en: 'Glucose and MgATP in the active site', es: 'Glucosa y MgATP en el sitio activo' },
      {
        en: 'The enzyme closes around glucose, here in its α form, and MgATP. The 6-hydroxyl is left between Asp657 and the γ-phosphate. Numbering is that of human hexokinase I.',
        es: 'La enzima se cierra sobre la glucosa, aquí en su forma α, y el MgATP. El hidroxilo 6 queda entre Asp657 y el fosfato γ. La numeración es la de la hexoquinasa I humana.',
      }),
    step(0.2, 0,
      { en: 'Asp657 activates the 6-hydroxyl', es: 'Asp657 activa el hidroxilo 6' },
      {
        en: 'Asp657 takes the proton from the 6-OH while that oxygen attacks the γ-phosphorus from the side opposite to ADP.',
        es: 'Asp657 toma el protón del 6-OH mientras ese oxígeno ataca el fósforo γ por el lado opuesto al ADP.',
      }, true),
    step(0.5, 1,
      { en: 'Transition state', es: 'Estado de transición' },
      {
        en: 'The bond to the sugar oxygen is forming as the bond to ADP breaks. Mg²⁺ compensates part of the negative charge.',
        es: 'El enlace con el oxígeno del azúcar se forma a la vez que se rompe el enlace con el ADP. El Mg²⁺ compensa parte de la carga negativa.',
      }),
    step(1, 2,
      { en: 'Glucose 6-phosphate and ADP', es: 'Glucosa 6-fosfato y ADP' },
      {
        en: 'Glucose 6-phosphate and ADP leave. Asp657 gives its proton to the solvent before the next turn.',
        es: 'Salen la glucosa 6-fosfato y el ADP. Asp657 entrega su protón al solvente antes del siguiente ciclo.',
      }),
  ],
  energy: {
    curve,
    peaks: [{ x: 0.8, label: { en: 'phosphoryl transfer', es: 'transferencia del fosforilo' } }],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'Charged by the phosphate, glucose stays inside the cell', es: 'Con la carga del fosfato, la glucosa queda retenida en la célula' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'Binding glucose makes the two lobes of the enzyme close (induced fit). Only then are the residues and ATP well placed, which limits the wasteful hydrolysis of ATP.',
      es: 'Al unirse la glucosa, los dos lóbulos de la enzima se cierran (ajuste inducido). Sólo entonces los residuos y el ATP quedan bien ubicados, lo que limita la hidrólisis inútil del ATP.',
    },
    {
      en: 'Proton transfer and phosphorylation are drawn as one step, following M-CSA, which notes that a crystal structure suggests the pKa of Asp657 may be too low for it to take the proton first. In yeast hexokinase PII the equivalent base is Asp211.',
      es: 'La transferencia del protón y la fosforilación se dibujan en un solo paso, siguiendo a M-CSA, que señala que una estructura cristalina sugiere que el pKa de Asp657 podría ser demasiado bajo para que tome antes el protón. En la hexoquinasa PII de levadura la base equivalente es Asp211.',
    },
    {
      en: 'Not drawn: Arg539 and the water molecules around Mg²⁺, Ser603 on the 3-hydroxyl, and the lone pairs of the oxygens that do not react. The energy diagram is qualitative.',
      es: 'No se dibujan Arg539 ni las moléculas de agua en torno al Mg²⁺, Ser603 sobre el hidroxilo 3, ni los pares libres de los oxígenos que no reaccionan. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 696: hexokinase type I (human)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/696' },
    { label: 'M-CSA, entry 651: hexokinase PII (yeast)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/651' },
    { label: 'UniProt P19367: human hexokinase I', url: 'https://www.uniprot.org/uniprotkb/P19367' },
  ],
  quiz: [
    {
      question: { en: 'What is the role of Asp657?', es: '¿Qué función cumple Asp657?' },
      options: [
        { correct: true, text: { en: 'It acts as a base that takes the proton from the 6-OH', es: 'Actúa como base que toma el protón del 6-OH' } },
        { correct: false, text: { en: 'It receives the phosphate as a covalent intermediate', es: 'Recibe el fosfato como intermediario covalente' } },
        { correct: false, text: { en: 'It forms a Schiff base with glucose', es: 'Forma una base de Schiff con la glucosa' } },
      ],
      explanation: {
        en: 'Without its proton, the oxygen is a much better nucleophile towards phosphorus.',
        es: 'Sin su protón, el oxígeno es un nucleófilo mucho mejor frente al fósforo.',
      },
    },
    {
      question: { en: 'Why does the enzyme waste little ATP when there is no glucose?', es: '¿Por qué la enzima desperdicia poco ATP cuando no hay glucosa?' },
      options: [
        { correct: false, text: { en: 'Because ATP cannot bind at all without Asp657', es: 'Porque el ATP no puede unirse sin Asp657' } },
        { correct: false, text: { en: 'Because water is unable to attack a phosphate', es: 'Porque el agua no puede atacar un fosfato' } },
        { correct: true, text: { en: 'Because it only takes its active shape when glucose binds', es: 'Porque sólo adopta su forma activa cuando se une la glucosa' } },
      ],
      explanation: {
        en: 'This is the classic example of induced fit.',
        es: 'Es el ejemplo clásico de ajuste inducido.',
      },
    },
    {
      question: { en: 'What does phosphorylating glucose achieve?', es: '¿Qué se logra al fosforilar la glucosa?' },
      options: [
        { correct: false, text: { en: 'It produces the first ATP of glycolysis', es: 'Se produce el primer ATP de la glucólisis' } },
        { correct: true, text: { en: 'It keeps the sugar, now charged, inside the cell', es: 'El azúcar, ahora con carga, queda retenido en la célula' } },
        { correct: false, text: { en: 'It oxidises C6 to a carboxylate', es: 'Se oxida el C6 a carboxilato' } },
      ],
      explanation: {
        en: 'An ATP is invested, which is recovered with profit later on.',
        es: 'Se invierte un ATP, que después se recupera con ganancia.',
      },
    },
  ],
  mechanism,
};
