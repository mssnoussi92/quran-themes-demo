// « فيه ناس كده » (docs/scripts/hasud.md; the owner's request of 2026-12-04, from a filmed sketch he sent: « une série
// animée funny comme cela, par exemple sur الحسد »): sketches with dialogue, a street, a character-type and his flaw per
// episode. Drawn with the engine of « تخيّل لو… » (Takhayyal.tsx): the same big heads, hard cuts, a gag timed on each
// phrase. What is new here: the characters speak in their own voices (`cast` of the short's file), and the mouth of
// the one who speaks moves with his voice (`talk(who)`); the street is drawn, not painted, so that its shutters, its
// lamp and its tap can play.
// Everybody here is invented: a street of today and its neighbours. Nobody of the Quran or of a hadith is drawn; under a
// hadith's card and under the recitation the picture is veiled.
import React from "react";
import { BigHead, FACES, Hany, LOOKS, POSES, SketchTitle, sketch, Pop, pop, ease, Marks, POSE, P, lerp, rnd, F, INK, YELLOW, RED, SKETCH, TAKHAYYAL_LAYOUTS, Phone } from "./Takhayyal";
import type { FaceSpec, Frame, Look, Scene } from "./Takhayyal";
import { keyed, walking } from "./Hooks";
import type { Pose } from "./Hooks";
import type { Drawn, LayoutOverride } from "./Trial";

const [W, H] = [1080, 1920];
/** The foot of the walls, and the kerb: the pavement is between them, the road under the kerb. */
const [BASE, KERB] = [1190, 1292];
/** A shop front: its opening, from under the awning to the pavement. */
const [SHOP_TOP, SHOP_SIDE] = [800, 56];

type Pt = [number, number];
const d = (pts: Pt[]) => `M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")}`;
/** 0 → 1 in a tenth of a second from `a`: something slams. */
const slam = (u: number, a: number) => Math.max(0, Math.min(1, (u - a) / 0.11));

// ----------------------------------------------------------------------------------------------------------- the street

type Building = { id: string; x: number; w: number; top: number; wall: string; trim: string; sign: string; awn: string; cafe?: boolean };
/** The street, from left to right: the envier walks in from the left. Shop names are ours. */
const BUILDINGS: Building[] = [
  { id: "y", x: -1200, w: 600, top: 80, wall: "#f1cfae", trim: "#cf9a6c", sign: "فرن", awn: "#f29b30" },
  { id: "z", x: -600, w: 600, top: 340, wall: "#ead9b8", trim: "#c9a97c", sign: "مكوجي", awn: "#8e6fd8" },
  { id: "a", x: 0, w: 600, top: 70, wall: "#f4d8a0", trim: "#d9a65f", sign: "بقالة", awn: "#e3262d" },
  { id: "b", x: 600, w: 600, top: 340, wall: "#f0b98c", trim: "#cf8a58", sign: "عصير قصب", awn: "#2f9e6b" },
  { id: "c", x: 1200, w: 600, top: 80, wall: "#eccbb8", trim: "#c99680", sign: "قهوة", awn: "#2f86e0", cafe: true },
  { id: "d", x: 1800, w: 600, top: 340, wall: "#e2d5a8", trim: "#bfae72", sign: "مكتبة", awn: "#f29b30" },
];
/** Where things of the street are, in its own measures: the lamp post between the juice shop and the café, the pipe and
 * its tap on the café's wall. */
const [POLE, PIPE] = [1190, 1428];
const [BOARD_AT, BIN_AT] = [-470, -104];
const LAMP: Pt = [1040, 262];
const TAP: Pt = [PIPE + 4, 1092];

/** A rolling shutter over an opening, `k` of the way down. */
const Shutter: React.FC<{ x: number; y: number; w: number; h: number; k: number }> = ({ x, y, w, h, k }) => {
  const hh = Math.max(20, h * k);
  return (
    <g>
      <rect x={x} y={y} width={w} height={hh} fill="#aab2c0" stroke={INK} strokeWidth={8} />
      {Array.from({ length: Math.floor(hh / 30) }, (_, i) => <path key={i} d={`M ${x + 6} ${y + hh - 15 - i * 30} L ${x + w - 6} ${y + hh - 15 - i * 30}`} stroke="#7d8594" strokeWidth={5} />)}
      <rect x={x - 5} y={y + hh - 18} width={w + 10} height={20} rx={7} fill="#6f7786" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const Awning: React.FC<{ x: number; y: number; w: number; a: string; b?: string }> = ({ x, y, w, a, b = "#fff8ec" }) => {
  const [n, h, out] = [8, 64, 26];
  const top = (i: number) => x + (w * i) / n;
  const bot = (i: number) => x - out + ((w + 2 * out) * i) / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M ${top(i)} ${y} L ${top(i + 1)} ${y} L ${bot(i + 1)} ${y + h} L ${bot(i)} ${y + h} Z`} fill={i % 2 ? b : a} />)}
      {Array.from({ length: n }, (_, i) => <path key={`s${i}`} d={`M ${bot(i)} ${y + h} q ${(w + 2 * out) / n / 2} 28 ${(w + 2 * out) / n} 0 Z`} fill={i % 2 ? b : a} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
      <path d={`M ${x} ${y} L ${x + w} ${y} L ${x + w + out} ${y + h} L ${x - out} ${y + h} Z`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
};

/** A window of an upper floor, its two wooden leaves `k` of the way shut. */
const UpperWindow: React.FC<{ x: number; y: number; k: number; lit: number }> = ({ x, y, k, lit }) => {
  const leaf = lerp(34, 62, k);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-62} y={-88} width={124} height={176} rx={6} fill={lit > 0.5 ? "#ffe08a" : "#44506a"} stroke={INK} strokeWidth={8} />
      {([[lerp(-96, -62, k)], [lerp(62, 0, k)]] as const).map(([lx], i) => (
        <g key={i}>
          <rect x={lx} y={-88} width={leaf} height={176} fill="#2f9e6b" stroke={INK} strokeWidth={7} />
          {[-52, -16, 20, 56].map((yy) => <path key={yy} d={`M ${lx + 7} ${yy} L ${lx + leaf - 7} ${yy}`} stroke="#1f7a50" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      ))}
      <rect x={-104} y={88} width={208} height={18} rx={6} fill="#c9a37c" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const Sign: React.FC<{ x: number; w: number; text: string }> = ({ x, w, text }) => (
  <g>
    <rect x={x + 96} y={640} width={w - 192} height={78} rx={12} fill="#fff8ec" stroke={INK} strokeWidth={8} />
    <text x={x + w / 2} y={698} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={54} fill={INK} style={{ direction: "rtl" }}>{text}</text>
  </g>
);

const House: React.FC<{ b: Building; shut: number; win: number; lit: number }> = ({ b, shut, win, lit }) => {
  const rows = b.top < 110 ? [470, 200] : [470];
  const [sx, sw] = [b.x + SHOP_SIDE, b.w - 2 * SHOP_SIDE];
  return (
    <g>
      <rect x={b.x} y={b.top} width={b.w} height={BASE - b.top} fill={b.wall} stroke={INK} strokeWidth={9} />
      <rect x={b.x - 12} y={b.top - 24} width={b.w + 24} height={36} rx={6} fill={b.trim} stroke={INK} strokeWidth={8} />
      {rows.map((y) => <rect key={y} x={b.x + 5} y={y + 138} width={b.w - 10} height={12} fill={b.trim} />)}
      {rows.flatMap((y) => [0.27, 0.73].map((k) => <UpperWindow key={`${y}-${k}`} x={b.x + b.w * k} y={y} k={win} lit={lit} />))}
      {b.cafe ? (
        <>
          {/* a door, and a window on the room */}
          <path d={`M ${b.x + 56} ${BASE} L ${b.x + 56} 900 Q ${b.x + 56} 832 ${b.x + 126} 832 Q ${b.x + 196} 832 ${b.x + 196} 900 L ${b.x + 196} ${BASE} Z`} fill="#3a2b22" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <rect x={b.x + 262} y={870} width={290} height={236} rx={10} fill={lit > 0.5 ? "#ffe08a" : "#5a6678"} stroke={INK} strokeWidth={9} />
          <path d={`M ${b.x + 407} 870 L ${b.x + 407} 1106 M ${b.x + 262} 988 L ${b.x + 552} 988`} stroke={INK} strokeWidth={7} />
          <rect x={b.x + 244} y={1106} width={326} height={20} rx={6} fill={b.trim} stroke={INK} strokeWidth={7} />
          <Awning x={b.x + 236} y={734} w={342} a={b.awn} />
        </>
      ) : (
        <>
          <rect x={sx} y={SHOP_TOP} width={sw} height={BASE - SHOP_TOP} fill="#33291f" stroke={INK} strokeWidth={9} />
          <path d={`M ${sx + 18} 900 L ${sx + sw - 18} 900 M ${sx + 18} 1010 L ${sx + sw - 18} 1010`} stroke="#5d4837" strokeWidth={9} />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={sx + 30 + (i % 6) * ((sw - 60) / 6)} y={(i < 6 ? 900 : 1010) - 52 - rnd(i + b.x) * 18} width={46} height={50 + rnd(i + b.x) * 18} rx={8}
              fill={["#ffcf3f", "#62c8f5", "#ef7d3c", "#7ccf7a"][Math.floor(rnd(i * 3 + b.x) * 4)]} opacity={0.75} />
          ))}
          <Shutter x={sx} y={SHOP_TOP} w={sw} h={BASE - SHOP_TOP} k={shut} />
          <Awning x={sx - 14} y={734} w={sw + 28} a={b.awn} />
        </>
      )}
      <Sign x={b.x} w={b.w} text={b.sign} />
    </g>
  );
};

type StreetState = {
  /** How far each shop's shutter is down (the café has none). */
  shut?: Partial<Record<"y" | "z" | "a" | "b" | "d", number>>;
  /** The windows of the upper floors, 0 open to 1 shut. */
  win?: number;
  /** The street lamp and the lit windows, 0 to 1; the tap's water, 0 to 1. */
  lamp?: number; water?: number;
  /** The end of the day, 0 to 1. */
  dusk?: number;
  /** The hanging board « مفتوح » of the ironing shop: 0 hanging, 1 on the pavement. */
  board?: number;
  /** The lid of the bin on the pavement: 0 off (leaning against it), 1 on. On when nothing is said; `null`: it is
   * somewhere else (on the head of the one who is in the bin). */
  lid?: number | null;
  /** A closer shot: `[z, x, y]`, the point (x, y) of the picture at the middle of the frame. */
  zoom?: [number, number, number];
};
const zoomed = (zoom?: [number, number, number]) => (zoom ? `translate(${W / 2 - zoom[1] * zoom[0]} ${H / 2 - zoom[2] * zoom[0]}) scale(${zoom[0]})` : undefined);

/** The lid of the bin. */
const BinLid: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={58} ry={15} fill="#a7b0bf" stroke={INK} strokeWidth={8} />
    <path d="M -14 -12 q 14 -22 28 0" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

/** The street from `x0` (its own measure at the frame's left edge). */
const Street: React.FC<StreetState & { x0: number; t: number }> = ({ x0, t, shut = {}, win = 0, lamp = 0, water = 0, dusk = 0, board, lid = 1, zoom }) => (
  <g transform={zoomed(zoom)}>
    <defs>
      <linearGradient id="nas-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dusk > 0.5 ? "#f08a4b" : "#6fc3f7"} /><stop offset="1" stopColor={dusk > 0.5 ? "#ffd9a0" : "#dff3ff"} />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={BASE + 200} fill="url(#nas-sky)" />
    {dusk > 0.5 ? <circle cx={250} cy={300} r={96} fill="#ffe9a0" opacity={0.95} /> : (
      <g fill="#fff" opacity={0.9}>
        <ellipse cx={((t * 9 + 700) % 1500) - 200} cy={210} rx={120} ry={34} /><ellipse cx={((t * 9 + 760) % 1500) - 200} cy={184} rx={70} ry={34} />
      </g>
    )}
    {/* the houses far behind, which move less than the street */}
    <g transform={`translate(${-x0 * 0.45} 0)`}>
      {Array.from({ length: 14 }, (_, i) => {
        const [bx, top] = [-1200 + i * 250, 150 + rnd(i + 5) * 170];
        return (
          <g key={i}>
            <rect x={bx} y={top} width={236} height={BASE - top} fill={i % 2 ? "#d7c6b4" : "#cbb9a6"} />
            {Array.from({ length: 6 }, (_, k) => <rect key={k} x={bx + 34 + (k % 2) * 104} y={top + 46 + Math.floor(k / 2) * 110} width={52} height={64} fill="#a99886" />)}
          </g>
        );
      })}
    </g>
    <g transform={`translate(${-x0} 0)`}>
      {BUILDINGS.map((b) => <House key={b.id} b={b} shut={b.cafe ? 0 : shut[b.id as "y" | "z" | "a" | "b" | "d"] ?? (b.id === "d" ? 1 : 0)} win={win} lit={lamp} />)}
      {/* the laundry between two windows of the grocer's house */}
      <path d="M 232 404 Q 300 440 368 404" stroke={INK} strokeWidth={4} fill="none" />
      <path d="M 256 414 l 0 54 l 34 0 l 0 -48 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M 306 424 l -6 60 l 44 0 l -6 -62 Z" fill="#62c8f5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* the pipe on the café's wall, its tap and a bucket */}
      <path d={`M ${PIPE} 760 L ${PIPE} ${TAP[1] - 16}`} stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d={`M ${PIPE} 760 L ${PIPE} ${TAP[1] - 16}`} stroke="#9aa6b5" strokeWidth={11} strokeLinecap="round" />
      <path d={`M ${PIPE - 16} ${TAP[1] - 34} l 32 0 M ${PIPE} ${TAP[1] - 34} l 0 20 l 26 0 l 0 16`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {water > 0.02 ? (
        <g>
          <rect x={TAP[0] + 16} y={TAP[1] + 4} width={12} height={(BASE - 56 - TAP[1]) * Math.min(1, water * 1.6)} rx={6} fill="#62c8f5" />
          {water > 0.6 ? [0, 1, 2].map((i) => <circle key={i} cx={TAP[0] + 22 + Math.sin(t * 9 + i * 2) * 22} cy={BASE - 62 - Math.abs(Math.sin(t * 7 + i)) * 20} r={6} fill="#bfe6ff" />) : null}
        </g>
      ) : null}
      <path d={`M ${TAP[0] - 22} ${BASE - 60} L ${TAP[0] + 66} ${BASE - 60} L ${TAP[0] + 54} ${BASE + 14} L ${TAP[0] - 10} ${BASE + 14} Z`} fill="#3b6fd1" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* the lamp post, its box, its wires */}
      <path d={`M ${POLE} 300 Q ${POLE - 380} 372 ${POLE - 760} 300 M ${POLE} 300 Q ${POLE + 380} 372 ${POLE + 760} 300`} stroke={INK} strokeWidth={4} fill="none" />
      {lamp > 0.02 ? <circle cx={LAMP[0]} cy={LAMP[1] + 30} r={190} fill="#ffe36b" opacity={0.3 * lamp} /> : null}
      <rect x={POLE - 14} y={236} width={28} height={KERB - 236} fill="#8a7461" stroke={INK} strokeWidth={8} />
      <path d={`M ${POLE} 284 L ${LAMP[0] + 30} ${LAMP[1]}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
      <path d={`M ${LAMP[0] - 52} ${LAMP[1] + 4} Q ${LAMP[0]} ${LAMP[1] - 34} ${LAMP[0] + 52} ${LAMP[1] + 4} Z`} fill="#5d6675" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <ellipse cx={LAMP[0]} cy={LAMP[1] + 12} rx={40} ry={17} fill={lamp > 0.5 ? "#fff3a6" : "#cfd4dc"} stroke={INK} strokeWidth={7} />
      <rect x={POLE - 40} y={380} width={80} height={104} rx={10} fill="#aab2c0" stroke={INK} strokeWidth={8} />
      <path d={`M ${POLE + 6} 398 l -22 38 l 20 0 l -10 32 l 28 -44 l -20 0 Z`} fill={YELLOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
    {/* the pavement, the kerb, the road */}
    <rect x={-200} y={BASE} width={W + 400} height={KERB - BASE} fill="#e6d9c5" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 13 }, (_, i) => {
      const x = ((i * 130 - x0) % 1560 + 1560) % 1560 - 200;
      return <path key={i} d={`M ${x} ${BASE} L ${x - 26} ${KERB}`} stroke="#c9bba5" strokeWidth={5} />;
    })}
    <rect x={-200} y={KERB} width={W + 400} height={26} fill="#b9ac98" stroke={INK} strokeWidth={7} />
    <rect x={-200} y={KERB + 26} width={W + 400} height={H - KERB + 200} fill="#6b6f7e" />
    <rect x={-200} y={1640} width={W + 400} height={H - 1640 + 200} fill="#5f6372" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={((i * 300 - x0) % 1800 + 1800) % 1800 - 300} y={1800} width={150} height={16} rx={8} fill="#d9dbe2" opacity={0.8} />)}
    {/* the bin, its lid */}
    <g transform={`translate(${BIN_AT - x0} ${KERB - 26})`}>
      <ellipse cx={0} cy={4} rx={66} ry={12} fill="rgba(20,12,30,.26)" />
      <path d="M -50 -128 L -44 0 Q 0 12 44 0 L 50 -128 Z" fill="#8d97a8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -26 -112 L -22 -14 M 0 -110 L 0 -8 M 26 -112 L 22 -14" stroke="#6f7786" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={0} cy={-128} rx={50} ry={13} fill="#3d4350" stroke={INK} strokeWidth={8} />
      {lid === null ? null : <g transform={`translate(${lerp(70, 0, lid)} ${lerp(-56, -134, lid)}) rotate(${lerp(68, 0, lid)})`}><BinLid /></g>}
    </g>
    {/* the board, over the pavement it falls on */}
    {board === undefined ? null : (
      <g transform={`translate(${BOARD_AT + 190 * board - x0} ${lerp(908, KERB - 22, board * board)}) rotate(${Math.sin(board * Math.PI) * 64 - 9 * board}) scale(1 ${lerp(1, 0.46, ease(board, 0.7, 1))})`}>
        {board < 0.02 ? <path d="M -40 -34 L -40 -108 M 40 -34 L 40 -108" stroke={INK} strokeWidth={5} /> : null}
        <rect x={-62} y={-34} width={124} height={68} rx={10} fill="#fff8ec" stroke={INK} strokeWidth={7} />
        <text y={18} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={44} fill="#2f9e6b" style={{ direction: "rtl" }}>مفتوح</text>
      </g>
    )}
    {/* the end of the day over all of it */}
    {dusk > 0.02 ? <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#ff7a2a" opacity={0.2 * dusk} style={{ mixBlendMode: "multiply" }} /> : null}
  </g>
);

