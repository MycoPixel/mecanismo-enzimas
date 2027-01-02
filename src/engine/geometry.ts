/**
 * De un Drawing (química + posiciones) a formas SVG: etiquetas, pares libres,
 * cargas y flechas curvas. Las posiciones de los átomos vienen en longitudes
 * de enlace; acá se pasan a píxeles del viewBox.
 */
import { bondKey, type Arrow, type Atom, type Bond, type Drawing, type Point } from './chem';
import { advanceOf } from './glyphMetrics';

export const UNIT = 46;

export interface LaidAtom {
  atom: Atom;
  p: Point;
  /** símbolo centrado en el átomo; '' si es un vértice de la cadena */
  symbol: string;
  /** texto a la izquierda o derecha del símbolo (H₃, Ph₃…) */
  side: string;
  sideAt: Side;
  /** radio del símbolo */
  r: number;
  /** cuánto ocupa la etiqueta entera hacia cada lado; los enlaces paran ahí */
  ext: { l: number; r: number; u: number; d: number };
}

export type Side = 'right' | 'left' | 'down' | 'up';
const SIDE_ANGLE: Record<Side, number> = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

export const TAG_SIZE = 15;

/** Ancho aproximado de un texto en negrita de 18px. */
const textWidth = (text: string) =>
  [...text].reduce((w, c) => w + (/[₀-₉]/.test(c) ? 7 : /[a-z]/.test(c) ? 10 : 13), 0);

export interface Scene {
  atoms: Map<string, LaidAtom>;
  bonds: Bond[];
  pairs: { atom: string; dots: [Point, Point]; angle: number }[];
  radicals: { atom: string; dot: Point }[];
  charges: { atom: string; p: Point; text: string }[];
  deltas: { atom: string; p: Point; text: string }[];
  arrows: { line: string; head: string; tip: Point; curve: [Point, Point, Point, Point]; half: boolean }[];
  box: [number, number, number, number];
  ts: boolean;
  note?: string;
}

const sub = (n: number) => (n > 1 ? '₀₁₂₃₄₅₆₇₈₉'[n] : '');
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const scale = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const len = (a: Point) => Math.hypot(a[0], a[1]);
const norm = (a: Point): Point => scale(a, 1 / (len(a) || 1));
const dir = (angle: number): Point => [Math.cos(angle), Math.sin(angle)];
const angleOf = (a: Point) => Math.atan2(a[1], a[0]);
const gapBetween = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
export const fmt = (n: number) => Math.round(n * 10) / 10;

const neighbours = (bonds: Bond[], id: string) =>
  bonds.filter((b) => b.a === id || b.b === id).map((b) => (b.a === id ? b.b : b.a));

function labelAtom(atom: Atom, bonds: Bond[], pos: Map<string, Point>): LaidAtom {
  const p = pos.get(atom.id)!;
  if (atom.tag) {
    const half = advanceOf(atom.tag, TAG_SIZE) / 2 + 3;
    return { atom, p, symbol: atom.tag, side: '', sideAt: 'right', r: half, ext: { l: half, r: half, u: 11, d: 11 } };
  }
  const near = neighbours(bonds, atom.id);
  // Un carbono con dos dobles enlaces (CO₂) se rotula: sin la C parece un solo enlace largo.
  const cumulated = bonds.filter((b) => b.order === 2 && (b.a === atom.id || b.b === atom.id)).length === 2;
  const show = atom.el !== 'C' || Boolean(atom.label) || near.length <= 1 || atom.q !== 0 || atom.rad > 0 || cumulated;
  const side = atom.group ?? (atom.h ? `H${sub(atom.h)}` : '');
  const symbol = show ? atom.el : '';
  const text = show ? side : '';
  const r = symbol ? (symbol.length > 1 ? 14 : 11) : 0;

  // El texto va del lado que dejan libre los enlaces.
  const angles = near.map((other) => angleOf(minus(pos.get(other)!, p)));
  const lean = angles.reduce((sum, a) => sum + Math.cos(a), 0);
  const alone = near.length === 0;
  const leftFirst = lean > 0.3 || (alone && ((atom.el === 'O' && atom.q < 0) || atom.el === 'Br'));
  const order: Side[] = leftFirst ? ['left', 'down', 'up', 'right'] : ['right', 'left', 'down', 'up'];
  const gap = (where: Side) => Math.min(Math.PI, ...angles.map((a) => gapBetween(a, SIDE_ANGLE[where])));
  // En el carbono el H se escribe siempre al lado (CH, CH₂), como en los libros,
  // y hacia afuera de la cadena: H₃C–… y …–CH₃.
  let sideAt: Side;
  if (atom.el === 'C') {
    const prefer: Side = lean > 0.3 || (alone && (atom.rad > 0 || atom.q < 0)) ? 'left' : 'right';
    const other: Side = prefer === 'left' ? 'right' : 'left';
    sideAt = gap(prefer) >= 0.45 || gap(other) < 0.45 ? prefer : other;
  } else {
    sideAt = order.find((w) => gap(w) > 0.95) ?? [...order].sort((x, y) => gap(y) - gap(x))[0];
  }

  const ext = { l: r, r, u: r, d: r };
  if (text) {
    const width = textWidth(text);
    if (sideAt === 'left') ext.l += width;
    else if (sideAt === 'right') ext.r += width;
    else {
      ext[sideAt === 'up' ? 'u' : 'd'] += 16;
      ext.l = ext.r = Math.max(r, width / 2);
    }
  }
  return { atom, p, symbol, side: text, sideAt, r, ext };
}

