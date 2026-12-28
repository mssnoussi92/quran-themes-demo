// « الكوتش ولعة » (docs/scripts/coach.md; the owner's choice of 2026-12-28: « A · La satire racontée »): one storyteller,
// rays behind the figures, a huge slogan per piece of advice, the word being said in yellow (`caption.words`, Trial.tsx).
// Drawn with the engine of « تخيّل لو… » (Takhayyal.tsx) and the sofa of « فيه ناس كده » (Nas.tsx). What is new here: the
// coach out of the phone with his match, the photo that burns, the conversation on a phone, the crack between two friends.
// Everybody here is invented and of today. The coach is never on screen from the line before the verse to the end of its
// meaning: nobody is compared to the devil; he has neither horns nor a pointed beard nor red skin, on purpose.
import React from "react";
import { BigHead, FACES, Hany, INK, LOOKS, Marks, P, POSE, POSES, Pop, RED, SKETCH, Say, SketchTitle, TAKHAYYAL_LAYOUTS, YELLOW, ease, F, lerp, pop, rnd, sketch } from "./Takhayyal";
import type { FaceSpec, Look, Scene } from "./Takhayyal";
import { SeatedLegs, Sofa, Thought, slam } from "./Nas";
import { keyed } from "./Hooks";
import { FONT } from "../fonts";
import type { Drawn, LayoutOverride } from "./Trial";

const [W, H] = [1080, 1920];
type Pt = [number, number];
const rad = (a: number) => (a * Math.PI) / 180;

// ------------------------------------------------------------------------------------------------- behind the figures

