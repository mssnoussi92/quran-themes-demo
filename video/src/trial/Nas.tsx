// « فيه ناس كده » (docs/scripts/hasud.md; the owner's request of 2026-12-04, from a filmed sketch he sent: « une série
// animée funny comme cela, par exemple sur الحسد »): sketches with dialogue, a street, a character-type and his flaw per
// episode. Drawn with the engine of « تخيّل لو… » (Takhayyal.tsx): the same big heads, hard cuts, a gag timed on each
// phrase. What is new here: the characters speak in their own voices (`cast` of the short's file), and the mouth of
// the one who speaks moves with his voice (`talk(who)`); the street is drawn, not painted, so that its shutters, its
// lamp and its tap can play.
// Everybody here is invented: a street of today and its neighbours. Nobody of the Quran or of a hadith is drawn; under a
// hadith's card and under the recitation the picture is veiled.
import React from "react";
import { BigHead, FACES, Hany, LOOKS, POSES, SketchTitle, sketch, Pop, pop, ease, Marks, POSE, P, lerp, rnd, F, INK, YELLOW, RED, SKETCH, TAKHAYYAL_LAYOUTS, Phone, Zzz, Window, Say } from "./Takhayyal";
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
 * `sip`: the glass goes to his mouth; `offer`: he holds it out to the one on his right (our left), or to the point `to`
 * of his own measure; `holding`: what that hand holds instead of his tea (null: nothing). */
const Hagg: React.FC<{ x: number; y: number; s?: number; face: FaceSpec; t: number; sip?: number; offer?: number; to?: Pt; holding?: React.ReactNode }> = ({ x, y, s = 0.95, face, t, sip = 0, offer = 0, to = [-236, -296], holding }) => {
  const [robe, wood] = ["#dfe7f2", "#b07a4a"];
  const sh: Pt = [-62, -322];
  const hand: Pt = [lerp(lerp(-116, -30, sip), to[0], offer), lerp(lerp(-222, -366, sip), to[1], offer)];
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
        {holding === undefined ? <g transform="translate(0 -14)"><Tea t={t} s={1.5} steam={sip < 0.5} /></g> : holding}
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
const Cat: React.FC<{ x: number; y: number; t: number; scared?: boolean; turn?: number; black?: boolean }> = ({ x, y, t, scared, turn = 0, black }) => {
  const fur = black ? "#2a2a33" : "#ef9a3c";
  return (
  <g transform={`translate(${x} ${y}) rotate(${-turn})`}>
    <path d={`M -44 -40 q -40 -${scared ? 70 : 20 + Math.sin(t * 3) * 8} -14 -${scared ? 104 : 64}`} stroke={INK} strokeWidth={19} fill="none" strokeLinecap="round" /><path d={`M -44 -40 q -40 -${scared ? 70 : 20 + Math.sin(t * 3) * 8} -14 -${scared ? 104 : 64}`} stroke={fur} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -34 0 L -34 -24 M -10 0 L -10 -24 M 22 0 L 22 -24 M 42 0 L 42 -24" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <ellipse cx={0} cy={-44} rx={56} ry={30} fill={fur} stroke={INK} strokeWidth={8} />
    <g transform="translate(50 -78)">
      <path d="M -30 -18 L -24 -52 L -4 -30 Z M 30 -18 L 24 -52 L 4 -30 Z" fill={fur} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <circle r={34} fill={fur} stroke={INK} strokeWidth={8} />
      {[-13, 13].map((dx) => black
        ? <g key={dx}><circle cx={dx} cy={-4} r={9} fill="#ffd81f" stroke={INK} strokeWidth={3} /><ellipse cx={dx + 2} cy={-4} rx={2.5} ry={7} fill={INK} /></g>
        : <circle key={dx} cx={dx} cy={-4} r={scared ? 10 : 6} fill={scared ? "#fff" : INK} stroke={INK} strokeWidth={scared ? 4 : 0} />)}
      {scared ? [-13, 13].map((dx) => <circle key={dx} cx={dx} cy={-4} r={3.5} fill={INK} />) : null}
      <path d="M -5 10 L 5 10 L 0 16 Z" fill="#c2495a" />
    </g>
  </g>
  );
};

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

// ------------------------------------------------------------------------------------------------------------ « البخيل »
// Episode 4 (docs/scripts/nas-2-5.md). The three of them sit behind a long table in front of the café, facing us: what
// his hands do on that table is the sketch, so each silent moment is a closer shot of the same picture (`zoom`).

/** البخيل: round glasses, three hairs combed over a bare head, a cream shirt buttoned to the neck, a bow tie, a brown
 * waistcoat (`Vest`, drawn over the shirt). */
const BAKHIL: Look = {
  shirt: "#f3e7c9", shorts: "#4a3b32", shoes: "#2f2a2a", hair: "none", long: true,
  over: (
    <g>
      {[-1, 1].map((s) => <path key={s} d={`M ${s * 165} -30 Q ${s * 206} -52 ${s * 190} -98 Q ${s * 176} -126 ${s * 140} -93 Q ${s * 152} -62 ${s * 165} -30 Z`} fill="#6b5a4a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
      <path d="M -128 -108 Q 0 -192 128 -108 M -138 -94 Q 0 -170 138 -94 M -112 -124 Q 0 -212 112 -124" stroke="#6b5a4a" strokeWidth={6} fill="none" strokeLinecap="round" />
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 68} cy={-16} rx={66} ry={76} fill="rgba(160,214,255,.16)" stroke={INK} strokeWidth={10} />)}
      <path d="M -134 -30 L -164 -46 M 134 -30 L 164 -46" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    </g>
  ),
};
const BF = {
  /** It has cost him nothing. */
  sly: { eyes: "half", brows: "one", mouth: "smile" },
  proud: { eyes: "closed", brows: "up", mouth: "grin" },
  host: { eyes: "open", brows: "up", mouth: "grin" },
  /** Precise work. */
  careful: { eyes: "squint", brows: "angry", mouth: "flat" },
  sorry: { eyes: "open", brows: "worried", mouth: "frown" },
  caught: { eyes: "bulge", brows: "worried", mouth: "wobble", sweat: 2 },
  mine: { eyes: "squint", brows: "angry", mouth: "grit" },
  wow: { eyes: "bulge", brows: "up", mouth: "grin" },
  stern: { eyes: "half", brows: "angry", mouth: "flat" },
} satisfies Record<string, FaceSpec>;
const RAISED: FaceSpec = { eyes: "open", brows: "up", mouth: "flat" };
const SHUT: FaceSpec = { eyes: "closed", brows: "worried", mouth: "flat" };

const B_VIEW = 800;                                                        // the café behind them (the street's measure)
const B_S = 0.88;                                                          // the two who are drawn with the figure
const [T_FAR, T_NEAR, GLASS_Y] = [1140, 1300, 1226];                       // the table's top: its far edge, its near one; where a glass stands on it
const [JX, BX, GX] = [196, 524, HAGG_AT - B_VIEW];                         // الجار, البخيل, الحاج
const SITS = T_FAR + 50 + 188 * B_S;                                       // the feet of one who sits behind it: his hips under its far edge
const STANDS = KERB - 12;                                                  // standing behind it, on the pavement (الحاج's chair is there)
const ON_CHAIR = T_FAR + 50;                                               // standing on his chair
const BILL: Pt = [668, 1200];                                              // the saucer the bill comes on
const J_CUP: Pt = [392, GLASS_Y];                                          // the neighbour's glass, pushed back to the one who served it
const G_REST: Pt = [-96, -150];                                            // الحاج's hand on the table's edge (his own measure)
const B_ZOOM: [number, number, number] = [2.3, 524, 980];                  // him alone: what his hands do, in the middle of the frame
const J_ZOOM: [number, number, number] = [1.5, 372, 1030];                 // the two of them, and what is between them
const BIS_ZOOM: [number, number, number] = [2.0, 600, 960];                // him and what he holds up at his side (his glass clear of the line)
const B_COVER: [number, number, number] = [1.9, 524, 898];                 // the cover: him under the title, the one tea bag, the three glasses
const B_WINDOWS = [238, 562, 838];                                         // the windows over the table (the frame's measure)

const mix = (a: string, b: string, k: number) => {
  const [x, y] = [a, b].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, k)))).join(",")})`;
};
/** A point that goes from one keyed place to the next (`[second, x, y]`), eased between two. */
const along = (u: number, keys: [number, number, number][]): Pt => {
  for (let i = 1; i < keys.length; i++) {
    if (u <= keys[i][0]) { const k = ease(u, keys[i - 1][0], keys[i][0]); return [lerp(keys[i - 1][1], keys[i][1], k), lerp(keys[i - 1][2], keys[i][2], k)]; }
  }
  return [keys[keys.length - 1][1], keys[keys.length - 1][2]];
};
/** An arm (104, then 100) from a shoulder to a point, in a figure's own measure: its two angles, its elbow and its hand.
 * The elbow goes outwards, unless that would lift it over the shoulder (a hand in front of the chest, or raised): then
 * it stays down, at his side. A point out of reach: the arm is straight towards it. */
const armTo = (shoulder: Pt, side: -1 | 1, [tx, ty]: Pt) => {
  const phi = Math.atan2(tx - shoulder[0], ty - shoulder[1]);
  const dist = Math.max(10, Math.min(203, Math.hypot(tx - shoulder[0], ty - shoulder[1])));
  const bend = Math.acos((104 * 104 + dist * dist - 100 * 100) / (2 * 104 * dist));
  const a = Math.cos(phi + bend * side) < -0.15 ? phi - bend * side : phi + bend * side;
  const elbow: Pt = [shoulder[0] + Math.sin(a) * 104, shoulder[1] + Math.cos(a) * 104];
  const hand: Pt = [shoulder[0] + Math.sin(phi) * dist, shoulder[1] + Math.cos(phi) * dist];
  const angles: [number, number] = [(a * 180) / Math.PI, ((Math.atan2(hand[0] - elbow[0], hand[1] - elbow[1]) - a) * 180) / Math.PI];
  return { angles, elbow, hand };
};
/** An arm of the figure (`Hany`) whose hand is on a point of the figure's own measure (from its feet), and its shoulder. */
const reach = (side: -1 | 1, to: Pt, lean = 0, lift = 0) => {
  const l = (lean * Math.PI) / 180;
  const shoulder: Pt = [Math.sin(l) * 186 + side * 50 * Math.cos(l), -188 - lift - Math.cos(l) * 186 + side * 50 * Math.sin(l)];
  return { shoulder, ...armTo(shoulder, side, to) };
};
/** A pose whose hands are on two points of the figure's own measure. */
const holds = (l: Pt, r: Pt, more: Partial<Pose> = {}): Pose =>
  ({ ...P(reach(-1, l, more.lean ?? 0, more.lift ?? 0).angles, reach(1, r, more.lean ?? 0, more.lift ?? 0).angles, [-8, 2], [8, -2]), ...more });
/** A point of the picture, in the measure of a figure whose feet are at (x, y). */
const inFig = (x: number, y: number) => ([px, py]: Pt): Pt => [(px - x) / B_S, (py - y) / B_S];
/** Sitting at the table, the hands in the lap (under it). */
const sat = (more: Partial<Pose> = {}): Pose => ({ ...POSES.stand, ...more });
/** The megaphone of two hands. */
const CALL = holds([-150, -450], [150, -450]);

/** The lower arm and the hand of a figure whose feet are at `feet`, the hand on `to` (a point of the picture): drawn
 * again over what hides them (the table's cloth, his own head), with what the hand holds. */
const HandOver: React.FC<{ feet: Pt; side: -1 | 1; to: Pt; lean?: number; children?: React.ReactNode }> = ({ feet: [x, y], side, to, lean = 0, children }) => {
  const { elbow, hand } = reach(side, inFig(x, y)(to), lean);
  return (
    <g transform={`translate(${x} ${y}) scale(${B_S})`}>
      <path d={d([elbow, hand])} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(${hand[0]} ${hand[1]})`}>{children}<circle r={17} fill="#fff" stroke={INK} strokeWidth={8} /></g>
    </g>
  );
};
/** An arm that reaches further than the figure's own: from a shoulder to a point of the picture, its sleeve, its hand. */
const LongArm: React.FC<{ from: Pt; to: Pt; sleeve: string }> = ({ from, to, sleeve }) => {
  const mid: Pt = [lerp(from[0], to[0], 0.68), lerp(from[1], to[1], 0.68)];
  return (
    <g>
      <path d={d([from, to])} stroke={INK} strokeWidth={14 * B_S} strokeLinecap="round" />
      <path d={d([from, mid])} stroke={INK} strokeWidth={44 * B_S} strokeLinecap="round" /><path d={d([from, mid])} stroke={sleeve} strokeWidth={30 * B_S} strokeLinecap="round" />
      <circle cx={to[0]} cy={to[1]} r={17 * B_S} fill="#fff" stroke={INK} strokeWidth={8 * B_S} />
    </g>
  );
};

