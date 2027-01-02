import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { cs as mechanism } from './mechanism';

/** Perfil cualitativo: la hidrólisis del tioéster es la que hace bajar la energía. */
const curve = profileCurve([
  [0.0, 0.0],
  [0.1, 0.0],
  [0.25, 0.7],
  [0.3, 0.45],
  [0.45, 0.75],
  [0.5, 0.15],
  [0.65, 0.5],
  [0.7, 0.3],
  [0.88, 0.4],
  [1.0, -0.8],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = true) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const citrateSynthase: ReactionModule = {
  key: 'cs',
  category: 'tca',
  tabLabel: { en: 'Citrate synthase', es: 'Citrato sintasa' },
  title: {
    en: 'Citrate synthase',
    es: 'Citrato sintasa',
  },
  equation: {
    en: 'oxaloacetate + acetyl-CoA + H₂O &nbsp;→&nbsp; citrate + CoA + H⁺ &nbsp;·&nbsp; EC 2.3.3.1',
    es: 'oxalacetato + acetil-CoA + H₂O &nbsp;→&nbsp; citrato + CoA + H⁺ &nbsp;·&nbsp; EC 2.3.3.1',
  },
  summary: {
    en: 'First step of the Krebs cycle: the two carbons of acetyl-CoA join oxaloacetate to give citrate.',
    es: 'Primer paso del ciclo de Krebs: los dos carbonos del acetil-CoA se unen al oxalacetato y forman citrato.',
  },
  steps: [
    step(0, 0,
      { en: 'Oxaloacetate and acetyl-CoA', es: 'Oxalacetato y acetil-CoA' },
      {
        en: 'Oxaloacetate binds first and the protein closes, forming the site for acetyl-CoA. His274 and His320 give hydrogen bonds to the two carbonyls. Numbering is that of the pig heart enzyme.',
        es: 'Primero se une el oxalacetato y la proteína se cierra, formando el sitio para el acetil-CoA. His274 e His320 forman puentes de hidrógeno con los dos carbonilos. La numeración es la de la enzima de corazón de cerdo.',
      }, false),
    step(0.1, 0,
      { en: 'Enolate formation', es: 'Formación del enolato' },
      {
        en: 'Asp375 takes a proton from the methyl group. The negative charge moves to the thioester oxygen, where the hydrogen bond of His274 stabilises it.',
        es: 'Asp375 toma un protón del metilo. La carga negativa pasa al oxígeno del tioéster, donde la estabiliza el puente de hidrógeno de His274.',
      }),
    step(0.3, 1,
      { en: 'Aldol condensation', es: 'Condensación aldólica' },
      {
        en: 'The enolate attacks the C2 carbonyl of oxaloacetate on its si face. His320 stabilises the charge that builds on that oxygen.',
        es: 'El enolato ataca el carbonilo C2 del oxalacetato por su cara si. His320 estabiliza la carga que aparece en ese oxígeno.',
      }),
    step(0.5, 2,
      { en: '(3S)-Citryl-CoA and water', es: '(3S)-Citril-CoA y agua' },
      {
        en: 'The alkoxide takes a proton from a water molecule, which attacks the thioester carbonyl.',
        es: 'El alcóxido toma un protón de una molécula de agua, que ataca el carbonilo del tioéster.',
      }),
    step(0.7, 3,
      { en: 'CoA leaves', es: 'Sale la CoA' },
      {
        en: 'The C=O forms again and CoA is expelled, taking the proton that Asp375 was holding.',
        es: 'Se vuelve a formar el C=O y sale la CoA, que toma el protón que tenía Asp375.',
      }),
    step(1, 4,
      { en: 'Citrate', es: 'Citrato' },
      {
        en: 'The products are citrate and CoA. The new carboxyl is drawn protonated; at cellular pH it loses that proton.',
        es: 'Los productos son citrato y CoA. El nuevo carboxilo se dibuja protonado; al pH celular pierde ese protón.',
      }, false),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.45, label: { en: 'C–C bond', es: 'enlace C–C' } },
      { x: 0.88, label: { en: 'hydrolysis', es: 'hidrólisis' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'The Krebs cycle has started', es: 'Comienza el ciclo de Krebs' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'Following M-CSA, His274 and His320 only form hydrogen bonds here. Many textbooks draw His320 transferring a proton to the oxaloacetate oxygen.',
      es: 'Siguiendo a M-CSA, aquí His274 e His320 sólo forman puentes de hidrógeno. Muchos libros dibujan a His320 transfiriendo un protón al oxígeno del oxalacetato.',
    },
    {
      en: 'The proton bookkeeping of the hydrolysis is the least settled part: Asp375 giving its proton to the sulfur of CoA is our reading of the proposal.',
      es: 'El recorrido de los protones en la hidrólisis es lo menos resuelto: que Asp375 entregue su protón al azufre de la CoA es nuestra lectura de la propuesta.',
    },
    {
      en: 'Hydrolysing the thioester releases a lot of energy and makes the reaction practically irreversible. The energy diagram is qualitative.',
      es: 'La hidrólisis del tioéster libera mucha energía y hace que la reacción sea prácticamente irreversible. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 78: citrate (Si)-synthase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/78' },
    { label: 'IUBMB, EC 2.3.3.1', url: 'https://iubmb.qmul.ac.uk/enzyme/EC2/3/3/1.html' },
  ],
  quiz: [
    {
      question: { en: 'Which atom of acetyl-CoA forms the new C–C bond?', es: '¿Qué átomo del acetil-CoA forma el nuevo enlace C–C?' },
      options: [
        { correct: false, text: { en: 'The carbonyl carbon', es: 'El carbono del carbonilo' } },
        { correct: false, text: { en: 'The sulfur', es: 'El azufre' } },
        { correct: true, text: { en: 'The methyl carbon, as an enolate', es: 'El carbono del metilo, como enolato' } },
      ],
      explanation: {
        en: 'Removing a proton from the methyl group turns it into a nucleophile.',
        es: 'Al quitar un protón del metilo, ese carbono se vuelve nucleófilo.',
      },
    },
    {
      question: { en: 'What makes the reaction practically irreversible?', es: '¿Qué hace que la reacción sea prácticamente irreversible?' },
      options: [
        { correct: true, text: { en: 'Hydrolysis of the thioester of citryl-CoA', es: 'La hidrólisis del tioéster del citril-CoA' } },
        { correct: false, text: { en: 'The release of CO₂', es: 'La salida de CO₂' } },
        { correct: false, text: { en: 'The use of one ATP', es: 'El gasto de un ATP' } },
      ],
      explanation: {
        en: 'No CO₂ is released and no ATP is used in this step.',
        es: 'En este paso no sale CO₂ ni se gasta ATP.',
      },
    },
    {
      question: { en: 'What does Asp375 do in the first step?', es: '¿Qué hace Asp375 en el primer paso?' },
      options: [
        { correct: false, text: { en: 'Attacks oxaloacetate', es: 'Ataca al oxalacetato' } },
        { correct: true, text: { en: 'Acts as a base and takes a proton', es: 'Actúa como base y toma un protón' } },
        { correct: false, text: { en: 'Gives a hydride', es: 'Entrega un hidruro' } },
      ],
      explanation: {
        en: 'It takes a proton from the methyl group of acetyl-CoA.',
        es: 'Toma un protón del metilo del acetil-CoA.',
      },
    },
  ],
  mechanism,
};
