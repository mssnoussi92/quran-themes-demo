// « تلات قمصان » · Three Shirts (docs/scripts/yusuf.md; script validated by the owner on 2026-12-03): the story of
// Yusuf عليه السلام told by its three shirts. Nobody is drawn, ever: one clear thing in a dark picture, the shirt, which
// moves as cloth does, over a painted set (content/sets/yusuf.yaml and yusuf-wide.yaml, the sober look he chose on
// 2026-12-03: « B · sober »). The life example of each short is an object too (a phone's screen); far camels are
// silhouettes with no rider. The first frame of each short is the one he validated that day, with the shirt as drawn.
//
// A quiet engine (`quiet`): a scene is one or several painted sets under a slow camera, what is tied to a set (drawn
// once, in the short's frame, it follows the set into the film's frame: MARKS), and what is drawn over it. Scenes cross
// one into the next with no dark frame between them. The same scenes make the short (9:16) and the film (16:9, the
// picture on the left, its text on the right); the film's own pictures are at the end of each table.
import React from "react";
import { Easing, interpolate, staticFile } from "remotion";
import { FONT, loadFonts } from "../fonts";
import type { Drawn, LayoutOverride } from "./Trial";

loadFonts();

const GOLD = "#f2c66d";
const INK = "#2e2619";
const NIGHT = "#060814";
const WARM = "#ffdf9a";
const CLOTH = { light: "#f3ead6", mid: "#e2d7bd", dark: "#c9bc9d", fold: "#a99b7c", blood: "#9b1e1a", clot: "#6c1411" };
const HEAVY = `${FONT.sketch}, ${FONT.sketchLatin}, ${FONT.arabic}`;
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 → 1 between the seconds a and b, eased. */
const ease = (u: number, a: number, b: number) => interpolate(u, [a, b], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
/** 0 → 1 from the second a, a little past 1 and back: something appears. */
const pop = (u: number, a: number, d = 0.4) => {
  const k = Math.max(0, Math.min(1, (u - a) / d));
  return k === 0 ? 0 : 1 - Math.pow(1 - k, 3) * Math.cos(k * Math.PI * 1.6);
};
const Pop: React.FC<{ x: number; y: number; k: number; children: React.ReactNode }> = ({ x, y, k, children }) =>
  k <= 0.001 ? null : <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>{children}</g>;
/** An id for a gradient or a mask of one drawing (two shirts glow in the same picture). */
const useUid = (name: string) => `yu-${name}-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/** A light with no edge: it fades from its middle (`o`) to nothing. */
const Soft: React.FC<{ cx: number; cy: number; rx: number; ry?: number; colour?: string; o?: number; screen?: boolean }> = ({ cx, cy, rx, ry = rx, colour = WARM, o = 1, screen }) => {
  const id = useUid("soft");
  return o <= 0.004 ? null : (
    <>
      <defs><radialGradient id={id}><stop offset="0" stopColor={colour} stopOpacity={o} /><stop offset="0.55" stopColor={colour} stopOpacity={o * 0.42} /><stop offset="1" stopColor={colour} stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} style={screen ? { mixBlendMode: "screen" } : undefined} />
    </>
  );
};

// ------------------------------------------------------------------------------------------------------- the shirt

type ShirtProps = {
  x: number; y: number; s?: number;
  /** Seen from behind (no opening at the neck). */
  back?: boolean;
  /** 0 to 1: the tear down its back, from the collar to the hem. */
  torn?: number;
  /** The false blood on its front (a number: how much of it is left). */
  stained?: boolean | number;
  /** -1 to 1: where the air pushes its hem. */
  sway?: number;
  /** 0: its sleeves hang; 1: spread out, the shirt laid flat. */
  spread?: number;
  /** 0 to 1: a soft light behind it. */
  glow?: number;
  /** Only its shape, in this colour: a shirt not there yet. */
  shade?: string;
  /** 0 to 1: a line of light that has run this far along its seams. */
  seams?: number;
  /** 0 to 1: the edges of its tear lit. */
  lit?: number };

/** The shirt, its collar at (x, y): a long plain tunic, light, the only clear thing of the picture. */
export const Shirt: React.FC<ShirtProps> = ({ x, y, s = 1, back, torn = 0, stained, sway = 0, spread = 0, glow = 0, shade, seams = 0, lit = 0 }) => {
  const halo = useUid("glow");
  const w = sway * 16;
  const blood = stained === true ? 1 : stained || 0;
  const body = `M -150 0 Q -100 -26 -56 -22 Q 0 ${back ? -8 : 28} 56 -22 Q 100 -26 150 0 L ${188 + w} 540 Q ${92 + w} 574 ${w} 562 Q ${-92 + w} 550 ${-188 + w} 540 Z`;
  const sleeve = (side: 1 | -1) => {
    const [cx, cy] = [lerp(238 + side * w * 0.3, 344, spread), lerp(252, 92, spread)];            // the cuff's outer corner
    const [ix, iy] = [lerp(170 + side * w * 0.3, 318, spread), lerp(264, 166, spread)];           // and its inner one
    return `M ${side * 150} 0 Q ${side * lerp(216, 250, spread)} ${lerp(40, 14, spread)} ${side * cx} ${cy} L ${side * ix} ${iy} Q ${side * lerp(150, 220, spread)} ${lerp(150, 130, spread)} ${side * 134} 98 Z`;
  };
  // the tear: two ragged edges that part in the middle
  const rag: [number, number][] = [[0, -6], [-14, 58], [-5, 128], [-18, 208], [-7, 300], [-20, 388], [-9, 470], [-16, 552]];
  const gap = (py: number) => torn * (7 + 26 * Math.sin((Math.PI * Math.max(0, py)) / 552));
  const tear = `M ${rag.map(([px, py]) => `${px - gap(py)} ${py}`).join(" L ")} L ${[...rag].reverse().map(([px, py]) => `${px + gap(py)} ${py}`).join(" L ")} Z`;
  if (shade) {
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d={`${sleeve(-1)} ${sleeve(1)} ${body}`} fill={shade} />
        {back && torn > 0.01 ? <path d={tear} fill="none" stroke="#8d93ad" strokeWidth={3} strokeLinejoin="round" opacity={0.55} /> : null}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 ? (
        <>
          <defs><radialGradient id={halo}><stop offset="0" stopColor="#fff3d2" stopOpacity={0.5 * glow} /><stop offset="1" stopColor="#fff3d2" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={0} cy={270} rx={470} ry={520} fill={`url(#${halo})`} />
        </>
      ) : null}
      <path d={sleeve(-1)} fill={CLOTH.mid} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={sleeve(1)} fill={CLOTH.mid} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={body} fill={CLOTH.light} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* the side away from the light, and a few folds */}
      <path d={`M 150 0 L ${188 + w} 540 Q ${150 + w} 556 ${112 + w} 562 Q 120 300 96 -10 Z`} fill={CLOTH.mid} opacity={0.85} />
      <path d={`M -70 70 Q -84 300 ${-96 + w} 536 M 34 110 Q 50 320 ${62 + w} 552 M -12 240 Q -18 400 ${-22 + w} 556`} stroke={CLOTH.fold} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      {back ? (
        <path d="M -56 -22 Q 0 -4 56 -22" stroke={INK} strokeWidth={5} fill="none" />
      ) : (
        <>
          <path d="M -56 -22 Q 0 32 56 -22" stroke={INK} strokeWidth={5} fill="none" />
          <path d="M 0 30 L 0 128" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </>
      )}
      {blood > 0.01 && !back ? (
        <g opacity={blood}>
          <path d="M -96 120 q 30 -34 70 -14 q 44 -10 50 30 q 24 40 -14 62 q -10 44 -58 30 q -52 6 -56 -40 q -22 -38 8 -68 Z" fill={CLOTH.blood} stroke={CLOTH.clot} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 40 262 q 40 -22 66 10 q 30 30 2 60 q -22 34 -62 14 q -38 -24 -6 -84 Z" fill={CLOTH.blood} stroke={CLOTH.clot} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -60 372 q 34 -18 56 12 q 16 34 -18 46 q -40 10 -50 -22 q -4 -22 12 -36 Z" fill={CLOTH.blood} stroke={CLOTH.clot} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -20 196 q 4 30 -6 52 M 86 334 q 6 26 0 44 M -84 150 q -18 22 -14 52" stroke={CLOTH.blood} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      {back && torn > 0.01 ? (
        <g>
          <path d={tear} fill="#17110c" stroke={lit > 0.01 ? GOLD : INK} strokeWidth={4 + 4 * lit} strokeLinejoin="round" style={lit > 0.01 ? { filter: `drop-shadow(0 0 ${14 * lit}px rgba(255,214,130,.95))` } : undefined} />
          {rag.slice(1, -1).map(([px, py], i) => <path key={i} d={`M ${px + (i % 2 ? 1 : -1) * gap(py)} ${py} l ${(i % 2 ? 1 : -1) * 16} ${8 - (i % 3) * 8}`} stroke={CLOTH.fold} strokeWidth={3} strokeLinecap="round" />)}
        </g>
      ) : null}
      {seams > 0.005 ? (
        // every seam, followed by a line of light: the two sides and the hem, then the sleeves
        <g fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="butt" style={{ filter: "drop-shadow(0 0 9px rgba(255,214,130,.9))" }}>
          <path d={`M -150 0 L ${-188 + w} 540 Q ${-92 + w} 550 ${w} 562 Q ${92 + w} 574 ${188 + w} 540 L 150 0`} pathLength={1} strokeDasharray={`${Math.min(1, seams * 1.4)} 1`} />
          <path d={`M -150 0 Q ${-lerp(216, 250, spread)} ${lerp(40, 14, spread)} ${-lerp(238, 344, spread)} ${lerp(252, 92, spread)}`} pathLength={1} strokeDasharray={`${Math.max(0, Math.min(1, seams * 3.2 - 2.1))} 1`} />
          <path d={`M 150 0 Q ${lerp(216, 250, spread)} ${lerp(40, 14, spread)} ${lerp(238, 344, spread)} ${lerp(252, 92, spread)}`} pathLength={1} strokeDasharray={`${Math.max(0, Math.min(1, seams * 3.2 - 2.1))} 1`} />
        </g>
      ) : null}
    </g>
  );
};