/** Ángulos ya ocupados alrededor de un átomo: enlaces y el texto de su grupo. */
function occupied(la: LaidAtom, scene: { atoms: Map<string, LaidAtom> }, bonds: Bond[]): number[] {
  const taken = neighbours(bonds, la.atom.id).map((n) => angleOf(minus(scene.atoms.get(n)!.p, la.p)));
  if (la.side) taken.push(SIDE_ANGLE[la.sideAt]);
  return taken;
}

/** El ángulo más despejado, con preferencia por `wish`. */
function freeAngle(taken: number[], wish: number[]): number {
  let best = wish[0];
  let score = -Infinity;
  wish.forEach((angle, i) => {
    const room = Math.min(Math.PI, ...taken.map((t) => gapBetween(angle, t)));
    const value = Math.min(room, 1.25) - i * 0.001;
    if (value > score) {
      score = value;
      best = angle;
    }
  });
  return best;
}

const EIGHT = [0, -Math.PI / 2, Math.PI, Math.PI / 2, -Math.PI / 4, (-3 * Math.PI) / 4, (3 * Math.PI) / 4, Math.PI / 4];

function cubic(a: Point, b: Point, c: Point, d: Point, t: number): Point {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
}

function headPath(tip: Point, d: Point, half: boolean, side: number): string {
  const L = 9.5;
  const W = 5;
  const back = minus(tip, scale(d, L));
  const n: Point = [-d[1], d[0]];
  if (half) {
    // media punta: una sola aleta, hacia el lado de afuera de la curva
    const wing = add(back, scale(n, side * (W + 1.5)));
    return `M${fmt(tip[0])} ${fmt(tip[1])}L${fmt(wing[0])} ${fmt(wing[1])}L${fmt(back[0] + d[0] * 3)} ${fmt(back[1] + d[1] * 3)}Z`;
  }
  const l = add(back, scale(n, W));
  const r = minus(back, scale(n, W));
  const notch = add(back, scale(d, 2.5));
  return `M${fmt(tip[0])} ${fmt(tip[1])}L${fmt(l[0])} ${fmt(l[1])}L${fmt(notch[0])} ${fmt(notch[1])}L${fmt(r[0])} ${fmt(r[1])}Z`;
}

const rotate = (a: Point, angle: number): Point => [
  a[0] * Math.cos(angle) - a[1] * Math.sin(angle),
  a[0] * Math.sin(angle) + a[1] * Math.cos(angle),
];

/**
 * Arco de a a b parecido a uno de circunferencia: sale y llega formando el
 * mismo ángulo con la cuerda, así nunca hace una S ni se quiebra.
 * `side` es hacia dónde se abomba y `height` cuánto.
 */
function arc(a: Point, b: Point, side: number, height: number) {
  const chord = minus(b, a);
  const unit = norm(chord);
  const distance = Math.max(len(chord), 1);
  const theta = Math.min(2 * Math.atan((2 * height) / distance), 1.95);
  const k = ((2 / 3) * distance) / (1 + Math.cos(theta));
  const out = rotate(unit, side * theta);
  const into = rotate(unit, -side * theta);
  return { c1: add(a, scale(out, k)), c2: minus(b, scale(into, k)), out, into };
}

