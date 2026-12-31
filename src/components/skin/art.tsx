import { type CSSProperties, type ElementType, type ReactNode, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

// The painted skin's shared pieces (styles in src/styles/skin.css). All of it is decoration:
// everything is hidden from screen readers and never takes a pointer.

/** Wisp art and the scenery masks, in public/images/skin. */
export const ART = {
  sleep: { src: '/images/skin/sleep.webp', w: 635, h: 302 },
  books: { src: '/images/skin/books.webp', w: 824, h: 408 },
  crawl: { src: '/images/skin/crawl.webp', w: 580, h: 364 },
  wave: { src: '/images/skin/wave.webp', w: 440, h: 555 },
  hello: { src: '/images/skin/hello.webp', w: 380, h: 406 },
  scarf: { src: '/images/skin/scarf.webp', w: 398, h: 450 },
  cheer: { src: '/images/skin/cheer.webp', w: 339, h: 400 },
  gift: { src: '/images/skin/gift.webp', w: 456, h: 280 },
  search: { src: '/images/skin/search.webp', w: 334, h: 400 },
  ultimate: { src: '/images/skin/ultimate.webp', w: 398, h: 494 },
  bf: { src: '/images/skin/bf.webp', w: 122, h: 105 },
  walk: { src: '/images/skin/walk.svg', w: 60, h: 60 },
} as const;

export type ArtName = keyof typeof ART;

/** A Wisp picture at a width in CSS pixels. */
export function Art({
  name,
  width,
  style,
  className = 'lit',
  eager,
}: {
  name: ArtName;
  width: number;
  style?: CSSProperties;
  className?: string;
  eager?: boolean;
}) {
  const a = ART[name];
  return (
    <img
      src={a.src}
      alt=""
      aria-hidden
      width={width}
      height={Math.round((width * a.h) / a.w)}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      style={style}
    />
  );
}

/** Absolute position inside a picture, as the mockup places things. */
export const at = (left: number, top: number, extra?: CSSProperties): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  ...extra,
});

const PAINTING = { w: 1774, h: 887 };

/** [scale, left, top] of the painting inside a crop, laid out for a 1280 px (or 390 px) wide page. */
export type Crop = [z: number, x: number, y: number];

// Wider pages scale the painting with the page, so the crop never runs out of painting.
const grow = (v: number, base: number) => {
  if (v === 0) return '0px';
  if (!base) return `${v}px`;
  const vw = `${((v / base) * 100).toFixed(3)}vw`;
  return v < 0 ? `min(${v}px, ${vw})` : `max(${v}px, ${vw})`;
};
const cropVars = ([z, x, y]: Crop, base: number, bottom: boolean) =>
  ({
    '--s': `${grow(PAINTING.w * z, base)} auto`,
    '--p': `${grow(x, base)} ${bottom ? '100%' : grow(y, base)}`,
  }) as CSSProperties;

/**
 * A crop of the painting. Give d for computers (1280 px layout) and p for phones (390 px layout);
 * with only one, it shows on that size alone.
 */
export function Scene({
  className = '',
  d,
  p,
  dStyle,
  pStyle,
  bottom = false,
  inBox = false,
}: {
  className?: string;
  d?: Crop;
  p?: Crop;
  dStyle?: CSSProperties;
  pStyle?: CSSProperties;
  /** Keep the foot of the painting on the crop's foot, however wide the page. */
  bottom?: boolean;
  /** Inside the 960 px column on computers, so it does not grow with the page there. */
  inBox?: boolean;
}) {
  return (
    <>
      {d && (
        <div
          aria-hidden
          className={`scn only-d ${className}`}
          style={{ ...cropVars(d, inBox ? 0 : 1280, bottom), ...dStyle }}
        />
      )}
      {p && (
        <div aria-hidden className={`scn only-p ${className}`} style={{ ...cropVars(p, 390, bottom), ...pStyle }} />
      )}
    </>
  );
}

