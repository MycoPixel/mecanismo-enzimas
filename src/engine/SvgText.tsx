import { CAP_HEIGHT, GLYPHS, UNITS_PER_EM } from './glyphs';
import { fmt } from './geometry';
import { advanceOf } from './glyphMetrics';

interface Props {
  text: string;
  x: number;
  /** centro vertical de las mayúsculas */
  y: number;
  size: number;
  anchor?: 'start' | 'middle' | 'end';
  fill?: string;
}

/**
 * Texto dibujado como contornos. Un <text> cambia de lugar según las fuentes y
 * el programa que abra el archivo (PowerPoint, LibreOffice, un visor), y los
 * pares libres dejan de calzar con su letra.
 */
export function SvgText({ text, x, y, size, anchor = 'middle', fill }: Props) {
  const scale = size / UNITS_PER_EM;
  const width = advanceOf(text, size);
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  const baseline = y + (CAP_HEIGHT * scale) / 2;

  const paths: { d: string; at: number }[] = [];
  let at = 0;
  for (const char of text) {
    const glyph = GLYPHS[char];
    if (!glyph) continue;
    if (glyph[1]) paths.push({ d: glyph[1], at });
    at += glyph[0];
  }

  return (
    <g transform={`translate(${fmt(left)} ${fmt(baseline)}) scale(${scale.toFixed(6)} ${(-scale).toFixed(6)})`} fill={fill}>
      {paths.map((p, i) => (
        <path key={i} d={p.d} transform={p.at ? `translate(${p.at} 0)` : undefined} />
      ))}
    </g>
  );
}
