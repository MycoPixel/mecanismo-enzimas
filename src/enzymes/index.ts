import type { ReactionModule } from '../engine/types';
import { aldolase } from './aldolase';
import { triosephosphateIsomerase } from './tim';
import { glyceraldehyde3PhosphateDehydrogenase } from './gapdh';
import { phosphoglycerateKinase } from './pgk';
import { phosphoglycerateMutase } from './pgm';
import { enolaseReaction } from './enolase';
import { pyruvateKinase } from './pk';
import { hexokinase } from './hk';
import { phosphoglucoseIsomerase } from './pgi';
import { phosphofructokinase } from './pfk';
import { lactateDehydrogenase } from './ldh';
import { pyruvateDehydrogenase } from './pdh';
import { dihydrolipoylAcetyltransferase } from './e2';
import { dihydrolipoylDehydrogenase } from './e3';
import { citrateSynthase } from './cs';
import { aconitase } from './acn';
import { isocitrateDehydrogenase } from './idh';

/** Para agregar una enzima: una carpeta nueva y una línea aquí (ver README). */
export const ENZYMES: ReactionModule[] = [hexokinase, phosphoglucoseIsomerase, phosphofructokinase, aldolase, triosephosphateIsomerase, glyceraldehyde3PhosphateDehydrogenase, phosphoglycerateKinase, phosphoglycerateMutase, enolaseReaction, pyruvateKinase, lactateDehydrogenase, pyruvateDehydrogenase, dihydrolipoylAcetyltransferase, dihydrolipoylDehydrogenase, citrateSynthase, aconitase, isocitrateDehydrogenase];

export const ENZYMES_BY_KEY: Record<string, ReactionModule> = Object.fromEntries(ENZYMES.map((e) => [e.key, e]));

export const DEFAULT_KEY = ENZYMES[0].key;