/** The same random numbers on the server and in the browser. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Small lights that drift (still under reduced motion). */
export function Motes({
  n,
  style,
  big = 1,
  seed = 5,
  className = '',
}: {
  n: number;
  style: CSSProperties;
  big?: number;
  seed?: number;
  className?: string;
}) {
  const r = seeded(seed);
  const dots = Array.from({ length: n }, () => {
    const s = (5 + r() * r() * 13) * big;
    return {
      left: `${(r() * 100).toFixed(1)}%`,
      top: `${(r() * 100).toFixed(1)}%`,
      width: `${s.toFixed(1)}px`,
      height: `${s.toFixed(1)}px`,
      animationDelay: `-${(r() * 9).toFixed(1)}s`,
    };
  });
  return (
    <div aria-hidden className={`motes ${className}`} style={style}>
      {dots.map(d => (
        <i key={`${d.left}${d.top}`} style={d} />
      ))}
    </div>
  );
}

const GREENS = ['#557f33', '#6f9a3c', '#86ac49', '#a3c25a', '#c3d670', '#dfe493'];
const FLOWERS: [number, string][] = [
  [0.12, '#fffaf0'],
  [0.31, '#f6c9c0'],
  [0.72, '#fffaf0'],
  [0.9, '#f7d873'],
];

/** Brush-stroke grass and a few flowers in the painting's own greens; k is the size. */
export function Blades({
  left,
  top,
  width: w,
  k,
  seed = 11,
  className = '',
}: {
  left: number;
  top: number;
  width: number;
  k: number;
  seed?: number;
  className?: string;
}) {
  const r = seeded(seed);
  const X = (v: number) => v.toFixed(1);
  const blades: { d: string; fill: string; o: string }[] = [];
  for (let i = 0; i < w * 0.62; i++) {
    const x = r() * w;
    const e = Math.min(1, Math.min(x, w - x) / (60 * k) + 0.25);
    const clump = 0.55 + 0.45 * Math.sin(x / (17 * k)) * Math.sin(x / (7 * k) + 2);
    const y = (44 + r() * 16) * k;
    const len = (9 + r() * 24 * clump + 9 * clump) * k * e;
    const ln = (r() - 0.42) * 16 * k;
    const b = (1 + r() * 1.3) * k;
    blades.push({
      d: `M${X(x - b)} ${X(y)}Q${X(x + ln * 0.1)} ${X(y - len * 0.6)} ${X(x + ln)} ${X(y - len)}Q${X(x + ln * 0.45 + b)} ${X(y - len * 0.5)} ${X(x + b)} ${X(y)}z`,
      fill: GREENS[Math.min(5, Math.floor(r() * 4 + (y < 50 * k ? 0 : 1.6)))],
      o: X(0.65 + r() * 0.35),
    });
  }
  const flowers = FLOWERS.map(([f, c]) => ({ x: f * w, y: (24 + r() * 12) * k, c }));
  const q = 2.7 * k;
  return (
    <svg
      aria-hidden
      className={`blades ${className}`}
      style={{ left, top }}
      width={w}
      height={62 * k}
      viewBox={`0 0 ${w} ${62 * k}`}
    >
      {blades.map(b => (
        <path key={b.d} d={b.d} fill={b.fill} opacity={b.o} />
      ))}
      {flowers.map(({ x, y, c }) => (
        <g key={x}>
          <path d={`M${x} ${y}q2 ${12 * k} 0 ${24 * k}`} stroke="#6f9a3c" strokeWidth={1.3 * k} fill="none" />
          {[0, 72, 144, 216, 288].map(g => (
            <ellipse key={g} cx={x} cy={y - q} rx={q * 0.62} ry={q} fill={c} transform={`rotate(${g} ${x} ${y})`} />
          ))}
          <circle cx={x} cy={y} r={q * 0.5} fill="#e6b13f" />
        </g>
      ))}
    </svg>
  );
}

/** A strip of the painting across the foot of a section: fades in at the top, ends in dry brush. */
export function Band({ d, p, dh, ph }: { d: Crop; p: Crop; dh: number; ph: number }) {
  return <Scene className="band0" d={d} p={p} dStyle={{ height: dh }} pStyle={{ height: ph }} />;
}

/** A dab of paint behind a Wisp picture: a crop of the painting through a ragged mask. */
export function Daub({ w, h, z, sx, sy }: { w: number; h: number; z: number; sx: number; sy: number }) {
  const style: CSSProperties = {
    left: -34,
    top: -14,
    width: w + 68,
    height: h + 28,
    ['--s' as string]: `${PAINTING.w * z}px auto`,
    ['--p' as string]: `${-sx * z}px ${-sy * z}px`,
  };
  return <div aria-hidden className="scn daub" style={style} />;
}

/**
 * Wisp art laid out at w × h, scaled down on phones so it is at most mx wide (330 by default).
 */