/** The shirt folded, its middle at (x, y): what a traveller carries. */
export const ShirtFolded: React.FC<{ x: number; y: number; s?: number; glow?: number; stained?: boolean }> = ({ x, y, s = 1, glow = 0, stained }) => {
  const halo = useUid("fold");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 ? (
        <>
          <defs><radialGradient id={halo}><stop offset="0" stopColor="#fff3d2" stopOpacity={0.75 * glow} /><stop offset="1" stopColor="#fff3d2" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={0} cy={0} rx={330} ry={250} fill={`url(#${halo})`} />
        </>
      ) : null}
      <rect x={-132} y={-64} width={264} height={156} rx={18} fill={CLOTH.dark} stroke={INK} strokeWidth={6} />
      <rect x={-136} y={-84} width={272} height={156} rx={18} fill={CLOTH.light} stroke={INK} strokeWidth={6} />
      <path d="M -46 -84 Q 0 -40 46 -84" stroke={INK} strokeWidth={5} fill={CLOTH.mid} />
      <path d="M 0 -58 L 0 0 M -92 -84 L -92 72 M 92 -84 L 92 72" stroke={CLOTH.fold} strokeWidth={4} strokeLinecap="round" />
      {stained ? <path d="M 30 -30 q 34 -16 54 12 q 18 32 -12 50 q -34 16 -56 -10 q -16 -30 14 -52 Z" fill={CLOTH.blood} stroke={CLOTH.clot} strokeWidth={5} strokeLinejoin="round" /> : null}
    </g>
  );
};

/** The shirt on its hanger, its collar at (x, y). `angle` (radians): how far it has turned on itself, 0 seen from behind;
 * a turned shirt shows its front, which has no tear. */
const Hung: React.FC<{ x: number; y: number; s?: number; angle?: number; torn?: number; sway?: number; glow?: number; lit?: number }> = ({ x, y, s = 1.02, angle = 0, torn = 1, sway = 0, glow = 1, lit = 0 }) => {
  const k = s / 1.02;
  const c = Math.cos(angle);
  return (
    <g>
      <path d={`M ${x - 160 * k} ${y - 28 * k} L ${x + 160 * k} ${y - 28 * k}`} stroke="#1c140e" strokeWidth={12 * k} strokeLinecap="round" />
      <path d={`M ${x} ${y - 28 * k} L ${x} ${y - 72 * k}`} stroke="#1c140e" strokeWidth={8 * k} strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) scale(${Math.max(0.04, Math.abs(c))} 1) translate(${-x} ${-y})`}>
        <Shirt x={x} y={y} s={s} back={c >= 0} torn={c >= 0 ? torn : 0} sway={sway} glow={glow} lit={c >= 0 ? lit : 0} />
      </g>
    </g>
  );
};

/** A camel far away, in shadow, its feet at (x, y): no rider, ever. */
const FarCamel: React.FC<{ x: number; y: number; s?: number; colour?: string }> = ({ x, y, s = 1, colour = "#231a26" }) => (
  <path transform={`translate(${x} ${y}) scale(${s}) translate(-50 -80)`} fill={colour}
    d="M 2 62 Q 2 40 14 34 Q 24 30 30 22 Q 40 4 50 20 Q 60 28 68 28 Q 74 26 76 10 L 79 -6 Q 82 -14 92 -12 L 99 -8 L 98 -2 L 88 0 L 86 22 Q 86 40 76 46 L 77 80 L 72 80 L 70 52 L 64 52 L 62 80 L 57 80 L 57 54 L 28 54 L 27 80 L 22 80 L 21 54 L 16 54 L 14 80 L 9 80 L 9 52 Q 4 52 4 66 Z" />
);

// ---------------------------------------------------------------------------------------------- what else is drawn

/** Whose story a short tells, written over the title of its first frame, in the short itself only (`alone` of a
 * context): the voice names Yusuf at its second line, about 4 s in. */
const FROM = "من قصة يوسف عليه السلام";
/** The title drawn on the first frame of a short; `above`: a line over it, between two rules, under the row of the
 * series' name (which ends near y = 300): the title is then written at 80 % and ends at the same height. */
const Title: React.FC<{ lines: [string, string]; o: number; above?: string }> = ({ lines, o, above }) => {
  if (o <= 0.01) return null;
  const k = above ? 0.8 : 1;
  return (
    <g opacity={o} fontFamily={HEAVY} fontWeight={900} textAnchor="middle" style={{ direction: "rtl" }} stroke="rgba(8,9,20,.92)" strokeWidth={12} strokeLinejoin="round" paintOrder="stroke">
      {above ? (
        <g>
          <text x={540} y={352} fontSize={46} fontWeight={700} fill={GOLD} strokeWidth={9}>{above}</text>
          {[-1, 1].map((d) => <path key={d} d={`M ${540 + d * (above.length * 12 + 30)} 337 h ${d * 64}`} stroke={GOLD} strokeWidth={3} strokeLinecap="round" opacity={0.8} />)}
        </g>
      ) : null}
      <text x={540} y={above ? 458 : 430} fontSize={(lines[0].length > 10 ? 104 : 128) * k} fill="#fff">{lines[0]}</text>
      <text x={540} y={574} fontSize={(lines[1].length > 9 ? 112 : 132) * k} fill={GOLD}>{lines[1]}</text>
    </g>
  );
};

const THREAD = "M 300 934 C 470 850 560 1040 700 1010 S 930 1150 880 1290";
/** The thread of wind from the folded shirt to the house: dashes that travel along it. `grow`: how far it has come. */
/** The same thread on the film's painting of the desert (the house at its left edge, the caravan on the far ridge at the
 * right of the sun): in that painting's own coordinates. */
const THREAD_WIDE = "M 786 566 C 700 470 620 610 510 566 S 330 500 262 584";
const Thread: React.FC<{ t: number; grow?: number; o?: number; wide?: boolean }> = ({ t, grow = 1, o = 1, wide }) => {
  const id = useUid("thread");
  const [d, k] = wide ? [THREAD_WIDE, 0.62] : [THREAD, 1];
  const curls = wide ? ["M 510 566 q -18 -24 -40 -10", "M 262 584 q 16 18 34 6"] : ["M 700 1010 q 30 -34 62 -10", "M 880 1290 q -30 26 -58 6"];
  return o * grow <= 0.005 ? null : (
    <g opacity={o}>
      <mask id={id} maskUnits="userSpaceOnUse" x={-200} y={-200} width={2400} height={2400}>
        <path d={d} pathLength={1} strokeDasharray={`${grow} 1`} stroke="#fff" strokeWidth={70 * k} fill="none" />
      </mask>
      <g mask={`url(#${id})`}>
        <path d={d} stroke="#fbf0d2" strokeWidth={7 * k} fill="none" strokeLinecap="round" strokeDasharray={`${34 * k} ${22 * k}`} strokeDashoffset={-t * 44 * k} opacity={0.9} style={{ filter: "drop-shadow(0 0 10px rgba(255,236,190,.9))" }} />
      </g>
      {grow > 0.5 ? <path d={curls[0]} stroke="#fbf0d2" strokeWidth={6 * k} fill="none" strokeLinecap="round" opacity={0.8 * ease(grow, 0.5, 0.6)} /> : null}
      {grow > 0.97 ? <path d={curls[1]} stroke="#fbf0d2" strokeWidth={6 * k} fill="none" strokeLinecap="round" opacity={0.8} /> : null}
    </g>
  );
};

/** The caravan far away: three camels in shadow, the folded shirt on one saddle, the one clear thing. `go`: how far it
 * has walked, in pixels. */
const Caravan: React.FC<{ go?: number; t: number; glow?: number }> = ({ go = 0, t, glow = 1 }) => (
  <g transform={`translate(${go} 0)`}>
    {[150, 268, 392].map((cx, i) => <FarCamel key={cx} x={cx} y={1010 - i * 8 + Math.sin(t * 2.2 + i * 2) * 1.5} s={1.25 - i * 0.08} />)}
    <ShirtFolded x={270} y={938} s={0.2} glow={glow} />
  </g>
);

