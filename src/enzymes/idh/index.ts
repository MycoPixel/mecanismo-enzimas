import { profileCurve } from '../../engine/math';
import type { LocalizedText, ReactionModule } from '../../engine/types';
import { idh as mechanism } from './mechanism';

/** Perfil cualitativo: tres etapas y un final más bajo que el inicio. */
const curve = profileCurve([
  [0.0, 0.1],
  [0.1, 0.1],
  [0.27, 0.9],
  [0.4, 0.3],
  [0.57, 0.72],
  [0.7, 0.22],
  [0.87, 0.5],
  [1.0, -0.35],
]);

/** Un paso que muestra el dibujo `d`, con o sin sus flechas. */
const step = (t: number, d: number, label: LocalizedText, desc: LocalizedText, arrows = false) => ({
  t,
  frames: [arrows ? { d, arrows } : { d }],
  label,
  desc,
});

export const isocitrateDehydrogenase: ReactionModule = {
  key: 'idh',
  category: 'tca',
  tabLabel: { en: 'Isocitrate DH', es: 'Isocitrato DH' },
  title: {
    en: 'Isocitrate dehydrogenase',
    es: 'Isocitrato deshidrogenasa',
  },
  equation: {
    en: '(2R,3S)-isocitrate + NADP⁺ &nbsp;⇌&nbsp; α-ketoglutarate + CO₂ + NADPH &nbsp;·&nbsp; EC 1.1.1.42',
    es: '(2R,3S)-isocitrato + NADP⁺ &nbsp;⇌&nbsp; α-cetoglutarato + CO₂ + NADPH &nbsp;·&nbsp; EC 1.1.1.42',
  },
  summary: {
    en: 'Third step of the Krebs cycle: isocitrate is oxidised and loses the first CO₂. Drawn for the NADP⁺ enzyme of E. coli.',
    es: 'Tercer paso del ciclo de Krebs: el isocitrato se oxida y pierde el primer CO₂. Dibujado con la enzima de E. coli, que usa NADP⁺.',
  },
  steps: [
    step(0, 0,
      { en: 'Isocitrate in the active site', es: 'Isocitrato en el sitio activo' },
      {
        en: 'Mg²⁺ binds the hydroxyl and the neighbouring carboxylate of isocitrate. NADP⁺ sits next to the hydrogen of C2.',
        es: 'El Mg²⁺ une el hidroxilo y el carboxilato vecino del isocitrato. El NADP⁺ queda junto al hidrógeno del C2.',
      }),
    step(0.1, 0,
      { en: 'Oxidation', es: 'Oxidación' },
      {
        en: 'Asp283 takes the proton of the hydroxyl, a C=O double bond forms and the hydrogen of C2 passes with its two electrons to NADP⁺.',
        es: 'Asp283 toma el protón del hidroxilo, se forma un doble enlace C=O y el hidrógeno del C2 pasa con sus dos electrones al NADP⁺.',
      }, true),
    step(0.36, 1,
      { en: 'Oxalosuccinate', es: 'Oxalosuccinato' },
      {
        en: 'NADPH has formed. The intermediate has a carboxylate two carbons away from the new carbonyl, which is a β-keto acid.',
        es: 'Ya se formó el NADPH. El intermediario tiene un carboxilato en posición β respecto del nuevo carbonilo: es un β-cetoácido.',
      }),
    step(0.47, 1,
      { en: 'Decarboxylation', es: 'Descarboxilación' },
      {
        en: 'The carboxylate of C3 leaves as CO₂. Its electrons move towards the carbonyl oxygen, whose charge is stabilised by Mg²⁺.',
        es: 'El carboxilato del C3 sale como CO₂. Sus electrones se desplazan hacia el oxígeno del carbonilo, cuya carga estabiliza el Mg²⁺.',
      }, true),
    step(0.65, 2,
      { en: 'Enolate', es: 'Enolato' },
      {
        en: 'What remains is an enolate, with a double bond between C2 and C3.',
        es: 'Queda un enolato, con un doble enlace entre el C2 y el C3.',
      }),
    step(0.77, 2,
      { en: 'Protonation', es: 'Protonación' },
      {
        en: 'The carbonyl forms again and C3 takes a proton from Lys230.',
        es: 'Se vuelve a formar el carbonilo y el C3 toma un protón de Lys230.',
      }, true),
    step(1, 3,
      { en: 'α-Ketoglutarate', es: 'α-Cetoglutarato' },
      {
        en: 'The product has five carbons. It leaves together with CO₂ and NADPH, and Asp283 and Lys230 must recover their initial protonation.',
        es: 'El producto tiene cinco carbonos. Sale junto con el CO₂ y el NADPH, y Asp283 y Lys230 deben recuperar su protonación inicial.',
      }),
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.27, label: { en: 'hydride', es: 'hidruro' } },
      { x: 0.57, label: { en: 'CO₂ leaves', es: 'sale el CO₂' } },
      { x: 0.87, label: { en: 'protonation', es: 'protonación' } },
    ],
  },
  speed: () => 0.3,
  badge: (t) => ({
    text: { en: 'First CO₂ of the Krebs cycle', es: 'Primer CO₂ del ciclo de Krebs' },
    visible: t >= 0.99,
  }),
  notes: [
    {
      en: 'Mitochondria run this step of the cycle mainly with another enzyme (IDH3, EC 1.1.1.41), which uses NAD⁺ and gives NADH. It is activated by ADP and citrate and inhibited by NADH and ATP.',
      es: 'En la mitocondria, este paso del ciclo lo hace principalmente otra enzima (IDH3, EC 1.1.1.41), que usa NAD⁺ y da NADH. La activan el ADP y el citrato, y la inhiben el NADH y el ATP.',
    },
    {
      en: 'The roles of the residues are still discussed. Crystal structures point to Asp283, from the other subunit, as the base. Some proposals give that role to a lysine, or have Tyr160 give the last proton.',
      es: 'El papel de los residuos todavía se discute. Las estructuras apuntan a Asp283, de la otra subunidad, como la base. Otras propuestas dan ese papel a una lisina, o hacen que Tyr160 entregue el último protón.',
    },
    {
      en: 'The hydride goes to face A of the nicotinamide ring (the pro-R position). ADPR-P stands for the rest of NADP⁺, with its extra phosphate.',
      es: 'El hidruro entra por la cara A del anillo de nicotinamida (posición pro-R). ADPR-P representa el resto del NADP⁺, con su fosfato extra.',
    },
    {
      en: 'Not drawn: Asp307, the two water molecules on Mg²⁺ and the residues that hold the carboxylates. The energy diagram is qualitative.',
      es: 'No se dibujan Asp307, las dos moléculas de agua del Mg²⁺ ni los residuos que sujetan los carboxilatos. El diagrama de energía es cualitativo.',
    },
    {
      en: 'Some tumours carry mutations in the related enzymes IDH1 and IDH2 that make them produce (R)-2-hydroxyglutarate.',
      es: 'Algunos tumores tienen mutaciones en las enzimas relacionadas IDH1 e IDH2 que las hacen producir (R)-2-hidroxiglutarato.',
    },
  ],
  references: [
    { label: 'M-CSA, entry 7: isocitrate dehydrogenase (NADP⁺)', url: 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/7' },
    { label: 'Hurley et al. (1991), Biochemistry: structure with Mg²⁺–isocitrate and NADP⁺', url: 'https://pubmed.ncbi.nlm.nih.gov/1888729/' },
    { label: 'Lee et al. (1995), Biochemistry: Lys230 and Tyr160 mutants', url: 'https://kleinlab.ucsf.edu/sites/kleinlab.ucsf.edu/files/wysiwyg/Biochem%20Koshland.pdf' },
  ],
  quiz: [
    {
      question: { en: 'Which intermediate loses the CO₂?', es: '¿Qué intermediario es el que pierde el CO₂?' },
      options: [
        { correct: true, text: { en: 'Oxalosuccinate', es: 'Oxalosuccinato' } },
        { correct: false, text: { en: 'cis-Aconitate', es: 'cis-Aconitato' } },
        { correct: false, text: { en: 'Succinyl-CoA', es: 'Succinil-CoA' } },
      ],
      explanation: {
        en: 'Isocitrate is first oxidised to oxalosuccinate, a β-keto acid that loses CO₂ easily.',
        es: 'El isocitrato primero se oxida a oxalosuccinato, un β-cetoácido que pierde CO₂ con facilidad.',
      },
    },
    {
      question: { en: 'What does Mg²⁺ do?', es: '¿Qué hace el Mg²⁺?' },
      options: [
        { correct: false, text: { en: 'It accepts the hydride', es: 'Recibe el hidruro' } },
        { correct: true, text: { en: 'It stabilises the negative charge on the oxygen', es: 'Estabiliza la carga negativa del oxígeno' } },
        { correct: false, text: { en: 'It donates a phosphate', es: 'Dona un fosfato' } },
      ],
      explanation: {
        en: 'It holds the substrate and stabilises the enolate left when CO₂ leaves.',
        es: 'Sujeta el sustrato y estabiliza el enolato que queda cuando sale el CO₂.',
      },
    },
    {
      question: { en: 'Where does the hydride from C2 go?', es: '¿A dónde va el hidruro del C2?' },
      options: [
        { correct: false, text: { en: 'To the CO₂', es: 'Al CO₂' } },
        { correct: false, text: { en: 'To Asp283', es: 'A Asp283' } },
        { correct: true, text: { en: 'To carbon 4 of the nicotinamide', es: 'Al carbono 4 de la nicotinamida' } },
      ],
      explanation: {
        en: 'NAD⁺ and NADP⁺ accept the hydride on C4 of their nicotinamide ring.',
        es: 'El NAD⁺ y el NADP⁺ reciben el hidruro en el C4 de su anillo de nicotinamida.',
      },
    },
  ],
  mechanism,
};