/** A bank note, its middle at (0, 0). */
const Note: React.FC = () => (
  <g>
    <rect x={-42} y={-23} width={84} height={46} rx={6} fill="#8fd18a" stroke={INK} strokeWidth={6} />
    <circle r={11} fill="none" stroke="#2f7d4a" strokeWidth={5} /><path d="M -31 -12 L -31 12 M 31 -12 L 31 12" stroke="#2f7d4a" strokeWidth={4} strokeLinecap="round" />
  </g>
);
/** His wallet, fat with notes, a padlock on its strap; its middle at (0, 0). `open`: the padlock hangs open. */
const Wallet: React.FC<{ s?: number; open?: boolean }> = ({ s = 1, open }) => {
  const shackle = open ? "M -11 -14 L -11 -30 Q -11 -44 2 -44 Q 14 -44 14 -32" : "M -11 -14 L -11 -26 Q -11 -38 0 -38 Q 11 -38 11 -26 L 11 -14";
  return (
    <g transform={`scale(${s})`}>
      <path d="M -40 -36 L 44 -44 L 47 -24 L -38 -18 Z" fill="#8fd18a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -34 -32 L 40 -36" stroke="#2f7d4a" strokeWidth={3} />
      <rect x={-56} y={-30} width={112} height={66} rx={18} fill="#6b3f2a" stroke={INK} strokeWidth={8} />
      <path d="M -56 2 Q 0 18 56 2" stroke={INK} strokeWidth={5} fill="none" />
      <rect x={-13} y={-34} width={26} height={34} rx={6} fill="#4f2d1d" stroke={INK} strokeWidth={5} />
      <g transform={`translate(0 6) rotate(${open ? 22 : 0})`}>
        <path d={shackle} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" /><path d={shackle} stroke="#c9ced8" strokeWidth={5.5} fill="none" strokeLinecap="round" />
        <rect x={-21} y={-16} width={42} height={34} rx={7} fill="#ffd81f" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-2} r={4.5} fill={INK} /><path d="M 0 -2 L 0 8" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** A dry biscuit, its middle at (0, 0): whole, sawn in three (`split`: how far apart), or one third of it. */
const Biscuit: React.FC<{ s?: number; split?: number; third?: boolean; cuts?: number }> = ({ s = 1, split = 0, third, cuts = 0 }) => (
  <g transform={`scale(${s})`}>
    {(third ? [0] : [-1, 0, 1]).map((i) => (
      <g key={i} transform={`translate(${i * (32 + split)} 0)`}>
        <rect x={-16} y={-32} width={32} height={64} rx={third || split > 0 ? 3 : 0} fill="#e8b96a" stroke={INK} strokeWidth={third || split > 0 ? 6 : 0} />
        <circle cx={0} cy={-14} r={3.5} fill="#b9843c" /><circle cx={0} cy={14} r={3.5} fill="#b9843c" />
      </g>
    ))}
    {third || split > 0 ? null : <rect x={-48} y={-32} width={96} height={64} rx={9} fill="none" stroke={INK} strokeWidth={7} />}
    {third || split > 0 ? null : [0, 1].slice(0, cuts).map((i) => <path key={i} d={`M ${-16 + i * 32} -32 L ${-16 + i * 32} 32`} stroke={INK} strokeWidth={5} />)}
  </g>
);
/** What he wears over his shirt, in the figure's measure from its feet: a brown waistcoat, a bow tie, a chest pocket
 * (`chest`: what shows out of it) and, at his waist, the pocket the table hides while he sits: a fat wallet, padlocked. */
const Vest: React.FC<{ wallet?: boolean; chest?: "biscuit" | "hanky" | "phone" | null }> = ({ wallet = true, chest = null }) => (
  <g>
    <path d="M -64 -176 L -68 -350 Q -66 -392 -34 -396 L 0 -296 L 34 -396 Q 66 -392 68 -350 L 64 -176 L 24 -164 L 0 -188 L -24 -164 Z" fill="#8a5a3c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 0 -296 L 0 -188" stroke={INK} strokeWidth={6} />
    {[-268, -232].map((y) => <circle key={y} cx={13} cy={y} r={6} fill="#ffd81f" stroke={INK} strokeWidth={3} />)}
    <path d="M 0 -364 L -32 -384 L -32 -344 Z M 0 -364 L 32 -384 L 32 -344 Z" fill="#c2273a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={0} cy={-364} r={8} fill="#c2273a" stroke={INK} strokeWidth={5} />
    {chest === "biscuit" ? <g transform="translate(41 -336) rotate(10)"><Biscuit s={0.42} /></g> : null}
    {chest === "hanky" ? <path d="M 26 -326 L 33 -350 L 41 -334 L 49 -352 L 56 -326 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
    {chest === "phone" ? <rect x={28} y={-348} width={24} height={30} rx={5} fill="#22242c" stroke={INK} strokeWidth={4} /> : null}
    <path d="M 22 -330 L 60 -330 L 58 -294 L 24 -294 Z" fill="#7a4d31" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {wallet ? <g transform="translate(-40 -214)"><Wallet s={0.72} /></g> : null}
    <path d="M -74 -202 L -8 -202 L -12 -170 L -70 -170 Z" fill="#7a4d31" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
/** One finger up, at the hand that raises it. */
const FINGER = <g><path d="M 0 -12 L 0 -52" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 0 -12 L 0 -52" stroke="#fff" strokeWidth={9} strokeLinecap="round" /></g>;

/** A café glass, its foot at (0, 0): hot water (`tint` 0), what one tea bag leaves when it passes (0.5), tea (1). One
 * sees through it: what is dipped in it is drawn before it. */
const Cup: React.FC<{ tint?: number; t?: number; s?: number; steam?: boolean }> = ({ tint = 0, t = 0, s = 1.9, steam = true }) => (
  <g transform={`scale(${s})`}>
    {steam ? [0, 1].map((i) => <path key={i} d={`M ${-8 + i * 16} -68 q ${9 * Math.sin(t * 3 + i * 2)} -13 0 -26`} stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.85} />) : null}
    <path d="M -21 -60 L 21 -60 L 15 0 L -15 0 Z" fill="rgba(244,251,255,.5)" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d="M -18.6 -44 L 18.6 -44 L 13.8 -3.5 L -13.8 -3.5 Z" fill={tint <= 0.5 ? mix("#bfe3f2", "#eedfa6", tint * 2) : mix("#eedfa6", "#a8321a", tint * 2 - 1)} opacity={lerp(0.72, 0.94, tint)} />
    <path d="M -15 -52 L -11.5 -10" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    {tint > 0.9 ? <ellipse cx={4} cy={-46} rx={9} ry={4} fill="#3fae52" /> : null}
  </g>
);
/** The one tea bag, hanging by its string from the fingers that hold its tag at (0, 0). */
const TeaBag: React.FC = () => (
  <g>
    <path d="M 0 0 L 0 44" stroke={INK} strokeWidth={4} />
    <rect x={-9} y={-14} width={18} height={20} rx={3} fill="#ffd81f" stroke={INK} strokeWidth={4} />
    <path d="M -17 44 L 17 44 L 19 84 L -19 84 Z" fill="#fff8ec" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-11} y={56} width={22} height={22} rx={4} fill="#8a5a2a" />
  </g>
);
/** His handkerchief, its middle at (0, 0): folded small (`open` 0), or open on what it wraps: one tea bag. */
const Hanky: React.FC<{ open: number; bag?: boolean }> = ({ open, bag }) => {
  const r = lerp(30, 78, open);
  return (
    <g>
      <path d={`M 0 ${-r} L ${r} 0 L 0 ${r} L ${-r} 0 Z`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M 0 ${-r + 13} L ${r - 13} 0 L 0 ${r - 13} L ${-r + 13} 0 Z`} fill="none" stroke="#62a8f0" strokeWidth={5} strokeLinejoin="round" />
      {open < 0.5 ? <path d={`M ${-r + 8} 0 L ${r - 8} 0 M 0 ${-r + 8} L 0 ${r - 8}`} stroke={INK} strokeWidth={4} strokeLinecap="round" /> : null}
      {bag && open > 0.5 ? (
        <g transform="translate(-6 -6)">
          <path d="M 0 -14 q 26 -22 40 -2" stroke={INK} strokeWidth={4} fill="none" /><rect x={32} y={-10} width={17} height={19} rx={3} fill="#ffd81f" stroke={INK} strokeWidth={4} />
          <path d="M -17 -14 L 17 -14 L 19 26 L -19 26 Z" fill="#fff8ec" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={-11} y={-2} width={22} height={22} rx={4} fill="#8a5a2a" />
        </g>
      ) : null}
    </g>
  );
};
/** A little tin of sugar, its foot at (0, 0); its lid lifts on what is in it. */
const SugarTin: React.FC<{ open: number }> = ({ open }) => (
  <g>
    {open > 0.6 ? [-18, -4, 10].map((x, i) => <rect key={x} x={x} y={-54 - (i % 2) * 5} width={10} height={10} rx={2} fill="#fff" stroke={INK} strokeWidth={3} />) : null}
    <rect x={-34} y={-44} width={68} height={44} rx={8} fill="#e3262d" stroke={INK} strokeWidth={6} />
    <rect x={-22} y={-33} width={44} height={20} rx={4} fill="#fff8ec" stroke={INK} strokeWidth={3} />
    <g transform={`translate(34 -44) rotate(${105 * open})`}><rect x={-68} y={-13} width={68} height={14} rx={5} fill="#b81d24" stroke={INK} strokeWidth={6} /></g>
  </g>
);
/** Tweezers, held at (0, 0), their tips 60 below; `grain`: the one grain of sugar between them. */
const Tweezers: React.FC<{ grain?: boolean }> = ({ grain }) => (
  <g>
    {[-1, 1].map((s) => <g key={s}><path d={`M ${s * 11} -8 Q ${s * 9} 30 ${s * (grain ? 5 : 2)} 60`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /><path d={`M ${s * 11} -8 Q ${s * 9} 30 ${s * (grain ? 5 : 2)} 60`} stroke="#c9ced8" strokeWidth={4} fill="none" strokeLinecap="round" /></g>)}
    {grain ? <rect x={-6} y={55} width={12} height={12} rx={2.5} fill="#fff" stroke={INK} strokeWidth={3.5} /> : null}
  </g>
);
/** A small saw, its handle at (0, 0), its blade to the left. */
const Saw: React.FC = () => (
  <g>
    <path d={`M -22 -16 L -170 -8 L -170 10 ${Array.from({ length: 12 }, (_, i) => `L ${-164 + i * 12} 20 L ${-158 + i * 12} 10`).join(" ")} L -22 12 Z`} fill="#dfe5ec" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -26 -24 Q 26 -34 30 0 Q 26 30 -26 22 Z" fill="#b07a4a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
/** A saucer, its middle at (0, 0), and what is on it. */
const Saucer: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g><ellipse cx={0} cy={0} rx={62} ry={18} fill="#f4f4f4" stroke={INK} strokeWidth={7} /><ellipse cx={0} cy={-2} rx={40} ry={10} fill="#e3e6ec" />{children}</g>
);
/** The bill on its saucer; `notes`: the bank notes laid on it. */
const BillSaucer: React.FC<{ notes?: number }> = ({ notes = 0 }) => (
  <Saucer>
    <g transform="rotate(-7) skewX(-8)"><rect x={-24} y={-58} width={50} height={60} rx={4} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M -13 -44 L 16 -44 M -13 -32 L 16 -32 M -13 -20 L 4 -20" stroke="#9aa3b2" strokeWidth={4} strokeLinecap="round" /></g>
    {Array.from({ length: notes }, (_, i) => <g key={i} transform={`translate(${14 + i * 12} ${-4 - i * 9}) rotate(${-10 + i * 18}) scale(0.9 0.56)`}><Note /></g>)}
  </Saucer>
);
/** The neighbour's phone, flat on the table, its middle at (0, 0); `ring`: it shakes. */
const FlatPhone: React.FC<{ ring: boolean; t: number }> = ({ ring, t }) => (
  <g transform={ring ? `translate(${Math.sin(t * 47) * 4} 0) rotate(${Math.sin(t * 60) * 5})` : undefined}>
    <rect x={-50} y={-18} width={100} height={36} rx={9} fill="#22242c" stroke={INK} strokeWidth={7} />
    <rect x={-40} y={-11} width={80} height={22} rx={4} fill={ring ? "#b9f0c8" : "#4a5060"} />
    {ring ? <path d="M -68 -24 q -14 24 0 48 M -88 -32 q -20 32 0 64 M 68 -24 q 14 24 0 48 M 88 -32 q 20 32 0 64" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" /> : null}
  </g>
);
/** The back of a café chair behind the table. */
const ChairBack: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${T_FAR + 6})`}>
    {[-98, 98].map((dx) => <g key={dx}><path d={`M ${dx} 0 L ${dx} -300`} stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d={`M ${dx} 0 L ${dx} -300`} stroke="#b07a4a" strokeWidth={16} strokeLinecap="round" /></g>)}
    <rect x={-106} y={-296} width={212} height={42} rx={10} fill="#b07a4a" stroke={INK} strokeWidth={8} />
    <rect x={-106} y={-190} width={212} height={26} rx={8} fill="#b07a4a" stroke={INK} strokeWidth={8} />
  </g>
);
/** The long table, a blue cloth down to the ground (the lines of the sketch are written over it). */
const LongTable: React.FC = () => (
  <g>
    <path d={`M 30 ${T_NEAR} L 1050 ${T_NEAR} L 1050 1640 ${"q -42.5 34 -85 0 ".repeat(12)}Z`} fill="#2f86e0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 35 1606 L 1045 1606" stroke="#fff8ec" strokeWidth={12} />
    <path d={`M 96 ${T_FAR} L 984 ${T_FAR} L 1050 ${T_NEAR} L 30 ${T_NEAR} Z`} fill="#62a8f0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
  </g>
);
/** The heads that lean out of the windows over the table: `k` 0 nobody, 1 all of them. */
const AtWindows: React.FC<{ k: number; t: number; face: FaceSpec }> = ({ k, t, face }) => (
  <>{B_WINDOWS.map((x, i) => <Peeker key={x} id={`b${i}`} box={[x - 62, 382, 124, 176]} s={0.42} k={k} face={look(face, Math.max(-1, Math.min(1, (BX - x) / 300)), 0.8)} t={t} />)}</>
);
/** The table and those who sit behind it: `behind` them, the three of them (البخيل over his neighbours), the table, and
 * what is `on` it. `zoom`: a closer shot (`B_ZOOM`: him alone; `J_ZOOM`: the two of them, الحاج out of the frame);
 * `seat`: where the middle chair is (episode 5: الحاج pulls it out). */
const AtTable: React.FC<{ j?: React.ReactNode; b: React.ReactNode; g?: React.ReactNode; on?: React.ReactNode; behind?: React.ReactNode; zoom?: [number, number, number]; seat?: number }> = ({ j, b, g, on, behind, zoom, seat = BX }) => (
  <g transform={zoomed(zoom)}>
    {behind}
    {j ? <ChairBack x={JX} /> : null}<ChairBack x={seat} />
    {j}{g}{b}
    <LongTable />
    {on}
  </g>
);

const B_CUP: Pt = [466, GLASS_Y];                                          // his own glass
const THIRDS = [236, 556, 800];                                            // a third of the biscuit in front of each
const [bSat, jSat] = [inFig(BX, SITS), inFig(JX, SITS)];
const WELCOME = P([-70, -30], [70, 30], [-8, 2], [8, -2]);
/** الحاج's glass, in his hand: what the one tea bag left in it. */
const paleCup = (t: number) => <g transform="translate(0 -10)"><Cup t={t} tint={0.5} s={1.95} /></g>;
const B_TITLE = <SketchTitle x={540} y={430} lines={[{ text: "البخيل", size: 132 }, { text: "عازمنا!!", band: true, size: 132 }]} />;
/** What stands on the table once he has served: the neighbour's glass and his own, a third of the biscuit each. */
const Served: React.FC<{ t: number; thirds?: boolean; tint?: number }> = ({ t, thirds, tint = 0.5 }) => (
  <>
    <g transform={`translate(${J_CUP[0]} ${J_CUP[1]})`}><Cup t={t} tint={tint} /></g>
    <g transform={`translate(${B_CUP[0]} ${B_CUP[1]})`}><Cup t={t + 1} tint={tint} /></g>
    {thirds ? THIRDS.map((x) => <g key={x} transform={`translate(${x} 1262)`}><Saucer><g transform="translate(0 -7) scale(1.1 0.7)"><Biscuit third /></g></Saucer></g>) : null}
  </>
);

const BAKHIL_SCENES: Record<string, Scene> = {
  // The café. One ring on the neighbour's phone, from the chair beside him.
  ring: { set: "street", back: street(B_VIEW, (_u, _t, at) => ({ win: 1, zoom: at(0) < -0.15 ? undefined : J_ZOOM })), draw: (u, t, at, _cover, _film, talk) => {
    const wide = at(0) < -0.15;                                             // the title, on the three of them; then the two who talk
    const rings = u < 0.72;                                                 // one ring, and the one beside him hangs up
    const jSays = at(0) > -0.1 && at(2) < -0.12;
    const points = jSays && at(1) > -0.1;                                   // « وإنت قاعد جنبي! »
    const one = at(2) > -0.1 && at(3) < -0.05;                              // « رنّة… »
    const away = ease(at(3), 0, 0.4);                                       // « عشان تكلمني إنت. »: back to his pocket
    const phone: Pt = [lerp(-74, 44, away), lerp(u > 0.72 && u < 0.82 ? -252 : -262, -322, away)];
    return (
      <AtTable zoom={wide ? undefined : J_ZOOM}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={points ? holds([-60, -200], [168, -330]) : sat()} look={JAR} t={t}
          face={jSays ? look(points ? JF.cross : JF.wary, 0.85, 0, talk("jar")) : look(u < 1.0 ? FACES.calm : JF.wary, u < 1.0 ? 0.5 : 0.85, u < 1.0 ? 0.9 : 0)} />}
        g={wide ? <Hagg x={GX} y={STANDS} face={look(DEADPAN, -0.2, 0.8)} t={t} offer={1} to={G_REST} holding={null} /> : null}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={holds(phone, one ? [172, -420] : [70, -200])} look={BAKHIL} t={t} front={<Vest chest={away > 0.9 ? "phone" : null} />}
          face={at(2) > -0.1 ? look(away > 0.5 ? BF.proud : BF.sly, -0.8, 0, talk("bakhil")) : look(BF.sly, rings ? -0.4 : 0.7, rings ? 0.8 : -0.7)}
          left={away > 0.9 ? null : <Phone glow={rings ? undefined : "#4a5060"} />} right={one ? FINGER : null} />}
        on={<>
          <g transform="translate(296 1212)"><FlatPhone ring={rings} t={t} /></g>
          {wide ? B_TITLE : null}
        </>}
      />
    );
  } },
  // He stands, his arms open: tea is on him. The neighbour feels his forehead; the windows of the street open.
  treat: { set: "street", back: street(B_VIEW, (_u, _t, at) => ({ win: 1 - ease(at(1), 0.5, 0.75) })), draw: (u, t, at, _cover, _film, talk) => {
    const up = ease(u, -0.15, 0.1);
    const open = at(1) > -0.1;                                              // « الشاي عليّا النهارده! »
    const feel = ease(at(3), -0.3, -0.02);                                  // « إنت تعبان؟ »: a hand on his forehead
    const by = lerp(SITS, STANDS, up) - Math.sin(up * Math.PI) * 26;
    const jy = lerp(SITS, STANDS, feel);
    const brow: Pt = [BX - 52, by - 534 * B_S - 40];
    const arm = reach(1, inFig(JX, jy)(brow), 10 * feel);
    return (
      <AtTable
        behind={<AtWindows k={pop(at(1), 0.7, 0.35)} t={t} face={WATCHING} />}
        j={<Hany x={JX} y={jy} s={B_S} half={feel < 0.5} pose={{ ...sat(), armR: feel > 0 ? arm.angles : [14, -8], lean: 10 * feel }} look={JAR} t={t}
          face={at(2) > -0.1 ? look(feel > 0.5 ? JF.wary : FACES.shock, 0.85, -0.2, talk("jar")) : look(open ? FACES.shock : FACES.calm, 0.85, -0.3)} />}
        g={<Hagg x={GX} y={STANDS} face={look(open ? RAISED : DEADPAN, -0.85, -0.1)} t={t} offer={1} to={G_REST} holding={null} />}
        b={<Hany x={BX} y={by} s={B_S} half={up < 0.5} pose={!open ? holds([-70, -200], [150, -330]) : at(2) > -0.1 ? WELCOME : P([-128, -14], [128, 14], [-8, 2], [8, -2], 0, -4)} look={BAKHIL} t={t}
          front={<Vest chest="phone" />} face={at(2) > -0.1 ? look(BF.host, -0.7, 0.1) : look(BF.host, 0, 0, talk("bakhil"))} />}
        on={feel > 0.2 ? <LongArm from={[JX + arm.shoulder[0] * B_S, jy + arm.shoulder[1] * B_S]} to={[lerp(JX + arm.hand[0] * B_S, brow[0], feel), lerp(jy + arm.hand[1] * B_S, brow[1], feel)]} sleeve={JAR.shirt} /> : null}
      />
    );
  } },
  // One tea bag out of a handkerchief, a second in each of the three glasses, and back into the handkerchief. The neighbour
  // holds his glass up to the light. (The cover: the one tea bag over the three glasses.)
  bag: { set: "street", back: street(B_VIEW, (_u, _t, at) => ({ win: 0, zoom: at(0) === at(1) ? B_COVER : at(0) < -0.2 ? B_ZOOM : J_ZOOM })), draw: (u, t, at, _cover, _film, talk) => {
    const frozen = at(0) === at(1);                                         // the cover's still
    if (frozen || at(0) < -0.2) {                                           // the silent moment: his hands, closer (and the cover, under its title)
      const XS = [430, 524, 618];
      const dip = (i: number) => 1.05 + 0.45 * i;
      const open = frozen ? 1 : ease(u, 0.12, 0.45);
      const taken = frozen || u > 0.86;                                     // the tea bag is in his fingers
      const off = frozen ? 1 : ease(u, 0.86, 1.02);
      const cloth: Pt = [lerp(524, 368, off), lerp(1062, 1128, off)];
      const r = lerp(30, 78, open);
      const hand: Pt = frozen ? [640, 972] : along(u, [[0.86, 524, 1046], ...XS.flatMap((x, i): [number, number, number][] => [[dip(i), x, 1030], [dip(i) + 0.1, x, 1100], [dip(i) + 0.24, x, 1100], [dip(i) + 0.33, x, 1030]]), [2.55, 590, 1000]]);
      const left: Pt = taken ? [cloth[0], cloth[1] - 52 * off] : [cloth[0] - r - 2, cloth[1]];
      const right: Pt = taken ? hand : [cloth[0] + r + 2, cloth[1]];
      const face = frozen ? look(BF.sly, 0.5, 0.2) : u < 0.12 ? look(BF.sly, Math.sin(u * 16) * 0.9, 0) : u < 0.86 ? look(BF.proud, 0, 0.6) : look(BF.careful, (hand[0] - BX) / 110, 0.9);
      return (
        <>
        <AtTable zoom={frozen ? B_COVER : B_ZOOM}
          b={<Hany x={BX} y={SITS} s={B_S} half pose={holds(bSat(left), bSat(right))} look={BAKHIL} t={t} front={<Vest />} face={face} />}
          on={<>
            <ellipse cx={524} cy={GLASS_Y + 2} rx={176} ry={24} fill="#c9ced8" stroke={INK} strokeWidth={8} />
            {taken ? <HandOver feet={[BX, SITS]} side={1} to={right}><g transform={frozen ? "scale(1.45)" : undefined}><TeaBag /></g></HandOver> : null}
            {XS.map((x, i) => <g key={x} transform={`translate(${x} ${GLASS_Y})`}><Cup t={t + i} tint={frozen ? 0 : 0.5 * ease(u, dip(i) + 0.1, dip(i) + 0.3)} /></g>)}
            <g transform={`translate(${cloth[0]} ${cloth[1]}) scale(${lerp(1, 0.72, off)})`}><Hanky open={open} bag={!taken} /></g>
            <HandOver feet={[BX, SITS]} side={-1} to={left} />
            {taken ? null : <HandOver feet={[BX, SITS]} side={1} to={right} />}
            {!frozen && u > 0.5 && u < 0.86 ? <><Marks x={cloth[0]} y={cloth[1]} r={104} n={3} from={-28} span={56} /><Marks x={cloth[0]} y={cloth[1]} r={104} n={3} from={152} span={56} /></> : null}
          </>}
        />
        {frozen ? B_TITLE : null}
        </>
      );
    }
    const wrap = ease(at(0), 0.1, 0.7);                                     // the bag goes back into its handkerchief
    const pocket = ease(at(2), 0.1, 0.5);                                   // « خفيف… », and into his pocket
    const lit = ease(at(0), -0.15, 0.15) - ease(at(4), -0.25, 0.05);        // the neighbour's glass against the light, then back on the table
    const cloth: Pt = [lerp(524, 559, pocket), lerp(1066, 1072, pocket)];
    const jHand: Pt = [lerp(J_CUP[0] - 16, JX + 165, lit), lerp(1128, 941, lit)];
    const answers = at(2) > -0.1 && at(4) < -0.1;
    return (
      <AtTable zoom={J_ZOOM}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={holds([-60, -200], jSat(jHand))} look={JAR} t={t}
          face={at(4) > -0.1 ? look(JF.fedup, 0.85, 0, talk("jar")) : look(JF.wary, 0.8, lit > 0.5 && !answers ? -0.6 : 0, talk("jar"))}
          right={lit > 0.06 ? <g transform="translate(0 -6)"><circle cx={0} cy={-62} r={92} fill="#fff6c4" opacity={0.9 * lit} /><Cup t={t} tint={0.5} s={2.1} steam={false} /></g> : null} />}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={pocket > 0.95 ? holds([-70, -200], [44, -318]) : holds(bSat([cloth[0] - 36, cloth[1]]), bSat([cloth[0] + 36, cloth[1]]))} look={BAKHIL} t={t}
          front={<Vest chest={pocket > 0.95 ? "hanky" : null} />} face={look(at(3) > -0.1 && answers ? BF.proud : BF.sly, at(2) > -0.1 ? -0.7 : 0, at(2) > -0.1 ? 0 : 0.7, talk("bakhil"))} />}
        on={<>
          {lit > 0.06 ? null : <g transform={`translate(${J_CUP[0]} ${J_CUP[1]})`}><Cup t={t} tint={0.5} /></g>}
          <g transform={`translate(${B_CUP[0]} ${B_CUP[1]})`}><Cup t={t + 1} tint={0.5} /></g>
          {pocket > 0.95 ? null : (
            <>
              <g transform={`translate(${cloth[0]} ${cloth[1]})`}><Hanky open={1 - wrap} bag={wrap < 0.35} /></g>
              <HandOver feet={[BX, SITS]} side={-1} to={[cloth[0] - 36, cloth[1]]} /><HandOver feet={[BX, SITS]} side={1} to={[cloth[0] + 36, cloth[1]]} />
            </>
          )}
        </>}
      />
    );
  } },
  // « طب والسكر؟ » A little tin, tweezers: one grain of sugar, one, falls into the glass.
  grain: { set: "street", back: street(B_VIEW, () => ({ win: 0, zoom: J_ZOOM })), draw: (u, t, at, _cover, _film, talk) => {
    const lid = ease(u, 0.3, 0.55) - ease(u, 2.1, 2.3);
    const tin = along(u, [[-0.1, 562, 1080], [0.25, 618, 1098], [2.45, 618, 1098], [2.9, 562, 1080]]);
    const hand = along(u, [[0.55, 470, 1120], [0.85, 600, 990], [1.0, 600, 1006], [1.15, 600, 984], [1.6, J_CUP[0], 990], [2.2, J_CUP[0], 990], [2.5, 470, 1120]]);
    const has = u > 1.0 && u < 1.75;
    const fall = ease(u, 1.75, 2.0);
    const said = at(0) > -0.1;                                              // « السكر مضر. »
    return (
      <AtTable zoom={J_ZOOM}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={sat()} look={JAR} t={t}
          face={u < 1.15 ? look(FACES.calm, 0.9, 0.4) : u < 2.05 ? look(FACES.shock, lerp(0.95, 0.75, ease(u, 1.15, 1.6)), lerp(0.1, 0.7, fall)) : look(JF.fedup, 0.85, 0)} />}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={holds(bSat(hand), bSat([tin[0], tin[1] + 8]))} look={BAKHIL} t={t} front={<Vest chest="hanky" />}
          face={said ? look(BF.stern, -0.7, 0, talk("bakhil")) : u > 2.0 ? look(BF.proud, 0, 0) : look(BF.careful, (hand[0] - BX) / 140, 0.8)} />}
        on={<>
          <g transform={`translate(${J_CUP[0]} ${J_CUP[1]})`}><Cup t={t} tint={0.5} /></g>
          {u > 0.6 && u < 2.45 ? <g transform={`translate(${hand[0]} ${hand[1]}) scale(1.3)`}><Tweezers grain={has} /></g> : null}
          {u < 2.85 ? <g transform={`translate(${tin[0]} ${tin[1]})`}><SugarTin open={lid} /></g> : null}
          {u >= 1.75 && u < 2.0 ? <rect x={J_CUP[0] - 6} y={lerp(hand[1] + 74, GLASS_Y - 92, fall) - 6} width={12} height={12} rx={2.5} fill="#fff" stroke={INK} strokeWidth={3.5} /> : null}
          {u >= 2.0 && u < 2.35 ? <ellipse cx={J_CUP[0]} cy={GLASS_Y - 84} rx={10 + (u - 2.0) * 70} ry={3 + (u - 2.0) * 16} fill="none" stroke={INK} strokeWidth={3} opacity={1 - (u - 2.0) / 0.35} /> : null}
          {u > 1.15 && u < 1.7 ? <><Marks x={hand[0]} y={hand[1] + 80} r={30} n={2} from={-25} span={50} /><Marks x={hand[0]} y={hand[1] + 80} r={30} n={2} from={155} span={50} /></> : null}
        </>}
      />
    );
  } },
  // « ومعاه بسكوت! »: out of his chest pocket, held up like a prize.
  biscuit: { set: "street", back: street(B_VIEW, () => ({ win: 0, zoom: BIS_ZOOM })), draw: (u, t, _at, _cover, _film, talk) => {
    const out = ease(u, -0.12, 0.16);
    const hand: Pt = [lerp(44, 200, out), lerp(-318, -440, out)];
    return (
      <AtTable zoom={BIS_ZOOM}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={holds([-70, -200], hand)} look={BAKHIL} t={t} front={<Vest chest={out < 0.3 ? "biscuit" : "hanky"} />}
          face={look(BF.host, 0, 0, talk("bakhil"))} right={<g transform="translate(0 -46)"><Biscuit s={0.9} /></g>} />}
        on={<>
          <Served t={t} />
          {out > 0.9 ? <Marks x={BX + hand[0] * B_S} y={SITS + (hand[1] - 46) * B_S} r={60} n={4} from={-80} span={90} /> : null}
        </>}
      />
    );
  } },
  // A small saw: the biscuit in three. A crumb flies off: he catches it, and keeps it. Then a third each.
  saw: { set: "street", back: street(B_VIEW, (_u, _t, at) => ({ win: 0, zoom: at(0) < -0.2 ? B_ZOOM : undefined })), draw: (u, t, at, _cover, _film, talk) => {
    if (at(0) < -0.2) {
      const sawing = (u > 0.2 && u < 0.72) || (u > 0.84 && u < 1.28);
      const stroke = sawing ? Math.sin(u * Math.PI * 11) * 18 : 0;
      const away = ease(u, 1.34, 1.5);
      const BIS: Pt = [524, 1196];
      const handle: Pt = [BIS[0] + (u < 0.78 ? -20 : 20) + 74 + stroke * 0.64 + away * 60, 1108 - stroke * 0.77 + away * 60];
      const tau = u - 1.28;                                                  // the crumb's flight
      const crumb: Pt = [BIS[0] + 16 - 150 * tau, 1178 - 420 * tau + 450 * tau * tau];
      const caught = tau >= 0.46;
      const left: Pt = along(u, [[1.5, 462, 1178], [1.74, 462, 1084], [1.95, 462, 1084], [2.25, 559, 1076]]);
      return (
        <AtTable zoom={B_ZOOM}
          b={<Hany x={BX} y={SITS} s={B_S} half pose={holds(bSat(left), bSat(away > 0.95 ? [586, 1180] : handle))} look={BAKHIL} t={t} front={<Vest chest="hanky" />}
            face={u < 1.3 ? look(BF.careful, 0, 0.9) : !caught ? look(BF.caught, -0.6, -0.3) : u > 2.25 ? look(BF.proud, 0, 0) : look(BF.wow, -0.5, 0.3)} />}
          on={<>
            <g transform={`translate(${BIS[0]} ${BIS[1]}) scale(1.3 0.78)`}><Biscuit split={ease(u, 1.28, 1.4) * 9} cuts={u < 0.72 ? 0 : u < 1.28 ? 1 : 2} /></g>
            {away < 0.95 ? <g transform={`translate(${handle[0]} ${handle[1]}) rotate(-50) scale(${1 - away * 0.5})`}><Saw /></g> : null}
            {u < 1.52 ? <HandOver feet={[BX, SITS]} side={-1} to={left} /> : null}
            {tau > 0 && !caught ? <rect x={crumb[0] - 6} y={crumb[1] - 6} width={12} height={12} rx={3} fill="#e8b96a" stroke={INK} strokeWidth={3.5} /> : null}
            {caught && u < 2.0 ? <><Marks x={left[0]} y={left[1]} r={32} n={2} from={-25} span={50} /><Marks x={left[0]} y={left[1]} r={32} n={2} from={155} span={50} /></> : null}
          </>}
        />
      );
    }
    const wags = at(0) > -0.1;                                              // « ما تتعودوش! »
    return (
      <AtTable
        behind={<AtWindows k={1} t={t} face={WATCHING} />}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={sat()} look={JAR} t={t} face={look(JF.fedup, 0.3, 0.9)} />}
        g={<Hagg x={GX} y={STANDS} face={look(DEADPAN, -0.3, 0.9)} t={t} holding={paleCup(t)} />}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={holds(wags ? [-172 + Math.sin(t * 14) * 12, -420] : [-70, -200], [70, -200])} look={BAKHIL} t={t} front={<Vest chest="hanky" />}
          face={look(BF.stern, wags ? Math.sin(t * 3) * 0.8 : 0, 0, talk("bakhil"))} left={wags ? FINGER : null} />}
        on={<Served t={t} thirds />}
      />
    );
  } },
  // The bill comes down the table and stops in front of him. He pats every pocket but one.
  bill: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (u, t, at, _cover, _film, talk) => {
    const slide = ease(u, -0.05, 0.4);
    const up = ease(u, 0.55, 0.8);
    const shrugs = at(1) > -0.1;                                            // « نسيت المحفظة! »
    const pats: [Pt, Pt] = Math.floor(Math.max(0, u) * 7) % 2 ? [[-42, -302], [62, -208]] : [[-58, -352], [44, -312]];
    return (
      <AtTable
        behind={<AtWindows k={1} t={t} face={WATCHING} />}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={sat()} look={JAR} t={t} face={look(shrugs ? JF.wary : FACES.calm, 0.85, shrugs ? 0.5 : 0)} />}
        g={<Hagg x={GX} y={STANDS} face={look(DEADPAN, lerp(0.9, -0.7, slide), 0.5)} t={t} holding={paleCup(t)} />}
        b={<Hany x={BX} y={lerp(SITS, STANDS, up)} s={B_S} half={up < 0.5} pose={shrugs ? holds([-160, -330], [160, -330]) : up > 0.5 ? holds(pats[0], pats[1]) : sat()} look={BAKHIL} t={t}
          front={<Vest chest="hanky" />} face={shrugs ? look(BF.sorry, -0.6, 0, talk("bakhil")) : look(up > 0.5 ? { ...BF.sorry, sweat: 1 } : BF.caught, u < 0.6 ? 0.6 : 0, u < 0.6 ? 0.8 : 0.6, talk("bakhil"))} />}
        on={<>
          <Served t={t} thirds />
          <g transform={`translate(${lerp(1190, BILL[0], slide)} ${BILL[1]}) rotate(${(1 - slide) * 24})`}><BillSaucer /></g>
        </>}
      />
    );
  } },
  // The neighbour's finger on the pocket the table was hiding: a fat wallet, padlocked. He hugs it.
  wallet: { set: "street", back: street(B_VIEW, () => ({ win: 0, zoom: J_ZOOM })), draw: (_u, t, at, _cover, _film, talk) => {
    const poke = ease(at(0), -0.1, 0.18) - ease(at(1), 0.1, 0.4);
    const hugs = at(1) > 0;                                                 // « دي… للطوارئ! »
    const pocket: Pt = [BX - 40 * B_S - 30, STANDS - 214 * B_S];
    return (
      <AtTable zoom={J_ZOOM}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={{ ...sat(), armR: poke > 0.02 ? reach(1, jSat(pocket), 14 * poke).angles : [14, -8], lean: 14 * poke }} look={JAR} t={t}
          face={hugs && poke < 0.3 ? look(JF.fedup, 0.85, -0.1) : look(JF.wary, 0.9, 0.5, talk("jar"))} right={poke > 0.3 ? <g transform="rotate(104)">{FINGER}</g> : null} />}
        b={<Hany x={BX} y={STANDS} s={B_S} pose={hugs ? { ...HUG, head: at(2) > -0.1 ? 8 : 0 } : holds([-160, -330], [160, -330])} look={BAKHIL} t={t}
          front={<><Vest chest="hanky" wallet={!hugs} />{hugs ? <g transform="translate(4 -300)"><Wallet s={1.25} /></g> : null}</>}
          face={hugs ? look(BF.mine, -0.8, 0.1, talk("bakhil")) : look(BF.caught, -0.5, 0.8)} />}
        on={<>
          <Served t={t} thirds /><g transform={`translate(${BILL[0]} ${BILL[1]})`}><BillSaucer /></g>
          {poke > 0.9 && at(0) < 0.7 ? <Marks x={pocket[0] + 30} y={pocket[1] - 10} r={60} n={5} from={-170} span={160} /> : null}
        </>}
      />
    );
  } },
  // « الحساب عندي »: الحاج lays a note on the bill.
  pay: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (_u, t, at, _cover, _film, talk) => {
    const give = ease(at(0), 0.05, 0.55) - ease(at(1), 0.4, 0.8);
    const laid = at(1) > 0.4;
    return (
      <AtTable
        behind={<AtWindows k={1} t={t} face={WATCHING} />}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={sat()} look={JAR} t={t} face={look(laid ? FACES.joy : FACES.shock, 0.9, 0)} />}
        g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0.3, talk("hagg"))} t={t} offer={give} to={[(BILL[0] + 26 - GX) / 0.95, (BILL[1] - 92 - STANDS) / 0.95]} holding={laid ? null : <g transform="rotate(-12)"><Note /></g>} />}
        b={<Hany x={BX} y={STANDS} s={B_S} pose={{ ...HUG, head: laid ? -6 : 0 }} look={BAKHIL} t={t} front={<><Vest chest="hanky" wallet={false} /><g transform="translate(4 -300)"><Wallet s={1.25} /></g></>}
          face={laid ? look(BF.wow, 0.7, 0.3) : look(BF.mine, lerp(0.9, 0.7, give), lerp(-0.1, 0.6, give))} />}
        on={<>
          <Served t={t} thirds /><g transform={`translate(800 ${GLASS_Y})`}><Cup t={t + 2} tint={0.5} /></g>
          <g transform={`translate(${BILL[0]} ${BILL[1]})`}><BillSaucer notes={laid ? 1 : 0} /></g>
        </>}
      />
    );
  } },
  // Then the whole street is invited: he is on his chair, his hands a megaphone. It comes: the windows, the juice seller,
  // the workers, the cat. The picture stays under the hadith's card.
  street: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (u, t, at, _cover, _film, talk) => {
    const hop = ease(at(1), -0.32, -0.04);
    const by = lerp(STANDS, ON_CHAIR, hop) - Math.sin(hop * Math.PI) * 70;
    const calls = at(1) > -0.04;                                            // « يبقى الشارع كله معزوم! »
    const crowd: [number, number, Look, number][] = [[40, -260, SELLER, 0], [352, -420, WORKER, 1.3], [694, 1500, PLUMBER, 2.1], [1016, 1420, LOOKS.other, 0.7]];
    const cat = ease(u, 3.5, 4.1);
    const palm: Pt = [JX + 16, SITS - 534 * B_S + 6];
    return (
      <AtTable
        behind={<>
          <AtWindows k={1 - ease(u, 3.0, 3.25)} t={t} face={calls ? FACES.joy : WATCHING} />
          {u > 3.25 ? crowd.map(([x, from, l, ph], i) => {
            const k = ease(u, 3.25 + i * 0.12, 3.95 + i * 0.12);
            return <Hany key={i} x={lerp(from, x, k)} y={STANDS - 22} s={B_S} shadow={false} pose={k < 1 ? { ...walking(u * 2.6 + ph), armL: [-150, -16], armR: [150, 16] } : { ...REACH_UP, lift: Math.abs(Math.sin(t * 5 + ph)) * 34 }}
              face={look(FACES.joy, x < BX ? 0.6 : -0.6, 0.2)} look={l} t={t + ph} />;
          }) : null}
        </>}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={calls ? { ...sat(), armR: reach(1, jSat(palm)).angles } : sat()} look={JAR} t={t} face={calls ? SHUT : look(FACES.shock, 0.9, -0.2)} />}
        g={<Hagg x={GX} y={STANDS} face={calls ? SHUT : look(RAISED, -0.85, -0.2)} t={t} holding={paleCup(t)} sip={ease(u, 3.4, 3.9) * 0.9} />}
        b={<Hany x={BX} y={by} s={B_S} pose={calls ? CALL : holds([-34, -330], [34, -330])} look={BAKHIL} t={t} front={<Vest chest="hanky" />}
          face={calls ? look({ eyes: "happy", brows: "up", mouth: "shout" }, 0, -0.3, talk("bakhil")) : look(BF.wow, 0.8, 0, talk("bakhil"))} />}
        on={<>
          <Served t={t} thirds /><g transform={`translate(${BILL[0]} ${BILL[1]})`}><BillSaucer notes={1} /></g>
          {calls ? <HandOver feet={[JX, SITS]} side={1} to={palm} /> : null}
          {calls && u < 3.2 ? <><Marks x={BX} y={by - 450 * B_S} r={176} n={3} from={-28} span={56} /><Marks x={BX} y={by - 450 * B_S} r={176} n={3} from={152} span={56} /></> : null}
          {cat > 0 ? <g transform={`translate(${lerp(1200, 934, cat)} ${1246 - Math.sin(cat * Math.PI) * 70}) scale(-1 1)`}><Cat x={0} y={0} t={t} /></g> : null}
        </>}
      />
    );
  } },
  // The verse, and after it: the padlock is open, and he lays a note on the bill himself; the glasses are full, of real tea.
  pays: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (u, t, at) => {
    const lay = ease(at(0), 0.25, 0.85);                                    // « ما تمسكش إيدك عن الخير… »
    const back = ease(at(1), 0.1, 0.6);
    const hand: Pt = [lerp(lerp(612, BILL[0] + 8, lay), 606, back), lerp(lerp(1092, BILL[1] - 30, lay), 1124, back)];
    return (
      <AtTable
        j={<Hany x={JX} y={SITS} s={B_S} half pose={sat()} look={JAR} t={t} face={look(SERENE, 0.8, 0.2)} />}
        g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0.2)} t={t} sip={Math.max(0, Math.sin(u * 0.8 - 1)) ** 2 * 0.9} />}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={holds([-70, -200], bSat(hand))} look={BAKHIL} t={t} front={<Vest chest="hanky" wallet={false} />} face={look(lay >= 1 ? FACES.joy : FACES.calm, 0.5, 0.6)} />}
        on={<>
          <Served t={t} tint={1} />
          <g transform="translate(548 1258)"><Wallet s={0.95} open /></g>
          <g transform={`translate(${BILL[0]} ${BILL[1]})`}><BillSaucer notes={lay >= 1 ? 1 : 0} /></g>
          <HandOver feet={[BX, SITS]} side={1} to={hand}>{lay >= 1 ? null : <g transform="rotate(-10)"><Note /></g>}</HandOver>
        </>}
      />
    );
  } },
  // The three of them, real tea, a whole biscuit each.
  end: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (u, t, at) => {
    const up = ease(u, 0.0, 0.35);
    const whole = <g transform="translate(0 -8) scale(0.95 0.6)"><Biscuit /></g>;
    return (
      <>
        <defs><linearGradient id="nas-call-4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1226" stopOpacity={0} /><stop offset="0.3" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="0.72" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="1" stopColor="#1b1226" stopOpacity={0} /></linearGradient></defs>
        <rect x={0} y={330} width={W} height={430} fill="url(#nas-call-4)" opacity={ease(at(0), -0.15, 0.25)} />
        <AtTable
          j={<Hany x={JX} y={SITS} s={B_S} half pose={holds([-60, -200], jSat([lerp(300, 322, up), lerp(1128, 1096, up)]))} look={JAR} t={t} face={look(FACES.joy, 0.7, 0)}
            right={<g transform="translate(0 -6)"><Cup t={t} tint={1} s={2.1} /></g>} />}
          g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0)} t={t} sip={0.3 * up} />}
          b={<Hany x={BX} y={SITS} s={B_S} half pose={holds(bSat([lerp(430, 398, up), lerp(1128, 1090, up)]), [150, -300])} look={BAKHIL} t={t} front={<Vest chest="hanky" wallet={false} />} face={look(FACES.joy, -0.3, 0)}
            left={<g transform="translate(0 -6)"><Cup t={t + 1} tint={1} s={2.1} /></g>} right={<g transform="translate(0 -42)"><Biscuit s={0.8} /></g>} />}
          on={<>
            {[236, 800].map((x) => <g key={x} transform={`translate(${x} 1258)`}><Saucer>{whole}</Saucer></g>)}
            {u > 0.35 && u < 0.8 ? <Marks x={360} y={966} r={36} n={5} from={-160} span={140} /> : null}
          </>}
        />
      </>
    );
  } },
};

// ------------------------------------------------------------------------------------------------------------ « المنفوخ »
// Episode 5, « منفوخ على الفاضي!! » (docs/scripts/nas-2-5.md): every boast swells him one notch, until he is a balloon
// over the roofs. A sparrow's peck brings him down, into the bin, and to the tea he had refused. The street is the
// pilot's (the neighbour polishes his car); the table is the café's, as in episode 4.

const M_SUIT = "#d9345f";
/** The street's shot (the pilot's car), the wall his bike leans on, the bin he lands in. */
const M_VIEW = { street: VIEW.car, bike: -1040, bin: BIN_AT - 540 };
const [M_AT, M_FEET, MJ_AT] = [270, F + 62, 925];                          // where he stops; the road they stand on; الجار
/** His size after each boast (0: a man; 1: a ball). */
const SWELL = [0, 0.16, 0.32, 0.48, 0.64, 0.72];
const EAR: [number, number, number] = [2.3, 400, 800];                     // the thing at his ear
const FEET_ZOOM: [number, number, number] = [3.6, M_AT, M_FEET + 17];      // his shoes, the hem of his jacket at the top
const BIKE_ZOOM: [number, number, number] = [1.9, 140, 1150];              // what leans on the oven's shutter
const SEAT_ZOOM: [number, number, number] = [1.4, 690, 1040];              // الحاج, the empty chair, the glass that waits
const G_ZOOM: [number, number, number] = [1.7, 800, 1010];                 // الحاج alone
const BIN_ZOOM: [number, number, number] = [2.0, 540, 1090];               // the bin
const SKY_SHOT: [number, number, number] = [0.8, 540, -730];               // the sky over the street: the roofs at its foot
const G_CUP: Pt = [752, GLASS_Y];                                          // الحاج's glass on the table

