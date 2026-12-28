// « فيه ناس كده » 8, « رمضان داخل!! » (docs/scripts/nas-8.md): the one who gets ready for Ramadan as for a siege. A saucepan
// for a helmet, a ladle for a baton, one trolley, then three. The street and its people are Nas.tsx's.
// Everybody here is invented. Under the hadith's card and under the recitation the picture is veiled; the shopping of a
// family is not the target: under the verse his trolleys have become the table of the whole street.
import React from "react";
import { FACES, F, Hany, INK, Marks, P, POSES, RED, SKETCH, Say, SketchTitle, TAKHAYYAL_LAYOUTS, Zzz, Bed, ease, lerp, pop, rnd, sketch } from "./Takhayyal";
import type { FaceSpec, Look, Scene } from "./Takhayyal";
import { HAGG_AT, HF, Hagg, JAR, KERB, LongArm, RAISED, SELLER, SERENE, SITS, STANDS, T_FAR, T_NEAR, WORKER, holds, look, street } from "./Nas";
import { keyed, walking } from "./Hooks";
import type { Pose } from "./Hooks";
import type { Drawn, LayoutOverride } from "./Trial";

const [W, H] = [1080, 1920];
type Pt = [number, number];
/** The road, where the trolleys roll and he stands. */
const ROAD = F + 58;

// ------------------------------------------------------------------------------------------------------- the provisions

type Kind = "pasta" | "can" | "ghee" | "rice";
const SIZE: Record<Kind, Pt> = { pasta: [72, 92], can: [46, 60], ghee: [84, 92], rice: [124, 112] };
/** One thing he stocks, its foot at (0, 0). `n`: the day it is kept for, written on it. `face`: it has one (it sleeps in
 * his bed): 0 the mouth shut, 1 wide open. */
const Item: React.FC<{ kind: Kind; n?: number; face?: number }> = ({ kind, n, face }) => {
  const [w, h] = SIZE[kind];
  const sleeps = face === undefined ? null : (
    <g transform={`translate(0 ${-h * 0.52})`}>
      <path d="M -22 -6 q 8 9 16 0 M 6 -6 q 8 9 16 0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={18} rx={6 + 5 * face} ry={3 + 11 * face} fill={INK} />
    </g>
  );
  if (kind === "can") return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill="#d8402f" stroke={INK} strokeWidth={7} /><ellipse cx={0} cy={-h} rx={w / 2} ry={7} fill="#d7dce5" stroke={INK} strokeWidth={6} />
      {sleeps ?? <><rect x={-w / 2 + 4} y={-h * 0.72} width={w - 8} height={h * 0.46} fill="#fff3df" /><circle cx={0} cy={-h * 0.49} r={9} fill={RED} stroke={INK} strokeWidth={4} /></>}
    </g>
  );
  if (kind === "ghee") return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={9} fill="#f7d44c" stroke={INK} strokeWidth={8} /><rect x={-w / 2 + 6} y={-h - 10} width={w - 12} height={16} rx={6} fill="#d7dce5" stroke={INK} strokeWidth={6} />
      {sleeps ?? <><rect x={-w / 2 + 5} y={-h * 0.72} width={w - 10} height={h * 0.44} fill="#2f86e0" /><text y={-h * 0.42} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={30} fill="#fff" style={{ direction: "rtl" }}>سمنة</text></>}
    </g>
  );
  if (kind === "rice") return (
    <g>
      <path d={`M ${-w / 2 + 12} ${-h + 8} Q ${-w / 2 - 8} ${-h / 2} ${-w / 2 + 4} 0 L ${w / 2 - 4} 0 Q ${w / 2 + 8} ${-h / 2} ${w / 2 - 12} ${-h + 8} Q 0 ${-h - 14} ${-w / 2 + 12} ${-h + 8} Z`} fill="#fff8ec" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {sleeps ?? <text y={-h * 0.34} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={50} fill="#2f9e6b" style={{ direction: "rtl" }}>أرز</text>}
    </g>
  );
  return (
    <g>
      <path d={`M ${-w / 2} ${-h + 8} L ${-w / 2 + 9} ${-h} L ${-w / 2 + 18} ${-h + 8} L ${-w / 2 + 27} ${-h} L 0 ${-h + 8} L ${w / 2 - 27} ${-h} L ${w / 2 - 18} ${-h + 8} L ${w / 2 - 9} ${-h} L ${w / 2} ${-h + 8} L ${w / 2} 0 L ${-w / 2} 0 Z`} fill="#ffcf3f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {sleeps ?? (n === undefined ? <><rect x={-w / 2 + 4} y={-h * 0.66} width={w - 8} height={h * 0.4} fill={RED} /><path d={`M -22 ${-h * 0.46} q 11 -12 22 0 t 22 0`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></>
        : <><rect x={-w / 2 + 4} y={-h * 0.76} width={w - 8} height={h * 0.62} fill="#fff" /><text y={-h * 0.27} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={44} fill={RED} style={{ direction: "ltr" }}>{n}</text></>)}
    </g>
  );
};

/** A pile in rows, its foot at (0, 0): `count` things, `cols` to a row; `k`: how many are there already (0 to 1), each
 * falling from above. `days`: the number of its day on each. */
