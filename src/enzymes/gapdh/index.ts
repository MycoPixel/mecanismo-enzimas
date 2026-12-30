import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { gapdh as mechanism } from './mechanism';

/**
 * Perfil cualitativo, no son energías medidas. El tioéster queda abajo porque
 * ahí se guarda la energía de la oxidación; el producto, algo sobre el reactivo.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.1, 0.5],
  [0.18, 0.15],
  [0.32, 0.8],
  [0.45, -0.35],
  [0.56, -0.35],
  [0.67, 0.45],
  [0.76, 0.1],
  [0.86, 0.45],
  [1.0, 0.2],
]);

/** Un paso que muestra el dibujo `d` trazando sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = true) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const glyceraldehyde3PhosphateDehydrogenase: ReactionModule = {
  key: 'gapdh',
  category: 'glycolysis',
  tabLabel: { en: 'GAPDH', es: 'GAPDH' },
  title: {
    en: 'Glyceraldehyde 3-phosphate dehydrogenase (GAPDH)',
    es: 'Gliceraldehído 3-fosfato deshidrogenasa (GAPDH)',
  },
  equation: {
    en: 'G3P + NAD⁺ + P<sub>i</sub> &nbsp;⇌&nbsp; 1,3-bisphosphoglycerate + NADH + H⁺ &nbsp;·&nbsp; EC 1.2.1.12',
    es: 'G3P + NAD⁺ + P<sub>i</sub> &nbsp;⇌&nbsp; 1,3-bisfosfoglicerato + NADH + H⁺ &nbsp;·&nbsp; EC 1.2.1.12',
  },
  summary: {
    en: 'Step 6 of glycolysis: a cysteine holds the substrate as a thioester while NAD⁺ oxidises it and phosphate releases it.',
    es: 'Paso 6 de la glucólisis: una cisteína retiene el sustrato como tioéster mientras el NAD⁺ lo oxida y el fosfato lo libera.',
  },
  steps: [
    step(0, 0,
      { en: 'Enzyme–NAD⁺–substrate complex', es: 'Complejo enzima-NAD⁺-sustrato' },
      {
        en: 'G3P binds with NAD⁺ already in place. Cys149 is a thiolate and His176 is protonated: they form an ion pair. Only the nicotinamide ring of NAD⁺ is drawn; ADPR is the rest of the coenzyme. Numbering is that of rabbit muscle (Cys152 and His179 in the human enzyme).',
        es: 'El G3P se une con el NAD⁺ ya en su sitio. Cys149 está como tiolato e His176 protonada: forman un par iónico. Del NAD⁺ sólo se dibuja el anillo de nicotinamida; ADPR es el resto de la coenzima. La numeración es la de músculo de conejo (Cys152 e His179 en la humana).',
      }, false),
    step(0.1, 0,
      { en: 'Cys149 attacks the aldehyde', es: 'Cys149 ataca el aldehído' },
      {
        en: 'The thiolate adds to C1 and the oxygen takes a proton from His176. The result is a thiohemiacetal, covalently bound to the enzyme.',
        es: 'El tiolato se adiciona al C1 y el oxígeno toma un protón de His176. Se forma un tiohemiacetal, unido covalentemente a la enzima.',
      }),
    step(0.24, 1,
      { en: 'Oxidation: hydride to NAD⁺', es: 'Oxidación: hidruro al NAD⁺' },
      {
        en: 'His176 removes the proton from the hydroxyl while the hydrogen on C1 leaves with its two electrons to C4 of the nicotinamide (B face, pro-S). C1 is oxidised and NAD⁺ is reduced to NADH.',
        es: 'His176 retira el protón del hidroxilo mientras el hidrógeno del C1 se va con sus dos electrones al C4 de la nicotinamida (cara B, pro-S). El C1 se oxida y el NAD⁺ se reduce a NADH.',
      }),
    step(0.42, 2,
      { en: 'Thioester; NADH is exchanged', es: 'Tioéster; se cambia el NADH' },
      {
        en: 'What remains is a thioester, an energy-rich intermediate that keeps the energy of the oxidation. NADH leaves and a new NAD⁺ takes its place.',
        es: 'Queda un tioéster, un intermediario rico en energía que conserva la energía de la oxidación. El NADH sale y un NAD⁺ nuevo ocupa su lugar.',
      }, false),
    step(0.56, 3,
      { en: 'Phosphate attacks the thioester', es: 'El fosfato ataca el tioéster' },
      {
        en: 'Inorganic phosphate adds to the carbonyl carbon and gives a tetrahedral intermediate. This is a phosphorolysis: phosphate, not water, breaks the thioester.',
        es: 'El fosfato inorgánico se adiciona al carbono carbonílico y da un intermediario tetraédrico. Es una fosforólisis: rompe el tioéster el fosfato y no el agua.',
      }),
    step(0.74, 4,
      { en: 'Cys149 leaves', es: 'Sale Cys149' },
      {
        en: 'The oxyanion re-forms the C=O and expels the thiolate, which pairs again with the protonated His176.',
        es: 'El oxianión rehace el C=O y expulsa al tiolato, que vuelve a formar pareja con His176 protonada.',
      }),
    step(1, 5,
      { en: '1,3-Bisphosphoglycerate is released', es: 'Se libera el 1,3-bisfosfoglicerato' },
      {
        en: 'The product is an acyl phosphate. In the next step of glycolysis its phosphate is passed to ADP, giving ATP.',
        es: 'El producto es un acil fosfato. En el paso siguiente de la glucólisis su fosfato pasa al ADP y se obtiene ATP.',
      }, false),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.32, label: { en: 'hydride', es: 'hidruro' } },
      { x: 0.505, label: { en: 'thioester', es: 'tioéster' }, below: true },
      { x: 0.67, label: { en: 'phosphorolysis', es: 'fosforólisis' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: {
      en: 'The enzyme is back to its starting state: it is a catalyst',
      es: 'La enzima vuelve a su estado inicial: es un catalizador',
    },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The thiohemiacetal, hydride transfer, thioester and phosphorolysis sequence is the accepted outline. The finer details are still studied: for instance, it has been proposed that the C3 phosphate of the substrate changes binding site before phosphorolysis.',
      es: 'La secuencia tiohemiacetal, transferencia de hidruro, tioéster y fosforólisis es el esquema aceptado. Los detalles finos se siguen estudiando: por ejemplo, se ha propuesto que el fosfato en C3 del sustrato cambia de sitio de unión antes de la fosforólisis.',
    },
    {
      en: 'Protonation states of phosphate are simplified; at physiological pH the acyl phosphate of the product is deprotonated. The residues that stabilise the oxyanions and bind the phosphates are not drawn. The energy diagram is qualitative.',
      es: 'Los estados de protonación del fosfato están simplificados; a pH fisiológico el acil fosfato del producto está desprotonado. No se dibujan los residuos que estabilizan los oxianiones ni los que fijan los fosfatos. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 911: glyceraldehyde-3-phosphate dehydrogenase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/911' },
    { label: 'J. Alzheimers Dis. (2010) 20:369, figure 4: GAPDH reaction', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2922983/figure/F4' },
    { label: 'Zhang et al. (2021). Biomolecules 11:1565', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8615399' },
  ],
  quiz: [
    {
      question: { en: 'Which species does NAD⁺ receive from the substrate?', es: '¿Qué recibe el NAD⁺ desde el sustrato?' },
      options: [
        { correct: false, text: { en: 'A proton from the hydroxyl group', es: 'Un protón del grupo hidroxilo' } },
        { correct: false, text: { en: 'A phosphate group', es: 'Un grupo fosfato' } },
        { correct: true, text: { en: 'A hydride from C1', es: 'Un hidruro desde el C1' } },
      ],
      explanation: {
        en: 'The C1 hydrogen moves with two electrons to C4 of the nicotinamide. The hydroxyl proton goes to His176.',
        es: 'El hidrógeno del C1 pasa con dos electrones al C4 de la nicotinamida. El protón del hidroxilo lo toma His176.',
      },
    },
    {
      question: { en: 'Why does it matter that a thioester is formed?', es: '¿Por qué importa que se forme un tioéster?' },
      options: [
        { correct: true, text: { en: 'It keeps the energy of the oxidation to build an acyl phosphate', es: 'Conserva la energía de la oxidación para formar un acil fosfato' } },
        { correct: false, text: { en: 'It inactivates the enzyme until insulin arrives', es: 'Inactiva la enzima hasta que llega insulina' } },
        { correct: false, text: { en: 'It allows water to hydrolyse the product faster', es: 'Permite que el agua hidrolice el producto más rápido' } },
      ],
      explanation: {
        en: 'Had the aldehyde been oxidised directly to the carboxylate, that energy would have been lost as heat.',
        es: 'Si el aldehído se oxidara directamente a carboxilato, esa energía se perdería como calor.',
      },
    },
    {
      question: {
        en: 'Arsenate can take the place of phosphate. What is the consequence?',
        es: 'El arseniato puede ocupar el lugar del fosfato. ¿Qué consecuencia tiene?',
      },
      options: [
        { correct: false, text: { en: 'The enzyme can no longer oxidise G3P', es: 'La enzima ya no puede oxidar el G3P' } },
        { correct: true, text: { en: 'The acyl arsenate hydrolyses on its own, and the ATP of the next step is lost', es: 'El acil arseniato se hidroliza solo y se pierde el ATP del paso siguiente' } },
        { correct: false, text: { en: 'Twice as much ATP is made', es: 'Se forma el doble de ATP' } },
      ],
      explanation: {
        en: 'The oxidation still takes place, but 3-phosphoglycerate is obtained without passing through 1,3-bisphosphoglycerate.',
        es: 'La oxidación sigue ocurriendo, pero se llega a 3-fosfoglicerato sin pasar por el 1,3-bisfosfoglicerato.',
      },
    },
  ],
  mechanism,
};