/** His hair: a quiff, combed high (the head's measure). */
const M_QUIFF = (
  <g>
    <path d="M -156 -70 Q -186 -196 -70 -216 Q 30 -276 138 -214 Q 204 -166 158 -76 Q 112 -150 6 -140 Q -92 -136 -156 -70 Z" fill="#22232c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -84 -186 Q 0 -232 96 -196" stroke="#5b6072" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
/** His dark glasses, their bridge at (0, 0), in the head's measure: off his nose (askew, or on the table). */
const Shades: React.FC = () => (
  <g>
    <path d="M -30 -6 L 30 -6" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M ${s * 64 - 58} -30 L ${s * 64 + 58} -30 Q ${s * 64 + 60} 44 ${s * 64} 46 Q ${s * 64 - 60} 44 ${s * 64 - 58} -30 Z`} fill="#20222b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M ${s * 64 - 34} -14 L ${s * 64 - 10} 22`} stroke="#8fd3ff" strokeWidth={9} strokeLinecap="round" />
      </g>
    ))}
  </g>
);
/** His head, its centre at (0, 0). `askew`: the glasses have slipped: his eyes are seen over them. */
const MHead: React.FC<{ face: FaceSpec; t: number; askew?: boolean }> = ({ face, t, askew }) => (
  <BigHead face={face} hair="none" t={t} over={<>{M_QUIFF}{askew ? <g transform="translate(18 66) rotate(24)"><Shades /></g> : null}</>} />
);
const MF = {
  grand: { eyes: "shades", brows: "up", mouth: "smile" },
  smug: { eyes: "shades", brows: "one", mouth: "smile" },
  /** His smile has fallen. */
  fell: { eyes: "shades", brows: "worried", mouth: "flat" },
  hurt: { eyes: "shades", brows: "angry", mouth: "frown" },
  loud: { eyes: "shades", brows: "angry", mouth: "shout" },
  caught: { eyes: "shades", brows: "worried", mouth: "wobble", sweat: 2 },
  grin: { eyes: "shades", brows: "up", mouth: "grin" },
  strain: { eyes: "shades", brows: "angry", mouth: "grit" },
  /** The glasses are off his nose. */
  burst: { eyes: "bulge", brows: "worried", mouth: "gasp" },
  panic: { eyes: "bulge", brows: "worried", mouth: "scream", sweat: 3 },
  small: { eyes: "open", brows: "worried", mouth: "wobble" },
  plain: { eyes: "open", brows: "none", mouth: "smile" },
} satisfies Record<string, FaceSpec>;

/** The jacket that swells, in the figure's measure from his feet: `k` 0 (a man's) to 1 (a ball), `lift` off the ground.
 * Its half width at a height, its top edge at a distance from the middle, the shoulders the arms hang from, the head. */
const jacket = (k: number, lift = 0) => {
  const [w, h, r] = [lerp(64, 236, k), lerp(226, 472, k), lerp(34, 236, k)];
  const bottom = -174 - lift;
  const top = bottom - h;
  const halfAt = (y: number) => w - r + Math.sqrt(Math.max(0, r * r - Math.max(0, top + r - y, y - (bottom - r)) ** 2));
  const topAt = (x: number) => top + r - Math.sqrt(Math.max(0, r * r - Math.max(0, Math.abs(x) - (w - r)) ** 2));
  const high = top + lerp(26, h * 0.36, k);
  const shoulder = (side: -1 | 1): Pt => [side * (halfAt(high) - 14), high];
  return { w, h, r, top, bottom, halfAt, topAt, shoulder, head: [0, top - 134 + 40 * k] as Pt, mid: (top + bottom) / 2 };
};
/** His pose: the hands on two points of his own measure (null: the arm hangs, pushed out by the jacket). */
const puffed = (k: number, l: Pt | null, r: Pt | null, more: Partial<Pose> = {}): Pose => {
  const j = jacket(k, more.lift ?? 0);
  const hang = (side: -1 | 1): [number, number] => [side * lerp(14, 62, k), side * lerp(-8, -20, k)];
  return { ...P(l ? armTo(j.shoulder(-1), -1, l).angles : hang(-1), r ? armTo(j.shoulder(1), 1, r).angles : hang(1), [-8, 2], [8, -2]), ...more };
};
/** His hands on his sides. */
const akimbo = (k: number, more: Partial<Pose> = {}): Pose => {
  const j = jacket(k, more.lift ?? 0);
  const y = j.mid + lerp(30, 70, k);
  return puffed(k, [-(j.halfAt(y) - 8), y], [j.halfAt(y) - 8, y], more);
};

/** المنفوخ, his feet at (x, y): the figure of the others (`Hany`: the same limbs, the same head, the same angles), in a
 * suit whose jacket swells (`k`: `jacket`). His arms hang from its sides, his legs under it; his shoes are on the wrong
 * feet, their points turned in. `spin`: he turns about his middle; `on`: what stands on his head (its centre at 0, 0). */
const Manfukh: React.FC<{ x: number; y: number; s?: number; k?: number; pose: Pose; face: FaceSpec; t: number; left?: React.ReactNode; right?: React.ReactNode;
  half?: boolean; shadow?: boolean; askew?: boolean; on?: React.ReactNode; spin?: number }> = ({ x, y, s = 1, k = 0, pose: p, face, t, left, right, half, shadow = true, askew, on, spin = 0 }) => {
  const j = jacket(k, p.lift);
  const turn = (a: number) => (a * Math.PI) / 180;
  const limb = (o: Pt, [a, b]: [number, number], l1: number, l2: number): [Pt, Pt] => {
    const e: Pt = [o[0] + Math.sin(turn(a)) * l1, o[1] + Math.cos(turn(a)) * l1];
    return [e, [e[0] + Math.sin(turn(a + b)) * l2, e[1] + Math.cos(turn(a + b)) * l2]];
  };
  const hip = (side: -1 | 1): Pt => [side * lerp(26, 84, k), j.bottom - 14];
  const [eL, hL] = limb(j.shoulder(-1), p.armL, 104, 100);
  const [eR, hR] = limb(j.shoulder(1), p.armR, 104, 100);
  const [kL, fL] = limb(hip(-1), p.legL, 98, 96);
  const [kR, fR] = limb(hip(1), p.legR, 98, 96);
  const ink = (pts: Pt[]) => <path d={d(pts)} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const cloth = (a: Pt, b: Pt, part: number, wide: number, colour: string) => {
    const e: Pt = [lerp(a[0], b[0], part), lerp(a[1], b[1], part)];
    return <><path d={d([a, e])} stroke={INK} strokeWidth={wide + 14} strokeLinecap="round" /><path d={d([a, e])} stroke={colour} strokeWidth={wide} strokeLinecap="round" /></>;
  };
  // each shoe is the other foot's: its point, and its dark cap, turn in
  const shoe = (f: Pt, side: -1 | 1) => (
    <g transform={side === -1 ? `translate(${2 * f[0]} 0) scale(-1 1)` : undefined}>
      <path d={`M ${f[0] - 22} ${f[1] - 18} L ${f[0] - 22} ${f[1] + 8} L ${f[0] + 50} ${f[1] + 8} Q ${f[0] + 62} ${f[1] - 6} ${f[0] + 40} ${f[1] - 14} Q ${f[0] + 20} ${f[1] - 20} ${f[0] + 14} ${f[1] - 24} Z`} fill="#fff8ec" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${f[0] + 32} ${f[1] + 8} L ${f[0] + 50} ${f[1] + 8} Q ${f[0] + 62} ${f[1] - 6} ${f[0] + 40} ${f[1] - 14} Z`} fill="#c2542d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
  const [open, deep] = [lerp(30, j.w * 0.4, k), j.top + lerp(104, j.h * 0.4, k)];                 // the shirt in the jacket's opening
  const collar = j.topAt(open);
  const [gx, gy] = [j.w - 44, j.h / 2 - 44];                                                      // a gleam on the ball
  const trousers = "#2b2f4a";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {shadow && !half ? <ellipse cx={0} cy={6} rx={lerp(150, 230, k)} ry={22} fill="rgba(20,12,30,.28)" opacity={Math.max(0.14, 1 - p.lift / 200)} /> : null}
      <g transform={spin ? `rotate(${spin} 0 ${j.mid})` : undefined}>
        {half ? null : (
          <>
            {ink([hip(-1), kL, fL])}{ink([hip(1), kR, fR])}
            {cloth(hip(-1), kL, 1, 34, trousers)}{cloth(hip(1), kR, 1, 34, trousers)}{cloth(kL, fL, 0.9, 30, trousers)}{cloth(kR, fR, 0.9, 30, trousers)}
            {shoe(fL, 1)}{shoe(fR, -1)}
          </>
        )}
        <rect x={-j.w} y={j.top} width={2 * j.w} height={j.h} rx={j.r} fill={M_SUIT} stroke={INK} strokeWidth={11} />
        {k > 0.5 ? <path d={`M ${-gx * 0.87} ${j.mid - gy * 0.5} A ${gx} ${gy} 0 0 1 ${-gx * 0.42} ${j.mid - gy * 0.9}`} stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={Math.min(0.85, (k - 0.5) * 1.8)} /> : null}
        <path d={`M ${-open} ${collar} L 0 ${deep} L ${open} ${collar} Q 0 ${j.top + 24} ${-open} ${collar} Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M -13 ${j.top + 18} L 13 ${j.top + 18} L 8 ${j.top + 38} L 17 ${deep - 26} L 0 ${deep - 2} L -17 ${deep - 26} L -8 ${j.top + 38} Z`} fill={YELLOW} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M 0 ${deep} L 0 ${j.bottom - 6}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        {[0.66, 0.82].map((f) => <circle key={f} cx={lerp(15, 24, k)} cy={j.top + j.h * f} r={lerp(8, 13, k)} fill={YELLOW} stroke={INK} strokeWidth={5} />)}
        <g transform={`translate(${-j.w * 0.74} ${j.top + j.h * 0.44}) scale(${lerp(0.5, 1, k)})`}><path d="M 0 0 l 14 -24 l 12 14 l 12 -18 l 10 28 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
        {ink([j.shoulder(-1), eL, hL])}{ink([j.shoulder(1), eR, hR])}
        {cloth(j.shoulder(-1), eL, 0.5, 30, M_SUIT)}{cloth(j.shoulder(1), eR, 0.5, 30, M_SUIT)}
        <g transform={`translate(${hL[0]} ${hL[1]})`}>{left}<circle r={17} fill="#fff" stroke={INK} strokeWidth={8} /></g>
        <g transform={`translate(${hR[0]} ${hR[1]})`}>{right}<circle r={17} fill="#fff" stroke={INK} strokeWidth={8} /></g>
        <g transform={`translate(${j.head[0]} ${j.head[1] + Math.sin(t * 2.2) * 3}) rotate(${p.head})`}>
          <g transform="scale(0.88)"><MHead face={face} t={t} askew={askew} /></g>
          {on}
        </g>
      </g>
    </g>
  );
};

/** A pocket calculator in a hand, its foot in the hand: a screen of digits, four rows of keys. */
const Calc: React.FC = () => (
  <g>
    <rect x={-36} y={-124} width={72} height={134} rx={10} fill="#cfd4dc" stroke={INK} strokeWidth={7} />
    <rect x={-26} y={-113} width={52} height={28} rx={4} fill="#bcd9a9" stroke={INK} strokeWidth={4} />
    <text x={21} y={-91} textAnchor="end" fontFamily={SKETCH} fontWeight={900} fontSize={23} fill={INK}>123</text>
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-26 + (i % 3) * 19.5} y={-74 + Math.floor(i / 3) * 19} width={13} height={12} rx={3} fill={i % 3 === 2 ? "#ef7d3c" : "#5d6675"} />)}
  </g>
);

/** What he really came on, from the side, its wheels on (x, y): rust, a cobweb, a chain that hangs, a flat front tyre.
 * `turn`: its back wheel still turns (degrees). */
const Bike: React.FC<{ x: number; y: number; s?: number; turn?: number }> = ({ x, y, s = 1, turn = 0 }) => {
  const rust = "#a8552b";
  const tube = (path: string, wide = 13) => <><path d={path} stroke={INK} strokeWidth={wide + 12} strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d={path} stroke={rust} strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" fill="none" /></>;
  const wheel = (cx: number, flat: boolean) => {
    const ry = flat ? 54 : 74;
    return (
      <g transform={`translate(${cx} ${-ry})`}>
        {flat ? <ellipse cx={0} cy={ry - 7} rx={84} ry={15} fill="#3a3d49" stroke={INK} strokeWidth={7} /> : null}
        <ellipse rx={74} ry={ry} fill="none" stroke={INK} strokeWidth={24} /><ellipse rx={74} ry={ry} fill="none" stroke="#3a3d49" strokeWidth={12} />
        {[0, 30, 60, 90, 120, 150].map((a) => {
          const [c, n] = [Math.cos(((a + (flat ? 0 : turn)) * Math.PI) / 180) * 62, Math.sin(((a + (flat ? 0 : turn)) * Math.PI) / 180) * (ry - 12)];
          return <path key={a} d={`M ${-c} ${-n} L ${c} ${n}`} stroke="#9aa6b5" strokeWidth={3} />;
        })}
        <circle r={11} fill="#9aa6b5" stroke={INK} strokeWidth={5} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-3)`}>
      <ellipse cx={0} cy={4} rx={230} ry={16} fill="rgba(20,12,30,.26)" />
      {wheel(-128, false)}{wheel(128, true)}
      <path d="M -128 -66 Q -70 -18 -18 -62" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {tube("M -128 -74 L -44 -196 L 84 -204 L -14 -78 Z")}{tube("M -44 -196 L -14 -78")}{tube("M 84 -204 L 128 -62")}
      {tube("M 84 -204 L 76 -248 L 110 -264", 10)}{tube("M -44 -196 L -52 -228", 9)}
      <path d="M 104 -264 L 134 -264" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M -94 -234 Q -52 -254 -12 -232 Q -52 -216 -94 -234 Z" fill="#33261c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={-14} cy={-78} r={20} fill="#9aa6b5" stroke={INK} strokeWidth={6} />
      <path d="M -14 -78 L 14 -44" stroke={INK} strokeWidth={10} strokeLinecap="round" /><rect x={2} y={-49} width={32} height={11} rx={4} fill={INK} />
      {([[-84, -138], [28, -201], [14, -124], [104, -140], [-30, -160]] as Pt[]).map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={6.5} fill="#6e3414" />)}
      <path d="M -38 -190 L 62 -197 M -32 -170 Q 12 -160 50 -184 M -26 -150 Q 6 -140 34 -166 M 12 -198 L -22 -118 M 42 -198 L -6 -98" stroke="#fff" strokeWidth={2.5} fill="none" opacity={0.85} />
    </g>
  );
};