/** Flat rays in two tones over the whole frame, turning slowly around (cx, cy). */
export const Sun: React.FC<{ a: string; b: string; t: number; cx?: number; cy?: number }> = ({ a, b, t, cx = 540, cy = 960 }) => (
  <g>
    <rect x={-60} y={-60} width={W + 120} height={H + 120} fill={a} />
    <g transform={`rotate(${t * 7} ${cx} ${cy})`}>
      {Array.from({ length: 14 }, (_, i) => {
        const [a0, a1] = [rad((i * 360) / 14), rad(((i + 0.5) * 360) / 14)];
        return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * 2000} ${cy + Math.sin(a0) * 2000} L ${cx + Math.cos(a1) * 2000} ${cy + Math.sin(a1) * 2000} Z`} fill={b} />;
      })}
    </g>
  </g>
);
export const sun = (a: string, b: string) => (_f: unknown, _u: number, t: number) => <Sun a={a} b={b} t={t} />;

/** The floor line of his living room, and the front door in it (`door`: 0 shut, 1 open on the lit stairs). */
export const FLOOR = 1240;
export const DOOR = { x: 716, w: 276, top: 590 };
/** His living room in the evening: a night window over the sofa, a lamp that is on, the front door on the right. `night`:
 * the colours calm down (the turn, the verse and its meaning). `shake`: somebody knocks. */
export const Room: React.FC<{ t: number; door?: number; night?: number; shake?: number; bare?: boolean }> = ({ t, door = 0, night = 0, shake = 0, bare }) => {
  const { x, w, top } = DOOR;
  const leaf = lerp(w, 50, door);
  return (
    <g>
      <rect x={-60} y={-60} width={W + 120} height={FLOOR + 60} fill="#4d5fd0" />
      <rect x={-60} y={960} width={W + 120} height={FLOOR - 960} fill="#3c4bb0" /><path d={`M -60 960 L ${W + 60} 960`} stroke="#2e3a8f" strokeWidth={10} />
      <rect x={-60} y={FLOOR} width={W + 120} height={H - FLOOR + 60} fill="#b9743f" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M -60 ${FLOOR + 72 + i * 92} L ${W + 60} ${FLOOR + 72 + i * 92}`} stroke="#94582c" strokeWidth={5} />)}
      <rect x={-60} y={FLOOR - 26} width={W + 120} height={30} fill="#7d4f2a" stroke={INK} strokeWidth={7} />
      {bare ? null : (
        <>
          <g transform="translate(300 640)">
            <rect x={-172} y={-150} width={344} height={300} rx={14} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
            <rect x={-150} y={-128} width={300} height={256} fill="#141a4a" stroke={INK} strokeWidth={7} />
            {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-130 + rnd(i + 60) * 260} cy={-110 + rnd(i + 80) * 150} r={3 + rnd(i) * 3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
            <circle cx={74} cy={-62} r={28} fill="#ffe9a8" /><circle cx={62} cy={-70} r={24} fill="#141a4a" />
            <path d="M 0 -128 L 0 128" stroke={INK} strokeWidth={9} />
          </g>
          <g transform={shake ? `translate(${Math.sin(t * 90) * 7 * shake} 0)` : undefined}>
            <rect x={x - 24} y={top - 24} width={w + 48} height={FLOOR - top + 24} fill="#6e4a30" stroke={INK} strokeWidth={9} />
            <rect x={x} y={top} width={w} height={FLOOR - top} fill="#ffdf94" />
            {door > 0 ? [0, 1, 2, 3].map((i) => <path key={i} d={`M ${x} ${FLOOR - 40 - i * 62} L ${x + w} ${FLOOR - 40 - i * 62}`} stroke="#d9a34e" strokeWidth={9} />) : null}
            <path d={`M ${x + w} ${top} L ${x + w - leaf} ${top - 30 * door} L ${x + w - leaf} ${FLOOR + 40 * door} L ${x + w} ${FLOOR} Z`} fill="#c8483f" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            {door < 0.5 ? (
              <>
                <rect x={x + w - leaf + 34 * (1 - door)} y={top + 44} width={(leaf - 68) * (1 - door)} height={230} rx={8} fill="none" stroke="#8f2d28" strokeWidth={8} /><rect x={x + w - leaf + 34 * (1 - door)} y={top + 318} width={(leaf - 68) * (1 - door)} height={260} rx={8} fill="none" stroke="#8f2d28" strokeWidth={8} />
                <circle cx={x + 34} cy={top + 344} r={14} fill={YELLOW} stroke={INK} strokeWidth={6} />
              </>
            ) : null}
          </g>
        </>
      )}
      <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#0d1440" opacity={0.5 * night} />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------------ the characters

/** سامح: an orange shirt, jeans, curly hair. */
const CURLS = (
  <g>
    {[[-128, -96, 44], [-84, -142, 50], [-28, -166, 54], [34, -166, 54], [88, -140, 50], [130, -94, 44], [-52, -196, 44], [8, -212, 46], [62, -192, 44]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#4a2c1c" stroke={INK} strokeWidth={9} />)}
    {[[-84, -136, 42], [-28, -160, 47], [34, -160, 47], [88, -134, 42], [6, -186, 40]].map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r} fill="#4a2c1c" />)}
  </g>
);
/** هاني as in « تخيّل لو… », in long trousers: he is seated in half of the scenes. */
export const HANY: Look = { ...LOOKS.hany, long: true };
export const SAMEH: Look = { shirt: "#ff7a2f", shorts: "#3a62b8", shoes: "#ffffff", hair: "none", long: true, over: CURLS };
const KID: Look = { shirt: "#f6e2b3", shorts: "#2f4a8f", shoes: "#3b3f4a" };

/** الكوتش: a purple blazer, a slick quiff, a headset with its microphone, white teeth. */
export const QUIFF = (
  <g>
    <path d="M -150 -70 Q -176 -190 -60 -196 Q 40 -262 150 -196 Q 178 -140 146 -78 Q 116 -132 52 -124 Q -70 -112 -110 -120 Q -138 -108 -150 -70 Z" fill="#2b1c17" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -58 -172 Q 30 -214 118 -176" stroke="#6b4a3c" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -176 -6 Q -196 -232 0 -238 Q 196 -232 176 -6" stroke={INK} strokeWidth={26} fill="none" /><path d="M -176 -6 Q -196 -232 0 -238 Q 196 -232 176 -6" stroke="#cfd4de" strokeWidth={11} fill="none" />
    {[-1, 1].map((s) => <rect key={s} x={s * 176 - 28} y={-34} width={56} height={88} rx={24} fill="#2a2f3a" stroke={INK} strokeWidth={8} />)}
    <path d="M -176 48 Q -170 132 -84 126" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" /><ellipse cx={-76} cy={126} rx={24} ry={16} fill="#2a2f3a" stroke={INK} strokeWidth={7} />
  </g>
);
export const COACH: Look = { shirt: "#7b3fd0", shorts: "#2b2440", shoes: "#14121c", hair: "none", long: true, over: QUIFF };
/** The white shirt between his lapels and a yellow tie, in the figure's own units from his feet. */
export const LAPELS = (
  <g>
    <path d="M -26 -402 L 0 -272 L 26 -402 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -9 -396 L 9 -396 L 14 -310 L 0 -286 L -14 -310 Z" fill={YELLOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
export const SLY: FaceSpec = { eyes: "half", brows: "one", mouth: "grin" };

/** A flame that dances, its foot at (0, 0), `s` 1 = 230 high. */
export const Flame: React.FC<{ x: number; y: number; s: number; t: number; i?: number }> = ({ x, y, s, t, i = 0 }) => s <= 0.02 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 7 + i * 2.1) * 5}) scale(${s} ${s * (1 + Math.sin(t * 11 + i * 1.7) * 0.13)})`}>
    <path d="M 0 -230 Q 56 -150 44 -96 Q 84 -122 78 -56 Q 76 6 0 10 Q -76 6 -78 -56 Q -84 -114 -40 -90 Q -52 -158 0 -230 Z" fill="#ff5a1f" stroke={INK} strokeWidth={9 / Math.max(0.5, s)} strokeLinejoin="round" />
    <path d="M 0 -138 Q 34 -88 28 -56 Q 44 -62 42 -32 Q 38 -4 0 -2 Q -38 -4 -42 -32 Q -44 -68 -22 -58 Q -28 -98 0 -138 Z" fill={YELLOW} />
  </g>
);
/** His match, held at its foot: the stick, the head, its flame. */
export const Match: React.FC<{ t: number; r?: number; s?: number }> = ({ t, r = 14, s = 1 }) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <path d="M 0 16 L 0 -128" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 0 16 L 0 -124" stroke="#f0cf9a" strokeWidth={10} strokeLinecap="round" />
    <Flame x={0} y={-122} s={0.46} t={t} /><circle cx={0} cy={-132} r={13} fill={RED} stroke={INK} strokeWidth={6} />
  </g>
);
export const RAISED = P([-50, -96], [74, 98], [-10, 4], [12, -4], 0, -4);

// --------------------------------------------------------------------------------------------------------- the things

/** The two ticks under a message: blue once it is read. */
const Ticks: React.FC<{ x: number; y: number; read?: boolean; s?: number }> = ({ x, y, read, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {[0, 20].map((dx) => <path key={dx} d={`M ${dx - 24} 0 l 13 14 l 26 -30`} stroke={read ? "#1a94ea" : "#8a93a3"} strokeWidth={9} />)}
  </g>
);
/** A message in its balloon, as it was sent: its lines, the hour, the ticks. (x, y): its middle. */
const Message: React.FC<{ x: number; y: number; w: number; lines: string[]; size?: number; read?: boolean; fill?: string; ink?: string; bump?: number; en?: string }> = ({ x, y, w, lines, en, size = 62, read, fill = "#d7f7c2", ink = INK, bump = 0 }) => {
  const h = lines.length * size * 1.3 + (en ? 46 : 0) + 84;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${w / 2 - 60} ${-h / 2 + 20} L ${w / 2 + 34} ${-h / 2 - 6} L ${w / 2 - 8} ${-h / 2 + 74} Z`} fill={fill} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={fill} stroke={INK} strokeWidth={9} />
      <path d={`M ${w / 2 - 56} ${-h / 2 + 8} L ${w / 2 - 10} ${-h / 2 + 60}`} stroke={fill} strokeWidth={14} />
      {lines.map((l, i) => <text key={i} y={-h / 2 + size * 1.12 + i * size * 1.3} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={size} fill={ink} style={{ direction: "rtl" }}>{l}</text>)}
      {en ? <text y={-h / 2 + 30 + lines.length * size * 1.3 + 30} textAnchor="middle" fontFamily={FONT.latin} fontStyle="italic" fontWeight={600} fontSize={Math.min(36, (w - 56) / (0.49 * en.length))} fill={ink}>{en}</text> : null}
      <text x={-w / 2 + 146} y={h / 2 - 20} textAnchor="middle" fontFamily={SKETCH} fontWeight={700} fontSize={32} fill="#6b7180" style={{ direction: "ltr" }}>8:47</text>
      <g transform={`translate(${-w / 2 + 60} ${h / 2 - 30}) scale(${1 + bump})`}><Ticks x={0} y={0} read={read} /></g>
    </g>
  );
};
/** Whose conversation it is: his face and his name, on a green band. (x, y): its middle. */
const Contact: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={34} fill="#0f8f6b" stroke={INK} strokeWidth={9} />
    <circle cx={w / 2 - 62} cy={0} r={40} fill="#ffe3b8" stroke={INK} strokeWidth={6} /><g transform={`translate(${w / 2 - 62} 6) scale(0.19)`}><BigHead face={FACES.joy} hair="none" t={t} over={CURLS} /></g>
    <text x={w / 2 - 118} y={18} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={52} fill="#fff" style={{ direction: "rtl" }}>سامح صاحبي</text>
  </g>
);
export const HandPhone: React.FC<{ on?: number }> = ({ on = 1 }) => (
  <g transform="rotate(-8)">
    <rect x={-44} y={-140} width={88} height={160} rx={16} fill="#22242c" stroke={INK} strokeWidth={8} /><rect x={-33} y={-126} width={66} height={124} rx={8} fill="#2f3340" />
    <g opacity={on}><rect x={-33} y={-126} width={66} height={124} rx={8} fill="#e9fff0" /><rect x={-24} y={-112} width={42} height={24} rx={8} fill="#8fe08a" /><rect x={-14} y={-76} width={38} height={22} rx={8} fill="#cfd6e2" /></g>
  </g>
);
/** One of his two bags of food, held by its handles at (0, 0). */
const Bag: React.FC<{ t?: number; box?: boolean }> = ({ t = 0, box }) => (
  <g transform="translate(0 14)">
    <path d="M -34 6 Q -30 -26 0 -26 Q 30 -26 34 6" stroke={INK} strokeWidth={9} fill="none" />
    {box ? <rect x={-104} y={6} width={208} height={40} rx={6} fill="#f7efe0" stroke={INK} strokeWidth={8} /> : null}
    <path d={`M -62 ${box ? 46 : 6} L 62 ${box ? 46 : 6} L 72 150 L -72 150 Z`} fill="#fff8ec" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M -66 92 L 67 92" stroke={RED} strokeWidth={20} />
    {[-22, 14].map((x, i) => <path key={x} d={`M ${x} -34 q ${10 * Math.sin(t * 3 + i * 2)} -18 0 -34 q ${-10 * Math.sin(t * 3 + i * 2)} -16 0 -30`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />)}
  </g>
);
/** A slice of pizza, its point down at (0, 60). */
const Slice: React.FC<{ s?: number; bite?: boolean }> = ({ s = 1, bite }) => (
  <g transform={`scale(${s})`}>
    <path d={bite ? "M -62 -56 L 62 -56 L 34 14 q -16 -14 -30 2 q -18 -14 -32 0 Z" : "M -62 -56 L 62 -56 L 0 74 Z"} fill="#ffcf4a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -70 -58 Q 0 -96 70 -58 Q 72 -36 0 -46 Q -72 -36 -70 -58 Z" fill="#d98a3d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={-18} cy={-20} r={13} fill="#d8402f" stroke={INK} strokeWidth={5} /><circle cx={20} cy={-14} r={11} fill="#d8402f" stroke={INK} strokeWidth={5} />{bite ? null : <circle cx={0} cy={26} r={9} fill="#d8402f" stroke={INK} strokeWidth={5} />}
  </g>
);

/** The photo of the two friends. `burnt`: how much of it the fire has taken from its lower left corner, 0 to 1. */
const Photo: React.FC<{ x: number; y: number; t: number; burnt: number; lost?: boolean }> = ({ x, y, t, burnt, lost }) => {
  const [w, h] = [600, 640];
  const r = burnt * 760;
  const edge: Pt[] = Array.from({ length: 13 }, (_, i) => {
    const a = rad(-(i * 90) / 12);
    const q = r * (0.93 + 0.14 * rnd(i + 5));
    return [-w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q];
  });
  const hole = `M ${-w / 2 - 40} ${h / 2 + 40} L ${edge[0][0]} ${h / 2 + 40} ${edge.map(([a, b]) => `L ${a} ${b}`).join(" ")} L ${-w / 2 - 40} ${edge[12][1]} Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(5) scale(0.88)`}>
      <mask id="coach-burn"><rect x={-w} y={-h} width={2 * w} height={2 * h} fill="#fff" />{burnt > 0 ? <path d={hole} fill="#000" /> : null}</mask>
      <g mask="url(#coach-burn)">
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#fffdf4" stroke={INK} strokeWidth={10} />
        <clipPath id="coach-photo"><rect x={-w / 2 + 36} y={-h / 2 + 36} width={w - 72} height={h - 150} /></clipPath>
        <g clipPath="url(#coach-photo)">
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#8fd6ff" /><path d={`M ${-w / 2} 96 Q -120 30 40 84 Q 180 40 ${w / 2} 90 L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`} fill="#77cf74" />
          <circle cx={200} cy={-216} r={42} fill={YELLOW} />
          <Hany x={-122} y={420} s={0.72} pose={P([-20, 8], [86, 10], [-8, 2], [8, -2], 4, 4)} face={lost ? { ...FACES.sad, look: [0.6, 0] } : FACES.joy} look={HANY} t={0} half shadow={false} />
          <Hany x={126} y={420} s={0.72} pose={P([-86, -10], [22, -8], [-8, 2], [8, -2], -4, -4)} face={lost ? { ...FACES.smug, look: [-0.7, 0.1] } : FACES.joy} look={SAMEH} t={0} half shadow={false} />
        </g>
        <rect x={-w / 2 + 36} y={-h / 2 + 36} width={w - 72} height={h - 150} fill="none" stroke={INK} strokeWidth={7} />
        <text y={h / 2 - 42} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={58} fill={INK} style={{ direction: "rtl" }}>أصحاب للأبد</text>
        {burnt > 0 ? <path d={`M ${edge.map(([a, b]) => `${a} ${b}`).join(" L ")}`} stroke="#5a2a10" strokeWidth={52} fill="none" strokeLinejoin="round" opacity={0.75} /> : null}
      </g>
      {burnt > 0 ? <path d={`M ${edge.map(([a, b]) => `${a} ${b}`).join(" L ")}`} stroke={INK} strokeWidth={15} fill="none" strokeLinejoin="round" /> : null}
      {burnt > 0 ? <g transform="rotate(-5)">{[1, 4, 6, 8, 11].map((i) => <Flame key={i} x={edge[i][0] - 8} y={edge[i][1] + 26} s={Math.min(1, burnt * 3) * (0.62 + 0.3 * rnd(i))} t={t} i={i} />)}</g> : null}
    </g>
  );
};

