import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { tim as mechanism } from './mechanism';

/**
 * Perfil cualitativo: ordena intermediarios y barreras, no son energías medidas.
 * El producto queda más arriba porque el equilibrio favorece a la DHAP.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.22, 0.85],
  [0.32, 0.45],
  [0.42, 0.6],
  [0.52, 0.35],
  [0.62, 0.6],
  [0.72, 0.45],
  [0.84, 0.9],
  [1.0, 0.3],
]);

/** Un paso que muestra el dibujo `d` trazando sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = true) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const triosephosphateIsomerase: ReactionModule = {
  key: 'tim',
  category: 'glycolysis',
  tabLabel: { en: 'Triose phosphate isomerase', es: 'Triosa fosfato isomerasa' },
  title: {
    en: 'Triose phosphate isomerase (TIM)',
    es: 'Triosa fosfato isomerasa (TIM)',
  },
  equation: {
    en: 'DHAP &nbsp;⇌&nbsp; D-glyceraldehyde 3-phosphate &nbsp;·&nbsp; EC 5.3.1.1',
    es: 'DHAP &nbsp;⇌&nbsp; D-gliceraldehído 3-fosfato &nbsp;·&nbsp; EC 5.3.1.1',
  },
  summary: {
    en: 'Step 5 of glycolysis: a ketose becomes an aldose by moving one proton through an enediol intermediate.',
    es: 'Paso 5 de la glucólisis: una cetosa pasa a aldosa moviendo un protón a través de un intermediario enediol.',
  },
  steps: [
    step(0, 0,
      { en: 'Enzyme–substrate complex', es: 'Complejo enzima-sustrato' },
      {
        en: 'DHAP binds and a flexible loop of the protein closes over it. Glu165 (a carboxylate) sits next to C1; His95 (neutral) and Lys13 (protonated) sit next to the carbonyl oxygen. Numbering is that of the chicken muscle enzyme.',
        es: 'La DHAP se une y un bucle flexible de la proteína se cierra sobre ella. Glu165 (carboxilato) queda junto al C1; His95 (neutra) y Lys13 (protonada), junto al oxígeno carbonílico. La numeración es la de la enzima de músculo de pollo.',
      }, false),
    step(0.12, 0,
      { en: 'Glu165 removes a proton from C1', es: 'Glu165 quita un protón del C1' },
      {
        en: 'Glu165 takes the pro-R hydrogen of C1. The electrons form the C1=C2 bond and the carbonyl π pair moves to oxygen, giving a cis-enediolate. His95 and Lys13 stabilise its negative charge.',
        es: 'Glu165 toma el hidrógeno pro-R del C1. Los electrones forman el enlace C1=C2 y el par π del carbonilo pasa al oxígeno: se obtiene un cis-enediolato. His95 y Lys13 estabilizan su carga negativa.',
      }),
    step(0.32, 1,
      { en: 'His95 protonates O2', es: 'His95 protona el O2' },
      {
        en: 'The neutral imidazole of His95 gives its proton to O2. The result is an enediol and, unusually, an imidazolate.',
        es: 'El imidazol neutro de His95 entrega su protón al O2. Quedan un enediol y, cosa poco común, un imidazolato.',
      }),
    step(0.52, 2,
      { en: 'The imidazolate takes the proton from O1', es: 'El imidazolato retira el protón del O1' },
      {
        en: 'His95 now removes the proton from the hydroxyl on C1. The negative charge moves to O1 and His95 is neutral again.',
        es: 'His95 retira ahora el protón del hidroxilo del C1. La carga negativa pasa al O1 y His95 vuelve a ser neutra.',
      }),
    step(0.72, 3,
      { en: 'Glu165 delivers the proton to C2', es: 'Glu165 entrega el protón al C2' },
      {
        en: 'The O1 lone pair forms the aldehyde C=O and the C1=C2 π pair takes the proton from Glu165. It arrives on the face that gives the D configuration.',
        es: 'El par libre del O1 forma el C=O del aldehído y el par π C1=C2 toma el protón de Glu165. Llega por la cara que da la configuración D.',
      }),
    step(1, 4,
      { en: 'G3P leaves; enzyme regenerated', es: 'Sale el G3P y la enzima se regenera' },
      {
        en: 'D-glyceraldehyde 3-phosphate is released. Glu165 is a carboxylate and His95 is neutral again, as at the start.',
        es: 'Se libera D-gliceraldehído 3-fosfato. Glu165 vuelve a ser carboxilato y His95 neutra, como al inicio.',
      }, false),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.32, label: { en: 'enediolate', es: 'enediolato' }, below: true },
      { x: 0.52, label: { en: 'enediol', es: 'enediol' }, below: true },
      { x: 0.72, label: { en: 'enediolate', es: 'enediolato' }, below: true },
    ],
  },
  speed: () => 0.35,
  badge: (t) => ({
    text: {
      en: 'The enzyme is back to its starting state: it is a catalyst',
      es: 'La enzima vuelve a su estado inicial: es un catalizador',
    },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'The drawing follows the classical mechanism, with His95 shuttling the proton between the two oxygens. In the alternative “criss-cross” route Glu165 performs all the transfers, and experiments indicate that the classical route is not the only one. A proposal in which Lys13 acts as an acid has also been made.',
      es: 'El dibujo sigue el mecanismo clásico, con His95 llevando el protón entre los dos oxígenos. En la vía alternativa «criss-cross» Glu165 hace todas las transferencias, y los experimentos indican que la vía clásica no es la única. También se ha propuesto que Lys13 actúe como ácido.',
    },
    {
      en: 'Asn11 and the backbone NH groups that bind the phosphate are not drawn. Holding the phosphate in place also prevents its elimination, which would give methylglyoxal, a toxic by-product. The energy diagram is qualitative.',
      es: 'No se dibujan Asn11 ni los NH del esqueleto que sujetan el fosfato. Sujetarlo además evita que se elimine, lo que daría metilglioxal, un subproducto tóxico. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 324: triosephosphate isomerase', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/324' },
    { label: 'Wierenga et al. (2010). Triosephosphate isomerase: a highly evolved biocatalyst. Cell. Mol. Life Sci. 67:3961', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11115733' },
  ],
  quiz: [
    {
      question: { en: 'What does Glu165 do in the reaction?', es: '¿Qué hace Glu165 en la reacción?' },
      options: [
        { correct: false, text: { en: 'It forms a Schiff base with the carbonyl group', es: 'Forma una base de Schiff con el grupo carbonilo' } },
        { correct: true, text: { en: 'It takes a proton from C1 and delivers it to C2', es: 'Toma un protón del C1 y lo entrega en el C2' } },
        { correct: false, text: { en: 'It transfers a hydride to NAD⁺', es: 'Transfiere un hidruro al NAD⁺' } },
      ],
      explanation: {
        en: 'It is a general base in the first transfer and a general acid in the last one. TIM needs no coenzyme.',
        es: 'Es base general en la primera transferencia y ácido general en la última. La TIM no necesita coenzimas.',
      },
    },
    {
      question: {
        en: 'At equilibrium DHAP clearly predominates. Why does glycolysis still go on towards G3P?',
        es: 'En el equilibrio predomina claramente la DHAP. ¿Por qué la glucólisis igual avanza hacia G3P?',
      },
      options: [
        { correct: false, text: { en: 'TIM shifts the equilibrium towards G3P', es: 'La TIM desplaza el equilibrio hacia el G3P' } },
        { correct: false, text: { en: 'TIM uses ATP to push the reaction', es: 'La TIM usa ATP para empujar la reacción' } },
        { correct: true, text: { en: 'The next enzyme keeps consuming G3P', es: 'La enzima siguiente consume continuamente el G3P' } },
      ],
      explanation: {
        en: 'A catalyst does not change the equilibrium. Glyceraldehyde-3-phosphate dehydrogenase removes G3P, so more DHAP is converted.',
        es: 'Un catalizador no cambia el equilibrio. La gliceraldehído-3-fosfato deshidrogenasa retira el G3P y así se sigue convirtiendo DHAP.',
      },
    },
    {
      question: {
        en: 'TIM is often called a “catalytically perfect” enzyme. What does that mean?',
        es: 'Se suele llamar a la TIM una enzima «catalíticamente perfecta». ¿Qué quiere decir?',
      },
      options: [
        { correct: true, text: { en: 'Its rate with G3P is close to the limit set by diffusion', es: 'Su velocidad con G3P está cerca del límite que impone la difusión' } },
        { correct: false, text: { en: 'It never releases any product other than the right one, at any condition', es: 'Nunca forma otro producto, en ninguna condición' } },
        { correct: false, text: { en: 'It lowers the activation energy to zero', es: 'Reduce a cero la energía de activación' } },
      ],
      explanation: {
        en: 'k(cat)/K(M) for G3P approaches the rate at which enzyme and substrate can meet in water, so improving the chemical steps would hardly speed it up.',
        es: 'La k(cat)/K(M) para G3P se acerca a la velocidad con que enzima y sustrato se encuentran en agua: mejorar los pasos químicos casi no la aceleraría.',
      },
    },
  ],
  mechanism,
};
