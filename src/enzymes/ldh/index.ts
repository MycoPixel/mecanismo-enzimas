import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { ldh as mechanism } from './mechanism';

/**
 * Perfil cualitativo: una sola barrera y productos claramente por debajo de
 * los reactivos. La cima cae donde se detiene el dibujo del estado de
 * transición.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.22, 0.0],
  [0.8, 0.75],
  [1.0, -0.7],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const lactateDehydrogenase: ReactionModule = {
  key: 'ldh',
  category: 'fermentation',
  tabLabel: { en: 'Lactate dehydrogenase', es: 'Lactato deshidrogenasa' },
  title: {
    en: 'Lactate dehydrogenase (LDH)',
    es: 'Lactato deshidrogenasa (LDH)',
  },
  equation: {
    en: 'pyruvate + NADH + H⁺ &nbsp;⇌&nbsp; L-lactate + NAD⁺ &nbsp;·&nbsp; EC 1.1.1.27',
    es: 'piruvato + NADH + H⁺ &nbsp;⇌&nbsp; L-lactato + NAD⁺ &nbsp;·&nbsp; EC 1.1.1.27',
  },
  summary: {
    en: 'Lactic fermentation: pyruvate is reduced to lactate and NADH goes back to NAD⁺.',
    es: 'Fermentación láctica: el piruvato se reduce a lactato y el NADH vuelve a ser NAD⁺.',
  },
  steps: [
    step(0, 0,
      { en: 'Pyruvate and NADH in the active site', es: 'Piruvato y NADH en el sitio activo' },
      {
        en: 'NADH binds first, then pyruvate. Arg171 holds the carboxylate, and the protonated His195, paired with Asp168, sits next to the carbonyl oxygen.',
        es: 'Primero se une el NADH y después el piruvato. Arg171 sujeta el carboxilato, y la His195 protonada, en pareja con Asp168, queda junto al oxígeno del carbonilo.',
      }),
    step(0.2, 0,
      { en: 'Hydride and proton move to pyruvate', es: 'El hidruro y el protón pasan al piruvato' },
      {
        en: 'The nitrogen lone pair pushes the pro-R hydrogen of C4 as a hydride onto the carbonyl carbon. The C=O electrons move to oxygen, which takes the proton from His195.',
        es: 'El par libre del nitrógeno empuja el hidrógeno pro-R del C4, como hidruro, al carbono del carbonilo. Los electrones del C=O pasan al oxígeno, que toma el protón de His195.',
      }, true),
    step(0.5, 1,
      { en: 'Transition state', es: 'Estado de transición' },
      {
        en: 'The hydride is shared between C4 of the ring and C2 of pyruvate, while the proton is shared between the oxygen and His195.',
        es: 'El hidruro está compartido entre el C4 del anillo y el C2 del piruvato, y el protón entre el oxígeno y His195.',
      }),
    step(1, 2,
      { en: 'L-lactate and NAD⁺', es: 'L-lactato y NAD⁺' },
      {
        en: 'The products are (S)-lactate, that is L-lactate, and NAD⁺, with the ring aromatic again. Lactate leaves first; releasing the coenzyme is the slowest part of the cycle.',
        es: 'Los productos son (S)-lactato, es decir L-lactato, y NAD⁺, con el anillo otra vez aromático. Primero sale el lactato; la liberación de la coenzima es lo más lento del ciclo.',
      }),
  ],
  energy: {
    curve,
    peaks: [{ x: 0.8, label: { en: 'hydride transfer', es: 'transferencia de hidruro' } }],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'NAD⁺ is regenerated, so glycolysis can go on', es: 'Se regenera el NAD⁺ y la glucólisis puede continuar' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'Hydride and proton transfer are drawn as one step. M-CSA considers a stepwise reaction likely, but whether it is concerted is still debated.',
      es: 'Las transferencias del hidruro y del protón se dibujan en un solo paso. M-CSA considera probable que ocurra por etapas, pero todavía se discute si es concertada.',
    },
    {
      en: 'Before reacting, a loop of the protein closes over the active site. It brings in Arg109, not drawn, which helps to polarise the carbonyl, and leaves water out.',
      es: 'Antes de reaccionar, un bucle de la proteína se cierra sobre el sitio activo. Con él llega Arg109, que no se dibuja y ayuda a polarizar el carbonilo, y queda fuera el agua.',
    },
    {
      en: 'Numbering is the classic one for lactate dehydrogenases. In the UniProt entry for human LDHA, His195, Arg171 and Arg109 are His193, Arg169 and Arg106. The energy diagram is qualitative.',
      es: 'La numeración es la clásica de las lactato deshidrogenasas. En la ficha UniProt de la LDHA humana, His195, Arg171 y Arg109 son His193, Arg169 y Arg106. El diagrama de energía es cualitativo.',
    },
    {
      en: 'The reaction is reversible: the liver uses it the other way round to turn lactate from muscle back into pyruvate.',
      es: 'La reacción es reversible: el hígado la usa en sentido contrario para convertir el lactato del músculo otra vez en piruvato.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 584: L-lactate dehydrogenase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/584' },
    { label: 'Nie et al. (2016), Biochemistry 55:3803 (active site and loop closure)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5235360' },
    { label: 'A-side stereospecificity of hydride transfer in LDH (abstract)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1185589' },
    { label: 'UniProt P00338: human L-lactate dehydrogenase A', url: 'https://www.uniprot.org/uniprotkb/P00338' },
  ],
  quiz: [
    {
      question: { en: 'Why does a working muscle without oxygen make lactate?', es: '¿Por qué un músculo que trabaja sin oxígeno produce lactato?' },
      options: [
        { correct: false, text: { en: 'To obtain one extra ATP from pyruvate', es: 'Para obtener un ATP adicional a partir del piruvato' } },
        { correct: true, text: { en: 'To recover the NAD⁺ that glycolysis needs', es: 'Para recuperar el NAD⁺ que necesita la glucólisis' } },
        { correct: false, text: { en: 'To remove a carbon as CO₂', es: 'Para eliminar un carbono como CO₂' } },
      ],
      explanation: {
        en: 'Glyceraldehyde 3-phosphate dehydrogenase needs NAD⁺. Without a way to recover it, glycolysis would stop.',
        es: 'La gliceraldehído 3-fosfato deshidrogenasa necesita NAD⁺. Sin una forma de recuperarlo, la glucólisis se detendría.',
      },
    },
    {
      question: { en: 'Which residue gives a proton to the carbonyl oxygen?', es: '¿Qué residuo entrega un protón al oxígeno del carbonilo?' },
      options: [
        { correct: false, text: { en: 'Arg171', es: 'Arg171' } },
        { correct: false, text: { en: 'Asp168', es: 'Asp168' } },
        { correct: true, text: { en: 'His195', es: 'His195' } },
      ],
      explanation: {
        en: 'The protonated His195 acts as the general acid; in the reverse reaction it is the base.',
        es: 'La His195 protonada actúa como ácido general; en la reacción inversa es la base.',
      },
    },
    {
      question: { en: 'Which form of lactate does this enzyme produce?', es: '¿Qué forma del lactato produce esta enzima?' },
      options: [
        { correct: true, text: { en: 'L-lactate, the (S) enantiomer', es: 'L-lactato, el enantiómero (S)' } },
        { correct: false, text: { en: 'D-lactate, the (R) enantiomer', es: 'D-lactato, el enantiómero (R)' } },
        { correct: false, text: { en: 'A racemic mixture of both', es: 'Una mezcla racémica de ambos' } },
      ],
      explanation: {
        en: 'Both the hydride and pyruvate are held in a fixed position, so hydrogen reaches only one face of the carbonyl.',
        es: 'El hidruro y el piruvato quedan sujetos en una posición fija, así que el hidrógeno llega sólo a una cara del carbonilo.',
      },
    },
  ],
  mechanism,
};