function layoutArrow(arrow: Arrow, scene: Scene): Scene['arrows'][number] {
  const at = (id: string) => scene.atoms.get(id)!;
  const bonded = (a: string, b: string) => scene.bonds.some((x) => bondKey(x.a, x.b) === bondKey(a, b));
  const mid = (a: string, b: string): Point => scale(add(at(a).p, at(b).p), 0.5);
  const reach = (id: string) => (at(id).r ? at(id).r + 3 : 6);

  // ── destino ──
  let target: Point;
  let stop: number;
  let targetAtom: string | null = null;
  let targetBond = '';
  const { from, to } = arrow;
  if (typeof to === 'string') {
    target = at(to).p;
    stop = reach(to);
    targetAtom = to;
  } else if (bonded(to[0], to[1])) {
    target = mid(to[0], to[1]);
    stop = 5;
    targetBond = bondKey(to[0], to[1]);
  } else {
    // enlace que todavía no existe
    const shared = typeof from === 'string' ? from : from.find((x) => to.includes(x));
    if (arrow.half || arrow.middle || shared === undefined) {
      target = mid(to[0], to[1]);
      stop = 4;
    } else {
      targetAtom = to[0] === shared ? to[1] : to[0];
      target = at(targetAtom).p;
      stop = reach(targetAtom);
    }
  }

  // ── origen ──
  let source: Point;
  let sourceBond = '';
  let sourceAtom = '';
  if (typeof from === 'string') {
    const marks = arrow.half
      ? scene.radicals.filter((r) => r.atom === from).map((r) => r.dot)
      : scene.pairs.filter((q) => q.atom === from).map((q) => scale(add(q.dots[0], q.dots[1]), 0.5));
    const best = marks.sort((a, b) => len(minus(a, target)) - len(minus(b, target)))[0];
    source = best ?? add(at(from).p, scale(norm(minus(target, at(from).p)), reach(from)));
    sourceAtom = from;
  } else {
    source = mid(from[0], from[1]);
    if (arrow.half) source = add(source, scale(norm(minus(target, source)), 6));
    sourceBond = bondKey(from[0], from[1]);
  }

  const distance = len(minus(target, source));
  const height = Math.max(17, Math.min(distance * 0.3, 40)) * (arrow.bend === undefined ? 1 : Math.abs(arrow.bend));

  // ── lo que la flecha no debería pisar ──
  const obstacles: Point[] = [];
  for (const la of scene.atoms.values()) {
    if (la.atom.id === targetAtom) continue;
    obstacles.push(la.p);
    if (la.side) obstacles.push(add(la.p, scale(dir(SIDE_ANGLE[la.sideAt]), 16)));
  }
  for (const c of scene.charges) obstacles.push(c.p);
  for (const q of scene.pairs) if (q.atom !== sourceAtom && q.atom !== targetAtom) obstacles.push(...q.dots);
  for (const b of scene.bonds) {
    const key = bondKey(b.a, b.b);
    if (key === sourceBond || key === targetBond) continue;
    obstacles.push(mid(b.a, b.b));
  }

  const build = (side: number) => {
    // primera aproximación para saber con qué dirección sale y llega
    const first = arc(source, target, side, height);
    const origin = add(source, scale(first.out, typeof from === 'string' ? 5 : 4));
    let gap = stop;
    // si hay un par libre justo donde llega, la punta se detiene antes
    if (targetAtom) {
      const arrival = angleOf(scale(first.into, -1));
      const crowded = scene.pairs.some(
        (q) => q.atom === targetAtom && gapBetween(q.angle, arrival) < 0.55,
      );
      if (crowded) gap += 5;
    }
    const tip = minus(target, scale(first.into, gap));
    const curve = arc(origin, tip, side, height);
    const points = Array.from({ length: 17 }, (_, i) => cubic(origin, curve.c1, curve.c2, tip, i / 16));
    return { origin, tip, ...curve, points };
  };

  let side = arrow.bend === undefined ? 0 : Math.sign(arrow.bend);
  if (!side) {
    const room = (s: number) => {
      const { points } = build(s);
      let cost = 0;
      for (const p of points.slice(2, -2)) {
        for (const o of obstacles) cost += Math.max(0, 17 - len(minus(p, o))) ** 2;
      }
      // empate: hacia arriba
      return cost + 0.05 * points[8][1];
    };
    side = room(1) <= room(-1) ? 1 : -1;
  }
  const { origin, c1, c2, tip, into } = build(side);
  // la línea termina dentro de la punta para que ésta quede afilada
  const end = minus(tip, scale(into, 5));
  const c2b = minus(c2, scale(into, 3));
  const line = `M${fmt(origin[0])} ${fmt(origin[1])}C${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2b[0])} ${fmt(c2b[1])} ${fmt(end[0])} ${fmt(end[1])}`;
  // la aleta de la media punta queda hacia afuera de la curva
  return { line, head: headPath(tip, into, arrow.half, -side), tip, curve: [origin, c1, c2, tip], half: arrow.half };
}

export function layout(drawing: Drawing): Scene {
  // Los pares libres no van donde llega la punta de una flecha: se hace una
  // primera pasada para saber desde dónde llega cada una y se acomoda de nuevo.
  const draft = place(drawing, new Map());
  const blocked = new Map<string, number[]>();
  drawing.arrows.forEach((arrow, i) => {
    if (typeof arrow.to !== 'string') return;
    const la = draft.atoms.get(arrow.to)!;
    const used = neighbours(drawing.bonds, arrow.to).length + la.atom.lp + la.atom.rad + (la.side ? 1 : 0);
    if (used >= 4) return;
    const tip = draft.arrows[i].tip;
    const centre = draft.atoms.get(arrow.to)!.p;
    blocked.set(arrow.to, [...(blocked.get(arrow.to) ?? []), angleOf(minus(tip, centre))]);
  });
  return blocked.size ? place(drawing, blocked) : draft;
}