const Pile: React.FC<{ kind: Kind; count: number; cols: number; k?: number; days?: boolean; seed?: number }> = ({ kind, count, cols, k = 1, days, seed = 0 }) => {
  const [w, h] = SIZE[kind];
  const [dx, dy] = [w - 7, h - 5];
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const q = Math.max(0, Math.min(1, k * (count + 5) - i) / 1);
        if (q <= 0) return null;
        const row = Math.floor(i / cols);
        const inRow = Math.min(cols, count - row * cols);
        const x = ((i % cols) - (inRow - 1) / 2) * dx + (rnd(i + seed) - 0.5) * 8;
        return <g key={i} transform={`translate(${x} ${-row * dy - (1 - q) * 420}) rotate(${(rnd(i + seed + 40) - 0.5) * 9})`}><Item kind={kind} n={days ? i + 1 : undefined} /></g>;
      })}
    </g>
  );
};
/** What the third trolley carries: sacks of rice, tins of ghee. */
const Mixed: React.FC = () => (
  <g>
    {([["rice", -62, 0, -3], ["rice", 62, 0, 4], ["ghee", -88, -106, 5], ["ghee", 0, -108, -4], ["ghee", 86, -104, 6], ["rice", -30, -198, -5], ["ghee", 72, -196, 7], ["can", 0, -308, -9]] as [Kind, number, number, number][])
      .map(([kind, x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><Item kind={kind} /></g>)}
  </g>
);

/** A trolley from the side, its wheels on (x, y): `side`: where its handle is; `children`: what is in it, piled on (0, 0). */
const Cart: React.FC<{ x: number; y: number; s?: number; side?: -1 | 1; roll?: number; tilt?: number; children?: React.ReactNode }> = ({ x, y, s = 1, side = 1, roll = 0, tilt = 0, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt})`}>
    <ellipse cx={0} cy={8} rx={190} ry={16} fill="rgba(20,12,30,.26)" />
    <path d={`M ${side * 172} -292 L ${side * 232} -344 L ${side * 262} -344`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={`M ${side * 172} -292 L ${side * 232} -344 L ${side * 262} -344`} stroke={RED} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -176 -292 L 176 -292 L 150 -118 L -150 -118 Z" fill="#dfe6f0" opacity={0.55} />
    <g transform="translate(0 -262)">{children}</g>
    <g fill="none" stroke="#7f8a9b" strokeWidth={6}>
      {[-120, -60, 0, 60, 120].map((v) => <path key={v} d={`M ${v} -292 L ${v * 0.86} -118`} />)}
      {[-248, -204, -160].map((v) => <path key={v} d={`M ${-176 + (v + 292) * 0.15} ${v} L ${176 - (v + 292) * 0.15} ${v}`} />)}
    </g>
    <path d="M -176 -292 L 176 -292 L 150 -118 L -150 -118 Z" fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <path d="M -140 -118 L -120 -52 L 120 -52 L 140 -118" fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    {[-104, 104].map((v) => <g key={v} transform={`translate(${v} -24) rotate(${roll * 200})`}><circle r={30} fill="#2f3340" stroke={INK} strokeWidth={8} /><path d="M -18 0 L 18 0 M 0 -18 L 0 18" stroke="#cfd4de" strokeWidth={6} strokeLinecap="round" /></g>)}
  </g>
);
/** The box of dates, its foot at (0, 0). `label`: the day he keeps it for, stuck on it. */
const Dates: React.FC<{ s?: number; label?: number }> = ({ s = 1, label = 0 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-78} y={-74} width={156} height={74} rx={9} fill="#f3d9a4" stroke={INK} strokeWidth={9} />
    <rect x={-64} y={-62} width={128} height={30} rx={8} fill="#fff8ec" stroke={INK} strokeWidth={5} />
    {[-46, -16, 14, 44].map((x) => <ellipse key={x} cx={x} cy={-47} rx={14} ry={9} fill="#7a3f1d" stroke={INK} strokeWidth={4} />)}
    <text y={-7} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={30} fill="#7a3f1d" style={{ direction: "rtl" }}>تمر</text>
    {label > 0.01 ? <g transform={`translate(-70 -78) rotate(-12) scale(${label})`}><circle r={40} fill={RED} stroke={INK} strokeWidth={8} /><text y={17} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={50} fill="#fff" style={{ direction: "ltr" }}>30</text></g> : null}
  </g>
);
/** His saucepan, upside down on his head or the right way up on the table. Its middle at (0, 0). */
const Pan: React.FC<{ up?: boolean }> = ({ up }) => (
  <g transform={up ? "scale(1 -1)" : undefined}>
    <path d="M 134 -34 L 300 -62" stroke={INK} strokeWidth={38} strokeLinecap="round" /><path d="M 134 -34 L 298 -61" stroke="#3a3f4c" strokeWidth={22} strokeLinecap="round" />
    <path d="M -156 66 L -142 -62 Q 0 -96 142 -62 L 156 66 Z" fill="#c4ccd8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -112 -40 L -120 40" stroke="#eef2f8" strokeWidth={14} strokeLinecap="round" />
    <path d="M -168 66 L 168 66" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M -166 66 L 166 66" stroke="#8b95a5" strokeWidth={10} strokeLinecap="round" />
  </g>
);
const Ladle: React.FC<{ r?: number }> = ({ r = 0 }) => (
  <g transform={`rotate(${r})`}>
    <path d="M 0 40 L 0 -150" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 0 40 L 0 -150" stroke="#c4ccd8" strokeWidth={9} strokeLinecap="round" />
    <path d="M -46 -196 Q -46 -138 0 -138 Q 46 -138 46 -196 Z" fill="#c4ccd8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
  </g>
);

// -------------------------------------------------------------------------------------------------------- the characters

const WHISKERS = (
  <path d="M -112 34 Q -122 74 -84 78 Q -36 82 0 56 Q 36 82 84 78 Q 122 74 112 34 Q 96 56 70 48 Q 30 30 0 50 Q -30 30 -70 48 Q -96 56 -112 34 Z" fill="#2c211c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
);
/** المخزّن: khaki, a big moustache, his saucepan for a helmet. `slip`: it has slid down over his eyes. */
const soldier = (slip = 0): Look => ({ shirt: "#8a9a45", shorts: "#4c5630", shoes: "#2f2a2a", hair: "none", long: true,
  over: <g>{WHISKERS}<g transform={`translate(0 ${-150 + 108 * slip}) rotate(${4 * slip})`}><Pan /></g></g> });
/** Without it: the table has it now. */
const HOST: Look = { ...soldier(), over: <g><path d="M -158 -56 Q -170 -196 0 -202 Q 170 -196 158 -56 Q 120 -132 0 -132 Q -120 -132 -158 -56 Z" fill="#2c211c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />{WHISKERS}</g> };
/** A strap of tomato cans across his chest (his own measure, from his feet). */
const BELT = (
  <g>
    <path d="M -58 -380 L 54 -214" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M -58 -380 L 54 -214" stroke="#7a4a2a" strokeWidth={20} strokeLinecap="round" />
    {[0.12, 0.38, 0.64, 0.9].map((k) => <g key={k} transform={`translate(${lerp(-58, 54, k)} ${lerp(-380, -214, k) + 14}) rotate(-34) scale(0.62)`}><Item kind="can" /></g>)}
  </g>
);
const KF = {
  alarm: { eyes: "bulge", brows: "angry", mouth: "shout" },
  stern: { eyes: "open", brows: "angry", mouth: "flat" },
  proud: { eyes: "half", brows: "one", mouth: "smile" },
  polite: { eyes: "closed", brows: "up", mouth: "smile" },
  sure: { eyes: "open", brows: "angry", mouth: "smile" },
  lost: { eyes: "bulge", brows: "worried", mouth: "wobble", sweat: 1 },
  tender: { eyes: "half", brows: "worried", mouth: "smile" },
} satisfies Record<string, FaceSpec>;
const him = (x: number, pose: Pose, face: FaceSpec, t: number, more: { y?: number; s?: number; slip?: number; right?: React.ReactNode; left?: React.ReactNode; belt?: boolean; flip?: boolean } = {}) => (
  <Hany x={x} y={more.y ?? ROAD} s={more.s ?? 0.96} pose={pose} face={face} look={soldier(more.slip)} t={t} right={more.right} left={more.left} flip={more.flip} front={more.belt === false ? undefined : BELT} />
);
/** Pushing with both arms towards the left; at attention, a hand to the saucepan; the ladle pointing. */
const PUSH: Pose = holds([-196, -300], [-130, -290], { lean: -10 });
const SALUTE: Pose = holds([-62, -192], [128, -552]);
const POINT: Pose = P([-24, 14], [74, -8], [-10, 4], [12, -4], 2, -2);
/** A point of the picture in the measure of a figure whose feet are at (x, y), scale s. */
const inF = (x: number, y: number, s: number) => ([px, py]: Pt): Pt => [(px - x) / s, (py - y) / s];

// ------------------------------------------------------------------------------------------------------------ the places

/** Ramadan lights: a lantern on its string, swinging; the paper flags across the street. */
export const Lantern: React.FC<{ x: number; y: number; t: number; s?: number; lit?: boolean; cord?: number }> = ({ x, y, t, s = 1, lit, cord = 90 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 1.7 + x) * 5}) scale(${s})`}>
    <path d={`M 0 0 L 0 ${cord}`} stroke={INK} strokeWidth={7} />
    <g transform={`translate(0 ${cord})`}>
      {lit ? <circle cx={0} cy={84} r={130} fill="#ffd45a" opacity={0.28} /> : null}
      <circle cx={0} cy={8} r={13} fill="none" stroke={INK} strokeWidth={8} />
      <path d="M -30 46 Q 0 8 30 46 Z" fill="#e8b13a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -46 46 L 46 46 L 36 124 L -36 124 Z" fill={lit ? "#ffe89a" : "#ff8a5c"} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -16 46 L -13 124 M 16 46 L 13 124" stroke={INK} strokeWidth={6} /><path d="M -44 84 L 42 84" stroke="#2f9e6b" strokeWidth={12} />
      <path d="M -42 124 L 42 124 L 28 148 L -28 148 Z" fill="#e8b13a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  </g>
);
const Flags: React.FC<{ y: number; sag?: number; seed?: number }> = ({ y, sag = 70, seed = 0 }) => {
  const at = (k: number): Pt => [lerp(-30, W + 30, k), y + sag * 4 * k * (1 - k)];
  return (
    <g>
      <path d={`M -30 ${y} Q ${W / 2} ${y + sag * 2} ${W + 30} ${y}`} stroke={INK} strokeWidth={5} fill="none" />
      {Array.from({ length: 13 }, (_, i) => { const [x, fy] = at((i + 0.5) / 13); return <path key={i} d={`M ${x - 27} ${fy} L ${x + 27} ${fy} L ${x} ${fy + 54} Z`} fill={["#ffd81f", "#e3262d", "#18a999", "#2f86e0", "#f29b30"][(i + seed) % 5]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />; })}
    </g>
  );
};

/** The grocery in the middle of the frame, and its shelves (the frame's measure): what is still on each row, `row(i, j)`
 * where the thing j of the row i is (null: gone). */
const G_VIEW = -240;
const ROWS = [906, 1016];
const LAST: Pt = [560, 1132];                                              // the last box of dates, on the bottom shelf
const shopX = (j: number) => 336 + j * 68;
const Shelves: React.FC<{ full?: boolean; dates?: boolean }> = ({ full, dates }) => (
  <g>
    <rect x={300} y={824} width={480} height={362} fill="#33291f" />
    {full ? ROWS.map((y, i) => Array.from({ length: 7 }, (_, j) => <g key={`${i}${j}`} transform={`translate(${shopX(j)} ${y}) scale(0.78)`}><Item kind={(["pasta", "can", "ghee"] as Kind[])[(i + j) % 3]} /></g>)) : null}
    {[...ROWS, LAST[1]].map((y) => <path key={y} d={`M 306 ${y + 4} L 774 ${y + 4}`} stroke="#8a6a4e" strokeWidth={13} />)}
    {full ? null : [[330, 870], [748, 960], [332, 1090]].map(([x, y], i) => <path key={i} d={`M ${x - 24} ${y - 26} Q ${x} ${y - 6} ${x + 26} ${y - 30} M ${x - 24} ${y - 8} Q ${x - 2} ${y + 6} ${x + 24} ${y - 10}`} stroke="#9a8a78" strokeWidth={3} fill="none" opacity={0.7} />)}
    {dates ? <g transform={`translate(${LAST[0]} ${LAST[1]}) scale(0.92)`}><Dates /></g> : null}
  </g>
);
const grocery = (zoom?: (u: number, at: (n: number) => number) => [number, number, number] | undefined) => street(G_VIEW, (u, _t, at) => ({ zoom: zoom?.(u, at) }));
const zoomedG = ([z, x, y]: [number, number, number]) => `translate(${W / 2 - x * z} ${H / 2 - y * z}) scale(${z})`;
const Festive: React.FC<{ t: number }> = ({ t }) => <><Flags y={300} /><Lantern x={250} y={806} t={t} s={0.8} cord={24} /><Lantern x={832} y={806} t={t} s={0.8} cord={24} /></>;

/** The three trolleys hooked together, he behind them, going to the right; `lead`: the first one. */
const GAP = 292;
const Train: React.FC<{ lead: number; t: number; run?: boolean; s?: number; face?: FaceSpec }> = ({ lead, t, run = true, s = 0.74, face = KF.stern }) => (
  <g>
    {[0, 1].map((i) => <path key={i} d={`M ${lead - i * GAP - 122} ${ROAD - 60} L ${lead - (i + 1) * GAP + 122} ${ROAD - 60}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
    {him(lead - 3 * GAP + 40, run ? { ...walking(t * 1.7, 34), ...{ armL: [60, 40], armR: [78, 20], lean: 12 } } : POINT, look(face, 0.7, 0), t, { s: 0.86, belt: false })}
    <Cart x={lead - 2 * GAP} y={ROAD} s={s} side={-1} roll={t * 2} tilt={run ? Math.sin(t * 17 + 2) * 1.6 : 0}><Mixed /></Cart>
    <Cart x={lead - GAP} y={ROAD} s={s} side={-1} roll={t * 2} tilt={run ? Math.sin(t * 17 + 1) * 1.6 : 0}><Pile kind="can" count={40} cols={8} seed={9} /></Cart>
    <Cart x={lead} y={ROAD} s={s} side={-1} roll={t * 2} tilt={run ? Math.sin(t * 17) * 1.6 : 0}><Pile kind="pasta" count={30} cols={6} days /></Cart>
  </g>
);

const TITLE = <SketchTitle x={540} y={470} lines={[{ text: "رمضان", size: 150 }, { text: "داخل!!", band: true, size: 150 }]} />;
const [CAFE, HX] = [850, HAGG_AT - 850];                                   // الحاج at the right, the road free on the left
const [TALK, HT] = [1270, HAGG_AT - 1270];                                 // the two of them
/** What fell in front of him, in his hand. */
const heldCan = (k: number) => <g transform={`translate(0 -4) rotate(${-10 * k}) scale(1.5)`}><g transform="translate(0 22)"><Item kind="can" /></g></g>;

/** The kitchen: tiles, a floor. */
const Kitchen: React.FC = () => (
  <g>
    <rect x={-60} y={-60} width={W + 120} height={1300} fill="#bfe3d8" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M -60 ${120 + i * 100} L ${W + 60} ${120 + i * 100}`} stroke="#9fcabd" strokeWidth={5} />)}
    {Array.from({ length: 12 }, (_, i) => <path key={`v${i}`} d={`M ${i * 100 - 10} -60 L ${i * 100 - 10} 1230`} stroke="#9fcabd" strokeWidth={5} />)}
    <rect x={-60} y={1230} width={W + 120} height={H - 1170} fill="#d49a63" /><rect x={-60} y={1212} width={W + 120} height={28} fill="#8a5a3c" stroke={INK} strokeWidth={7} />
    {[1330, 1440, 1570, 1720].map((y) => <path key={y} d={`M -60 ${y} L ${W + 60} ${y}`} stroke="#b37a48" strokeWidth={5} />)}
  </g>
);
/** What bursts out of the fridge: each thing on its own arc, then the heap. */
const Burst: React.FC<{ b: number }> = ({ b }) => (
  <g>
    {Array.from({ length: 30 }, (_, i) => {
      const [vx, vy] = [(rnd(i) - 0.32) * 1500, -900 - rnd(i + 30) * 1100];
      const [x, y] = [360 + vx * b, 940 + vy * b + 1900 * b * b];
      return y > 1500 && b > 0.5 ? null : <g key={i} transform={`translate(${x} ${y}) rotate(${b * 700 * (rnd(i + 60) - 0.5)}) scale(1.05)`}><Item kind={(["pasta", "can", "ghee", "rice"] as Kind[])[i % 4]} /></g>;
    })}
  </g>
);
const Heap: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <g transform={`translate(0 ${lerp(520, 0, k)})`}>
    {Array.from({ length: 5 }, (_, r) => Array.from({ length: 13 - r }, (__, i) => {
      const n = r * 13 + i;
      const x = 540 + (i - (12 - r) / 2) * (98 - r * 6) + (rnd(n) - 0.5) * 30;
      const y = 1500 - (4 - r) * 0 - r * 74 + (rnd(n + 9) - 0.5) * 24;
      return <g key={n} transform={`translate(${x} ${y}) rotate(${(rnd(n + 20) - 0.5) * 70})`}><Item kind={(["ghee", "pasta", "rice", "can"] as Kind[])[Math.floor(rnd(n + 50) * 4)]} /></g>;
    }))}
  </g>
);

