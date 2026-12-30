import type { ReactionModule } from '../engine/types';
import { aldolase } from './aldolase';
import { triosephosphateIsomerase } from './tim';

/** Para agregar una enzima: una carpeta nueva y una línea aquí (ver README). */
export const ENZYMES: ReactionModule[] = [aldolase, triosephosphateIsomerase];

export const ENZYMES_BY_KEY: Record<string, ReactionModule> = Object.fromEntries(ENZYMES.map((e) => [e.key, e]));

export const DEFAULT_KEY = ENZYMES[0].key;