/** What the coach claims, in the title's letters: a yellow line and a red band, popping as the voice says it. */
export const Slogan: React.FC<{ k: number; lines: { text: string; band?: boolean; size?: number }[]; y?: number; size?: number }> = ({ k, lines, y = 474, size = 146 }) => (
  <Pop x={540} y={y + 60} k={k}><SketchTitle x={540} y={y} lines={lines} size={size} /></Pop>
);
/** How late the answer is, on a stopwatch. */
const Stopwatch: React.FC<{ x: number; y: number; text: string; k: number; t: number }> = ({ x, y, text, k, t }) => (
  <Pop x={x} y={y} k={k} r={Math.sin(t * 22) * 2.5}>
    <g transform={`translate(${x} ${y})`}>
      <rect x={-22} y={-190} width={44} height={50} rx={10} fill="#cfd4de" stroke={INK} strokeWidth={9} /><path d="M 104 -108 L 132 -136" stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <circle r={146} fill="#fff" stroke={INK} strokeWidth={14} /><circle r={118} fill="none" stroke={RED} strokeWidth={12} />
      <text y={30} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={92} fill={INK} style={{ direction: "ltr" }}>{text}</text>
    </g>
  </Pop>
);

/** The crack in the floor between the two friends: `k` 0 closed, 1 open; from the wall to us. `lit`: over the veil of the
 * recitation, its two edges alone, a warm light that fades out above the verse's translation. */
