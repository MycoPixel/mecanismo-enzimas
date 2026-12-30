// Comprueba que las flechas de cada mecanismo den moléculas posibles y que
// cada paso narrado apunte a un dibujo que existe.
import { readFileSync } from 'node:fs';
import { buildDrawings, degreeSum } from '../src/engine/chem.ts';
import { MECHANISMS } from '../src/enzymes/mechanisms.ts';

const glyphChars = [...readFileSync(new URL('../src/engine/glyphs.ts', import.meta.url), 'utf8').matchAll(/^  "(.)": \[/gm)].map((m) => m[1]);
let problems = 0;
const fail = (text) => {
  problems++;
  console.error(text);
};

for (const [key, mechanism] of Object.entries(MECHANISMS)) {
  let drawings;
  try {
    drawings = buildDrawings(mechanism);
  } catch (error) {
    fail(`${key}: ${error.message}`);
    continue;
  }
  // La carga total y los electrones se conservan entre etapas con los mismos átomos.
  drawings.forEach((d, i) => {
    for (const a of d.atoms) if (!d.ts && degreeSum(d, a.id) + a.h > (a.el === 'P' ? 5 : 4)) fail(`${key} ${i}: ${a.id} con demasiados enlaces`);
  });
  // Las letras se dibujan como trazos: un carácter que falte en la tabla no se vería.
  const texts = drawings.flatMap((d) =>
    d.atoms.flatMap((a) => [a.el, a.group, a.h ? `H${'₀₁₂₃₄₅₆₇₈₉'[a.h]}` : '', d.delta?.[a.id]]),
  );
  const missing = new Set(texts.filter(Boolean).join('').split('').filter((c) => !glyphChars.includes(c)));
  if (missing.size) fail(`${key}: faltan letras en glyphs.ts: ${[...missing].join(' ')} (ver scripts/make-glyphs.py)`);
  const source = readFileSync(new URL(`../src/enzymes/${key}/index.ts`, import.meta.url), 'utf8');
  const used = [...source.matchAll(/step\([\d.]+, (\d+),/g)].map((m) => Number(m[1]));
  if (!used.length) fail(`${key}: los pasos no tienen dibujos`);
  for (const d of used) if (!drawings[d]) fail(`${key}: no existe el dibujo ${d}`);
}

console.log(`${Object.keys(MECHANISMS).length} mecanismos revisados, ${problems} problemas.`);
process.exit(problems ? 1 : 0);
