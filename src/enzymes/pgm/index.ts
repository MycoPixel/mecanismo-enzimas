import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { pgm as mechanism } from './mechanism';

/**
 * Perfil cualitativo: dos transferencias de fosforilo con el
 * 2,3-bisfosfoglicerato entre ambas, y productos algo por encima del inicio
 * (ΔG°′ ligeramente positiva).
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.16, 0.0],
  [0.3, 0.75],
  [0.44, 0.15],
  [0.6, 0.15],
  [0.89, 0.85],
  [1.0, 0.1],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const phosphoglycerateMutase: ReactionModule = {
  key: 'pgm',
  category: 'glycolysis',
  tabLabel: { en: 'Phosphoglycerate mutase', es: 'Fosfoglicerato mutasa' },
  title: {
    en: 'Phosphoglycerate mutase (PGAM)',
    es: 'Fosfoglicerato mutasa (PGAM)',
  },
  equation: {
    en: '3-phosphoglycerate &nbsp;⇌&nbsp; 2-phosphoglycerate &nbsp;·&nbsp; EC 5.4.2.11',
    es: '3-fosfoglicerato &nbsp;⇌&nbsp; 2-fosfoglicerato &nbsp;·&nbsp; EC 5.4.2.11',
  },
  summary: {
    en: 'Step 8 of glycolysis: the phosphate moves from C3 to C2 through a phosphorylated histidine and 2,3-bisphosphoglycerate.',
    es: 'Paso 8 de la glucólisis: el fosfato pasa del C3 al C2 por medio de una histidina fosforilada y de 2,3-bisfosfoglicerato.',
  },
  steps: [
    step(0, 0,
      { en: 'Phosphoenzyme and substrate', es: 'Fosfoenzima y sustrato' },
      {
        en: 'The active enzyme already carries a phosphate on His11. 3-Phosphoglycerate binds with its free C2 hydroxyl next to it. Numbering is that of human PGAM1.',
        es: 'La enzima activa ya lleva un fosfato en His11. El 3-fosfoglicerato se une con el hidroxilo libre del C2 junto a él. La numeración es la de PGAM1 humana.',
      }),
    step(0.14, 0,
      { en: 'His11 hands its phosphate to O2', es: 'His11 entrega su fosfato al O2' },
      {
        en: 'Glu89 takes the proton of the C2 hydroxyl, and that oxygen attacks the phosphorus of phosphohistidine from the side opposite to His11, which leaves.',
        es: 'Glu89 toma el protón del hidroxilo del C2, y ese oxígeno ataca el fósforo de la fosfohistidina por el lado opuesto a His11, que sale.',
      }, true),
    step(0.34, 1,
      { en: '2,3-Bisphosphoglycerate', es: '2,3-Bisfosfoglicerato' },
      {
        en: 'For a moment the molecule carries two phosphates. His11 is free and Glu89 is protonated.',
        es: 'Por un momento la molécula lleva dos fosfatos. His11 queda libre y Glu89, protonado.',
      }),
    step(0.48, 2,
      { en: 'The intermediate turns around', es: 'El intermediario se da vuelta' },
      {
        en: 'Inside the active site it rotates by 180°, so the phosphate on C3 now faces His11. The bond to O2 changes from wedged to hashed because of the turn: the configuration of C2 is the same.',
        es: 'Dentro del sitio activo gira 180°, de modo que el fosfato del C3 queda frente a His11. El enlace al O2 pasa de cuña a rayado por el giro: la configuración del C2 es la misma.',
      }),
    step(0.62, 2,
      { en: 'His11 takes the phosphate of C3', es: 'His11 toma el fosfato del C3' },
      {
        en: 'His11 attacks that phosphorus, and the leaving oxygen on C3 picks up the proton that Glu89 had stored.',
        es: 'His11 ataca ese fósforo, y el oxígeno del C3 que sale recibe el protón que Glu89 había guardado.',
      }, true),
    step(1, 3,
      { en: '2-Phosphoglycerate and phosphoenzyme', es: '2-Fosfoglicerato y fosfoenzima' },
      {
        en: '2-Phosphoglycerate leaves. His11 is phosphorylated again and Glu89 is a carboxylate, ready for the next molecule.',
        es: 'Sale el 2-fosfoglicerato. His11 está otra vez fosforilada y Glu89 es un carboxilato, listos para la siguiente molécula.',
      }),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.3, label: { en: 'first transfer', es: '1.ª transferencia' } },
      { x: 0.89, label: { en: 'second transfer', es: '2.ª transferencia' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'The phosphate on C2 is not the one that was on C3', es: 'El fosfato del C2 no es el que estaba en el C3' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'It is a ping-pong mechanism through a phosphoenzyme. If 2,3-bisphosphoglycerate escapes before the second transfer, the enzyme is left without phosphate and inactive until another molecule of it phosphorylates His11 again. That is why the reaction needs it as a cofactor.',
      es: 'Es un mecanismo ping-pong con una fosfoenzima. Si el 2,3-bisfosfoglicerato se escapa antes de la segunda transferencia, la enzima queda sin fosfato e inactiva hasta que otra molécula de este compuesto vuelve a fosforilar His11. Por eso la reacción lo necesita como cofactor.',
    },
    {
      en: 'Simplifications: M-CSA describes the protons of Glu89 travelling through a water molecule, drawn here as direct transfers. Arg10, Arg62 and His186, which hold the phosphates and stabilise the transition states, are not drawn, nor are the transition states themselves. The energy diagram is qualitative.',
      es: 'Simplificaciones: M-CSA describe que los protones de Glu89 viajan a través de una molécula de agua; aquí se dibujan como transferencias directas. No se dibujan Arg10, Arg62 ni His186, que sujetan los fosfatos y estabilizan los estados de transición, ni los estados de transición. El diagrama de energía es cualitativo.',
    },
    {
      en: 'Plants and many bacteria use a different, cofactor-independent mutase, with metal ions and a phosphorylated serine. This drawing does not apply to it.',
      es: 'Las plantas y muchas bacterias usan otra mutasa, independiente del cofactor, con iones metálicos y una serina fosforilada. Este dibujo no se aplica a ella.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 504: 2,3-bisphosphoglycerate-dependent phosphoglycerate mutase (yeast)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/504' },
    { label: 'UniProt P18669: human PGAM1', url: 'https://www.uniprot.org/uniprotkb/P18669' },
    { label: 'Oslund et al. (2017). Nat. Chem. Biol. 13:1081', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5605442/' },
  ],
  quiz: [
    {
      question: { en: 'Where does the phosphate on C2 of the product come from?', es: '¿De dónde viene el fosfato del C2 del producto?' },
      options: [
        { correct: false, text: { en: 'It slides directly from C3 of the same molecule', es: 'Se desplaza directamente desde el C3 de la misma molécula' } },
        { correct: false, text: { en: 'From a free phosphate ion in the solution', es: 'De un ion fosfato libre en la solución' } },
        { correct: true, text: { en: 'From His11, which was already phosphorylated', es: 'De His11, que ya estaba fosforilada' } },
      ],
      explanation: {
        en: 'The enzyme gives its own phosphate first and only then takes the one on C3, which will go to the next substrate.',
        es: 'La enzima entrega primero su propio fosfato y sólo después toma el del C3, que irá al siguiente sustrato.',
      },
    },
    {
      question: { en: 'Why are small amounts of 2,3-bisphosphoglycerate needed?', es: '¿Por qué se necesitan pequeñas cantidades de 2,3-bisfosfoglicerato?' },
      options: [
        { correct: true, text: { en: 'To rephosphorylate the enzyme when it loses its phosphate', es: 'Para volver a fosforilar la enzima cuando pierde su fosfato' } },
        { correct: false, text: { en: 'To supply the energy that drives an unfavourable oxidation', es: 'Para aportar la energía de una oxidación desfavorable' } },
        { correct: false, text: { en: 'To carry electrons from the substrate to NAD⁺', es: 'Para llevar electrones del sustrato al NAD⁺' } },
      ],
      explanation: {
        en: 'It is the intermediate of the reaction. If it dissociates, a dephosphorylated and inactive enzyme remains.',
        es: 'Es el intermediario de la reacción. Si se disocia, queda una enzima sin fosfato e inactiva.',
      },
    },
    {
      question: { en: 'What does Glu89 do during the cycle?', es: '¿Qué hace Glu89 durante el ciclo?' },
      options: [
        { correct: false, text: { en: 'It forms a covalent bond with the phosphate', es: 'Forma un enlace covalente con el fosfato' } },
        { correct: true, text: { en: 'It takes a proton from O2 and later gives it to O3', es: 'Toma un protón del O2 y después se lo entrega al O3' } },
        { correct: false, text: { en: 'It reduces the carboxylate of the substrate', es: 'Reduce el carboxilato del sustrato' } },
      ],
      explanation: {
        en: 'It is a general base in the first transfer and a general acid in the second.',
        es: 'Es base general en la primera transferencia y ácido general en la segunda.',
      },
    },
  ],
  mechanism,
};
