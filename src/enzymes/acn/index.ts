import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { acn as mechanism } from './mechanism';

/** Perfil cualitativo: el isocitrato queda algo por encima del citrato. */
const curve = profileCurve([
  [0.0, 0.0],
  [0.1, 0.0],
  [0.31, 0.75],
  [0.4, 0.35],
  [0.55, 0.45],
  [0.7, 0.35],
  [0.88, 0.85],
  [1.0, 0.18],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const aconitase: ReactionModule = {
  key: 'acn',
  category: 'tca',
  tabLabel: { en: 'Aconitase', es: 'Aconitasa' },
  title: {
    en: 'Aconitase',
    es: 'Aconitasa',
  },
  equation: {
    en: 'citrate &nbsp;⇌&nbsp; cis-aconitate + H₂O &nbsp;⇌&nbsp; (2R,3S)-isocitrate &nbsp;·&nbsp; EC 4.2.1.3',
    es: 'citrato &nbsp;⇌&nbsp; cis-aconitato + H₂O &nbsp;⇌&nbsp; (2R,3S)-isocitrato &nbsp;·&nbsp; EC 4.2.1.3',
  },
  summary: {
    en: 'Second step of the Krebs cycle: the hydroxyl of citrate moves to the neighbouring carbon through cis-aconitate.',
    es: 'Segundo paso del ciclo de Krebs: el hidroxilo del citrato pasa al carbono vecino a través del cis-aconitato.',
  },
  steps: [
    step(0, 0,
      { en: 'Citrate in the active site', es: 'Citrato en el sitio activo' },
      {
        en: 'An iron of the [4Fe–4S] cluster holds the hydroxyl and one carboxylate of citrate. Ser642 sits next to a hydrogen of the arm that came from oxaloacetate.',
        es: 'Un hierro del centro [4Fe–4S] sujeta el hidroxilo y un carboxilato del citrato. Ser642 queda junto a un hidrógeno del brazo que venía del oxalacetato.',
      }),
    step(0.1, 0,
      { en: 'Dehydration', es: 'Deshidratación' },
      {
        en: 'The alkoxide of Ser642 takes the pro-R hydrogen, a C=C double bond forms and the hydroxyl leaves as water, taking a proton from His101.',
        es: 'El alcóxido de Ser642 toma el hidrógeno pro-R, se forma un doble enlace C=C y el hidroxilo sale como agua, tomando un protón de His101.',
      }, true),
    step(0.4, 1,
      { en: 'cis-Aconitate', es: 'cis-Aconitato' },
      {
        en: 'The intermediate has two carboxylates on the same side of the double bond. The water is still on the iron.',
        es: 'El intermediario tiene dos carboxilatos al mismo lado del doble enlace. El agua sigue sobre el hierro.',
      }),
    step(0.55, 2,
      { en: 'The flip', es: 'El volteo' },
      {
        en: 'cis-Aconitate turns 180°, so the two carbons of the double bond swap places. The water is replaced by another one.',
        es: 'El cis-aconitato gira 180°, de modo que los dos carbonos del doble enlace cambian de lugar. El agua se reemplaza por otra.',
      }),
    step(0.72, 2,
      { en: 'Rehydration', es: 'Rehidratación' },
      {
        en: 'His101 takes a proton from the new water, whose oxygen adds to one carbon, while Ser642 gives the other carbon the same proton it took before.',
        es: 'His101 toma un protón del agua nueva, cuyo oxígeno se adiciona a un carbono, mientras Ser642 entrega al otro el mismo protón que había tomado.',
      }, true),
    step(1, 3,
      { en: '(2R,3S)-Isocitrate', es: '(2R,3S)-Isocitrato' },
      {
        en: 'The hydroxyl is now on a secondary carbon, which can be oxidised in the next step. Ser642 and His101 are ready again.',
        es: 'El hidroxilo queda ahora en un carbono secundario, que se puede oxidar en el paso siguiente. Ser642 e His101 quedan listas otra vez.',
      }),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.31, label: { en: 'dehydration', es: 'deshidratación' } },
      { x: 0.88, label: { en: 'rehydration', es: 'rehidratación' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'Now the molecule can be oxidised', es: 'Ahora la molécula se puede oxidar' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'In the full scheme, cis-aconitate appears already flipped in the second drawing. The label Fe₄S₄ stands for the iron–sulfur cluster.',
      es: 'En el esquema completo, el cis-aconitato aparece ya dado vuelta en el segundo dibujo. La etiqueta Fe₄S₄ representa el centro hierro–azufre.',
    },
    {
      en: 'M-CSA presents this as a proposal with limited evidence. Its residue numbers follow UniProt (Ser669, His128, Asp127); here the classic ones are used (Ser642, His101, Asp100).',
      es: 'M-CSA presenta esto como una propuesta con evidencia limitada. Sus números de residuo siguen UniProt (Ser669, His128, Asp127); aquí se usan los clásicos (Ser642, His101, Asp100).',
    },
    {
      en: 'Not drawn: the bonds to the iron, Asp165 and the arginines that hold the substrate.',
      es: 'No se dibujan los enlaces con el hierro, Asp165 ni las argininas que sujetan el sustrato.',
    },
    {
      en: 'At equilibrium there is much more citrate than isocitrate. The reaction advances because the next enzyme keeps removing isocitrate. The energy diagram is qualitative.',
      es: 'En el equilibrio hay mucho más citrato que isocitrato. La reacción avanza porque la enzima siguiente retira continuamente el isocitrato. El diagrama de energía es cualitativo.',
    },
    {
      en: 'A form of the protein that has lost its cluster works as a regulator of iron metabolism in the cytosol, binding to messenger RNA.',
      es: 'En el citosol, una forma de la proteína que ha perdido su centro hierro–azufre regula el metabolismo del hierro uniéndose al ARN mensajero.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 552: aconitate hydratase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/552' },
    { label: 'Lloyd et al. (1999), Protein Science: S642A mutant of aconitase and the 180° flip', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2144235' },
  ],
  quiz: [
    {
      question: { en: 'What is the intermediate between citrate and isocitrate?', es: '¿Cuál es el intermediario entre el citrato y el isocitrato?' },
      options: [
        { correct: false, text: { en: 'Oxaloacetate', es: 'Oxalacetato' } },
        { correct: false, text: { en: 'α-Ketoglutarate', es: 'α-Cetoglutarato' } },
        { correct: true, text: { en: 'cis-Aconitate', es: 'cis-Aconitato' } },
      ],
      explanation: {
        en: 'Citrate loses water to give cis-aconitate, which takes up water again in the other direction.',
        es: 'El citrato pierde agua y da cis-aconitato, que vuelve a captar agua en el otro sentido.',
      },
    },
    {
      question: { en: 'What is the role of the iron–sulfur cluster here?', es: '¿Qué papel tiene aquí el centro hierro–azufre?' },
      options: [
        { correct: true, text: { en: 'It binds the substrate and water, without redox chemistry', es: 'Sujeta el sustrato y el agua, sin química redox' } },
        { correct: false, text: { en: 'It transfers electrons to NAD⁺', es: 'Transfiere electrones al NAD⁺' } },
        { correct: false, text: { en: 'It transfers a phosphate group', es: 'Transfiere un grupo fosfato' } },
      ],
      explanation: {
        en: 'No atom changes its oxidation state overall: one iron acts as a Lewis acid.',
        es: 'No hay oxidación ni reducción netas: un hierro actúa como ácido de Lewis.',
      },
    },
    {
      question: { en: 'Why is it useful to move the hydroxyl?', es: '¿Para qué sirve cambiar de lugar el hidroxilo?' },
      options: [
        { correct: false, text: { en: 'To make one ATP', es: 'Para formar un ATP' } },
        { correct: true, text: { en: 'A secondary alcohol can be oxidised, a tertiary one cannot', es: 'Un alcohol secundario se puede oxidar y uno terciario no' } },
        { correct: false, text: { en: 'To release CoA', es: 'Para liberar la CoA' } },
      ],
      explanation: {
        en: 'The carbon of a tertiary alcohol has no hydrogen to give away.',
        es: 'El carbono de un alcohol terciario no tiene hidrógeno que entregar.',
      },
    },
  ],
  mechanism,
};