const street = (x0: number, state: (u: number, t: number, at: (n: number) => number) => StreetState = () => ({})) =>
  (_frame: Frame, u: number, t: number, at: (n: number) => number) => <Street x0={x0} t={t} {...state(u, t, at)} />;

// -------------------------------------------------------------------------------------------------------- the neighbours

/** الحسود: wide eyes that never rest, a violet shirt. */
const HASUD: Look = { shirt: "#8f5bd8", shorts: "#2f3350", shoes: "#ffd81f", hair: "tuft", long: true };
/** الجار: dark hair, a moustache, an orange shirt. */
const JAR: Look = {
  shirt: "#ef7d3c", shorts: "#3d4a5e", shoes: "#f4f4f4", hair: "none", long: true,
  over: (
    <g>
      <path d="M -160 -66 Q -174 -204 0 -208 Q 174 -204 160 -66 Q 118 -152 0 -148 Q -118 -152 -160 -66 Z" fill="#33261c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -78 68 Q -42 34 0 54 Q 42 34 78 68 Q 42 78 0 66 Q -42 78 -78 68 Z" fill="#33261c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  ),
};
/** The juice seller: white, an apron's bib, a paper hat. */
const SELLER: Look = {
  shirt: "#f4f4f4", shorts: "#5a6272", shoes: "#3b3f4a", hair: "none", long: true, skin: "#eef0f3",
  over: <path d="M -132 -104 L -108 -226 L 108 -226 L 132 -104 Q 0 -138 -132 -104 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />,
};
const helmet = (colour: string) => <path d={`M -156 -78 Q -156 -212 0 -216 Q 156 -212 156 -78 L 186 -66 L -186 -66 Z`} fill={colour} stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
const WORKER: Look = { shirt: "#ffb020", shorts: "#4a5a6e", shoes: "#3b3f4a", hair: "none", long: true, skin: "#eef0f3", over: helmet("#ffd81f") };
const PLUMBER: Look = { shirt: "#3b6fd1", shorts: "#3b6fd1", shoes: "#3b3f4a", hair: "none", long: true, skin: "#eef0f3", over: helmet("#e3262d") };

/** الحاج's head: a white cap, white brows and moustache, a beard under the chin. */
const HAGG_UNDER = <path d="M -152 30 Q -182 150 -100 218 L -64 190 L -34 236 L 0 200 L 34 236 L 64 190 L 100 218 Q 182 150 152 30 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
const HAGG_OVER = (
  <g>
    <path d="M -142 -96 Q -136 -206 0 -210 Q 136 -206 142 -96 Q 70 -134 0 -134 Q -70 -134 -142 -96 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -96 -156 Q 0 -182 96 -156 M -56 -190 Q 0 -200 56 -190" stroke="#c9ced8" strokeWidth={6} fill="none" strokeLinecap="round" />
    {[-1, 1].map((s) => <g key={s}><path d={`M ${s * 116} -82 Q ${s * 74} -112 ${s * 30} -88`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" /><path d={`M ${s * 116} -82 Q ${s * 74} -112 ${s * 30} -88`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" /></g>)}
    <path d="M -76 70 Q -40 38 0 58 Q 40 38 76 70 Q 40 82 0 70 Q -40 82 -76 70 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

/** A small glass of tea, its base at (0, 6): dark and strong with a leaf of mint, or pale. */
const Tea: React.FC<{ t?: number; pale?: boolean; steam?: boolean; s?: number }> = ({ t = 0, pale, steam = true, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {steam ? [0, 1].map((i) => <path key={i} d={`M ${-8 + i * 16} -62 q ${10 * Math.sin(t * 3 + i * 2)} -16 0 -32 q ${-10 * Math.sin(t * 3 + i * 2)} -16 0 -30`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />) : null}
    <path d="M -21 -54 L 21 -54 L 15 6 L -15 6 Z" fill="#f4fbff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -18.4 -38 L 18.4 -38 L 13.6 2.5 L -13.6 2.5 Z" fill={pale ? "#e6c58e" : "#a8321a"} />
    {pale ? null : <ellipse cx={4} cy={-40} rx={9} ry={4} fill="#3fae52" />}
  </g>
);

/** الحاج on his chair, the chair's feet at (x, y): a pale robe, prayer beads in the hand that rests, his tea in the other.
 * `sip`: the glass goes to his mouth; `offer`: he holds it out to the one on his right (our left). */
const Hagg: React.FC<{ x: number; y: number; s?: number; face: FaceSpec; t: number; sip?: number; offer?: number }> = ({ x, y, s = 0.95, face, t, sip = 0, offer = 0 }) => {
  const [robe, wood] = ["#dfe7f2", "#b07a4a"];
  const sh: Pt = [-62, -322];
  const hand: Pt = [lerp(lerp(-116, -30, sip), -236, offer), lerp(lerp(-222, -366, sip), -296, offer)];
  const elbow: Pt = [(sh[0] + hand[0]) / 2 - 36 * (1 - offer), (sh[1] + hand[1]) / 2 + 46 * (1 - offer * 0.6)];
  const wooden = (path: string, w = 16) => <><path d={path} stroke={INK} strokeWidth={w + 14} strokeLinecap="round" fill="none" /><path d={path} stroke={wood} strokeWidth={w} strokeLinecap="round" fill="none" /></>;
  const sleeve = (a: Pt, b: Pt) => <><path d={d([a, b])} stroke={INK} strokeWidth={44} strokeLinecap="round" /><path d={d([a, b])} stroke={robe} strokeWidth={30} strokeLinecap="round" /></>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={176} ry={20} fill="rgba(20,12,30,.26)" />
      {wooden("M -98 -150 L -98 -404 M 98 -150 L 98 -404")}
      <rect x={-106} y={-398} width={212} height={42} rx={10} fill={wood} stroke={INK} strokeWidth={8} />
      {wooden("M -106 -150 L -106 -4 M 106 -150 L 106 -4")}
      <path d="M -78 -156 L -70 -316 Q -66 -346 -34 -348 L 34 -348 Q 66 -346 70 -316 L 78 -156 Z" fill={robe} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -18 -348 L 0 -296 L 18 -348" stroke={INK} strokeWidth={7} fill="none" strokeLinejoin="round" />
      <path d="M -102 -178 Q 0 -200 102 -178 L 114 -36 Q 0 -14 -114 -36 Z" fill={robe} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 0 -160 L 0 -40" stroke="#b9c4d4" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={-54} cy={-14} rx={46} ry={18} fill="#8a5a3c" stroke={INK} strokeWidth={8} /><ellipse cx={54} cy={-14} rx={46} ry={18} fill="#8a5a3c" stroke={INK} strokeWidth={8} />
      {/* the hand that rests on his knee, the beads */}
      {sleeve([62, -322], [108, -246])}
      <path d={d([[108, -246], [72, -184]])} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => <circle key={i} cx={72 + Math.sin((i / 11) * 2 * Math.PI) * 15} cy={-142 - Math.cos((i / 11) * 2 * Math.PI) * 36} r={7} fill="#2f9e6b" stroke={INK} strokeWidth={3} />)}
      <circle cx={72} cy={-184} r={17} fill="#fff" stroke={INK} strokeWidth={8} />
      <g transform={`translate(0 ${-452 + Math.sin(t * 2.2) * 3}) scale(0.88)`}><BigHead face={face} hair="none" t={t} under={HAGG_UNDER} over={HAGG_OVER} /></g>
      {/* the hand that holds the glass, over his beard when he drinks */}
      {sleeve(sh, elbow)}
      <path d={d([elbow, hand])} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${-24 * sip * (1 - offer)})`}>
        <g transform="translate(0 -14)"><Tea t={t} s={1.5} steam={sip < 0.5} /></g>
        <circle r={17} fill="#fff" stroke={INK} strokeWidth={8} />
      </g>
    </g>
  );
};
/** Where the glass in الحاج's hand is on the picture, for a figure at (x, y) and scale s (at rest). */
const glassOf = (x: number, y: number, s = 0.95): Pt => [x - 116 * s, y - 250 * s];

// ------------------------------------------------------------------------------------------------------------ the things

/** The neighbour's new car from the side, its wheels on y. `flat`: each of the four tyres, 0 to 1 (the two we see, then
 * the two behind); `bumper`: 0 on the car, 1 lying on the road in front of the wheel, its whole length seen; `shine`:
 * it is new. */
const Car: React.FC<{ x: number; y: number; t: number; flat?: number[]; bumper?: number; shine?: number; s?: number }> = ({ x, y, t, flat = [0, 0, 0, 0], bumper = 0, shine = 0, s = 1.3 }) => {
  const [front, rear] = [flat[0] + flat[2] * 0.5, flat[1] + flat[3] * 0.5];
  const drop = (front + rear) * 9;
  const tilt = (front - rear) * 1.6;
  const tyre = (cx: number, k: number) => (
    <g>
      <ellipse cx={cx} cy={-56 + 16 * k} rx={56 + 8 * k} ry={56 - 16 * k} fill="#2a2c35" stroke={INK} strokeWidth={8} />
      {k > 0.5 ? <ellipse cx={cx} cy={-8} rx={74} ry={12} fill="#2a2c35" stroke={INK} strokeWidth={6} /> : null}
      <circle cx={cx} cy={-56 + 16 * k + drop * 0.4} r={24} fill="#d9dde5" stroke={INK} strokeWidth={6} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={330} ry={20} fill="rgba(20,12,30,.28)" />
      <g transform={`translate(0 ${drop}) rotate(${tilt})`}>
        <path d="M -306 -40 L -306 -118 Q -302 -152 -262 -158 L -176 -168 Q -128 -248 -52 -254 L 74 -254 Q 138 -248 184 -172 L 264 -154 Q 304 -146 308 -104 L 308 -40 Z" fill="#2f86e0" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        <path d="M -306 -84 L 308 -84" stroke="#1f62b0" strokeWidth={12} />
        <path d="M -150 -172 Q -116 -230 -56 -234 L -8 -234 L -8 -172 Z M 14 -234 L 70 -234 Q 124 -228 160 -172 L 14 -172 Z" fill="#cdeaff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M 3 -168 L 3 -52 M 28 -140 l 34 0" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={292} cy={-124} rx={15} ry={20} fill="#ffe36b" stroke={INK} strokeWidth={6} /><rect x={-312} y={-134} width={16} height={34} rx={6} fill={RED} stroke={INK} strokeWidth={6} />
        <circle cx={-184} cy={-40} r={70} fill="#1b1d25" /><circle cx={186} cy={-40} r={70} fill="#1b1d25" />
        {/* a bow on the roof: it is new */}
        <g transform={`translate(8 -254) rotate(${-40 * Math.min(1, front + rear)})`}>
          <path d="M 0 0 Q -56 -64 -70 -18 Q -60 12 0 0 Q 56 -64 70 -18 Q 60 12 0 0 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><circle r={13} fill={RED} stroke={INK} strokeWidth={7} />
        </g>
        {bumper < 0.02 ? <rect x={278} y={-72} width={46} height={30} rx={10} fill="#c9ced8" stroke={INK} strokeWidth={7} /> : <rect x={292} y={-70} width={14} height={26} rx={5} fill="#15161c" />}
      </g>
      {tyre(-184, flat[1])}{tyre(186, flat[0])}
      {bumper >= 0.02 ? (
        <g transform={`translate(${lerp(301, 142, bumper)} ${lerp(-57, 34, bumper * bumper) - Math.sin(Math.min(1, bumper * 1.25) * Math.PI) * 22}) rotate(${(1 - bumper) * 200})`}>
          <rect x={-lerp(23, 86, bumper)} y={-15} width={lerp(46, 172, bumper)} height={30} rx={12} fill="#c9ced8" stroke={INK} strokeWidth={7} />
          <path d={`M ${-lerp(10, 60, bumper)} -4 L ${lerp(10, 60, bumper)} -4`} stroke="#eef1f6" strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : null}
      {shine > 0 ? ([[-230, -214, 0], [150, -292, 1.3], [300, -196, 2.4]] as const).map(([sx, sy, ph], i) => {
        const k = 0.75 + 0.35 * Math.sin(t * 6 + ph);
        return <path key={i} transform={`translate(${sx} ${sy}) scale(${k * shine})`} d="M 0 -34 Q 5 -5 34 0 Q 5 5 0 34 Q -5 5 -34 0 Q -5 -5 0 -34 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
      }) : null}
    </g>
  );
};

/** A puff of air where a tyre gives up. */
const Puff: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x} ${y})`} opacity={1 - k}>
    {[[-30, -8, 26], [8, -30, 30], [40, -4, 24], [0, 6, 22]].map(([cx, cy, r], i) => <circle key={i} cx={cx * (1 + k)} cy={cy * (1 + k) - 30 * k} r={r * (0.6 + k * 0.7)} fill="#fff" stroke={INK} strokeWidth={5} />)}
  </g>
);

/** A glass of cane juice on the counter, its base at (x, y); `crack`: 0 whole, 1 split and emptied down the counter. */
const Juice: React.FC<{ x: number; y: number; crack?: number; s?: number }> = ({ x, y, crack = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {crack > 0 ? <path d={`M -30 0 Q 0 ${10 + 8 * crack} 34 0 L 30 ${96 * crack} Q 20 ${110 * crack} 10 ${88 * crack} L 6 ${40 * crack} L -8 ${70 * crack} Q -20 ${84 * crack} -24 ${50 * crack} Z`} fill="#c8e06a" stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
    <path d="M -27 -88 L 27 -88 L 21 0 L -21 0 Z" fill="#f4fbff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M ${-25 + 4 * crack} ${-70 + 58 * crack} L ${25 - 4 * crack} ${-70 + 58 * crack} L 19.5 -4 L -19.5 -4 Z`} fill="#c8e06a" />
    {crack < 0.3 ? <path d="M 10 -84 L 22 -120" stroke={RED} strokeWidth={7} strokeLinecap="round" /> : null}
    {crack > 0 ? <path d="M -4 -88 L 6 -62 L -8 -44 L 8 -22 L -2 0 M 6 -62 L 20 -52 M -8 -44 L -20 -36" stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
  </g>
);

/** A red cross on what is being blamed on him. */
const Cross: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => (
  <Pop x={x} y={y} k={k}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -44 -44 L 44 44 M 44 -44 L -44 44" stroke={INK} strokeWidth={36} strokeLinecap="round" /><path d="M -44 -44 L 44 44 M 44 -44 L -44 44" stroke={RED} strokeWidth={20} strokeLinecap="round" />
    </g>
  </Pop>
);

/** A head that watches from a window or a door, and drops out of sight: `k` 1 watching, 0 gone. Clipped to its opening. */
const Peeker: React.FC<{ id: string; box: [number, number, number, number]; s: number; k: number; side?: boolean; face: FaceSpec; t: number }> = ({ id, box: [bx, by, bw, bh], s, k, side, face, t }) => (
  <g>
    <clipPath id={`nas-peek-${id}`}><rect x={bx} y={by} width={bw} height={bh} /></clipPath>
    <g clipPath={`url(#nas-peek-${id})`}>
      <g transform={`translate(${bx + bw / 2 + (side ? (1 - k) * bw : 0)} ${by + bh - 168 * s * 0.5 + (side ? 0 : (1 - k) * bh)}) scale(${s})`}>
        <BigHead face={face} hair="none" skin="#eef0f3" t={t} />
      </g>
    </g>
  </g>
);

/** A street cat seen from the side, its paws on (x, y). */
const Cat: React.FC<{ x: number; y: number; t: number; scared?: boolean; turn?: number }> = ({ x, y, t, scared, turn = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-turn})`}>
    <path d={`M -44 -40 q -40 -${scared ? 70 : 20 + Math.sin(t * 3) * 8} -14 -${scared ? 104 : 64}`} stroke={INK} strokeWidth={19} fill="none" strokeLinecap="round" /><path d={`M -44 -40 q -40 -${scared ? 70 : 20 + Math.sin(t * 3) * 8} -14 -${scared ? 104 : 64}`} stroke="#ef9a3c" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -34 0 L -34 -24 M -10 0 L -10 -24 M 22 0 L 22 -24 M 42 0 L 42 -24" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <ellipse cx={0} cy={-44} rx={56} ry={30} fill="#ef9a3c" stroke={INK} strokeWidth={8} />
    <g transform="translate(50 -78)">
      <path d="M -30 -18 L -24 -52 L -4 -30 Z M 30 -18 L 24 -52 L 4 -30 Z" fill="#ef9a3c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <circle r={34} fill="#ef9a3c" stroke={INK} strokeWidth={8} />
      {[-13, 13].map((dx) => <circle key={dx} cx={dx} cy={-4} r={scared ? 10 : 6} fill={scared ? "#fff" : INK} stroke={INK} strokeWidth={scared ? 4 : 0} />)}
      {scared ? [-13, 13].map((dx) => <circle key={dx} cx={dx} cy={-4} r={3.5} fill={INK} />) : null}
      <path d="M -5 10 L 5 10 L 0 16 Z" fill="#c2495a" />
    </g>
  </g>
);

// ------------------------------------------------------------------------------------------------------------- the poses

/** The right arm straight out at something; up at something; a glass held in front of him; a hand behind the head. */
const AIM = P([-20, 14], [96, -8], [-10, 4], [12, -4], 8, 4);
const AIM_UP = P([-20, 14], [146, -8], [-10, 4], [12, -4], 2, -6);
const GLASS = P([-18, 10], [50, 96], [-8, 2], [8, -2], 0, 0);
const SCRATCH = P([-14, 8], [152, 136], [-8, 2], [8, -2], 0, 8);
const SAG = P([-6, 4], [6, -4], [-6, 2], [6, -2], 6, 16);
const REACH_UP = P([-150, -16], [150, 16], [-8, 2], [8, -2], 0, -8);

const HF = {
  /** He has seen something that is not his. */
  stare: { eyes: "bulge", brows: "one", mouth: "flat" },
  envy: { eyes: "bulge", brows: "angry", mouth: "grit" },
  innocent: { eyes: "open", brows: "up", mouth: "smile" },
  hurt: { eyes: "open", brows: "worried", mouth: "frown" },
  lost: { eyes: "bulge", brows: "worried", mouth: "flat", sweat: 1 },
} satisfies Record<string, FaceSpec>;
const DEADPAN: FaceSpec = { eyes: "half", brows: "none", mouth: "flat" };
const SERENE: FaceSpec = { eyes: "happy", brows: "none", mouth: "smile" };
const WATCHING: FaceSpec = { eyes: "bulge", brows: "worried", mouth: "wobble" };
const look = (f: FaceSpec, x: number, y: number, open = 0): FaceSpec => ({ ...f, look: [x, y], open });

// ------------------------------------------------------------------------------------------------------------ « الحسود »

const CAR_AT = 60;                 // the car, in the street's measure
const HAGG_AT = 1650;              // الحاج's chair
/** The shots of the street (its measure at the frame's left edge). */
const VIEW = { arrive: -1060, car: -480, juice: 400, blame: 560, alone: 810, tea: 890 };
const SHUT_BEHIND = { shut: { y: 1, z: 1, a: 1 }, win: 1, board: 1 };

/** Those who watch from the café while he looks at the tea: `k` 1 watching, 0 hidden. */
const Watchers: React.FC<{ k: number; t: number; face?: FaceSpec; x0?: number }> = ({ k, t, face = WATCHING, x0 = VIEW.tea }) => {
  return (
    <>
      <Peeker id="door" box={[1256 - x0, 840, 140, 350]} s={0.5} k={k} side face={look(face, 0.6, 0.2)} t={t} />
      <Peeker id="room" box={[1466 - x0, 874, 138, 228]} s={0.56} k={k} face={look(face, 0.5, 0.3)} t={t} />
      <Peeker id="up" box={[1362 - 62 - x0, 382, 124, 176]} s={0.42} k={k} face={look(face, 0.2, 0.8)} t={t} />
    </>
  );
};

/** Sitting cross-legged on the pavement, beside الحاج's table: the figure's anchor (its feet when standing) for hips on
 * the pavement. */
const SEAT: Pt = [292, KERB - 44 + 188];

const HASUD_SCENES: Record<string, Scene> = {
  // He walks into the street, and the street closes: two shutters, the windows, the board, and a cat into the bin.
  arrive: { set: "street", still: 2.2, back: street(VIEW.arrive, (u) => ({ shut: { y: slam(u, 0.35), z: slam(u, 0.8) }, win: slam(u, 1.2), board: ease(u, 0.85, 1.15), lid: u < 1.3 ? 0 : ease(u, 1.5, 1.58) })),
    draw: (u, t, _at, cover) => {
      const x = lerp(170, 400, ease(u, 0, 1.15));
      const scan = u < 1.2 ? 0.75 : Math.sin((u - 1.2) * 4.5) * 0.85;
      const gone = ease(u, 0.2, 0.74);
      const bin = BIN_AT - VIEW.arrive;
      const jump = ease(u, 1.25, 1.5);                                      // the cat: off the pavement, into the bin
      return (
        <>
          {gone < 1 ? (
            <g opacity={1 - ease(u, 0.6, 0.74)}>
              <Hany x={lerp(800, 730, gone)} y={lerp(F - 20, BASE + 6, gone)} s={lerp(0.74, 0.5, gone)} pose={u < 0.2 ? POSES.stand : walking(u * 2)} face={u < 0.2 ? FACES.calm : FACES.panic} look={LOOKS.other} t={t} flip />
            </g>
          ) : null}
          {jump < 1 ? <Cat x={lerp(bin - 150, bin, jump)} y={lerp(KERB - 30, KERB - 170, jump) - Math.sin(jump * Math.PI) * 150} t={t} scared={u > 0.9} turn={jump * 80} /> : null}
          <Hany x={x} y={F + 44} pose={u < 1.15 ? walking(u + 0.25) : POSES.stand} face={look(HF.stare, scan, -0.1)} look={HASUD} t={t} />
          {u > 1.2 ? <Marks x={x} y={F - 520} r={190} n={5} from={-150} span={120} /> : null}
          {cover ? null : <SketchTitle x={560} y={452} lines={[{ text: "الحسود", size: 126 }, { text: "وصل!!", band: true, size: 126 }]} />}
        </>
      );
    } },
  // The neighbour's new car.
  car: { set: "street", back: street(VIEW.car, () => SHUT_BEHIND), draw: (u, t, at, _cover, _film, talk) => {
    const you = at(1) > 0;                                                  // « واشمعنى إنت؟! »
    const rub = Math.sin(t * 11) * 9;
    return (
      <>
        <Car x={CAR_AT - VIEW.car} y={F + 24} t={t} shine={1} />
        <Hany x={925} y={F + 62} flip pose={you ? POSES.stand : P([-20, 14], [78 + rub, 16], [-10, 4], [12, -4], 6, 2)} face={you ? look({ eyes: "open", brows: "worried", mouth: "flat" }, -0.85, 0) : look(FACES.joy, -0.4, 0.2)} look={JAR} t={t}
          right={you ? null : <rect x={-24} y={-18} width={50} height={40} rx={10} fill={YELLOW} stroke={INK} strokeWidth={7} transform="rotate(14)" />} />
        <Hany x={152} y={F + 62} pose={keyed(u, [[0, POSES.stand], [0.25, AIM]])} face={look(you ? HF.envy : HF.stare, 0.85, you ? -0.05 : 0.25, talk("hasud"))} look={HASUD} t={t} />
        {you ? <Pop x={710} y={700} k={pop(at(1), 0, 0.3)}><Marks x={925} y={F - 464} r={186} n={4} from={-190} span={70} /></Pop> : null}
      </>
    );
  } },
  // Four tyres, then the bumper; a silence; and what its owner has to say, without a look at his car.
  flat: { set: "street", back: street(VIEW.car, () => SHUT_BEHIND), draw: (u, t, at, _cover, _film, talk) => {
    const times = [0.35, 0.6, 0.85, 1.1];
    const cx = CAR_AT - VIEW.car;
    const said = at(0) > -0.15;                                             // « كانت جديدة. »
    return (
      <>
        <Car x={cx} y={F + 24} t={t} flat={times.map((a) => ease(u, a, a + 0.16))} bumper={ease(u, 1.45, 1.72)} />
        {times.map((a, i) => <Puff key={i} x={cx + [300, -300, 160, -160][i]} y={F + (i < 2 ? 4 : -60)} k={(u - a) / 0.5} />)}
        <Hany x={925} y={F + 62} flip pose={POSES.stand} face={look(DEADPAN, said ? -0.9 : 0, said ? -0.1 : 0.1, talk("jar"))} look={JAR} t={t} />
        <Hany x={152} y={F + 62} pose={u < 0.4 ? AIM : POSES.stand} face={u < 0.35 ? look(HF.envy, 0.85, 0) : look(HF.innocent, u > 1.75 ? -0.2 : -0.7, -0.75)} look={HASUD} t={t} />
      </>
    );
  } },
  // The juice seller and his customers.
  juice: { set: "street", back: street(VIEW.juice, () => ({ shut: { a: 1 }, win: 1 })), draw: (u, t, at, _cover, _film, talk) => <JuiceShop u={u} t={t} talk={talk} point={at(1) > 0} /> },
  cracked: { set: "street", back: street(VIEW.juice, () => ({ shut: { a: 1 }, win: 1 })), draw: (u, t, at, _cover, _film, talk) => <JuiceShop u={u} t={t} talk={talk} broken said={at(0)} /> },
  // Everything that went wrong this week is his doing.
  blame: { set: "street", back: street(VIEW.blame, () => ({ shut: { a: 1, b: 1 }, win: 1 })), draw: (_u, t, at, _cover, _film, talk) => {
    const [lampX, lampY] = [LAMP[0] - VIEW.blame, LAMP[1] + 10];
    const [tapX, tapY] = [TAP[0] - VIEW.blame + 10, TAP[1] - 10];
    const jab = (n: number) => at(n) > 0 && at(n) < 0.9;                    // « إنت! », « برضه إنت! »
    const protest = at(4) > -0.1 && at(5) < -0.1;                           // « أنا كنت نايم! »
    const verdict = at(5) > -0.1;                                           // « حتى وإنت نايم… وشّك نحس! »
    const jar: Pose = verdict ? (at(6) > 0 ? POSES.scold : POSE.finger) : jab(1) || jab(3) ? AIM : at(2) > 0 && at(3) < 0 ? P([-20, 14], [100, -4], [-10, 4], [12, -4], 10, 2) : at(0) > 0 && at(1) < 0 ? AIM_UP : POSES.stand;
    const flinch = jab(1) || jab(3) || at(6) > 0;
    return (
      <>
        <Cross x={lampX} y={lampY} k={pop(at(0), 0.25, 0.3)} />
        <Cross x={tapX} y={tapY} k={pop(at(2), 0.3, 0.3)} s={0.8} />
        <Hany x={230} y={F + 50} pose={jar} face={look(FACES.rage, 0.85, jab(1) || jab(3) || verdict ? 0 : -0.5, talk("jar"))} look={JAR} t={t} />
        <Hany x={720} y={F + 50} flip pose={protest ? POSE.ask : flinch ? POSE.recoil : at(6) > 0.5 ? SAG : POSES.stand}
          face={look(protest ? HF.lost : at(6) > 0.2 ? HF.hurt : flinch ? FACES.shock : HF.lost, -0.8, 0, talk("hasud"))} look={HASUD} t={t} />
        {jab(1) ? <Marks x={720} y={F - 470} r={190} n={4} from={-150} span={70} /> : null}
        {jab(3) ? <Marks x={720} y={F - 470} r={190} n={4} from={-150} span={70} /> : null}
        {protest ? <Pop x={850} y={520} k={pop(at(4), 0.05, 0.3)}><text x={850} y={540} fontFamily={SKETCH} fontWeight={900} fontSize={110} fill="#fff" stroke={INK} strokeWidth={16} strokeLinejoin="round" paintOrder="stroke">Zzz</text></Pop> : null}
      </>
    );
  } },
  // Nobody is left in the street, but one.
  alone: { set: "street", back: street(VIEW.alone, () => ({ shut: { a: 1, b: 1 }, win: 0 })), draw: (u, t) => (      // the windows are open again: they watch
    <>
      <Watchers k={0.72} t={t} x0={VIEW.alone} />
      <TeaTable t={t} x0={VIEW.alone} />
      <Hagg x={HAGG_AT - VIEW.alone} y={KERB - 12} face={look(SERENE, -0.3, 0)} t={t} sip={0.5 + 0.5 * Math.sin(u * 2.4)} />
      <Hany x={SEAT[0] + VIEW.tea - VIEW.alone} y={SEAT[1] - 34 * (1 - ease(u, 0, 0.28)) ** 2} sit shadow={false} pose={SAG} face={u < 0.9 ? look(HF.hurt, 0, 0.6) : look(HF.stare, 0.85, 0.1)} look={HASUD} t={t} />
      <g transform={`translate(${lerp(1100, -80, u / 1.5)} ${F + 150 - Math.abs(Math.sin(u * 5)) * 60}) rotate(${u * 300})`}><rect x={-30} y={-22} width={60} height={44} rx={6} fill="#fff8ec" stroke={INK} strokeWidth={6} /></g>
    </>
  ) },
  // الحاج, his adhkar, and his tea.
  tea: { set: "street", back: street(VIEW.tea, () => ({ shut: { b: 1 }, win: 0 })), draw: (u, t, at, _cover, _film, talk) => {
    const eyes = at(2) > 0;                                                 // « حتى الشاي بتاعك… »
    return (
      <>
        <Watchers k={0.72 + 0.28 * ease(at(2), 0.1, 0.45)} t={t} />
        <TeaTable t={t} />
        <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={look(SERENE, -0.5, 0, talk("hagg"))} t={t} sip={at(1) < 0 ? 0.4 * ease(u, 0.2, 0.7) : 0} />
        <Hany x={SEAT[0]} y={SEAT[1]} sit shadow={false} pose={eyes ? keyed(at(2), [[0, GLASS], [0.3, { ...GLASS, lean: 18, head: 10 }]]) : GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} pale steam={false} /></g>}
          face={look(eyes ? (at(3) > 0 ? HF.envy : HF.stare) : at(1) > 0 ? HF.lost : HF.stare, 0.85, eyes ? 0.3 : 0, talk("hasud"))} look={HASUD} t={t} />
        {at(3) > 0 ? <Marks x={glassOf(HAGG_AT - VIEW.tea, KERB - 12)[0]} y={glassOf(HAGG_AT - VIEW.tea, KERB - 12)[1]} r={70} n={6} from={150} span={240} /> : null}
      </>
    );
  } },
  // Everybody takes cover. Nothing happens. He drinks.
  duck: { set: "street", back: (_frame, u, t) => <Street x0={VIEW.tea} t={t} shut={{ b: 1 }} zoom={closeUp(u)} />, draw: (u, t) => {
    const close = closeUp(u);
    const sip = ease(u, 2.35, 2.7);
    return (
      <>
        <g transform={zoomed(close)}>
          <Watchers k={u < 1 ? 1 - ease(u, 0.12, 0.3) : ease(u, 2.8, 3.2)} t={t} face={u < 1 ? FACES.panic : { eyes: "bulge", brows: "up", mouth: "gasp" }} />
          <TeaTable t={t} />
          <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={sip > 0.5 ? look(SERENE, 0, 0) : look({ eyes: u > 1.62 && u < 1.8 ? "closed" : "half", brows: "none", mouth: "smile" }, -0.5, 0.2)} t={t} sip={sip} />
          <Hany x={SEAT[0]} y={SEAT[1]} sit shadow={false} pose={u < 1 ? { ...GLASS, lean: 18, head: 10 } : GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} pale steam={false} /></g>}
            face={look(u < 2.35 ? HF.envy : HF.lost, 0.85, 0.25)} look={HASUD} t={t} />
        </g>
      </>
    );
  } },
  // « قول ما شاء الله… واشرب. »
  offer: { set: "street", back: street(VIEW.tea, () => ({ shut: { b: 1 } })), draw: (_u, t, at, _cover, _film, talk) => {
    const give = ease(at(1), -0.1, 0.3);
    return (
      <>
        <Watchers k={1} t={t} face={{ eyes: "open", brows: "up", mouth: "smile" }} />
        <TeaTable t={t} />
        <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={look(SERENE, -0.5, 0, talk("hagg"))} t={t} offer={give} />
        <Hany x={SEAT[0]} y={SEAT[1]} sit shadow={false} pose={give > 0.5 ? { ...GLASS, armL: [-70, -40] } : GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} pale steam={false} /></g>}
          face={look(give > 0.5 ? HF.innocent : HF.lost, 0.85, 0.1)} look={HASUD} t={t} />
      </>
    );
  } },
  // What had really gone wrong: a fuse, a pipe.
  causes: { set: "street", back: street(VIEW.blame, (_u, _t, at) => ({ shut: { a: 1, b: 1 }, lamp: at(1) > 0.15 ? 1 : 0, water: ease(at(1), 0.6, 1) })), draw: (_u, t, at) => {
    const px = POLE - VIEW.blame;
    const sorry = at(2) > 0;                                                // « ومفيش حد «وشّه نحس»… »
    const peace = at(3) > 0;                                                // « ده اسمه تَطَيُّر. »
    return (
      <>
        <path d={`M ${px - 62} ${KERB} L ${px - 36} 560 M ${px + 62} ${KERB} L ${px + 36} 560`} stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d={`M ${px - 62} ${KERB} L ${px - 36} 560 M ${px + 62} ${KERB} L ${px + 36} 560`} stroke="#d9a65f" strokeWidth={9} strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${px - 58 + i * 3} ${KERB - 60 - i * 86} L ${px + 58 - i * 3} ${KERB - 60 - i * 86}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />)}
        <Hany x={px} y={870} s={0.62} pose={{ ...REACH_UP, armR: [150 + Math.sin(t * 9) * 8, 16] }} face={at(1) > 0.15 ? FACES.joy : { eyes: "squint", brows: "angry", mouth: "flat" }} look={WORKER} t={t} shadow={false} />
        {at(1) > 0.15 && at(1) < 0.9 ? <Marks x={LAMP[0] - VIEW.blame} y={LAMP[1] + 16} r={70} n={8} from={0} span={315} /> : null}
        <Hany x={TAP[0] - VIEW.blame + 150} y={KERB - 6} s={0.62} flip pose={POSE.bend} face={at(1) > 0.6 ? FACES.joy : { eyes: "squint", brows: "angry", mouth: "flat" }} look={PLUMBER} t={t}
          right={<path d="M 0 0 L 0 -70 M -16 -70 q 16 -26 32 0" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />} />
        <Hany x={212} y={F + 56} pose={peace ? P([-20, 14], [70, 30], [-10, 4], [12, -4], 4, 2) : sorry ? SCRATCH : POSES.stand}
          face={peace ? look(FACES.calm, 0.8, 0) : sorry ? look(FACES.guilty, 0.6, 0.5) : look({ eyes: "bulge", brows: "up", mouth: "gasp" }, 0.8, -0.5)} look={JAR} t={t} />
        <Hany x={532} y={F + 56} pose={peace ? P([-70, 30], [20, -14], [-10, 4], [12, -4], -4, -2) : POSES.stand}
          face={peace ? look(FACES.joy, -0.6, 0) : sorry ? look(HF.innocent, -0.7, 0) : look({ eyes: "bulge", brows: "up", mouth: "gasp" }, 0.7, -0.5)} look={HASUD} t={t} />
      </>
    );
  } },
  // The end of the day: the three of them, and what protects. Veiled while the surah is recited.
  sunset: { set: "street", back: street(VIEW.tea, (_u, _t, at) => ({ dusk: 1, lamp: 1, shut: { b: 1 - ease(at(0), 0.5, 1.1), d: 1 - ease(at(0), 1.3, 1.9) } })), draw: (u, t) => (
    <>
      <TeaTable t={t} />
      <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={look(SERENE, -0.4, 0)} t={t} sip={Math.max(0, Math.sin(u * 0.9 - 1)) ** 2} />
      <Hany x={150} y={F + 44} s={0.9} pose={GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} /></g>} face={look(FACES.calm, 0.7, 0)} look={JAR} t={t} />
      <Hany x={SEAT[0] + 110} y={SEAT[1]} sit shadow={false} pose={GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} /></g>} face={look(HF.innocent, 0.7, 0)} look={HASUD} t={t} />
    </>
  ) },
  end: { set: "street", back: street(VIEW.tea, () => ({ dusk: 1, lamp: 1, shut: { b: 0, d: 0 } })), draw: (_u, t, at) => (
    <>
      <defs><linearGradient id="nas-call" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1226" stopOpacity={0} /><stop offset="0.3" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="0.72" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="1" stopColor="#1b1226" stopOpacity={0} /></linearGradient></defs>
      <rect x={0} y={330} width={W} height={430} fill="url(#nas-call)" opacity={ease(at(2), -0.15, 0.25)} />
      <TeaTable t={t} />
      <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={look(SERENE, -0.2, 0)} t={t} />
      <Hany x={150} y={F + 44} s={0.9} pose={GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} /></g>} face={look(FACES.calm, 0.3, 0)} look={JAR} t={t} />
      <Hany x={SEAT[0] + 110} y={SEAT[1]} sit shadow={false} pose={at(2) > 0 ? keyed(at(2), [[0, GLASS], [0.3, { ...GLASS, armR: [96, 60] }]]) : GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} /></g>}
        face={at(1) > 0 ? look(FACES.joy, 0, 0) : look(HF.innocent, 0, 0)} look={HASUD} t={t} />
    </>
  ) },
};

/** The close shot of the glass, while nothing happens: between the second everybody is hidden and the second he drinks. */
function closeUp(u: number): [number, number, number] | undefined {
  const [gx, gy] = glassOf(HAGG_AT - VIEW.tea, KERB - 12);
  return u >= 1 && u < 2.3 ? [2.2, gx + 30, gy - 80] : undefined;
}

/** A low table between them: a tray, a teapot. */
const TeaTable: React.FC<{ t: number; x0?: number }> = ({ t, x0 = VIEW.tea }) => {
  const x = 1490 - x0;
  return (
    <g transform={`translate(${x} ${KERB - 8})`}>
      <path d="M -50 0 L -34 -150 M 50 0 L 34 -150" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <ellipse cx={0} cy={-156} rx={104} ry={24} fill="#c9ced8" stroke={INK} strokeWidth={8} />
      <path d="M -40 -168 Q -46 -232 0 -236 Q 46 -232 40 -168 Z" fill="#e3262d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 40 -206 q 34 -6 40 -34 M -40 -214 q -34 6 -30 34 q 4 14 30 6" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={-244} r={9} fill={INK} />
      <path d={`M 76 -246 q ${8 * Math.sin(t * 3)} -14 0 -28`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
    </g>
  );
};

/** The juice shop: its counter in the opening, the seller behind it, his customers on the pavement. `broken`: the cut
 * after he has looked at it: three glasses split one after the other, the customers gone, the shutter down. */
const JuiceShop: React.FC<{ u: number; t: number; talk: (who: string) => number; point?: boolean; broken?: boolean; said?: number }> = ({ u, t, talk, point, broken, said = -1 }) => {
  const b = BUILDINGS.find((house) => house.id === "b")!;                    // by its name: a house added up the street moves every index
  const [sx, sw] = [b.x + SHOP_SIDE - VIEW.juice, b.w - 2 * SHOP_SIDE];
  const top = 1076;                                                         // the counter's top
  const cracks = [0.3, 0.75, 1.2].map((a) => (broken ? ease(u, a, a + 0.25) : 0));
  const hide = broken ? ease(u, 1.62, 1.86) : 0;
  const down = broken ? ease(u, 1.9, 2.2) : 0;
  const spoke = said > -0.1;
  return (
    <>
      <clipPath id="nas-shop"><rect x={sx} y={SHOP_TOP} width={sw} height={top - SHOP_TOP} /></clipPath>
      <g clipPath="url(#nas-shop)">
        <Hany x={sx + sw / 2 + 40} y={top + 214 + hide * 300} s={0.72} half pose={broken && u > 0.3 ? POSES.dread : P([-40, -30], [40, 30], [-8, 2], [8, -2])}
          face={!broken ? look(FACES.joy, 0.3, 0.2) : u < 0.3 ? look(FACES.joy, 0, 0.3) : u < 1.45 ? look(FACES.panic, -0.3, 0.7) : look({ eyes: "squint", brows: "angry", mouth: "flat" }, -0.9, 0.1)} look={SELLER} t={t} />
      </g>
      <rect x={sx + 6} y={top} width={sw - 12} height={BASE - top} fill="#ffcf3f" stroke={INK} strokeWidth={9} />
      <rect x={sx + 6} y={top + 44} width={sw - 12} height={22} fill="#2f9e6b" />
      <rect x={sx - 6} y={top - 16} width={sw + 12} height={24} rx={8} fill="#fff8ec" stroke={INK} strokeWidth={8} />
      {[0, 1, 2].map((i) => <Juice key={i} x={sx + 64 + i * 84} y={top - 16} crack={cracks[i]} />)}
      {/* the cane, and the jug */}
      <path d={`M ${sx + sw - 44} ${top - 16} l 30 -230 M ${sx + sw - 70} ${top - 16} l 20 -250`} stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d={`M ${sx + sw - 44} ${top - 16} l 30 -230 M ${sx + sw - 70} ${top - 16} l 20 -250`} stroke="#a9c94a" strokeWidth={13} strokeLinecap="round" />
      {down > 0 ? <Shutter x={sx} y={SHOP_TOP} w={sw} h={BASE - SHOP_TOP} k={down} /> : null}
      {/* his customers */}
      {[0, 1].map((i) => {
        const run = broken ? u * 1500 : 0;
        return run > 700 ? null : (
          <Hany key={i} x={836 + i * 126 + run} y={F + 16 + i * 34} s={0.74} flip={!broken} pose={broken ? walking(u * 2.4 + i) : GLASS} right={<g transform="translate(0 -30)"><Juice x={0} y={30} s={0.8} /></g>}
            face={broken ? FACES.panic : look(FACES.joy, -0.5, 0.1)} look={LOOKS.other} t={t} />
        );
      })}
      <Hany x={170} y={F + 56} pose={broken ? (spoke ? POSE.ask : POSES.stand) : point ? AIM : POSES.stand}
        face={broken ? (spoke ? look(HF.innocent, 0, -0.1, talk("hasud")) : u < 1.5 ? look(HF.stare, 0.8, 0.35) : look(HF.lost, 0.5, 0)) : look(point ? HF.envy : HF.stare, 0.85, 0.1, talk("hasud"))} look={HASUD} t={t} />
    </>
  );
};

// ------------------------------------------------------------------------------------------------------------ « الحشري »
// Episode 2, « رايح فين؟! » (docs/scripts/nas-2-5.md): the one who must know. He comes out of everything the street has
// (a window, the bin, a manhole, the lamp post, the neighbour's own armchair) with one more question and a notebook.

/** الحشري: a red cap, its peak forward, a pencil behind the ear, a green shirt. */
const HISHARI: Look = {
  shirt: "#19a974", shorts: "#4a78c2", shoes: "#fff8ec", hair: "none", long: true,
  over: (
    <g>
      <g transform="translate(-152 -84) rotate(-24)">
        <rect x={-9} y={-74} width={18} height={104} rx={4} fill={YELLOW} stroke={INK} strokeWidth={6} />
        <path d="M -9 30 L 0 56 L 9 30 Z" fill="#f4d8a0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-9} y={-74} width={18} height={20} rx={4} fill="#ef7d8c" stroke={INK} strokeWidth={6} />
      </g>
      <path d="M -158 -92 Q -170 -214 0 -218 Q 170 -214 158 -92 Q 80 -142 0 -142 Q -80 -142 -158 -92 Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M 30 -142 Q 150 -170 226 -108 Q 140 -96 62 -112 Z" fill="#b81d24" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={0} cy={-218} r={13} fill="#fff8ec" stroke={INK} strokeWidth={7} />
    </g>
  ),
};

/** The same, his cap turned the other way: he faces left. */
const HISHARI_L: Look = { ...HISHARI, over: <g transform="scale(-1 1)">{HISHARI.over}</g> };

const QF = {
  /** He wants to know. */
  nosy: { eyes: "bulge", brows: "up", mouth: "smile" },
  /** He writes it down. */
  note: { eyes: "half", brows: "one", mouth: "flat" },
  let: { eyes: "open", brows: "worried", mouth: "frown" },
  gossip: { eyes: "bulge", brows: "one", mouth: "grin" },
  outraged: { eyes: "bulge", brows: "angry", mouth: "gasp" },
  proud: { eyes: "closed", brows: "angry", mouth: "flat" },
} satisfies Record<string, FaceSpec>;
/** The neighbour, who would like to be left alone. */
const JF = {
  wary: { eyes: "open", brows: "one", mouth: "flat" },
  fedup: { eyes: "half", brows: "angry", mouth: "flat" },
  cross: { eyes: "squint", brows: "angry", mouth: "shout" },
  relief: { eyes: "closed", brows: "none", mouth: "smile" },
} satisfies Record<string, FaceSpec>;

/** His notebook in a hand: open, with the lines he has written so far; or shut. */
const Notebook: React.FC<{ lines?: number; shut?: boolean; s?: number }> = ({ lines = 3, shut, s = 1 }) => (
  <g transform={`rotate(-8) scale(${s})`}>
    <rect x={-48} y={-70} width={96} height={122} rx={9} fill={shut ? "#2f86e0" : "#fff8ec"} stroke={INK} strokeWidth={7} />
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-35 + i * 14} cy={-70} r={6.5} fill="#aab2c0" stroke={INK} strokeWidth={4} />)}
    {shut ? <rect x={-26} y={-26} width={52} height={30} rx={6} fill="#fff8ec" stroke={INK} strokeWidth={5} />
      : Array.from({ length: Math.min(5, lines) }, (_, i) => <path key={i} d={`M -32 ${-42 + i * 19} L ${10 + rnd(i + 3) * 22} ${-42 + i * 19}`} stroke="#3b6fd1" strokeWidth={6} strokeLinecap="round" />)}
  </g>
);
/** His pencil in a hand, its point down; `write`: it scribbles. */
const Pencil: React.FC<{ write?: number; t?: number }> = ({ write = 0, t = 0 }) => (
  <g transform={`translate(${Math.sin(t * 26) * 7 * write} ${Math.cos(t * 19) * 4 * write}) rotate(${-32 + Math.sin(t * 26) * 8 * write})`}>
    <rect x={-8} y={-78} width={16} height={84} rx={4} fill={YELLOW} stroke={INK} strokeWidth={6} />
    <path d="M -8 6 L 0 30 L 8 6 Z" fill="#f4d8a0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
/** The neighbour's shopping, hanging from a hand: a paper bag, three tomatoes showing. */
const Bag: React.FC = () => (
  <g transform="translate(0 16)">
    <path d="M -24 16 Q 0 -40 24 16" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    {([[-26, 6], [4, -4], [30, 8]] as Pt[]).map(([x, y], i) => (
      <g key={i}><circle cx={x} cy={y + 12} r={23} fill={RED} stroke={INK} strokeWidth={6} /><path d={`M ${x - 9} ${y - 9} l 9 7 l 9 -7`} stroke="#2f9e6b" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
    ))}
    <path d="M -58 18 L 58 18 L 48 134 L -48 134 Z" fill="#d9b382" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -32 46 L 32 46" stroke="#b8905e" strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** The iron cover of a manhole, its middle at (x, y). */
const HOLE_K = 1.18;
const IronCover: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${HOLE_K})`}>
    <ellipse cx={0} cy={8} rx={100} ry={23} fill="#3d4350" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={0} rx={100} ry={23} fill="#8d97a8" stroke={INK} strokeWidth={8} />
    <path d="M -62 0 L 62 0 M -34 -14 L -34 14 M 0 -18 L 0 18 M 34 -14 L 34 14" stroke="#6f7786" strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** A manhole in the road at (x, y) of the frame. `open`: its hole, and what comes out of it, cut at the hole's near
 * edge; else its cover on it. */
const Manhole: React.FC<{ id: string; x: number; y: number; open?: boolean; children?: React.ReactNode }> = ({ id, x, y, open, children }) => (
  <g>
    <ellipse cx={x} cy={y} rx={122 * HOLE_K} ry={31 * HOLE_K} fill="#4a4e5b" stroke={INK} strokeWidth={8} />
    {open ? (
      <>
        <ellipse cx={x} cy={y} rx={100 * HOLE_K} ry={23 * HOLE_K} fill="#101116" />
        <clipPath id={`nas-hole-${id}`}><rect x={x - 700} y={y - 1600} width={1400} height={1600} /><ellipse cx={x} cy={y} rx={100 * HOLE_K} ry={23 * HOLE_K} /></clipPath>
        <g clipPath={`url(#nas-hole-${id})`}>{children}</g>
      </>
    ) : <IronCover x={x} y={y} />}
  </g>
);

/** What he pictures: a cloud over his head, small ones down to him. */
const Thought: React.FC<{ x: number; y: number; k: number; to: Pt; children: React.ReactNode }> = ({ x, y, k, to, children }) => {
  const puffs: [number, number, number][] = [[-150, 14, 92], [-76, -58, 100], [44, -72, 108], [150, -12, 96], [92, 60, 92], [-36, 72, 100]];
  return (
    <Pop x={x} y={y} k={k}>
      {[0, 1, 2].map((i) => <circle key={i} cx={lerp(x + 40, to[0], 0.42 + i * 0.26)} cy={lerp(y + 130, to[1], 0.2 + i * 0.36)} r={24 - i * 7} fill="#fff" stroke={INK} strokeWidth={7} />)}
      {puffs.map(([dx, dy, r], i) => <circle key={i} cx={x + dx} cy={y + dy} r={r} fill="#fff" stroke={INK} strokeWidth={9} />)}
      {puffs.map(([dx, dy, r], i) => <circle key={`f${i}`} cx={x + dx} cy={y + dy} r={r - 5} fill="#fff" />)}
      {children}
    </Pop>
  );
};
/** A tomato; and the feast he makes of it: a table, a dish under its cover, a pot that steams, a full plate. */
const Tomato: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={62} fill={RED} stroke={INK} strokeWidth={8} /><path d="M -30 -40 Q -44 -10 -30 16" stroke="#ff8a80" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M -26 -58 L 0 -40 L 26 -58 M 0 -40 L 0 -74" stroke="#2f9e6b" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Feast: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -190 20 L 190 20 L 168 92 L -168 92 Z" fill="#fff8ec" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -150 92 L -150 128 M 150 92 L 150 128" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d="M -70 20 Q -70 -62 0 -66 Q 70 -62 70 20 Z" fill="#c9ced8" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><circle cx={0} cy={-72} r={10} fill={INK} />
    <path d="M -168 20 L -160 -30 L -96 -30 L -88 20 Z" fill="#ef7d3c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[0, 1].map((i) => <path key={i} d={`M ${-140 + i * 26} -40 q ${8 * Math.sin(t * 3 + i * 2)} -14 0 -28`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />)}
    <ellipse cx={128} cy={16} rx={56} ry={12} fill="#fff" stroke={INK} strokeWidth={7} />
    {[104, 130, 154].map((cx, i) => <circle key={cx} cx={cx} cy={-4 - (i % 2) * 6} r={17} fill={RED} stroke={INK} strokeWidth={6} />)}
  </g>
);

/** The neighbour's living room: the wall, the floor, his front door (`door`: 0 shut, 1 open on the day outside), a
 * picture of hills, a lamp. An armchair is put in it by the scene. */
const [ROOM_FLOOR, DOOR_X, DOOR_W, DOOR_TOP] = [1180, 300, 248, 470];
const Room: React.FC<{ door?: number; zoom?: [number, number, number] }> = ({ door = 0, zoom }) => {
  const leaf = lerp(DOOR_W, 56, door);
  const [x1, top, bottom] = [DOOR_X + leaf, DOOR_TOP - 30 * door, ROOM_FLOOR + 40 * door];
  return (
    <g transform={zoomed(zoom)}>
      <rect x={-400} y={-400} width={W + 800} height={ROOM_FLOOR + 400} fill="#f4e2c2" />
      <rect x={-400} y={930} width={W + 800} height={ROOM_FLOOR - 930} fill="#ecd0a4" />
      <path d={`M -400 930 L ${W + 400} 930`} stroke="#d6b07c" strokeWidth={10} />
      <rect x={-400} y={ROOM_FLOOR} width={W + 800} height={H - ROOM_FLOOR + 400} fill="#c48f5e" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M -400 ${ROOM_FLOOR + 64 + i * 96} L ${W + 400} ${ROOM_FLOOR + 64 + i * 96}`} stroke="#a87548" strokeWidth={5} />)}
      <rect x={-400} y={ROOM_FLOOR - 26} width={W + 800} height={30} fill="#8a5a3c" stroke={INK} strokeWidth={7} />
      <ellipse cx={690} cy={1372} rx={400} ry={60} fill="#c2495a" stroke={INK} strokeWidth={8} /><ellipse cx={690} cy={1372} rx={330} ry={40} fill="none" stroke="#ffd9a0" strokeWidth={8} />
      {/* the door, and the day behind it */}
      <rect x={DOOR_X - 22} y={DOOR_TOP - 22} width={DOOR_W + 44} height={ROOM_FLOOR - DOOR_TOP + 22} fill="#6e4a30" stroke={INK} strokeWidth={9} />
      <rect x={DOOR_X} y={DOOR_TOP} width={DOOR_W} height={ROOM_FLOOR - DOOR_TOP} fill="#bfe6ff" />
      <rect x={DOOR_X} y={ROOM_FLOOR - 170} width={DOOR_W} height={170} fill="#e6d9c5" />
      <path d={`M ${DOOR_X} ${DOOR_TOP} L ${x1} ${top} L ${x1} ${bottom} L ${DOOR_X} ${ROOM_FLOOR} Z`} fill="#a8703f" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {[0.08, 0.55].map((k) => (
        <path key={k} d={`M ${DOOR_X + leaf * 0.16} ${lerp(DOOR_TOP, ROOM_FLOOR, k) + 20} L ${DOOR_X + leaf * 0.84} ${lerp(top, bottom, k) + 20} L ${DOOR_X + leaf * 0.84} ${lerp(top, bottom, k + 0.36)} L ${DOOR_X + leaf * 0.16} ${lerp(DOOR_TOP, ROOM_FLOOR, k + 0.36)} Z`}
          fill="none" stroke="#7d4f2a" strokeWidth={7} strokeLinejoin="round" />
      ))}
      <circle cx={DOOR_X + leaf * 0.9} cy={850} r={13} fill={YELLOW} stroke={INK} strokeWidth={6} />
      {/* a picture of hills, a lamp from the ceiling */}
      <rect x={650} y={300} width={250} height={170} rx={8} fill="#bfe6ff" stroke={INK} strokeWidth={10} />
      <path d="M 655 465 L 655 420 Q 720 350 780 410 Q 830 360 895 420 L 895 465 Z" fill="#7ccf7a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={850} cy={345} r={20} fill={YELLOW} />
      <rect x={650} y={300} width={250} height={170} rx={8} fill="none" stroke="#8a5a3c" strokeWidth={5} />
      <path d="M 540 -400 L 540 110" stroke={INK} strokeWidth={7} /><path d="M 470 200 Q 474 108 540 104 Q 606 108 610 200 Z" fill="#ffcf3f" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    </g>
  );
};
/** An armchair on the floor at (x, y): what is `under` the one who sits in it, and what is `over` him. */
const Armchair: React.FC<{ x: number; y: number; part: "under" | "over" }> = ({ x, y, part }) => (
  <g transform={`translate(${x} ${y})`}>
    {part === "under" ? (
      <>
        <ellipse cx={0} cy={4} rx={236} ry={24} fill="rgba(20,12,30,.22)" />
        <path d="M -170 -150 L -178 -424 Q -172 -490 -100 -494 L 100 -494 Q 172 -490 178 -424 L 170 -150 Z" fill="#8a5fc7" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M -112 -436 Q 0 -404 112 -436" stroke="#6a45a3" strokeWidth={7} fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <rect x={-150} y={-216} width={300} height={92} rx={26} fill="#a67fe0" stroke={INK} strokeWidth={10} />
        <rect x={-186} y={-136} width={372} height={104} rx={14} fill="#6a45a3" stroke={INK} strokeWidth={10} />
        {[-216, 148].map((ax) => <rect key={ax} x={ax} y={-320} width={68} height={292} rx={30} fill="#8a5fc7" stroke={INK} strokeWidth={10} />)}
        {[-178, 152].map((fx) => <rect key={fx} x={fx} y={-34} width={26} height={34} rx={5} fill="#5d4837" stroke={INK} strokeWidth={7} />)}
      </>
    )}
  </g>
);
/** The legs of the one who sits in it, from the seat's edge to the floor. */
const SeatedLegs: React.FC<{ x: number; y: number; look: Look }> = ({ x, y, look: l }) => (
  <g>
    {([-1, 1] as const).map((side) => {
      const [kx, fx] = [x + side * 46, x + side * 54];
      return (
        <g key={side}>
          <path d={`M ${kx} ${y - 198} L ${fx} ${y - 44}`} stroke={INK} strokeWidth={46} strokeLinecap="round" /><path d={`M ${kx} ${y - 198} L ${fx} ${y - 44}`} stroke={l.shorts} strokeWidth={32} strokeLinecap="round" />
          <path d={`M ${fx - 24} ${y - 38} L ${fx - 24} ${y - 4} L ${fx + 50} ${y - 4} Q ${fx + 62} ${y - 18} ${fx + 40} ${y - 26} Q ${fx + 20} ${y - 32} ${fx + 14} ${y - 38} Z`} fill={l.shoes} stroke={INK} strokeWidth={8} strokeLinejoin="round"
            transform={side === -1 ? `translate(${2 * fx} 0) scale(-1 1)` : undefined} />
        </g>
      );
    })}
  </g>
);

/** The shots of the street for him (its measure at the frame's left edge). */
const Q_VIEW = { window: -982, bin: -804, hole: -240, lamp: 548, sit: 800 };
/** The window he leans out of (the street's measure); the manhole at the neighbour's feet, and the one in front of the
 * café (the frame's). */
const WINDOW: Pt = [-162, 470];
const HOLE: Pt = [650, 1386];
const [DRAIN_AT, ROAD_Y] = [1122, 1386];                                  // the street's measure, and the road's line
/** Where he sits at the café at the end (the street's measure). */
const SIT_AT = 1320;
/** The closer shot, nose to nose. */
const NOSE: [number, number, number] = [1.25, 520, 1026];
const ROOM_DOOR: [number, number, number] = [1.32, 424, 990];
const CHAIR: Pt = [840, 1340];

const LEAN_OUT = (lean: number) => P([-60, 70], [60, -70], [-8, 2], [8, -2], lean, lean * 0.3);
/** A hand cupped at the mouth; a phone held up, away from his head; writing. */
const WHISPER = P([-18, 10], [60, 110], [-10, 4], [12, -4], 10, 6);
const PHONE_UP = P([-18, 10], [95, 10], [-8, 2], [8, -2], 0, -8);
/** Both hands on what he holds against his chest. */
const HUG = P([-25, 125], [25, -125], [-8, 2], [8, -2], 0, 0);
/** An arm that shows the door, on his right. */
const THE_DOOR: Pose = { ...POSE.finger, armR: [100, -6], lean: 4 };
/** At the hand that holds a phone: it rings. */
const Buzz: React.FC<{ t: number }> = ({ t }) => (
  <g stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" transform={`translate(0 -60) rotate(${Math.sin(t * 40) * 3})`}>
    {[0, 1].map((i) => { const q = 78 + i * 34 + (Math.sin(t * 12) + 1) * 5; return <path key={i} d={`M ${q * 0.86} ${-q * 0.5} A ${q} ${q} 0 0 1 ${q * 0.86} ${q * 0.5}`} />; })}
    <path d="M -30 -104 l -12 -34 M 0 -110 l 0 -38 M 30 -104 l 12 -34" />
  </g>
);
const WRITE = P([-24, 140], [10, -160], [-8, 2], [8, -2], 0, 10);

/** He leans out of his window, to the waist: (x, the sill) of the frame; `k`: 0 not there yet, 1 out. */
const AtWindow: React.FC<{ x: number; k: number; lean: number; face: FaceSpec; t: number }> = ({ x, k, lean, face, t }) => {
  const sill = WINDOW[1] + 88;
  return (
    <g>
      <clipPath id="nas-sill"><rect x={x - 500} y={-400} width={1000} height={sill + 400} /></clipPath>
      <g clipPath="url(#nas-sill)">
        <Hany x={x} y={sill + 188 * 0.5 + (1 - k) * 330} s={0.5} half shadow={false} pose={LEAN_OUT(lean * k)} face={face} look={HISHARI} t={t} />
      </g>
      <rect x={x - 104} y={sill} width={208} height={18} rx={6} fill="#c9a37c" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const HISHARI_SCENES: Record<string, Scene> = {
  // The street in the morning: the neighbour and his shopping. Over him, a window opens.
  walk: { set: "street", still: 0.9, back: street(Q_VIEW.window, () => ({ win: 1, board: 0 })), draw: (u, t, _at, cover) => {
    const wx = WINDOW[0] - Q_VIEW.window;
    return (
      <>
        <UpperWindow x={wx} y={WINDOW[1]} k={1 - ease(u, 0.2, 0.45)} lit={0} />
        <AtWindow x={wx} k={pop(u, 0.45, 0.35)} lean={-34} face={look(QF.nosy, -0.7, 0.8)} t={t} />
        <Hany x={lerp(190, 440, Math.min(1, (u + 0.2) / 1.0))} y={F + 50} pose={u < 0.8 ? walking(u * 2 + 0.2) : POSES.stand} face={look(FACES.calm, 0.5, 0)} look={JAR} t={t} right={<Bag />} />
        {cover ? null : <SketchTitle x={372} y={436} lines={[{ text: "رايح", size: 132 }, { text: "فين؟!", band: true, size: 132 }]} />}
      </>
    );
  } },
  window: { set: "street", back: street(Q_VIEW.window, () => ({ win: 1, board: 0 })), draw: (_u, t, at, _cover, _film, talk) => {
    const wx = WINDOW[0] - Q_VIEW.window;
    const go = at(1) > 0.72;                                                // « مشوار. », and he walks on
    return (
      <>
        <UpperWindow x={wx} y={WINDOW[1]} k={0} lit={0} />
        <AtWindow x={wx} k={1} lean={-34} face={look(QF.nosy, -0.7, 0.8, talk("hishari"))} t={t} />
        <Hany x={go ? lerp(440, 1300, (at(1) - 0.72) / 1.1) : 440} y={F + 50} pose={go ? walking(at(1) * 2.2) : POSES.stand}
          face={go ? look(JF.fedup, 0.6, 0) : look(JF.wary, 0.75, -0.8, talk("jar"))} look={JAR} t={t} right={<Bag />} />
        {at(0) > 0.05 && at(0) < 0.6 ? <Marks x={440} y={F - 420} r={190} n={4} from={-150} span={70} /> : null}
      </>
    );
  } },
  // Ten steps further, the lid of the bin goes up: his head is under it.
  bin: { set: "street", back: street(Q_VIEW.bin, () => ({ win: 1, board: 0, lid: null })), draw: (u, t, at, _cover, _film, talk) => {
    const [bx, by] = [BIN_AT - Q_VIEW.bin, KERB - 26];
    const up = pop(u, 0.04, 0.3);
    const head = by - 128 - 54 * up + 90 * (1 - Math.min(1, up));
    const go = at(1) > 0.95;                                                // « من البيت! »
    return (
      <>
        <clipPath id="nas-bin"><rect x={bx - 400} y={by - 1128} width={800} height={1000} /><ellipse cx={bx} cy={by - 128} rx={50} ry={13} /></clipPath>
        <g clipPath="url(#nas-bin)">
          <g transform={`translate(${bx} ${head}) scale(-0.46 0.46)`}><BigHead face={look(QF.nosy, 0.9, -0.15, talk("hishari"))} hair="none" t={t} over={HISHARI.over} /></g>
        </g>
        <g transform={`translate(${bx - 8} ${head - 104}) rotate(-13)`}><BinLid /></g>
        <Hany x={go ? lerp(330, 1320, (at(1) - 0.95) / 1.0) : lerp(140, 330, ease(u, -0.2, 0.4))} y={F + 50} pose={go ? walking(at(1) * 2.4) : u < 0.4 ? walking(u * 2) : POSES.stand}
          face={go ? look(JF.fedup, 0.6, 0) : at(1) > -0.1 ? look(JF.cross, 0.85, 0.5, talk("jar")) : look(u < 0.35 ? FACES.calm : JF.wary, 0.85, 0.5)} look={JAR} t={t} right={<Bag />} />
        {u > 0.3 && u < 0.9 ? <Marks x={330} y={F - 420} r={190} n={4} from={-150} span={70} /> : null}
      </>
    );
  } },
  // A manhole opens at his feet: two eyes, level with the bag. Then a notebook.
  manhole: { set: "street", still: 1, back: street(Q_VIEW.hole, () => ({ win: 1 })), draw: (u, t, at, _cover, _film, talk) => {
    const frozen = at(0) === at(1);                                         // a cover's still: every phrase « begins » at once
    const out = frozen ? 1 : pop(u, 0.04, 0.32);
    const mine = !frozen && at(1) > -0.2;                                   // « طماطم! »: the bag, against his chest
    const price = !frozen && at(2) > -0.1;                                  // « بكام الكيلو؟ »: he writes
    const [hx, hy] = HOLE;
    const head = hy - 70 + 170 * (1 - Math.min(1, out));
    return (
      <>
        <Manhole id="feet" x={hx} y={hy} open>
          <g transform={`translate(${hx} ${head}) scale(-0.72 0.72)`}>
            <BigHead face={look(price ? QF.note : QF.nosy, price ? -0.5 : 0.95, price ? 0.2 : -0.05, talk("hishari"))} hair="none" t={t} over={HISHARI.over} />
          </g>
          {price ? (
            <g>
              <path d={`M ${hx + 84} ${hy + 6} L ${hx + 200} ${hy - 56}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
              <g transform={`translate(${hx + 208} ${hy - 92})`}><Notebook lines={2} s={0.95} /></g>
              <circle cx={hx + 200} cy={hy - 56} r={15} fill="#fff" stroke={INK} strokeWidth={7} />
              <path d={`M ${hx + 104} ${hy + 14} L ${hx + 238} ${hy - 126}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
              <g transform={`translate(${hx + 238} ${hy - 126})`}><Pencil write={1} t={t} /><circle r={15} fill="#fff" stroke={INK} strokeWidth={7} /></g>
            </g>
          ) : null}
        </Manhole>
        <IronCover x={hx + 12} y={head - 162} r={-11} />
        <Hany x={316} y={F + 30} pose={mine ? HUG : !frozen && u > 0.3 && u < 0.7 ? { ...POSES.stand, lift: 46 } : POSES.stand}
          face={price ? look(FACES.tired, 0.8, 0.75) : mine ? look(JF.cross, 0.85, 0.7, talk("jar")) : look(u > 0.3 || frozen ? FACES.shock : FACES.calm, 0.85, 0.8)} look={JAR} t={t}
          right={mine ? null : <Bag />} front={mine ? <g transform="translate(0 -372)"><Bag /></g> : null} />
        {frozen ? <SketchTitle x={566} y={398} lines={[{ text: "رايح", size: 132 }, { text: "فين؟!", band: true, size: 132 }]} /> : null}
      </>
    );
  } },
  // His phone rings. From the lamp post, head down, over the screen.
  lamp: { set: "street", back: street(Q_VIEW.lamp, () => ({ win: 1 })), draw: (u, t, at, _cover, _film, talk) => {
    const s = 0.85;
    const jx = 400;
    const bar: Pt = [jx + 212, 276];                                         // where his knees hold the lamp's arm: over the phone
    const down = pop(u, 0.62, 0.45);
    const swing = Math.sin((u - 0.62) * 5) * 7 * Math.exp(-Math.max(0, u - 0.62) * 1.3);
    const mine = at(2) > -0.1;                                              // « وإنت مالك؟! »: the phone, against his chest
    const reads = at(0) > -0.1 && at(1) < -0.05;
    return (
      <>
        <Hany x={jx} y={F + 50} s={s} pose={mine ? HUG : keyed(u, [[0.05, POSES.stand], [0.32, PHONE_UP]])}
          face={mine ? look(JF.cross, 0.5, -0.8, talk("jar")) : look(u > 0.85 ? FACES.shock : JF.wary, 0.7, -0.6)} look={JAR} t={t} left={<Bag />}
          right={mine ? null : <g><Phone />{u > 0.05 && u < 1.1 ? <Buzz t={t} /> : null}</g>} front={mine ? <g transform="translate(0 -236)"><Phone /></g> : null} />
        {u > 0.5 ? (
          <g transform={`translate(${bar[0]} ${bar[1] - (1 - down) * 900}) rotate(${swing})`}>
            {([-1, 1] as const).map((side) => (
              <g key={side}>
                <path d={`M ${side * 26 * s} ${98 * s} L ${side * 30} 4`} stroke={INK} strokeWidth={34 * s + 14} strokeLinecap="round" /><path d={`M ${side * 26 * s} ${98 * s} L ${side * 30} 4`} stroke={HISHARI.shorts} strokeWidth={34 * s} strokeLinecap="round" />
              </g>
            ))}
            <g transform="scale(1 -1)">
              <Hany x={0} y={90 * s} s={s} half shadow={false} pose={P([-135, -10], [135, 10], [-8, 2], [8, -2])}
                face={mine ? look(QF.let, -0.7, -0.7) : look(reads ? QF.nosy : QF.gossip, reads ? -0.1 : -0.8, reads ? -0.95 : -0.6, talk("hishari"))} look={HISHARI} t={t} />
            </g>
            {([-1, 1] as const).map((side) => <ellipse key={side} cx={side * 38} cy={-20} rx={24} ry={30} fill={HISHARI.shoes} stroke={INK} strokeWidth={8} />)}
          </g>
        ) : null}
      </>
    );
  } },
  // Nose to nose.
  face: { set: "street", back: (_frame, _u, t) => <Street x0={Q_VIEW.lamp} t={t} win={1} zoom={NOSE} />, draw: (_u, t, at, _cover, _film, talk) => {
    const married = at(1) > -0.1 && at(2) < -0.1;                           // « أنا متجوز! »
    const three = at(3) > -0.1 && at(4) < -0.1;                             // « عندي تلاتة! »
    const only = at(4) > -0.1;                                              // « بس؟! »
    const kids = at(2) > -0.1 && at(3) < -0.1;                              // « طب والعيال إمتى؟ »
    return (
      <g transform={zoomed(NOSE)}>
        <Hany x={400} y={F + 50} s={0.85} pose={three ? { ...POSE.ask, lean: -2 } : married ? { ...POSE.finger, lean: -4 } : { ...POSES.stand, lean: -8, head: -4 }}
          face={three || married ? look(JF.cross, 0.85, 0, talk("jar")) : only ? look(FACES.tired, 0.8, 0) : look(FACES.shock, 0.85, 0)} look={JAR} t={t} left={<Bag />} />
        <Hany x={748} y={F + 50} s={0.85} flip pose={only ? { ...WRITE, lean: 2 } : { ...WRITE, lean: 12, head: 2 }}
          face={only ? look(at(4) > 0.6 ? QF.note : QF.let, at(4) > 0.6 ? -0.1 : -0.85, at(4) > 0.6 ? 0.8 : 0, talk("hishari")) : look(kids ? QF.gossip : QF.nosy, -0.9, 0, talk("hishari"))} look={HISHARI_L} t={t}
          left={<Notebook lines={only ? 4 : kids || three ? 3 : 2} />} right={<Pencil write={only && at(4) > 0.6 ? 1 : 0} t={t} />} />
      </g>
    );
  } },
  // Home. The door slams, and he leans on it: alone at last.
  door: { set: "room", back: (_frame, u) => <Room door={1 - slam(u, 0.16)} zoom={ROOM_DOOR} />, draw: (u, t) => {
    const inside = ease(u, -0.1, 0.2);
    const sigh = (u - 0.62) / 0.6;
    return (
      <g transform={zoomed(ROOM_DOOR)}>
        <Hany x={lerp(DOOR_X + 250, DOOR_X + 124, inside)} y={F + 36} pose={u < 0.28 ? POSE.recoil : { ...SAG, lean: -2 }} face={u < 0.28 ? FACES.scared : { ...JF.relief, sweat: 1 }} look={JAR} t={t} left={<Bag />} />
        {u > 0.16 && u < 0.5 ? <Marks x={DOOR_X + 124} y={DOOR_TOP + 60} r={150} n={6} from={-170} span={160} /> : null}
        {sigh > 0 && sigh < 1 ? <g opacity={1 - sigh}><circle cx={DOOR_X + 250 + sigh * 60} cy={900 - sigh * 80} r={22 + sigh * 22} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={DOOR_X + 216 + sigh * 30} cy={930 - sigh * 40} r={13 + sigh * 10} fill="#fff" stroke={INK} strokeWidth={6} /></g> : null}
      </g>
    );
  } },
  // His living room: the armchair is taken. « اطلع برّه! »: the door, open again, and an arm that shows it.
  inside: { set: "room", back: (_frame, _u, _t, at) => <Room door={slam(at(2), 0)} />, draw: (u, t, at, _cover, _film, talk) => {
    const seen = u > 0.4;
    const leave = at(2) > -0.1;                                             // « اطلع برّه! »
    const rent = at(1) > -0.1 && !leave;                                    // « إيجار ولا تمليك؟ »
    const [cx, cy] = CHAIR;
    const jx = lerp(DOOR_X + 124, 165, ease(at(2), -0.1, 0.12));
    return (
      <>
        <Armchair x={cx} y={cy} part="under" />
        <Hany x={cx} y={cy - 208 + 188 * 0.9} s={0.9} half shadow={false} pose={{ ...WRITE, head: leave ? 0 : -14 }} look={leave ? HISHARI_L : HISHARI} t={t}
          face={leave ? look(QF.let, -0.9, 0) : look(rent ? QF.note : QF.nosy, rent ? -0.3 : 0.3, rent ? 0.1 : -0.9, talk("hishari"))}
          left={<Notebook lines={4} />} right={<Pencil write={rent ? 1 : 0} t={t} />} />
        <Armchair x={cx} y={cy} part="over" />
        <SeatedLegs x={cx} y={cy} look={HISHARI} />
        <Hany x={jx} y={F + 36} pose={leave ? THE_DOOR : seen ? POSE.recoil : { ...SAG, lean: -2 }}
          face={leave ? look(FACES.rage, 0.9, 0, talk("jar")) : seen ? look(FACES.shock, 0.9, 0) : JF.relief} look={JAR} t={t} left={<Bag />} />
        {seen && u < 1.0 ? <Marks x={DOOR_X + 124} y={F - 440} r={196} n={5} from={-160} span={140} /> : null}
      </>
    );
  } },
  // He goes, in no hurry, and writes it down. The door, behind him.
  out: { set: "room", back: (_frame, _u, _t, at) => <Room door={1 - slam(at(1), 1.3)} />, draw: (_u, t, at, _cover, _film, talk) => {
    const k = ease(at(1), -1.0, 0.75);
    const gone = ease(at(1), 0.8, 1.25);
    const shut = at(1) > 1.3;
    const [cx, cy] = CHAIR;
    return (
      <>
        <Armchair x={cx} y={cy} part="under" /><Armchair x={cx} y={cy} part="over" />
        {shut ? null : (
          <Hany x={lerp(lerp(740, 510, k), DOOR_X + 124, gone)} y={lerp(F + 40, ROOM_FLOOR + 24, gone)} s={lerp(0.95, 0.8, gone)} flip pose={{ ...WRITE, legL: walking(at(1) * 1.5).legL, legR: walking(at(1) * 1.5).legR }}
            face={look(QF.note, -0.1, 0.8, talk("hishari"))} look={HISHARI_L} t={t} left={<Notebook lines={5} shut={gone > 0.2} />} right={<Pencil write={at(1) > 0 && gone < 0.1 ? 1 : 0} t={t} />} />
        )}
        <Hany x={165} y={F + 36} pose={shut && at(1) > 1.5 ? { ...SAG, lean: 2 } : THE_DOOR} face={shut && at(1) > 1.5 ? { ...JF.relief, sweat: 1 } : look(JF.fedup, 0.85, 0)} look={JAR} t={t} left={<Bag />} />
        {at(1) > 1.3 && at(1) < 1.65 ? <Marks x={DOOR_X + 124} y={DOOR_TOP + 60} r={150} n={6} from={-170} span={160} /> : null}
      </>
    );
  } },
  // At the café: what he has found out, and what he makes of it.
  report: { set: "street", back: street(VIEW.tea, () => ({ win: 1 })), draw: (_u, t, at, _cover, _film, talk) => {
    const feast = at(2) > 0;                                                // « يبقى عامل عزومة… »
    const cross = at(3) > -0.1 && at(4) < -0.1;                             // « وما عزمناش! »
    const asked = at(4) > -0.1;                                             // « وإنت… مرتبك كام؟ »
    const [gx, gy] = glassOf(HAGG_AT - VIEW.tea, KERB - 12);
    return (
      <>
        <Manhole id="cafe" x={DRAIN_AT - VIEW.tea} y={ROAD_Y} />
        <TeaTable t={t} />
        <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={look(DEADPAN, asked && at(5) > 0 ? -0.85 : -0.4, asked && at(5) > 0 ? 0.1 : 0.8, talk("hagg"))} t={t} />
        <path d={`M ${gx + Math.sin(t * 7) * 8} ${gy - 30} L ${gx + 10 + Math.sin(t * 7) * 3} ${gy - 124}`} stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d={`M ${gx + Math.sin(t * 7) * 8} ${gy - 30} L ${gx + 10 + Math.sin(t * 7) * 3} ${gy - 124}`} stroke="#c9ced8" strokeWidth={5} strokeLinecap="round" />
        <Hany x={340} y={F + 44} s={0.9} pose={asked ? { ...POSES.stand, lean: 6 } : cross ? { ...POSE.ask, lean: 8 } : WHISPER}
          face={asked ? look(at(5) > 0.3 ? FACES.shock : QF.nosy, 0.9, 0) : look(cross ? QF.outraged : QF.gossip, 0.9, 0, talk("hishari"))} look={HISHARI} t={t} left={<Notebook lines={5} />} />
        <Thought x={300} y={520} k={pop(at(1), 0.05, 0.35) * (asked ? 1 - ease(at(4), 0, 0.25) : 1)} to={[400, 770]}>
          {feast ? <Pop x={300} y={520} k={pop(at(2), 0.05, 0.35)}><Feast x={300} y={520} t={t} /></Pop> : <Tomato x={300} y={516} />}
        </Thought>
      </>
    );
  } },
  // « دي خصوصيات! »
  private: { set: "street", back: street(VIEW.tea, () => ({ win: 1 })), draw: (u, t, at, _cover, _film, talk) => (
    <>
      <Manhole id="cafe" x={DRAIN_AT - VIEW.tea} y={ROAD_Y} />
      <TeaTable t={t} />
      <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={look(at(1) > 0.3 ? SERENE : DEADPAN, -0.85, 0.1)} t={t} />
      <Hany x={lerp(340, 300, ease(u, -0.1, 0.2))} y={F + 44} s={0.9} pose={{ ...HUG, lean: -8, head: at(1) > -0.1 ? -10 : 0 }}
        face={look(at(1) > -0.1 ? QF.proud : QF.outraged, 0.9, 0, talk("hishari"))} look={HISHARI} t={t} front={<g transform="translate(0 -318)"><Notebook shut s={1.25} /></g>} />
      {u > 0.05 && u < 0.6 ? <Marks x={300} y={F - 440} r={190} n={5} from={-160} span={140} /> : null}
    </>
  ) },
  // Into the manhole; its cover falls back on him. الحاج drinks. The picture stays under the hadith's card.
  dive: { set: "street", back: street(VIEW.tea, () => ({ win: 1 })), draw: (u, t) => {
    const [dx, dy] = [DRAIN_AT - VIEW.tea, ROAD_Y];
    const jump = ease(u, 0.14, 0.5);
    const sink = ease(u, 0.5, 0.74);
    const lidUp = u < 0.45 ? ease(u, 0.1, 0.3) : 1 - ease(u, 0.66, 0.84);
    const open = u > 0.1 && u < 0.84;
    const off = jump > 0.05;
    const him = (
      <Hany x={lerp(300, dx, jump)} y={F + 44 - Math.sin(jump * Math.PI) * 190 + sink * 640} s={lerp(0.9, 0.8, sink)} shadow={false}
        pose={off ? POSES.cheer : { ...HUG, lean: -8, head: -10 }} face={off ? look(QF.outraged, -0.6, 0.6) : QF.proud} look={HISHARI} t={t}
        right={off ? <Notebook shut /> : null} front={off ? null : <g transform="translate(0 -318)"><Notebook shut s={1.25} /></g>} />
    );
    return (
      <>
        <Manhole id="cafe" x={dx} y={dy} open={open}>{jump >= 1 && sink < 1 ? him : null}</Manhole>
        {jump < 1 ? him : null}
        {open ? <IronCover x={dx + 150 * Math.sin(lidUp * Math.PI * 0.5) * (u < 0.45 ? 1 : 0.2)} y={dy - 300 * lidUp} r={lidUp * (u < 0.45 ? 200 : 20)} /> : null}
        <Puff x={dx} y={dy - 10} k={(u - 0.84) / 0.5} />
        {u > 0.84 && u < 1.25 ? <Marks x={dx} y={dy - 20} r={150} n={6} from={-170} span={160} /> : null}
        <TeaTable t={t} />
        <Hagg x={HAGG_AT - VIEW.tea} y={KERB - 12} face={look(SERENE, u < 0.95 ? -0.85 : 0, u < 0.95 ? 0.3 : 0)} t={t} sip={ease(u, 0.95, 1.25)} />
      </>
    );
  } },
  // The verse, and after it: he sits with them, the notebook shut on the table; the windows of the street are open again.
  calm: { set: "street", back: street(Q_VIEW.sit, () => ({ win: 0 })), draw: (u, t) => (
    <>
      <Manhole id="cafe" x={DRAIN_AT - Q_VIEW.sit} y={ROAD_Y} />
      <TeaTable t={t} x0={Q_VIEW.sit} />
      <g transform={`translate(${1490 - Q_VIEW.sit - 62} ${KERB - 8 - 172}) scale(0.8 0.4)`}><Notebook shut /></g>
      <Hagg x={HAGG_AT - Q_VIEW.sit} y={KERB - 12} face={look(SERENE, -0.4, 0)} t={t} sip={Math.max(0, Math.sin(u * 0.9 - 1)) ** 2} />
      <Hany x={SIT_AT - Q_VIEW.sit} y={KERB - 44 + 188 * 0.92} s={0.92} sit shadow={false} pose={GLASS} right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} /></g>} face={look(FACES.calm, 0.7, 0)} look={HISHARI} t={t} />
    </>
  ) },
  // The neighbour comes by with his bag. A hand goes up, a mouth opens… and only waves: good morning, nothing more.
  end: { set: "street", back: street(Q_VIEW.sit, () => ({ win: 0 })), draw: (u, t, at) => {
    const asks = u > 0.7 && at(1) < 0.1;                                    // he is about to
    const hello = at(1) >= 0.1;
    return (
      <>
        <defs><linearGradient id="nas-call-2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1226" stopOpacity={0} /><stop offset="0.3" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="0.72" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="1" stopColor="#1b1226" stopOpacity={0} /></linearGradient></defs>
        <rect x={0} y={330} width={W} height={430} fill="url(#nas-call-2)" opacity={ease(at(0), -0.15, 0.25)} />
        <Manhole id="cafe" x={DRAIN_AT - Q_VIEW.sit} y={ROAD_Y} />
        <TeaTable t={t} x0={Q_VIEW.sit} />
        <g transform={`translate(${1490 - Q_VIEW.sit - 62} ${KERB - 8 - 172}) scale(0.8 0.4)`}><Notebook shut /></g>
        <Hagg x={HAGG_AT - Q_VIEW.sit} y={KERB - 12} face={look(SERENE, -0.5, 0)} t={t} />
        <Hany x={SIT_AT - Q_VIEW.sit} y={KERB - 44 + 188 * 0.92} s={0.92} sit shadow={false} pose={hello ? { ...GLASS, armL: [-110 + Math.sin(t * 9) * 12, -40] } : asks ? { ...GLASS, armL: [-110, -40] } : GLASS}
          right={<g transform="translate(0 -24)"><Tea t={t} s={1.5} /></g>} face={hello ? look(FACES.joy, -0.8, 0) : asks ? look(QF.nosy, -0.9, 0, 0.9) : look(FACES.calm, u > 0.3 ? -0.7 : 0.7, 0)} look={HISHARI} t={t} />
        <Hany x={lerp(-170, 170, ease(u, -0.2, 0.75))} y={F + 56} s={0.9} pose={hello ? POSES.stand : asks ? { ...POSE.recoil, armR: [30, -20] } : walking(u * 2)}
          face={hello ? look(FACES.joy, 0.8, 0) : asks ? look(FACES.scared, 0.85, 0) : look(FACES.calm, 0.6, 0)} look={JAR} t={t} left={<Bag />} />
      </>
    );
  } },
};

export const NAS_PICTURES: Record<string, Drawn> = { hasud: sketch(HASUD_SCENES), hishari: sketch(HISHARI_SCENES) };
/** The texts of a sketch: every line is a subtitle under the floor, heavy and outlined, whoever says it (the one who
 * speaks is the one whose mouth moves); the last line, the call to share, keeps the top of the frame. */
export const NAS_LAYOUTS: Record<string, LayoutOverride> = { hasud: TAKHAYYAL_LAYOUTS.tharwa, hishari: TAKHAYYAL_LAYOUTS.tharwa };
export const NAS_NAMED: Record<string, [string, string]> = { hasud: ["فيه ناس كده", "1"], hishari: ["فيه ناس كده", "2"] };
