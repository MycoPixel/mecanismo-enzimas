// Funciones matemáticas compartidas por todos los módulos de reacción.
// No dependen de React ni del DOM: son puro cálculo, fáciles de testear
// y reutilizables al agregar mecanismos nuevos (E1, E2, etc.).

export type Point = { x: number; y: number };

export function lerp(a: number, b: number, f: number): number {
  return a + (b - a) * f;
}

export function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

/** Suavizado cúbico estándar (0→1), usado para casi toda transición de la animación. */
export function smoothstep(x: number): number {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

/** Campana gaussiana, usada para construir los perfiles de energía (picos y valles). */
export function gauss(x: number, center: number, height: number, width: number): number {
  return height * Math.exp(-((x - center) ** 2) / (2 * width * width));
}

/** Punto sobre una curva de Bézier cuadrática, para t en [0,1]. */
export function quadPoint(p0: Point, p1: Point, p2: Point, f: number): Point {
  const x = (1 - f) * (1 - f) * p0.x + 2 * (1 - f) * f * p1.x + f * f * p2.x;
  const y = (1 - f) * (1 - f) * p0.y + 2 * (1 - f) * f * p1.y + f * f * p2.y;
  return { x, y };
}

/**
 * Longitud aproximada de una Bézier cuadrática, por muestreo.
 * Evitamos depender de SVGPathElement.getTotalLength() para que la lógica
 * de las flechas sea pura y no necesite refs/DOM — así una reacción nueva
 * solo declara sus puntos de control y el motor se encarga del resto.
 */
export function quadLength(p0: Point, p1: Point, p2: Point, samples = 24): number {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= samples; i++) {
    const pt = quadPoint(p0, p1, p2, i / samples);
    len += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  return len;
}

/**
 * Dado un "avance por longitud de arco" (0 a 1, para que la velocidad visual
 * sea uniforme a lo largo de la curva, no según el parámetro de Bézier crudo),
 * devuelve el parámetro t de Bézier correspondiente.
 */
export function paramAtArcLength(p0: Point, p1: Point, p2: Point, arcFrac: number, samples = 24): number {
  const target = clamp(arcFrac, 0, 1);
  const total = quadLength(p0, p1, p2, samples);
  if (total === 0) return 0;
  let acc = 0;
  let prev = p0;
  for (let i = 1; i <= samples; i++) {
    const f = i / samples;
    const pt = quadPoint(p0, p1, p2, f);
    acc += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    if (acc / total >= target) return f;
    prev = pt;
  }
  return 1;
}

/**
 * Perfil de energía por tramos: una lista de puntos de control `[x, energía]`
 * interpolados con `smoothstep`. Devuelve la función `curve(x)` del perfil.
 *
 * Se usa en vez de sumar campanas gaussians cuando el perfil tiene valles
 * intermedios reales (SN1, E1, SNAr, E1cb, Grignard). Con gaussianas, dos
 * barreras anchas se solapan y levantan un bump en el medio: el intermediario
 * queda como un máximo local en vez de como el mínimo que es, y aparecen valles
 * espurios sin etiquetar entre barrera e intermediario. Además las etiquetas
 * de `peaks` dejan de coincidir con los extremos reales de la curva.
 *
 * Con los tramos cada punto de control es exacto, así que los `peaks`
 * declarados caen justo donde dice el perfil.
 */
export function profileCurve(points: readonly (readonly [number, number])[]): (x: number) => number {
  if (points.length < 2) throw new Error('profileCurve necesita al menos dos puntos de control');
  return (x: number) => {
    const cx = clamp(x, points[0][0], points[points.length - 1][0]);
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      if (cx <= x1) return y0 + (y1 - y0) * smoothstep((cx - x0) / (x1 - x0));
    }
    return points[points.length - 1][1];
  };
}

/** Ángulo (grados) de la tangente en un punto de la curva, para orientar la punta de flecha. */
export function tangentAngleDeg(p0: Point, p1: Point, p2: Point, f: number): number {
  const eps = 0.01;
  const a = quadPoint(p0, p1, p2, clamp(f - eps, 0, 1));
  const b = quadPoint(p0, p1, p2, clamp(f + eps, 0, 1));
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}