const Crack: React.FC<{ k: number; lit?: boolean }> = ({ k, lit }) => {
  if (k <= 0.01) return null;
  const mid: Pt[] = [[540, FLOOR + 6], [562, 1286], [518, 1336], [566, 1392], [508, 1462], [584, 1560], [500, 1690], [560, 1940]];
  const half = (i: number) => k * (7 + i * 16);
  const side = (q: -1 | 1): Pt[] => mid.map(([x, y], i) => [x + q * half(i), y]);
  const d = (pts: Pt[]) => `M ${pts.map(([x, y]) => `${x} ${y}`).join(" L ")}`;
  if (!lit) return <path d={`${d([...side(-1), ...side(1).reverse()])} Z`} fill="#0b0716" stroke={INK} strokeWidth={10} strokeLinejoin="round" />;
  return (
    <g fill="none" stroke="url(#coach-crack)" strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id="coach-crack" gradientUnits="userSpaceOnUse" x1="0" y1={FLOOR} x2="0" y2="1470"><stop offset="0" stopColor="#ffb27a" /><stop offset="0.55" stopColor="#ffb27a" /><stop offset="1" stopColor="#ffb27a" stopOpacity="0" /></linearGradient></defs>
      <path d={`${d([...side(-1), ...side(1).reverse()])} Z`} fill="#05030c" fillOpacity={0.6} stroke="none" />
      {([-1, 1] as const).map((q) => <path key={q} d={d(side(q))} strokeWidth={6} />)}
    </g>
  );
};

/** هاني on his sofa, his phone up beside his head. */
const COUCH: Pt = [330, 1366];
const OnSofa: React.FC<{ face: FaceSpec; t: number; on?: number; pose?: typeof POSES.hold; big?: number }> = ({ face, t, on = 1, pose = POSES.hold, big = 1 }) => {
  const [x, y] = COUCH;
  return (
    <g>
      <g transform={`translate(${x} 0) scale(0.86 1) translate(${-x} 0)`}><Sofa x={x} y={y} part="under" /></g>
      <Hany x={x} y={y - 208 + 188 * 0.9} s={0.9} half shadow={false} pose={pose} face={face} look={HANY} t={t} right={<HandPhone on={on} />} big={big} />
      <g transform={`translate(${x} 0) scale(0.86 1) translate(${-x} 0)`}><Sofa x={x} y={y} part="over" /></g>
      <SeatedLegs x={x} y={y} look={HANY} />
    </g>
  );
};

/** He looks for help on his phone, and the « expert » comes out of it: `label`, what he is an expert in. */
export const coachScene = (label: string, size = 100): Scene => ({ set: "", still: 3.4, back: sun("#ff9a1f", "#ffb84a"), draw: (u, t, at) => {
    const out = at(1);                                                     // « طلعله الكوتش وِلعة »
    const k = pop(u, u - out, 0.45);
    const scroll = Math.max(0, Math.min(u, u - out)) * 620;
    const PH = lerp(980, 1180, ease(out, -0.12, 0.12));                    // the phone, down when he comes out of it
    const [pw, ph] = [420, lerp(720, 330, ease(out, -0.12, 0.12))];
    return (
      <>
        {k > 0.01 ? (
          <g transform={`translate(540 ${PH}) scale(${k}) translate(-540 ${-PH})`}>
            <Marks x={540} y={880} r={300} n={9} from={-200} span={220} />
            <Hany x={540} y={PH + 218} s={1.12} half shadow={false} pose={{ ...RAISED, lean: Math.sin(t * 3) * 2 }} face={{ ...SLY, look: [0, 0.2] }} look={COACH} t={t} front={LAPELS} right={<Match t={t} />} />
          </g>
        ) : null}
        <g transform={`translate(540 ${PH + (out > 0 ? 60 : 0)})`}>
          <rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={46} fill="#22242c" stroke={INK} strokeWidth={12} />
          <clipPath id="coach-feed"><rect x={-pw / 2 + 24} y={-ph / 2 + 30} width={pw - 48} height={ph - 60} rx={20} /></clipPath>
          <g clipPath="url(#coach-feed)">
            <rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} fill={out > 0 ? "#ffe07a" : "#eef2f8"} />
            {out > 0 ? null : Array.from({ length: 9 }, (_, i) => {
              const y = -ph / 2 + 40 + i * 250 - scroll;
              return (
                <g key={i}>
                  <rect x={-168} y={y} width={336} height={226} rx={20} fill="#fff" stroke={INK} strokeWidth={6} />
                  <circle cx={128} cy={y + 40} r={22} fill={["#8fd3ff", "#ffb020", "#8fe08a", "#ff8f8f"][i % 4]} stroke={INK} strokeWidth={5} /><rect x={-60} y={y + 30} width={160} height={18} rx={9} fill="#cfd6e2" />
                  <rect x={-148} y={y + 78} width={296} height={126} rx={12} fill={["#cdb7ff", "#ffd9a0", "#bfe6ff", "#c9f2c4"][i % 4]} />
                </g>
              );
            })}
          </g>
          {out < 0 ? [-1, 1].map((s) => <g key={s}><path d={`M ${s * 250} 420 L ${s * 232} 130`} stroke={INK} strokeWidth={74} strokeLinecap="round" /><path d={`M ${s * 250} 420 L ${s * 232} 130`} stroke="#fff" strokeWidth={54} strokeLinecap="round" /></g>) : null}
        </g>
        <Slogan k={pop(u, u - out + 0.35)} y={468} lines={[{ text: "الكوتش وِلعة", size: 132 }]} />
        <Pop x={540} y={1300} k={pop(u, u - at(2))} r={0}><SketchTitle x={540} y={1300} lines={[{ text: label, band: true, size }]} /></Pop>
      </>
    );
  } });

// --------------------------------------------------------------------------------------------- « شاف رسالتك… » (17:53)