/** A phone's screen, upright, its middle at (x, y); what is on it is drawn from its top left corner. Nobody, no name. */
const Screen: React.FC<{ x: number; y: number; w?: number; h?: number; r?: number; on?: number; children?: React.ReactNode }> = ({ x, y, w = 560, h = 980, r = 0, on = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + 32} rx={66} fill="#0b0d14" stroke="#3a3f50" strokeWidth={5} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={50} fill="#05060a" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={50} fill="#171b28" opacity={on} />
    <g transform={`translate(${-w / 2} ${-h / 2})`} opacity={on}>{children}</g>
    <rect x={-64} y={-h / 2 + 16} width={128} height={20} rx={10} fill="#05060a" />
  </g>
);
/** The top of a conversation: a grey disc (no face), a bar where a name would be. */
const Contact: React.FC<{ w: number }> = ({ w }) => (
  <g>
    <rect x={0} y={0} width={w} height={186} rx={50} fill="#20253a" /><rect x={0} y={100} width={w} height={86} fill="#20253a" />
    <circle cx={w - 84} cy={112} r={40} fill="#4a5166" />
    <rect x={w - 362} y={84} width={216} height={24} rx={12} fill="#7c849c" />
  </g>
);
/** A message with nothing to read in it: grey lines. */
const Lines: React.FC<{ x: number; y: number; w: number; fill: string; rows?: number; edge?: string }> = ({ x, y, w, fill, rows = 2, edge }) => (
  <g>
    <rect x={x} y={y} width={w} height={46 + rows * 36} rx={28} fill={fill} stroke={edge} strokeWidth={edge ? 5 : 0} />
    {Array.from({ length: rows }, (_, i) => <rect key={i} x={x + 30} y={y + 32 + i * 36} width={(i === rows - 1 ? 0.55 : 1) * (w - 60)} height={12} rx={6} fill="#ffffff" opacity={0.5} />)}
  </g>
);

/** Iron bars, come down from above (`k`: 0 to 1). */
const Bars: React.FC<{ k: number; o?: number }> = ({ k, o = 1 }) => k <= 0.005 ? null : (
  <g transform={`translate(0 ${(k - 1) * 1500})`} opacity={o}>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <g key={i}>
        <rect x={136 + i * 130} y={-40} width={28} height={1560} fill="#14141c" stroke="#30313f" strokeWidth={3} />
        <rect x={142 + i * 130} y={-40} width={6} height={1560} fill="#4a4c5e" opacity={0.55} />
      </g>
    ))}
    {[430, 1290].map((y) => <rect key={y} x={90} y={y} width={900} height={30} rx={6} fill="#14141c" stroke="#30313f" strokeWidth={3} />)}
  </g>
);

/** An empty speech bubble, its middle at (x, y); its tail goes down toward the middle of the picture. */
const Bubble: React.FC<{ x: number; y: number; k: number; w?: number; h?: number; dots?: number }> = ({ x, y, k, w = 270, h = 180, dots = 0 }) => {
  const side = x < 540 ? 1 : -1;
  return (
    <Pop x={x} y={y} k={k}>
      <path d={`M ${x + side * 40} ${y + h / 2 - 6} l ${side * 64} 70 l ${-side * 8} -70 Z`} fill="#e9e4d6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={62} fill="#e9e4d6" stroke={INK} strokeWidth={6} />
      <path d={`M ${x + side * 34} ${y + h / 2 - 3} l ${side * 52} 0`} stroke="#e9e4d6" strokeWidth={9} />
      {[0, 1, 2].map((i) => (i < dots ? <circle key={i} cx={x + (i - 1) * 56} cy={y} r={15} fill={INK} /> : null))}
    </Pop>
  );
};

const SPARK = "M 0 -1 Q 0.14 -0.14 1 0 Q 0.14 0.14 0 1 Q -0.14 0.14 -1 0 Q -0.14 -0.14 0 -1 Z";
/** What the dream saw (12:4): eleven stars, the sun and the moon; lights in a night sky, nothing else. `stars`: how many
 * of the eleven have come; `y`: where the row is. */
const Dream: React.FC<{ stars: number; sun: number; moon: number; t: number; y?: number; o?: number }> = ({ stars, sun, moon, t, y = 0, o = 1 }) => {
  const halo = useUid("sun");
  return (
    <g transform={`translate(0 ${y})`} opacity={o}>
      {sun > 0.01 ? (
        <g opacity={sun}>
          <defs><radialGradient id={halo}><stop offset="0" stopColor="#ffe9b0" stopOpacity={0.6} /><stop offset="1" stopColor="#ffe9b0" stopOpacity={0} /></radialGradient></defs>
          <circle cx={300} cy={1040} r={230} fill={`url(#${halo})`} />
          <circle cx={300} cy={1040} r={74} fill="#ffe2a0" />
        </g>
      ) : null}
      {moon > 0.01 ? (
        <g opacity={moon}>
          <circle cx={790} cy={1030} r={150} fill="#dfe6ff" opacity={0.1} />
          <path transform="translate(790 1030)" d="M 26 -70 A 74 74 0 1 0 26 70 A 58 58 0 1 1 26 -70 Z" fill="#f1ecd8" />
        </g>
      ) : null}
      {Array.from({ length: 11 }, (_, i) => {
        const k = Math.max(0, Math.min(1, stars - i));
        const r = (24 + (i % 3) * 5) * (0.9 + 0.1 * Math.sin(t * 2 + i * 1.7));
        return k <= 0.01 ? null : (
          <g key={i} transform={`translate(${130 + i * 82} ${1290 + 86 * Math.sin((Math.PI * i) / 10) + (i % 2 ? -30 : 12)}) scale(${r * k})`} opacity={k}>
            <path d={SPARK} fill="#fff6d6" style={{ filter: "drop-shadow(0 0 0.4px rgba(255,240,200,.9))" }} />
          </g>
        );
      })}
    </g>
  );
};

/** A small picture of what the road went through (the film's « بير… وبيع… وسجن »), its middle at (x, y). */
const Mini: React.FC<{ x: number; y: number; k: number; kind: "well" | "sale" | "bars"; o?: number }> = ({ x, y, k, kind, o = 1 }) => (
  <Pop x={x} y={y} k={k}>
    <g opacity={o}>
      <rect x={x - 130} y={y - 160} width={260} height={320} rx={26} fill="#131a33" stroke={GOLD} strokeWidth={4} />
      {kind === "well" ? (
        <g>
          <path d={`M ${x - 86} ${y + 6} L ${x - 78} ${y + 104} L ${x + 78} ${y + 104} L ${x + 86} ${y + 6} Z`} fill="#6f6a66" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <ellipse cx={x} cy={y + 6} rx={86} ry={26} fill="#8b8580" stroke={INK} strokeWidth={5} />
          <ellipse cx={x} cy={y + 8} rx={62} ry={16} fill="#05060c" />
          <path d={`M ${x - 96} ${y + 6} L ${x - 96} ${y - 96} L ${x + 96} ${y - 96} L ${x + 96} ${y + 6}`} fill="none" stroke="#5a4634" strokeWidth={10} strokeLinejoin="round" />
          <path d={`M ${x} ${y - 96} L ${x} ${y + 4}`} stroke="#cdbf9c" strokeWidth={4} />
        </g>
      ) : kind === "sale" ? (
        // « دراهم معدودة » (12:20): a few coins
        <g>
          {[[-50, 40, 34], [10, 60, 30], [56, 26, 28], [-10, 0, 30], [40, -40, 26]].map(([dx, dy, r], i) => (
            <g key={i}><ellipse cx={x + dx} cy={y + dy + 5} rx={r} ry={r * 0.86} fill="#8f6e1e" /><ellipse cx={x + dx} cy={y + dy} rx={r} ry={r * 0.86} fill="#e3b94e" stroke="#8f6e1e" strokeWidth={4} /><ellipse cx={x + dx} cy={y + dy} rx={r * 0.58} ry={r * 0.5} fill="none" stroke="#b08a2c" strokeWidth={3} /></g>
          ))}
        </g>
      ) : (
        <g>
          <rect x={x - 96} y={y - 124} width={192} height={248} rx={10} fill="#05060c" />
          {[-70, -35, 0, 35, 70].map((dx) => <rect key={dx} x={x + dx - 8} y={y - 124} width={16} height={248} fill="#3b3d4d" stroke="#14141c" strokeWidth={3} />)}
          <rect x={x - 100} y={y - 60} width={200} height={16} fill="#3b3d4d" stroke="#14141c" strokeWidth={3} />
        </g>
      )}
    </g>
  </Pop>
);

// ---------------------------------------------------------------------------------------------------- the engine

type Frame = { w: number; h: number; wide: boolean };
const TALL: Frame = { w: 1080, h: 1920, wide: false };
const FILM: Frame = { w: 1920, h: 1080, wide: true };
/** The short's drawing in the film's frame when no set holds it: whole, on the left (the film's text has the right). */
const LEFT: [number, number, number] = [20, -278, 0.8];

