import { memo, type ReactNode } from 'react';
import { bondKey, type Bond, type Point } from './chem';
import { fmt, TAG_SIZE, type LaidAtom, type Scene } from './geometry';
import { lerp } from './math';
import { SvgText } from './SvgText';
import { advanceOf } from './glyphMetrics';

const COLORS: Record<string, string> = {
  O: 'var(--oxygen)',
  N: 'var(--nitrogen)',
  Br: 'var(--bromine)',
  Cl: 'var(--chlorine)',
  Mg: 'var(--magnesium)',
  P: 'var(--phosphorus)',
  S: 'var(--sulfur)',
  B: 'var(--ink)',
};
const colorOf = (el: string) => COLORS[el] ?? 'var(--text)';

export interface MechanismSvgProps {
  /** dibujo actual */
  a: Scene;
  /** dibujo hacia el que se transforma */
  b?: Scene;
  /** 0 = a, 1 = b */
  morph?: number;
  /** avance de las flechas de `a` (0 a 1); null = sin flechas */
  arrows?: number | null;
  box: [number, number, number, number];
  title: string;
}

type Ext = LaidAtom['ext'];

/** Distancia desde el átomo hasta el borde de su etiqueta, en la dirección (ux, uy). */
function clip(e: Ext, ux: number, uy: number): number {
  const x = ux > 0 ? e.r / ux : ux < 0 ? e.l / -ux : Infinity;
  const y = uy > 0 ? e.d / uy : uy < 0 ? e.u / -uy : Infinity;
  return Math.min(x, y);
}

function BondShape({ bond, p, q, ep, eq }: { bond: Bond; p: Point; q: Point; ep: Ext; eq: Ext }) {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const rp = clip(ep, ux, uy);
  const rq = clip(eq, -ux, -uy);
  const x1 = p[0] + ux * rp;
  const y1 = p[1] + uy * rp;
  const x2 = q[0] - ux * rq;
  const y2 = q[1] - uy * rq;
  const nx = -uy;
  const ny = ux;
  const stroke = { stroke: 'var(--ink)', strokeWidth: 2.2, strokeLinecap: 'round' as const };

  if (bond.partial) {
    return <line x1={fmt(x1)} y1={fmt(y1)} x2={fmt(x2)} y2={fmt(y2)} {...stroke} strokeDasharray="3 6" />;
  }
  // la cuña apunta desde el átomo `a` de la definición
  if (bond.style === 'wedge') {
    return (
      <path
        d={`M${fmt(x1)} ${fmt(y1)}L${fmt(x2 + nx * 5)} ${fmt(y2 + ny * 5)}L${fmt(x2 - nx * 5)} ${fmt(y2 - ny * 5)}Z`}
        fill="var(--ink)"
      />
    );
  }
  if (bond.style === 'hash') {
    return (
      <g stroke="var(--ink)" strokeWidth={1.8} strokeLinecap="round">
        {[1, 2, 3, 4, 5, 6].map((k) => {
          const f = k / 6.4;
          const x = x1 + (x2 - x1) * f;
          const y = y1 + (y2 - y1) * f;
          const half = 1 + 4.5 * f;
          return <line key={k} x1={fmt(x + nx * half)} y1={fmt(y + ny * half)} x2={fmt(x - nx * half)} y2={fmt(y - ny * half)} />;
        })}
      </g>
    );
  }
  if (bond.piPartial) {
    return (
      <g {...stroke}>
        <line x1={fmt(x1 - nx * 3.2)} y1={fmt(y1 - ny * 3.2)} x2={fmt(x2 - nx * 3.2)} y2={fmt(y2 - ny * 3.2)} />
        <line x1={fmt(x1 + nx * 3.2)} y1={fmt(y1 + ny * 3.2)} x2={fmt(x2 + nx * 3.2)} y2={fmt(y2 + ny * 3.2)} strokeDasharray="3 6" />
      </g>
    );
  }
  const offsets = bond.order === 3 ? [-5, 0, 5] : bond.order === 2 ? [-3.2, 3.2] : [0];
  return (
    <g {...stroke}>
      {offsets.map((o) => (
        <line key={o} x1={fmt(x1 + nx * o)} y1={fmt(y1 + ny * o)} x2={fmt(x2 + nx * o)} y2={fmt(y2 + ny * o)} />
      ))}
    </g>
  );
}

function Label({ la, p }: { la: LaidAtom; p: Point }) {
  if (!la.symbol) return null;
  if (la.atom.tag) return <SvgText text={la.symbol} x={p[0]} y={p[1]} size={TAG_SIZE} fill="var(--residue)" />;
  const half = advanceOf(la.symbol, 18) / 2;
  const [dx, dy, anchor] = {
    right: [half, 0, 'start'],
    left: [-half, 0, 'end'],
    down: [0, 17, 'middle'],
    up: [0, -17, 'middle'],
  }[la.sideAt] as [number, number, 'start' | 'end' | 'middle'];
  return (
    <g fill={colorOf(la.atom.el)}>
      <SvgText text={la.symbol} x={p[0]} y={p[1]} size={18} />
      {la.side && <SvgText text={la.side} x={p[0] + dx} y={p[1] + dy} size={18} anchor={anchor} />}
    </g>
  );
}