const APART = { hany: 236, sameh: 846 };
const SAG = P([-14, 6], [14, -6], [-8, 2], [8, -2], 0, 8);
const SEEN: Record<string, Scene> = {
  hook: { set: "", still: 1, back: (_f, _u, t) => <Room t={t} bare />, draw: (_u, t, at, cover) => {
    const [saw, none] = [at(1), at(2)];
    const beat = saw > 0 && saw < 0.5 ? 0.5 * Math.sin((saw / 0.5) * Math.PI) : 0;
    return (
      <>
        <OnSofa t={t} face={none > 0 && !cover ? { ...FACES.sad, look: [0.75, -0.1] } : { ...FACES.shock, look: [0.75, -0.1] }} />
        <Marks x={330} y={856} r={186} n={4} from={-176} span={62} />
        <Pop x={760} y={920} k={1 + 0.02 * Math.sin(t * 5)}>
          <Contact x={760} y={756} w={540} t={t} />
          <Message x={760} y={982} w={520} lines={["عندي مشكلة…", "ومحتاجلك"]} en="I've got a problem… I need you" size={72} read bump={beat} />
        </Pop>
        {cover ? null : <SketchTitle x={540} y={478} lines={[{ text: "شاف رسالتك…", size: 116 }, { text: "وما ردّش؟!", band: true, size: 130 }]} />}
      </>
    );
  } },
  coach: coachScene("خبير علاقات!"),
  one: { set: "", still: 2.8, back: sun("#e3322f", "#f2524a"), draw: (u, t, at) => {
    const late = at(2);
    return (
      <>
        <Photo x={650} y={1030} t={t} burnt={0.2 * ease(late, -0.1, 0.9) + (u > 0.5 ? 0.05 : 0)} />
        <Hany x={170} y={F + 40} s={0.72} pose={P([-30, -60], [52, 24], [-10, 4], [12, -4], 6, 2)} face={{ ...SLY, look: [0.7, 0] }} look={COACH} t={t} front={LAPELS} right={<Match t={t} r={44} s={0.9} />} />
        <Stopwatch x={540} y={500} text="1:00" t={t} k={pop(u, u - at(1)) * (1 - ease(late, -0.12, 0))} />
        <Slogan k={pop(u, u - late)} lines={[{ text: "مش فارق", size: 146 }, { text: "معاه!", band: true, size: 146 }]} />
      </>
    );
  } },
  two: { set: "", still: 2, back: sun("#6a2bc4", "#8145dc"), draw: (u, t, at) => {
    const forgot = at(1);
    return (
      <>
        <Photo x={580} y={1030} t={t} burnt={lerp(0.27, 0.46, ease(u, 0, 2.2))} lost={forgot > -0.1} />
        <Stopwatch x={540} y={500} text="2:00" t={t} k={pop(u, 0.05) * (1 - ease(forgot, -0.12, 0))} />
        <Slogan k={pop(u, u - forgot)} lines={[{ text: "نسي", size: 146 }, { text: "اسمك!", band: true, size: 146 }]} />
        <Pop x={870} y={850} k={pop(u, u - forgot - 0.3)}><Say x={880} y={850} text="مين ده؟" to={[780, 980]} size={60} /></Pop>
      </>
    );
  } },
  five: { set: "", still: 3.2, back: sun("#b3122a", "#cf2a3f"), draw: (u, t, at) => {
    const [acts, since] = [at(1), at(2)];
    const off = ease(since, -0.1, 0.25);
    const y = F + 40;
    return (
      <>
        <g transform="translate(540 906)"><rect x={-330} y={-150} width={660} height={330} rx={14} fill="#1f6b4a" stroke="#8a5a3c" strokeWidth={26} /><rect x={-344} y={-164} width={688} height={358} rx={18} fill="none" stroke={INK} strokeWidth={8} />
          <text y={-30} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={104} fill="#fff" opacity={0.92} style={{ direction: "rtl" }}>أ ب ت</text></g>
        <path d={`M 770 700 L 560 ${y} L 1010 ${y} Z`} fill="#fff2b0" opacity={acts > 0 ? 0.34 : 0} />
        <Hany x={290} y={y} s={0.76} pose={P([-20, 20], [20, -20], [-8, 2], [8, -2])} face={acts > 0 ? { ...FACES.shock, look: [0.8, 0], sweat: 1 } : FACES.joy} look={{ ...KID, hair: "spikes" }} t={t} left={<g transform="translate(-6 30)"><rect x={-44} y={0} width={88} height={86} rx={16} fill="#2f86e0" stroke={INK} strokeWidth={8} /></g>} />
        <Hany x={780} y={y} s={0.76} pose={P([-20, 20], [lerp(70, 96, off), lerp(118, 40, off)], [-8, 2], [8, -2])} face={{ ...FACES.smug, look: [-0.7, 0.1] }} look={{ ...KID, over: CURLS, hair: "none" }} t={t} />
        <g transform={`translate(${lerp(780, 968, off)} ${lerp(y - 408, y - 330, off)}) rotate(${lerp(0, 24, off)}) scale(${lerp(0.86, 0.72, off)})`}>
          <path d="M -112 -96 Q 0 -132 112 -96 Q 126 60 0 132 Q -126 60 -112 -96 Z" fill="#fffdf4" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
          <path d="M -72 -34 q 28 -34 52 0 M 20 -34 q 28 -34 52 0" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" /><path d="M -58 28 Q 0 104 58 28 Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        </g>
        <Stopwatch x={540} y={500} text="5:00" t={t} k={pop(u, 0.02) * (1 - ease(acts, -0.12, 0))} />
        <Slogan k={pop(u, u - acts) * (1 - ease(since, -0.1, 0))} lines={[{ text: "بيمثّل", size: 146 }, { text: "عليك!", band: true, size: 146 }]} />
        <Slogan k={pop(u, u - since)} lines={[{ text: "من أولى", size: 136 }, { text: "ابتدائي!", band: true, size: 146 }]} />
      </>
    );
  } },
  pizza: { set: "", still: 2.4, back: (_f, _u, t, at) => at(2) > -0.1 ? <Sun a="#173a4a" b="#1e4a5e" t={t} /> : <Sun a="#ffc42e" b="#ffd662" t={t} />, draw: (u, t, at) => {
    const [ate, sign] = [at(1), at(2)];
    if (sign > -0.1) {
      // the detective and his evidence, a red thread from one piece to the other
      const pins: [Pt, React.ReactNode][] = [[[250, 770], <Slice key="s" s={0.95} bite />], [[560, 736], <g key="c" transform="translate(0 -8)"><Ticks x={-6} y={8} read s={1.9} /></g>], [[850, 780], <text key="t" y={26} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={70} fill={INK} style={{ direction: "ltr" }}>5:00</text>]];
      return (
        <>
          <path d={`M 250 662 L 560 628 L 850 672 L 640 1040`} stroke={RED} strokeWidth={10} fill="none" strokeLinejoin="round" strokeDasharray="1200" strokeDashoffset={1200 * (1 - ease(sign, 0.05, 0.5))} />
          {pins.map(([[x, y], what], i) => (
            <Pop key={i} x={x} y={y} k={pop(sign, -0.1 + i * 0.1)} r={[-6, 3, 7][i]}><g transform={`translate(${x} ${y})`}><rect x={-120} y={-116} width={240} height={226} fill="#fffdf4" stroke={INK} strokeWidth={9} />{what}<circle cy={-108} r={15} fill={RED} stroke={INK} strokeWidth={6} /></g></Pop>
          ))}
          <Hany x={430} y={F + 200} s={1.05} pose={P([-40, -70], [66, 104], [-8, 2], [8, -2], 6, 4)} face={{ eyes: "squint", brows: "angry", mouth: "flat", look: [0.5, -0.3] }} look={HANY} t={t} half shadow={false} />
          <g transform={`translate(${640 + Math.sin(t * 4) * 8} 1040)`}><path d="M 82 82 L 178 190" stroke={INK} strokeWidth={44} strokeLinecap="round" /><path d="M 82 82 L 176 188" stroke="#8a5a3c" strokeWidth={26} strokeLinecap="round" /><circle r={106} fill="#dff4ff" opacity={0.92} stroke={INK} strokeWidth={18} /><ellipse cx={-6} cy={4} rx={66} ry={74} fill="#fff" stroke={INK} strokeWidth={9} /><circle cx={6} cy={-10} r={24} fill={INK} /><path d="M -84 -40 q 22 -44 58 -52" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" /></g>
          <Slogan k={pop(sign, 0)} y={490} lines={[{ text: "كانت علامة!", band: true, size: 140 }]} />
        </>
      );
    }
    const bite = Math.abs(Math.sin(Math.max(0, ate - 0.7) * 6));
    return (
      <>
        <Thought x={640} y={720} k={pop(u, 0.12)} to={[360, 980]}>{null}</Thought>
        <Pop x={640} y={720} k={pop(u, 0.16)}>
          <ellipse cx={640} cy={710} rx={330} ry={290} fill="#fff" stroke={INK} strokeWidth={11} />
          <clipPath id="coach-memory"><ellipse cx={640} cy={710} rx={318} ry={278} /></clipPath>
          <g clipPath="url(#coach-memory)">
            <rect x={300} y={410} width={680} height={600} fill="#ffe9c2" />
            <g transform={`translate(0 ${lerp(640, 0, ease(ate, -0.15, 0.2))})`}>
              <Hany x={640} y={1160} s={0.98} half shadow={false} pose={P([-34, -70], [40, 128], [-8, 2], [8, -2])} face={{ ...FACES.joy, open: ate > 0.7 ? 0.15 + 0.5 * bite : 0 }} look={SAMEH} t={t} />
            </g>
            <g transform={`translate(${lerp(640, 720, ease(ate, 0.3, 0.6)) - bite * 14} ${lerp(ate > -0.15 ? 880 : 860, 740, ease(ate, 0.3, 0.6)) - bite * 8}) rotate(${lerp(0, -64, ease(ate, 0.3, 0.6))}) scale(${lerp(1.5, 1, ease(ate, 0.3, 0.6))})`}><Slice s={1.1} bite={ate > 1.1} /></g>
          </g>
          <g transform="translate(640 1020)"><path d="M -190 -40 L 190 -40 L 220 34 L -220 34 Z" fill="#fff3df" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><circle cx={0} cy={-4} r={9} fill="#d98a3d" /><circle cx={60} cy={8} r={6} fill="#d98a3d" /><circle cx={-80} cy={4} r={7} fill="#d98a3d" /></g>
        </Pop>
        <Hany x={250} y={F + 40} s={0.88} pose={P([-20, 10], [40, 132], [-8, 2], [8, -2], 0, -6)} face={ate > 0.6 ? { eyes: "squint", brows: "angry", mouth: "frown", look: [0.6, -0.6] } : { ...FACES.calm, brows: "one", mouth: "flat", look: [0.6, -0.8] }} look={HANY} t={t} />
      </>
    );
  } },
  hurt: { set: "", still: 2.1, back: sun("#1b1c4e", "#26286a"), draw: (u, t, at) => {
    const word = at(1);
    const lean = 10 + 4 * ease(word, -0.2, 0.2);
    return (
      <>
        <circle cx={545} cy={1000} r={400 + Math.sin(t * 9) * 14} fill="#ffb84a" opacity={0.2} /><circle cx={545} cy={1000} r={240 + Math.sin(t * 11) * 10} fill="#ffcf5a" opacity={0.28} />
        <Hany x={790} y={F + 40} s={0.88} pose={P([-46, 128], [40, -128], [-8, 2], [8, -2], 0, 8)} face={word > 0 ? { ...FACES.fury, look: [-0.3, 0.7] } : { ...FACES.sad, look: [-0.5, 0.5] }} look={HANY} t={t} big={1 + 0.1 * ease(word, 0, 0.8)}
          front={<g transform="translate(-6 -262)"><HandPhone /></g>} />
        <Hany x={250} y={F + 40} s={0.88} pose={{ ...P([-46, -90], [64, 50], [-10, 4], [14, -4]), lean, head: 6 }} face={{ ...SLY, look: [0.8, 0], open: 0.25 + 0.25 * Math.abs(Math.sin(t * 9)) }} look={COACH} t={t} front={LAPELS} right={<Match t={t} r={6} />} />
        <Slogan k={pop(u, u - word - 0.25)} lines={[{ text: "كلمة", size: 140 }, { text: "توجعه!", band: true, size: 146 }]} />
      </>
    );
  } },
  // His phone, close: what he writes, letter by letter, and « send ».
  send: { set: "", still: 1.7, back: () => <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#e8dcc8" />, draw: (u, t) => {
    const text = "عمرك ما كنت صاحبي.";
    const typed = text.slice(0, Math.floor(ease(u, 0, 0.05) * text.length * Math.max(0, Math.min(1, (u - 0.05) / 0.95))));
    const sent = u - 1.22;
    const up = ease(sent, 0, 0.18);
    return (
      <>
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 40) * H} r={16 + rnd(i + 9) * 26} fill="none" stroke="#d6c6aa" strokeWidth={7} />)}
        <rect x={-60} y={-60} width={W + 120} height={550} fill="#0f8f6b" /><path d={`M -60 490 L ${W + 60} 490`} stroke={INK} strokeWidth={10} />
        <g transform="translate(540 412) scale(1.2)"><Contact x={90} y={-6} w={600} t={t} /></g>
        <Message x={680} y={692} w={640} lines={["عندي مشكلة…", "ومحتاجلك"]} en="I've got a problem… I need you" size={70} read />
        {sent > 0 ? <Pop x={600} y={lerp(1260, 1060, up)} k={0.7 + 0.3 * pop(sent, 0, 0.3)}><Message x={600} y={lerp(1260, 1060, up)} w={800} lines={["عمرك ما كنت", "صاحبي."]} en="You were never my friend." size={96} fill="#ffc9c2" ink="#b3121c" /></Pop> : null}
        <rect x={190} y={1290} width={840} height={150} rx={75} fill="#fff" stroke={INK} strokeWidth={10} />
        {sent > 0 ? null : <text x={980} y={1390} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={76} fill={INK} style={{ direction: "rtl" }}>{typed}{Math.sin(t * 14) > 0 ? "|" : ""}</text>}
        <g transform={`translate(100 1365) scale(${1 - 0.18 * Math.max(0, 1 - Math.abs(sent) / 0.12)})`}><circle r={74} fill="#0f8f6b" stroke={INK} strokeWidth={10} /><path d="M -34 0 L 32 -32 L 14 0 L 32 32 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
        {Math.abs(sent) < 0.3 ? <g transform={`translate(${lerp(170, 122, Math.min(1, (sent + 0.3) / 0.25))} ${lerp(1660, 1460, Math.min(1, (sent + 0.3) / 0.25))}) rotate(-12)`}><rect x={-46} y={-60} width={92} height={420} rx={46} fill="#fff" stroke={INK} strokeWidth={10} /><path d="M -24 -30 q 24 -22 48 0" stroke={INK} strokeWidth={6} fill="none" /></g> : null}
      </>
    );
  } },
  // Three knocks, in the silence before « الباب خبط ».
  knock: { set: "", still: 2.2, back: (_f, _u, t, at) => { const k = at(1) + 0.46; return <Room t={t} shake={k > 0 && k < 0.66 && k % 0.22 < 0.13 ? 1 : 0} />; }, draw: (_u, t, at) => {
    const k = at(1) + 0.46;
    return (
      <>
        <OnSofa t={t} pose={k > 0 ? POSE.recoil : POSES.hold} face={k > 0 ? { ...FACES.shock, look: [0.9, 0] } : { eyes: "squint", brows: "angry", mouth: "smile", look: [0.6, 0] }} />
        {k > 0 ? <Marks x={330} y={856} r={186} n={5} from={-160} span={110} /> : null}
        {[[640, 700, -12], [900, 520, 10], [690, 990, -4]].map(([x, y, r], i) => <Pop key={i} x={x} y={y} k={pop(k, i * 0.22, 0.2)} r={r}><SketchTitle x={x} y={y} lines={[{ text: "خبط!", size: 104 - i * 6 }]} /></Pop>)}
      </>
    );
  } },
  coming: { set: "", still: 2, back: (_f, u, t) => <Room t={t} door={slam(u, 0.12)} />, draw: (u, t, at) => {
    const pant = Math.sin(t * 13) * 7;
    return (
      <>
        <Hany x={250} y={F + 40} s={0.9} pose={keyed(u, [[0, POSE.recoil], [0.7, POSES.stand]])} face={{ ...FACES.shock, look: [0.9, 0] }} look={HANY} t={t} right={<HandPhone />} />
        {u > 0.12 ? (
          <g>
            <Hany x={846} y={FLOOR + 64 + pant * 0.4} s={0.88} pose={P([-34, 16], [34, -16], [-10, 4], [10, -4], 0, pant * 0.3)} face={{ ...FACES.joy, sweat: 3, look: [-0.6, 0] }} look={SAMEH} t={t} left={<Bag t={t} box />} right={<Bag t={t} />} />
            <Marks x={846} y={800} r={176} n={5} from={-150} span={120} />
          </g>
        ) : null}
        <Slogan k={pop(u, u - at(1))} y={486} lines={[{ text: "كان جاي!", band: true, size: 150 }]} />
      </>
    );
  } },
  // He reads what was sent while he was on the stairs.
  reads: { set: "", still: 1.8, back: (_f, _u, t) => <g transform="translate(-300 -340) scale(1.28)"><Room t={t} door={1} /></g>, draw: (u, t) => {
    const hurt = ease(u, 0.95, 1.2);
    return (
      <>
        <Hany x={180} y={F + 40} s={0.74} pose={POSES.dread} face={{ ...FACES.guilty, look: [0.9, -0.1], sweat: 3 }} look={HANY} t={t} />
        <Hany x={690} y={F + 130} s={1.08} pose={P([-26, 12], [44, 122], [-10, 4], [10, -4], 0, 8 * hurt)} face={hurt > 0.5 ? { ...FACES.sad, look: [0.5, 0.4] } : { ...FACES.joy, eyes: "open", look: [0.5, 0.3] }} look={SAMEH} t={t}
          left={<Bag t={t} box />} right={<g transform={`rotate(${u > 0.2 && u < 0.6 ? Math.sin(t * 60) * 7 : 0})`}><HandPhone /></g>} />
        <Pop x={560} y={500} k={pop(u, 0.4)}><Message x={560} y={500} w={740} lines={["عمرك ما كنت", "صاحبي."]} en="You were never my friend." size={84} fill="#ffc9c2" ink="#b3121c" read /></Pop>
      </>
    );
  } },
  turn: { set: "", back: (_f, u, t) => <Room t={t} door={1} night={ease(u, 0, 0.8)} />, draw: (_u, t, at) => (
    <>
      <Hany x={APART.hany} y={F + 40} s={0.9} pose={SAG} face={{ ...FACES.guilty, look: [0.4, 0.8] }} look={HANY} t={t} right={<HandPhone on={1 - ease(at(1), 0, 0.3)} />} />
      <Hany x={APART.sameh} y={F + 40} s={0.9} pose={SAG} face={{ ...FACES.sad, look: [-0.4, 0.8] }} look={SAMEH} t={t} left={<Bag t={t} box />} right={<Bag t={t} />} />
    </>
  ) },
  crack: { set: "", back: (_f, u, t) => <><Room t={t} door={1} night={1} /><Crack k={ease(u, 0.6, 12)} /></>, draw: (_u, t) => (
    <>
      <Hany x={APART.hany} y={F + 40} s={0.9} pose={SAG} face={{ ...FACES.guilty, look: [0.4, 0.8] }} look={HANY} t={t} right={<HandPhone on={0} />} />
      <Hany x={APART.sameh} y={F + 40} s={0.9} pose={SAG} face={{ ...FACES.sad, look: [-0.4, 0.8] }} look={SAMEH} t={t} left={<Bag t={t} box />} right={<Bag t={t} />} />
    </>
  ) },
  // One word, one step: the crack closes under it.
  mend: { set: "", still: 3, back: (_f, _u, t, at) => <><Room t={t} door={1} night={1 - ease(at(1), -0.6, 0.6)} /><Crack k={1 - ease(at(1), -1.4, 0.3)} /></>, draw: (_u, t, at) => {
    const k = ease(at(1), -1.0, 0.5);
    const w = k > 0 && k < 1 ? Math.sin(k * Math.PI * 4) * 22 : 0;
    return (
      <>
        <Hany x={lerp(APART.hany, 400, k)} y={F + 40} s={0.9} pose={P([-16, 8], [lerp(16, 78, k), lerp(-8, 14, k)], [-8 + w, 2], [8 - w, -2], 2 * k, 0)} face={k > 0.6 ? { ...FACES.calm, brows: "worried", look: [0.8, 0] } : { ...FACES.guilty, look: [0.8, 0.1] }} look={HANY} t={t} />
        <Hany x={APART.sameh} y={F + 40} s={0.9} pose={P([-14, 6], [14, -6], [-8, 2], [8, -2], 0, 8 * (1 - k))} face={k > 0.6 ? { ...FACES.calm, look: [-0.8, 0] } : { ...FACES.sad, look: [-0.8, 0.2] }} look={SAMEH} t={t} left={<Bag t={t} box />} right={<Bag t={t} />} />
      </>
    );
  } },
  food: { set: "", still: 2.6, back: (_f, _u, t) => <Room t={t} door={1} />, draw: (u, t, at) => {
    const up = pop(u, u - at(1), 0.35);
    return (
      <>
        <Hany x={300} y={F + 40} s={0.9} pose={up > 0.5 ? POSES.cheer : POSES.stand} face={up > 0.5 ? { ...FACES.joy, look: [0.6, 0] } : { ...FACES.calm, look: [0.8, 0] }} look={HANY} t={t} />
        <Hany x={800} y={F + 40} s={0.9} pose={P([lerp(-34, -118, up), lerp(16, -20, up)], [lerp(34, 118, up), lerp(-16, 20, up)], [-8, 2], [8, -2])} face={{ ...FACES.joy, open: up > 0 && u - at(1) < 1 ? 0.6 : 0 }} look={SAMEH} t={t} left={<Bag t={t} box />} right={<Bag t={t} />} />
        <Pop x={560} y={456} k={up} r={-3}><Say x={560} y={456} text="الأكل هيبرد!" to={[740, 700]} size={112} shout /></Pop>
      </>
    );
  } },
  bribe: { set: "", still: 1, back: (_f, _u, t) => <Room t={t} />, draw: (u, t) => <Supper t={t} buzz={u > 0.15 && u < 0.7} card={pop(u, 0.2, 0.3) * (1 - ease(u, 1.3, 1.42))} flip={ease(u, 1.3, 1.5)} reach={ease(u, 1.05, 1.3) * (1 - ease(u, 1.5, 1.75))} /> },
  share: { set: "", still: 1.5, back: (_f, _u, t) => <Room t={t} />, draw: (u, t, at) => <Supper t={t} flip={1} last={ease(u, 0.2, 0.9)} wink={at(1) > 0} /> },
};

