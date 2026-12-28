// « الكوتش ولعة » 4 (docs/scripts/coach-4.md): one page missed on the third day of Ramadan, the « all or nothing » expert
// (Coach.tsx), and the friend who reads one page a day. هاني and سامح, the two friends of episode 1.
// What is laughed at is « all or nothing », never the one who reads much. The mushaf is never on screen with the coach nor
// with his match (what he burns is a calendar), no word is drawn on it, nothing is ever put on it. The coach is neither
// shown nor named from the hadith's card to the end of the verse's meaning.
import React from "react";
import { Alarm, BigHead, F, FACES, Hany, INK, Marks, P, POSES, Pop, RED, Ringing, SKETCH, Say, SketchTitle, TAKHAYYAL_LAYOUTS, YELLOW, Zzz, ease, lerp, pop, rnd, sketch } from "./Takhayyal";
import type { FaceSpec, Look, Scene } from "./Takhayyal";
import { SeatedLegs, Sofa, holds } from "./Nas";
import { COACH, Flame, HANY, LAPELS, Match, QUIFF, Room, SAMEH, SLY, Slogan, Sun, coachScene, sun } from "./Coach";
import { FONT } from "../fonts";
import type { Drawn, LayoutOverride } from "./Trial";

const [W, H] = [1080, 1920];
type Pt = [number, number];
const rad = (a: number) => (a * Math.PI) / 180;

// ------------------------------------------------------------------------------------------------------- the calendar