/** Todo lo que cuelga de un átomo (pares, radicales, cargas), relativo a él. */
function Marks({ scene, id, p }: { scene: Scene; id: string; p: Point }) {
  const la = scene.atoms.get(id);
  if (!la) return null;
  const shift = (q: Point): Point => [q[0] - la.p[0] + p[0], q[1] - la.p[1] + p[1]];
  const color = colorOf(la.atom.el);
  const dots: Point[] = [
    ...scene.pairs.filter((x) => x.atom === id).flatMap((x) => x.dots),
    ...scene.radicals.filter((x) => x.atom === id).map((x) => x.dot),
  ];
  return (
    <>
      {dots.map((d, i) => {
        const [x, y] = shift(d);
        return <circle key={i} cx={fmt(x)} cy={fmt(y)} r={2.1} fill={color} />;
      })}
      {scene.charges
        .filter((c) => c.atom === id)
        .map((c) => {
          const [x, y] = shift(c.p);
          // ±1 va dentro de un círculo; 2+ y más, escrito
          if (c.text.length > 1) return <SvgText key="q" text={c.text} x={x} y={y} size={13} fill={color} />;
          return (
            <g key="q">
              <circle cx={fmt(x)} cy={fmt(y)} r={6.5} fill="none" stroke={color} strokeWidth={1.2} />
              <path
                d={c.text === '+' ? `M${fmt(x - 3.6)} ${fmt(y)}h7.2M${fmt(x)} ${fmt(y - 3.6)}v7.2` : `M${fmt(x - 3.6)} ${fmt(y)}h7.2`}
                stroke={color}
                strokeWidth={1.4}
              />
            </g>
          );
        })}
      {scene.deltas
        .filter((c) => c.atom === id)
        .map((c) => {
          const [x, y] = shift(c.p);
          return <SvgText key="d" text={c.text} x={x} y={y} size={13} fill={color} />;
        })}
    </>
  );
}

function faded(opacity: number, key: string, children: ReactNode) {
  if (opacity <= 0.001) return null;
  return (
    <g key={key} opacity={opacity < 0.999 ? fmt(opacity * 10) / 10 : undefined}>
      {children}
    </g>
  );
}

export const MechanismSvg = memo(function MechanismSvg({ a, b, morph = 0, arrows = null, box, title }: MechanismSvgProps) {
  const next = b ?? a;
  const m = b ? morph : 0;
  const ids = [...new Set([...a.atoms.keys(), ...next.atoms.keys()])];
  const position = new Map<string, Point>(
    ids.map((id) => {
      const from = a.atoms.get(id) ?? next.atoms.get(id)!;
      const to = next.atoms.get(id) ?? from;
      return [id, [lerp(from.p[0], to.p[0], m), lerp(from.p[1], to.p[1], m)]];
    }),
  );
  const extent = (id: string): Ext => {
    const from = (a.atoms.get(id) ?? next.atoms.get(id)!).ext;
    const to = next.atoms.get(id)?.ext ?? from;
    return { l: lerp(from.l, to.l, m), r: lerp(from.r, to.r, m), u: lerp(from.u, to.u, m), d: lerp(from.d, to.d, m) };
  };

  const keys = (bonds: Bond[]) => new Map(bonds.map((x) => [bondKey(x.a, x.b), x]));
  const bondsA = keys(a.bonds);
  const bondsB = keys(next.bonds);
  const same = (x?: Bond, y?: Bond) =>
    Boolean(x && y && x.order === y.order && x.style === y.style && x.partial === y.partial && x.piPartial === y.piPartial);
  const draw = (bond: Bond, key: string, opacity: number) =>
    faded(
      opacity,
      key,
      <BondShape bond={bond} p={position.get(bond.a)!} q={position.get(bond.b)!} ep={extent(bond.a)} eq={extent(bond.b)} />,
    );

  return (
    <svg
      viewBox={box.map(fmt).join(' ')}
      className="mech-svg"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <g>
        {[...new Set([...bondsA.keys(), ...bondsB.keys()])].map((key) => {
          const x = bondsA.get(key);
          const y = bondsB.get(key);
          if (same(x, y)) return draw(x!, key, 1);
          return (
            <g key={key}>
              {x && draw(x, 'a', 1 - m)}
              {y && draw(y, 'b', m)}
            </g>
          );
        })}
      </g>
      {ids.map((id) => {
        const x = a.atoms.get(id);
        const y = next.atoms.get(id);
        const p = position.get(id)!;
        const text = (la?: LaidAtom) => (la ? `${la.symbol}|${la.side}|${la.sideAt}` : '');
        return (
          <g key={id}>
            {text(x) === text(y) ? (
              <Label la={x!} p={p} />
            ) : (
              <>
                {x && faded(1 - m, 'la', <Label la={x} p={p} />)}
                {y && faded(m, 'lb', <Label la={y} p={p} />)}
              </>
            )}
            {x && faded(1 - m, 'ma', <Marks scene={a} id={id} p={p} />)}
            {b && y && faded(m, 'mb', <Marks scene={next} id={id} p={p} />)}
          </g>
        );
      })}
      {arrows !== null &&
        arrows > 0 &&
        faded(
          1 - m * 3,
          'arrows',
          a.arrows.map((arrow, i) => (
              <g key={i}>
                <path
                  d={arrow.line}
                  fill="none"
                  stroke="var(--e)"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={arrows < 1 ? '1 2' : undefined}
                  strokeDashoffset={arrows < 1 ? 1 - arrows : undefined}
                />
                {arrows > 0.92 && <path d={arrow.head} fill="var(--e)" />}
              </g>
          )),
        )}
      {a.ts &&
        faded(
          1 - m,
          'ts',
          <SvgText text="‡" x={a.box[0] + a.box[2] - 14} y={a.box[1] + 12} size={18} fill="var(--text-muted)" />,
        )}
    </svg>
  );
});