/** A set has two paintings, one for each frame, and nothing is at the same place in them. `tall` and `wide`: the same
 * landmark in each painting, and its size there (the foot of a door and its height, …), in that painting's frame. `show`:
 * where the film shows that landmark, and how large; by default where the short's picture, laid on the left of the film
 * (LEFT), would have it: what is tied to the set and what a scene draws over it then stay together as in the short.
 * The film's painting is moved and enlarged so that its landmark stands there; where it then ends before the right edge
 * of the frame, it fades into the night (that side is the film's text, under its veil). */
type Mark = [x: number, y: number, size: number];
const MARKS: Record<string, { tall: Mark; wide: Mark; show?: Mark }> = {
  "threshold-night": { tall: [571, 1340, 590], wide: [953, 803, 428], show: [520, 794, 472] },   // the foot of the door, its height
  "egypt-hall": { tall: [553, 1309, 443], wide: [966, 782, 330] },                               // the foot of the door at the back, its height
  "house-wall": { tall: [578, 1385, 773], wide: [960, 760, 402], show: [470, 800, 480] },        // the foot of its opening, its height
  "egypt-gate": { tall: [560, 1350, 660], wide: [548, 765, 274] },                               // the foot of the gate's opening, its height
  "well-dusk": { tall: [581, 994, 532], wide: [855, 544, 570], show: [470, 580, 600] },          // the mouth of the well, the width of its wall
  // nothing is tied to these in the film: a point the cameras turn around, and a scale
  "path-dusk": { tall: [540, 1100, 1000], wide: [690, 560, 909], show: [480, 560, 1000] },
  "sky-night": { tall: [540, 800, 1000], wide: [960, 540, 1000], show: [960, 540, 1000] },
  "granaries": { tall: [540, 1100, 1000], wide: [470, 620, 1000], show: [470, 620, 1000] },
  // the film's desert is shown as it is painted, and has its own cameras (`wcam`) and its own drawings (`own`)
  "desert-dusk": { tall: [540, 1100, 1000], wide: [960, 540, 1000], show: [960, 540, 1000] },
};
/** The translation and the scale that take the landmark `m` onto `to`. */
const onto = (m: Mark, to: Mark): [number, number, number] => [to[0] - (to[2] / m[2]) * m[0], to[1] - (to[2] / m[2]) * m[1], to[2] / m[2]];

/** What a scene knows: `u` seconds since it came, `at(n)` seconds since the n-th phrase said on it began (negative
 * before), `recited` 0 to 1 while a verse is recited, the frame. */
type Ctx = { u: number; t: number; at: (n: number) => number; recited: number; f: Frame;
  /** The short itself is playing, not a film that plays its scenes again. */
  alone: boolean };
/** A camera over a set: `k` times its size around (cx, cy), then moved by (dx, dy); in the short's frame. */
type Cam = [k: number, cx: number, cy: number, dx?: number, dy?: number];
type SetLayer = { id: string; o?: number; cam?: Cam; dim?: number;
  /** Drawn in the short's frame and tied to the set's landmark: it follows it into the film's frame. */
  tied?: React.ReactNode;
  /** Drawn on the painting itself, in the coordinates of the frame it is painted for (a light in its window: the two
   * paintings of a set do not have the same window). */
  own?: React.ReactNode;
  /** The film only: a camera in the coordinates of the film's painting, in place of `cam`. */
  wcam?: Cam };
type QuietScene = {
  /** The painted sets, one over the other (`o`: how much of each), each with its camera, how dark it is laid (`dim`) and
   * what is tied to it. */
  sets: (c: Ctx) => SetLayer[];
  /** Drawn over them, in the short's frame (on the left in the film). */
  draw?: (c: Ctx) => React.ReactNode;
  /** The short only: the title drawn on its first frame. */
  over?: (c: Ctx) => React.ReactNode };

const camera = ([k, cx, cy, dx = 0, dy = 0]: Cam) => `translate(${cx + dx} ${cy + dy}) scale(${k}) translate(${-cx} ${-cy})`;
/** What a scene draws, `by` lower in the film's frame: its top is the chapter's name and the page's, and LEFT cuts what
 * the short has above its middle (a phone's head, two bubbles). */
const lower = (c: Ctx, by: number, node: React.ReactNode) => c.f.wide ? <g transform={`translate(0 ${by})`}>{node}</g> : node;
const SetOf: React.FC<{ l: SetLayer; f: Frame }> = ({ l, f }) => {
  const cam = camera(l.cam ?? [1, 540, 960]);
  let [picture, tied, edge] = [cam, cam, false];
  if (f.wide) {
    const m = MARKS[l.id];
    const show = m.show ?? [LEFT[0] + LEFT[2] * m.tall[0], LEFT[1] + LEFT[2] * m.tall[1], LEFT[2] * m.tall[2]];
    const [ta, tb, ts] = onto(m.tall, show);
    const [pa, pb, pk] = onto(m.wide, show);
    const placed = `translate(${pa} ${pb}) scale(${pk})`;
    tied = `translate(${ta} ${tb}) scale(${ts}) ${cam}`;
    picture = l.wcam ? `${placed} ${camera(l.wcam)}` : `${tied} scale(${1 / ts}) translate(${-ta} ${-tb}) ${placed}`;
    edge = pa + pk * f.w < f.w + 2;
  }
  return (
    <g opacity={l.o ?? 1}>
      <g transform={picture}>
        <image href={staticFile(`yusuf/${l.id}${f.wide ? "-wide" : ""}-sober.jpg`)} x={0} y={0} width={f.w} height={f.h} preserveAspectRatio="xMidYMid slice" />
        {edge ? <rect x={f.w - 460} y={-4} width={464} height={f.h + 8} fill="url(#yu-edge)" /> : null}
        {l.own}
      </g>
      {l.dim ? <rect width={f.w} height={f.h} fill={NIGHT} opacity={l.dim} /> : null}
      {l.tied ? <g transform={tied}>{l.tied}</g> : null}
    </g>
  );
};

/** The scenes of a short as one drawing (Trial.tsx, Film.tsx): the scene most shown is drawn whole and the other one over
 * it, as much as it shows, so that two scenes cross with no dark frame between them. */
