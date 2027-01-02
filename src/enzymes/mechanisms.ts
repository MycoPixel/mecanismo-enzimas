/** Todos los mecanismos, para revisarlos con scripts/check-mechanisms.mjs. */
import { aldolase } from './aldolase/mechanism.ts';
import { tim } from './tim/mechanism.ts';
import { gapdh } from './gapdh/mechanism.ts';
import { pgk } from './pgk/mechanism.ts';
import { pgm } from './pgm/mechanism.ts';
import { enolase } from './enolase/mechanism.ts';
import { pk } from './pk/mechanism.ts';
import { hk } from './hk/mechanism.ts';
import { pgi } from './pgi/mechanism.ts';
import { pfk } from './pfk/mechanism.ts';
import { ldh } from './ldh/mechanism.ts';
import { pdh } from './pdh/mechanism.ts';
import { e2 } from './e2/mechanism.ts';
import { e3 } from './e3/mechanism.ts';
import { cs } from './cs/mechanism.ts';
import { acn } from './acn/mechanism.ts';
import { idh } from './idh/mechanism.ts';

export const MECHANISMS = { aldolase, tim, gapdh, pgk, pgm, enolase, pk, hk, pgi, pfk, ldh, pdh, e2, e3, cs, acn, idh };