const BED_AT: Pt = [410, 1330];
/** The night: the provisions tucked up in his bed, he on the floor on a sack of rice. */
const Night: React.FC<{ t: number; face: FaceSpec; snore?: number }> = ({ t, face, snore = 0 }) => {
  const open = snore ? 0.5 + 0.5 * Math.sin(t * 4.2) : 0.12;
  return (
    <g>
      <g transform="translate(850 520)"><rect x={-120} y={-150} width={240} height={280} rx={12} fill="#0e1638" stroke={INK} strokeWidth={12} /><path d="M 66 -122 A 38 38 0 1 0 82 -56 A 31 31 0 1 1 66 -122 Z" fill="#ffe9a8" /><path d="M 0 -150 L 0 130 M -120 -10 L 120 -10" stroke={INK} strokeWidth={9} /></g>
      <Bed x={BED_AT[0]} y={BED_AT[1]} w={740} part="under" />
      {([["pasta", -300, -14, 1.55], ["ghee", -150, 5, 1.35], ["can", -28, -5, 1.7], ["rice", 118, 3, 1.15], ["pasta", 262, 8, 1.3]] as [Kind, number, number, number][]).map(([kind, x, r, s], i) => (
        <g key={i} transform={`translate(${BED_AT[0] + x} ${BED_AT[1] - 176 + (i % 2) * 8 + Math.sin(t * 2.1 + i) * 3}) rotate(${r}) scale(${s})`}><Item kind={kind} face={i === 0 ? open : 0.12} /></g>
      ))}
      <Bed x={BED_AT[0]} y={BED_AT[1]} w={740} blanket="#7a5bd0" part="over" />
      <g transform="translate(880 1424) scale(2.3 1.25)"><Item kind="rice" /></g>
      <Hany x={880} y={1448} s={0.86} sit pose={holds([-176, -230], [58, -196], { lean: -4 })} face={face} look={soldier()} t={t} front={BELT} shadow={false} />
      {snore ? <Zzz x={190 + Math.sin(t * 2) * 6} y={820} /> : null}
    </g>
  );
};

