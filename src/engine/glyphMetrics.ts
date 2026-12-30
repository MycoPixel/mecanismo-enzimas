import { GLYPHS, UNITS_PER_EM } from './glyphs';

export const advanceOf = (text: string, size: number) =>
  ([...text].reduce((sum, c) => sum + (GLYPHS[c]?.[0] ?? 0), 0) * size) / UNITS_PER_EM;
