/**
 * Descargas: la figura de un paso (SVG) y el mecanismo completo animado (GIF,
 * que PowerPoint e Impress reproducen solos al presentar). Los archivos usan
 * los colores del tema que esté activo.
 *
 * Se carga recién al pedir una descarga.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { applyPalette, GIFEncoder, quantize } from 'gifenc';
import { MechanismSvg, type MechanismSvgProps } from './MechanismSvg';
import { filmOf, momentAt, sceneLabel } from './timeline';
import { smoothstep } from './math';
import type { Lang, ReactionModule } from './types';

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** SVG autónomo: colores resueltos, fondo y tamaño propios. */
function standaloneSvg(props: MechanismSvgProps, width: number): string {
  const [x, y, w, h] = props.box;
  return renderToStaticMarkup(createElement(MechanismSvg, props))
    .replace('<svg', `<svg width="${width}" height="${Math.round((width * h) / w)}"`)
    .replace(/(<svg[^>]*>)/, `$1<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--panel)"/>`)
    .replace(/var\((--[\w-]+)\)/g, (_, name: string) => cssVar(name));
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // algunos navegadores leen el archivo después del clic
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** La figura que se está viendo en el instante t, con sus flechas completas. */
export function downloadStepSvg(reaction: ReactionModule, t: number, filename: string) {
  const film = filmOf(reaction.mechanism);
  const moment = momentAt(reaction.steps, t);
  const arrived = moment.morph >= 0.5;
  const scene = film.scenes[arrived ? moment.to : moment.from];
  const svg = standaloneSvg(
    { a: scene, arrows: !arrived && moment.arrows !== null ? 1 : null, box: film.box, title: '' },
    Math.round(film.box[2] * 2),
  );
  save(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), filename);
}

interface GifFrame {
  from: number;
  to?: number;
  morph?: number;
  arrows: number | null;
  /** milisegundos */
  delay: number;
}

/** Guion de la animación: ver la estructura, trazar las flechas, transformarla. */
function storyboard(arrowCounts: number[]): GifFrame[] {
  const frames: GifFrame[] = [];
  const last = arrowCounts.length - 1;
  arrowCounts.forEach((count, i) => {
    if (i === last) {
      frames.push({ from: i, arrows: null, delay: 3000 });
      return;
    }
    if (count > 0) {
      frames.push({ from: i, arrows: null, delay: 900 });
      for (let k = 1; k <= 14; k++) frames.push({ from: i, arrows: smoothstep(k / 14), delay: 80 });
      frames.push({ from: i, arrows: 1, delay: 1700 });
    } else {
      frames.push({ from: i, arrows: null, delay: 1400 });
    }
    for (let k = 1; k < 12; k++) {
      frames.push({ from: i, to: i + 1, morph: smoothstep(k / 12), arrows: count > 0 ? 1 : null, delay: 70 });
    }
  });
  return frames;
}

const CAPTION = 56;

export async function downloadGif(
  reaction: ReactionModule,
  lang: Lang,
  filename: string,
  onProgress: (fraction: number) => void,
) {
  const film = filmOf(reaction.mechanism);
  const [, , boxWidth, boxHeight] = film.box;
  // tamaño de diapositiva, sin agigantar los mecanismos pequeños
  const scale = Math.min(2.6, Math.max(1.6, 960 / boxWidth));
  const width = Math.round(boxWidth * scale);
  const height = Math.round(boxHeight * scale) + CAPTION;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const background = cssVar('--panel');
  const ink = cssVar('--text');
  const font = cssVar('--sans');
  await document.fonts.ready;

  const paint = async (frame: GifFrame): Promise<Uint8ClampedArray> => {
    const svg = standaloneSvg(
      {
        a: film.scenes[frame.from],
        b: frame.to === undefined ? undefined : film.scenes[frame.to],
        morph: frame.morph,
        arrows: frame.arrows,
        box: film.box,
        title: '',
      },
      width,
    );
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await image.decode();

    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, CAPTION, width, height - CAPTION);
    context.fillStyle = ink;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `700 26px ${font}`;
    context.fillText(sceneLabel(reaction.steps, film.scenes.length, frame.from, lang), width / 2, CAPTION / 2 + 4, width - 24);
    return context.getImageData(0, 0, width, height).data;
  };

  // Una sola paleta para todo el GIF, sacada de cada estructura con sus flechas.
  const samples: Uint8ClampedArray[] = [];
  for (const [i, scene] of film.scenes.entries()) {
    samples.push(await paint({ from: i, arrows: scene.arrows.length ? 1 : null, delay: 0 }));
  }
  const pixels = new Uint8ClampedArray(samples.length * width * height * 4);
  samples.forEach((sample, i) => pixels.set(sample, i * sample.length));
  const palette = quantize(pixels, 255);
  const unchanged = palette.length; // índice transparente, después de los colores

  const gif = GIFEncoder();
  let shown: Uint8Array | null = null;
  let pending: { index: Uint8Array; delay: number; first: boolean } | null = null;
  const flush = () => {
    if (!pending) return;
    const { index, delay, first } = pending;
    gif.writeFrame(
      index,
      width,
      height,
      first
        ? { palette: [...palette, [0, 0, 0]], delay, repeat: 0 }
        : { delay, transparent: true, transparentIndex: unchanged, dispose: 1 },
    );
  };

  const frames = storyboard(film.scenes.map((s) => s.arrows.length));
  for (const [n, frame] of frames.entries()) {
    const index = applyPalette(await paint(frame), palette);
    const previous: Uint8Array | null = shown;
    if (pending && previous && index.every((value, i) => value === previous[i])) {
      pending.delay += frame.delay;
    } else {
      flush();
      // sólo se guardan los píxeles que cambian
      pending = {
        index: previous ? index.map((value, i) => (value === previous[i] ? unchanged : value)) : index,
        delay: frame.delay,
        first: !previous,
      };
      shown = index;
    }
    onProgress((n + 1) / frames.length);
  }
  flush();
  gif.finish();
  save(new Blob([gif.bytes()], { type: 'image/gif' }), filename);
}