/** A sparrow, its feet at (0, 0), looking right: `peck` 0 to 1, its beak down; `flap`: it flies. */
const Sparrow: React.FC<{ t: number; peck?: number; flap?: boolean }> = ({ t, peck = 0, flap }) => {
  const beat = Math.sin(t * 38);
  return (
    <g>
      {flap ? null : <path d="M -6 0 L -6 -14 M 8 0 L 8 -14" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      <g transform={`translate(0 -14) rotate(${peck * 42})`}>
        <path d="M -28 -24 L -64 -38 L -58 -12 Z" fill="#8a5a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={0} cy={-22} rx={36} ry={25} fill="#b9865a" stroke={INK} strokeWidth={7} />
        <ellipse cx={5} cy={-13} rx={22} ry={12} fill="#f1e2c6" />
        {flap ? <path d={`M -14 -32 Q -30 ${-78 + beat * 34} 8 ${-70 + beat * 40} Q 14 -46 12 -30 Z`} fill="#8a5a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          : <path d="M -20 -32 Q 0 -46 20 -26 Q 2 -10 -20 -32 Z" fill="#8a5a3c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
        <g transform="translate(30 -42)">
          <circle r={21} fill="#b9865a" stroke={INK} strokeWidth={7} />
          <path d="M -15 -12 Q 0 -27 15 -12 Q 0 -17 -15 -12 Z" fill="#8a5a3c" />
          <path d="M 18 -5 L 40 3 L 18 10 Z" fill={YELLOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={6} cy={-3} r={4.5} fill={INK} />
        </g>
      </g>
    </g>
  );
};

/** The sky a shot climbs into over the street: its blue, and clouds that go by (`pan`: how far the shot has climbed). */
const HighSky: React.FC<{ pan: number; t: number }> = ({ pan, t }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#6fc3f7" />
    {([[180, -420, 1.1], [860, -760, 0.9], [400, -1180, 1.25], [900, -1500, 1], [140, -1820, 0.9]] as [number, number, number][]).map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x + Math.sin(t * 0.3 + i) * 14} ${y + pan}) scale(${s})`} fill="#fff" opacity={0.92}>
        <ellipse cx={0} cy={0} rx={150} ry={40} /><ellipse cx={-50} cy={-30} rx={74} ry={40} /><ellipse cx={46} cy={-24} rx={62} ry={34} />
      </g>
    ))}
  </g>
);

/** الجار and his car, in the street's shot: he polishes it (`rub`), or stops, the cloth in his hand. */
const Polisher: React.FC<{ t: number; face: FaceSpec; pose?: Pose; rub?: boolean; cloth?: boolean }> = ({ t, face, pose, rub, cloth = true }) => (
  <>
    <Car x={CAR_AT - M_VIEW.street} y={F + 24} t={t} shine={1} />
    <Hany x={MJ_AT} y={M_FEET} flip pose={pose ?? (rub ? P([-20, 14], [78 + Math.sin(t * 11) * 9, 16], [-10, 4], [12, -4], 6, 2) : POSES.stand)} face={face} look={JAR} t={t}
      right={cloth ? <rect x={-24} y={-18} width={50} height={40} rx={10} fill={YELLOW} stroke={INK} strokeWidth={7} transform="rotate(14)" /> : null} />
  </>
);
/** One more notch: his size from the second `a` of `u` (it overshoots, and settles). */
const notch = (u: number, a: number, n: number) => lerp(SWELL[n - 1], SWELL[n], pop(u, a, 0.45));
/** The strokes at his two sides while he swells. */
const Swells: React.FC<{ x: number; y: number; k: number; lift?: number; s?: number }> = ({ x, y, k, lift = 0, s = 1 }) => {
  const j = jacket(k, lift);
  return <>{[-28, 152].map((from) => <Marks key={from} x={x} y={y + j.mid * s} r={(j.w + 34) * s} n={3} from={from} span={56} />)}</>;
};
const M_TITLE = <SketchTitle x={580} y={420} lines={[{ text: "منفوخ", size: 126 }, { text: "على الفاضي!!", band: true, size: 112 }]} />;
/** The glass that waits in front of the empty chair, and الحاج's own. */
const TeaFor: React.FC<{ t: number; seat?: boolean }> = ({ t, seat = true }) => (
  <>
    {seat ? <g transform={`translate(${BX} ${GLASS_Y})`}><Cup t={t} tint={1} /></g> : null}
    <g transform={`translate(${G_CUP[0]} ${G_CUP[1]})`}><Cup t={t + 1} tint={1} /></g>
  </>
);
/** The last shot settles 130 lower in its first half second, so that the three lines of the call clear their heads. */
const lower = (u: number): [number, number, number] => [1, 540, 960 - 130 * ease(u, 0, 0.5)];
/** Where الحاج's hand is, in his own measure, for a point of the picture. */
const gHand = ([px, py]: Pt): Pt => [(px - GX) / 0.95, (py - STANDS) / 0.95];

const MANFUKH_SCENES: Record<string, Scene> = {
  // He walks into the street as on parade. Its one inhabitant goes on polishing his car.
  strut: { set: "street", back: street(M_VIEW.street), draw: (u, t, at, _cover, _film, talk) => {
    const k = Math.max(0, Math.min(1, u / 0.9));
    const asks = at(0) > -0.1;                                              // « إنتو عارفين أنا مين؟ »
    const no = at(1) > -0.1;                                                // « لأ. »
    const j = jacket(0);
    const pose: Pose = k < 1 ? { ...walking(u * 1.3, 44), armL: akimbo(0).armL, armR: akimbo(0).armR, head: -10 }
      : no ? puffed(0, null, null) : asks ? puffed(0, [-56, j.mid + 30], [30, -322], { head: -12 }) : akimbo(0, { head: -10 });
    return (
      <>
        <Polisher t={t} rub face={no ? look(DEADPAN, at(1) < 0.6 ? -0.9 : -0.2, 0.1, talk("jar")) : look(FACES.joy, -0.4, 0.3)} />
        <Manfukh x={lerp(176, M_AT, k)} y={M_FEET} pose={pose} face={no ? MF.fell : look(asks ? MF.grand : MF.smug, 0, 0, talk("manfukh"))} t={t} />
        {at(0) < -0.12 ? M_TITLE : null}
      </>
    );
  } },
  // He takes it badly: one notch.
  puff: { set: "street", back: street(M_VIEW.street), draw: (u, t) => {
    const k = notch(u, 0.3, 1);
    return (
      <>
        <Polisher t={t} rub face={look(FACES.joy, -0.4, 0.3)} />
        <Manfukh x={M_AT} y={M_FEET} k={k} pose={u < 0.3 ? puffed(0, null, null) : akimbo(k, { head: -6 })} face={u < 0.3 ? MF.fell : MF.hurt} t={t} />
        {u > 0.3 && u < 0.8 ? <Swells x={M_AT} y={M_FEET} k={k} /> : null}
      </>
    );
  } },
  // An important call: on a pocket calculator, the latest model.
  call: { set: "street", back: street(M_VIEW.street, (_u, _t, at) => ({ zoom: at(2) > -0.12 && at(3) < -0.12 ? EAR : undefined })), draw: (_u, t, at, _cover, _film, talk) => {
    const close = at(2) > -0.12 && at(3) < -0.12;                           // « دي آلة حاسبة. »: the thing at his ear
    const model = at(3) > -0.12;                                            // « أحدث موديل! »
    const k = model ? notch(at(3), 0.45, 2) : SWELL[1];
    const j = jacket(k);
    const up = ease(at(1), -0.25, 0.05);                                    // « مكالمة مهمة! »: to his ear
    const hand: Pt = [lerp(j.halfAt(j.mid + 30) - 8, 178, up), lerp(j.mid + 30, j.head[1] + 30, up)];
    const wait = at(1) < 0.45;                                              // a finger up: wait
    const side = j.mid + lerp(30, 70, k);
    return (
      <g transform={zoomed(close ? EAR : undefined)}>
        <Polisher t={t} rub={at(2) < -0.12} face={at(2) < -0.12 ? look(FACES.joy, -0.4, 0.3) : look(model ? JF.fedup : DEADPAN, -0.9, 0, talk("jar"))} />
        <Manfukh x={M_AT} y={M_FEET} k={k} pose={puffed(k, wait ? [-(j.w + 130), j.head[1] - 10] : [-(j.halfAt(side) - 8), side], hand, { head: model ? -12 : close ? 0 : -4 })} t={t}
          face={model ? look(MF.grin, 0, 0, talk("manfukh")) : close ? MF.smug : look(MF.grand, 0, 0, talk("manfukh"))} left={wait ? FINGER : null} right={<g transform="rotate(6)"><Calc /></g>} />
        {model && at(3) > 0.45 && at(3) < 0.95 ? <Swells x={M_AT} y={M_FEET} k={k} /> : null}
      </g>
    );
  } },
  // The car? He has three of them.
  car: { set: "street", back: street(M_VIEW.street), draw: (_u, t, at, _cover, _film, talk) => {
    const k = SWELL[2];
    const j = jacket(k);
    const three = at(1) > -0.05;                                            // « عندي منها تلاتة! »
    const side = j.mid + lerp(30, 70, k);
    return (
      <>
        <Polisher t={t} face={look(three && at(1) > 0.35 ? RAISED : JF.wary, -0.85, 0)} />
        <Manfukh x={M_AT} y={M_FEET} k={k} pose={puffed(k, [-(j.halfAt(side) - 8), side], three ? [j.w + 130, j.head[1] + 60] : [j.halfAt(side) - 8, side], { head: three ? -6 : -18 })}
          face={look(three ? MF.grin : MF.smug, 0, 0, talk("manfukh"))} t={t} />
        {three ? null : <Marks x={M_AT + 150} y={M_FEET + j.head[1] + 40} r={60} n={3} from={-30} span={50} />}
        {three ? (
          <Pop x={580} y={830} k={pop(at(1), 0.05, 0.3)}>
            <text x={580} y={900} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={210} fill={YELLOW} stroke={INK} strokeWidth={30} strokeLinejoin="round" paintOrder="stroke">×3</text>
          </Pop>
        ) : null}
      </>
    );
  } },
  // What he came on leans against the oven's shutter. He calls it sport, and swells.
  bike: { set: "street", back: (_frame, _u, t, at) => (at(1) < -0.12 ? <Street x0={M_VIEW.bike} t={t} shut={{ y: 1 }} zoom={BIKE_ZOOM} /> : <Street x0={M_VIEW.street} t={t} />), draw: (u, t, at, _cover, _film, talk) => {
    if (at(1) < -0.12) {                                                    // « أمال جاي بعجلة ليه؟ »: the bike alone
      return (
        <g transform={zoomed(BIKE_ZOOM)}>
          <Bike x={BIKE_ZOOM[1]} y={KERB - 12} turn={-300 * (1 - Math.exp(-Math.max(0, u) * 1.2))} />
          <g transform={`translate(${BIKE_ZOOM[1] + 150 + Math.sin(t * 5) * 22} ${930 + Math.cos(t * 7) * 16})`}>
            <ellipse cx={0} cy={0} rx={9} ry={7} fill={INK} /><ellipse cx={-7} cy={-9} rx={9} ry={5} fill="#fff" opacity={0.85} /><ellipse cx={7} cy={-9} rx={9} ry={5} fill="#fff" opacity={0.85} />
          </g>
        </g>
      );
    }
    const sport = at(2) > -0.08;                                            // « رياضة! »
    const k = sport ? notch(at(2), 0.3, 3) : SWELL[2];
    const j = jacket(k);
    const flex = ease(at(2), -0.08, 0.2);
    const side = j.mid + lerp(30, 70, k);
    const fist = (s: -1 | 1): Pt => [lerp(s * (j.halfAt(side) - 8), s * (j.w + 96), flex), lerp(side, j.head[1] + 20, flex)];
    return (
      <>
        <Polisher t={t} pose={sport ? undefined : P([-20, 14], [104, -6], [-10, 4], [12, -4], 8, 2)} face={look(sport ? DEADPAN : JF.wary, -0.85, sport ? 0 : -0.1)} />
        <Manfukh x={M_AT} y={M_FEET} k={k} pose={puffed(k, fist(-1), fist(1), { head: sport ? -10 : 6 })} face={sport ? look(MF.grin, 0, 0, talk("manfukh")) : look(MF.caught, 0, 0, talk("manfukh"))} t={t} />
        {sport && at(2) > 0.3 && at(2) < 0.8 ? <Swells x={M_AT} y={M_FEET} k={k} /> : null}
      </>
    );
  } },
  // His shoes are on the wrong feet. He is never wrong: it is the fashion. His feet leave the ground.
  shoes: { set: "street", back: street(M_VIEW.street, (_u, _t, at) => ({ zoom: at(1) > -0.1 && at(2) < -0.15 ? FEET_ZOOM : undefined })), draw: (_u, t, at, _cover, _film, talk) => {
    const close = at(1) > -0.1 && at(2) < -0.15;                            // « الجزمة شمال في يمين. »
    const never = at(2) > -0.15;                                            // « أنا عمري ما بغلط! »
    const fashion = at(3) > -0.08;                                          // « دي الموضة! »
    const k = fashion ? notch(at(3), 0.3, 4) : SWELL[3];
    const lift = fashion ? 70 * ease(at(3), 0.35, 0.8) + (at(3) > 0.8 ? Math.sin(t * 3) * 6 : 0) : 0;
    const j = jacket(k, lift);
    const side = j.mid + lerp(30, 70, k);
    const dangle = Math.sin(t * 6) * 6 * Math.min(1, lift / 60);
    return (
      <g transform={zoomed(close ? FEET_ZOOM : undefined)}>
        <Polisher t={t} cloth={!close} pose={never ? undefined : P([-20, 14], [58, 0], [-10, 4], [12, -4], 10, 8)} face={never ? look(fashion && at(3) > 0.5 ? RAISED : DEADPAN, -0.85, fashion ? -0.3 : 0) : look(JF.wary, -0.7, 0.8, talk("jar"))} />
        <Manfukh x={M_AT} y={M_FEET} k={k} t={t}
          pose={{ ...puffed(k, [-(j.halfAt(side) - 8), side], never && !fashion ? [j.w + 120, j.head[1] - 10] : fashion ? null : [j.halfAt(side) - 8, side], { lift, head: never ? -10 : 10 }), legL: [-8 - dangle, 2 + lift * 0.1], legR: [8 + dangle, -2 - lift * 0.1] }}
          face={never ? look(fashion ? MF.grin : MF.loud, 0, 0, talk("manfukh")) : MF.fell} right={never && !fashion ? FINGER : null} />
        {close ? (
          <>
            <LongArm from={[M_AT + 196, M_FEET - 124]} to={[M_AT + 122, M_FEET - 66]} sleeve={JAR.shirt} />
            <g transform={`translate(${M_AT + 122} ${M_FEET - 66}) rotate(-128) scale(${B_S})`}>{FINGER}</g>
            <Pop x={M_AT} y={M_FEET - 80} k={pop(at(1), 0.25, 0.3)}>
              <g transform={`translate(${M_AT} ${M_FEET})`}>
                {[INK, YELLOW].map((colour, i) => (                           // one for the other: an arrow from shoe to shoe
                  <g key={colour} stroke={colour} fill={colour} strokeWidth={i ? 8 : 17} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M -66 -52 Q 0 -128 66 -52" fill="none" />
                    <path d="M -79 -37 L -76 -61 L -56 -43 Z" /><path d="M 79 -37 L 76 -61 L 56 -43 Z" />
                  </g>
                ))}
              </g>
            </Pop>
          </>
        ) : null}
        {fashion && at(3) > 0.3 && at(3) < 0.8 ? <Swells x={M_AT} y={M_FEET} k={k} lift={lift} /> : null}
      </g>
    );
  } },
  // الحاج, from his chair: a glass of tea waits, in front of an empty chair. He does not sit with just anyone.
  invite: { set: "street", back: (_frame, _u, t, at) => (at(2) < -0.12 ? <Street x0={B_VIEW} t={t} zoom={SEAT_ZOOM} /> : <Street x0={M_VIEW.street} t={t} />), draw: (_u, t, at, _cover, _film, talk) => {
    if (at(2) < -0.12) {
      const show = ease(at(1), -0.2, 0.15);                                 // « اشرب شاي معانا. »
      return (
        <AtTable zoom={SEAT_ZOOM} b={null}
          g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.7, 0, talk("hagg"))} t={t} offer={1} to={gHand([lerp(G_CUP[0], BX + 130, show), lerp(T_FAR - 6, T_FAR - 60, show)])} holding={null} />}
          on={<>
            <TeaFor t={t} />
            {at(1) > 0.1 && at(1) < 0.7 ? <Marks x={BX} y={GLASS_Y - 70} r={70} n={5} from={-160} span={140} /> : null}
          </>}
        />
      );
    }
    const never = at(3) > -0.08;                                            // « أنا ما بقعدش مع أي حد! »
    const k = never ? lerp(SWELL[4], SWELL[5], pop(at(3), 0.5, 0.45)) : SWELL[4];
    const lift = lerp(70, 90, never ? ease(at(3), 0.5, 0.9) : 0) + Math.sin(t * 3) * 6;
    const j = jacket(k, lift);
    const dangle = Math.sin(t * 6) * 6;
    return (
      <>
        <Polisher t={t} face={look(never ? RAISED : JF.wary, -0.85, -0.35)} />
        <Manfukh x={M_AT} y={M_FEET} k={k} t={t}
          pose={{ ...puffed(k, null, never ? null : [j.w * 0.3, j.top + j.h * 0.36], { lift, head: never ? -16 : 0 }), legL: [-8 - dangle, 9], legR: [8 + dangle, -9] }}
          face={look(never ? MF.loud : MF.grand, 0, 0, talk("manfukh"))} />
        {never && at(3) > 0.5 && at(3) < 1.0 ? <Swells x={M_AT} y={M_FEET} k={k} lift={lift} /> : null}
      </>
    );
  } },
  // All at once he is round as a balloon, and he rises: the awning, the windows, the roofs. (The cover: over the roofs.)
  rise: { set: "street", back: (_frame, u, t, at) => {
    const pan = at(0) === at(1) ? 1570 : 1000 * ease(u, 0.6, 2.2);
    return <><HighSky pan={pan} t={t} /><Street x0={M_VIEW.street} t={t} zoom={[1, 540, 960 - pan]} /></>;
  }, draw: (u, t, at) => {
    const frozen = at(0) === at(1);                                         // the cover's still
    const up = frozen ? 1 : ease(u, 0.6, 2.2);
    const pan = frozen ? 1570 : 1000 * up;
    const big = frozen ? 1 : pop(u, 0.08, 0.5);
    const k = lerp(SWELL[5], 1, big);
    const s = frozen ? 0.9 : lerp(1, 0.84, ease(u, 0.08, 0.6));
    const cx = frozen ? 540 : lerp(M_AT, 340, up) + Math.sin(u * 2.4) * 10 * up;
    const cy = frozen ? 1136 : lerp(lerp(M_FEET + jacket(SWELL[5], 90).mid, 900, ease(u, 0.08, 0.6)), 820, up);
    const j = jacket(k);
    const wig = Math.sin(t * 9) * 8;
    return (
      <>
        <g transform={`translate(0 ${pan})`}>
          <Polisher t={t} pose={{ ...POSES.stand, head: -14 }} face={look({ eyes: "bulge", brows: "up", mouth: "gasp" }, -0.6, -0.9)} />
        </g>
        <Manfukh x={cx} y={cy - s * j.mid} s={s} k={k} shadow={false} t={t} pose={P([-96 + wig, -10], [96 - wig, 10], [-16 - wig * 0.6, 8], [16 + wig * 0.6, -8], 0, -6)}
          face={!frozen && u < 0.55 ? MF.strain : MF.grin} />
        {!frozen && u > 0.08 && u < 0.6 ? <Swells x={cx} y={cy - s * j.mid} k={k} s={s} /> : null}
        {frozen ? (
          <>
            <g transform="translate(906 850) scale(-1.5 1.5)"><Sparrow t={t} flap /></g>
            <SketchTitle x={560} y={428} lines={[{ text: "منفوخ", size: 132 }, { text: "على الفاضي!!", band: true, size: 116 }]} />
          </>
        ) : null}
      </>
    );
  } },
  // Small in the sky, over the whole street.
  above: { set: "street", back: (_frame, _u, t) => <><HighSky pan={1620} t={t} /><Street x0={M_VIEW.street} t={t} zoom={SKY_SHOT} /></>, draw: (u, t, at, _cover, _film, talk) => {
    const j = jacket(1);
    const [cx, cy] = [560 + Math.sin(u * 1.7) * 16, 820 + Math.sin(u * 2.3) * 10];
    return (
      <>
        <Manfukh x={cx} y={cy - 0.42 * j.mid} s={0.42} k={1} shadow={false} t={t} pose={P([-150, -16], [150, 16], [-16, 8], [16, -8], 0, -8)} face={look(MF.grin, 0, 0, talk("manfukh"))} />
        {at(0) > 0 && at(0) < 0.7 ? <Marks x={cx} y={cy - 150} r={150} n={5} from={-150} span={120} /> : null}
      </>
    );
  } },
  // Down there, الحاج watches him go, and stirs his tea.
  below: { set: "street", back: street(B_VIEW, () => ({ zoom: G_ZOOM })), draw: (_u, t, _at, _cover, _film, talk) => (
    <AtTable zoom={G_ZOOM} b={null}
      g={<Hagg x={GX} y={STANDS} face={look({ eyes: "open", brows: "up", mouth: "smile" }, -0.5, -0.9, talk("hagg"))} t={t} offer={1} to={gHand([G_CUP[0] + Math.cos(t * 7) * 8, GLASS_Y - 142 + Math.sin(t * 7) * 3])}
        holding={<g><path d="M 0 0 L 3 72" stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M 0 0 L 3 72" stroke="#c9ced8" strokeWidth={4.5} strokeLinecap="round" /></g>} />}
      on={<TeaFor t={t} />}
    />
  ) },
  // A sparrow on his head, then on his shoulder: one peck. He empties, all over the sky, and comes down into the bin.
  sparrow: { set: "street", back: (_frame, u, t) => (u < 0.8 ? <HighSky pan={1900} t={t} />
    : u < 1.95 ? <><HighSky pan={1620} t={t} /><Street x0={M_VIEW.street} t={t} zoom={SKY_SHOT} /></>
      : <Street x0={M_VIEW.bin} t={t} zoom={BIN_ZOOM} lid={u < 2.3 ? 0 : ease(u, 2.3, 2.38)} />), draw: (u, t) => {
    const j = jacket(1);
    if (u < 0.8) {                                                          // close: the sparrow lands, hops, pecks
      const s = 0.78;
      const [cx, cy] = [540, 1010 + Math.sin(u * 2.3) * 8];
      const crown: Pt = [cx + 14, cy + s * (j.head[1] - j.mid) - s * 0.88 * 262];
      const perch: Pt = [cx + s * 196, cy - s * 158];
      const land = Math.max(0, Math.min(1, (u - 0.02) / 0.3));
      const hop = ease(u, 0.44, 0.56);
      const from: Pt = [lerp(1150, crown[0], land), lerp(380, crown[1], land) - Math.sin(land * Math.PI) * 60];
      const bird: Pt = [lerp(from[0], perch[0], hop), lerp(from[1], perch[1], hop) - Math.sin(hop * Math.PI) * 50];
      const peck = Math.sin(Math.max(0, Math.min(1, (u - 0.6) / 0.16)) * Math.PI);
      const burst = u > 0.68;
      return (
        <>
          <Manfukh x={cx} y={cy - s * j.mid} s={s} k={burst ? 1 - 0.12 * ease(u, 0.68, 0.8) : 1} shadow={false} t={t} askew={burst} pose={P([-96, -10], [96, 10], [-16, 8], [16, -8], 0, burst ? 6 : u > 0.32 ? -4 : -8)}
            face={burst ? MF.burst : u > 0.32 ? MF.hurt : MF.grin} />
          <g transform={`translate(${bird[0]} ${bird[1]}) scale(-1.5 1.5)`}><Sparrow t={t} flap={land < 1 || (hop > 0 && hop < 1)} peck={peck} /></g>
          {burst ? <Marks x={perch[0] - 46} y={perch[1] + 34} r={44} n={7} from={-200} span={280} /> : null}
        </>
      );
    }
    if (u < 1.95) {                                                         // wide: he empties, here and there
      const way: [number, number, number][] = [[0.8, 560, 820], [1.0, 930, 440], [1.22, 150, 640], [1.45, 900, 1000], [1.68, 220, 1200], [1.95, 640, 2040]];
      const [x, y] = along(u, way);
      const [px, py] = along(u - 0.03, way);
      const k = lerp(0.88, 0.1, ease(u, 0.8, 1.85));
      const jj = jacket(k);
      return (
        <>
          {Array.from({ length: 7 }, (_, i) => {
            const [qx, qy] = along(u - 0.05 * (i + 1), way);
            return u - 0.05 * (i + 1) < 0.8 ? null : <circle key={i} cx={qx} cy={qy} r={12 + i * 5} fill="#fff" stroke={INK} strokeWidth={4} opacity={0.85 - i * 0.11} />;
          })}
          <Manfukh x={x} y={y - 0.42 * jj.mid} s={0.42} k={k} shadow={false} t={t} askew spin={(Math.atan2(y - py, x - px) * 180) / Math.PI + 90} pose={P([-150, -16], [150, 16], [-24, 14], [24, -14])} face={MF.panic} />
          <g transform={`translate(${along(u, [[0.8, 650, 770], [1.02, 540, 350]])[0] + Math.sin(t * 3) * 8} ${along(u, [[0.8, 650, 770], [1.02, 540, 350]])[1] + Math.sin(t * 5) * 10}) scale(1.3)`}><Sparrow t={t} flap /></g>
        </>
      );
    }
    const [bx, rim] = [BIN_AT - M_VIEW.bin, KERB - 26 - 128];                // the bin: he drops in, the lid falls back on
    const fall = Math.max(0, Math.min(1, (u - 1.95) / 0.24));
    return (
      <g transform={zoomed(BIN_ZOOM)}>
        <clipPath id="nas-drop"><rect x={bx - 500} y={rim - 1200} width={1000} height={1200} /><ellipse cx={bx} cy={rim} rx={50} ry={13} /></clipPath>
        {fall < 1 ? <g clipPath="url(#nas-drop)"><Manfukh x={bx} y={lerp(rim - 560, rim + 110, fall * fall)} s={0.3} k={0.08} shadow={false} t={t} askew spin={u * 1100} pose={POSES.cheer} face={MF.panic} /></g> : null}
        {u > 2.19 && u < 2.5 ? <Marks x={bx} y={rim - 20} r={84} n={5} from={-150} span={120} /> : null}
      </g>
    );
  } },
  // The lid goes up: he is small, his glasses askew. And الحاج pulls out the chair.
  bin: { set: "street", back: (_frame, _u, t, at) => (at(1) < -0.12 ? <Street x0={M_VIEW.bin} t={t} zoom={BIN_ZOOM} lid={null} /> : <Street x0={B_VIEW} t={t} zoom={SEAT_ZOOM} />), draw: (u, t, at, _cover, _film, talk) => {
    if (at(1) < -0.12) {
      const [bx, rim] = [BIN_AT - M_VIEW.bin, KERB - 26 - 128];
      const up = pop(u, 0.2, 0.35);
      const head = rim - 40 * Math.min(1.15, up) + 90 * (1 - Math.min(1, up));
      return (
        <g transform={zoomed(BIN_ZOOM)}>
          <clipPath id="nas-in"><rect x={bx - 400} y={rim - 1000} width={800} height={1000} /><ellipse cx={bx} cy={rim} rx={50} ry={13} /></clipPath>
          <g clipPath="url(#nas-in)"><g transform={`translate(${bx} ${head}) scale(0.36)`}><MHead face={look(MF.small, 0.7, -0.2, talk("manfukh"))} t={t} askew /></g></g>
          <g transform={`translate(${bx + 6} ${head - 96}) rotate(9)`}><BinLid /></g>
        </g>
      );
    }
    const seat = BX + 60 * ease(at(1), 0.0, 0.45);                          // « اتفضل. »
    return (
      <AtTable zoom={SEAT_ZOOM} b={null} seat={seat}
        g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.7, 0, talk("hagg"))} t={t} offer={1} to={gHand([seat + 100, T_FAR - 270])} holding={null} />}
        on={<TeaFor t={t} />}
      />
    );
  } },
  // The verse, and after it: he sits with them, at his own size, his dark glasses on the table.
  sits: { set: "street", back: street(B_VIEW), draw: (u, t, at) => {
    const sip = Math.sin(Math.max(0, Math.min(1, (at(0) - 0.5) / 1.6)) * Math.PI);          // « اللي بيتكبّر على الحق وعلى الناس… »
    const cup: Pt = [lerp(612, 588, sip), lerp(1104, 1010, sip)];
    return (
      <AtTable
        j={<Hany x={JX} y={SITS} s={B_S} half pose={sat()} look={JAR} t={t} face={look(SERENE, 0.8, 0.2)} />}
        g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0.2)} t={t} sip={Math.max(0, Math.sin(u * 0.8 - 1)) ** 2 * 0.9} />}
        b={<Manfukh x={BX} y={SITS} s={B_S} half t={t} pose={holds([-70, -200], bSat(cup))} face={sip > 0.6 ? { eyes: "closed", brows: "none", mouth: "smile" } : look(MF.plain, at(1) > 0 ? 0.7 : 0, 0.1)}
          right={<g transform={`translate(0 -6) rotate(${-26 * sip})`}><Cup t={t} tint={1} s={2.1} steam={sip < 0.3} /></g>} />}
        on={<>
          <g transform={`translate(${J_CUP[0] - 60} ${J_CUP[1]})`}><Cup t={t} tint={1} /></g>
          <g transform="translate(446 1256) scale(0.6 0.34)"><Shades /></g>
        </>}
      />
    );
  } },
  // The sparrow comes down on the table. He holds out a crumb to it. (The shot settles lower: the call has three lines.)
  end: { set: "street", back: street(B_VIEW, (u) => ({ zoom: lower(u) })), draw: (u, t, at) => {
    const land = Math.max(0, Math.min(1, (u - 0.1) / 0.5));
    const bird: Pt = [lerp(1170, 722, land), lerp(1110, 1240, land) - Math.sin(land * Math.PI) * 50];      // its beak at his hand
    const give = ease(u, 0.7, 1.15);
    const hand: Pt = [lerp(560, 604, give), lerp(1110, 1200, give)];
    const peck = u > 1.4 ? Math.max(0, Math.sin((u - 1.4) * 6)) ** 4 : 0;
    return (
      <>
        <defs><linearGradient id="nas-call-5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1226" stopOpacity={0} /><stop offset="0.3" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="0.72" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="1" stopColor="#1b1226" stopOpacity={0} /></linearGradient></defs>
        <rect x={0} y={330} width={W} height={430} fill="url(#nas-call-5)" opacity={ease(at(0), -0.15, 0.25)} />
        <AtTable zoom={lower(u)}
          j={<Hany x={JX} y={SITS} s={B_S} half pose={holds([-60, -200], jSat([322, 1096]))} look={JAR} t={t} face={look(FACES.joy, 0.8, 0.3)} right={<g transform="translate(0 -6)"><Cup t={t} tint={1} s={2.1} /></g>} />}
          g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0.3)} t={t} sip={0.25} />}
          b={<Manfukh x={BX} y={SITS} s={B_S} half t={t} pose={holds([-70, -200], bSat(hand))} face={look(land < 1 ? MF.plain : FACES.joy, 0.6, land < 1 ? -0.5 : 0.7)} />}
          on={<>
            <g transform="translate(446 1256) scale(0.6 0.34)"><Shades /></g>
            <g transform="translate(404 1226)"><Cup t={t} tint={1} /></g>
            <HandOver feet={[BX, SITS]} side={1} to={hand}><circle cx={20} cy={-4} r={7} fill="#e8c58a" stroke={INK} strokeWidth={4} /></HandOver>
            <g transform={`translate(${bird[0]} ${bird[1]}) scale(-1.5 1.5)`}><Sparrow t={t} flap={land < 1} peck={peck} /></g>
          </>}
        />
      </>
    );
  } },
};

// --------------------------------------------------------------------------------------------------------- « في السكة »
// Episode 3, « جاي حالًا!! » (docs/scripts/nas-2-5.md): the one who is always « on his way ». The sketch cuts between the
// café, where the neighbour waits in front of two glasses, and his friend's home: his bed, his shower, his sofa. The
// next day the roles are swapped, and he is the one who shouts « liar ». The table is the café's, as in episode 4.

const MOP = "#5a3d2b";
/** His hair, as the pillow left it. */
const MOP_HAIR = <path d="M -164 -62 Q -216 -116 -158 -150 Q -188 -228 -98 -204 Q -78 -270 -8 -216 Q 52 -274 96 -206 Q 182 -234 156 -152 Q 216 -122 164 -62 Q 120 -138 0 -134 Q -120 -138 -164 -62 Z" fill={MOP} stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
/** اللي «في السكة», at home: hair that has not seen a comb, blue pyjamas (their stripes: `PJ`, over the shirt). */
const GAYY: Look = { shirt: "#8fc7f2", shorts: "#8fc7f2", shoes: "#fff8ec", hair: "none", long: true, over: MOP_HAIR };
/** The same, a hair dryer blowing from his left (our right). */
const GAYY_WIND = (t: number): Look => ({ ...GAYY, over: <g transform={`skewX(${17 + Math.sin(t * 34) * 3})`}>{MOP_HAIR}</g> });
/** Out at last: combed, a parting, a clean shirt. */
const GAYY_OUT: Look = {
  shirt: "#3b6fd1", shorts: "#c9b28a", shoes: "#2f2a2a", hair: "none", long: true,
  over: (
    <g>
      <path d="M -160 -66 Q -172 -210 0 -214 Q 172 -210 160 -66 Q 132 -150 -36 -152 Q -122 -146 -160 -66 Z" fill={MOP} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -50 -152 Q -28 -196 22 -210" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 60 -186 Q 106 -170 128 -128" stroke="#8a6a52" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  ),
};
const PJ = (
  <g>
    {[-40, -14, 14, 40].map((x) => <path key={x} d={`M ${x} -384 L ${x} -194`} stroke="#fff" strokeWidth={9} opacity={0.7} />)}
    {[-340, -290, -240].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#fff" stroke={INK} strokeWidth={3} />)}
  </g>
);
const TF = {
  /** Asleep, and answering. */
  dozing: { eyes: "closed", brows: "none", mouth: "smile" },
  soap: { eyes: "squint", brows: "up", mouth: "smile" },
  easy: { eyes: "half", brows: "none", mouth: "smile" },
  caught: { eyes: "open", brows: "worried", mouth: "wobble", sweat: 1 },
  pose: { eyes: "happy", brows: "up", mouth: "grin" },
  waiting: { eyes: "half", brows: "angry", mouth: "flat" },
  outraged: { eyes: "bulge", brows: "angry", mouth: "shout" },
} satisfies Record<string, FaceSpec>;
/** The neighbour, his beard as long as his wait (`k`: 0 none, 1 down to the table). */
const bearded = (k: number): Look => {
  if (k <= 0.02) return JAR;
  const tip = lerp(176, 470, k);
  return { ...JAR, under: (
    <g>
      <path d={`M -134 60 Q -116 ${tip * 0.74} 0 ${tip} Q 116 ${tip * 0.74} 134 60 Z`} fill="#33261c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {[-50, 0, 50].map((x) => <path key={x} d={`M ${x} 160 Q ${x * 0.8} ${lerp(160, tip, 0.5)} ${x * 0.3} ${tip - 36}`} stroke="#5a4636" strokeWidth={6} fill="none" strokeLinecap="round" />)}
    </g>
  ) };
};

/** Where the two glasses wait: the neighbour's, and the one in front of the empty chair. */
const [W_CUP, T_CUP]: Pt[] = [[338, GLASS_Y], [BX + 8, GLASS_Y]];
/** A hand that shows a watch in front of the chest; a hand that holds a phone to the ear (the figure's measure). */
const [WRIST, T_EAR, T_EAR_L]: Pt[] = [[-8, -312], [178, -516], [-178, -516]];
/** The neighbour's head when he sits at the table (the picture's measure), and its radius. */
const J_HEAD: Pt = [JX, SITS - 534 * B_S];
const HEAD_R = 148 * B_S;
const T_WALL = "#d5e8dc";
const T_BLANKET = "#5a74c9";
const G_TITLE = <SketchTitle x={540} y={430} lines={[{ text: "جاي", size: 150 }, { text: "حالًا!!", band: true, size: 150 }]} />;
const plain = (fill: string) => () => <rect x={-60} y={-60} width={W + 120} height={H + 120} fill={fill} />;

/** A wrist watch, at the hand that wears it. */
const Watch: React.FC = () => (
  <g transform="translate(-4 36)">
    <rect x={-17} y={-46} width={34} height={92} rx={8} fill="#5d4837" stroke={INK} strokeWidth={6} />
    <circle r={31} fill="#fff8ec" stroke={INK} strokeWidth={8} />
    <path d="M 0 0 L 0 -19 M 0 0 L 13 7" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** A phone at the ear, in the hand that holds it there. */
const AT_EAR = <g transform="translate(4 34) scale(0.84)"><Phone glow="#4a5060" /></g>;
/** A fly at (0, 0). */
const Fly: React.FC<{ t: number; still?: boolean }> = ({ t, still }) => (
  <g>
    {([-1, 1] as const).map((s) => <ellipse key={s} cx={s * 10} cy={-10} rx={12} ry={6.5} fill="#fff" stroke={INK} strokeWidth={3} transform={`rotate(${s * (still ? 26 : 26 + Math.sin(t * 90) * 30)} ${s * 3} -4)`} />)}
    <ellipse rx={11} ry={8} fill={INK} />
  </g>
);
/** The two glasses that wait (`cold`: no steam any more; `snow`: a cap of it on each), unless a hand has taken them. */
const Waits: React.FC<{ t: number; cold?: boolean; snow?: number; mine?: boolean; his?: boolean }> = ({ t, cold, snow = 0, mine = true, his = true }) => (
  <>
    {([[W_CUP, mine], [T_CUP, his]] as [Pt, boolean][]).map(([[x, y], there], i) => (there ? (
      <g key={i} transform={`translate(${x} ${y})`}>
        <Cup t={t + i} tint={1} steam={!cold} />
        {snow > 0 ? <ellipse cx={0} cy={-116} rx={46 * snow} ry={18 * snow} fill="#fff" stroke={INK} strokeWidth={6} /> : null}
      </g>
    ) : null))}
  </>
);
/** What falls on the café while he waits: the leaves of an autumn, the snow of a winter. */
const Falling: React.FC<{ u: number; kind: "leaf" | "snow"; k: number }> = ({ u, kind, k }) => (k <= 0 ? null : (
  <g opacity={k}>
    {Array.from({ length: 16 }, (_, i) => {
      const [x, y] = [40 + rnd(i + 3) * 1000 + Math.sin(u * 3 + i) * 30, ((rnd(i + 41) * 1300 + u * (kind === "leaf" ? 620 : 520)) % 1300) + 240];
      return kind === "leaf"
        ? <path key={i} d="M 0 -20 Q 18 -8 0 22 Q -18 -8 0 -20 Z M 0 -12 L 0 26" fill={i % 2 ? "#e0892b" : "#c2542d"} stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${u * 200 + i * 47}) scale(1.4)`} />
        : <circle key={i} cx={x} cy={y} r={9 + rnd(i) * 7} fill="#fff" stroke={INK} strokeWidth={4} />;
    })}
  </g>
));
/** The snow that settled on a head (its centre, its radius), and a spider's web from his chin to his glass, its
 * spider hanging in the middle. `k`: 0 none, 1 all of it. */
const SnowCap: React.FC<{ at: Pt; k: number }> = ({ at: [x, y], k }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${HEAD_R / 130})`}>
    <path d={`M -106 -80 Q -116 ${-80 - 74 * k} 0 ${-128 - 44 * k} Q 116 ${-80 - 74 * k} 106 -80 Q 56 -122 0 -128 Q -56 -122 -106 -80 Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </g>
));
const Cobweb: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0) return null;
  const [a, b, c]: Pt[] = [[J_HEAD[0] + 70, J_HEAD[1] + 118], [W_CUP[0] + 26, GLASS_Y - 112], [J_HEAD[0] + 96, T_FAR + 34]];
  const on = (p: Pt, q: Pt, f: number): Pt => [lerp(p[0], q[0], f), lerp(p[1], q[1], f)];
  const hang: Pt = on(a, b, 0.55);
  return (
    <g opacity={k} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round">
      <path d={`${d([a, b])} ${d([a, c])} ${d([c, b])}`} stroke={INK} strokeWidth={7} opacity={0.35} />
      <path d={`${d([a, b])} ${d([a, c])} ${d([c, b])} ${d([a, on(c, b, 0.5)])}`} />
      {[0.3, 0.55, 0.8].map((f) => <path key={f} d={`M ${on(a, b, f).join(" ")} Q ${on(a, on(c, b, 0.5), f * 0.92).join(" ")} ${on(a, c, f).join(" ")}`} />)}
      <path d={`M ${hang[0]} ${hang[1]} l 0 ${46 + Math.sin(t * 2) * 6}`} />
      <g transform={`translate(${hang[0]} ${hang[1] + 54 + Math.sin(t * 2) * 6})`} stroke={INK} strokeWidth={3.5}>
        <path d="M -5 -3 l -11 -7 M -6 1 l -12 2 M -5 5 l -10 9 M 5 -3 l 11 -7 M 6 1 l 12 2 M 5 5 l 10 9" /><circle r={8} fill={INK} />
      </g>
    </g>
  );
};
/** A little star that shines, at (x, y). */
const Shine: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const q = r * (0.75 + 0.25 * Math.sin(t * 9 + x));
  return <path d={`M ${x} ${y - q} Q ${x} ${y} ${x + q} ${y} Q ${x} ${y} ${x} ${y + q} Q ${x} ${y} ${x - q} ${y} Q ${x} ${y} ${x} ${y - q} Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
};

/** A bed seen from its foot, in a room: the wall and what hangs on it (`wall`), the headboard, the pillow, the one who
 * sleeps in it (`children`: his head, against the pillow), the blanket up to his chin and down to the foot of the frame
 * (the lines are written on it), his fists on its fold (`fists`: where), and what is `on` it. */
const InBed: React.FC<{ paint: string; blanket: string; fists?: number[]; wall?: React.ReactNode; on?: React.ReactNode; children: React.ReactNode }> = ({ paint, blanket, fists = [350, 730], wall, on, children }) => (
  <g>
    <rect x={-60} y={-60} width={W + 120} height={1260} fill={paint} />
    <rect x={-60} y={1190} width={W + 120} height={H - 1130} fill="#c48f5e" />
    <rect x={-60} y={1164} width={W + 120} height={30} fill="#8a5a3c" stroke={INK} strokeWidth={7} />
    {wall}
    <rect x={120} y={650} width={840} height={600} rx={46} fill="#8a5a3c" stroke={INK} strokeWidth={10} />
    <rect x={172} y={702} width={736} height={420} rx={30} fill="#a8703f" stroke={INK} strokeWidth={7} />
    <ellipse cx={540} cy={1046} rx={356} ry={130} fill="#fff" stroke={INK} strokeWidth={9} />
    <path d="M 238 1014 Q 280 962 360 950" stroke="#d9dde6" strokeWidth={8} fill="none" strokeLinecap="round" />
    {children}
    <path d="M 84 1196 Q 300 1124 540 1162 Q 780 1124 996 1196 L 1034 1990 L 46 1990 Z" fill={blanket} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[1470, 1680, 1880].map((y) => <path key={y} d={`M 74 ${y} Q 540 ${y - 66} 1006 ${y}`} stroke="rgba(255,255,255,.26)" strokeWidth={16} fill="none" />)}
    <path d="M 84 1196 Q 300 1124 540 1162 Q 780 1124 996 1196 L 1000 1284 Q 780 1212 540 1250 Q 300 1212 80 1284 Z" fill="#fff8ec" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {fists.map((x) => <circle key={x} cx={x} cy={1218} r={30} fill="#fff" stroke={INK} strokeWidth={8} />)}
    {on}
  </g>
);
/** A phone that lies on the pillow, its middle at (0, 0): somebody is on the line. */
const PillowPhone: React.FC<{ t: number }> = ({ t }) => (
  <g transform="rotate(14)">
    <rect x={-74} y={-42} width={148} height={84} rx={15} fill="#22242c" stroke={INK} strokeWidth={8} />
    <rect x={-60} y={-30} width={120} height={60} rx={7} fill="#b9f0c8" />
    <path d="M -22 8 q 22 -30 44 0" stroke="#1f7a50" strokeWidth={8} fill="none" strokeLinecap="round" />
    {[0, 1].map((i) => { const q = 92 + i * 30 + (Math.sin(t * 12) + 1) * 5; return <path key={i} d={`M ${-q * 0.5} ${-q * 0.86} A ${q} ${q} 0 0 1 ${q * 0.5} ${-q * 0.86}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />; })}
  </g>
);
/** A hand out of the blanket, at (0, 0): five fingers. */
const Five: React.FC = () => (
  <g>
    {[-64, -32, 0, 32, 64].map((a, i) => {
      const [x, y] = [Math.sin((a * Math.PI) / 180) * (i === 0 || i === 4 ? 62 : 78), -Math.cos((a * Math.PI) / 180) * (i === 0 || i === 4 ? 62 : 78)];
      return <g key={a}><path d={`M 0 0 L ${x} ${y}`} stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d={`M 0 0 L ${x} ${y}`} stroke="#fff" strokeWidth={15} strokeLinecap="round" /></g>;
    })}
    <circle r={34} fill="#fff" stroke={INK} strokeWidth={8} />
  </g>
);
/** The one who sleeps: his head against the pillow (`look`: whose), a little to one side. */
const Sleeper: React.FC<{ face: FaceSpec; over: React.ReactNode; t: number; tilt?: number }> = ({ face, over, t, tilt = -5 }) => (
  <g transform={`translate(540 ${992 + Math.sin(t * 1.6) * 4}) rotate(${tilt}) scale(1.12)`}><BigHead face={face} hair="none" t={t} over={over} /></g>
);
/** A window on the day outside, on a bedroom's wall. */
const DayWindow: React.FC<{ t: number }> = ({ t }) => <Window x={832} y={470} w={230} h={270} view="sky" t={t} />;

/** His bathroom: tiles, the shower's head and its rain, the rod and its curtain down to the foot of the frame (the
 * lines are written on it). `children`: the one who showers, between the rain and the curtain. */
