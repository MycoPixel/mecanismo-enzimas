import type { Mechanism } from './chem';
import type { Frame } from './timeline';

/** Idiomas soportados por la UI y por el contenido de cada reacción. */
export type Lang = 'en' | 'es';

/** Texto con una versión por idioma. Se indexa como `texto[lang]`. */
export type LocalizedText = Record<Lang, string>;

/** Vía metabólica a la que pertenece la enzima. */
export type ReactionCategory = 'glycolysis' | 'fermentation' | 'pyruvate' | 'gluconeogenesis' | 'tca' | 'ppp' | 'other';

export interface QuizOption {
  text: LocalizedText;
  correct: boolean;
}

export interface QuizQuestion {
  question: LocalizedText;
  options: QuizOption[];
  explanation: LocalizedText;
}

/** Un paso nombrado en la línea de tiempo de la reacción (0 a 1). */
export interface ReactionStep {
  /** Instante en que el paso se vuelve el activo durante la reproducción. */
  t: number;
  /**
   * Dibujos del mecanismo que se ven durante este paso (índice de la etapa en
   * enzymes/<enzima>/mechanism.ts). Con `arrows`, las flechas se trazan sobre él.
   */
  frames: Frame[];
  label: LocalizedText;
  desc: LocalizedText;
}

/** Un pico o valle a etiquetar en el diagrama de energía. */
export interface EnergyPeak {
  x: number;
  label: LocalizedText;
  /** Si es true, la etiqueta se dibuja debajo del punto (útil para valles/intermedios). */
  below?: boolean;
}

export interface EnergyProfile {
  /**
   * Energía en función de la coordenada de reacción x ∈ [0,1], en unidades
   * arbitrarias. El diagrama escala automáticamente el rango vertical, así que
   * la curva puede devolver valores negativos: eso es lo que representa una
   * reacción exotérmica, con los productos por debajo de los reactivos.
   *
   *   endotérmica   curve = (x) => 4 * x * (1 - x) + 0.4 * x
   *   isoenergética curve = (x) => 4 * x * (1 - x)
   *   exotérmica    curve = (x) => 4 * x * (1 - x) - 0.5 * x
   *
   * El 0 es el nivel de referencia de los reactivos: el eje horizontal del
   * diagrama se dibuja ahí.
   */
  curve: (x: number) => number;
  peaks: EnergyPeak[];
}

/**
 * Contrato que debe cumplir cada módulo de reacción para aparecer en el
 * simulador. Agregar una reacción nueva significa crear una carpeta en
 * src/enzymes/ que exporte un objeto de este tipo y registrarlo en
 * src/enzymes/index.ts — el resto de la app (controles, scrubber,
 * diagrama de energía) es genérico y no necesita tocarse.
 *
 * Todo el texto visible para el usuario debe ir en LocalizedText (con
 * clave `en` y `es`), excepto `equation`, que es notación química y no
 * depende del idioma.
 */
export interface ReactionModule {
  key: string;
  tabLabel: LocalizedText;
  title: LocalizedText; // puede incluir HTML simple (subíndices, etc.)
  /**
   * Notación química con el nombre del intermediario/estado de transición
   * en línea. Es mayormente idioma-independiente, pero esa etiqueta
   * intermedia sí se traduce, así que va como LocalizedText.
   */
  equation: LocalizedText;
  /** Descripción de una línea para la tarjeta de la pantalla de selección. */
  summary: LocalizedText;
  category?: ReactionCategory;
  quiz?: QuizQuestion[];
  /** Qué tan firme es el mecanismo y qué quedó fuera del dibujo. */
  notes?: LocalizedText[];
  references?: { label: string; url: string }[];
  steps: ReactionStep[];
  energy: EnergyProfile;
  /** Factor de velocidad de reproducción automática según t (para "mesetas" lentas). */
  speed?: (t: number) => number;
  /** Insignia contextual opcional (ej. "inversión de Walden", "racemización"). */
  badge?: (t: number) => { text: LocalizedText; visible: boolean };
  /** Estructuras y flechas; la animación y el esquema salen de acá. */
  mechanism: Mechanism;
}