const quiet = (scenes: Record<string, QuietScene>, f: Frame): Drawn => {
  const ids = Object.keys(scenes);
  const Picture: Drawn = ({ t, show, since, said, recited = 0, alone }) => {
    const live = ids.map((id) => [id, show(id)] as const).filter(([, o]) => o > 0.004).sort((p, q) => q[1] - p[1]);
    return (
      <>
        <rect width={f.w} height={f.h} fill={NIGHT} />
        {f.wide ? <defs><linearGradient id="yu-edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={NIGHT} stopOpacity={0} /><stop offset="1" stopColor={NIGHT} stopOpacity={1} /></linearGradient></defs> : null}
        {live.map(([id, o], i) => {
          const c: Ctx = { u: t - since(id), t, at: (n) => t - (said ? said(id, n) : since(id) + 1.6 * n), recited, f, alone: !!alone && !f.wide };
          const s = scenes[id];
          return (
            <g key={id} opacity={i === 0 ? 1 : o}>
              {s.sets(c).filter((l) => (l.o ?? 1) > 0.004).map((l, j) => <SetOf key={`${l.id}-${j}`} l={l} f={f} />)}
              {s.draw ? <g transform={f.wide ? `translate(${LEFT[0]} ${LEFT[1]}) scale(${LEFT[2]})` : undefined}>{s.draw(c)}</g> : null}
              {s.over && !f.wide ? s.over(c) : null}
            </g>
          );
        })}
        {/* a short's verse is written over the top of the picture: the sets darken there while it is recited (in the film
            the text has its own side, and its veil) */}
        {/* a short's subtitle is written over the bottom of the picture: the ground is darker there (a bright sand under
            a line in gold) */}
        {f.wide ? null : (
          <>
            <defs><linearGradient id="yu-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NIGHT} stopOpacity={0} /><stop offset="0.3" stopColor={NIGHT} stopOpacity={0.5} /><stop offset="1" stopColor={NIGHT} stopOpacity={0.66} /></linearGradient></defs>
            <rect y={1300} width={f.w} height={620} fill="url(#yu-ground)" />
          </>
        )}
        {!f.wide && recited > 0.01 ? (
          <>
            <defs><linearGradient id="yu-verse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NIGHT} stopOpacity={0.66} /><stop offset="0.7" stopColor={NIGHT} stopOpacity={0.4} /><stop offset="1" stopColor={NIGHT} stopOpacity={0} /></linearGradient></defs>
            <rect width={f.w} height={1020} fill="url(#yu-verse)" opacity={recited} />
          </>
        ) : null}
      </>
    );
  };
  return Picture;
};

// ------------------------------------------------------------------------------------- 1 · damm: the false blood

const threshold = (cam: Cam, tied?: React.ReactNode, dim = 0): SetLayer => ({ id: "threshold-night", cam, tied, dim });
/** The shirt laid on the doorstep, whole, stained; the lamp's light on it (`lamp`: how much of it is left). */
const laid = (c: Ctx, lamp = 1) => {
  // the film's painting has its lamp on the left of the door and a stone step under it: the light comes from that side,
  // and the shirt lies a little lower, on the step
  const [lx, ly, dx, dy] = c.f.wide ? [150, 1262, 40, 70] : [782, 1206, 0, 0];
  return (
    <g>
      <Soft cx={lx} cy={ly} rx={230 + 8 * Math.sin(c.t * 5.1)} ry={270} o={0.2 * lamp * (0.85 + 0.15 * Math.sin(c.t * 7.3))} />
      <g transform={`translate(${dx} ${dy})`}>
        <ellipse cx={450} cy={1352} rx={300} ry={34} fill="#05060e" opacity={0.5} />
        <g transform="translate(450 1158) rotate(-7) scale(1 0.5)"><Shirt x={0} y={0} s={0.98} stained spread={1} glow={0.5 + 0.4 * lamp} /></g>
      </g>
    </g>
  );
};
/** The shirt held close, from the front: its collar. */
const CLOSE = { x: 540, y: 500, s: 1.28 };
/** The message of today's example (« كنت نايم والله »… « متصل الآن »). */
const asleep = (msg: number, online: number, shine: number) => (
  <Screen x={540} y={850}>
    <Contact w={560} />
    <g opacity={online}>
      <circle cx={398} cy={150} r={9} fill="#3ddc84" />
      <text x={382} y={160} textAnchor="start" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill="#3ddc84" style={{ direction: "rtl" }}>متصل الآن</text>
      {shine > 0.01 ? <rect x={196} y={124} width={226} height={54} rx={27} fill="none" stroke={GOLD} strokeWidth={5} opacity={shine} style={{ filter: "drop-shadow(0 0 10px rgba(255,214,130,.95))" }} /> : null}
    </g>
    <Pop x={220} y={330} k={msg}>
      <rect x={40} y={270} width={380} height={120} rx={36} fill="#2c3350" />
      <text x={230} y={346} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={44} fill="#fff" style={{ direction: "rtl" }}>كنت نايم والله</text>
    </Pop>
  </Screen>
);

/** The first picture of the first short, as its hook shows it. */
const atTheDoor = (c: Ctx): SetLayer[] => [threshold([lerp(1, 1.05, ease(c.u, 0, 4)), 571, 1250], laid(c))];
const DAMM: Record<string, QuietScene> = {
  // the first frame with no title on it: the cover
  first: { sets: (c) => [threshold([1, 571, 1250], laid(c))] },
  // « قميص عليه دم… ومفيهوش قطع واحد. »
  hook: { sets: atTheDoor, over: (c) => <Title lines={["دم…", "ومفيش قطع؟"]} o={1 - ease(c.u, 2.9, 3.4)} above={c.alone ? FROM : undefined} /> },
  // the film's opening: the same picture, without the title the short draws on it (the film in 9:16 is in the short's frame)
  open: { sets: atTheDoor },
  // « رموه في البير… ورجعوا لأبوهم بالقميص ده. »: the well at dusk; then the way back, empty
  well: { sets: (c) => [
    { id: "well-dusk", cam: [lerp(1.02, 1.1, ease(c.u, 0, 5)), 581, 1050] },
    { id: "path-dusk", o: ease(c.at(1), -0.35, 0.6), cam: [lerp(1.1, 1.02, ease(c.at(1), -0.3, 3)), 540, 1100] },
  ] },
  // « وقالوا… الديب أكله. »: the shirt, close: the stains
  stain: { sets: () => [threshold([1.5, 571, 1200], null, 0.62)], draw: (c) => (
    <g transform={`translate(540 880) scale(${lerp(1, 1.05, ease(c.u, 0, 2.6))}) translate(-540 -880)`}><Shirt {...CLOSE} stained glow={0.5} /></g>
  ) },
  // « بس القميص… كان بيقول حاجة تانية. »: the lamp's light crosses the cloth: not a tear
  lamp: { sets: () => [threshold([1.5, 571, 1200], null, 0.62)], draw: (c) => {
    const k = ease(c.u, 0, 2.6);
    return (
      <g transform="translate(540 880) scale(1.05) translate(-540 -880)">
        <Shirt {...CLOSE} stained glow={0.5 + 0.3 * k} />
        <Soft cx={lerp(230, 850, k)} cy={lerp(620, 1100, k)} rx={330} ry={420} colour="#ffe7b0" o={0.42} screen />
      </g>
    );
  } },
  // 12:18, recited: the shirt on the doorstep, the lamp, the night; nothing else
  verse: { sets: (c) => [threshold([lerp(1.05, 1, ease(c.u, 0, 20)), 571, 1250], laid(c))] },
  // « الديب لو كان أكله… كان قطّع القميص. نسيوا يقطّعوه. » « الدليل اللي جابوه… هو اللي كشفهم. »: a line of light follows
  // every seam; the tears a wolf would have left are shown as what is not there
  seams: { sets: () => [threshold([1.5, 571, 1200], null, 0.62)], draw: (c) => {
    const would = ease(c.at(1), 0, 0.4) * (1 - ease(c.at(2), 0.1, 0.7));
    return (
      <g transform="translate(540 880) scale(1.05) translate(-540 -880)">
        <Shirt {...CLOSE} stained glow={0.5 + 0.5 * ease(c.at(4), 0, 0.8)} seams={ease(c.u, 0.3, 4.2)} />
        {would > 0.01 ? (
          <g opacity={would} stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeDasharray="26 20" fill="none">
            {[-110, 0, 110].map((dx) => <path key={dx} d={`M ${500 + dx} 700 q 46 130 -10 290`} />)}
          </g>
        ) : null}
      </g>
    );
  } },
  // today, an object: « كنت نايم والله »… and « متصل الآن »; « الكدب دايمًا بينسى حاجة. »: the two words shine
  phone: { sets: () => [threshold([1.5, 571, 1200], null, 0.84)], draw: (c) => lower(c, 80, asleep(pop(c.at(1), 0, 0.35), ease(c.at(2), 0, 0.3), c.at(3) > 0 ? 0.6 + 0.4 * Math.sin(c.at(3) * 6) : 0)) },
  // « ويعقوب عليه السلام فهم… وما اشتكاش غير لربنا. »: back to the doorstep; the lamp goes down, the door stays ajar
  door: { sets: (c) => {
    const k = ease(c.at(1), -0.2, 1.6);
    // the edge of the door, in each painting
    const [x, y, w, h] = c.f.wide ? [1062, 388, 20, 412] : [700, 772, 22, 560];
    return [{ ...threshold([lerp(1.06, 1, ease(c.u, 0, 4)), 571, 1250], laid(c, 1 - 0.7 * k), 0.2 * k),
      own: <rect x={x} y={y} width={w} height={h} fill={WARM} opacity={0.8 * ease(c.u, 0.2, 1.4)} style={{ filter: "drop-shadow(0 0 16px rgba(255,214,130,.9))" }} /> }];
  } },
  // « ده قميص كشف كدبة. القميص التاني… هيبرّأ يوسف نفسه. »: this one folded away; beside it the shadow of a second shirt
  second: { sets: () => [threshold([1.2, 571, 1250], null, 0.72)], draw: (c) => (
    <g>
      <ShirtFolded x={760} y={900} s={1.1} glow={0.7} stained />
      <g opacity={ease(c.at(1), 0, 0.8)}>
        <path d="M 170 652 L 430 652" stroke="#10121c" strokeWidth={10} strokeLinecap="round" />
        <Shirt x={300} y={676} s={0.82} back torn={1} shade="#12152a" />
      </g>
    </g>
  ) },
  // the call to follow: the doorstep, the shirt
  end: { sets: (c) => [threshold([1, 571, 1250], laid(c, 0.6), 0.15)] },

  // ---- the film's own pictures
  // « مين يوسف؟ », the hadith read (Bukhari 3390), « والقصة بدأت بحلم… »: a night sky
  sky: { sets: (c) => [{ id: "sky-night", cam: [lerp(1.02, 1.12, ease(c.u, 0, 20)), 540, 800] }] },
  // 12:4, recited: eleven stars, the sun and the moon come as they are named
  stars: { sets: () => [{ id: "sky-night", cam: [1.12, 540, 800] }], draw: (c) => (
    <Dream t={c.t} y={c.f.wide ? -300 : 0} stars={11 * ease(c.u, 6.9, 9.3)} sun={ease(c.u, 9.5, 10.5)} moon={ease(c.u, 10.8, 11.8)} />
  ) },
  // 12:100, recited, and what is said after it: the dream as it was seen, all of it there
  fulfilled: { sets: (c) => [{ id: "sky-night", cam: [lerp(1.12, 1.04, ease(c.u, 0, 40)), 540, 800] }], draw: (c) => <Dream t={c.t} y={c.f.wide ? -300 : 0} stars={11} sun={1} moon={1} /> },
  // « قافلة طلّعته من البير… واتباع في مصر… واتربّى في بيت العزيز. »: the well; the gate of Egypt; the hall of the house
  road: { sets: (c) => [
    { id: "well-dusk", cam: [lerp(1.02, 1.08, ease(c.u, 0, 4)), 581, 1050] },
    { id: "egypt-gate", o: ease(c.at(1), -0.35, 0.5), cam: [lerp(1.06, 1, ease(c.at(1), 0, 3)), 540, 1100] },
    { id: "egypt-hall", o: ease(c.at(2), -0.35, 0.5), cam: [lerp(1, 1.08, ease(c.at(2), 0, 3)), 553, 1090] },
  ] },
  // « بير… وبيع… وسجن. وفي الآخر… الحلم اتحقق. »: three small pictures of the road; then the sky of the dream
  path: { sets: () => [{ id: "sky-night", cam: [1.04, 540, 800], dim: 0.25 }], draw: (c) => {
    const gone = ease(c.at(3), 0, 0.8);
    return (
      <g>
        {(["well", "sale", "bars"] as const).map((kind, i) => <Mini key={kind} kind={kind} x={830 - i * 290} y={lerp(800, 700, gone)} k={pop(c.at(i), 0, 0.35)} o={1 - (c.f.wide ? 1 : 0.8) * gone} />)}
        <Dream t={c.t} y={c.f.wide ? -300 : 0} stars={11} sun={1} moon={1} o={ease(c.at(4), -0.2, 0.8)} />
      </g>
    );
  } },
};

// ------------------------------------------------------------------------------------- 2 · qudda: torn from behind

const hall = (cam: Cam, tied?: React.ReactNode, dim = 0): SetLayer => ({ id: "egypt-hall", cam, tied, dim });
const HUNG = { x: 540, y: 668, s: 1.02 };
/** Under a verse of the short: lower and smaller, the top of the picture is the reciter's (the film's verse has its own
 * side: the shirt stays where it hangs). */
const LOW = { x: 540, y: 980, s: 0.86 };
const STILL: Cam = [1, 553, 1090];
/** Today's example: two messages that say the opposite; then an older one comes back, its date in clear. */
const proof = (first: number, reply: number, old: number, shine: number, half: number) => (
  <Screen x={540} y={850}>
    <Contact w={560} />
    <g transform={`translate(0 ${260 * ease(old, 0, 1)})`}>
      <Pop x={190} y={300} k={first}><Lines x={40} y={240} w={330} fill="#2c3350" /></Pop>
      <Pop x={370} y={450} k={reply}><Lines x={190} y={390} w={330} fill="#31594a" /></Pop>
    </g>
    <g opacity={ease(old, 0.3, 1)}>
      <rect x={160} y={214} width={240} height={52} rx={26} fill={shine > 0.01 ? GOLD : "#3a415c"} style={shine > 0.01 ? { filter: `drop-shadow(0 0 ${6 + 12 * shine}px rgba(255,214,130,.95))` } : undefined} />
      <text x={280} y={252} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill={shine > 0.01 ? "#1a1408" : "#dfe3f0"} style={{ direction: "rtl" }}>12 مايو 2019</text>
      <Lines x={190} y={290} w={330} fill="#31594a" rows={3} edge={shine > 0.01 ? GOLD : undefined} />
    </g>
    {half > 0.01 ? <rect x={0} y={520} width={560} height={460} fill="#05060a" opacity={0.78 * half} /> : null}
  </Screen>
);

/** The first picture of the second short, as its hook shows it. */
const inTheHall = (c: Ctx): SetLayer[] => [hall([lerp(1, 1.04, ease(c.u, 0, 3.4)), 553, 1090], <Hung {...HUNG} sway={0.35 + 0.12 * Math.sin(c.t * 0.9)} />)];
const QUDDA: Record<string, QuietScene> = {
  first: { sets: () => [hall(STILL, <Hung {...HUNG} sway={0.35} />)] },
  // the cover (Cover.tsx writes its title where the shirt of `first` hangs): the same hall, the shirt lower
  cover: { sets: () => [hall(STILL, <Hung {...LOW} sway={0.35} />)] },
  // « قميص مقطوع من ورا… برّأ نبي. »
  hook: { sets: inTheHall, over: (c) => <Title lines={["مقطوع من ورا…", "ليه؟"]} o={1 - ease(c.u, 2.3, 2.8)} above={c.alone ? FROM : undefined} /> },
  // the film's opening: the same picture, without the short's title
  open: { sets: inTheHall },
  // « اتّهم ظلم في بيت عزيز مصر… وما كانش فيه شهود. »: the hall, empty; its door
  hall: { sets: (c) => [hall([lerp(1.04, 1.24, ease(c.u, 0, 5)), 553, 1100])] },
  // « كلمته… قصاد كلمتها. »: two empty bubbles, face to face, on either side of the shirt
  bubbles: { sets: () => [hall(STILL, <Hung {...HUNG} sway={0.2} />, 0.2)], draw: (c) => lower(c, 75, (
    <g>
      <Bubble x={880} y={500} k={pop(c.at(0), 0, 0.35)} />
      <Bubble x={200} y={500} k={pop(c.at(1), 0, 0.35)} />
    </g>
  )) },
  // « لحد ما حد من أهلها هي… اتكلم. »: a third bubble opens on the side of the second
  third: { sets: () => [hall(STILL, <Hung {...HUNG} sway={0.2} />, 0.2)], draw: (c) => lower(c, 75, (
    <g>
      <Bubble x={880} y={500} k={1} />
      <Bubble x={200} y={500} k={1} />
      <Bubble x={180} y={860} w={250} h={170} k={pop(c.at(1), 0, 0.4)} dots={Math.floor(Math.max(0, c.at(1) - 0.3) * 4) + 1} />
    </g>
  )) },
  // 12:26-28, recited in one go: the shirt turns slowly on itself. At « إن كان قميصه قد من قبل » (8.2 s) it is seen from
  // the front: whole; at « من دبر » (22 s) from behind: the tear; at 12:28 (28.3 s) it stays so, the tear in full light.
  turn: { sets: (c) => {
    const angle = Math.PI * (ease(c.u, 4.6, 8) + ease(c.u, 18.7, 21.8));
    return [hall([lerp(1, 1.05, ease(c.u, 0, 40)), 553, 1200], <Hung {...(c.f.wide ? HUNG : LOW)} angle={angle} sway={0.15 * Math.sin(c.t * 0.7)} lit={ease(c.u, 30.2, 33)} glow={0.8 + 0.2 * ease(c.u, 30.2, 33)} />, 0.3)];
  } },
  // « من ورا… يعني هو اللي كان بيهرب. » « ما كانش فيه شهود… فربنا خلّى القميص يشهد. »: the shirt from behind; a fine arrow
  // from it to the door
  back: { sets: (c) => [hall([1.5, 553, 1090, 250, -60], (
    <g>
      <Hung x={218} y={803} s={0.567} lit={ease(c.at(3), 0, 0.8)} sway={0.5} />
      <g opacity={ease(c.at(1), 0, 0.3)} fill="none" stroke={GOLD} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(255,214,130,.9))" }}>
        <path d="M 318 1000 C 370 960 430 1000 472 1068" strokeWidth={5} pathLength={1} strokeDasharray={`${ease(c.at(1), 0, 1)} 1`} />
        <path d="M 446 1056 L 474 1072 L 480 1040" strokeWidth={5} strokeLinejoin="round" opacity={ease(c.at(1), 0.8, 1.1)} />
      </g>
    </g>
  ), 0.15)] },
  // today, an object: your word against theirs; then an old message, with its date
  phone: { sets: () => [hall(STILL, null, 0.86)], draw: (c) => lower(c, 80, proof(pop(c.at(0), 0.2, 0.35), pop(c.at(1), 0, 0.35), ease(c.at(2), 0, 1), 0, 0)) },
  // « للحق علامات… ساعات بنشوفها، وساعات لأ. »: the date shines; then half the screen goes out
  date: { sets: () => [hall(STILL, null, 0.86)], draw: (c) => lower(c, 80, proof(1, 1, 1, 0.75 + 0.25 * Math.sin(c.u * 5), ease(c.at(2), 0, 0.6))) },
  // « والغريب؟ البراءة بانت… واتسجن برضه. »: back in the house of Egypt; behind the shirt, bars
  bars: { sets: (c) => [hall(STILL, <g><Bars k={ease(c.at(2), 0, 0.7)} /><Hung {...HUNG} lit={0.6} sway={0.2} /></g>, 0.2)] },
  // « ليه؟ الحكاية لسه ما خلصتش… وفاضل قميص. »: far away, the light of a third shirt
  last: { sets: () => [hall(STILL, <g><Bars k={1} o={0.8} /><Hung {...HUNG} lit={0.3} sway={0.2} glow={0.5} /></g>, 0.45)], draw: (c) => (
    lower(c, 100, <Pop x={830} y={470} k={pop(c.at(2), 0, 0.5)}><ShirtFolded x={830} y={470} s={0.5} glow={1} /></Pop>)
  ) },
  end: { sets: (c) => [hall(STILL, <Hung {...(c.f.wide ? HUNG : { ...LOW, y: 930 })} sway={0.15 * Math.sin(c.t * 0.7)} lit={0.3} />, 0.25)] },

  // ---- the film's own picture
  // « سنين في السجن… وبعدها بقى عزيز مصر. »: bars; then the granaries of Egypt
  granary: { sets: (c) => [
    hall(STILL, <Bars k={1} />, 0.6),
    { id: "granaries", o: ease(c.at(1), -0.35, 0.6), cam: [lerp(1.1, 1, ease(c.at(1), 0, 3)), 540, 1100] },
  ] },
};