const Bathroom: React.FC<{ t: number; children: React.ReactNode; out?: React.ReactNode }> = ({ t, children, out }) => (
  <g>
    <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#cfeef0" />
    {Array.from({ length: 10 }, (_, i) => <path key={`v${i}`} d={`M ${i * 126 - 30} -60 L ${i * 126 - 30} ${H + 60}`} stroke="#a5d9dc" strokeWidth={6} />)}
    {Array.from({ length: 17 }, (_, i) => <path key={`h${i}`} d={`M -60 ${i * 126 - 40} L ${W + 60} ${i * 126 - 40}`} stroke="#a5d9dc" strokeWidth={6} />)}
    <path d="M -30 316 L 400 316 Q 470 316 470 372" stroke={INK} strokeWidth={32} fill="none" strokeLinecap="round" /><path d="M -30 316 L 400 316 Q 470 316 470 372" stroke="#c9ced8" strokeWidth={17} fill="none" strokeLinecap="round" />
    <path d="M 300 372 L 640 372 L 688 432 L 252 432 Z" fill="#c9ced8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {Array.from({ length: 16 }, (_, i) => { const o = (t * 760 + i * 97) % 400; return <path key={i} d={`M ${264 + i * 27.5} ${446 + o} l 0 46`} stroke="#62a8f0" strokeWidth={8} strokeLinecap="round" />; })}
    {children}
    {/* the curtain on its rod */}
    <path d="M 26 892 L 1054 892 L 1066 1990 L 14 1990 Z" fill="#2f9e9a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${84 + i * 83} 904 Q ${72 + i * 83} 1420 ${88 + i * 84} 1980`} stroke={i % 2 ? "#237d7a" : "#57bdb8"} strokeWidth={9} fill="none" strokeLinecap="round" />)}
    <path d="M 20 880 L 1060 880" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d="M 20 880 L 1060 880" stroke="#c9ced8" strokeWidth={13} strokeLinecap="round" />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={82 + i * 83} cy={882} r={19} fill="none" stroke={INK} strokeWidth={8} />)}
    {out}
    {[[660, 300, 34], [760, 230, 24], [900, 330, 30], [140, 610, 22], [968, 700, 20]].map(([x, y, r], i) => <circle key={i} cx={x + Math.sin(t * 1.3 + i) * 10} cy={y - ((t * 30 + i * 40) % 60)} r={r} fill="rgba(255,255,255,.55)" stroke="#fff" strokeWidth={4} />)}
  </g>
);
/** Foam on a head whose centre is at (0, 0) and radius 168. */
const FOAM = (
  <g>
    {([[-104, -150, 56], [-22, -196, 70], [66, -176, 60], [128, -116, 46], [-150, -92, 42], [16, -126, 54], [-70, -110, 44], [150, -40, 24], [-168, -30, 22]] as [number, number, number][]).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={8} />)}
    {([[-104, -150, 50], [-22, -196, 64], [66, -176, 54], [128, -116, 40], [-150, -92, 36], [16, -126, 48], [-70, -110, 38]] as [number, number, number][]).map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r} fill="#fff" />)}
    <path d="M -60 -190 q 16 -18 34 -6 M 40 -170 q 14 -12 28 0" stroke="#bfe3f2" strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);
/** A long-handled back brush, held at (0, 0): its head up. */
const BackBrush: React.FC = () => (
  <g>
    <path d="M 0 20 L 0 -150" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M 0 20 L 0 -150" stroke="#e8b96a" strokeWidth={11} strokeLinecap="round" />
    <rect x={-34} y={-250} width={68} height={104} rx={22} fill="#e8b96a" stroke={INK} strokeWidth={8} />
    {[-18, 0, 18].map((x) => <path key={x} d={`M ${x} -238 l 0 80`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />)}
  </g>
);

/** His living room: the wall, a window on the day, a plant, the floor (the lines are written on it), a rug; at the
 * right edge, the television he watches (`tv`: what is on: cars in a jam, or a red light). */
const Lounge: React.FC<{ t: number; tv?: "cars" | "light" | null; bare?: boolean }> = ({ t, tv = null, bare }) => (
  <g>
    <rect x={-60} y={-60} width={W + 120} height={1320} fill="#f7e7b4" />
    <rect x={-60} y={980} width={W + 120} height={280} fill="#efd58f" />
    <path d={`M -60 980 L ${W + 60} 980`} stroke="#d9b85f" strokeWidth={10} />
    <rect x={-60} y={1256} width={W + 120} height={H - 1190} fill="#c48f5e" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M -60 ${1322 + i * 96} L ${W + 60} ${1322 + i * 96}`} stroke="#a87548" strokeWidth={5} />)}
    <rect x={-60} y={1230} width={W + 120} height={30} fill="#8a5a3c" stroke={INK} strokeWidth={7} />
    <ellipse cx={520} cy={1420} rx={450} ry={62} fill="#c2495a" stroke={INK} strokeWidth={8} /><ellipse cx={520} cy={1420} rx={376} ry={42} fill="none" stroke="#ffd9a0" strokeWidth={8} />
    {bare ? null : <Window x={250} y={520} w={230} h={270} view="sky" t={t} />}
    {/* a plant in its pot */}
    <path d="M 36 1250 L 50 1130 L 150 1130 L 164 1250 Z" fill="#c2542d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[[-58, -150], [-10, -210], [44, -170], [84, -110]].map(([dx, dy], i) => <path key={i} d={`M 100 1132 Q ${100 + dx * 0.4} ${1132 + dy * 0.7} ${100 + dx} ${1132 + dy} Q ${100 + dx * 0.9 + 26} ${1132 + dy * 0.5} 100 1132 Z`} fill="#2f9e6b" stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
    {tv ? (
      <g>
        <path d="M 1100 700 L 944 728 L 944 1010 L 1100 1040 Z" fill={tv === "light" ? "#ffb3ab" : "#bfe6ff"} opacity={0.5 + 0.2 * Math.sin(t * 21)} />
        <path d="M 1090 714 L 960 738 L 960 1000 L 1090 1026 Z" fill="#22242c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M 1084 730 L 974 750 L 974 988 L 1084 1008 Z" fill={tv === "light" ? "#3a1c1c" : "#8fd3ff"} />
        {tv === "light"
          ? [0, 1, 2].map((i) => <circle key={i} cx={1028} cy={800 + i * 62} r={23} fill={i === 0 ? RED : "#5a4a4a"} stroke={INK} strokeWidth={6} />)
          : [0, 1, 2].map((i) => <rect key={i} x={990 + (i % 2) * 32} y={770 + i * 64 + Math.sin(t * 6 + i) * 3} width={40} height={48} rx={9} fill={[RED, YELLOW, "#2f86e0"][i]} stroke={INK} strokeWidth={5} />)}
        <rect x={1010} y={1024} width={36} height={210} fill="#5d4837" stroke={INK} strokeWidth={7} />
      </g>
    ) : null}
  </g>
);
/** His sofa from the front, its feet on y: `under` the one who is on it (its back), `over` him (its seat, its arms). */
const Sofa: React.FC<{ x: number; y: number; part: "under" | "over" }> = ({ x, y, part }) => (
  <g transform={`translate(${x} ${y})`}>
    {part === "under" ? (
      <>
        <ellipse cx={0} cy={4} rx={480} ry={26} fill="rgba(20,12,30,.22)" />
        <path d="M -390 -150 L -400 -440 Q -394 -506 -320 -510 L 320 -510 Q 394 -506 400 -440 L 390 -150 Z" fill="#3fa37a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M 0 -504 L 0 -200 M -300 -452 Q -150 -424 -30 -452 M 30 -452 Q 150 -424 300 -452" stroke="#2f7d5e" strokeWidth={7} fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <rect x={-384} y={-216} width={768} height={92} rx={26} fill="#57bd92" stroke={INK} strokeWidth={10} />
        <path d="M 0 -212 L 0 -130" stroke={INK} strokeWidth={7} />
        <rect x={-414} y={-136} width={828} height={104} rx={14} fill="#2f7d5e" stroke={INK} strokeWidth={10} />
        {[-452, 376].map((ax) => <rect key={ax} x={ax} y={-330} width={76} height={302} rx={32} fill="#3fa37a" stroke={INK} strokeWidth={10} />)}
        {[-404, 378].map((fx) => <rect key={fx} x={fx} y={-34} width={26} height={34} rx={5} fill="#5d4837" stroke={INK} strokeWidth={7} />)}
      </>
    )}
  </g>
);
const SOFA: Pt = [476, 1340];
/** A pot's lid, its middle at (0, 0): held like a steering wheel. */
const PotLid: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={96} fill="#c9ced8" stroke={INK} strokeWidth={10} /><circle r={72} fill="none" stroke="#9aa3b2" strokeWidth={6} />
    <path d="M -54 -46 Q -22 -74 22 -70" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
    <circle r={24} fill="#2a2f3a" stroke={INK} strokeWidth={8} /><circle cx={-6} cy={-7} r={6} fill="#6b7180" />
  </g>
);
/** A hair dryer, its mouth at (0, 0), blowing to our left. */
const Dryer: React.FC<{ on: boolean; t: number }> = ({ on, t }) => (
  <g transform={on ? `translate(${Math.sin(t * 70) * 2} 0)` : undefined}>
    <rect x={100} y={30} width={48} height={150} rx={14} fill="#b81d24" stroke={INK} strokeWidth={8} />
    <path d="M 0 -36 L 124 -48 Q 178 -46 178 0 Q 178 46 124 48 L 0 36 Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <ellipse cx={2} cy={0} rx={13} ry={36} fill="#2a2f3a" stroke={INK} strokeWidth={6} />
    {on ? [-28, 0, 28].map((y, i) => <path key={y} d={`M ${-34 - ((t * 520 + i * 37) % 96)} ${y} l -78 ${y * 0.35}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.95} />) : null}
  </g>
);
/** On his sofa, in his pyjamas, « driving »: a pot's lid for a steering wheel, in both hands, the hair dryer on the
 * sofa's back for the wind of the road. The phone that takes the picture is where we are. `k`: 0 the lid is on his
 * knees, 1 it is up; `wind`: the dryer is on; `turn`: the wheel, in degrees. */
const Driving: React.FC<{ t: number; k: number; wind: boolean; turn?: number; face: FaceSpec }> = ({ t, k, wind, turn = 0, face }) => {
  const [cx, cy] = SOFA;
  const lid: Pt = [0, lerp(-214, -304, k)];
  const on = (side: -1 | 1): Pt => [lid[0] + side * 86 * Math.cos((turn * Math.PI) / 180), lid[1] + side * 86 * Math.sin((turn * Math.PI) / 180)];
  return (
    <g>
      <g transform={`translate(${cx + 232} ${cy - 560})`}><Dryer on={wind} t={t} /></g>
      <Sofa x={cx} y={cy} part="under" />
      <Hany x={cx} y={cy - 208 + 188 * 0.9} s={0.9} half shadow={false} pose={holds(on(-1), on(1))} look={wind ? GAYY_WIND(t) : GAYY} t={t} face={face}
        front={<>{PJ}<g transform={`translate(${lid[0]} ${lid[1]}) rotate(${turn})`}><PotLid /></g></>} />
      <Sofa x={cx} y={cy} part="over" />
      <SeatedLegs x={cx} y={cy} look={GAYY} />
    </g>
  );
};
/** Lying on his sofa, his head against its left arm, his feet up on the other, the remote in his hand, the phone on his
 * chest: drawn by hand in the picture's measure. `up`: the hand with the remote, 0 to 1. */
const Lounging: React.FC<{ t: number; face: FaceSpec; up?: number }> = ({ t, face, up = 1 }) => {
  const [cx, cy] = SOFA;
  const limb = (pts: Pt[], colour: string, w = 34) => <><path d={d(pts)} stroke={INK} strokeWidth={w + 14} strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d={d(pts)} stroke={colour} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" /></>;
  const hand: Pt = [lerp(470, 520, up), lerp(1040, 880, up)];
  const slipper = (x: number, y: number, r: number) => <path d="M -22 20 L -22 -24 Q -22 -52 2 -52 Q 26 -52 26 -24 L 26 20 Z" fill="#fff8ec" stroke={INK} strokeWidth={8} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${r})`} />;
  return (
    <g>
      <Sofa x={cx} y={cy} part="under" />
      <g transform={`translate(${cx - 500} 0)`}>
      {limb([[600, cy - 256], [742, cy - 318], [862, cy - 352]], GAYY.shorts)}
      {limb([[590, cy - 236], [760, cy - 282], [884, cy - 330]], GAYY.shorts)}
      {slipper(888, cy - 392, 14)}{slipper(912, cy - 366, 22)}
      {limb([[330, cy - 262], [600, cy - 246]], GAYY.shirt, 96)}
      {[-26, 0, 26].map((dy) => <path key={dy} d={`M 320 ${cy - 258 + dy} L 606 ${cy - 244 + dy}`} stroke="#fff" strokeWidth={8} opacity={0.7} />)}
      <g transform={`translate(246 ${cy - 330 + Math.sin(t * 1.8) * 3}) rotate(-16) scale(0.74)`}><BigHead face={face} hair="none" t={t} over={GAYY.over} /></g>
      <g transform={`translate(452 ${cy - 300}) rotate(-8)`}>
        <rect x={-56} y={-30} width={112} height={56} rx={12} fill="#22242c" stroke={INK} strokeWidth={7} /><rect x={-44} y={-20} width={88} height={36} rx={5} fill="#b9f0c8" />
        {[0, 1].map((i) => { const q = 70 + i * 26 + (Math.sin(t * 12) + 1) * 4; return <path key={i} d={`M ${-q * 0.5} ${-q * 0.86} A ${q} ${q} 0 0 1 ${q * 0.5} ${-q * 0.86}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />; })}
      </g>
      <path d={d([[372, cy - 300], [lerp(430, 452, up), lerp(cy - 250, cy - 380, up)], hand])} stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${lerp(40, 62, up)})`}>
        <rect x={-17} y={-92} width={34} height={104} rx={9} fill="#2a2f3a" stroke={INK} strokeWidth={7} /><circle cx={0} cy={-72} r={7} fill={RED} />{[-50, -32].map((y) => <rect key={y} x={-9} y={y} width={18} height={9} rx={3} fill="#6b7180" />)}
      </g>
      <circle cx={hand[0]} cy={hand[1]} r={17} fill="#fff" stroke={INK} strokeWidth={8} />
      </g>
      <Sofa x={cx} y={cy} part="over" />
    </g>
  );
};
/** His window, over the café (the picture's measure): open on his living room, his sofa's back, his head on one side of
 * it, his feet on the other, the television's light. */
const HIS_WINDOW: [number, number, number, number] = [410, 312, 300, 260];
const HisWindow: React.FC<{ t: number; seen: boolean }> = ({ t, seen }) => {
  const [x, y, w, h] = HIS_WINDOW;
  return (
    <g>
      <clipPath id="nas-his-window"><rect x={x} y={y} width={w} height={h} /></clipPath>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={10} fill="#8a5a3c" stroke={INK} strokeWidth={8} />
      <g clipPath="url(#nas-his-window)">
        <rect x={x} y={y} width={w} height={h} fill="#f7e7b4" />
        <rect x={x} y={y} width={w} height={h} fill="#8fd3ff" opacity={0.22 + 0.16 * Math.sin(t * 23)} />
        <g transform={`translate(${x + 96} ${y + 142}) rotate(-12) scale(0.5)`}><BigHead face={seen ? look(TF.caught, -0.7, 0.8) : TF.easy} hair="none" t={t} over={GAYY.over} /></g>
        {[0, 1].map((i) => <path key={i} d="M -11 12 L -11 -14 Q -11 -30 1 -30 Q 13 -30 13 -14 L 13 12 Z" fill="#fff8ec" stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`translate(${x + 224 + i * 30} ${y + 176 - i * 10}) rotate(${12 + i * 8}) scale(1.4)`} />)}
        <rect x={x + 8} y={y + 188} width={w - 16} height={110} rx={22} fill="#3fa37a" stroke={INK} strokeWidth={7} />
      </g>
      {[x - 54, x + w + 14].map((sx) => (
        <g key={sx}>
          <rect x={sx} y={y - 12} width={40} height={h + 24} fill="#2f9e6b" stroke={INK} strokeWidth={7} />
          {[0.2, 0.4, 0.6, 0.8].map((f) => <path key={f} d={`M ${sx + 7} ${y + h * f} L ${sx + 33} ${y + h * f}`} stroke="#1f7a50" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      ))}
      <rect x={x - 62} y={y + h + 12} width={w + 124} height={18} rx={6} fill="#c9a37c" stroke={INK} strokeWidth={6} />
    </g>
  );
};
/** The café's clock, its middle at (0, 0): the hour they had said. */
const CafeClock: React.FC = () => (
  <g>
    <circle r={66} fill="#fff8ec" stroke={INK} strokeWidth={11} /><circle r={52} fill="none" stroke="#c9a37c" strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <path key={i} d={`M ${Math.sin(a) * 44} ${-Math.cos(a) * 44} L ${Math.sin(a) * 52} ${-Math.cos(a) * 52}`} stroke={INK} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" />; })}
    <path d="M 0 0 L 0 -38" stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d="M 0 0 L 22 13" stroke={INK} strokeWidth={10} strokeLinecap="round" /><circle r={7} fill={RED} stroke={INK} strokeWidth={4} />
  </g>
);
const CLOCK_AT: Pt = [392, 560];
/** The band under the call to share (the last line is written large, at the top). */
const CallBand: React.FC<{ id: string; k: number }> = ({ id, k }) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1226" stopOpacity={0} /><stop offset="0.3" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="0.72" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="1" stopColor="#1b1226" stopOpacity={0} /></linearGradient></defs>
    <rect x={0} y={330} width={W} height={430} fill={`url(#${id})`} opacity={k} />
  </>
);

const GAYY_SCENES: Record<string, Scene> = {
  // The café. The neighbour, two glasses of tea, an eye on his watch, his phone at his ear.
  wait: { set: "street", back: street(B_VIEW, (_u, _t, at) => ({ win: 1, zoom: at(0) < -0.15 ? undefined : J_ZOOM })), draw: (_u, t, at, _cover, _film, talk) => {
    const wide = at(0) < -0.15;                                             // the title, on the café; then him and the empty chair
    const asks = at(0) > -0.1;                                              // « إنت فين يا عم؟! »
    return (
      <AtTable zoom={wide ? undefined : J_ZOOM}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={holds(WRIST, T_EAR)} look={JAR} t={t} left={<Watch />} right={AT_EAR}
          face={asks ? look(JF.cross, 0.3, -0.2, talk("jar")) : look(JF.wary, -0.15, 0.9)} />}
        g={wide ? <Hagg x={GX} y={STANDS} face={look(DEADPAN, -0.2, 0.8)} t={t} /> : null}
        b={null}
        on={<><Waits t={t} />{wide ? G_TITLE : null}</>}
      />
    );
  } },
  // Cut. His bedroom, in full daylight: under the blanket, his eyes shut, the phone on the pillow. (The cover.)
  bed: { set: "room", back: plain(T_WALL), draw: (_u, t, at, _cover, _film, talk) => {
    const frozen = at(0) === at(1);                                         // the cover's still
    const five = frozen ? 1 : pop(at(1), 0.05, 0.25);                       // « خمس دقايق! »
    return (
      <>
        <InBed paint={T_WALL} blanket={T_BLANKET} fists={five > 0 ? [350] : [350, 730]} wall={frozen ? null : <DayWindow t={t} />}
          on={<>
            <g transform="translate(806 1010)"><PillowPhone t={t} /></g>
            {five > 0 ? <g transform={`translate(${lerp(730, 760, five)} ${lerp(1218, 1150, five)}) scale(${lerp(0.5, 1.1, five)})`}><Five /></g> : null}
          </>}>
          <Sleeper face={look(TF.dozing, 0, 0, talk("gayy"))} over={MOP_HAIR} t={t} />
        </InBed>
        {frozen ? <>{G_TITLE}<Zzz x={196} y={900} /></> : null}
      </>
    );
  } },
  // The phone slides off the pillow. He snores.
  snore: { set: "room", back: plain(T_WALL), draw: (u, t) => {
    const [px, py] = along(u, [[0.15, 806, 1010], [0.6, 936, 1072], [0.95, 1150, 1500]]);
    return (
      <InBed paint={T_WALL} blanket={T_BLANKET} wall={<DayWindow t={t} />}
        on={<>
          <g transform={`translate(${px} ${py}) rotate(${ease(u, 0.15, 0.95) * 130})`}><PillowPhone t={t} /></g>
          <Pop x={250} y={880} k={pop(u, 0.55, 0.3)}><Zzz x={176} y={900} /></Pop>
        </>}>
        <Sleeper face={FACES.asleep} over={MOP_HAIR} t={t} tilt={-5 - 9 * ease(u, 0.1, 0.6)} />
      </InBed>
    );
  } },
  // Cut. The café: the tea is cold, a fly comes down on the glass that waits. « ابعت صورة! »
  hour: { set: "street", back: street(B_VIEW, () => ({ win: 1, zoom: J_ZOOM })), draw: (u, t, at, _cover, _film, talk) => {
    const photo = at(1) > -0.1;                                             // « طب ابعت صورة! »
    const land = ease(u, 0.2, 0.75);
    const fly: Pt = [T_CUP[0] + 14 + Math.cos(u * 15) * 90 * (1 - land), GLASS_Y - 124 - Math.abs(Math.sin(u * 10)) * 110 * (1 - land)];
    return (
      <AtTable zoom={J_ZOOM}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={photo ? holds([-60, -200], [128, -318]) : holds(WRIST, T_EAR)} look={JAR} t={t}
          left={photo ? null : <Watch />} right={photo ? <g transform="translate(0 20) scale(0.9)"><Phone glow="#4a5060" /></g> : AT_EAR}
          face={photo ? look(JF.cross, 0.5, -0.2, talk("jar")) : look(JF.fedup, 0.3, 0, talk("jar"))} />}
        b={null}
        on={<><Waits t={t} cold /><g transform={`translate(${fly[0]} ${fly[1]})`}><Fly t={t} still={land >= 1} /></g></>}
      />
    );
  } },
  // Cut. Behind his shower curtain, foam on his head, the phone at arm's length, in the dry. « بقفل الباب! »: the back
  // brush, turned like a key.
  shower: { set: "room", back: plain("#cfeef0"), draw: (_u, t, at, _cover, _film, talk) => {
    const key = pop(at(1), 0.0, 0.25);                                      // « بقفل الباب! »
    const head: Pt = [470, 708];
    const hand: Pt = [926, 624];
    return (
      <Bathroom t={t}
        out={<>
          <path d={d([[622, 866], [786, 768], hand])} stroke={INK} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <g transform={`translate(${hand[0]} ${hand[1]})`}><g transform="translate(0 30)"><Phone /></g><circle r={18} fill="#fff" stroke={INK} strokeWidth={8} /></g>
          {key > 0 ? (
            <g transform={`translate(190 ${lerp(990, 820, key)})`}>
              <g transform={`rotate(${Math.sin(Math.max(0, at(1)) * 9) * 34})`}><BackBrush /></g><circle r={18} fill="#fff" stroke={INK} strokeWidth={8} />
            </g>
          ) : null}
        </>}>
        <g transform={`translate(${head[0]} ${head[1] + Math.sin(t * 2) * 3}) rotate(7) scale(1.0)`}>
          <BigHead face={look(key > 0.5 ? TF.pose : TF.soap, 0.85, -0.1, talk("gayy"))} hair="none" t={t} over={FOAM} />
        </g>
      </Bathroom>
    );
  } },
  // On his sofa, in his pyjamas: a pot's lid for a steering wheel, a hair dryer for the wind. The flash.
  selfie: { set: "room", back: plain("#f7e7b4"), draw: (u, t) => {
    const k = ease(u, 0.15, 0.5);
    const wind = u > 0.7;
    const flash = u < 1.75 ? 0 : Math.max(0, 1 - (u - 1.75) / 0.3);
    return (
      <>
        <g transform={zoomed([1.4, 540, 950])}>
          <Lounge t={t} bare />
          <Driving t={t} k={k} wind={wind} turn={k >= 1 ? Math.sin(u * 9) * 16 : 0} face={u > 1.0 ? look(TF.pose, 0, 0.1) : look(TF.easy, 0, 0.5)} />
        </g>
        {flash > 0 ? <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#fff" opacity={flash} /> : null}
      </>
    );
  } },
  // The neighbour's phone, large: the picture. « ده غطا حلّة! »
  photo: { set: "room", back: plain("#3d4a5e"), draw: (_u, t, at) => {
    const seen = pop(at(0), 0.2, 0.3);
    return (
      <>
        <clipPath id="nas-shot"><rect x={196} y={404} width={688} height={900} rx={14} /></clipPath>
        <rect x={150} y={330} width={780} height={1060} rx={74} fill="#22242c" stroke={INK} strokeWidth={12} />
        <g clipPath="url(#nas-shot)">
          <g transform={`translate(540 854) scale(0.95) translate(${-SOFA[0] - 40} -930)`}><Lounge t={t} bare /><Driving t={0} k={1} wind turn={-12} face={look(TF.pose, 0, 0.1)} /></g>
        </g>
        <rect x={196} y={404} width={688} height={900} rx={14} fill="none" stroke={INK} strokeWidth={8} />
        <circle cx={540} cy={366} r={11} fill="#4a5060" />
        {seen > 0 ? (
          <Pop x={502} y={947} k={seen}>
            <circle cx={502} cy={947} r={120} fill="none" stroke={INK} strokeWidth={26} /><circle cx={502} cy={947} r={120} fill="none" stroke={RED} strokeWidth={13} />
          </Pop>
        ) : null}
        {/* his hand, on the phone's corner: clear of the line */}
        <path d={d([[130, 1990], [196, 1470]])} stroke={INK} strokeWidth={84} strokeLinecap="round" /><path d={d([[130, 1990], [182, 1580]])} stroke={JAR.shirt} strokeWidth={68} strokeLinecap="round" />
        <path d={d([[200, 1446], [212, 1362]])} stroke={INK} strokeWidth={62} strokeLinecap="round" /><path d={d([[200, 1446], [212, 1362]])} stroke="#fff" strokeWidth={46} strokeLinecap="round" />
      </>
    );
  } },
  // Lying on his sofa, his feet on its arm, the remote in his hand; on his television, a traffic jam, then a red light.
  sofa: { set: "room", back: plain("#f7e7b4"), draw: (_u, t, at, _cover, _film, talk) => {
    const beep = at(1) > -0.05 && at(1) < 0.9;                              // « بيب بيب! »
    const caught = at(2) > -0.1 && at(3) < -0.05;                           // « ما هو… »
    const light = at(3) > -0.05;                                            // « فيه إشارة! »
    return (
      <>
        <Lounge t={t} tv={light ? "light" : "cars"} />
        <Lounging t={t} up={light ? 1 : caught ? 0.2 : 0.75 + 0.25 * Math.sin(t * 3)}
          face={caught ? look(TF.caught, 0.6, -0.5, talk("gayy")) : look(light ? TF.pose : TF.easy, 0.9, -0.2, talk("gayy"))} />
        {beep ? <><Marks x={246} y={SOFA[1] - 330} r={118} n={3} from={-150} span={50} /><Marks x={246} y={SOFA[1] - 330} r={118} n={3} from={-60} span={50} /></> : null}
        {light && at(3) < 0.6 ? <Marks x={1028} y={800} r={54} n={4} from={150} span={80} /> : null}
      </>
    );
  } },
  // Cut. The café, and over it his window: his sofa, his feet, his television. Twenty steps.
  behind: { set: "street", back: street(B_VIEW, () => ({ win: 1 })), draw: (_u, t, at, _cover, _film, talk) => {
    const shown = pop(at(1), 0.05, 0.3);                                    // « إنت ساكن في الشارع اللي ورايا! »
    const [x, y, w, h] = HIS_WINDOW;
    return (
      <AtTable
        behind={<>
          <HisWindow t={t} seen={at(1) > 0.5} />
          {shown > 0 ? (
            <g opacity={shown}>
              <path d={`M ${JX + 150} 870 Q ${JX + 96} 660 ${x + 20} ${y + h + 38}`} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" strokeDasharray="4 38" />
              <path d={`M ${JX + 150} 870 Q ${JX + 96} 660 ${x + 20} ${y + h + 38}`} stroke={YELLOW} strokeWidth={11} fill="none" strokeLinecap="round" strokeDasharray="4 38" />
              <Marks x={x + w / 2} y={y + h / 2} r={214} n={3} from={-116} span={52} />
            </g>
          ) : null}
        </>}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={at(1) > -0.1 ? holds(T_EAR_L, [158, -470]) : holds(T_EAR_L, [70, -200])} look={JAR} t={t}
          left={<g transform="scale(-1 1)">{AT_EAR}</g>} right={at(1) > -0.1 ? <g transform="rotate(34)">{FINGER}</g> : null}
          face={look(at(1) > -0.1 ? FACES.rage : JF.cross, 0.2, -0.3, talk("jar"))} />}
        g={<Hagg x={GX} y={STANDS} face={look(DEADPAN, -0.2, 0.8)} t={t} />}
        b={null}
        on={<Waits t={t} cold />}
      />
    );
  } },
  // The café. The leaves of an autumn, the snow of a winter; a spider's web between him and his glass; his beard grows.
  seasons: { set: "street", back: street(B_VIEW, (u) => ({ win: 1, zoom: J_ZOOM, dusk: Math.sin((u * Math.PI) / 1.3) ** 2 * 0.8, lamp: Math.sin((u * Math.PI) / 1.3) ** 2 })), draw: (u, t) => {
    const snow = ease(u, 1.25, 2.3);
    return (
      <>
        <AtTable zoom={J_ZOOM}
          j={<Hany x={JX} y={SITS} s={B_S} half pose={holds(WRIST, T_EAR)} look={bearded(ease(u, 0.2, 2.4))} t={0} left={<Watch />} right={AT_EAR} face={look(JF.fedup, 0.2, 0.1)} />}
          b={null}
          on={<>
            <Waits t={t} cold snow={snow} />
            <g transform={`translate(${T_CUP[0] + 14} ${GLASS_Y - 124 - 30 * snow})`}><Fly t={t} still /></g>
            <SnowCap at={J_HEAD} k={snow} />
            <Cobweb k={ease(u, 0.8, 1.5)} t={t} />
          </>}
        />
        <Falling u={u} kind="leaf" k={ease(u, 0.0, 0.2) - ease(u, 1.1, 1.4)} />
        <Falling u={u} kind="snow" k={ease(u, 1.15, 1.4)} />
      </>
    );
  } },
  // « قال خمس دقايق! » الحاج, without looking up: « ده لسه في خمسة إمبارح. »
  beard: { set: "street", back: street(B_VIEW, () => ({ win: 1 })), draw: (_u, t, at, _cover, _film, talk) => {
    const hagg = at(1) > -0.1;
    return (
      <AtTable
        j={<Hany x={JX} y={SITS} s={B_S} half pose={hagg ? holds(WRIST, T_EAR) : holds([-128, -420], T_EAR)} look={bearded(1)} t={t} left={hagg ? <Watch /> : null} right={AT_EAR}
          face={hagg ? look(JF.fedup, 0.9, 0.1) : look(FACES.rage, 0.3, -0.2, talk("jar"))} />}
        g={<Hagg x={GX} y={STANDS} face={look(DEADPAN, hagg ? -0.1 : -0.2, 0.8, talk("hagg"))} t={t} sip={ease(at(1), 2.2, 2.6) * 0.9} />}
        b={null}
        on={<>
          <Waits t={t} cold snow={1} />
          <g transform={`translate(${T_CUP[0] + 14} ${GLASS_Y - 154})`}><Fly t={t} still /></g>
          <SnowCap at={J_HEAD} k={1} />
          <Cobweb k={1} t={t} />
        </>}
      />
    );
  } },
  // He comes at last: fresh, combed, a hand up. « ما اتأخرتش، صح؟ »
  here: { set: "street", back: street(B_VIEW, () => ({ win: 1 })), draw: (u, t, at, _cover, _film, talk) => {
    const k = ease(u, 0.0, 0.85);
    const x = lerp(1190, BX, k);
    const asks = at(1) > -0.1;                                              // « ما اتأخرتش، صح؟ »
    return (
      <AtTable
        j={<Hany x={JX} y={SITS} s={B_S} half pose={holds(WRIST, [70, -200])} look={bearded(1)} t={t} left={<Watch />} face={look(FACES.fury, 0.9, -0.1)} />}
        g={<Hagg x={GX} y={STANDS} face={look(DEADPAN, k < 1 ? 0.5 : -0.7, k < 1 ? 0.2 : 0.3)} t={t} />}
        b={<Hany x={x} y={STANDS} s={B_S} shadow={false} pose={k < 1 ? walking(u * 2.4) : asks ? POSE.ask : holds([-70, -200], [204, -540])} look={GAYY_OUT} t={t}
          face={k < 1 ? look(TF.pose, -0.8, 0) : look(asks ? TF.easy : TF.pose, -0.8, 0.1, talk("gayy"))} />}
        on={<>
          <Waits t={t} cold snow={1} />
          <SnowCap at={J_HEAD} k={1} />
          <Cobweb k={1} t={t} />
          {k >= 1 ? [[BX - 196, 700, 46], [BX + 214, 640, 54], [BX + 190, 880, 34], [BX - 170, 900, 30], [BX - 60, 560, 30]].map(([sx, sy, r], i) => <Shine key={i} x={sx} y={sy} r={r} t={t + i} />) : null}
        </>}
      />
    );
  } },
  // « تاني يوم ». The same table: this time he is the one who waits, an eye on his watch.
  swap: { set: "street", back: street(B_VIEW, (u) => ({ win: 1, zoom: u < 1.2 ? undefined : J_ZOOM })), draw: (u, t, at, _cover, _film, talk) => {
    const wide = u < 1.2;
    const early = at(1) > -0.1;                                             // « أنا مستني من بدري! »
    return (
      <>
        <AtTable zoom={wide ? undefined : J_ZOOM}
          j={<g />}
          g={wide ? <Hagg x={GX} y={STANDS} face={look(DEADPAN, -0.2, 0.8)} t={t} /> : null}
          b={<Hany x={BX} y={SITS} s={B_S} half pose={early ? holds([-150, -420], T_EAR) : holds(WRIST, T_EAR)} look={GAYY_OUT} t={t} left={<Watch />} right={AT_EAR}
            face={at(0) > -0.1 ? look(early ? FACES.rage : TF.outraged, -0.2, -0.2, talk("gayy")) : look(TF.waiting, -0.15, 0.9)} />}
          on={<Waits t={t} />}
        />
        {wide ? <Pop x={540} y={440} k={pop(u, 0.08, 0.3)}><SketchTitle x={540} y={440} lines={[{ text: "تاني يوم", band: true, size: 128 }]} /></Pop> : null}
      </>
    );
  } },
  // Cut. The neighbour under his own blanket, the phone on the pillow, a smile.
  swapbed: { set: "room", back: plain("#f4e2c2"), draw: (_u, t, at, _cover, _film, talk) => {
    const five = pop(at(1), 0.05, 0.25);                                    // « خمس دقايق! »
    return (
      <InBed paint="#f4e2c2" blanket="#c2495a" fists={five > 0 ? [350] : [350, 730]} wall={<DayWindow t={t} />}
        on={<>
          <g transform="translate(806 1010)"><PillowPhone t={t} /></g>
          {five > 0 ? <g transform={`translate(${lerp(730, 760, five)} ${lerp(1218, 1150, five)}) scale(${lerp(0.5, 1.1, five)})`}><Five /></g> : null}
        </>}>
        <Sleeper face={look(five > 0.5 ? { eyes: "half", brows: "one", mouth: "smile" } : TF.dozing, 0.9, 0.3, talk("jar"))} over={JAR.over} t={t} />
      </InBed>
    );
  } },
  // On his feet, a finger at his phone: « كدّاب!… دي حركتي أنا! » The picture stays under the hadith's card.
  liar: { set: "street", back: street(B_VIEW, () => ({ win: 1 })), draw: (u, t, at, _cover, _film, talk) => {
    const mine = at(1) > -0.1;                                              // « دي حركتي أنا! »
    const up = ease(u, -0.15, 0.1);
    const by = lerp(SITS, STANDS, up) - Math.sin(up * Math.PI) * 30;
    return (
      <AtTable
        j={<g />}
        g={<Hagg x={GX} y={STANDS} face={look(mine && at(1) > 0.5 ? RAISED : DEADPAN, -0.8, mine ? -0.1 : 0.6)} t={t} sip={ease(at(1), 1.3, 1.7) * 0.9} />}
        b={<Hany x={BX} y={by} s={B_S} half={up < 0.5} shadow={false} pose={mine ? holds([-150, -330], [34, -330]) : holds([-150, -330], [-64, -372])} look={GAYY_OUT} t={t}
          left={<g transform="translate(0 20)"><Phone glow="#b9f0c8" /></g>} right={mine ? <g transform="rotate(-24)">{FINGER}</g> : <g transform="rotate(-84)">{FINGER}</g>}
          face={look(TF.outraged, mine ? 0 : -0.8, mine ? 0 : 0.2, talk("gayy"))} />}
        on={<>
          <Waits t={t} cold />
          {at(0) > 0 && at(0) < 0.6 ? <><Marks x={BX} y={by - 470} r={170} n={3} from={-28} span={56} /><Marks x={BX} y={by - 470} r={170} n={3} from={152} span={56} /></> : null}
        </>}
      />
    );
  } },
  // The verse, and after it: the café's clock says the hour, and he is there already, in front of the two glasses. The
  // neighbour comes, and finds him.
  ontime: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (_u, t, at) => {
    const k = ease(at(0), 0.2, 1.3);                                        // « بتوعد ليه… »: the neighbour walks in
    const jx = lerp(-150, JX, k);
    return (
      <AtTable
        behind={<g transform={`translate(${CLOCK_AT[0]} ${CLOCK_AT[1]})`}><CafeClock /></g>}
        j={<Hany x={jx} y={k < 1 ? STANDS : SITS} s={B_S} half={k >= 1} shadow={false} pose={k < 1 ? walking(Math.max(0, at(0)) * 2.4) : sat()} look={JAR} t={t}
          face={k < 0.5 ? look(JF.wary, 0.8, 0.2) : look(k < 1 ? FACES.shock : FACES.joy, 0.9, 0)} />}
        g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0.2)} t={t} sip={Math.max(0, Math.sin(t * 0.8)) ** 2 * 0.6} />}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={k > 0.4 ? P([-150, -16], [14, -8], [-8, 2], [8, -2]) : sat()} look={GAYY_OUT} t={t} face={look(k > 0.4 ? TF.pose : SERENE, k > 0.4 ? -0.8 : 0, 0.1)} />}
        on={<Waits t={t} />}
      />
    );
  } },
  // The two of them drink their tea; الحاج raises his glass.
  end: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (u, t, at) => {
    const up = ease(u, 0.0, 0.35);
    return (
      <>
        <CallBand id="nas-call-3" k={ease(at(0), -0.15, 0.25)} />
        <AtTable
          behind={<g transform={`translate(${CLOCK_AT[0]} ${CLOCK_AT[1]})`} opacity={1 - ease(at(0), -0.15, 0.25)}><CafeClock /></g>}
          j={<Hany x={JX} y={SITS} s={B_S} half pose={holds([-60, -200], jSat([lerp(300, 322, up), lerp(1128, 1096, up)]))} look={JAR} t={t} face={look(FACES.joy, 0.7, 0)}
            right={<g transform="translate(0 -6)"><Cup t={t} tint={1} s={2.1} /></g>} />}
          g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0)} t={t} sip={0.3 * up} />}
          b={<Hany x={BX} y={SITS} s={B_S} half pose={holds(bSat([lerp(430, 398, up), lerp(1128, 1090, up)]), [70, -200])} look={GAYY_OUT} t={t} face={look(FACES.joy, -0.3, 0)}
            left={<g transform="translate(0 -6)"><Cup t={t + 1} tint={1} s={2.1} /></g>} />}
          on={u > 0.35 && u < 0.8 ? <Marks x={360} y={966} r={36} n={5} from={-160} span={140} /> : null}
        />
      </>
    );
  } },
};