/** The two of them on the sofa, dinner on the low table; the phone in front, and what the coach still writes on it
 * (`card`); `flip`: turned over; `last`: the last slice pushed to هاني. */
const Supper: React.FC<{ t: number; buzz?: boolean; card?: number; flip: number; reach?: number; last?: number; wink?: boolean }> = ({ t, buzz, card = 0, flip, reach = 0, last, wink }) => {
  const chew = 0.12 + 0.2 * Math.abs(Math.sin(t * 6));
  const us = last !== undefined;
  const bx = lerp(620, 470, last ?? 0);
  return (
    <g>
      <g transform="translate(0 66)">
      <g transform="translate(540 0) scale(1.18 1) translate(-540 0)"><Sofa x={540} y={1270} part="under" /></g>
      <Hany x={320} y={1240} s={0.92} half shadow={false} pose={us ? P([-40, 60], [30, 60], [-8, 2], [8, -2]) : P([-40, 100], [lerp(34, 44, reach), lerp(124, 10, reach)], [-8, 2], [8, -2])} face={us ? { ...FACES.joy, eyes: "open", look: [0, 0] } : { ...FACES.calm, look: [0.5, 0.1], open: chew }} look={HANY} t={t} right={us || reach > 0.3 ? null : <Slice s={0.62} bite />} />
      <Hany x={770} y={1240} s={0.92} half shadow={false} pose={us ? P([lerp(-20, -58, last ?? 0), 40], [40, -60], [-8, 2], [8, -2]) : P([-34, -124], [40, -100], [-8, 2], [8, -2])} face={us ? { ...FACES.joy, eyes: wink ? "happy" : "open", look: [0, 0] } : { ...FACES.calm, look: [-0.5, 0.1], open: chew }} look={SAMEH} t={t + 0.4} left={us ? null : <Slice s={0.62} />} />
      <g transform="translate(540 0) scale(1.18 1) translate(-540 0)"><Sofa x={540} y={1270} part="over" /></g>
      <path d="M 70 1130 L 1010 1130 L 1060 1330 L 20 1330 Z" fill="#d98a4e" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><rect x={20} y={1330} width={1040} height={44} rx={8} fill="#a8622f" stroke={INK} strokeWidth={10} />
      <path d="M 90 1374 L 90 1500 M 990 1374 L 990 1500" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M 90 1374 L 90 1498 M 990 1374 L 990 1498" stroke="#a8622f" strokeWidth={18} />
      {/* the kofta, and the box of pizza */}
      <g transform="translate(880 1215)"><ellipse rx={124} ry={40} fill="#fff" stroke={INK} strokeWidth={9} />{[-62, -20, 24, 66].slice(0, us ? 2 : 4).map((x, i) => <rect key={x} x={x - 17} y={-36 + (i % 2) * 10} width={36} height={56} rx={18} fill="#8a4a26" stroke={INK} strokeWidth={7} transform={`rotate(${-14 + i * 9} ${x} 0)`} />)}</g>
      <g transform={`translate(${bx} 1230)`}>
        <path d="M -140 -56 L 140 -56 L 166 56 L -166 56 Z" fill="#fff3df" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {us ? <g transform="rotate(8)"><Slice s={0.72} /></g> : [-66, 0, 66].map((x, i) => <g key={x} transform={`translate(${x} 0) rotate(${(i - 1) * 16})`}><Slice s={0.6} /></g>)}
      </g>
      <g transform={`translate(${us ? 210 : 330 + (buzz ? Math.sin(t * 80) * 5 : 0)} 1262)`}>
        <path d="M -118 -42 L 110 -42 L 128 40 L -136 40 Z" fill="#22242c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {flip < 0.5 ? <path d="M -100 -30 L 94 -30 L 108 28 L -116 28 Z" fill={buzz || card > 0 ? "#ffd27a" : "#3a3f4c"} /> : <circle cx={-86} cy={-18} r={11} fill="#6b7180" stroke={INK} strokeWidth={5} />}
      </g>
      </g>
      {card > 0.01 ? (
        <Pop x={330} y={1270} k={card}>
          <path d="M 500 630 L 420 1240 L 580 630 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <rect x={90} y={316} width={900} height={320} rx={48} fill="#fff" stroke={INK} strokeWidth={12} /><path d="M 512 632 L 568 632" stroke="#fff" strokeWidth={16} />
          <g transform="translate(890 398) scale(0.27)"><BigHead face={SLY} hair="none" t={t} over={QUIFF} /></g>
          <text x={816} y={418} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={56} fill="#7b3fd0" style={{ direction: "rtl" }}>الكوتش وِلعة</text>
          <text x={540} y={534} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={84} fill={RED} style={{ direction: "rtl" }}>ده بيرشيك بالكفتة!!</text>
          <text x={540} y={600} textAnchor="middle" fontFamily={FONT.latin} fontStyle="italic" fontWeight={600} fontSize={42} fill={INK}>He&apos;s bribing you with kofta!!</text>
        </Pop>
      ) : null}
    </g>
  );
};

const seen = sketch(SEEN);
/** Under the recitation the picture is veiled; the crack alone is drawn again over the veil, its edge lit. */
const Seen: Drawn = (p) => {
  const u = p.t - p.since("crack");
  return (
    <>
      {seen(p)}
      {p.recited && (p.said || p.phrase) ? <g opacity={0.85 * p.recited}><Crack k={ease(u, 0.6, 12)} lit /></g> : null}
    </>
  );
};

export const COACH_PICTURES: Record<string, Drawn> = { seen: Seen };
export const COACH_LAYOUTS: Record<string, LayoutOverride> = {
  seen: { ...TAKHAYYAL_LAYOUTS.tharwa, top: 322, size: 74, height: 240, verseGap: 78, caption: { top: 1408, size: 84, sub: 1560, always: true, face: "sketch", words: true } },
};
export const COACH_NAMED: Record<string, [string, string]> = { seen: ["الكوتش ولعة", "1"] };