// ------------------------------------------------------------------------------------- 3 · rih: the good news

/** The desert at dusk has two paintings that share nothing. In the short's, the house stands at the right edge and the
 * caravan comes from the left. In the film's, the house is at the left edge, the sun beside it, and the caravan walks on
 * the far ridge at the right of the sun, toward the house. What is drawn on each is written for that painting. */
const desert = (cam: Cam, tied?: React.ReactNode, dim = 0): SetLayer => ({ id: "desert-dusk", cam, tied, dim });
/** The desert from afar: the caravan (`go`: how far it has walked) and the thread of wind (`grow`); `zoom`: 0 to 1. */
const far = (c: Ctx, zoom: number, go: number, grow: number): SetLayer => c.f.wide
  ? { id: "desert-dusk", wcam: [lerp(1, 1.04, zoom), 420, 600], own: (
      <g>
        <g transform="translate(790 606) scale(-0.6 0.6) translate(-270 -1010)"><Caravan t={c.t} go={go} /></g>
        <Thread t={c.t} grow={grow} wide />
      </g>
    ) }
  : desert([lerp(1, 1.04, zoom), 540, 1100], <g><Caravan t={c.t} go={go} /><Thread t={c.t} grow={grow} /></g>);
/** The desert behind what a scene draws: darkened, nothing on it. */
const behind = (c: Ctx, dim: number): SetLayer => c.f.wide ? { id: "desert-dusk", wcam: [1.15, 700, 600], dim } : desert([1.2, 540, 1100], null, dim);
/** The house of the desert picture, close: its doorway comes toward the middle of the picture, as far as the painting goes
 * on covering the frame (the house stands at its edge: the right one in the short, the left one in the film). */
