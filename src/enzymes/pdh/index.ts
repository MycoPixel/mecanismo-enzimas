import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { pdh as mechanism } from './mechanism';

/**
 * Perfil cualitativo: ordena intermediarios y barreras, no son energías
 * medidas. La gran bajada es la salida del CO₂.
 */
const curve = profileCurve([
  [0.0, 0.0],
  [0.08, 0.0],
  [0.19, 0.4],
  [0.22, 0.22],
  [0.33, 0.62],
  [0.36, 0.25],
  [0.49, 0.85],
  [0.52, -0.05],
  [0.65, 0.5],
  [0.68, 0.05],
  [0.79, 0.35],
  [0.82, -0.3],
  [0.91, -0.1],
  [1.0, -0.45],
]);

/** Un paso que muestra el dibujo `d` trazando sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = true) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const pyruvateDehydrogenase: ReactionModule = {
  key: 'pdh',
  category: 'pyruvate',
  tabLabel: { en: 'Pyruvate dehydrogenase (E1)', es: 'Piruvato deshidrogenasa (E1)' },
  title: {
    en: 'Pyruvate dehydrogenase (E1)',
    es: 'Piruvato deshidrogenasa (E1)',
  },
  equation: {
    en: 'pyruvate + lipoamide-E2 + H⁺ &nbsp;→&nbsp; S⁸-acetyldihydrolipoamide-E2 + CO₂ &nbsp;·&nbsp; EC 1.2.4.1',
    es: 'piruvato + lipoamida-E2 + H⁺ &nbsp;→&nbsp; S⁸-acetildihidrolipoamida-E2 + CO₂ &nbsp;·&nbsp; EC 1.2.4.1',
  },
  summary: {
    en: 'First part of the pyruvate dehydrogenase complex: thiamine diphosphate removes CO₂ from pyruvate and the acetyl group ends up on lipoamide.',
    es: 'Primera parte del complejo piruvato deshidrogenasa: la tiamina difosfato quita CO₂ al piruvato y el grupo acetilo queda en la lipoamida.',
  },
  steps: [
    step(0, 0,
      { en: 'Thiamine diphosphate and pyruvate', es: 'Tiamina difosfato y piruvato' },
      {
        en: 'Thiamine diphosphate (ThDP) is bound folded, so that the N4′ of its aminopyrimidine sits next to the C2–H of the thiazolium. Glu59 holds N1′ protonated, which favours the 4′-imino form. Numbering is that of the enzyme from Geobacillus stearothermophilus.',
        es: 'La tiamina difosfato (ThDP) está unida plegada, de modo que el N4′ de su aminopirimidina queda junto al C2–H del tiazolio. Glu59 mantiene protonado el N1′, lo que favorece la forma 4′-imino. La numeración es la de la enzima de Geobacillus stearothermophilus.',
      }, false),
    step(0.08, 0,
      { en: 'The ylide is formed', es: 'Se forma el iluro' },
      {
        en: 'The imino nitrogen takes the proton from C2. The carbon is left with a lone pair next to a positive nitrogen: an ylide, which is a good nucleophile.',
        es: 'El nitrógeno imino toma el protón del C2. El carbono queda con un par libre junto a un nitrógeno positivo: es un iluro, un buen nucleófilo.',
      }),
    step(0.22, 1,
      { en: 'The ylide attacks pyruvate', es: 'El iluro ataca al piruvato' },
      {
        en: 'C2 adds to the ketone carbon. The π electrons move to oxygen, which takes a proton from His271, giving lactyl-ThDP.',
        es: 'El C2 se adiciona al carbono de la cetona. Los electrones π pasan al oxígeno, que toma un protón de His271, y se forma lactil-ThDP.',
      }),
    step(0.36, 2,
      { en: 'Decarboxylation', es: 'Descarboxilación' },
      {
        en: 'CO₂ leaves. The electrons of the broken C–C bond flow into the positive thiazolium ring, which acts as an electron sink, and an enamine is formed.',
        es: 'Sale CO₂. Los electrones del enlace C–C que se rompe fluyen hacia el anillo de tiazolio, que está cargado y actúa como sumidero de electrones: se forma una enamina.',
      }),
    step(0.52, 3,
      { en: 'The enamine attacks lipoamide', es: 'La enamina ataca la lipoamida' },
      {
        en: 'The lipoyl arm of E2 reaches the active site. The enamine attacks S8, the disulfide bond breaks and S6 takes a proton from His128. This is where the two-carbon unit is oxidised and lipoamide is reduced.',
        es: 'El brazo lipoílo de E2 llega al sitio activo. La enamina ataca el S8, se rompe el disulfuro y el S6 toma un protón de His128. Aquí se oxida el fragmento de dos carbonos y se reduce la lipoamida.',
      }),
    step(0.68, 4,
      { en: 'The tetrahedral adduct breaks down', es: 'Se deshace el aducto tetraédrico' },
      {
        en: 'His271 takes the proton back from the hydroxyl. The oxygen forms the C=O and the ylide leaves, so the acetyl group stays on sulfur as a thioester.',
        es: 'His271 recupera el protón del hidroxilo. El oxígeno forma el C=O y sale el iluro, de modo que el acetilo queda en el azufre como tioéster.',
      }),
    step(0.82, 5,
      { en: 'The cofactor is restored', es: 'Se recupera el cofactor' },
      {
        en: 'The ylide takes a proton back from N4′. ThDP is ready to react with another pyruvate.',
        es: 'El iluro recupera un protón del N4′. La ThDP queda lista para reaccionar con otro piruvato.',
      }),
    step(1, 6,
      { en: 'Acetyl on the lipoyl arm', es: 'El acetilo en el brazo lipoílo' },
      {
        en: 'The arm carries S⁸-acetyldihydrolipoamide to the active site of E2, where the acetyl group passes to coenzyme A.',
        es: 'El brazo lleva la S⁸-acetildihidrolipoamida al sitio activo de E2, donde el acetilo pasa a la coenzima A.',
      }, false),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.49, label: { en: 'decarboxylation', es: 'descarboxilación' } },
      { x: 0.65, label: { en: 'reductive acetylation', es: 'acetilación reductiva' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'E2 now makes acetyl-CoA and E3 reoxidises the lipoamide', es: 'Ahora E2 forma acetil-CoA y E3 vuelve a oxidar la lipoamida' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'This is only E1. E2 moves the acetyl group to coenzyme A and E3 reoxidises the dihydrolipoamide using FAD and NAD⁺. Overall: pyruvate + CoA + NAD⁺ → acetyl-CoA + CO₂ + NADH.',
      es: 'Esto es sólo E1. E2 pasa el acetilo a la coenzima A y E3 vuelve a oxidar la dihidrolipoamida usando FAD y NAD⁺. En total: piruvato + CoA + NAD⁺ → acetil-CoA + CO₂ + NADH.',
    },
    {
      en: 'The histidine roles follow the proposal in M-CSA. Crystal structures place His128 close to the pyruvate carbonyl, so which histidine gives each proton is not settled.',
      es: 'El papel de las histidinas sigue la propuesta de M-CSA. Las estructuras cristalinas sitúan His128 cerca del carbonilo del piruvato, así que todavía no está claro qué histidina entrega cada protón.',
    },
    {
      en: 'The route through a tetrahedral adduct is a proposal, supported by model reactions.',
      es: 'El paso por un aducto tetraédrico es una propuesta, apoyada por reacciones modelo.',
    },
    {
      en: 'Not drawn: Arg267, Tyr281, the Mg²⁺ that holds the diphosphate, and the water that reprotonates His128. The energy diagram is qualitative.',
      es: 'No se dibujan Arg267, Tyr281, el Mg²⁺ que sujeta el difosfato ni el agua que vuelve a protonar His128. El diagrama de energía es cualitativo.',
    },
    {
      en: 'In mammals the complex is switched off when a kinase phosphorylates E1, and switched on again when a phosphatase removes the phosphate.',
      es: 'En mamíferos el complejo se apaga cuando una quinasa fosforila E1, y se vuelve a encender cuando una fosfatasa quita el fosfato.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 106: pyruvate dehydrogenase (acetyl-transferring)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/106' },
    { label: 'Snapshots of catalysis in the E1 subunit of the pyruvate dehydrogenase multienzyme complex', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2663715' },
    { label: 'Multiple roles of mobile active center loops in the E1 component of the E. coli complex (2009)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2759092' },
    { label: 'Dihydrolipoyl transacetylase of E. coli: formation of 8-S-acetyldihydrolipoamide', url: 'https://pubmed.ncbi.nlm.nih.gov/3101735/' },
  ],
  quiz: [
    {
      question: { en: 'Which atom of thiamine diphosphate attacks pyruvate?', es: '¿Qué átomo de la tiamina difosfato ataca al piruvato?' },
      options: [
        { correct: false, text: { en: 'The N4′ of the pyrimidine', es: 'El N4′ de la pirimidina' } },
        { correct: true, text: { en: 'The C2 of the thiazolium, as an ylide', es: 'El C2 del tiazolio, en forma de iluro' } },
        { correct: false, text: { en: 'The sulfur of the thiazolium', es: 'El azufre del tiazolio' } },
      ],
      explanation: {
        en: 'Removing the C2 proton leaves a carbanion stabilised by the neighbouring positive nitrogen.',
        es: 'Al quitar el protón del C2 queda un carbanión estabilizado por el nitrógeno positivo vecino.',
      },
    },
    {
      question: { en: 'Why can pyruvate lose CO₂ so easily once bound to ThDP?', es: '¿Por qué el piruvato unido a la ThDP pierde CO₂ con tanta facilidad?' },
      options: [
        { correct: false, text: { en: 'Because NAD⁺ takes a hydride from it first', es: 'Porque antes el NAD⁺ le quita un hidruro' } },
        { correct: false, text: { en: 'Because lipoamide pulls off the carboxylate', es: 'Porque la lipoamida arranca el carboxilato' } },
        { correct: true, text: { en: 'Because the thiazolium ring accepts the electrons left behind', es: 'Porque el anillo de tiazolio recibe los electrones que quedan' } },
      ],
      explanation: {
        en: 'The positive iminium works as an electron sink, and an enamine is formed instead of an unstable carbanion.',
        es: 'El iminio positivo actúa como sumidero de electrones y se forma una enamina en vez de un carbanión inestable.',
      },
    },
    {
      question: { en: 'Where is the acetyl group at the end of the E1 step?', es: '¿Dónde está el grupo acetilo al terminar la etapa de E1?' },
      options: [
        { correct: true, text: { en: 'On a sulfur of lipoamide, as a thioester', es: 'En un azufre de la lipoamida, como tioéster' } },
        { correct: false, text: { en: 'On coenzyme A', es: 'En la coenzima A' } },
        { correct: false, text: { en: 'Still on C2 of the thiazolium', es: 'Todavía en el C2 del tiazolio' } },
      ],
      explanation: {
        en: 'The transfer to coenzyme A happens afterwards, in the active site of E2.',
        es: 'El traspaso a la coenzima A ocurre después, en el sitio activo de E2.',
      },
    },
  ],
  mechanism,
};
