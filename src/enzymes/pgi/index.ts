import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { pgi as mechanism } from './mechanism';

/**
 * Perfil cualitativo: apertura del anillo, transferencias de protón con los
 * enediolatos y cierre. Productos algo por encima del inicio.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.06, 0.0],
  [0.185, 0.6],
  [0.25, 0.3],
  [0.355, 0.9],
  [0.43, 0.6],
  [0.52, 0.68],
  [0.58, 0.6],
  [0.68, 0.85],
  [0.77, 0.2],
  [0.92, 0.65],
  [1.0, 0.1],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const phosphoglucoseIsomerase: ReactionModule = {
  key: 'pgi',
  category: 'glycolysis',
  tabLabel: { en: 'Phosphoglucose isomerase', es: 'Fosfoglucosa isomerasa' },
  title: {
    en: 'Phosphoglucose isomerase (PGI)',
    es: 'Fosfoglucosa isomerasa (PGI)',
  },
  equation: {
    en: 'α-D-glucose 6-phosphate &nbsp;⇌&nbsp; β-D-fructofuranose 6-phosphate &nbsp;·&nbsp; EC 5.3.1.9',
    es: 'α-D-glucosa 6-fosfato &nbsp;⇌&nbsp; β-D-fructofuranosa 6-fosfato &nbsp;·&nbsp; EC 5.3.1.9',
  },
  summary: {
    en: 'Step 2 of glycolysis: the ring opens, the carbonyl moves from C1 to C2 and a five-membered ring closes.',
    es: 'Paso 2 de la glucólisis: el anillo se abre, el carbonilo pasa del C1 al C2 y se cierra un anillo de cinco miembros.',
  },
  steps: [
    step(0, 0,
      { en: 'Glucose 6-phosphate in the active site', es: 'Glucosa 6-fosfato en el sitio activo' },
      {
        en: 'The enzyme binds the α ring form. His388 is protonated, Lys518 is neutral and Glu357 is a carboxylate. Numbering is that of the rabbit enzyme structures.',
        es: 'La enzima une la forma cíclica α. His388 está protonada, Lys518 está neutra y Glu357 es un carboxilato. La numeración es la de las estructuras de la enzima de conejo.',
      }),
    step(0.07, 0,
      { en: 'The ring opens', es: 'Se abre el anillo' },
      {
        en: 'Lys518 takes the proton of the C1 hydroxyl, the C1=O carbonyl forms and His388 protonates the ring oxygen as it leaves.',
        es: 'Lys518 toma el protón del hidroxilo del C1, se forma el carbonilo C1=O y His388 protona el oxígeno del anillo, que sale.',
      }, true),
    step(0.22, 1,
      { en: 'Glu357 removes the C2 proton', es: 'Glu357 quita el protón del C2' },
      {
        en: 'In the open aldehyde the C2 hydrogen is acidic. Glu357 takes it and a cis-enediolate forms.',
        es: 'En el aldehído abierto el hidrógeno del C2 es ácido. Glu357 lo toma y se forma un cis-enediolato.',
      }, true),
    step(0.4, 2,
      { en: 'A proton passes from O2 to O1', es: 'Un protón pasa del O2 al O1' },
      {
        en: 'A water molecule gives a proton to O1 and takes one from O2, so the negative charge moves to the C2 side.',
        es: 'Una molécula de agua entrega un protón al O1 y toma uno del O2, de modo que la carga negativa pasa al lado del C2.',
      }, true),
    step(0.56, 3,
      { en: 'Glu357 returns the proton to C1', es: 'Glu357 devuelve el protón al C1' },
      {
        en: 'The C2=O carbonyl forms and the double bond takes back, now on C1, the proton Glu357 was holding. The aldose has become a ketose.',
        es: 'Se forma el carbonilo C2=O y el doble enlace recupera, ahora en el C1, el protón que guardaba Glu357. La aldosa pasó a cetosa.',
      }, true),
    step(0.72, 4,
      { en: 'The five-membered ring closes', es: 'Se cierra el anillo de cinco miembros' },
      {
        en: 'The C5 oxygen attacks the C2 carbonyl. His388 takes back its proton and Lys518 gives one to the carbonyl oxygen.',
        es: 'El oxígeno del C5 ataca el carbonilo del C2. His388 recupera su protón y Lys518 entrega uno al oxígeno del carbonilo.',
      }, true),
    step(1, 5,
      { en: 'Fructose 6-phosphate', es: 'Fructosa 6-fosfato' },
      {
        en: 'β-D-Fructofuranose 6-phosphate leaves. The residues are as at the start, and phosphofructokinase will act on C1.',
        es: 'Sale la β-D-fructofuranosa 6-fosfato. Los residuos quedan como al inicio, y la fosfofructoquinasa actuará sobre el C1.',
      }),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.185, label: { en: 'opening', es: 'apertura' } },
      { x: 0.355, label: { en: 'isomerisation', es: 'isomerización' } },
      { x: 0.92, label: { en: 'closure', es: 'cierre' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'The carbonyl moved from C1 to C2, leaving C1 free to be phosphorylated', es: 'El carbonilo pasó del C1 al C2 y el C1 queda libre para fosforilarse' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The chemistry of the isomerisation is the same as in triose phosphate isomerase: a glutamate carries a proton between two neighbouring carbons through a cis-enediol(ate).',
      es: 'La química de la isomerización es la misma que en la triosa fosfato isomerasa: un glutamato lleva un protón entre dos carbonos vecinos pasando por un cis-enediol(ato).',
    },
    {
      en: 'The acid and base roles follow the proposals of M-CSA and of Lee and Jeffery (2005), which do not agree in every detail. The latter has Lys518 act through an ordered water molecule, drawn here as a direct transfer. Arg272, which stabilises the enediolate, is not drawn. The energy diagram is qualitative.',
      es: 'Las funciones de ácido y base siguen las propuestas de M-CSA y de Lee y Jeffery (2005), que no coinciden en todos los detalles. En la segunda, Lys518 actúa a través de una molécula de agua ordenada, que aquí se dibuja como transferencia directa. No se dibuja Arg272, que estabiliza el enediolato. El diagrama de energía es cualitativo.',
    },
    {
      en: 'The enzyme also interconverts the α and β forms of each of the two sugar phosphates.',
      es: 'La enzima además interconvierte las formas α y β de cada uno de los dos azúcares fosfato.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 842: glucose-6-phosphate isomerase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/842' },
    { label: 'Lee & Jeffery (2005). Protein Sci. 14:727', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2279277/' },
    { label: 'IUBMB: EC 5.3.1.9', url: 'https://iubmb.qmul.ac.uk/enzyme/EC5/3/1/9.html' },
  ],
  quiz: [
    {
      question: { en: 'Why does the ring have to open before isomerising?', es: '¿Por qué hay que abrir el anillo antes de isomerizar?' },
      options: [
        { correct: false, text: { en: 'So that the phosphate can move to C1', es: 'Para que el fosfato pueda pasar al C1' } },
        { correct: true, text: { en: 'Because the free carbonyl makes the C2 hydrogen acidic', es: 'Porque el carbonilo libre vuelve ácido el hidrógeno del C2' } },
        { correct: false, text: { en: 'So that NAD⁺ can oxidise C1', es: 'Para que el NAD⁺ pueda oxidar el C1' } },
      ],
      explanation: {
        en: 'With the C1=O carbonyl, removing the C2 proton gives a stabilised enediolate.',
        es: 'Con el carbonilo C1=O, al quitar el protón del C2 se obtiene un enediolato estabilizado.',
      },
    },
    {
      question: { en: 'What is the intermediate between the aldose and the ketose?', es: '¿Cuál es el intermediario entre la aldosa y la cetosa?' },
      options: [
        { correct: false, text: { en: 'A Schiff base with a lysine', es: 'Una base de Schiff con una lisina' } },
        { correct: false, text: { en: 'A carbocation on C2', es: 'Un carbocatión en el C2' } },
        { correct: true, text: { en: 'A cis-enediolate', es: 'Un cis-enediolato' } },
      ],
      explanation: {
        en: 'The C1=C2 double bond carries an oxygen on each carbon.',
        es: 'El doble enlace C1=C2 lleva un oxígeno en cada carbono.',
      },
    },
    {
      question: { en: 'Which form of fructose 6-phosphate comes out of this reaction?', es: '¿Qué forma de la fructosa 6-fosfato sale de esta reacción?' },
      options: [
        { correct: true, text: { en: 'β-D-fructofuranose 6-phosphate', es: 'β-D-fructofuranosa 6-fosfato' } },
        { correct: false, text: { en: 'α-D-fructopyranose 6-phosphate', es: 'α-D-fructopiranosa 6-fosfato' } },
        { correct: false, text: { en: 'L-fructose 6-phosphate', es: 'L-fructosa 6-fosfato' } },
      ],
      explanation: {
        en: 'Carbon 6 carries the phosphate, so the ring can only use the C5 oxygen, which gives five members.',
        es: 'El carbono 6 lleva el fosfato, así que el anillo usa el oxígeno del C5 y queda de cinco miembros.',
      },
    },
  ],
  mechanism,
};