type Day = "done" | "missed" | "";
const [CELL, MW, MH] = [94, 612, 646];
/** The middle of the day i (0 to 29), in the calendar's own measure: from the right, as it is read. */
const dayAt = (i: number): Pt => [MW / 2 - 24 - CELL * ((i % 6) + 0.5), -MH / 2 + 146 + CELL * (Math.floor(i / 6) + 0.5)];
/** One day of it: its number, a tick when it is done. */
const DayCell: React.FC<{ i: number; day: Day; k?: number; wrong?: number }> = ({ i, day, k = 1, wrong = 0 }) => (
  <g>
    <rect x={-CELL / 2 + 5} y={-CELL / 2 + 5} width={CELL - 10} height={CELL - 10} rx={12} fill={day === "done" ? "#d3f5cf" : day === "missed" ? "#ffd9d4" : "#fff"} stroke={INK} strokeWidth={6} />
    <text x={26} y={-14} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={27} fill="#6b7180" style={{ direction: "ltr" }}>{i + 1}</text>
    {day === "done" ? <path d="M -24 4 L -6 24 L 26 -16" transform={`scale(${k})`} stroke="#1f9d55" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
    {day === "missed" && wrong > 0 ? <text y={30} x={-8} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={62 * wrong} fill={RED}>؟</text> : null}
  </g>
);
/** The month on the wall: `day(i)` what each one is; `off(i)`: it has come loose, how far (0 to 1, more: gone). */
const Month: React.FC<{ x: number; y: number; s?: number; r?: number; day: (i: number) => Day; off?: (i: number) => number; mark?: number; grow?: (i: number) => number; wrong?: number; children?: React.ReactNode }> = ({ x, y, s = 1, r = 0, day, off, mark, grow, wrong, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d={`M 0 ${-MH / 2 - 62} L -90 ${-MH / 2 + 6} M 0 ${-MH / 2 - 62} L 90 ${-MH / 2 + 6}`} stroke={INK} strokeWidth={8} /><circle cx={0} cy={-MH / 2 - 64} r={11} fill="#cfd4de" stroke={INK} strokeWidth={6} />
    <rect x={-MW / 2} y={-MH / 2} width={MW} height={MH} rx={24} fill="#fff8e6" stroke={INK} strokeWidth={12} />
    <path d={`M ${-MW / 2 + 6} ${-MH / 2 + 122} L ${-MW / 2 + 6} ${-MH / 2 + 28} Q ${-MW / 2 + 6} ${-MH / 2 + 6} ${-MW / 2 + 28} ${-MH / 2 + 6} L ${MW / 2 - 28} ${-MH / 2 + 6} Q ${MW / 2 - 6} ${-MH / 2 + 6} ${MW / 2 - 6} ${-MH / 2 + 28} L ${MW / 2 - 6} ${-MH / 2 + 122} Z`} fill="#0f7a63" /><path d={`M ${-MW / 2 + 4} ${-MH / 2 + 124} L ${MW / 2 - 4} ${-MH / 2 + 124}`} stroke={INK} strokeWidth={9} />
    <text x={36} y={-MH / 2 + 92} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={82} fill={YELLOW} style={{ direction: "rtl" }}>رمضان</text>
    <path d={`M ${-150} ${-MH / 2 + 28} a 38 38 0 1 0 22 66 a 31 31 0 1 1 -22 -66 Z`} fill={YELLOW} />
    {Array.from({ length: 30 }, (_, i) => {
      const [dx, dy] = dayAt(i);
      const q = off ? off(i) : 0;
      if (q >= 1) return null;
      const fly = q > 0 ? `translate(${(rnd(i) - 0.35) * 900 * q} ${-1300 * q * q - 60 * q}) rotate(${(rnd(i + 30) - 0.5) * 520 * q})` : "";
      return <g key={i} transform={`translate(${dx} ${dy}) ${fly}`}><DayCell i={i} day={day(i)} k={grow?.(i) ?? 1} wrong={wrong} /></g>;
    })}
    {mark === undefined ? null : <rect x={dayAt(mark)[0] - CELL / 2 - 2} y={dayAt(mark)[1] - CELL / 2 - 2} width={CELL + 4} height={CELL + 4} rx={16} fill="none" stroke={RED} strokeWidth={13} />}
    {children}
  </g>
);
/** Two days read, the third one missed. */
const three = (i: number): Day => (i < 2 ? "done" : i === 2 ? "missed" : "");

/** The same calendar, the fire at its lower left corner: `burnt` 0 to 1 (the photo of episode 1 burns the same way). */
const Burning: React.FC<{ x: number; y: number; s: number; r?: number; t: number; burnt: number }> = ({ x, y, s, r = 0, t, burnt }) => {
  const q = burnt * 640;
  const edge: Pt[] = Array.from({ length: 13 }, (_, i) => { const a = rad(-(i * 90) / 12); const k = q * (0.93 + 0.14 * rnd(i + 5)); return [-MW / 2 + Math.cos(a) * k, MH / 2 + Math.sin(a) * k]; });
  const line = `M ${edge.map(([a, b]) => `${a} ${b}`).join(" L ")}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <mask id="page-burn"><rect x={-2 * MW} y={-2 * MH} width={4 * MW} height={4 * MH} fill="#fff" />{burnt > 0 ? <path d={`M ${-MW} ${MH} L ${edge[0][0]} ${MH} ${edge.map(([a, b]) => `L ${a} ${b}`).join(" ")} L ${-MW} ${edge[12][1]} Z`} fill="#000" /> : null}</mask>
      <g mask="url(#page-burn)"><Month x={0} y={0} day={three} wrong={1} />{burnt > 0 ? <path d={line} stroke="#5a2a10" strokeWidth={50} fill="none" strokeLinejoin="round" opacity={0.75} /> : null}</g>
      {burnt > 0 ? <><path d={line} stroke={INK} strokeWidth={15} fill="none" strokeLinejoin="round" />{[1, 4, 6, 8, 11].map((i) => <Flame key={i} x={edge[i][0] - 8} y={edge[i][1] + 26} s={Math.min(1, burnt * 3) * (0.62 + 0.3 * rnd(i))} t={t} i={i} />)}</> : null}
    </g>
  );
};

// ----------------------------------------------------------------------------------------------------------- the things

/** هاني as a battery: its shell over his body, its bars (`left`: how many are lit, of four), its cap under his chin. */
const Battery: React.FC<{ blink: number }> = ({ blink }) => (
  <g>
    <rect x={-46} y={-424} width={92} height={34} rx={8} fill="#cfd4de" stroke={INK} strokeWidth={9} />
    <rect x={-112} y={-396} width={224} height={252} rx={24} fill="#eef2f8" stroke={INK} strokeWidth={12} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-88} y={-196 - i * 56} width={176} height={42} rx={9} fill={i ? "#c5ccd8" : RED} opacity={i ? 1 : 0.35 + 0.65 * blink} stroke={INK} strokeWidth={6} />)}
  </g>
);
/** A plate of kunafa: the golden threads, the cream, the pistachios. */
const Kunafa: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cy={6} rx={150} ry={34} fill="#fff" stroke={INK} strokeWidth={9} />
    <path d="M -104 -4 L -104 -58 Q 0 -92 104 -58 L 104 -4 Q 0 26 -104 -4 Z" fill="#e8952f" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {[-84, -60, -36, -12, 12, 36, 60, 84].map((x, i) => <path key={x} d={`M ${x} ${-44 - (i % 2) * 6} q ${i % 2 ? 8 : -8} 22 0 48`} stroke="#b8651a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
    <ellipse cy={-62} rx={104} ry={24} fill="#f7bb55" stroke={INK} strokeWidth={9} />
    <path d="M -58 -66 Q -42 -96 -14 -76 Q 6 -104 30 -76 Q 56 -92 60 -64 Q 0 -48 -58 -66 Z" fill="#fffaf0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[[-34, -74], [-4, -82], [28, -76], [48, -68]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={7} fill="#6fbf4a" stroke={INK} strokeWidth={4} />)}
  </g>
);
const Mug: React.FC<{ x: number; y: number; s?: number; r?: number; t?: number; up?: boolean }> = ({ x, y, s = 1, r = 0, t, up = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${up ? s : -s})`}>
    <path d="M 40 -66 Q 82 -66 78 -38 Q 74 -14 38 -18" stroke={INK} strokeWidth={22} fill="none" /><path d="M 40 -66 Q 82 -66 78 -38 Q 74 -14 38 -18" stroke="#fff" strokeWidth={8} fill="none" />
    <path d="M -46 -88 L 46 -88 L 38 0 L -38 0 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><ellipse cx={0} cy={-88} rx={46} ry={13} fill="#5a2f16" stroke={INK} strokeWidth={8} />
    {t === undefined ? null : [-14, 14].map((dx, i) => <path key={dx} d={`M ${dx} -108 q ${9 * Math.sin(t * 3 + i * 2)} -18 0 -34 q ${-9 * Math.sin(t * 3 + i * 2)} -16 0 -28`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.75} />)}
  </g>
);
/** Two matchsticks that keep his eyes open (unlit). In the head's own measure. */
const PROPPED = <g>{[-1, 1].map((q) => <g key={q}><path d={`M ${q * 66} -96 L ${q * 66} 58`} stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d={`M ${q * 66} -92 L ${q * 66} 56`} stroke="#f0cf9a" strokeWidth={9} strokeLinecap="round" /><circle cx={q * 66} cy={-100} r={13} fill={RED} stroke={INK} strokeWidth={6} /></g>)}</g>;

/** The mushaf in somebody's hands, seen from outside as he reads it, facing us: its cover, its gilt border. */
const MushafBack: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {([-1, 1] as const).map((q) => (
      <g key={q} transform={`scale(${q} 1)`}>
        <path d="M 0 -96 L 122 -122 L 122 -110 L 0 -84 Z" fill="#fbf5e3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 0 -84 L 130 -112 L 130 72 L 0 100 Z" fill="#1f7a55" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M 18 -66 L 112 -86 L 112 54 L 18 76 Z" fill="none" stroke="#e8c25a" strokeWidth={6} strokeLinejoin="round" />
        <path d="M 65 -40 L 86 -10 L 65 26 L 44 0 Z" fill="none" stroke="#e8c25a" strokeWidth={5} strokeLinejoin="round" />
      </g>
    ))}
    <path d="M 0 -84 L 0 100" stroke={INK} strokeWidth={9} />
  </g>
);
/** A small lamp on its table. */
const Lamp: React.FC<{ x: number; y: number; s?: number; on?: number }> = ({ x, y, s = 1, on = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 ? [1, 0.72, 0.46].map((k) => <circle key={k} cx={0} cy={-150} r={300 * k} fill="#ffd98a" opacity={0.13 * on} />) : null}
    <ellipse cx={0} cy={-4} rx={56} ry={14} fill="#8a5a3c" stroke={INK} strokeWidth={8} /><path d="M 0 -8 L 0 -104" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M 0 -10 L 0 -104" stroke="#c98a45" strokeWidth={9} strokeLinecap="round" />
    <path d="M -50 -210 L 50 -210 L 84 -100 L -84 -100 Z" fill={on > 0.5 ? "#fff0b8" : "#e8a24a"} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
  </g>
);
/** A little table beside the one who sits. */
const SideTable: React.FC<{ x: number; y: number; w?: number; children?: React.ReactNode }> = ({ x, y, w = 260, children }) => (
  <g transform={`translate(${x} ${y})`}>
    {[-1, 1].map((q) => <path key={q} d={`M ${q * (w / 2 - 30)} 14 L ${q * (w / 2 - 14)} ${1366 - y}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />)}
    {[-1, 1].map((q) => <path key={`i${q}`} d={`M ${q * (w / 2 - 30)} 14 L ${q * (w / 2 - 14)} ${1366 - y}`} stroke="#a8683a" strokeWidth={12} strokeLinecap="round" />)}
    <rect x={-w / 2} y={-12} width={w} height={34} rx={12} fill="#c98a45" stroke={INK} strokeWidth={9} />
    {children}
  </g>
);
const Tea: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d="M -30 -92 L 30 -92 L 22 0 L -22 0 Z" fill="#f7fbff" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M -26 -70 L 26 -70 L 19 -5 L -19 -5 Z" fill="#b8472a" />
    {[-10, 10].map((dx, i) => <path key={dx} d={`M ${dx} -108 q ${8 * Math.sin(t * 3 + i * 2)} -16 0 -30 q ${-8 * Math.sin(t * 3 + i * 2)} -14 0 -26`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />)}
  </g>
);

/** A room of the calm half: its wall, its window on the sky of that hour (`dawn`: after Fajr; `day`: the morning; `night`). */
const HOURS = {
  night: { wall: "#2f3672", low: "#262c60", floor: "#6b4630", line: "#4e3020", sky: ["#0c1238", "#1d2660"] },
  dawn: { wall: "#7a6bb0", low: "#6657a0", floor: "#8d5c3c", line: "#6b4229", sky: ["#4d5bb0", "#ffb58a"] },
  day: { wall: "#ffd28a", low: "#f3b964", floor: "#b9743f", line: "#94582c", sky: ["#7fd0ff", "#d8f3ff"] },
} as const;
const Den: React.FC<{ hour: keyof typeof HOURS; t: number; window?: Pt }> = ({ hour, t, window: at = [250, 640] }) => {
  const c = HOURS[hour];
  const floor = 1240;
  return (
    <g>
      <rect x={-60} y={-60} width={W + 120} height={floor + 60} fill={c.wall} /><rect x={-60} y={1000} width={W + 120} height={floor - 1000} fill={c.low} />
      <rect x={-60} y={floor} width={W + 120} height={H - floor + 60} fill={c.floor} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M -60 ${floor + 72 + i * 92} L ${W + 60} ${floor + 72 + i * 92}`} stroke={c.line} strokeWidth={5} />)}
      <rect x={-60} y={floor - 26} width={W + 120} height={30} fill={c.line} stroke={INK} strokeWidth={7} />
      <defs><linearGradient id={`page-sky-${hour}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.sky[0]} /><stop offset="1" stopColor={c.sky[1]} /></linearGradient></defs>
      <g transform={`translate(${at[0]} ${at[1]})`}>
        <rect x={-172} y={-170} width={344} height={340} rx={14} fill="#8a5a3c" stroke={INK} strokeWidth={10} /><rect x={-150} y={-148} width={300} height={296} fill={`url(#page-sky-${hour})`} stroke={INK} strokeWidth={7} />
        {hour === "day" ? <circle cx={66} cy={-60} r={40} fill={YELLOW} stroke={INK} strokeWidth={6} /> : hour === "dawn" ? <><path d="M -146 144 L -146 96 Q -60 60 20 92 Q 90 66 146 90 L 146 144 Z" fill="#4a3a78" /><circle cx={-86} cy={-104} r={5} fill="#fff" /><circle cx={40} cy={-120} r={4} fill="#fff" /></>
          : Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-130 + rnd(i + 60) * 260} cy={-126 + rnd(i + 80) * 200} r={3 + rnd(i) * 3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
        <path d="M 0 -148 L 0 148 M -150 0 L 150 0" stroke={INK} strokeWidth={9} />
      </g>
    </g>
  );
};

/** Seated in his armchair, at (x, 1366): the mushaf open in his hands (`reads`), or what the scene gives him. */
const Chair: React.FC<{ x: number; look: Look; t: number; face: FaceSpec; reads?: boolean; pose?: typeof POSES.hold; right?: React.ReactNode; left?: React.ReactNode }> = ({ x, look, t, face, reads, pose, right, left }) => {
  const y = 1366;
  const feet = y - 208 + 188 * 0.9;
  const held: Pt = [x, y - 278];
  return (
    <g>
      <g transform={`translate(${x} 0) scale(0.72 1) translate(${-x} 0)`}><Sofa x={x} y={y} part="under" /></g>
      <Hany x={x} y={feet} s={0.9} half shadow={false} pose={pose ?? holds([-128, -262], [128, -262], { head: 8 })} face={face} look={look} t={t} right={right} left={left} />
      <g transform={`translate(${x} 0) scale(0.72 1) translate(${-x} 0)`}><Sofa x={x} y={y} part="over" /></g>
      <SeatedLegs x={x} y={y} look={look} />
      {reads ? <><MushafBack x={held[0]} y={held[1]} s={0.98} />{[-1, 1].map((q) => <circle key={q} cx={held[0] + q * 122} cy={held[1] + 24} r={17} fill="#fff" stroke={INK} strokeWidth={8} />)}</> : null}
    </g>
  );
};

/** The road of the days: its lamps, one a day, over the hills to the horizon; `dawn` 0 night, 1 the sun is near; `lit`:
 * how many of them burn. A wooden sign at its side, an arrow, says where the month ends (never a sign: beside this
 * verse it would be read as a grave). */
const POSTS: [number, number, number][] = [[860, 1400, 1.22], [350, 1322, 1.0], [742, 1238, 0.82], [420, 1168, 0.66], [672, 1112, 0.53], [486, 1066, 0.42], [628, 1030, 0.33], [528, 1000, 0.26], [604, 976, 0.2], [556, 956, 0.15], [586, 940, 0.11]];
const mixed = (a: string, b: string, k: number) => { const [p, q] = [a, b].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * Math.max(0, Math.min(1, k)))).join(",")})`; };
const Road: React.FC<{ dawn: number; lit: number; t: number; sign?: number }> = ({ dawn, lit, t, sign = 1 }) => (
  <g>
    <defs>
      <linearGradient id="page-road-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixed("#0a1034", "#4a62b8", dawn)} /><stop offset="0.62" stopColor={mixed("#1a2358", "#f0a58c", dawn)} /><stop offset="1" stopColor={mixed("#243070", "#ffd9a0", dawn)} /></linearGradient>
    </defs>
    <rect x={-60} y={-60} width={W + 120} height={1040} fill="url(#page-road-sky)" />
    {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={rnd(i + 3) * 1080} cy={rnd(i + 33) * 760} r={2 + rnd(i) * 3} fill="#fff" opacity={(1 - dawn) * (0.5 + 0.5 * Math.sin(t * 2 + i))} />)}
    <path d={`M -60 960 Q 160 860 380 930 Q 620 850 820 925 Q 980 880 ${W + 60} 930 L ${W + 60} 1100 L -60 1100 Z`} fill={mixed("#1b2454", "#8a6aa0", dawn)} />
    <path d={`M -60 1000 Q 300 930 560 948 Q 820 930 ${W + 60} 1010 L ${W + 60} ${H + 60} L -60 ${H + 60} Z`} fill={mixed("#1d3a3f", "#5f8f63", dawn)} />
    <path d={`M 566 936 Q 640 968 560 1000 Q 470 1044 640 1110 Q 800 1180 480 1270 Q 200 1360 560 1500 Q 780 1600 300 ${H + 60} L 1100 ${H + 60} Q 1000 1580 760 1470 Q 520 1360 700 1280 Q 960 1180 760 1096 Q 600 1040 626 1000 Q 690 960 586 936 Z`} fill={mixed("#4a4668", "#e2c49a", dawn)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {POSTS.map(([x, y, s], i) => {
      const on = Math.max(0, Math.min(1, lit - i));
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {on > 0 ? [1, 0.6].map((k) => <circle key={k} cx={0} cy={-196} r={128 * k} fill="#ffd45a" opacity={0.2 * on} />) : null}
          <path d="M 0 0 L 0 -150" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 0 -4 L 0 -150" stroke="#8a5a3c" strokeWidth={9} strokeLinecap="round" />
          <path d="M -36 -152 L 36 -152 L 28 -236 L -28 -236 Z" fill={mixed("#5a5f80", "#ffe27a", on)} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M -42 -236 L 0 -276 L 42 -236 Z" fill="#8a5a3c" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        </g>
      );
    }).reverse()}
    {sign > 0 ? (
      <g transform={`translate(160 1352) scale(${0.94 * sign})`}>
        <path d="M 0 20 L 0 -90" stroke={INK} strokeWidth={36} strokeLinecap="round" /><path d="M 0 18 L 0 -90" stroke="#8a5a3c" strokeWidth={18} strokeLinecap="round" />
        <path d="M -124 -270 L 74 -270 L 132 -168 L 74 -66 L -124 -66 Z" fill="#d79a55" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><path d="M -104 -250 L 62 -250 M -104 -86 L 62 -86" stroke="#b97a38" strokeWidth={7} strokeLinecap="round" />
        <text x={-14} y={-168} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={92} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke" style={{ direction: "ltr" }}>30</text><text x={-14} y={-102} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={56} fill={INK} style={{ direction: "rtl" }}>رمضان</text>
      </g>
    ) : null}
  </g>
);

/** The coach at the left, his match towards what he burns next. */
const Coach: React.FC<{ t: number; x?: number; s?: number; r?: number; lean?: number; talking?: boolean }> = ({ t, x = 196, s = 0.84, r = 36, lean = 6, talking = true }) => (
  <Hany x={x} y={F + 40} s={s} pose={P([-30, -60], [80, 18], [-10, 4], [12, -4], lean, 2)} face={{ ...SLY, look: [0.7, 0], open: talking ? 0.2 + 0.25 * Math.abs(Math.sin(t * 9)) : 0 }} look={COACH} t={t} front={LAPELS} right={<Match t={t} r={r} s={0.9} />} />
);

// ------------------------------------------------------------------------------------------------------------ the scenes

const SAFHA: Record<string, Scene> = {
  // First frame: the title; هاني, his hands on his head, before his calendar: two days read, the third one empty.
  hook: { set: "", still: 3, back: (_f, _u, t) => <Room t={t} bare />, draw: (_u, t, at, cover) => {
    const hit = at(2);
    const ring = cover ? 1 : 0.9 + 0.1 * Math.sin(t * 6);
    const bump = hit > 0 && hit < 0.4 ? 0.06 * Math.sin((hit / 0.4) * Math.PI) : 0;
    const [mx, my, ms] = [708, 1010, 0.96];
    const [dx, dy] = dayAt(2);
    return (
      <>
        <Month x={mx} y={my} s={ms * (1 + bump)} r={2} day={three} wrong={1} />
        <g transform={`translate(${mx + dx * ms} ${my + dy * ms + 8}) scale(${ring * (1 + 3 * bump)})`}><circle r={84} fill="none" stroke={INK} strokeWidth={30} /><circle r={84} fill="none" stroke={RED} strokeWidth={17} /></g>
        <Hany x={214} y={F + 44} s={0.92} pose={{ ...POSES.dread, lean: 3 }} face={{ ...FACES.panic, look: [0.9, 0] }} look={HANY} t={t} />
        {cover ? null : <SketchTitle x={540} y={470} lines={[{ text: "فاتتك صفحة…", size: 122 }, { text: "يبقى رمضان ضاع؟!", band: true, size: 96 }]} />}
      </>
    );
  } },
  coach: coachScene("خبير رمضان!"),
  // « One page? Your battery is dead! »
  one: { set: "", still: 2.8, back: sun("#e3322f", "#f2524a"), draw: (u, t, at) => {
    const flat = at(2);
    const blink = Math.sin(t * 13) > 0 ? 1 : 0;
    return (
      <>
        <Coach t={t} />
        <Pop x={390} y={480} k={pop(u, u - at(1)) * (1 - ease(flat, -0.12, 0))}><Say x={410} y={480} text="صفحة واحدة؟" to={[232, 840]} size={92} /></Pop>
        <Hany x={760} y={F + 60} s={1} pose={flat > 0 ? { ...P([-10, 4], [10, -4], [-10, 4], [10, -4], 0, 12) } : POSES.stand} face={flat > 0 ? { eyes: "half", brows: "worried", mouth: "flat", look: [-0.3, 0.8] } : { ...FACES.guilty, look: [-0.8, 0] }} look={HANY} t={t} front={flat > -0.05 ? <g transform={`translate(0 -270) scale(${pop(flat, -0.05, 0.3)}) translate(0 270)`}><Battery blink={blink} /></g> : undefined} />
        <Slogan k={pop(u, u - flat)} y={456} lines={[{ text: "فاصل", size: 146 }, { text: "شحن!", band: true, size: 152 }]} />
      </>
    );
  } },
  // « Two pages? The whole of Ramadan is ruined! »: the days fly off, one by one.
  two: { set: "", still: 1.9, back: sun("#6a2bc4", "#8145dc"), draw: (u, t, at) => {
    const v = at(1);
    return (
      <>
        <Month x={690} y={1080} s={0.94} r={-2} day={(i) => (i < 2 ? "done" : i < 4 ? "missed" : "")} wrong={1} off={(i) => Math.max(0, (v - 0.1 - (29 - i) * 0.045) / 0.6)} />
        <Coach t={t} x={186} s={0.8} r={40} />
        <Pop x={350} y={640} k={pop(u, 0.02) * (1 - ease(v, -0.12, 0))}><Say x={350} y={600} text="صفحتين؟" to={[222, 850]} size={104} /></Pop>
        <Slogan k={pop(u, u - v)} y={440} lines={[{ text: "رمضان كله", size: 134 }, { text: "ضاع!", band: true, size: 152 }]} />
      </>
    );
  } },
  // « No sleep until Eid! »: the alarm clock.
  three: { set: "", still: 2, back: sun("#ff7a1f", "#ff9440"), draw: (u, t, at) => {
    const v = at(1);
    const ring = v > 0 ? 1 : 0;
    return (
      <>
        <g transform={`translate(610 ${1040 + (v > 0 ? Math.sin(t * 50) * 6 : 0)})`}><Alarm s={2.3} hour="24/24" size={50} ring={ring} t={t} /></g>
        {v > 0 ? <Ringing x={610} y={940} r={322} t={t} /> : null}
        <Coach t={t} x={170} s={0.74} r={30} />
        <Hany x={952} y={F + 60} s={0.72} pose={v > 0 ? { ...POSES.dread, lean: 10, lift: 40 * Math.abs(Math.sin(t * 9)) } : POSES.stand} face={v > 0 ? { ...FACES.panic, look: [-0.8, -0.4] } : { ...FACES.plead, look: [-0.8, 0] }} look={HANY} t={t} />
        <Pop x={350} y={600} k={pop(u, 0.02) * (1 - ease(v, -0.12, 0))}><Say x={400} y={560} text="عايز تعوّض؟" to={[200, 880]} size={100} /></Pop>
        <Slogan k={pop(u, u - v)} y={440} lines={[{ text: "ما تنامش", size: 142 }, { text: "لحد العيد!", band: true, size: 138 }]} />
      </>
    );
  } },
  // « And Hany remembered: yesterday he had kunafa twice… it was a sign! »
  kunafa: { set: "", still: 5, back: (_f, _u, t, at) => at(2) > -0.05 ? <Sun a="#173a4a" b="#1e4a5e" t={t} /> : <Sun a="#ffb84a" b="#ffcb74" t={t} />, draw: (u, t, at) => {
    const [ate, sign] = [at(1), at(2)];
    if (sign > -0.05) return (
      <>
        <Hany x={820} y={F + 200} s={1.04} half shadow={false} pose={P([-82, -10], [30, 60], [0, 0], [0, 0], -8, -4)} face={{ eyes: "squint", brows: "angry", mouth: "flat", look: [-0.7, 0.2] }} look={HANY} t={t} />
        <g transform={`translate(${380 + Math.sin(t * 3) * 16} ${1010 + Math.cos(t * 2.4) * 10})`}>
          <path d="M 150 140 L 262 238" stroke={INK} strokeWidth={62} strokeLinecap="round" /><path d="M 150 140 L 262 238" stroke="#2f6fd0" strokeWidth={36} strokeLinecap="round" />
          <circle r={216} fill="#eaf7ff" stroke={INK} strokeWidth={50} /><circle r={216} fill="none" stroke="#2f6fd0" strokeWidth={26} />
          <clipPath id="page-lens"><circle r={196} /></clipPath><g clipPath="url(#page-lens)"><g transform="translate(0 62) scale(1.3)"><Kunafa /></g></g>
          <path d="M -140 -92 Q -98 -154 -28 -166" stroke="#fff" strokeWidth={20} strokeLinecap="round" fill="none" />
        </g>
        <Slogan k={pop(sign, -0.02)} y={450} lines={[{ text: "كانت", size: 138 }, { text: "علامة!", band: true, size: 150 }]} />
      </>
    );
    const second = ate > 0.75;
    return ate < -0.1 ? (
      <>
        <Hany x={540} y={F + 60} s={1.16} pose={P([-14, 8], [40, 132], [-8, 2], [8, -2], 0, -5)} face={{ eyes: "open", brows: "one", mouth: "flat", look: [0.5, -0.9] }} look={HANY} t={t} />
        {[[720, 760, 20], [776, 690, 30], [850, 600, 44]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * pop(u, 0.1 + i * 0.12, 0.3)} fill="#fff" stroke={INK} strokeWidth={8} />)}
      </>
    ) : (
      <>
        <Hany x={540} y={F + 60} s={1.12} pose={P([-66, -28], [66, 28], [-8, 2], [8, -2], 0, Math.sin(t * 9) * 5)} face={{ eyes: "happy", brows: "up", mouth: "smile", open: 0.45 * Math.abs(Math.sin(t * 10)) }} look={HANY} t={t} left={<g transform="translate(-40 -16)"><Kunafa s={0.92} /></g>} right={second ? <g transform={`translate(40 -16) scale(${pop(ate, 0.75, 0.3)})`}><Kunafa s={0.92} /></g> : undefined} />
        <Pop x={850} y={560} k={pop(u, u - ate + (second ? 0.72 : 0), 0.3)}><g transform="translate(850 560)"><circle r={104} fill={YELLOW} stroke={INK} strokeWidth={12} /><text y={38} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={112} fill={INK} style={{ direction: "ltr" }}>{second ? "×2" : "×1"}</text></g></Pop>
      </>
    );
  } },
  // « All… or nothing! » : he lights the calendar.
  all: { set: "", still: 3.6, back: sun("#e3322f", "#f2524a"), draw: (u, t, at) => {
    const [every, none] = [at(1), at(2)];
    return (
      <>
        <Burning x={676} y={1070} s={0.92} r={3} t={t} burnt={none > -0.1 ? 0.08 + 0.42 * ease(none, -0.1, 1.2) : 0} />
        <Coach t={t} x={190} s={0.84} r={lerp(20, 46, ease(none, -0.4, 0))} lean={lerp(2, 10, ease(none, -0.4, 0))} />
        <Hany x={952} y={F + 90} s={0.7} pose={none > 0 ? POSES.dread : POSES.clutch} face={none > 0 ? { ...FACES.panic, look: [-0.8, -0.2] } : { ...FACES.scared, look: [-0.8, 0] }} look={HANY} t={t} />
        <Slogan k={pop(u, u - every) * (1 - ease(none, -0.1, 0))} y={500} lines={[{ text: "يا كل حاجة…", size: 140 }]} />
        <Slogan k={pop(u, u - none)} y={440} lines={[{ text: "يا ولا", size: 142 }, { text: "حاجة!", band: true, size: 150 }]} />
      </>
    );
  } },
  // Not a word: ten alarm clocks, six coffees, two matchsticks. He falls asleep on his feet.
  night: { set: "", still: 0.7, back: (_f, _u, t) => <Room t={t} bare night={0.75} />, draw: (u, t) => {
    const out = u > 1.4;
    const nod = ease(u, 1.25, 1.42);
    const clocks: [number, number, number][] = [[150, 470, 0.72], [360, 400, 0.6], [560, 440, 0.66], [760, 396, 0.6], [940, 480, 0.74], [116, 720, 0.62], [966, 742, 0.64], [170, 960, 0.7], [918, 984, 0.7], [540, 1500, 0.01]];
    return (
      <>
        {clocks.slice(0, 9).map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 8 + i) * 4})`}><Alarm s={s} hour={`${1 + (i % 5)}:${i % 2 ? "15" : "30"}`} t={t} scared={i === 4} asleep={out && i % 3 === 0} /></g>)}
        <Hany x={540} y={F + 70} s={1.18} pose={out ? { ...P([-10, 4], [10, -4], [-8, 2], [8, -2], 7 + Math.sin(t * 2.2) * 2, 16), lift: 0 } : { ...P([-40, -110], [40, 110], [-8, 2], [8, -2], 0, 0), lean: Math.sin(t * 30) * 0.8 }}
          face={out ? { ...FACES.asleep } : { eyes: "bulge", brows: "worried", mouth: "grit", veins: true, look: [0, 0.1 * Math.sin(t * 20)] }} look={{ ...HANY, over: out ? undefined : PROPPED }} t={t} right={out ? undefined : <Mug x={0} y={34} s={0.8} t={t} />} left={out ? undefined : <Mug x={0} y={34} s={0.8} t={t + 1} />} />
        {out ? [-1, 1].map((q) => { const k = Math.min(1, (u - 1.4) / 0.4); return <g key={q} transform={`translate(${540 + q * (70 + 150 * k)} ${840 - 90 * Math.sin(k * Math.PI) + 540 * k * k}) rotate(${q * 420 * k})`}><path d="M 0 -60 L 0 60" stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d="M 0 -56 L 0 58" stroke="#f0cf9a" strokeWidth={8} strokeLinecap="round" /><circle cy={-64} r={12} fill={RED} stroke={INK} strokeWidth={6} /></g>; }) : null}
        <g transform="translate(286 1392)"><Alarm s={0.62} hour="4:15" t={t} /></g>
        {[[760, 1420], [848, 1404], [936, 1424], [806, 1318]].map(([x, y], i) => <Mug key={i} x={x} y={y} s={0.82} t={i ? undefined : t} />)}
        {out ? <g transform="translate(826 668) scale(0.62)"><Zzz x={0} y={0} /></g> : <Marks x={540} y={850} r={236} n={7} from={-170} span={160} />}
        <rect width={W} height={H} fill="#0d1440" opacity={0.2 * nod} />
      </>
    );
  } },
  // « Hany did it all… for one night. »: the morning, he sleeps on, a cup on his head.
  onenight: { set: "", still: 2, back: (_f, _u, t) => <Den hour="day" t={t} />, draw: (u, t, at) => (
    <>
      <Month x={842} y={650} s={0.56} r={3} day={(i) => (i < 2 || i === 3 ? "done" : i === 2 ? "missed" : "")} grow={(i) => (i === 3 ? pop(u, u - at(1)) : 1)} />
      <Hany x={390} y={F + 70} s={1.12} pose={P([-10, 4], [10, -4], [-8, 2], [8, -2], 7 + Math.sin(t * 2.2) * 2, 14)} face={{ ...FACES.asleep }} look={{ ...HANY, over: <g transform="translate(-20 -186) rotate(-10)"><Mug x={0} y={0} s={1.25} up /></g> }} t={t} />
      <Zzz x={668} y={900} />
      <g transform="translate(130 1296)"><Alarm s={0.62} hour="11:00" t={t} asleep /></g><Mug x={800} y={1386} s={0.82} /><Mug x={880} y={1366} s={0.82} r={90} />
      <Pop x={800} y={1070} k={pop(u, u - at(1))}><g transform="translate(800 1070)"><circle r={104} fill={YELLOW} stroke={INK} strokeWidth={12} /><text y={38} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={112} fill={INK} style={{ direction: "ltr" }}>×1</text></g></Pop>
    </>
  ) },
  // « And after that… nothing. »: the days go by alone; a spider has moved in.
  nothing: { set: "", still: 2, back: (_f, _u, t) => <Den hour="day" t={t} window={[-400, 640]} />, draw: (u, t) => {
    const day = Math.min(17, 4 + Math.floor(Math.max(0, u - 0.1) * 5.4));
    const hang = 120 + 60 * Math.sin(t * 1.6);
    return (
      <Month x={540} y={900} s={1.36} r={-1} mark={day} day={(i) => (i < 2 || i === 3 ? "done" : i === 2 ? "missed" : "")}>
        <g stroke="#7f8a9b" strokeWidth={4} fill="none"><path d={`M ${MW / 2 - 4} ${MH / 2 - 190} L ${MW / 2 - 190} ${MH / 2 - 4} M ${MW / 2 - 4} ${MH / 2 - 4} L ${MW / 2 - 150} ${MH / 2 - 150} M ${MW / 2 - 4} ${MH / 2 - 4} L ${MW / 2 - 186} ${MH / 2 - 84} M ${MW / 2 - 4} ${MH / 2 - 4} L ${MW / 2 - 84} ${MH / 2 - 186}`} />
          {[56, 100, 146].map((r) => <path key={r} d={`M ${MW / 2 - 4} ${MH / 2 - r - 14} Q ${MW / 2 - r * 0.44} ${MH / 2 - r * 0.86} ${MW / 2 - r * 0.74} ${MH / 2 - r * 0.74} Q ${MW / 2 - r * 0.86} ${MH / 2 - r * 0.44} ${MW / 2 - r - 14} ${MH / 2 - 4}`} />)}</g>
        <g transform={`translate(${-MW / 2 + 74} ${-MH / 2 + 124})`}><path d={`M 0 0 L 0 ${hang}`} stroke={INK} strokeWidth={4} /><g transform={`translate(0 ${hang + 26})`}>{[-1, 1].map((q) => [0, 1, 2].map((i) => <path key={`${q}${i}`} d={`M 0 0 q ${q * 26} ${-22 + i * 12} ${q * 44} ${6 + i * 14}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />))}<circle r={24} fill="#3a3148" stroke={INK} strokeWidth={6} />{[-8, 8].map((x) => <g key={x}><circle cx={x} cy={2} r={7} fill="#fff" /><circle cx={x} cy={4} r={3} fill={INK} /></g>)}</g></g>
      </Month>
    );
  } },
  // « And his friend Sameh? One page a day… after Fajr. »: a tick, then a tick.
  sameh: { set: "", still: 4, back: (_f, _u, t) => <Den hour="dawn" t={t} />, draw: (u, t, at) => {
    const n = at(1) < -0.05 ? 1 : 1 + Math.floor((at(1) + 0.05) * 4.4);
    return (
      <>
        <Month x={808} y={690} s={0.74} r={1} day={(i) => (i < Math.min(17, n) ? "done" : "")} grow={(i) => (i === Math.min(17, n) - 1 && n < 18 && at(1) > -0.05 ? pop(((at(1) + 0.05) * 4.4) % 1, 0, 0.7) : 1)} />
        <SideTable x={842} y={1190}><Lamp x={0} y={-8} s={0.86} /></SideTable>
        <Chair x={370} look={SAMEH} t={t} reads face={{ eyes: "half", brows: "none", mouth: "smile", look: [Math.sin(u * 1.4) * 0.3, 0.9] }} />
      </>
    );
  } },
  // His lamp, the night around it: the picture under the hadith's card, then « until when? ».
  lamp: { set: "", still: 1, back: (_f, _u, t) => <Den hour="night" t={t} window={[790, 700]} />, draw: (_u, t) => (
    <g transform="translate(-60 0)"><Lamp x={420} y={1180} s={1.9} on={0.92 + 0.08 * Math.sin(t * 5)} /><SideTable x={420} y={1190} w={420} /></g>
  ) },
  // Under the verse: the road of the days, the dawn that comes.
  dawn: { set: "", back: (_f, u, t) => <Road dawn={0.15 + 0.5 * ease(u, 0.5, 7)} lit={2.2} t={t} sign={0} />, draw: () => null },
  // « Until the last day of your life… not the last day of Ramadan. »: the lamps go on after the sign of the thirtieth day.
  path: { set: "", still: 4, back: (_f, u, t, at) => <Road dawn={0.65 + 0.35 * ease(u, 0, 4)} lit={2 + 9 * ease(u, 0.2, Math.max(1.2, u - at(1)) + 0.9)} t={t} sign={pop(u, 0.15, 0.4)} />, draw: () => null },
  // « The next day… Hany opened the Quran: one page. »
  page: { set: "", still: 4, back: (_f, _u, t) => <Den hour="dawn" t={t} />, draw: (u, t, at) => (
    <>
      <Month x={808} y={690} s={0.74} r={1} mark={17} day={(i) => (i < 2 || i === 3 ? "done" : i === 17 && at(2) > 0 ? "done" : i === 2 ? "missed" : "")} grow={(i) => (i === 17 ? pop(u, u - at(2)) : 1)} />
      <SideTable x={842} y={1190}><Lamp x={0} y={-8} s={0.86} /></SideTable>
      <Chair x={370} look={HANY} t={t} reads={at(1) > -0.1} pose={at(1) > -0.1 ? undefined : holds([-70, -200], [70, -200], { head: 4 })} face={{ eyes: at(1) > -0.1 ? "half" : "open", brows: "none", mouth: "smile", look: at(1) > -0.1 ? [Math.sin(u * 1.4) * 0.3, 0.9] : [0.4, 0.2] }} />
      {at(2) > 0 && at(2) < 0.6 ? <Marks x={808 + dayAt(17)[0] * 0.74} y={690 + dayAt(17)[1] * 0.74} r={62} n={6} from={-180} span={180} /> : null}
    </>
  ) },
  // The phone again: « one page only?!! ». The book is put away; he turns the phone over and puts his tea on it.
  buzz: { set: "", still: 0.7, back: (_f, _u, t) => <Den hour="dawn" t={t} />, draw: (u, t) => {
    const card = Math.min(1, pop(u, 0.14)) * (1 - ease(u, 0.86, 0.98));
    const flip = ease(u, 0.84, 1.02);
    const down = ease(u, 1.04, 1.26);
    const back = ease(u, 1.36, 1.62);
    const [tx, ty] = [700, 1150];
    const turned = flip > 0.5;
    const [cx, feet, lean] = [400, 1366 - 208 + 188 * 0.9, 16 * ease(u, 0.9, 1.2) * (1 - back)];
    const glass: Pt = [lerp(584, tx - 10, down), lerp(1096, ty - 38, down) - 50 * Math.sin(down * Math.PI)];
    const hand: Pt = [lerp((glass[0] - 40 - cx) / 0.9, 70, back), lerp((glass[1] - 56 - feet) / 0.9, -200, back)];
    return (
      <>
        <Chair x={cx} look={HANY} t={t} pose={holds([-70, -200], hand, { lean, head: 2 })} face={down > 0.95 ? { eyes: "happy", brows: "none", mouth: "smile" } : { eyes: "half", brows: "one", mouth: "flat", look: [0.8, 0.5] }} />
        <SideTable x={tx} y={ty} w={330}>
          <g transform={`translate(${u < 0.84 ? Math.sin(t * 80) * 5 : 0} ${-30 - 90 * Math.sin(flip * Math.PI)}) scale(1 ${turned ? 1 : 1 - 1.6 * flip})`}><path d="M -110 -20 L 104 -20 L 122 22 L -128 22 Z" fill="#22242c" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -92 -12 L 88 -12 L 101 14 L -108 14 Z" fill={turned ? "#3a3f4c" : "#ffd27a"} /></g>
        </SideTable>
        <g transform={`translate(${glass[0]} ${glass[1]}) scale(1.35)`}><Tea t={t} /></g>
        {back <= 0 ? <circle cx={glass[0] - 36} cy={glass[1] - 56} r={16} fill="#fff" stroke={INK} strokeWidth={8} /> : null}
        {down > 0.95 && u < 1.6 ? <Marks x={tx} y={ty - 60} r={120} n={5} from={-160} span={140} /> : null}
        {card > 0.01 ? (
          <Pop x={tx} y={ty - 40} k={card}>
            <path d={`M 640 636 L ${tx} ${ty - 60} L 740 636 Z`} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <rect x={90} y={326} width={900} height={320} rx={48} fill="#fff" stroke={INK} strokeWidth={12} /><path d="M 652 642 L 730 642" stroke="#fff" strokeWidth={16} />
            <g transform="translate(890 408) scale(0.27)"><BigHead face={SLY} hair="none" t={t} over={QUIFF} /></g>
            <text x={816} y={428} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={56} fill="#7b3fd0" style={{ direction: "rtl" }}>الكوتش وِلعة</text>
            <text x={540} y={542} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={88} fill={RED} style={{ direction: "rtl" }}>صفحة واحدة بس؟!!</text>
            <text x={540} y={610} textAnchor="middle" fontFamily={FONT.latin} fontStyle="italic" fontWeight={600} fontSize={42} fill={INK}>Only one page?!!</text>
          </Pop>
        ) : null}
      </>
    );
  } },
  // The two friends, and what is left of the month.
  share: { set: "", still: 2.5, back: (_f, _u, t) => <Den hour="day" t={t} window={[-400, 640]} />, draw: (_u, t, at) => {
    const left = at(1);
    return (
      <>
        <Month x={540} y={970} s={0.6} r={-1} day={(i) => (i < 2 || i === 3 || i === 17 || i === 18 ? "done" : i === 2 ? "missed" : "")} mark={left > -0.05 ? Math.min(29, 19 + Math.floor((left + 0.05) * 9)) : 19} />
        <Hany x={196} y={F + 60} s={0.98} pose={P([-30, -110], [66, 36], [-8, 2], [8, -2], 2, 2)} face={{ ...FACES.joy, eyes: left > 0 ? "happy" : "open" }} look={HANY} t={t} />
        <Hany x={884} y={F + 60} s={0.98} pose={P([-66, -36], [30, 110], [-8, 2], [8, -2], -2, -2)} face={{ ...FACES.joy, brows: "none", eyes: left > 0 ? "happy" : "open" }} look={SAMEH} t={t + 2} />
      </>
    );
  } },
};

export const COACHPAGE_PICTURES: Record<string, Drawn> = { safha: sketch(SAFHA) };
export const COACHPAGE_LAYOUTS: Record<string, LayoutOverride> = { safha: { ...TAKHAYYAL_LAYOUTS.tharwa, top: 322, size: 74, height: 240, verseGap: 78, caption: { top: 1408, size: 84, sub: 1560, always: true, face: "sketch", words: true } } };
export const COACHPAGE_NAMED: Record<string, [string, string]> = { safha: ["الكوتش ولعة", "4"] };