const HOME: Cam = [2, 911, 1200, -165, 60];
const HOME_WIDE: Cam = [2, 0, 640];
/** The opening of the house wall in each of its two paintings (pitch dark, down to the ground; in the short's a stone
 * sill across it, none in the film's): its sides, its top and its foot, the top and the foot of the sill. */
type Opening = { x0: number; x1: number; y0: number; y1: number; sill?: [number, number] };
const OPENING: { tall: Opening & { sill: [number, number] }; wide: Opening } = {
  tall: { x0: 402, x1: 755, y0: 612, y1: 1385, sill: [1040, 1085] },
  wide: { x0: 774, x1: 1146, y0: 358, y1: 760 },
};
/** Where a scene of the house looks: the middle of the opening, in the short's frame. */
const WINDOW = { x: 578, y: 1000 };
/** The light of the house once the shirt has come: it fills the opening, the sill dark across it, and falls on the sand. */
const Lit: React.FC<{ f: Frame; k: number }> = ({ f, k }) => {
  const id = useUid("lit");
  const b = f.wide ? OPENING.wide : OPENING.tall;
  const [cx, cy, w, h] = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.x1 - b.x0, b.y1 - b.y0];
  return k <= 0.01 ? null : (
    <g opacity={k}>
      <defs><radialGradient id={id} cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#fff2cc" /><stop offset="0.55" stopColor={WARM} /><stop offset="1" stopColor="#eeb158" /></radialGradient></defs>
      <Soft cx={cx} cy={cy} rx={w * 1.5} ry={h * 0.95} o={0.3} />
      <Soft cx={cx} cy={b.y1 + h * 0.1} rx={w * 0.9} ry={h * 0.12} o={0.22} />
      <rect x={b.x0} y={b.y0} width={w} height={h} fill={`url(#${id})`} style={{ filter: "drop-shadow(0 0 22px rgba(255,214,130,.8))" }} />
      {b.sill ? <rect x={b.x0 - 3} y={b.sill[0]} width={w + 6} height={b.sill[1] - b.sill[0]} fill="#1d1c26" /> : null}
    </g>
  );
};
/** 12:94-96 as they are recited, `u` seconds after 12:94 begins: the caravan leaves and the thread of wind reaches the
 * house (« إني لأجد ريح يوسف », 4.4 s); the house, its window still dark (12:95, 13.1 s); the caravan arrives, the shirt
 * goes in, the doorway fills with light (12:96: « جاء البشير » 22.9 s, « ألقاه » 25.7 s, « فارتد بصيرا » 28.2 s). */
const journey = (c: Ctx, u: number): SetLayer[] => {
  const [arrived, carried, light] = [ease(u, 20, 23.4), ease(u, 25.6, 27.6), ease(u, 28.1, 30.6)];
  const home: SetLayer = c.f.wide
    ? { id: "desert-dusk", wcam: HOME_WIDE, own: (
        <g>
          <rect x={181} y={496} width={74} height={150} fill={WARM} opacity={0.95 * light} style={{ filter: "drop-shadow(0 0 8px rgba(255,214,130,.9))" }} />
          <Soft cx={218} cy={575} rx={110} ry={120} o={0.45 * light} />
          <g transform={`translate(${lerp(560, 392, arrived)} 742) scale(-1 1)`}><FarCamel x={0} y={0} s={0.9} colour="#1a1220" /></g>
          <ShirtFolded x={lerp(lerp(567, 399, arrived), 218, carried)} y={lerp(674, 590, carried)} s={lerp(0.13, 0.085, carried)} glow={(1 - 0.6 * light) * 0.7} />
        </g>
      ) }
    : desert(HOME, (
        <g>
          <rect x={866} y={1084} width={90} height={191} fill={WARM} opacity={0.95 * light} style={{ filter: "drop-shadow(0 0 14px rgba(255,214,130,.9))" }} />
          <Soft cx={911} cy={1180} rx={190} ry={210} o={0.45 * light} />
          <FarCamel x={lerp(640, 760, arrived)} y={1296} s={1.25} />
          <ShirtFolded x={lerp(lerp(644, 764, arrived), 911, carried)} y={lerp(1206, 1196, carried)} s={lerp(0.22, 0.12, carried)} glow={1 - 0.6 * light} />
        </g>
      ));
  return [
    far(c, 0, lerp(-50, 40, ease(u, -2, 13)), ease(u, 4.4, 8.4)),
    { id: "house-wall", o: ease(u, 12.8, 13.7) * (1 - ease(u, 19.6, 20.5)), cam: [lerp(1.02, 1.1, ease(u, 13, 20)), WINDOW.x, WINDOW.y], dim: 0.1 },
    { ...home, o: ease(u, 19.6, 20.5) },
  ];
};

/** Three shirts, the first on the right as Arabic is read: the false blood, the tear, the light. */
const three = (ks: [number, number, number], y: number, s: number) => (
  <g>
    <Pop x={850} y={y + 200} k={ks[0]}><Shirt x={850} y={y} s={s} stained glow={0.4} /></Pop>
    <Pop x={540} y={y + 200} k={ks[1]}><Shirt x={540} y={y} s={s} back torn={1} glow={0.4} /></Pop>
    <Pop x={230} y={y + 200} k={ks[2]}><Shirt x={230} y={y} s={s} glow={1} /></Pop>
  </g>
);
/** Today's example: a phone on a low table, beside a glass of tea gone cold; it rings: « ابني ». */
const waiting = (on: number, t: number) => (
  <g>
    <rect x={120} y={1236} width={840} height={36} rx={12} fill="#4a3424" stroke={INK} strokeWidth={5} />
    <path d="M 190 1272 L 176 1400 M 890 1272 L 904 1400" stroke="#3a281b" strokeWidth={22} strokeLinecap="round" />
    {/* the glass: tea to two thirds, no steam */}
    <path d="M 760 1106 L 772 1236 L 848 1236 L 860 1106 Z" fill="#c9d6dc" opacity={0.35} stroke="#dfe8ec" strokeWidth={4} strokeLinejoin="round" />
    <path d="M 765 1150 L 772 1232 L 848 1232 L 855 1150 Z" fill="#8a4a1e" opacity={0.9} />
    <Screen x={470} y={900} w={360} h={620} r={-4} on={on}>
      <circle cx={180} cy={190} r={64} fill="#4a5166" />
      {[1, 2].map((i) => <circle key={i} cx={180} cy={190} r={64 + ((t * 60 + i * 44) % 88)} fill="none" stroke="#3ddc84" strokeWidth={5} opacity={0.7 * (1 - ((t * 60 + i * 44) % 88) / 88)} />)}
      <text x={180} y={360} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={84} fill="#fff" style={{ direction: "rtl" }}>ابني</text>
      <circle cx={100} cy={500} r={44} fill="#e5484d" /><circle cx={260} cy={500} r={44} fill="#3ddc84" />
      <path d="M 244 492 q 16 -14 32 0 l -6 10 q -10 -6 -20 0 Z" fill="#fff" /><path d="M 84 508 q 16 14 32 0 l -6 -10 q -10 6 -20 0 Z" fill="#fff" />
    </Screen>
  </g>
);