function place(drawing: Drawing, blocked: Map<string, number[]>): Scene {
  const pos = new Map(drawing.atoms.map((a) => [a.id, scale(a.at, UNIT)] as [string, Point]));
  const atoms = new Map(drawing.atoms.map((a) => [a.id, labelAtom(a, drawing.bonds, pos)]));
  const scene: Scene = {
    atoms, bonds: drawing.bonds, pairs: [], radicals: [], charges: [], deltas: [], arrows: [],
    box: [0, 0, 1, 1], ts: drawing.ts, note: drawing.note,
  };

  for (const la of atoms.values()) {
    const { atom, p, r } = la;
    const taken = [...occupied(la, scene, drawing.bonds), ...(blocked.get(atom.id) ?? [])];
    // Primero el par que va a usar una flecha, mirando hacia su destino.
    const wishes: number[] = [];
    for (const arrow of drawing.arrows) {
      if (arrow.from !== atom.id) continue;
      const to = typeof arrow.to === 'string' ? arrow.to : (arrow.to.find((x) => x !== atom.id) ?? arrow.to[0]);
      const aim = angleOf(minus(atoms.get(to)!.p, p));
      wishes.push(...[0, 0.5, -0.5, 1, -1, 1.55, -1.55].map((d) => aim + d));
    }
    const radius = r + 4.5;
    const usedPairs: number[] = [];
    const nextAngle = () => {
      const all = [...taken, ...usedPairs];
      let angle: number;
      const first = !usedPairs.length && wishes.find((w) => all.every((t) => gapBetween(w, t) > 0.75));
      if (typeof first === 'number') angle = first;
      else angle = freeAngle(all, EIGHT);
      usedPairs.push(angle);
      return angle;
    };
    for (let i = 0; i < atom.rad; i++) {
      scene.radicals.push({ atom: atom.id, dot: add(p, scale(dir(nextAngle()), radius)) });
    }
    for (let i = 0; i < atom.lp; i++) {
      const angle = nextAngle();
      const centre = add(p, scale(dir(angle), radius));
      const across = scale(dir(angle + Math.PI / 2), 3.6);
      // en el estado de transición se omiten, como en los libros: sólo estorban
      if (!drawing.ts) scene.pairs.push({ atom: atom.id, angle, dots: [add(centre, across), minus(centre, across)] });
    }
    const delta = drawing.delta[atom.id];
    if (atom.q !== 0 || delta) {
      const all = [...taken, ...usedPairs];
      const angle = freeAngle(all, [-Math.PI / 4, (-3 * Math.PI) / 4, -Math.PI / 2, Math.PI / 4, (3 * Math.PI) / 4, Math.PI / 2, 0, Math.PI]);
      const where = add(p, scale(dir(angle), Math.max(r, 6) + (delta ? 13 : usedPairs.length ? 13 : 9)));
      if (delta) scene.deltas.push({ atom: atom.id, p: where, text: delta });
      else scene.charges.push({ atom: atom.id, p: where, text: `${Math.abs(atom.q) > 1 ? Math.abs(atom.q) : ''}${atom.q > 0 ? '+' : '−'}` });
    }
  }

  scene.arrows = drawing.arrows.map((arrow) => layoutArrow(arrow, scene));

  // ── caja ──
  const xs: number[] = [];
  const ys: number[] = [];
  const see = (x: number, y: number) => {
    xs.push(x);
    ys.push(y);
  };
  for (const la of atoms.values()) {
    const [x, y] = la.p;
    see(x - Math.max(la.ext.l, 4), y - Math.max(la.ext.u, 12));
    see(x + Math.max(la.ext.r, 4), y + Math.max(la.ext.d, 12));
  }
  for (const q of scene.pairs) for (const d of q.dots) see(d[0], d[1]);
  for (const c of [...scene.charges, ...scene.deltas]) see(c.p[0], c.p[1]);
  for (const a of scene.arrows) {
    const n = a.line.match(/-?\d+(\.\d+)?/g)!.map(Number);
    for (let i = 0; i <= 12; i++) {
      const p = cubic([n[0], n[1]], [n[2], n[3]], [n[4], n[5]], [n[6], n[7]], i / 12);
      see(p[0], p[1]);
    }
  }
  const pad = 16;
  const x0 = Math.min(...xs) - pad;
  const y0 = Math.min(...ys) - pad - (drawing.ts ? 6 : 0);
  scene.box = [x0, y0, Math.max(...xs) + pad - x0 + (drawing.ts ? 18 : 0), Math.max(...ys) + pad - y0];
  return scene;
}