/** The lights of the street, that evening. */
const Lights: React.FC<{ t: number }> = ({ t }) => (
  <><Flags y={300} /><Flags y={420} sag={46} seed={2} /><Lantern x={170} y={420} t={t} lit cord={70} /><Lantern x={914} y={420} t={t} lit cord={70} /></>
);
/** The table of the street: the three trolleys under one cloth, his saucepan in the middle, everybody around it. */
const Table: React.FC<{ t: number; given: number; joy?: boolean; raise?: number }> = ({ t, given, joy, raise = 0 }) => {
  const [jx, kx, gx] = [190, 540, 872];
  const smile = joy ? FACES.joy : SERENE;
  const box: Pt = [lerp(430, 306, given), lerp(1080, 1150, given)];
  const up = 34 * raise;
  const plate = (x: number, y: number, what: React.ReactNode) => <g transform={`translate(${x} ${y})`}><ellipse rx={66} ry={17} fill="#fff" stroke={INK} strokeWidth={7} />{what}</g>;
  const glass = (x: number, y: number) => <g transform={`translate(${x} ${y})`}><path d="M -22 -66 L 22 -66 L 16 0 L -16 0 Z" fill="#f7fbff" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M -19 -48 L 19 -48 L 14 -4 L -14 -4 Z" fill="#c2502e" /></g>;
  return (
    <g>
      <Hany x={356} y={STANDS} s={0.84} shadow={false} pose={holds([-60, -200], [60, -330 - up])} face={look(smile, 0.3, joy ? 0 : 0.4)} look={SELLER} t={t + 1} />
      <Hany x={716} y={STANDS} s={0.84} shadow={false} pose={holds([-60, -330 - up], [60, -200])} face={look(smile, -0.3, joy ? 0 : 0.4)} look={WORKER} t={t + 2} />
      <Hany x={jx} y={SITS + 20} s={0.92} half pose={given > 0.9 ? holds([-70, -200], [112, -186 - up]) : holds([-70, -200], [150, -230])} face={look(given > 0.6 ? FACES.joy : FACES.calm, joy ? 0 : 0.7, joy ? 0 : 0.2)} look={JAR} t={t} />
      <Hagg x={gx} y={STANDS} face={look(SERENE, joy ? 0 : -0.7, 0)} t={t} sip={joy ? 0.25 * raise : Math.max(0, Math.sin(t * 0.7)) ** 2 * 0.8} />
      <Hany x={kx} y={SITS + 20} s={0.92} half pose={holds(inF(kx, SITS + 20, 0.92)([box[0] + 40, box[1] - 26]), joy ? [150, -330 - up] : [96, -210])} face={look(joy ? FACES.joy : given > 0.9 ? FACES.joy : { ...FACES.calm, eyes: "open" }, joy ? 0 : -0.8, joy ? 0 : 0.2)} look={HOST} t={t} right={joy ? <Ladle r={12} /> : undefined} />
      {/* the trolleys, then the cloth and what is on it */}
      {[210, 540, 870].map((x) => <Cart key={x} x={x} y={1640} s={1} />)}
      <path d={`M 24 ${T_NEAR} L 1056 ${T_NEAR} L 1056 1396 ${"q -43 34 -86 0 ".repeat(12)}Z`} fill="#c8362f" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M 28 1366 L 1052 1366" stroke="#ffd98a" strokeWidth={12} />
      <path d={`M 92 ${T_FAR} L 988 ${T_FAR} L 1056 ${T_NEAR} L 24 ${T_NEAR} Z`} fill="#e35a4f" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <g transform={`translate(560 1208) scale(0.62)`}><Pan up /></g>
      {[0, 1, 2].map((i) => <path key={i} d={`M ${520 + i * 40} 1140 q ${12 * Math.sin(t * 2.4 + i * 2)} -26 0 -50 q ${-12 * Math.sin(t * 2.4 + i * 2)} -24 0 -46`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.42} />)}
      {plate(156, 1244, <><circle cx={-26} cy={-12} r={16} fill="#e9c46a" stroke={INK} strokeWidth={6} /><circle cx={6} cy={-16} r={16} fill="#e9c46a" stroke={INK} strokeWidth={6} /><circle cx={34} cy={-10} r={15} fill="#e9c46a" stroke={INK} strokeWidth={6} /></>)}
      {plate(778, 1240, <><path d="M -40 -6 Q 0 -54 40 -6 Z" fill="#ffd98a" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><circle cx={-8} cy={-24} r={7} fill={RED} /><circle cx={14} cy={-18} r={7} fill={RED} /></>)}
      {plate(944, 1262, <><path d="M -40 -8 Q -18 -36 0 -14 Q 20 -40 42 -8 Z" fill="#5cb85c" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><circle cx={12} cy={-12} r={8} fill={RED} stroke={INK} strokeWidth={4} /></>)}
      {[[92, 1280], [400, 1274], [690, 1282]].map(([x, y]) => <g key={x}>{glass(x, y)}</g>)}
      <g transform={`translate(${box[0]} ${box[1]})`}><Dates s={0.95} /></g>
      {raise > 0.9 && raise < 1 ? <Marks x={540} y={980} r={60} n={5} from={-160} span={140} /> : null}
    </g>
  );
};
const evening = street(820, () => ({ dusk: 1, lamp: 1 }));