const RIH: Record<string, QuietScene> = {
  first: { sets: (c) => [far(c, 0, 0, 1)] },
  // « أب شمّ ريحة ابنه… والقميص لسه على بُعد 8 أيام. »
  hook: { sets: (c) => [far(c, ease(c.u, 0, 5), 0, 1)], over: (c) => <Title lines={["ريحة قميص…", "من 8 أيام؟"]} o={1 - ease(c.u, 4.4, 4.9)} above={c.alone ? FROM : undefined} /> },
  // « الأب يعقوب عليه السلام… بصره راح من الحزن على يوسف. »: the house; a window with no light. Nobody
  window: { sets: (c) => [{ id: "house-wall", cam: [lerp(1.02, 1.12, ease(c.u, 0, 14)), WINDOW.x, WINDOW.y], dim: 0.3 * ease(c.at(1), 0, 1.5) }] },
  // « ويوسف عليه السلام بقى عزيز مصر… وبعتله قميصه. »: Egypt; the shirt, folded, on a saddle
  saddle: { sets: (c) => [{ id: "egypt-gate", cam: [lerp(1.04, 1, ease(c.u, 0, 5)), 540, 1100], tied: (
    <g>
      <FarCamel x={540} y={1400} s={4.4} colour="#1b1420" />
      <ShirtFolded x={516} y={1052} s={0.42} glow={ease(c.at(1), -0.2, 0.8)} />
    </g>
  ) }] },
  // 12:94-96, recited in one go
  journey: { sets: (c) => journey(c, c.u) },
  // « الحزن على يوسف خد بصره… فريحة يوسف رجّعته. كل داء دواه في ضده. »: the window lit; the shirt on its sill
  lit: { sets: (c) => [{ id: "house-wall", cam: [lerp(1.1, 1.02, ease(c.u, 0, 8)), WINDOW.x, WINDOW.y], own: <Lit f={c.f} k={1} />,
    tied: <ShirtFolded x={WINDOW.x} y={c.f.wide ? OPENING.tall.y1 - 44 : OPENING.tall.sill[0] - 50} s={0.55} /> }] },
  // « اللي جاب القميص ده… هو نفسه اللي جاب قميص الدم. » « عايز يمسح ده بده. »: the two shirts side by side; the light of
  // this one goes over the stains of that one
  two: { sets: (c) => [behind(c, 0.78)], draw: (c) => {
    const wiped = ease(c.at(2), 0.2, 1.8);
    return (
      <g>
        <Shirt x={290} y={560} s={0.72} glow={1} sway={0.1} />
        <g opacity={ease(c.at(1), 0, 0.6)}><Shirt x={790} y={560} s={0.72} stained={1 - wiped} glow={0.3 + 0.6 * wiped} /></g>
        <Soft cx={lerp(290, 790, wiped)} cy={760} rx={340} ry={420} colour="#fff3d2" o={0.4 * Math.sin(Math.PI * wiped)} screen />
      </g>
    );
  } },
  // « زي أب مستني مكالمة من ابنه… من سنين. »: the screen is black
  phone: { sets: () => [{ id: "house-wall", cam: [1.3, WINDOW.x, WINDOW.y], dim: 0.85 }], draw: (c) => waiting(0, c.t) },
  // « لو أبوك أو أمك مستنيين… اتصل النهارده. »: it lights up
  rings: { sets: () => [{ id: "house-wall", cam: [1.3, WINDOW.x, WINDOW.y], dim: 0.85 }], draw: (c) => waiting(ease(c.u, 0.1, 0.5), c.t) },
  // « واللي واثق في ربنا… بيشم الفرج قبل ما يوصل. »: the thread of wind, which arrives before the caravan
  wind: { sets: (c) => [far(c, 1 - ease(c.u, 0, 4), 0, ease(c.u, 0, 2.4))] },
  // « تلات قمصان: واحد كدبوا بيه… واحد برّأه… وواحد رجّع النور. »
  three: { sets: (c) => [behind(c, 0.8)], draw: (c) => three([pop(c.at(1), 0, 0.4), pop(c.at(2), 0, 0.4), pop(c.at(3), 0, 0.4)], 640, 0.52) },
  end: { sets: (c) => [behind(c, 0.8)], draw: () => three([1, 1, 1], 1010, 0.44) },

  // ---- the film's own pictures
  // its first line, « وقميص رجّع بصر أب. »: the house from outside, its doorway full of light (the film's first lines are
  // written across the frame: the lit window of `lit` would stand under them)
  sight: { sets: (c) => [{ ...journey(c, 40)[2], o: 1 }] },
  // « تلات قمصان… بيحكوا قصة يوسف… »: the three, one after the other, with no phrase to wait for
  all: { sets: (c) => [behind(c, 0.8)], draw: (c) => three([pop(c.u, 0.2, 0.4), pop(c.u, 0.7, 0.4), pop(c.u, 1.2, 0.4)], 640, 0.52) },
  // 12:93-96 in the film: 12:93 first (11.7 s: the shirt on its saddle, in Egypt), then the journey as in the short
  sent: { sets: (c) => [
    ...journey(c, c.u - 11.68),
    { id: "egypt-gate", o: 1 - ease(c.u, 11.2, 12.2), cam: [lerp(1, 1.06, ease(c.u, 0, 12)), 540, 1100], tied: (
      <g>
        <FarCamel x={540} y={1400} s={4.4} colour="#1b1420" />
        <ShirtFolded x={516} y={1052} s={0.42} glow={1} />
      </g>
    ) },
  ] },
  // « وبعد كل ده… أبوه وإخواته دخلوا عليه مصر. »: the road to Egypt; the whole caravan
  arrive: { sets: (c) => [{ id: "egypt-gate", cam: [lerp(1, 1.06, ease(c.u, 0, 5)), 540, 1100], tied: (
    <g transform={`translate(${lerp(-260, -40, ease(c.u, 0, 5))} 0)`}>
      {[0, 1, 2, 3, 4, 5].map((i) => <FarCamel key={i} x={120 + i * 150} y={1400 - (i % 2) * 10 + Math.sin(c.t * 2.2 + i * 2) * 2} s={1.9 - (i % 3) * 0.12} colour="#1b1420" />)}
    </g>
  ) }] },
};

// ------------------------------------------------------------------------------------------------- for the players

// ---------------------------------------------------------------------------------------------- the film's thumbnail

/** The night sky of the dream under a thumbnail's shirts: the film's own painting, nothing else. */
const ThumbSky: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <image href={staticFile("yusuf/sky-night-wide-sober.jpg")} x={0} y={0} width={1920} height={1080} preserveAspectRatio="xMidYMid slice" />
    {children}
  </svg>
);

/** « three »: the three shirts side by side, the first on the right as Arabic is read (the false blood, the tear, the
 * light). The hook keeps the top half; nothing in the bottom right corner (YouTube writes the duration there). */
const ThumbThree: React.FC = () => (
  <ThumbSky>
    <Shirt x={1500} y={640} s={0.74} stained glow={0.55} />
    <Shirt x={960} y={640} s={0.74} back torn={1} glow={0.55} />
    <Shirt x={420} y={640} s={0.74} glow={1} />
  </ThumbSky>
);

/** « blood »: the first shirt alone, large, on the left; the hook is written on the right. */
const ThumbBlood: React.FC = () => (
  <ThumbSky>
    <Shirt x={520} y={150} s={1.5} stained glow={0.8} />
  </ThumbSky>
);

/** What `thumbnail.options[].art` may name for the film of Yusuf (ThumbArt.tsx lists them in its ART table). */
export const YUSUF_ART = { three: ThumbThree, blood: ThumbBlood };

export const YUSUF_PICTURES: Record<string, Drawn> = { damm: quiet(DAMM, TALL), qudda: quiet(QUDDA, TALL), rih: quiet(RIH, TALL) };
/** The same scenes in the film's frame (Film.tsx): the picture on the left, the film's text on the right. */
export const YUSUF_WIDE: Record<string, Drawn> = { damm: quiet(DAMM, FILM), qudda: quiet(QUDDA, FILM), rih: quiet(RIH, FILM) };
/** Every narration is a subtitle under the picture, from the first line (the first frame carries its drawn title), in
 * the narration's own face; the call to follow keeps the top of the frame. */
const LAYOUT: LayoutOverride = { still: true, caption: { top: 1432, size: 58, sub: 1612, credit: 1722, always: true } };
export const YUSUF_LAYOUTS: Record<string, LayoutOverride> = { damm: LAYOUT, qudda: LAYOUT, rih: LAYOUT };
export const YUSUF_NAMED: Record<string, [string, string]> = { damm: ["تلات قمصان", "1"], qudda: ["تلات قمصان", "2"], rih: ["تلات قمصان", "3"] };