export function Pic({ w, h, mx = 330, children }: { w: number; h: number; mx?: number; children: ReactNode }) {
  const style = { '--w': `${w}px`, '--h': `${h}px`, '--zp': Math.min(1, mx / w) } as CSSProperties;
  return (
    <div className="pic" aria-hidden style={style}>
      <div>{children}</div>
    </div>
  );
}

/** A butterfly that flutters about (still under reduced motion). */
export function Fly({ width, style }: { width: number; style: CSSProperties }) {
  return (
    <div className="fly ab" style={style}>
      <Art name="bf" width={width} />
    </div>
  );
}

/** The app's tick. */
export function Tick({ style }: { style?: CSSProperties }) {
  return (
    <svg className="tick" viewBox="0 0 24 24" aria-hidden style={style}>
      <path d="M4 13.5C6 14.7 7.5 16.5 8.6 18.8 11 12.5 14.5 8 20.5 4.5" />
    </svg>
  );
}

/**
 * A wobbly pencil outline drawn at its card's real size, twice, like a sketch. The card must be
 * position: relative (every .card is).
 */
export function Ink({ seed = 3 }: { seed?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    const card = svg?.parentElement;
    if (!svg || !card) return;
    let size = '';
    const draw = () => {
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      if (!w || `${w}x${h}` === size) return;
      size = `${w}x${h}`;
      const rnd = seeded(seed);
      const r = () => rnd() - 0.5;
      const loop = (j: number, o: number) => {
        const R = 20;
        const P: [number, number][] = [];
        const line = (x1: number, y1: number, x2: number, y2: number) => {
          const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 70));
          for (let i = 0; i <= n; i++) P.push([x1 + ((x2 - x1) * i) / n + r() * j, y1 + ((y2 - y1) * i) / n + r() * j]);
        };
        line(R + o, o, w - R, o);
        line(w - o, R, w - o, h - R);
        line(w - R, h - o, R, h - o);
        line(o, h - R, o, R);
        P.push([R * 0.35 + o, R * 0.3 + o], [R + o + 14, o - 2.5 + r() * 3]);
        const f = (v: number) => v.toFixed(1);
        let d = `M${f(P[0][0])},${f(P[0][1])}`;
        for (let i = 1; i < P.length - 1; i++) {
          const a = P[i];
          const b = P[i + 1];
          d += `Q${f(a[0])},${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
        }
        return d;
      };
      const a = loop(3.2, 1);
      svg.setAttribute('width', String(w));
      svg.setAttribute('height', String(h));
      svg.innerHTML = `<path class="f" d="${a}"/><path class="a" d="${a}"/><path class="b" d="${loop(5, 2.5)}"/>`;
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(card);
    return () => ro.disconnect();
  }, [seed]);
  return <svg ref={ref} className="ink" aria-hidden />;
}

let cards = 0;

/** A pencil card: the paper shows through a hand-drawn outline. solid fills it with paper (cards inside pictures). */
export function Card({
  as: Tag = 'div',
  className = '',
  style,
  seed,
  children,
}: {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  seed?: number;
  children: ReactNode;
}) {
  // Each card gets its own wobble; the seed only has to differ between neighbours.
  const s = useRef(seed ?? 3 + (cards++ % 7) * 101);
  return (
    <Tag className={`card ${className}`} style={style}>
      <Ink seed={s.current} />
      {children}
    </Tag>
  );
}

/** The red cross and blue tick marks beside a heading. */
export function Mark({ ok }: { ok?: boolean }) {
  return <span className={`mk0 ${ok ? 'yes' : 'no'}`}>{ok ? <Check size={17} /> : <X size={17} />}</span>;
}

/** A section of a skin page; art sits behind the centred column. */
export function Sec({
  className = '',
  style,
  art,
  id,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  art?: ReactNode;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`sec ${className}`} style={style}>
      {art}
      <div className="box">{children}</div>
    </section>
  );
}

/** A list line with the app's tick. */
export function Perk({ children }: { children: ReactNode }) {
  return (
    <li className="perk">
      <Tick />
      <span>{children}</span>
    </li>
  );
}

/** Room under a section for the painted band at its foot, on computers and phones. */
export const pads = (d: number, p: number, zIndex?: number) =>
  ({ '--pb': `${d}px`, '--pbp': `${p}px`, zIndex }) as CSSProperties;