// ------------------------------------------------------------------------------------------------------------ the scenes

const RAMADAN: Record<string, Scene> = {
  // First frame: the title. He bursts in, saucepan on his head, behind his trolley: « رمضان داخل!!… الحقوا السمنة! »
  storm: { set: "street", still: 0.6, back: grocery(), draw: (u, t, at, _cover, _film, talk) => {
    const run = ease(u, -0.3, 0.5);
    const ghee = at(1) > -0.1;
    return (
      <>
        <Shelves full /><Festive t={t} />
        <Cart x={lerp(520, 330, run)} y={ROAD} roll={-u * 3} tilt={run < 1 ? Math.sin(t * 20) * 2 : 0}><g transform="translate(-60 40)"><Item kind="ghee" /></g></Cart>
        {him(lerp(950, 760, run), ghee ? { ...POINT, armR: [128, 6] } : run < 0.95 ? { ...walking(t * 2, 34), ...{ armL: PUSH.armL, armR: PUSH.armR, lean: -12 } } : PUSH, look(KF.alarm, -0.5, 0, talk("khazzan")), t, { right: ghee ? <Ladle /> : undefined })}
        {u < 0.7 ? <Marks x={770} y={870} r={200} n={4} from={-60} span={80} /> : null}
        {TITLE}
      </>
    );
  } },
  // One arm, one shelf, then the next: everything goes into the trolley.
  sweep: { set: "street", back: grocery(), draw: (u, t) => {
    const [a, b] = [ease(u, 0.28, 0.78), ease(u, 0.98, 1.42)];
    const row = u < 0.9 ? 0 : 1;
    const hand: Pt = [lerp(790, 312, row ? b : a), ROWS[row] - 40];
    const shoulder: Pt = [830, ROAD - 356];
    const [CX, CY] = [170, ROAD];
    return (
      <>
        <Shelves dates />
        {ROWS.map((y, i) => Array.from({ length: 7 }, (_, j) => {
          const x = shopX(j);
          const k = i ? b : a;
          const hx = lerp(790, 312, k);
          const kind = (["pasta", "can", "ghee"] as Kind[])[(i + j) % 3];
          const gone = u - (i ? 1.32 : 0.68) - (j ? 0.03 * (6 - j) : 0) * 0;
          if (hx > x + 10) return <g key={`${i}${j}`} transform={`translate(${x} ${y}) scale(0.78)`}><Item kind={kind} /></g>;
          const pushed = Math.max(296, hx - 20 - j * 5);
          const fall = Math.max(0, Math.min(1, (gone + (6 - j) * 0.02) / 0.26));
          if (fall >= 1) return null;
          return <g key={`${i}${j}`} transform={`translate(${lerp(pushed, CX + (j - 3) * 26, fall)} ${lerp(y - rnd(j) * 40 * k, CY - 300, fall) - Math.sin(fall * Math.PI) * 70}) rotate(${k * 260 * (rnd(j + i * 7) - 0.5)}) scale(0.78)`}><Item kind={kind} /></g>;
        }))}
        <Festive t={t} />
        <Cart x={CX} y={CY}>
          <Pile kind="ghee" count={u > 0.86 ? 3 : 0} cols={3} />{u > 1.5 ? <g transform="translate(0 -88)"><Pile kind="can" count={6} cols={6} seed={4} /></g> : null}
        </Cart>
        {him(880, holds([-140, -330], [66, -196], { lean: -8 }), look(KF.stern, -0.9, -0.1), t)}
        <LongArm from={shoulder} to={hand} sleeve="#8a9a45" />
        {(u > 0.68 && u < 0.95) || (u > 1.32 && u < 1.6) ? <Marks x={CX} y={CY - 330} r={120} n={5} from={-150} span={120} /> : null}
      </>
    );
  } },
  // « الجار », flat against the wall to let him pass: « هو داخل… ولا داخلة حرب؟! »
  war: { set: "street", back: grocery(), draw: (u, t, _at, _cover, _film, talk) => {
    const k = ease(u, -0.15, 0.4);
    return (
      <>
        <Shelves dates /><Festive t={t} />
        <Hany x={178} y={KERB + 14} s={0.9} pose={P([-96, -14], [96, 14], [-4, 2], [4, -2], 0, 0)} face={look(k < 1 ? FACES.shock : { ...FACES.scared, sweat: 2 }, 0.9, 0, talk("jar"))} look={JAR} t={t} />
        <Cart x={lerp(720, 500, k)} y={ROAD} roll={-u * 3}><Pile kind="ghee" count={3} cols={3} /><g transform="translate(0 -88)"><Pile kind="can" count={12} cols={6} seed={4} /></g></Cart>
        {him(lerp(1080, 836, k), k < 1 ? PUSH : { ...POINT, armR: [104, 40] }, look(KF.stern, -0.7, 0), t, { right: k < 1 ? undefined : <Ladle /> })}
      </>
    );
  } },
  // Thirty packets, each with its day on it: « تلاتين كيلو مكرونة… كل يوم كيلو! »
  kilo: { set: "street", back: grocery(), draw: (u, t, at, _cover, _film, talk) => {
    const k = ease(u, 0, Math.max(0.5, u - at(1))) ;
    const land = at(1);
    return (
      <>
        <Shelves dates /><Festive t={t} />
        <Cart x={360} y={ROAD} s={1.04} tilt={land > 0 && land < 0.3 ? Math.sin(land * 40) * 2 : 0}><Pile kind="pasta" count={30} cols={6} days k={k} /></Cart>
        {him(868, land > -0.05 ? SALUTE : { ...POINT, armL: [-74, 8] }, look(land > -0.05 ? KF.proud : KF.stern, land > -0.05 ? 0 : -0.8, land > -0.05 ? 0 : -0.5, talk("khazzan")), t)}
        {land > 0 && land < 0.45 ? <Marks x={360} y={760} r={210} n={6} from={-160} span={140} /> : null}
      </>
    );
  } },
  // A second trolley hooked to the first: « وأربعين علبة صلصة… احتياطي! »
  cans: { set: "street", back: grocery(), draw: (u, t, at, _cover, _film, talk) => {
    const x = lerp(760, 474, ease(at(1), -0.4, 0));
    const click = at(1);
    return (
      <>
        <Shelves dates /><Festive t={t} />
        <Cart x={66} y={ROAD} s={0.98}><Pile kind="pasta" count={30} cols={6} days /></Cart>
        <Cart x={x} y={ROAD} s={1.02} roll={-u * 2}><Pile kind="can" count={40} cols={8} k={ease(u, 0.1, Math.max(0.6, u - click - 0.35))} seed={9} /></Cart>
        {click > -0.02 ? <path d={`M 196 ${ROAD - 74} L 320 ${ROAD - 74}`} stroke={INK} strokeWidth={20} strokeLinecap="round" /> : null}
        {click > 0 && click < 0.4 ? <Marks x={258} y={ROAD - 74} r={50} n={5} from={-160} span={140} /> : null}
        {him(lerp(1130, 880, ease(at(1), -0.4, 0)), click > 0 ? SALUTE : PUSH, look(click > 0 ? KF.proud : KF.stern, click > 0 ? 0 : -0.8, 0, talk("khazzan")), t)}
      </>
    );
  } },
  // The empty shelves, one box: « أنا عايز بس… علبة تمر. »
  dates: { set: "street", back: grocery(() => DATES_Z), draw: (_u, t, at, _cover, _film, talk) => (
    <g transform={zoomedG(DATES_Z)}>
      <Shelves dates />
      <Hany x={J_AT[0]} y={J_AT[1]} s={0.95} pose={holds([-52, -196], at(1) > -0.2 ? toBox(500) : [70, -230])} face={look(FACES.plead, at(1) > -0.2 ? 0.8 : 0, at(1) > -0.2 ? 0.4 : 0, talk("jar"))} look={JAR} t={t} />
    </g>
  ) },
  // He reaches out. Fwip.
  snatch: { set: "street", back: grocery(() => DATES_Z), draw: (u, t) => {
    const go = ease(u, 0.05, 0.66);
    const out = ease(u, 0.76, 0.92);
    const seen = u > 1.0;
    const arm: Pt = u < 0.76 ? [lerp(980, LAST[0] + 40, ease(u, 0.62, 0.74)), LAST[1] - 40] : [lerp(LAST[0] + 40, 1010, out), lerp(LAST[1] - 40, 940, out)];
    return (
      <g transform={zoomedG(DATES_Z)}>
        <Shelves dates={u < 0.74} />
        <Hany x={J_AT[0]} y={J_AT[1]} s={0.95} pose={holds([-52, -196], toBox(lerp(500, 520, go)))} face={look(seen ? { ...FACES.shock, sweat: 0, mouth: "flat" } : FACES.joy, 0.8, seen ? 0.2 : 0.5)} look={JAR} t={t} />
        {u > 0.6 && u < 0.98 ? <><LongArm from={[1040, 880]} to={arm} sleeve="#8a9a45" />{u > 0.74 ? <g transform={`translate(${arm[0] - 10} ${arm[1] + 40})`}><Dates s={0.92} /></g> : null}</> : null}
        {u > 0.78 && u < 1.1 ? <g stroke="#fff" strokeWidth={9} strokeLinecap="round">{[0, 1, 2].map((i) => <path key={i} d={`M ${600 + i * 20} ${LAST[1] - 20 - i * 26} l 120 -20`} opacity={0.8} />)}</g> : null}
      </g>
    );
  } },
  // « آسف… دي بتاعة يوم تلاتين! » : its day is stuck on it.
  thirty: { set: "street", back: grocery(), draw: (u, t, at, _cover, _film, talk) => (
    <>
      <Shelves /><Festive t={t} />
      <Hany x={236} y={ROAD - 20} s={0.94} pose={P([-14, 8], [lerp(70, 16, ease(u, 0.3, 0.9)), 6], [-8, 2], [8, -2], 0, 4)} face={look(HF.hurt, 0.8, -0.1)} look={JAR} t={t} />
      {him(812, holds([-236, -440], [64, -192]), look(at(1) > 0 ? KF.sure : KF.polite, -0.6, 0, talk("khazzan")), t, { left: <g transform="translate(-16 10)"><Dates s={1.25} label={pop(at(1), 0.05, 0.35)} /></g> })}
    </>
  ) },
  // Three trolleys in a train cross the street; a can falls in front of « الحاج ».
  train: { set: "street", still: 99, back: street(CAFE), draw: (u, t) => {
    const lead = -80 + 1080 * u;
    const drop = Math.max(0, Math.min(1, (u - 1.25) / 0.45));
    if (u > 50) return (                                                    // the cover: the whole train under the title
      <><Flags y={300} /><g transform={`translate(540 ${ROAD}) scale(0.88) translate(-540 ${-ROAD})`}><Train lead={938} t={0.34} /></g>{TITLE}</>
    );
    return (
      <>
        <Flags y={300} />
        <Hagg x={HX} y={STANDS} face={look(u > 0.9 ? { ...RAISED } : SERENE, u < 0.8 ? -0.8 : 0.4, 0.2)} t={t} />
        <Train lead={lead} t={t} />
        {u > 0.2 && u < 1.5 ? <Say x={Math.max(300, Math.min(620, lead - 700))} y={600} text="توت توت!!" to={[lead - 3 * GAP + 40, 830]} size={84} shout /> : null}
        {drop > 0 ? <g transform={`translate(${lerp(610, 560, drop)} ${lerp(1000, STANDS + 6, drop * drop)}) rotate(${drop * 380 - 20}) scale(1.25)`}><g transform="translate(0 30)"><Item kind="can" /></g></g> : null}
      </>
    );
  } },
  // « الحاج » has picked it up: « كل ده… ليه؟ » « عشان الصيام يا حاج! »
  why: { set: "street", back: street(TALK), draw: (_u, t, _at, _cover, _film, talk) => (
    <>
      <Flags y={300} />
      <Hagg x={HT} y={STANDS} face={look(talk("khazzan") > 0.05 ? RAISED : { eyes: "open", brows: "up", mouth: "flat" }, talk("khazzan") > 0.05 ? 0.8 : -0.2, talk("khazzan") > 0.05 ? 0 : 0.5, talk("hagg"))} t={t} holding={heldCan(1)} />
      <Cart x={1080} y={ROAD} s={0.8}><Mixed /></Cart>
      {him(776, SALUTE, look(KF.sure, -0.6, 0, talk("khazzan")), t)}
    </>
  ) },
  // A beat: « هو شهر صيام… ولا شهر أكل؟ » His saucepan slides over his eyes.
  month: { set: "street", back: street(TALK), draw: (_u, t, at, _cover, _film, talk) => {
    const slip = ease(at(1), 0.75, 0.95);
    return (
      <>
        <Flags y={300} />
        <Hagg x={HT} y={STANDS} face={look(SERENE, 0.7, 0, talk("hagg"))} t={t} holding={heldCan(1)} />
        <Cart x={1080} y={ROAD} s={0.8}><Mixed /></Cart>
        {him(776, at(1) > 0.2 ? POSES.stand : keyed(at(0), [[0, SALUTE], [0.9, POSES.stand]]), look(KF.lost, -0.4, 0), t, { slip })}
        {slip > 0.5 && at(1) < 1.4 ? <Marks x={776} y={880} r={190} n={5} from={-150} span={120} /> : null}
      </>
    );
  } },
  // At home: the fridge will not shut. His back, then his feet. Click. Silence. Everything bursts out.
  fridge: { set: "", still: 0.4, back: () => <Kitchen />, draw: (u, t) => {
    const boom = u - 1.75;
    const push = u < 0.52 ? 0.4 + 0.12 * Math.sin(u * 26) : lerp(0.36, 0, ease(u, 0.62, 1.04));
    const ajar = boom > 0 ? 0 : push;
    const swell = boom > -0.42 && boom <= 0 ? 1 + 0.05 * Math.abs(Math.sin(u * 46)) : 1;
    const [L, R, T, B] = [150, 560, 560, 1392];
    return (
      <g transform={boom > 0 && boom < 0.35 ? `translate(${Math.sin(t * 90) * 14} ${Math.cos(t * 80) * 10})` : undefined}>
        <rect x={L} y={T} width={R - L} height={B - T} rx={26} fill="#e9eef5" stroke={INK} strokeWidth={13} />
        <rect x={L + 26} y={T + 26} width={R - L - 52} height={B - T - 60} rx={12} fill="#9fb6cc" stroke={INK} strokeWidth={8} />
        {boom <= 0 ? <g>{[694, 806, 918, 1030, 1142, 1254, 1360].map((y, r) => [0, 1, 2, 3].map((i) => <g key={`${r}${i}`} transform={`translate(${238 + i * (78 + 26 * ajar)} ${y}) rotate(${(rnd(r * 4 + i) - 0.5) * 16 * (0.3 + ajar)})`}><Item kind={(["ghee", "pasta", "can", "rice"] as Kind[])[(r + i) % 4]} /></g>))}</g> : null}
        {boom <= 0 ? (
          <g transform={`translate(${L} 0) scale(${swell} 1) translate(${-L} 0)`}>
            <path d={`M ${L} ${T} L ${R + 30 * ajar - 150 * ajar} ${T - 60 * ajar} L ${R + 30 * ajar - 150 * ajar} ${B + 60 * ajar} L ${L} ${B} Z`} fill="#f6f9fd" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
            <path d={`M ${L + 10} ${T + 270} L ${R - 120 * ajar - 8} ${T + 270 - 24 * ajar}`} stroke={INK} strokeWidth={9} />
            <path d={`M ${R - 46 - 120 * ajar} ${T + 90} L ${R - 46 - 120 * ajar} ${T + 210} M ${R - 46 - 120 * ajar} ${T + 340} L ${R - 46 - 120 * ajar} ${T + 520}`} stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={`M ${R - 46 - 120 * ajar} ${T + 90} L ${R - 46 - 120 * ajar} ${T + 210} M ${R - 46 - 120 * ajar} ${T + 340} L ${R - 46 - 120 * ajar} ${T + 520}`} stroke="#aab4c3" strokeWidth={12} strokeLinecap="round" />
          </g>
        ) : <g transform={`translate(${380 + boom * 1500} ${900 - boom * 1300}) rotate(${boom * 420}) scale(1.05)`}><rect x={-190} y={-380} width={380} height={760} rx={22} fill="#f6f9fd" stroke={INK} strokeWidth={13} /></g>}
        {u < 0.52 ? him(700, holds([-90, -170], [60, -196], { lean: -16 }), look(FACES.fury, 0.4, -0.4), t, { y: ROAD + 6 })
          : u < 1.06 ? <g transform={`translate(${R - 60 * ajar + 14} 1120) rotate(90)`}>{him(0, P([-150, -20], [150, 20], [-14, 20], [14, -20], 0, 0), look(FACES.fury, 0, -0.7), t, { y: 0, s: 0.66 })}</g>
            : boom <= 0 ? him(800, holds([-60, -196], [70, -560]), look(boom > -0.3 ? KF.lost : { ...FACES.joy, sweat: 2 }, -0.6, 0), t, { y: ROAD + 6 }) : null}
        {u > 1.04 && u < 1.3 ? <Marks x={R} y={900} r={60} n={5} from={-60} span={120} /> : null}
        {boom > 0 ? <><Heap k={ease(boom, 0.12, 0.42)} />
          {boom > 0.22 ? <g transform={`translate(0 ${lerp(360, 0, ease(boom, 0.22, 0.45))})`}><Hany x={770} y={1560} s={0.96} half shadow={false} pose={P([-140, -20], [140, 20], [0, 0], [0, 0], 0, 0)} face={look({ ...FACES.shock, mouth: "flat", sweat: 0 }, 0, 0)} look={soldier(boom > 0.52 ? 0.35 : 0)} t={t} /></g> : null}
          <g transform="translate(0 330)"><Heap k={ease(boom, 0.2, 0.5)} /></g><Burst b={boom} /></> : null}
        {boom > 0 && boom < 0.1 ? <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#fff" opacity={0.75 * (1 - boom / 0.1)} /> : null}
      </g>
    );
  } },
  // The night: « أهم حاجة… الأكل يكون مرتاح. »
  bed: { set: "room-night", draw: (_u, t, _at, _cover, _film, talk) => <Night t={t} face={look(KF.tender, -0.8, 0, talk("khazzan"))} /> },
  // One of the packets snores. (The picture stays under the hadith's card.)
  snores: { set: "room-night", draw: (_u, t) => <Night t={t} snore={1} face={look({ ...KF.tender, eyes: "closed" }, 0, 0)} /> },
  // Under the verse: sunset, his trolleys are a table for the whole street. After it, he gives the dates to his neighbour.
  table: { set: "street", back: evening, draw: (_u, t, at) => <><Lights t={t} /><Table t={t} given={ease(at(0), 0.2, 1.3)} /></> },
  // All of them look at us.
  end: { set: "street", back: evening, draw: (u, t, at) => (
    <>
      <Lights t={t} />
      <g transform={`translate(0 ${170 * ease(u, 0, 0.4)})`}><Table t={t} given={1} joy raise={ease(u, 0, 0.4)} /></g>
      <defs><linearGradient id="nas-call-8" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1226" stopOpacity={0} /><stop offset="0.3" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="0.72" stopColor="#1b1226" stopOpacity={0.62} /><stop offset="1" stopColor="#1b1226" stopOpacity={0} /></linearGradient></defs>
      <rect x={0} y={330} width={W} height={430} fill="url(#nas-call-8)" opacity={ease(at(0), -0.15, 0.25)} />
    </>
  ) },
};
/** The neighbour before the last box, a closer shot. */
const DATES_Z: [number, number, number] = [1.45, 470, 1010];
const J_AT: Pt = [330, 1330];
const toBox = (x: number): Pt => inF(J_AT[0], J_AT[1], 0.95)([x, LAST[1] - 34]);

export const RAMADAN_PICTURES: Record<string, Drawn> = { ramadan: sketch(RAMADAN) };
export const RAMADAN_LAYOUTS: Record<string, LayoutOverride> = { ramadan: TAKHAYYAL_LAYOUTS.tharwa };
export const RAMADAN_NAMED: Record<string, [string, string]> = { ramadan: ["فيه ناس كده", "8"] };
