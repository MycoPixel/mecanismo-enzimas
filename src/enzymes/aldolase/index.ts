import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { aldolase as mechanism } from './mechanism';

/** Perfil cualitativo: sólo ordena intermediarios y barreras, no son energías medidas. */
const curve = profileCurve([
  [0.0, 0.0],
  [0.1, 0.55],
  [0.16, 0.25],
  [0.3, 0.6],
  [0.36, 0.2],
  [0.42, 0.9],
  [0.5, 0.35],
  [0.57, 0.65],
  [0.63, 0.25],
  [0.7, 0.6],
  [0.76, 0.3],
  [0.84, 0.6],
  [1.0, 0.3],
]);

/** Un paso que muestra el dibujo `d` trazando sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = true) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const aldolase: ReactionModule = {
  key: 'aldolasa',
  category: 'glycolysis',
  tabLabel: { en: 'Aldolase', es: 'Aldolasa' },
  title: {
    en: 'Fructose-bisphosphate aldolase (class I)',
    es: 'Fructosa-bisfosfato aldolasa (clase I)',
  },
  equation: {
    en: 'D-fructose 1,6-bisphosphate &nbsp;⇌&nbsp; DHAP + D-glyceraldehyde 3-phosphate &nbsp;·&nbsp; EC 4.1.2.13',
    es: 'D-fructosa 1,6-bisfosfato &nbsp;⇌&nbsp; DHAP + D-gliceraldehído 3-fosfato &nbsp;·&nbsp; EC 4.1.2.13',
  },
  summary: {
    en: 'Step 4 of glycolysis: a lysine forms a Schiff base that turns the C3–C4 bond cleavage into an easy retro-aldol.',
    es: 'Paso 4 de la glucólisis: una lisina forma una base de Schiff que vuelve accesible la ruptura retroaldólica del enlace C3–C4.',
  },
  steps: [
    step(0, 0,
      { en: 'Enzyme–substrate complex', es: 'Complejo enzima-sustrato' },
      {
        en: 'Fructose 1,6-bisphosphate is bound in its open-chain form, with the C2 ketone next to Lys229. Lys229 is neutral (a nucleophile), Asp33 is deprotonated and Glu187 carries a proton. Numbering is that of the rabbit muscle enzyme.',
        es: 'La fructosa 1,6-bisfosfato está unida en su forma abierta, con la cetona de C2 junto a Lys229. Lys229 está neutra (es un nucleófilo), Asp33 desprotonado y Glu187 lleva un protón. La numeración es la de la enzima de músculo de conejo.',
      }, false),
    step(0.07, 0,
      { en: 'Lys229 attacks C2', es: 'Lys229 ataca el C2' },
      {
        en: 'The ε-amino group adds to the ketone. The π electrons move to oxygen, which picks up the proton from Glu187. The result is a carbinolamine.',
        es: 'El grupo ε-amino se adiciona a la cetona. Los electrones π pasan al oxígeno, que toma el protón de Glu187. Se forma una carbinolamina.',
      }),
    step(0.16, 1,
      { en: 'Proton transfer from nitrogen', es: 'Transferencia de protón desde el N' },
      {
        en: 'Glu187, now a carboxylate, takes one proton from the positively charged nitrogen. This leaves a neutral carbinolamine whose lone pair can expel the oxygen.',
        es: 'Glu187, ahora como carboxilato, retira un protón del nitrógeno cargado. Queda una carbinolamina neutra cuyo par libre puede expulsar el oxígeno.',
      }),
    step(0.25, 2,
      { en: 'Dehydration: Schiff base', es: 'Deshidratación: base de Schiff' },
      {
        en: 'The nitrogen lone pair forms the C=N bond and water leaves, protonated by Glu187 (general acid). The product is a protonated imine (iminium ion), covalently attached to the enzyme.',
        es: 'El par libre del nitrógeno forma el enlace C=N y sale agua, protonada por Glu187 (catálisis ácida general). Queda una imina protonada (ion iminio) unida covalentemente a la enzima.',
      }),
    step(0.35, 3,
      { en: 'C3–C4 cleavage (retro-aldol)', es: 'Ruptura C3–C4 (retroaldólica)' },
      {
        en: 'Asp33 takes the proton of the C4 hydroxyl; the O–H pair forms the C4=O and the C3–C4 bond breaks. Its electrons flow into the iminium, which acts as an electron sink: an enamine is formed instead of an unstable carbanion.',
        es: 'Asp33 toma el protón del hidroxilo de C4; el par del O–H forma el C4=O y se rompe el enlace C3–C4. Sus electrones fluyen hacia el iminio, que actúa como sumidero de electrones: se forma una enamina en vez de un carbanión inestable.',
      }),
    step(0.46, 4,
      { en: 'G3P leaves; the enamine is protonated', es: 'Sale el G3P y la enamina se protona' },
      {
        en: 'Glyceraldehyde 3-phosphate is the first product released. C3 of the enamine takes a proton (here from Tyr363) and the iminium is formed again.',
        es: 'El gliceraldehído 3-fosfato es el primer producto en salir. El C3 de la enamina toma un protón (aquí desde Tyr363) y se vuelve a formar el iminio.',
      }),
    step(0.57, 5,
      { en: 'Water attacks the iminium', es: 'El agua ataca el iminio' },
      {
        en: 'Glu187 activates a water molecule (general base), which adds to the carbon of the C=N bond.',
        es: 'Glu187 activa una molécula de agua (catálisis básica general), que se adiciona al carbono del enlace C=N.',
      }),
    step(0.67, 6,
      { en: 'Nitrogen is protonated', es: 'Se protona el nitrógeno' },
      {
        en: 'Protonating the nitrogen turns Lys229 into a good leaving group.',
        es: 'Al protonarse el nitrógeno, Lys229 se convierte en un buen grupo saliente.',
      }),
    step(0.76, 7,
      { en: 'DHAP is released', es: 'Se libera la DHAP' },
      {
        en: 'The oxygen lone pair re-forms the C=O and expels Lys229. Glu187 recovers its proton and dihydroxyacetone phosphate, the second product, leaves.',
        es: 'El par libre del oxígeno rehace el C=O y expulsa a Lys229. Glu187 recupera su protón y sale la dihidroxiacetona fosfato, el segundo producto.',
      }),
    step(0.86, 8,
      { en: 'Active site reset', es: 'Se restaura el sitio activo' },
      {
        en: 'Asp33 returns a proton to Tyr363. In the enzyme this transfer is relayed through water; it is drawn directly to keep the figure readable.',
        es: 'Asp33 devuelve un protón a Tyr363. En la enzima esta transferencia pasa por moléculas de agua; se dibuja directa para que la figura se lea.',
      }),
    step(1, 9,
      { en: 'Free enzyme', es: 'Enzima regenerada' },
      {
        en: 'Lys229 neutral, Glu187 protonated and Asp33 deprotonated: the same state as at the start, ready for a new molecule of substrate. In gluconeogenesis the same steps run backwards (aldol condensation).',
        es: 'Lys229 neutra, Glu187 protonado y Asp33 desprotonado: el mismo estado del inicio, listo para otra molécula de sustrato. En la gluconeogénesis los mismos pasos ocurren en sentido inverso (condensación aldólica).',
      }, false),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.16, label: { en: 'carbinolamine', es: 'carbinolamina' }, below: true },
      { x: 0.42, label: { en: 'C–C cleavage', es: 'ruptura C–C' } },
      { x: 0.5, label: { en: 'enamine', es: 'enamina' }, below: true },
      { x: 0.76, label: { en: 'carbinolamine', es: 'carbinolamina' }, below: true },
    ],
  },
  speed: () => 0.22,
  badge: (t) => ({
    text: {
      en: 'The enzyme is back to its starting state: it is a catalyst',
      es: 'La enzima vuelve a su estado inicial: es un catalizador',
    },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'This is a proposed mechanism. The Schiff base on Lys229 is well established (it can be trapped with NaBH₄), but which residue performs each proton transfer is still debated. Asp33 and Glu187 follow the proposal of the Allen and Tolan labs; the role given to Tyr363 is the least settled.',
      es: 'Este es un mecanismo propuesto. La base de Schiff en Lys229 está bien establecida (se puede atrapar con NaBH₄), pero todavía se discute qué residuo hace cada transferencia de protón. Asp33 y Glu187 siguen la propuesta de los laboratorios de Allen y Tolan; el papel asignado a Tyr363 es el menos asentado.',
    },
    {
      en: 'Lys146, which stabilises negative charge, and the residues that bind the two phosphates are not drawn. The energy diagram is qualitative.',
      es: 'No se dibujan Lys146, que estabiliza la carga negativa, ni los residuos que fijan los dos fosfatos. El diagrama de energía es cualitativo.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 222: fructose-bisphosphate aldolase (class I)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/222' },
    { label: 'Aldolase Lab, Boston University: proposed mechanism', url: 'https://www.bu.edu/aldolase/lab/research.html' },
    { label: 'J. Biol. Chem.: High resolution reaction intermediates of rabbit muscle aldolase', url: 'https://www.jbc.org/article/S0021-9258(20)56750-1/fulltext' },
    { label: 'J. Biol. Chem.: Stereospecific proton transfer by a mobile catalyst', url: 'https://www.jbc.org/article/S0021-9258(20)59879-7/fulltext' },
  ],
  quiz: [
    {
      question: { en: 'Why does the enzyme form a Schiff base before breaking C3–C4?', es: '¿Para qué forma la enzima una base de Schiff antes de romper C3–C4?' },
      options: [
        { correct: true, text: { en: 'The iminium accepts the electrons of the broken bond and stabilises them as an enamine', es: 'El iminio recibe los electrones del enlace que se rompe y los estabiliza como enamina' } },
        { correct: false, text: { en: 'It transfers a phosphate from the substrate to lysine', es: 'Transfiere un fosfato del sustrato a la lisina' } },
        { correct: false, text: { en: 'It oxidises C4 so that the bond becomes weaker', es: 'Oxida el C4 para que el enlace se debilite' } },
      ],
      explanation: {
        en: 'A positively charged C=N is a much better electron sink than a C=O.',
        es: 'Un C=N con carga positiva es un sumidero de electrones mucho mejor que un C=O.',
      },
    },
    {
      question: { en: 'Which product leaves the active site first?', es: '¿Qué producto sale primero del sitio activo?' },
      options: [
        { correct: false, text: { en: 'Dihydroxyacetone phosphate (DHAP)', es: 'Dihidroxiacetona fosfato (DHAP)' } },
        { correct: true, text: { en: 'D-Glyceraldehyde 3-phosphate (G3P)', es: 'D-Gliceraldehído 3-fosfato (G3P)' } },
        { correct: false, text: { en: 'Both leave at the same time', es: 'Ambos salen al mismo tiempo' } },
      ],
      explanation: {
        en: 'DHAP remains covalently bound to Lys229 until the Schiff base is hydrolysed.',
        es: 'La DHAP sigue unida covalentemente a Lys229 hasta que se hidroliza la base de Schiff.',
      },
    },
    {
      question: {
        en: 'NaBH₄ is added while the enzyme is working on its substrate. What happens?',
        es: 'Se agrega NaBH₄ mientras la enzima actúa sobre su sustrato. ¿Qué ocurre?',
      },
      options: [
        { correct: false, text: { en: 'Activity increases because Glu187 is reduced', es: 'La actividad aumenta porque se reduce Glu187' } },
        { correct: false, text: { en: 'Nothing: class I aldolases use Zn²⁺', es: 'Nada: las aldolasas de clase I usan Zn²⁺' } },
        { correct: true, text: { en: 'The imine is reduced and the enzyme is left covalently inactivated', es: 'La imina se reduce y la enzima queda inactivada covalentemente' } },
      ],
      explanation: {
        en: 'Reduction turns the reversible C=N into a stable C–N bond. It is the classic evidence for the Schiff base. Zn²⁺ is used by class II aldolases (bacteria and fungi).',
        es: 'La reducción convierte el C=N reversible en un enlace C–N estable. Es la evidencia clásica de la base de Schiff. El Zn²⁺ lo usan las aldolasas de clase II (bacterias y hongos).',
      },
    },
  ],
  mechanism,
};