// --------------------------------------------------------------------------------------------------------- « أبو وشّين »
// Episode 6, « أبو وشّين!! » (docs/scripts/nas-6-7.md): the café, two camps and a chalk line on the ground between them:
// الجار and his mint tea at his round table on the left, الحاج and his plain tea on his chair on the right. The two-faced
// one agrees with each: his head flips, fwip, from one face to the other (green under a green cap toward the mint, white
// under a white cap toward the plain), faster and faster, until both ask him whom he is with: it spins, and stops in
// the middle. The two laugh, the neighbour slides his table over the line and rubs it out. Under the verse, the long
// table of episode 4: the three of them, his head on one face, his own.

const MINT_SKIN = "#bfeaa6";
/** His body; his head is one of three (`wLook`). */
const WS_BODY: Look = { shirt: "#f2b632", shorts: "#4d5566", shoes: "#2f2a2a", hair: "none", long: true };
/** Toward the mint: a green cap, its peak toward the neighbour (our left), a mint leaf on it. */
const MINT_CAP = (
  <g>
    <path d="M -158 -92 Q -170 -214 0 -218 Q 170 -214 158 -92 Q 80 -142 0 -142 Q -80 -142 -158 -92 Z" fill="#2f9e4e" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -30 -142 Q -150 -170 -226 -108 Q -140 -96 -62 -112 Z" fill="#1f7a3a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <g transform="translate(46 -180) rotate(24)"><ellipse rx={26} ry={14} fill="#7fd66a" stroke={INK} strokeWidth={5} /><path d="M -20 0 L 20 0" stroke={INK} strokeWidth={3} /></g>
    <circle cx={0} cy={-218} r={12} fill="#1f7a3a" stroke={INK} strokeWidth={6} />
  </g>
);
/** Toward the plain: a white knitted cap, the one الحاج wears. */
const PLAIN_CAP = (
  <g>
    <path d="M -150 -100 Q -152 -214 0 -218 Q 152 -214 150 -100 Q 0 -128 -150 -100 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -118 -152 Q 0 -170 118 -152 M -80 -188 Q 0 -200 80 -188" stroke="#c9ced8" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
/** A wink, the eye on our right shut. */
const wink = (skin: string) => (
  <g>
    <ellipse cx={64} cy={-14} rx={58} ry={68} fill={skin} />
    <path d="M 24 -2 Q 64 -40 104 -2" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
  </g>
);
type Side = "mint" | "plain" | "own";
const wLook = (side: Side, winks = false): Look => side === "own"
  ? { ...WS_BODY, hair: "tuft", headSkin: "#ffe7cf" }
  : { ...WS_BODY, headSkin: side === "mint" ? MINT_SKIN : "#ffffff", over: <>{winks ? wink(side === "mint" ? MINT_SKIN : "#ffffff") : null}{side === "mint" ? MINT_CAP : PLAIN_CAP}</> };
/** Stopped in the middle: the mint half on our left (its face is the figure's), the plain half on our right (`face`). */
const halfLook = (face: FaceSpec, t: number): Look => ({ ...WS_BODY, headSkin: MINT_SKIN, over: (
  <g>
    <clipPath id="ws-right"><rect x={0} y={-460} width={460} height={920} /></clipPath>
    <clipPath id="ws-left"><rect x={-460} y={-460} width={460} height={920} /></clipPath>
    <g clipPath="url(#ws-right)"><BigHead face={face} hair="none" skin="#ffffff" t={t} over={PLAIN_CAP} /></g>
    <g clipPath="url(#ws-left)">{MINT_CAP}</g>
    <path d="M 0 -226 L 0 172" stroke={INK} strokeWidth={7} strokeDasharray="20 14" />
  </g>
) });
const WF = {
  /** Yes, yes, all smiles (the mint side). */
  yes: { eyes: "happy", brows: "up", mouth: "grin" },
  winking: { eyes: "open", brows: "one", mouth: "grin" },
  /** Grave, as the plain side should be. */
  grave: { eyes: "half", brows: "angry", mouth: "flat" },
  caught: { eyes: "bulge", brows: "worried", mouth: "wobble", sweat: 3 },
  forced: { eyes: "bulge", brows: "up", mouth: "grin", sweat: 2 },
  lost: { eyes: "open", brows: "worried", mouth: "frown" },
  own: { eyes: "open", brows: "none", mouth: "smile" },
} satisfies Record<string, FaceSpec>;
/** A face with its eyes toward the neighbour (our left) or toward الحاج, and the mouth that speaks. */
const facing = (f: FaceSpec, side: Side, open = 0): FaceSpec => look(f, side === "mint" ? -0.85 : 0.85, 0, open);

/** A flip of his head that began `since` seconds ago: how squeezed it is now, whether it has turned, whether it is
 * turning. */
const flipped = (since: number, d = 0.18) => {
  const f = Math.max(0, Math.min(1, since / d));
  return { k: Math.max(0.06, Math.abs(Math.cos(f * Math.PI))), past: f >= 0.5, on: f > 0 && f < 1 };
};
/** The lines of a head that turns, around it (its centre, its radius). */
const Whirl: React.FC<{ at: Pt; r: number; k: number }> = ({ at: [x, y], r, k }) => (k <= 0.02 ? null : (
  <g transform={`translate(${x} ${y})`} opacity={Math.min(1, k)} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round">
    {[-1, 1].map((s) => <g key={s}><path d={`M ${s * (r + 26)} -70 Q ${s * (r + 60)} 0 ${s * (r + 26)} 70`} /><path d={`M ${s * (r + 64)} -36 Q ${s * (r + 84)} 0 ${s * (r + 64)} 36`} /></g>)}
  </g>
));

/** A glass of tea, its base at (0, 6): mint (its sprig, a bunch of it: `bunch`), plain (`leaf`: one leaf of mint
 * floats on it), or empty; `stir`: a spoon that turns in it. */
const SPRIG: [number, number, number][] = [[-14, -70, -40], [12, -78, 35], [-4, -98, -10], [-24, -88, -62], [22, -96, 52]];
const Chai: React.FC<{ kind: "mint" | "plain" | "empty"; t?: number; s?: number; bunch?: boolean; leaf?: boolean; stir?: boolean; steam?: boolean }> = ({ kind, t = 0, s = 1, bunch, leaf, stir, steam = kind !== "empty" }) => (
  <g transform={`scale(${s})`}>
    {steam ? [0, 1].map((i) => <path key={i} d={`M ${-8 + i * 16} -62 q ${10 * Math.sin(t * 3 + i * 2)} -16 0 -32 q ${-10 * Math.sin(t * 3 + i * 2)} -16 0 -30`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />) : null}
    {stir ? <path d={`M ${Math.sin(t * 9) * 7} -30 L ${Math.sin(t * 9) * 12} -86`} stroke="#c9ced8" strokeWidth={6} strokeLinecap="round" /> : null}
    <path d="M -21 -54 L 21 -54 L 15 6 L -15 6 Z" fill="#f4fbff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {kind === "empty" ? <path d="M -15.4 -6 L 15.4 -6 L 14.8 0 L -14.8 0 Z" fill="#e6c58e" opacity={0.7} />
      : <path d="M -18.4 -38 L 18.4 -38 L 13.6 2.5 L -13.6 2.5 Z" fill={kind === "mint" ? "#b8542a" : "#8e2412"} />}
    {leaf ? <ellipse cx={4} cy={-40} rx={10} ry={4.5} fill="#3fae52" stroke={INK} strokeWidth={2.5} /> : null}
    <path d="M -15 -48 L -12 -10" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    {kind === "mint" ? (
      <g transform={bunch ? "translate(0 -10) scale(1.45)" : undefined}>
        <path d="M -2 -38 Q -6 -70 -6 -100 M 2 -38 Q 10 -66 20 -94 M -2 -42 Q -16 -62 -26 -86" stroke="#2f7d3a" strokeWidth={4} fill="none" strokeLinecap="round" />
        {SPRIG.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={12} ry={6.5} fill="#3fae52" stroke={INK} strokeWidth={3.5} transform={`rotate(${r} ${x} ${y})`} />)}
      </g>
    ) : null}
  </g>
);
/** What he holds against his chest, in his own measure: glasses piled up (mint and plain, one after the other). */
const STACK: Pt[] = [[-46, -206], [0, -206], [46, -206], [-23, -266], [23, -266], [-23, -326], [23, -326], [0, -386]];
const Stack: React.FC<{ n: number; t: number; empty?: boolean; wobble?: number; last?: number }> = ({ n, t, empty, wobble = 0, last = 1 }) => (
  <g>
    {STACK.slice(0, n).map(([x, y], i) => (
      <g key={i} transform={`translate(${x + Math.sin(t * 40 + i) * 5 * wobble} ${y}) rotate(${Math.sin(t * 33 + i * 2) * 7 * wobble}) scale(${i === n - 1 ? last : 1})`}>
        <Chai kind={empty ? "empty" : i % 2 ? "plain" : "mint"} t={t + i} s={0.95} steam={false} />
      </g>
    ))}
  </g>
);
/** His own taste, at last: a small cup of coffee on its saucer, its foot at (0, 0). */
const Coffee: React.FC<{ t: number; s?: number }> = ({ t, s = 1.7 }) => (
  <g transform={`scale(${s})`}>
    {[0, 1].map((i) => <path key={i} d={`M ${-6 + i * 12} -40 q ${7 * Math.sin(t * 3 + i * 2)} -12 0 -24 q ${-7 * Math.sin(t * 3 + i * 2)} -12 0 -22`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />)}
    <ellipse cx={0} cy={-2} rx={32} ry={8} fill="#f4f4f4" stroke={INK} strokeWidth={5} />
    <path d="M 16 -26 q 15 0 13 10 q -2 9 -15 6" fill="none" stroke={INK} strokeWidth={5} />
    <path d="M -19 -32 L 19 -32 Q 19 -4 0 -4 Q -19 -4 -19 -32 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={-32} rx={19} ry={5} fill="#4a2a18" stroke={INK} strokeWidth={4} />
  </g>
);

const [W_FEET, W_S] = [1440, 0.9];                                         // where he stands, and how big he is
const [W_AT_J, W_LINE, W_AT_G] = [436, 540, 628];                          // at the neighbour's table, on the line, at الحاج's
const WG = 884;                                                            // الحاج's chair
const [W_TABLE, W_TOP] = [64, 1222];                                       // the neighbour's table (from him), the top of it
const J_MINT: Pt = [JX + W_TABLE + 62, W_TOP - 4];                         // his glass of mint on it
const W_HEAD = (x: number, y = W_FEET, s = W_S): Pt => [x, y - 534 * s];
const wIn = (x: number, y = W_FEET) => ([px, py]: Pt): Pt => [(px - x) / W_S, (py - y) / W_S];
/** الحاج's hand when he holds a glass out to the one standing at his side (his own measure). */
const G_GIVES: Pt = [-150, -200];
const W_TITLE = <SketchTitle x={540} y={430} lines={[{ text: "أبو", size: 150 }, { text: "وشّين!!", band: true, size: 150 }]} />;
/** The left arm out at the neighbour; a glass held up in the left hand, in the right one. */
const AIM_L = P([-96, 8], [14, -8], [-10, 4], [12, -4], -6, -4);
const UP_L = P([-40, -100], [14, -8], [-8, 2], [8, -2], -4, 0);
const UP_R = P([-14, 8], [40, 100], [-8, 2], [8, -2], 4, 0);
const AWAY_L = P([-100, 6], [30, 60], [-8, 2], [8, -2], 6, 4);              // the mint held as far from الحاج as he can
const glassIn = (kind: "mint" | "plain", t: number) => <g transform="translate(0 -24)"><Chai kind={kind} t={t} s={1.5} steam={false} /></g>;
/** A glass in الحاج's hand. */
const held = (t: number, leaf = false, stir = false) => <g transform="translate(0 -14)"><Chai kind="plain" t={t} s={1.5} leaf={leaf} stir={stir} /></g>;

/** The neighbour's round café table, its top at (x, W_TOP). */
const RoundTable: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${W_TOP})`}>
    <rect x={-13} y={14} width={26} height={166} fill="#6f7786" stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={184} rx={74} ry={16} fill="#6f7786" stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={12} rx={146} ry={30} fill="#b9b1a2" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={0} rx={146} ry={30} fill="#efe8da" stroke={INK} strokeWidth={8} />
  </g>
);
/** The chalk line on the ground between the two camps; `erase`: rubbed out. */
const CHALK = "M 540 1194 Q 530 1420 548 1620 Q 562 1800 552 1980";
const Chalk: React.FC<{ erase?: number }> = ({ erase = 0 }) => (
  <g>
    <path d={CHALK} stroke="#ffffff" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray="70 12 34 9" opacity={0.92 * (1 - 0.9 * erase)} />
    {erase > 0 ? <path d={CHALK} stroke="#ffffff" strokeWidth={84} fill="none" opacity={0.16 * erase} strokeLinecap="round" /> : null}
  </g>
);
/** A café chair seen from the front, its feet at (x, y): its `back`, behind the one who sits on it, then its `seat` and
 * front legs, over him (and under his legs: SeatedLegs). */
const CafeChair: React.FC<{ x: number; y: number; s?: number; part: "back" | "seat" }> = ({ x, y, s = W_S, part }) => {
  const wood = "#b07a4a";
  const wooden = (path: string) => <><path d={path} stroke={INK} strokeWidth={30} strokeLinecap="round" fill="none" /><path d={path} stroke={wood} strokeWidth={16} strokeLinecap="round" fill="none" /></>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {part === "back" ? (
        <>
          <ellipse cx={0} cy={6} rx={150} ry={18} fill="rgba(20,12,30,.22)" />
          {wooden("M -92 -200 L -92 -428 M 92 -200 L 92 -428 M -84 -40 L -84 -200 M 84 -40 L 84 -200")}
          <rect x={-104} y={-432} width={208} height={42} rx={10} fill={wood} stroke={INK} strokeWidth={8} />
          <rect x={-104} y={-332} width={208} height={26} rx={8} fill={wood} stroke={INK} strokeWidth={8} />
        </>
      ) : (
        <>
          <rect x={-116} y={-216} width={232} height={30} rx={8} fill={wood} stroke={INK} strokeWidth={8} />
          {wooden("M -104 -190 L -108 -6 M 104 -190 L 108 -6")}
        </>
      )}
    </g>
  );
};
/** The café: the line, the neighbour behind his table (`jx`: where he sits), what is on it, الحاج, and the one who
 * goes from one to the other; `zoom`: a closer shot. */
const Camps: React.FC<{ jx?: number; jar: React.ReactNode; hagg: React.ReactNode; him?: React.ReactNode; on?: React.ReactNode; behind?: React.ReactNode; over?: React.ReactNode; erase?: number; zoom?: [number, number, number] }> = ({ jx = JX, jar, hagg, him, on, behind, over, erase = 0, zoom }) => (
  <g transform={zoomed(zoom)}>
    <Chalk erase={erase} />
    {behind}
    <ChairBack x={jx} />
    {jar}
    <RoundTable x={jx + W_TABLE} />
    {on}
    {hagg}
    {him}
    {over}
  </g>
);
const camps = (zoom?: [number, number, number]) => street(B_VIEW, () => ({ win: 0, zoom }));
/** The neighbour, seated at his table at `jx`, his hand on a point of the picture (or in his lap). */
const jarAt = (jx: number, hand: Pt | null, face: FaceSpec, t: number, right?: React.ReactNode, lean = 0) => (
  <Hany x={jx} y={SITS} s={B_S} half pose={hand ? holds([-60, -200], inFig(jx, SITS)(hand), { lean }) : sat({ lean })} look={JAR} t={t} face={face} right={right} />
);

const WISHSHEN_SCENES: Record<string, Scene> = {
  // The café: the neighbour's mint, الحاج's plain tea, the chalk line between them. In the café's door, one who listens
  // to both, his head turning from one to the other.
  debate: { set: "street", back: camps(), draw: (_u, t, at, _cover, _film, talk) => {
    const title = at(0) < -0.15;
    const gSays = at(2) > -0.1;
    const up = ease(at(1), -0.15, 0.15) * (1 - ease(at(2), -0.3, 0.1));     // « مالوش طعم! »: his mint, up
    const cup: Pt = [lerp(J_MINT[0], JX + 176, up), lerp(J_MINT[1] - 24, 980, up)];
    const turn = flipped(at(2) + 0.3);                                       // the one at the door turns to الحاج
    const side: Side = turn.past ? "plain" : "mint";
    return (
      <>
        <Camps
          jar={jarAt(JX, up > 0.02 ? cup : null, look(gSays ? JF.wary : FACES.joy, gSays ? 0.95 : 0.4, gSays ? 0 : -0.3, talk("jar")), t, up > 0.02 ? glassIn("mint", t) : null)}
          on={up > 0.02 ? null : <g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
          hagg={<Hagg x={WG} y={STANDS} face={look(gSays ? DEADPAN : SERENE, -0.2, 0.9, talk("hagg"))} t={t} holding={held(t, false, true)} />}
          behind={<Hany x={526} y={1192} s={0.42} shadow={false} pose={POSES.stand} look={wLook(side)} turn={turn.k} face={facing(title ? WF.winking : WF.yes, side)} t={t} />}
        />
        {title ? W_TITLE : null}
      </>
    );
  } },
  // He slides to the neighbour's table: green, a wink. He gets a glass of mint.
  mint: { set: "street", back: camps(), draw: (u, t, at, _cover, _film, talk) => {
    const k = ease(u, -0.05, 0.32);
    const [x, y, s] = [lerp(526, W_AT_J, k), lerp(1192, W_FEET, k), lerp(0.42, W_S, k)];
    const winks = at(0) > 0.1 && at(1) < -0.2;
    const sweep = at(2) > -0.1 && at(2) < 1.0;                               // « ميّة سخنة! »
    const push = ease(at(2), 1.0, 1.35);                                     // the neighbour pushes a glass to him
    const takes = at(2) > 1.45;
    const second: Pt = [lerp(J_MINT[0] - 50, J_MINT[0] + 76, push), J_MINT[1]];
    const reachK = ease(at(2), 1.25, 1.45);
    const pose = k < 1 ? { ...P([-120, -10], [120, 10], [-26, 8], [26, -8], -10, 0) }
      : takes ? UP_L
      : reachK > 0 ? holds(wIn(x)([second[0], second[1] - 40]), [14, -190])
      : sweep ? POSE.ask : AIM_L;
    return (
      <Camps
        jar={jarAt(JX, push > 0 && push < 1 ? [second[0] - 30, second[1] - 30] : null, look(FACES.joy, 0.9, -0.1), t)}
        on={<>
          <g transform={`translate(${J_MINT[0] - 50} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>
          {push > 0 && !takes ? <g transform={`translate(${second[0]} ${second[1]})`}><Chai kind="mint" t={t + 1} s={1.6} /></g> : null}
        </>}
        hagg={<Hagg x={WG} y={STANDS} face={look(DEADPAN, -0.3, 0.9)} t={t} holding={held(t, false, true)} />}
        him={<>
          <Hany x={x} y={y} s={s} pose={pose} look={wLook("mint", winks)} face={facing(winks ? WF.winking : WF.yes, "mint", talk("wishshen"))} t={t}
            left={takes ? glassIn("mint", t) : k >= 1 && !sweep && reachK <= 0 ? FINGER : null} />
          {k > 0.05 && k < 0.95 ? <><Marks x={x + 120} y={y - 300} r={60} n={3} from={-20} span={40} /><Marks x={x + 150} y={y - 120} r={60} n={3} from={-20} span={40} /></> : null}
        </>}
      />
    );
  } },
  // Over the line: fwip, white, grave. The mint held away from الحاج; a glass of plain in the other hand.
  plain: { set: "street", back: camps(), draw: (u, t, at, _cover, _film, talk) => {
    const hop = ease(u, -0.05, 0.34);
    const x = lerp(W_AT_J, W_AT_G, hop);
    const turn = flipped(u - 0.06);
    const side: Side = turn.past ? "plain" : "mint";
    const give = ease(at(2), 1.0, 1.35) * (1 - ease(at(2), 1.55, 1.85));    // الحاج holds out a glass of plain
    const has = at(2) > 1.45;
    const wag = at(2) > -0.1 && at(2) < 1.0;                                 // « ما يفهمش في الشاي! »
    const right: [number, number] = has ? [40, 100] : give > 0.3 ? [120, -20] : wag ? [150, 20] : [14, -8];
    return (
      <Camps
        jar={jarAt(JX, null, look(at(1) > 0 ? JF.wary : FACES.calm, 0.95, -0.1), t)}
        on={<g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
        hagg={<Hagg x={WG} y={STANDS} face={look(at(1) > 0 ? { ...SERENE, eyes: "half" } : RAISED, -0.85, 0)} t={t} offer={give} to={G_GIVES} holding={held(t)} />}
        him={<>
          <Hany x={x} y={W_FEET} s={W_S} pose={{ ...AWAY_L, armR: right, lift: Math.sin(hop * Math.PI) * 60 }} look={wLook(side)} turn={turn.k} t={t}
            face={facing(side === "plain" ? WF.grave : WF.yes, side, talk("wishshen"))} left={glassIn("mint", t)} right={has ? glassIn("plain", t) : wag ? FINGER : null} />
          <Whirl at={W_HEAD(x)} r={150 * W_S} k={turn.on ? 1 : 0} />
        </>}
      />
    );
  } },
  // On the line, one foot in each camp: fwip, to the mint, the glass up.
  flipmint: { set: "street", back: camps(), draw: (u, t, _at, _cover, _film, talk) => {
    const turn = flipped(u);
    const side: Side = turn.past ? "mint" : "plain";
    return (
      <Camps
        jar={jarAt(JX, [JX + 120, 1010], look(FACES.joy, 0.9, -0.2), t, glassIn("mint", t))}
        hagg={<Hagg x={WG} y={STANDS} face={look(DEADPAN, -0.85, 0)} t={t} holding={held(t)} />}
        him={<>
          <Hany x={W_LINE} y={W_FEET} s={W_S} pose={{ ...UP_L, legL: [-24, 8], legR: [24, -8] }} look={wLook(side)} turn={turn.k} t={t}
            face={facing(side === "mint" ? WF.yes : WF.grave, side, talk("wishshen"))} left={glassIn("mint", t)} right={glassIn("plain", t)} />
          <Whirl at={W_HEAD(W_LINE)} r={150 * W_S} k={turn.on ? 1 : 0} />
        </>}
      />
    );
  } },
  // Fwip, to the plain.
  flipplain: { set: "street", back: camps(), draw: (u, t, _at, _cover, _film, talk) => {
    const turn = flipped(u);
    const side: Side = turn.past ? "plain" : "mint";
    return (
      <Camps
        jar={jarAt(JX, null, look(JF.wary, 0.95, 0), t)}
        on={<g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
        hagg={<Hagg x={WG} y={STANDS} face={look(SERENE, -0.85, 0)} t={t} holding={held(t)} offer={0.35} to={G_GIVES} />}
        him={<>
          <Hany x={W_LINE} y={W_FEET} s={W_S} pose={{ ...UP_R, legL: [-24, 8], legR: [24, -8] }} look={wLook(side)} turn={turn.k} t={t}
            face={facing(side === "plain" ? WF.grave : WF.yes, side, talk("wishshen"))} left={glassIn("mint", t)} right={glassIn("plain", t)} />
          <Whirl at={W_HEAD(W_LINE)} r={150 * W_S} k={turn.on ? 1 : 0} />
        </>}
      />
    );
  } },
  // Left, right, left, faster and faster, a glass from each side every time; then his body goes left, and his head
  // does not follow.
  fast: { set: "street", back: camps(), draw: (u, t) => {
    const flips = [0.2, 0.75, 1.2, 1.55];
    const done = flips.filter((a) => u - a >= 0.09).length;
    const now = flips.map((a) => flipped(u - a, 0.16)).find((f) => f.on);
    const side: Side = done % 2 ? "mint" : "plain";
    const lurch = ease(u, 1.85, 2.05);
    const x = lerp(W_LINE, 452, lurch);
    const n = Math.min(6, 2 + done);
    const fresh = done > 0 ? pop(u, flips[done - 1] + 0.05, 0.3) : 1;
    return (
      <Camps
        jar={jarAt(JX, side === "mint" && done > 0 ? [JX + 150, 1060] : null, look(FACES.joy, 0.9, 0), t)}
        on={<g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
        hagg={<Hagg x={WG} y={STANDS} face={look(SERENE, -0.85, 0)} t={t} holding={held(t)} offer={side === "plain" && done > 0 ? 0.6 : 0} to={G_GIVES} />}
        him={<>
          <Hany x={x} y={W_FEET} s={W_S} pose={{ ...HUG, lean: -12 * lurch, legL: [-24, 8], legR: [24, -8] }} look={wLook(side)} turn={now ? now.k : 1} t={t}
            face={facing(side === "plain" ? (lurch > 0.5 ? WF.caught : WF.grave) : WF.yes, side)} front={<Stack n={n} t={t} last={fresh} wobble={u > 2.1 ? 1 - ease(u, 2.1, 2.4) : 0} />} />
          <Whirl at={W_HEAD(x)} r={150 * W_S} k={now ? 1.2 : 0} />
        </>}
      />
    );
  } },
  // His body at the neighbour's, his head still white: « سادة!… قصدي… نعناع! ». The neighbour narrows his eyes; a glance at
  // الحاج while he asks.
  mixed: { set: "street", back: camps(), draw: (_u, t, at, _cover, _film, talk) => {
    const fixes = flipped(at(2) + 0.12);                                     // « نعناع! »: the head catches up
    const glance = flipped(at(3) - 0.5);                                     // « إنت كنت بتقول إيه للحاج؟ »: a glance at الحاج
    const side: Side = glance.past ? "plain" : fixes.past ? "mint" : "plain";
    const face = glance.past ? WF.caught : fixes.past ? WF.forced : at(1) > -0.1 ? WF.caught : WF.grave;
    const asks = at(3) > -0.1;
    return (
      <Camps
        jar={jarAt(JX, asks ? [JX + 150, 1040] : null, look(asks ? JF.cross : at(0) > 0 ? FACES.shock : FACES.joy, 0.95, 0, talk("jar")), t, asks ? FINGER : null, asks ? 8 : 0)}
        on={<g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
        hagg={<Hagg x={WG} y={STANDS} face={look(at(0) > 0 ? RAISED : SERENE, -0.85, 0)} t={t} holding={held(t)} />}
        him={<>
          <Hany x={452} y={W_FEET} s={W_S} pose={{ ...HUG, lean: -10 }} look={wLook(side)} turn={fixes.on ? fixes.k : glance.on ? glance.k : 1} t={t}
            face={look(face, glance.past ? 0.9 : -0.85, 0, talk("wishshen"))} front={<Stack n={6} t={t} />} />
          <Whirl at={W_HEAD(452)} r={150 * W_S} k={fixes.on || glance.on ? 1 : 0} />
        </>}
      />
    );
  } },
  // Fwip: green, all smiles: « إنك أستاذ الشاي! ». الحاج has heard.
  flatter: { set: "street", back: camps(), draw: (_u, t, at, _cover, _film, talk) => {
    const turn = flipped(at(0) + 0.3);
    const side: Side = turn.past ? "mint" : "plain";
    const master = at(1) > -0.1;
    return (
      <Camps
        jar={jarAt(JX, null, look(master ? FACES.smug : JF.wary, 0.95, master ? -0.4 : 0), t)}
        on={<>
          <g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>
          {master ? <><Shine x={JX - 120} y={760} r={30} t={t} /><Shine x={JX + 130} y={720} r={24} t={t + 1} /><Shine x={JX + 40} y={650} r={20} t={t + 2} /></> : null}
        </>}
        hagg={<Hagg x={WG} y={STANDS} face={look(master ? DEADPAN : SERENE, -0.85, master ? 0 : 0.8)} t={t} holding={held(t)} />}
        him={<>
          <Hany x={452} y={W_FEET} s={W_S} pose={{ ...HUG, lean: -10 }} look={wLook(side)} turn={turn.k} t={t}
            face={facing(side === "mint" ? WF.yes : WF.caught, side, talk("wishshen"))} front={<Stack n={6} t={t} />} />
          <Whirl at={W_HEAD(452)} r={150 * W_S} k={turn.on ? 1 : 0} />
        </>}
      />
    );
  } },
  // الحاج, who has heard everything: one eyebrow goes up.
  brow: { set: "street", back: camps([1.9, WG - 40, 880]), draw: (u, t) => {
    const up = u > 0.3;
    return (
      <Camps zoom={[1.9, WG - 40, 880]}
        jar={jarAt(JX, null, look(FACES.smug, 0.95, -0.4), t)}
        hagg={<>
          <Hagg x={WG} y={STANDS} face={look({ eyes: "half", brows: up ? "one" : "none", mouth: "flat" }, -0.9, 0)} t={t} holding={held(t)} />
          {up && u < 0.75 ? <Marks x={WG + 40} y={STANDS - 452 * 0.95 - 70} r={70} n={3} from={-60} span={50} /> : null}
        </>}
        him={<Hany x={452} y={W_FEET} s={W_S} pose={{ ...HUG, lean: -10 }} look={wLook("mint")} t={t} face={facing(WF.yes, "mint")} front={<Stack n={6} t={t} />} />}
      />
    );
  } },
  // Both look at him: whom is he with?
  ask: { set: "street", back: camps(), draw: (u, t, _at, _cover, _film, talk) => {
    const eyes = Math.sin(u * 7) > 0 ? -0.9 : 0.9;
    return (
      <Camps
        jar={jarAt(JX, [JX + 170, 1020], look(JF.cross, 0.95, 0, talk("jar")), t, FINGER, 10)}
        on={<g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
        hagg={<Hagg x={WG} y={STANDS} face={look({ eyes: "half", brows: "one", mouth: "flat" }, -0.9, 0, talk("hagg"))} t={t} holding={held(t)} />}
        him={<Hany x={W_LINE} y={W_FEET} s={W_S} pose={{ ...HUG, legL: [-24, 8], legR: [24, -8], lift: Math.abs(Math.sin(t * 22)) * 6 }} look={wLook("mint")} t={t}
          face={look(WF.caught, eyes, 0)} front={<Stack n={6} t={t} wobble={0.4} />} />}
      />
    );
  } },
  // His head spins like a top, roars… and stops in the middle: half green and smiling, half white and frowning.
  // (The cover: that head, under the title.)
  spin: { set: "street", still: 2, back: camps(), draw: (u, t, at, _cover, _film, talk) => {
    const frozen = at(0) === at(1);
    const v = frozen ? 2 : u;
    const p = ease(v, 0.1, 1.4);
    const angle = p * Math.PI * 14;                                          // seven turns
    const spinning = v > 0.1 && v < 1.4;
    const side: Side = Math.floor(angle / Math.PI + 0.5) % 2 === 0 ? "mint" : "plain";
    const settle = v >= 1.4 ? Math.sin((v - 1.4) * 22) * 9 * Math.exp(-(v - 1.4) * 3.5) : 0;
    const tea = !frozen && at(2) > -0.1;                                     // « الشاي! »
    const open = frozen ? 0 : talk("wishshen");
    const half = halfLook(look({ ...WF.grave, mouth: tea ? "grin" : "frown" }, 0.85, 0, open), t);
    return (
      <>
        <Camps
          jar={jarAt(JX, null, look(DEADPAN, 0.95, 0), t)}
          on={<g transform={`translate(${J_MINT[0]} ${J_MINT[1]})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
          hagg={<Hagg x={WG} y={STANDS} face={look(DEADPAN, -0.9, 0)} t={t} holding={held(t)} />}
          him={<>
            <Hany x={W_LINE} y={W_FEET} s={W_S} pose={{ ...HUG, head: settle, legL: [-24, 8], legR: [24, -8], lift: tea ? Math.abs(Math.sin(at(2) * 9)) * 30 * (1 - ease(at(2), 0.4, 0.8)) : 0 }}
              look={spinning ? wLook(side) : half} turn={spinning ? Math.max(0.06, Math.abs(Math.cos(angle))) : 1} t={t}
              face={spinning ? facing(side === "mint" ? WF.yes : WF.grave, side) : look(tea ? WF.yes : WF.forced, -0.85, 0, open)} front={<Stack n={6} t={t} wobble={spinning ? 0.8 : 0} />} />
            <Whirl at={W_HEAD(W_LINE)} r={150 * W_S} k={spinning ? 1.4 : 0} />
            {spinning ? <Marks x={W_LINE} y={W_HEAD(W_LINE)[1]} r={210} n={6} from={-170} span={160} /> : null}
          </>}
        />
        {frozen ? W_TITLE : null}
      </>
    );
  } },
  // The two of them look at each other and burst out laughing; the neighbour slides his table over the line, rubs it out,
  // and drops a leaf of mint into الحاج's glass, who lets it. The other one is left standing, his arms full of empty
  // glasses.
  laugh: { set: "street", back: camps(), draw: (u, t) => {
    const slide = ease(u, 0.95, 1.35);
    const jx = lerp(JX, 560, slide);
    const x = lerp(W_LINE, 250, ease(u, 1.0, 1.4));
    const leaf = ease(u, 1.5, 1.9);
    const glass = glassOf(WG, STANDS);
    const from: Pt = [jx + 160, 1010];
    const laughing = u < 1.0 || u > 2.0;
    const shake = laughing ? Math.sin(t * 30) * 4 : 0;
    return (
      <Camps jx={jx} erase={ease(u, 1.05, 1.4)}
        jar={jarAt(jx, leaf > 0 && leaf < 1 ? [lerp(from[0], glass[0] - 30, leaf * 0.5), 1010] : null, look(laughing ? FACES.joy : SERENE, 0.9, 0), t, null, shake)}
        hagg={<Hagg x={WG} y={STANDS} face={look(laughing ? FACES.joy : { ...SERENE, eyes: "closed" }, -0.9, 0)} t={t} holding={held(t, u > 1.9)} />}
        him={<>
          <Hany x={x} y={W_FEET} s={W_S} pose={{ ...HUG, lean: u > 1.0 && u < 1.4 ? -14 : 0 }} look={halfLook(look(WF.lost, 0.6, 0.6), t)} t={t}
            face={look(WF.lost, -0.4, 0.6)} front={<Stack n={6} t={t} empty />} />
          {u > 1.0 && u < 1.4 ? <Marks x={x + 140} y={W_FEET - 300} r={70} n={3} from={-20} span={40} /> : null}
        </>}
        over={<>
          {leaf > 0 && leaf < 1 ? <g transform={`translate(${lerp(from[0], glass[0], leaf)} ${lerp(from[1], glass[1] - 70, leaf) - Math.sin(leaf * Math.PI) * 90}) rotate(${leaf * 300})`}><ellipse rx={14} ry={7} fill="#3fae52" stroke={INK} strokeWidth={4} /></g> : null}
          {u > 1.9 && u < 2.3 ? <Marks x={glass[0]} y={glass[1] - 70} r={44} n={4} from={-150} span={120} /> : null}
        </>}
      />
    );
  } },
  // الحاج, without raising his eyes, pulls out a chair for him: « اقعد… بس بوشّ واحد. » (The picture stays under the
  // hadith's card.)
  chair: { set: "street", back: camps(), draw: (_u, t, at, _cover, _film, talk) => {
    const pull = ease(at(0), -0.6, -0.1);                                    // the click of the chair, before « اقعد… »
    const reachK = ease(at(0), -1.1, -0.6) * (1 - ease(at(0), 0.05, 0.4));
    const cx = lerp(420, 296, pull);
    const one = at(1) > -0.1;                                                // « بس بوشّ واحد. »
    const sits = ease(at(1), 0.9, 1.3);                                      // in the beat after the line, before the card
    const shoulder: Pt = [WG - 62 * 0.95, STANDS - 322 * 0.95];
    const rail: Pt = [cx + 60, W_FEET - 410 * W_S];
    const own = wLook("own");
    return (
      <Camps jx={560} erase={1}
        jar={jarAt(560, null, look(SERENE, -0.6, 0.2), t)}
        on={<g transform={`translate(${560 + W_TABLE + 70} ${W_TOP - 4})`}><Chai kind="mint" bunch t={t} s={1.6} /></g>}
        hagg={<Hagg x={WG} y={STANDS} face={look(SERENE, -0.3, 0.9, talk("hagg"))} t={t} holding={one ? FINGER : held(t, true)} offer={one ? 1 : 0} to={[-140, -400]} />}
        him={<>
          <CafeChair x={cx} y={W_FEET} part="back" />
          {sits > 0.5 ? <Hany x={cx} y={W_FEET - (214 - 188) * W_S} s={W_S} half shadow={false} pose={holds([-64, -176], [64, -176])} look={own} t={t} face={look(SERENE, 0.6, 0)} /> : null}
          <CafeChair x={cx} y={W_FEET} part="seat" />
          {sits > 0.5
            ? <><SeatedLegs x={cx} y={W_FEET} look={own} /><g transform={`translate(128 ${W_FEET + 206 * W_S}) scale(${W_S})`}><Stack n={6} t={t} empty /></g></>
            : <Hany x={lerp(250, cx, sits * 2)} y={W_FEET} s={W_S} pose={{ ...HUG }} look={halfLook(look(WF.lost, 0.6, 0.4), t)} t={t} face={look(one ? WF.lost : RAISED, 0.7, 0.2)} front={<Stack n={6} t={t} empty />} />}
          {reachK > 0.02 ? <LongArm from={shoulder} to={[lerp(shoulder[0], rail[0], reachK), lerp(shoulder[1], rail[1], reachK)]} sleeve="#dfe7f2" /> : null}
        </>}
      />
    );
  } },
  // Under the verse: the long table of the café, the three of them; his head on one face, his own, no cap; in front of him
  // what he really likes.
  one: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (_u, t, at) => {
    const raise = ease(at(0), 0.2, 0.7);
    return (
      <AtTable
        j={<Hany x={JX} y={SITS} s={B_S} half pose={sat()} look={JAR} t={t} face={look(SERENE, 0.8, 0.2)} />}
        g={<Hagg x={GX} y={STANDS} face={look(SERENE, -0.6, 0.2)} t={t} holding={held(t, true)} sip={Math.max(0, Math.sin(t * 0.8)) ** 2 * 0.6} />}
        b={<Hany x={BX} y={SITS} s={B_S} half pose={raise > 0.02 ? holds([-70, -200], bSat([lerp(B_CUP[0], 560, raise), lerp(B_CUP[1] - 20, 1040, raise)])) : sat()} look={wLook("own")} t={t}
          face={look(raise > 0.5 ? FACES.joy : WF.own, 0, 0.3)} right={raise > 0.02 ? <g transform="translate(0 -6)"><Coffee t={t} s={1.5} /></g> : null} />}
        on={<>
          <g transform={`translate(${J_CUP[0]} ${J_CUP[1]})`}><Chai kind="mint" bunch t={t} s={1.7} /></g>
          {raise > 0.02 ? null : <g transform={`translate(${B_CUP[0] + 30} ${B_CUP[1]})`}><Coffee t={t} /></g>}
        </>}
      />
    );
  } },
  // The three of them raise their glasses, and clink.
  end: { set: "street", back: street(B_VIEW, () => ({ win: 0 })), draw: (u, t, at) => {
    const up = ease(u, 0.0, 0.35);
    return (
      <>
        <CallBand id="nas-call-6" k={ease(at(0), -0.15, 0.25)} />
        <AtTable
          j={<Hany x={JX} y={SITS} s={B_S} half pose={holds([-60, -200], jSat([lerp(330, 440, up), lerp(1150, 1090, up)]))} look={JAR} t={t} face={look(FACES.joy, 0.7, 0)} right={glassIn("mint", t)} />}
          g={<Hagg x={GX} y={STANDS} face={look(FACES.joy, -0.6, 0)} t={t} holding={held(t, true)} offer={up} to={[(650 - GX) / 0.95, (1095 - STANDS) / 0.95]} />}
          b={<Hany x={BX} y={SITS} s={B_S} half pose={holds([-70, -200], bSat([lerp(560, 545, up), lerp(1120, 1085, up)]))} look={wLook("own")} t={t} face={look(FACES.joy, 0, -0.2)}
            right={<g transform="translate(0 -6)"><Coffee t={t} s={1.5} /></g>} />}
          on={u > 0.35 && u < 0.8 ? <Marks x={545} y={1070} r={40} n={5} from={15} span={150} /> : null}
        />
      </>
    );
  } },
};

// ------------------------------------------------------------------------------------------------ « يوم نحس!! » (7)

/** المتشائم: a navy suit, his hair combed flat with a parting; the collar and the red tie are on his chest (`SuitFront`). */
const NAHS: Look = {
  shirt: "#2b3a67", shorts: "#2b3a67", shoes: "#1d1d22", hair: "none", long: true,
  over: (
    <g>
      <path d="M -160 -58 Q -172 -206 0 -210 Q 172 -206 160 -58 Q 132 -146 -36 -150 L -58 -136 Q -118 -132 -160 -58 Z" fill="#1f1a17" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -58 -138 L -66 -200" stroke="#5b5048" strokeWidth={6} strokeLinecap="round" />
      <path d="M 10 -186 Q 70 -184 112 -150" stroke="#5b5048" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  ),
};
/** His white collar, his red tie and the lapels of his jacket, on his chest (the figure's measure, from his feet). */
const SuitFront: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M -44 -402 L 44 -402 L 0 -300 Z" fill="#fff" stroke={INK} strokeWidth={7} />
    <path d="M -12 -396 L 12 -396 L 9 -372 L -9 -372 Z" fill={RED} stroke={INK} strokeWidth={6} />
    <path d="M -9 -372 L 9 -372 L 19 -268 L 0 -244 L -19 -268 Z" fill={RED} stroke={INK} strokeWidth={6} />
    <path d="M -46 -400 L -6 -296 M 46 -400 L 6 -296" stroke="#1b2647" strokeWidth={8} strokeLinecap="round" />
  </g>
);
/** His folder, « CV » on it, its middle at the hand. */
const Folder: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`rotate(-8) scale(${s})`}>
    <rect x={-44} y={-58} width={88} height={112} rx={8} fill="#f2b632" stroke={INK} strokeWidth={7} />
    <text y={16} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={40} fill={INK}>CV</text>
  </g>
);
const NF = {
  calm: { eyes: "open", brows: "none", mouth: "flat" },
  dread: { eyes: "open", brows: "worried", mouth: "frown" },
  sure: { eyes: "half", brows: "worried", mouth: "flat" },
  omen: { eyes: "bulge", brows: "worried", mouth: "gasp", sweat: 2 },
  shut: { eyes: "closed", brows: "worried", mouth: "wobble", sweat: 1 },
  told: { eyes: "half", brows: "one", mouth: "grin" },
} satisfies Record<string, FaceSpec>;
/** A twitch at his left eye (our right), in the figure's measure: three short strokes beside it. */
const Twitch: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <g transform="translate(130 -600)" opacity={k}>
    {[[-6, -36, 20, -66], [26, -8, 64, -18], [22, 26, 58, 44]].map(([a, b, c, e], i) => <path key={i} d={`M ${a} ${b} L ${c} ${e}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />)}
  </g>
);

const N_DOOR = -420;                                                         // his door (the street's measure)
const N_WINDOWS = [-438, -162];                                              // his two windows upstairs
const N_VIEW = { door: -980, car: VIEW.car, stop: 548 };
const N_IN: Pt = [N_DOOR - N_VIEW.door, BASE + 8];                           // in his doorway (the door shot)
const N_OUT: Pt = [N_DOOR - N_VIEW.door, BASE + 66];                         // one step out, on the pavement
const N_S = 0.72;                                                             // his size on the pavement, further than the road
const N_LAMP: Pt = [LAMP[0] - N_VIEW.stop, LAMP[1] - 26];                    // the top of the lamp's hood (the stop shot)
const N_POLE = POLE - N_VIEW.stop;
const N_AT = 220;                                                            // where he waits for the microbus
const N_BUS = 660;                                                           // where the microbus stops
const N_STOPS = 400;                                                         // where it stops the next morning, at his door: its last window clear of the neighbour

/** His house, over the ironing shop of the street (the frame's left edge at the street's x0): his two windows upstairs
 * (`win`: their leaves shut), his door (`door`: 0 shut, 1 open), its step, his number. */
const HisHouse: React.FC<{ x0: number; door?: number; win?: number }> = ({ x0, door = 0, win = 0 }) => {
  const [dx, dw, top] = [N_DOOR - 100, 200, 690];
  const leaf = dw * (1 - 0.82 * door);
  return (
    <g transform={`translate(${-x0} 0)`}>
      <rect x={-600} y={340} width={600} height={BASE - 340} fill="#e9d3c0" stroke={INK} strokeWidth={9} />
      <rect x={-612} y={316} width={624} height={36} rx={6} fill="#c79b7b" stroke={INK} strokeWidth={8} />
      <rect x={-595} y={608} width={590} height={12} fill="#c79b7b" />
      {N_WINDOWS.map((x) => <UpperWindow key={x} x={x} y={470} k={win} lit={0} />)}
      <rect x={-232} y={872} width={144} height={168} rx={8} fill="#44506a" stroke={INK} strokeWidth={8} />
      <path d="M -160 872 L -160 1040 M -232 956 L -88 956" stroke={INK} strokeWidth={6} />
      <rect x={-246} y={1040} width={172} height={18} rx={6} fill="#c79b7b" stroke={INK} strokeWidth={6} />
      <path d="M -186 1040 L -192 1006 Q -160 990 -128 1006 L -134 1040 Z" fill="#c2603c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[[-176, 990], [-160, 976], [-142, 990]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill="#3fae52" stroke={INK} strokeWidth={5} />)}
      <rect x={dx - 18} y={top - 18} width={dw + 36} height={BASE - top + 18} rx={10} fill="#c79b7b" stroke={INK} strokeWidth={8} />
      <rect x={dx} y={top} width={dw} height={BASE - top} fill="#1d1712" stroke={INK} strokeWidth={8} />
      <rect x={dx} y={top} width={leaf} height={BASE - top} fill="#6b4a33" stroke={INK} strokeWidth={8} />
      {door < 0.5 ? <><rect x={dx + 18} y={top + 30} width={dw - 36} height={170} rx={6} fill="none" stroke="#4e3524" strokeWidth={6} /><circle cx={dx + dw - 24} cy={1060} r={9} fill="#f2b632" stroke={INK} strokeWidth={4} /></> : null}
      <rect x={N_DOOR + 122} y={760} width={60} height={44} rx={8} fill="#2f86e0" stroke={INK} strokeWidth={6} />
      <text x={N_DOOR + 152} y={795} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={34} fill="#fff">7</text>
      <rect x={dx - 34} y={BASE - 8} width={dw + 68} height={22} rx={5} fill="#cdbfa8" stroke={INK} strokeWidth={6} />
    </g>
  );
};
/** The black cat of the street: the street cat (`Cat`), in black, yellow eyes. Curled up in a lap: `CatCurl`. */
const CatCurl: React.FC<{ x: number; y: number; t: number; purr?: boolean }> = ({ x, y, t, purr }) => {
  const k = purr ? 1 + Math.sin(t * 26) * 0.025 : 1 + Math.sin(t * 2.4) * 0.02;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M 66 -6 Q 104 -10 92 -40 Q 80 -62 52 -52" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" /><path d="M 66 -6 Q 104 -10 92 -40 Q 80 -62 52 -52" stroke="#2a2a33" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={10} cy={-34} rx={78} ry={36} fill="#2a2a33" stroke={INK} strokeWidth={8} />
      <g transform="translate(-58 -46)">
        <path d="M -30 -16 L -26 -52 L -4 -30 Z M 28 -18 L 24 -52 L 4 -30 Z" fill="#2a2a33" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <circle r={32} fill="#2a2a33" stroke={INK} strokeWidth={8} />
        {[-12, 12].map((dx) => <path key={dx} d={`M ${dx - 8} -2 Q ${dx} 6 ${dx + 8} -2`} stroke="#ffd81f" strokeWidth={5} fill="none" strokeLinecap="round" />)}
        <path d="M -5 10 L 5 10 L 0 16 Z" fill="#c2495a" />
      </g>
      {purr ? [0, 1, 2].map((i) => <path key={i} d={`M ${-104 - i * 16} ${-70 - i * 18} q -10 8 0 16 q 10 8 0 16`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 20 + i)} />) : null}
    </g>
  );
};
/** The neighbour's side mirror, on his car's door (the car of the car shot), and what it shows: a little face. */
const SideMirror: React.FC<{ face?: FaceSpec; t: number }> = ({ face, t }) => {
  const [x, y] = [CAR_AT - VIEW.car + 150 * 1.3, F + 24 - 176 * 1.3];
  return (
    <g>
      <path d={`M ${x - 10} ${y + 30} L ${x + 4} ${y + 8}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <ellipse cx={x + 10} cy={y - 8} rx={30} ry={22} fill="#2f86e0" stroke={INK} strokeWidth={7} />
      <ellipse cx={x + 10} cy={y - 8} rx={22} ry={15} fill="#cdeaff" />
      {face ? <g transform={`translate(${x + 10} ${y - 6}) scale(0.085)`}><BigHead face={face} hair="none" t={t} over={JAR.over} /></g> : null}
    </g>
  );
};
/** A white microbus seen from its side, its front to the left, its wheels on y: the number on a card in its first window
 * (`n`), and a head at its last window (`rider`). */
const Microbus: React.FC<{ x: number; y: number; t: number; n?: string; rider?: React.ReactNode; shake?: number }> = ({ x, y, t, n = "13", rider, shake = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 34) * 3 * shake})`}>
    <ellipse cx={0} cy={4} rx={390} ry={20} fill="rgba(20,12,30,.28)" />
    <path d="M -372 -40 L -372 -224 Q -368 -292 -324 -334 L -284 -376 Q -266 -396 -236 -396 L 352 -396 Q 374 -396 374 -372 L 374 -40 Z" fill="#f4f4f4" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <path d="M -370 -164 L 372 -164" stroke="#2f86e0" strokeWidth={26} />
    <path d="M -370 -122 L 372 -122" stroke={RED} strokeWidth={10} />
    <path d="M -358 -232 Q -352 -294 -314 -330 L -280 -364 L -280 -232 Z" fill="#cdeaff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <clipPath id="nahs-bus-last"><rect x={228} y={-360} width={128} height={118} rx={12} /></clipPath>
    {[-256, -96, 66, 228].map((wx) => <rect key={wx} x={wx} y={-360} width={128} height={118} rx={12} fill="#cdeaff" stroke={INK} strokeWidth={8} />)}
    {rider ? <g clipPath="url(#nahs-bus-last)">{rider}</g> : null}
    {rider ? <rect x={228} y={-360} width={128} height={118} rx={12} fill="none" stroke={INK} strokeWidth={8} /> : null}
    <rect x={-246} y={-350} width={108} height={86} rx={6} fill="#fff8ec" stroke={INK} strokeWidth={6} />
    <text x={-192} y={-282} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={68} fill={RED}>{n}</text>
    <path d="M -110 -232 L -110 -46 M 52 -232 L 52 -46" stroke={INK} strokeWidth={6} />
    <path d="M 34 -150 l 0 26" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <ellipse cx={-364} cy={-92} rx={12} ry={18} fill="#ffe36b" stroke={INK} strokeWidth={6} />
    <circle cx={-236} cy={-40} r={72} fill="#1b1d25" /><circle cx={244} cy={-40} r={72} fill="#1b1d25" />
    {[-236, 244].map((wx) => <g key={wx}><circle cx={wx} cy={-50} r={56} fill="#2a2c35" stroke={INK} strokeWidth={8} /><circle cx={wx} cy={-50} r={22} fill="#d9dde5" stroke={INK} strokeWidth={6} /></g>)}
  </g>
);
/** The clock on the lamp post, its middle at (x, y): `m` minutes past eight. */
const StreetClock: React.FC<{ x: number; y: number; m: number }> = ({ x, y, m }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M 0 -60 L 0 -86" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <circle r={60} fill="#fff8ec" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <path key={i} d={`M ${Math.sin(a) * 40} ${-Math.cos(a) * 40} L ${Math.sin(a) * 48} ${-Math.cos(a) * 48}`} stroke={INK} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" />; })}
    <path d="M 0 0 L 0 -40" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <path d="M 0 0 L 0 -26" stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${240 + m * 0.5})`} />
    <circle r={6} fill={RED} stroke={INK} strokeWidth={4} />
  </g>
);
/** An owl, its feet at (x, y); `flap`: its wings beat; `hoo`: its beak open. */
const Owl: React.FC<{ x: number; y: number; t: number; flap?: number; hoo?: boolean; blink?: boolean }> = ({ x, y, t, flap = 0, hoo, blink }) => {
  const w = flap > 0 ? 20 + Math.sin(t * 38) * 50 * flap : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-1, 1].map((side) => (
        <path key={side} transform={`translate(${side * 44} -70) rotate(${side * -w})`} d={`M 0 -30 Q ${side * 60} -10 ${side * 26} 46 Q ${side * 6} 20 0 -30 Z`} fill="#6e5038" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      ))}
      <ellipse cx={0} cy={-66} rx={52} ry={64} fill="#8a6a4a" stroke={INK} strokeWidth={8} />
      <ellipse cx={0} cy={-48} rx={32} ry={38} fill="#e2cda8" />
      {[[-12, -54], [12, -54], [0, -40], [-12, -28], [12, -28]].map(([a, b], i) => <path key={i} d={`M ${a - 6} ${b} q 6 6 12 0`} stroke="#a4855e" strokeWidth={4} fill="none" />)}
      <path d="M -46 -112 L -40 -148 L -18 -120 Z M 46 -112 L 40 -148 L 18 -120 Z" fill="#6e5038" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-21, 21].map((ex) => (
        <g key={ex}>
          <circle cx={ex} cy={-96} r={22} fill="#ffd81f" stroke={INK} strokeWidth={6} />
          {blink ? <path d={`M ${ex - 18} -96 L ${ex + 18} -96`} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : <circle cx={ex} cy={-96} r={10} fill={INK} />}
        </g>
      ))}
      {hoo ? <path d="M -9 -80 L 9 -80 L 6 -64 L -6 -64 Z" fill="#3a2010" stroke="#e08a2a" strokeWidth={5} strokeLinejoin="round" /> : <path d="M -8 -80 L 8 -80 L 0 -66 Z" fill="#e08a2a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      <path d="M -16 -2 l -8 6 M -16 -2 l 0 8 M 16 -2 l 8 6 M 16 -2 l 0 8" stroke="#e08a2a" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
/** The message on his phone, filling the frame (`k`: it comes up from the blanket): written, with its English line. */
const Message: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <g transform={`translate(540 ${lerp(1500, 930, k)}) scale(${lerp(0.25, 1, k)})`}>
    <rect x={-330} y={-560} width={660} height={1120} rx={70} fill="#22242c" stroke={INK} strokeWidth={12} />
    <rect x={-296} y={-500} width={592} height={1000} rx={34} fill="#eef3f8" />
    <rect x={-70} y={-534} width={140} height={14} rx={7} fill="#3a3d48" />
    <g transform="translate(-200 -400)">
      <rect x={-40} y={-30} width={80} height={60} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
      <path d="M -40 -26 L 0 6 L 40 -26" stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
    <rect x={-262} y={-300} width={524} height={520} rx={40} fill="#fff" stroke={INK} strokeWidth={8} />
    <text x={232} y={-196} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={58} fill={INK} style={{ direction: "rtl" }}>المقابلة خلصت…</text>
    <text x={232} y={-110} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={58} fill={INK} style={{ direction: "rtl" }}>والوظيفة راحت</text>
    <text x={232} y={-24} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={58} fill={RED} style={{ direction: "rtl" }}>لغيرك.</text>
    {["The interview is over…", "the job went to", "someone else."].map((line, i) => (
      <text key={i} x={-232} y={64 + i * 46} fontFamily={SKETCH} fontWeight={700} fontSize={36} fill="#5a6272">{line}</text>
    ))}
  </g>
);
/** His bedroom: the bed, the shut window; his head on the pillow (`up`: 0 under the blanket to the eyes, 1 out of it). */
const NahsBed: React.FC<{ face: FaceSpec; t: number; up: number; shake?: number; fists?: number[]; on?: React.ReactNode }> = ({ face, t, up, shake = 0, fists = [], on }) => (
  <InBed paint={N_ROOM} blanket="#3b6fd1" fists={fists}
    wall={<g transform="translate(840 480) scale(1.3)"><UpperWindow x={0} y={0} k={1} lit={0} /></g>} on={on}>
    <g transform={`translate(${540 + Math.sin(t * 32) * 5 * shake} ${lerp(1138, 990, up) + Math.sin(t * 1.6) * 3}) rotate(${lerp(0, -4, up)}) scale(1.12)`}>
      <BigHead face={face} hair="none" t={t} over={NAHS.over} />
    </g>
  </InBed>
);
const N_ROOM = "#cfe0ea";
const N_TITLE = <SketchTitle x={540} y={430} lines={[{ text: "يوم", size: 150 }, { text: "نحس!!", band: true, size: 150 }]} />;
const nahs = (x: number, y: number, s: number, pose: Pose, face: FaceSpec, t: number, more: { flip?: boolean; folder?: boolean } = {}) => (
  <Hany x={x} y={y} s={s} pose={pose} look={NAHS} t={t} face={face} flip={more.flip} front={<SuitFront />} left={more.folder === false ? null : <Folder />} />
);
/** One hand over his eyes (he will not see it), the folder in the other. */
const BLIND = (lift = 0) => holds([-40, -190], [-24, -560], { lift });
const doorShot = (state: (u: number, t: number, at: (n: number) => number) => StreetState = () => ({})) => street(N_VIEW.door, state);
/** The closer shot of the side mirror. */
const MIRROR_Z: [number, number, number] = [1.9, 820, 960];
const carShot = (zoom?: (u: number, at: (n: number) => number) => [number, number, number] | undefined) =>
  street(N_VIEW.car, (u, _t, at) => ({ ...SHUT_BEHIND, shut: { y: 1, z: 0, a: 0 }, win: 0, board: undefined, zoom: zoom?.(u, at) }));
const carParked = (t: number, mirror?: FaceSpec) => <><HisHouse x0={N_VIEW.car} /><Car x={CAR_AT - N_VIEW.car} y={F + 24} t={t} shine={1} /><SideMirror face={mirror} t={t} /></>;
const polishing = (t: number, face: FaceSpec, rub = true) => (
  <Hany x={925} y={F + 62} flip pose={rub ? P([-20, 14], [78 + Math.sin(t * 11) * 9, 16], [-10, 4], [12, -4], 6, 2) : POSES.stand} face={face} look={JAR} t={t}
    right={rub ? <rect x={-24} y={-18} width={50} height={40} rx={10} fill={YELLOW} stroke={INK} strokeWidth={7} transform="rotate(14)" /> : null} />
);
/** The stop shot, a little wider than the others: the owl on the lamp stays under the band the apps cover at the top. */
const N_STOP_Z: [number, number, number] = [0.88, 540, 900];
const stopShot = (state: (u: number) => StreetState = () => ({})) => street(N_VIEW.stop, (u) => ({ shut: { a: 0, b: 0 }, win: 0, zoom: N_STOP_Z, ...state(u) }));
const AtStop: React.FC<{ children: React.ReactNode }> = ({ children }) => <g transform={zoomed(N_STOP_Z)}>{children}</g>;

const NAHS_SCENES: Record<string, Scene> = {
  // His door opens on the morning, his suit, his folder; a black cat crosses in front of him: « قطة سودا!… يوم نحس! »
  cat: { set: "street", still: 0.95, back: doorShot(), draw: (u, t, at) => {
    const frozen = at(0) === at(1);
    const title = frozen || at(0) < -0.15;
    const step = ease(u, 0.05, 0.6);
    const seen = u > 0.75;
    return (
      <>
        <HisHouse x0={N_VIEW.door} door={1} />
        {nahs(N_IN[0] + 10 * step, lerp(N_IN[1], N_OUT[1], step), N_S, seen ? POSES.dread : keyed(u, [[0, POSES.stand], [0.4, walking(0.6)]]), look(seen ? NF.omen : NF.calm, seen ? 0.6 : 0, seen ? 0.7 : 0), t, { folder: !seen })}
        <Cat x={lerp(250, 1100, u / 2.6)} y={KERB - 14} t={t} black scared={false} />
        <Car x={CAR_AT - N_VIEW.door} y={F + 24} t={t} shine={0.6} />
        {seen && u < 1.4 ? <Marks x={N_OUT[0]} y={N_OUT[1] - 534 * N_S} r={150} n={5} from={-160} span={140} /> : null}
        {title ? N_TITLE : null}
      </>
    );
  } },
  // Back in, the door slammed. A beat. It opens again: he comes out with a hand over his eyes.
  back: { set: "street", back: doorShot(), draw: (u, t) => {
    const door = u < 0.15 ? 1 - u / 0.15 : ease(u, 1.1, 1.24);
    const out = ease(u, 1.2, 1.6);
    return (
      <>
        <HisHouse x0={N_VIEW.door} door={door} />
        {u < 0.12 ? nahs(N_IN[0], N_IN[1] - 6, N_S, POSE.recoil, look(NF.omen, 0, 0), t) : null}
        {u > 1.18 ? nahs(N_IN[0] + 20 * out, lerp(N_IN[1], N_OUT[1], out), N_S, BLIND(), look(NF.shut, 0, 0), t) : null}
        <Car x={CAR_AT - N_VIEW.door} y={F + 24} t={t} shine={0.6} />
        {u > 0.15 && u < 0.4 ? <Marks x={N_IN[0]} y={980} r={110} n={5} from={-160} span={140} /> : null}
      </>
    );
  } },
  // The neighbour polishes his car: « على فين يا عريس؟ » « مقابلة شغل… بس شكلها مش هتمشي. »
  groom: { set: "street", back: carShot(), draw: (u, t, at, _cover, _film, talk) => {
    const hand = ease(u, 0.1, 0.5);
    return (
      <>
        {carParked(t)}
        {polishing(t, look(at(1) > -0.1 ? { eyes: "open", brows: "up", mouth: "flat" } : FACES.joy, -0.8, 0, talk("jar")), at(1) < -0.1)}
        {nahs(180, F + 62, 1, hand < 1 ? holds([-40, -190], [lerp(-24, 60, hand), lerp(-560, -200, hand)]) : POSES.stand, look(at(1) > -0.1 ? NF.sure : NF.dread, 0.85, 0, talk("nahs")), t)}
      </>
    );
  } },
  // The neighbour stops rubbing: « ليه بس؟ » He lays a finger on his left eyelid, which jumps: « عيني الشمال بترفّ! »
  eye: { set: "street", back: carShot((_u, at) => {
    const k = ease(at(1), -0.3, 0.1);
    return k > 0 ? [lerp(1, 1.7, k), lerp(540, 330, k), lerp(960, 900, k)] : undefined;
  }), draw: (_u, t, at, _cover, _film, talk) => {
    const k = ease(at(1), -0.3, 0.1);
    const jump = [0.2, 0.45].reduce((m, a) => Math.max(m, 1 - Math.abs(at(1) - a) / 0.12), 0);
    const z = k > 0 ? [lerp(1, 1.7, k), lerp(540, 330, k), lerp(960, 900, k)] as [number, number, number] : undefined;
    return (
      <g transform={z ? `translate(${540 - z[1] * z[0]} ${960 - z[2] * z[0]}) scale(${z[0]})` : undefined}>
        {carParked(t)}
        {polishing(t, look({ eyes: "open", brows: "up", mouth: "flat" }, -0.8, 0.1, talk("jar")), false)}
        {nahs(180, F + 62, 1, at(1) > -0.2 ? holds([-40, -190], [70, -592]) : POSES.stand, look(at(1) > -0.2 ? NF.omen : NF.sure, 0.7, -0.3, talk("nahs")), t)}
        <g transform={`translate(180 ${F + 62})`}><Twitch k={jump} /></g>
      </g>
    );
  } },
  // « طب صباح الفل! » « صباح إيه؟… ده إنت أول وش شفته! »: a red cross by the neighbour's face.
  face: { set: "street", back: carShot(), draw: (_u, t, at, _cover, _film, talk) => {
    const blamed = at(2) > 0.2;
    return (
      <>
        {carParked(t)}
        <Hany x={925} y={F + 62} flip pose={at(1) > -0.1 ? POSES.stand : P([-20, 14], [150, -20], [-10, 4], [12, -4], 0, -6)} face={look(blamed ? HF.hurt : FACES.joy, -0.8, 0, talk("jar"))} look={JAR} t={t} />
        {nahs(180, F + 62, 1, at(2) > -0.1 ? AIM : POSES.stand, look(at(2) > -0.1 ? NF.omen : NF.sure, 0.85, 0, talk("nahs")), t)}
        <Cross x={760} y={760} k={pop(at(2), 0.35, 0.3)} s={0.9} />
      </>
    );
  } },
  // The neighbour looks at himself in his side mirror: « ماله وشّي؟! » Framed a little higher than at first (1030), so the
  // shop's board sits under the series name at the top, not behind it (2026-12-08).
  mirror: { set: "street", back: carShot(() => MIRROR_Z), draw: (u, t, _at, _cover, _film, talk) => (
    <g transform={`translate(${540 - MIRROR_Z[1] * MIRROR_Z[0]} ${960 - MIRROR_Z[2] * MIRROR_Z[0]}) scale(${MIRROR_Z[0]})`}>
      {carParked(t, look(HF.hurt, 0.4, 0))}
      <Hany x={925} y={F + 62} flip pose={{ ...POSES.stand, lean: 16 * ease(u, 0, 0.3) }} face={look(HF.hurt, -0.9, 0.5, talk("jar"))} look={JAR} t={t} />
    </g>
  ) },
  // At the stop: a microbus pulls up, « 13 » on a card in its window. « تلاتاشر؟!… لأ… أستنى اللي بعده. »
  bus: { set: "street", back: stopShot(), draw: (u, t, at, _cover, _film, talk) => {
    const x = lerp(1600, N_BUS, ease(u, 0, 0.9) ** 0.6);
    const no = at(1) > -0.1;
    const folds = at(2) > -0.1;
    return (
      <AtStop>
        <StreetClock x={N_POLE} y={600} m={0} />
        <Microbus x={x} y={F + 20} t={t} shake={u < 0.9 ? 1 : 0} />
        {nahs(N_AT, F + 62, 1, folds ? holds([30, -300], [-30, -300]) : no ? P([-20, 14], [100, -30 + Math.sin(t * 20) * 26], [-10, 4], [12, -4], 0, 0) : at(0) > -0.1 ? POSE.recoil : POSES.stand,
          look(at(0) > -0.1 && !no ? NF.omen : NF.sure, 0.9, -0.1, talk("nahs")), t, { folder: !folds })}
        {at(0) > 0 && at(0) < 0.8 ? <Marks x={N_BUS - 192} y={F + 20 - 306} r={90} n={5} from={-160} span={140} /> : null}
      </AtStop>
    );
  } },
  // The microbus goes. He waits; the clock turns; nobody. An owl flies down onto the lamp, in broad day: « هوو! »
  wait: { set: "street", back: stopShot(), draw: (u, t) => {
    const fly = ease(u, 1.25, 1.85);
    const jump = Math.sin(Math.min(1, Math.max(0, (u - 2.15) / 0.35)) * Math.PI);
    return (
      <AtStop>
        <StreetClock x={N_POLE} y={600} m={90 * ease(u, 0.45, 1.3)} />
        {fly > 0 ? <Owl x={lerp(1150, N_LAMP[0], fly)} y={lerp(-120, N_LAMP[1], fly) - Math.sin(fly * Math.PI) * 40} t={t} flap={fly < 1 ? 1 : 1 - ease(u, 1.85, 2.0)} hoo={u > 1.95 && u < 2.5} /> : null}
        {u > 1.95 && u < 2.6 ? <Say x={760} y={420} text="هوو!" to={[N_LAMP[0] + 30, N_LAMP[1] - 80]} size={64} /> : null}
        <Microbus x={lerp(N_BUS, -560, ease(u, 0, 0.75))} y={F + 20} t={t} shake={u < 0.75 ? 1 : 0} />
        {nahs(N_AT, F + 62, 1, u > 2.1 ? { ...POSES.cheer, lift: 70 * jump } : keyed(u, [[0, POSES.stand], [0.5, P([-14, 8], [14, -8], [-8, 2], [8 + 10 * Math.sin(t * 14), -2], 0, 0)]]),
          look(u > 2.1 ? FACES.shock : NF.sure, u > 1.2 ? 0.6 : 0.8, u > 0.4 && u < 1.4 ? -0.8 : -0.2), t, { folder: u < 2.1 })}
      </AtStop>
    );
  } },
  // « بومة؟!… الصبح؟!… خلاص… مش رايح! », and he runs.
  owl: { set: "street", back: stopShot(), draw: (u, t, at, _cover, _film, talk) => {
    const run = ease(at(3), 0.1, 0.9);
    return (
      <AtStop>
        <StreetClock x={N_POLE} y={600} m={90} />
        <Owl x={N_LAMP[0]} y={N_LAMP[1]} t={t} blink={Math.sin(u * 2.6) > 0.96} />
        {nahs(lerp(N_AT, -200, run), F + 62, 1, run > 0 ? walking(u * 3) : at(2) > -0.1 ? POSES.dread : AIM_UP,
          look(at(2) > -0.1 ? FACES.panic : NF.omen, 0.6, -0.9, talk("nahs")), t, { folder: false, flip: run > 0 })}
      </AtStop>
    );
  } },
  // Home at a run: the door, the bolt, the shutters; his bed, under the blanket.
  hide: { set: "street", back: (frame, u, t, at) => (u < 1.05 ? doorShot()(frame, u, t, at) : plain(N_ROOM)()), draw: (u, t) => u < 1.05 ? (
    <>
      <HisHouse x0={N_VIEW.door} door={u < 0.12 ? 1 : 1 - slam(u, 0.12)} win={ease(u, 0.75, 1.0)} />
      {u < 0.14 ? nahs(lerp(N_IN[0] + 160, N_IN[0], u / 0.14), N_IN[1], N_S, walking(u * 4), look(FACES.panic, -0.6, 0), t, { folder: false, flip: true }) : null}
      <Car x={CAR_AT - N_VIEW.door} y={F + 24} t={t} shine={0.6} />
      {u > 0.5 && u < 0.75 ? <Marks x={N_IN[0] + 52} y={1050} r={50} n={4} from={-150} span={120} /> : null}
    </>
  ) : <NahsBed face={look(NF.shut, 0, 0)} t={t} up={0} shake={1} /> },
  // His phone shakes on the blanket. The message: « المقابلة خلصت… والوظيفة راحت لغيرك. »
  message: { set: "room", back: plain(N_ROOM), draw: (u, t) => {
    const k = ease(u, 0.45, 0.8);
    return (
      <>
        <NahsBed face={look(k > 0 ? NF.omen : NF.shut, 0, 0.6)} t={t} up={0.2 * k} shake={1 - k}
          on={k < 0.5 ? <g transform={`translate(${720 + Math.sin(t * 47) * 5} 1420) rotate(${-12 + Math.sin(t * 60) * 4})`}><FlatPhone ring t={t} /></g> : null} />
        <Message k={k} />
      </>
    );
  } },
  // His head out of the blanket, triumphant: « شفتوا؟!… مش قلتلكم يوم نحس؟! »
  told: { set: "room", back: plain(N_ROOM), draw: (u, t, at, _cover, _film, talk) => (
    <NahsBed face={look(NF.told, at(1) > -0.1 ? 0 : -0.5, 0, talk("nahs"))} t={t} up={ease(u, 0, 0.3)} fists={at(1) > -0.1 ? [] : [350, 730]}
      on={at(1) > -0.1 ? <>{[-1, 1].map((side) => <g key={side} transform={`translate(${540 + side * 250} ${1060 - 30 * Math.abs(Math.sin(t * 6))})`}><circle r={30} fill="#fff" stroke={INK} strokeWidth={8} /></g>)}</> : null} />
  ) },
  // Under his window, الحاج on his chair, the black cat in his lap, stirring his tea: « النحس مش في القطة… النحس إنك ما رحتش. »
  hagg: { set: "street", back: doorShot(), draw: (_u, t, _at, _cover, _film, talk) => (
    <>
      <HisHouse x0={N_VIEW.door} win={0.6} />
      <Peeker id="nahs-up" box={[N_WINDOWS[0] - N_VIEW.door - 25, 382, 50, 176]} s={0.32} k={1} face={look(NF.sure, -0.3, 0.6)} t={t} />
      <Hagg x={300} y={STANDS} face={look(SERENE, 0.2, -0.7, talk("hagg"))} t={t} holding={held(t, false, true)} />
      <CatCurl x={300} y={STANDS - 132} t={t} />
      <Car x={CAR_AT - N_VIEW.door} y={F + 24} t={t} shine={0.6} />
    </>
  ) },
  // The cat purrs. The shutter closes, slowly. (The picture stays under the hadith's card.)
  purr: { set: "street", back: doorShot(), draw: (u, t) => (
    <>
      <HisHouse x0={N_VIEW.door} win={lerp(0.6, 1, ease(u, 0.1, 1.0))} />
      <Peeker id="nahs-up" box={[N_WINDOWS[0] - N_VIEW.door - 25, 382, 50, 176]} s={0.32} k={1 - ease(u, 0, 0.5)} face={look(NF.sure, -0.3, 0.6)} t={t} />
      <Hagg x={300} y={STANDS} face={look({ ...SERENE, eyes: "closed" }, 0, 0)} t={t} sip={Math.max(0, Math.sin(t * 0.8)) ** 2 * 0.6} />
      <CatCurl x={300} y={STANDS - 132} t={t} purr />
      <Car x={CAR_AT - N_VIEW.door} y={F + 24} t={t} shine={0.6} />
    </>
  ) },
  // Under the verse, without a sound: the next morning. He opens his door, lets the black cat pass with a smile, the
  // neighbour raises a hand, the microbus « 13 » stops; he gets on.
  next: { set: "street", back: doorShot(), draw: (u, t) => {
    const out = ease(u, 0.6, 1.8);
    const cat = ease(u, 2.4, 6.4);
    const bow = ease(u, 3.4, 4.0) * (1 - ease(u, 6.2, 6.8));
    const wave = ease(u, 6.8, 7.3) * (1 - ease(u, 9.4, 9.9));
    const bus = ease(u, 10, 12.4);
    const board = ease(u, 13.4, 14.2);
    const x = lerp(N_IN[0], N_IN[0] + 60 * board, out);
    return (
      <>
        <HisHouse x0={N_VIEW.door} door={ease(u, 0, 0.6) * (1 - ease(u, 14.4, 15))} />
        {board < 1 ? nahs(x, lerp(N_IN[1], N_OUT[1], out), N_S, bow > 0.02 ? P([-20, 14], [lerp(14, 70, bow), lerp(-8, 30, bow)], [-8, 2], [8, -2], 8 * bow, 0) : POSES.stand,
          look(SERENE, cat > 0 && cat < 1 ? lerp(-0.8, 0.8, cat) : 0.3, 0.6 * bow), t) : null}
        {cat < 1 ? <Cat x={lerp(-80, 1100, cat)} y={KERB - 14} t={t} black /> : null}
        <Car x={CAR_AT - N_VIEW.door} y={F + 24} t={t} shine={0.6} />
        {bus > 0 ? <Microbus x={lerp(1700, N_STOPS, bus ** 0.7)} y={F + 20} t={t} shake={bus < 1 ? 1 : 0}
          rider={board > 0.5 ? <g transform={`translate(${292 + 0} ${-300 + 60 * (1 - board)}) scale(0.36)`}><BigHead face={look(SERENE, 0.4, 0)} hair="none" t={t} over={NAHS.over} /></g> : null} /> : null}
        <Hany x={912} y={F + 62} flip pose={wave > 0.02 ? P([-20, 14], [lerp(14, 160, wave) + Math.sin(t * 9) * 14 * wave, -20], [-10, 4], [12, -4], 0, 0) : POSES.stand} face={look(FACES.joy, -0.8, 0)} look={JAR} t={t} />
      </>
    );
  } },
  // The microbus drives off; at its last window he waves to the cat, sitting at his door.
  end: { set: "street", back: doorShot(), draw: (u, t, at) => {
    const go = ease(u, 0.3, 3.2);
    return (
      <>
        <CallBand id="nas-call-7" k={ease(at(0), -0.15, 0.25)} />
        <HisHouse x0={N_VIEW.door} />
        <Cat x={N_IN[0] - 40} y={KERB - 14} t={t} black />
        <Car x={CAR_AT - N_VIEW.door} y={F + 24} t={t} shine={0.6} />
        <Microbus x={lerp(N_STOPS, -700, go ** 1.4)} y={F + 20} t={t} shake={go > 0 && go < 1 ? 1 : 0}
          rider={<g transform="translate(292 -300) scale(0.36)"><BigHead face={look(FACES.joy, -0.6, 0.3)} hair="none" t={t} over={NAHS.over} /></g>} />
        {go > 0.02 && go < 0.9 ? <g transform={`translate(${lerp(N_STOPS, -700, go ** 1.4) + 340} ${F + 20 - 330 + Math.sin(t * 9) * 10})`}><circle r={18} fill="#fff" stroke={INK} strokeWidth={6} /></g> : null}
        <Hany x={912} y={F + 62} flip pose={POSES.stand} face={look(FACES.joy, -0.8, 0)} look={JAR} t={t} />
      </>
    );
  } },
};

// « معاك 5 ثواني » 8, the quiz « أمّة » (content/trial/umma.yaml; owner, 2026-12-27: the explanation « dans le style d'une
// vidéo bien vue », the street of this series): the question, the verse and the lines of meaning over the café, veiled (the
// quiz's gold word and its pills are read on a dark ground, like a hadith's card on a sketch); the example in full light,
// a scene type of today and nobody of Yusuf's story: الجار waits (« قال: جاي حالًا! »), the seasons of « جاي حالًا!! » pass,
// الحاج does not look up (« حالًا دي… بقالها سنين يا ابني. »).
const UMMA_VEIL = (frame: Frame) => <rect width={frame.w} height={frame.h} fill="#070b1e" opacity={0.74} />;
// The cover (Cover.tsx: a sketch draws its own title) is the only still that reaches the question at u = 99 (`still`):
// the video's first frame writes the question with the quiz's gold word instead (QUIZ_OVERLAYS).
const UMMA_TITLE = <SketchTitle x={540} y={330} lines={[{ text: "معاك 5 ثواني", size: 60 }, { text: "«أمّة»", band: true, size: 160 }, { text: "في سورة يوسف؟", size: 96 }]} />;
const ummaCafe = (mood: "puzzled" | "calm" | "joy", veiled = true, titled = false): Scene => ({
  set: "street", back: street(B_VIEW, () => ({ win: 1 })), over: veiled ? UMMA_VEIL : undefined, still: titled ? 99 : undefined, draw: (u, t) => {
    const puzzled = mood === "puzzled";
    return (
      <>
      <AtTable
        j={<Hany x={JX} y={SITS} s={B_S} half pose={puzzled ? SCRATCH : holds([-60, -200], jSat([300, 1128]))} look={JAR} t={t}
          face={puzzled ? look(JF.wary, 0.6, -0.6) : look(mood === "joy" ? FACES.joy : SERENE, 0.7, 0)}
          right={puzzled ? null : <g transform="translate(0 -6)"><Cup t={t} tint={1} s={2.1} /></g>} />}
        g={<Hagg x={GX} y={STANDS} face={puzzled ? look(JF.wary, -0.6, -0.6) : look(SERENE, -0.6, 0)} t={t} sip={puzzled ? 0 : 0.3} />}
        b={null}
        on={puzzled ? <Waits t={t} /> : null}
      />
      {titled && u > 50 ? UMMA_TITLE : null}
      </>
    );
  },
});
const UMMA_SCENES: Record<string, Scene> = {
  ask: ummaCafe("puzzled", true, true),
  listen: ummaCafe("puzzled", false),      // the verse's own veil (Takhayyal's sketch) is over it
  meaning: ummaCafe("calm"),
  // « قال: جاي حالًا! »: the tea has gone cold, a fly lands on the glass (the hour of « جاي حالًا!! »)
  hour: { set: "street", back: street(B_VIEW, () => ({ win: 1, zoom: J_ZOOM })), draw: (u, t, _at, _cover, _film, talk) => {
    const land = ease(u, 0.2, 0.75);
    const fly: Pt = [T_CUP[0] + 14 + Math.cos(u * 15) * 90 * (1 - land), GLASS_Y - 124 - Math.abs(Math.sin(u * 10)) * 110 * (1 - land)];
    return (
      <AtTable zoom={J_ZOOM}
        j={<Hany x={JX} y={SITS} s={B_S} half pose={holds(WRIST, T_EAR)} look={JAR} t={t} left={<Watch />} right={AT_EAR}
          face={look(JF.fedup, 0.3, 0, talk("jar"))} />}
        b={null}
        on={<><Waits t={t} cold /><g transform={`translate(${fly[0]} ${fly[1]})`}><Fly t={t} still={land >= 1} /></g></>}
      />
    );
  } },
  seasons: GAYY_SCENES.seasons,
  // الحاج, at the next table, without looking up; a sip once he has said it
  beard: { set: "street", back: street(B_VIEW, () => ({ win: 1 })), draw: (_u, t, at, _cover, _film, talk) => (
    <AtTable
      j={<Hany x={JX} y={SITS} s={B_S} half pose={holds(WRIST, T_EAR)} look={bearded(1)} t={t} left={<Watch />} right={AT_EAR} face={look(JF.fedup, 0.9, 0.1)} />}
      g={<Hagg x={GX} y={STANDS} face={look(DEADPAN, -0.2, 0.8, talk("hagg"))} t={t} sip={ease(at(0), 2.4, 2.8) * 0.9} />}
      b={null}
      on={<>
        <Waits t={t} cold snow={1} />
        <g transform={`translate(${T_CUP[0] + 14} ${GLASS_Y - 154})`}><Fly t={t} still /></g>
        <SnowCap at={J_HEAD} k={1} />
        <Cobweb k={1} t={t} />
      </>}
    />
  ) },
  lesson: ummaCafe("calm"),
  close: ummaCafe("joy"),
};

// What the told satire draws again (« الكوتش ولعة », Coach.tsx).
export { Sofa, SeatedLegs, Thought, slam };
// What the eighth episode draws again (« رمضان داخل!! », NasRamadan.tsx): the street, its people, their hands.
export { street, Hagg, JAR, SELLER, WORKER, HF, SERENE, RAISED, look, holds, reach, LongArm, STANDS, SITS, T_FAR, T_NEAR, KERB, HAGG_AT };

export const NAS_PICTURES: Record<string, Drawn> = { hasud: sketch(HASUD_SCENES), hishari: sketch(HISHARI_SCENES), bakhil: sketch(BAKHIL_SCENES), manfukh: sketch(MANFUKH_SCENES), gayy: sketch(GAYY_SCENES), wishshen: sketch(WISHSHEN_SCENES), nahs: sketch(NAHS_SCENES), umma: sketch(UMMA_SCENES) };
/** The texts of a sketch: every line is a subtitle under the floor, heavy and outlined, whoever says it (the one who
 * speaks is the one whose mouth moves); the last line, the call to share, keeps the top of the frame. */
export const NAS_LAYOUTS: Record<string, LayoutOverride> = { hasud: TAKHAYYAL_LAYOUTS.tharwa, hishari: TAKHAYYAL_LAYOUTS.tharwa, bakhil: TAKHAYYAL_LAYOUTS.tharwa, manfukh: TAKHAYYAL_LAYOUTS.tharwa, gayy: TAKHAYYAL_LAYOUTS.tharwa, wishshen: TAKHAYYAL_LAYOUTS.tharwa, nahs: TAKHAYYAL_LAYOUTS.tharwa,
  // the quiz « أمّة »: the quiz's places (the question under its gold word, the pills, the countdown), and after the verse
  // every line a low subtitle in the heavy outlined face of the sketches, under الجار and الحاج
  umma: { top: 600, size: 76, height: 200, sub: { top: 1490 }, credit: { top: 1700, size: 26 }, caption: { top: 1430, size: 60, sub: 1610, face: "sketch" } } };
export const NAS_NAMED: Record<string, [string, string]> = { hasud: ["فيه ناس كده", "1"], hishari: ["فيه ناس كده", "2"], bakhil: ["فيه ناس كده", "4"], manfukh: ["فيه ناس كده", "5"], gayy: ["فيه ناس كده", "3"], wishshen: ["فيه ناس كده", "6"], nahs: ["فيه ناس كده", "7"] };
