// « الكوتش ولعة » 2 and 3 (docs/scripts/coach-2-3.md): a couple of today, كريم and منى, and the same « expert » (Coach.tsx).
// Both are invented and anonymous. منى is veiled and in a long dress, with the same simple face as he has: the owner chose it
// on pictures (2026-12-28: « A · Dessinée, voilée »), the first woman drawn here. « The advice is wrong, never one of them ».
import React from "react";
import { BigHead, F, FACES, Hany, INK, Marks, P, POSES, Pop, RED, SKETCH, Say, SketchTitle, TAKHAYYAL_LAYOUTS, YELLOW, ease, lerp, pop, rnd, sketch } from "./Takhayyal";
import type { FaceSpec, Look, Scene } from "./Takhayyal";
import { SeatedLegs, Thought } from "./Nas";
import { COACH, Flame, LAPELS, Match, QUIFF, Room, SLY, Slogan, Sun, coachScene, sun } from "./Coach";
import { FONT } from "../fonts";
import type { Drawn, LayoutOverride } from "./Trial";

type Pt = [number, number];

// ------------------------------------------------------------------------------------------------------- the couple

/** كريم: short dark hair, a short beard, a yellow shirt. In the head's own measures (its radius 168). */
const KARIM: Look = {
  shirt: "#ffb020", shorts: "#33406e", shoes: "#ffffff", hair: "none", long: true,
  over: (
    <g>
      <path d="M -158 -52 Q -186 -176 -84 -204 Q 20 -246 112 -196 Q 186 -160 160 -52 Q 142 -104 96 -122 Q 10 -106 -70 -130 Q -128 -112 -158 -52 Z" fill="#2a2024" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -166 22 Q -160 172 0 178 Q 160 172 166 22 Q 146 74 104 88 Q 84 134 0 136 Q -84 134 -104 88 Q -146 74 -166 22 Z" fill="#2a2024" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  ),
};
/** منى: a rose veil that falls on her shoulders, a plum dress to her shoes. */
const VEIL = "#f2698f";
const MONA: Look = {
  shirt: "#8b3a78", shorts: "#8b3a78", shoes: "#fff1dc", hair: "none", long: true,
  under: <path d="M 0 -212 Q 200 -208 198 6 Q 196 130 196 196 Q 104 242 0 242 Q -104 242 -196 196 Q -196 130 -198 6 Q -200 -208 0 -212 Z" fill={VEIL} stroke={INK} strokeWidth={11} strokeLinejoin="round" />,
  over: (
    <g>
      <path fillRule="evenodd" d="M 0 -208 Q 198 -204 198 6 Q 196 178 0 192 Q -196 178 -198 6 Q -198 -204 0 -208 Z M 0 -148 Q -142 -142 -144 6 Q -138 142 0 146 Q 138 142 144 6 Q 142 -142 0 -148 Z" fill={VEIL} />
      <path d="M 0 -148 Q -142 -142 -144 6 Q -138 142 0 146 Q 138 142 144 6 Q 142 -142 0 -148 Z" fill="none" stroke={INK} strokeWidth={9} />
      <path d="M -112 150 Q 40 214 172 132" fill="none" stroke="#c94a70" strokeWidth={9} strokeLinecap="round" />
    </g>
  ),
};
/** Her dress when she stands, from her waist to her shoes: the `front` of her figure (in its own measures). `wide`: the wedding's. */
const Dress: React.FC<{ colour?: string; fold?: string; wide?: boolean }> = ({ colour = "#8b3a78", fold = "#6a2a5b", wide }) => (
  <g>
    <path d={`M -62 -218 Q 0 -196 62 -218 Q ${wide ? 118 : 84} -120 ${wide ? 168 : 116} -10 Q 0 24 ${wide ? -168 : -116} -10 Q ${wide ? -118 : -84} -120 -62 -218 Z`} fill={colour} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <path d={`M -24 -178 Q -40 -90 ${wide ? -72 : -52} -22 M 26 -178 Q 42 -90 ${wide ? 74 : 54} -22`} stroke={fold} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
/** Her dress when she is seated, from the seat to her shoes, her place's feet at (x, y). */
const Skirt: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    {([-1, 1] as const).map((s) => <path key={s} d={`M ${x + s * 34 - 24} ${y - 40} L ${x + s * 34 - 24} ${y - 4} L ${x + s * 34 + 46} ${y - 4} Q ${x + s * 34 + 50} ${y - 24} ${x + s * 34 + 14} ${y - 40} Z`} fill={MONA.shoes} stroke={INK} strokeWidth={8} strokeLinejoin="round" transform={s === -1 ? `translate(${2 * (x - 34)} 0) scale(-1 1)` : undefined} />)}
    <path d={`M ${x - 84} ${y - 226} Q ${x} ${y - 252} ${x + 84} ${y - 226} L ${x + 104} ${y - 34} Q ${x} ${y - 14} ${x - 104} ${y - 34} Z`} fill={MONA.shorts} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d={`M ${x - 26} ${y - 190} L ${x - 34} ${y - 44} M ${x + 30} ${y - 190} L ${x + 40} ${y - 44}`} stroke="#6a2a5b" strokeWidth={7} strokeLinecap="round" />
  </g>
);

const SOFA: Pt = [540, 1366];
/** Their sofa, `h` its half length without the arms: it gets longer when they are far apart. */
const Couch: React.FC<{ h: number; part: "under" | "over" }> = ({ h, part }) => {
  const seams = Array.from({ length: Math.max(1, Math.round((2 * h) / 420) - 1) }, (_, i, a = Math.max(2, Math.round((2 * h) / 420))) => -h + (2 * h * (i + 1)) / a);
  return part === "under" ? (
    <g>
      <ellipse cx={0} cy={4} rx={h + 76} ry={26} fill="rgba(20,12,30,.22)" />
      <path d={`M ${-h + 10} -150 L ${-h} -440 Q ${-h + 6} -506 ${-h + 80} -510 L ${h - 80} -510 Q ${h - 6} -506 ${h} -440 L ${h - 10} -150 Z`} fill="#3fa37a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {seams.map((x) => <path key={x} d={`M ${x} -504 L ${x} -200`} stroke="#2f7d5e" strokeWidth={7} strokeLinecap="round" />)}
    </g>
  ) : (
    <g>
      <rect x={-h + 16} y={-216} width={2 * h - 32} height={92} rx={26} fill="#57bd92" stroke={INK} strokeWidth={10} />
      {seams.map((x) => <path key={x} d={`M ${x} -212 L ${x} -130`} stroke={INK} strokeWidth={7} />)}
      <rect x={-h - 14} y={-136} width={2 * h + 28} height={104} rx={14} fill="#2f7d5e" stroke={INK} strokeWidth={10} />
      {[-h - 52, h - 24].map((ax) => <rect key={ax} x={ax} y={-330} width={76} height={302} rx={32} fill="#3fa37a" stroke={INK} strokeWidth={10} />)}
      {[-h - 4, h - 22].map((fx) => <rect key={fx} x={fx} y={-34} width={26} height={34} rx={5} fill="#5d4837" stroke={INK} strokeWidth={7} />)}
    </g>
  );
};
/** What the silence does to it: snow along its back, icicles under it, a snowman where nobody sits. In the sofa's measures. */
const SnowOnBack: React.FC<{ h: number; k: number }> = ({ h, k }) => k <= 0.01 ? null : (
  <g opacity={Math.min(1, k * 1.6)}>
    <path d={`M ${-h + 40} -512 ${Array.from({ length: Math.round(h / 45) }, (_, i, a = Math.round(h / 45)) => { const w = (2 * h - 80) / a; return `q ${w / 2} ${-52 * k - 20 * k * rnd(i)} ${w} 0`; }).join(" ")} l 0 26 L ${-h + 40} -486 Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </g>
);
const Icicles: React.FC<{ h: number; k: number }> = ({ h, k }) => k <= 0.01 ? null : (
  <g>{Array.from({ length: Math.round(h / 28) }, (_, i, a = Math.round(h / 28)) => {
    const x = -h + 20 + ((2 * h - 40) * (i + 0.5)) / a;
    const l = k * (34 + 52 * rnd(i + 3));
    return <path key={i} d={`M ${x - 14} -34 L ${x} ${-34 + l} L ${x + 14} -34 Z`} fill="#cfefff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  })}</g>
);
const Snowman: React.FC<{ k: number; melt?: number }> = ({ k, melt = 0 }) => k * (1 - melt) <= 0.02 ? null : (
  <g transform={`translate(0 -200) scale(${k * (1 + 0.5 * melt)} ${k * (1 - melt)})`}>
    <circle cy={-74} r={86} fill="#fff" stroke={INK} strokeWidth={10} /><circle cy={-204} r={64} fill="#fff" stroke={INK} strokeWidth={10} />
    <circle cx={-22} cy={-216} r={8} fill={INK} /><circle cx={22} cy={-216} r={8} fill={INK} /><path d="M 0 -200 L 62 -190 L 0 -184 Z" fill="#ff8a1f" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M -24 -168 Q 0 -178 24 -168" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M -84 -100 L -140 -130 M 84 -100 L 140 -130" stroke="#5d3b22" strokeWidth={13} strokeLinecap="round" />{[-104, -66].map((y) => <circle key={y} cy={y} r={9} fill={INK} />)}
  </g>
);
/** The lamp behind the sofa; `on`: how much it lights. */
const Lamp: React.FC<{ on: number }> = ({ on }) => (
  <g>
    <path d="M 0 -500 L 0 -676" stroke={INK} strokeWidth={24} /><path d="M 0 -500 L 0 -676" stroke="#c98a3d" strokeWidth={11} />
    <path d="M -74 -820 L 74 -820 L 124 -664 L -124 -664 Z" fill="#6d6f86" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -74 -820 L 74 -820 L 124 -664 L -124 -664 Z" fill="#ffe28a" stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={on} />
  </g>
);
const Glow: React.FC<{ k: number; r?: number; id?: string }> = ({ k, r = 700, id = "pair-glow" }) => k <= 0.01 ? null : (
  <g opacity={k}><defs><radialGradient id={id}><stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" /><stop offset="0.45" stopColor="#ffb84a" stopOpacity="0.28" /><stop offset="1" stopColor="#ffb84a" stopOpacity="0" /></radialGradient></defs><circle cy={-720} r={r} fill={`url(#${id})`} /></g>
);
const Flakes: React.FC<{ t: number; k: number }> = ({ t, k }) => k <= 0.01 ? null : (
  <g opacity={k}>{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(rnd(i) * 1160 + Math.sin(t * 1.3 + i) * 30) - 40} cy={((rnd(i + 50) + t * (0.09 + 0.07 * rnd(i + 9))) % 1) * 1500} r={5 + rnd(i + 20) * 8} fill="#fff" />)}</g>
);

/** The clock on the wall, going round while nobody speaks. */
const WallClock: React.FC<{ t: number; k: number; ice: number }> = ({ t, k, ice }) => k <= 0.01 ? null : (
  <g transform={`translate(540 640) scale(${k})`}>
    <circle r={150} fill="#fff1dc" stroke={INK} strokeWidth={14} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 -112 L 0 -130" stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
    <path d="M 0 0 L 0 -66" stroke={INK} strokeWidth={15} strokeLinecap="round" transform={`rotate(${t * 9 + 40})`} /><path d="M 0 0 L 0 -98" stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${t * 108})`} /><circle r={12} fill={RED} stroke={INK} strokeWidth={6} />
    {[-96, -56, -14, 30, 72].map((x, i) => <path key={x} d={`M ${x - 15} ${Math.sqrt(150 * 150 - x * x) - 6} l 15 ${ice * (56 + 40 * rnd(i))} l 15 ${-ice * (56 + 40 * rnd(i))} Z`} fill="#cfefff" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={Math.min(1, ice * 3)} />)}
  </g>
);

type Who = { face: FaceSpec; pose?: typeof POSES.hold; right?: React.ReactNode; left?: React.ReactNode };
/** The two of them on it: `far` 0 side by side, 1 at its two ends (the whole is drawn smaller, to hold it), `ice` how much
 * the silence has frozen, `lamp` the light between them. `view`: another shot of the same, [z, x] with x at the middle. */
const Two: React.FC<{ t: number; him: Who; her: Who; far?: number; ice?: number; lamp?: number; melt?: number; view?: [number, number]; between?: React.ReactNode }> = ({ t, him, her, far = 0, ice = 0, lamp, melt = 0, view, between }) => {
  const h = lerp(440, 720, far);
  const dx = lerp(210, 520, far);
  const [z, cx] = view ?? [lerp(1, 0.68, far), 0];
  const seat = (w: Who, look: Look, x: number) => <Hany x={x} y={-208 + 188 * 0.86} s={0.86} half shadow={false} pose={w.pose ?? POSES.stand} face={w.face} look={look} t={t + x} right={w.right} left={w.left} />;
  return (
    <g transform={`translate(${SOFA[0]} ${SOFA[1]}) scale(${z}) translate(${-cx} 0)`}>
      {lamp !== undefined ? <><Glow k={lamp} /><Lamp on={lamp} /></> : null}
      <Couch h={h} part="under" /><SnowOnBack h={h} k={ice} />
      {seat(him, KARIM, -dx)}{seat(her, MONA, dx)}
      <Couch h={h} part="over" /><Icicles h={h} k={ice} />
      <SeatedLegs x={-dx} y={0} look={KARIM} /><Skirt x={dx} y={0} />
      <Snowman k={Math.max(0, Math.min(1, (ice - 0.35) / 0.5))} melt={melt} />
      {between}
    </g>
  );
};
const FOLDED = P([-34, 112], [34, -112], [-8, 2], [8, -2], 0, 6);
const ASKS = P([-16, 10], [66, 60], [-8, 2], [8, -2], 6, 6);
const SULKS = P([-46, 126], [46, -126], [-8, 2], [8, -2], -5, -8);
const HOLDS = P([-40, 104], [40, -104], [-8, 2], [8, -2], 0, 4);
/** A glass of tea, held at (0, 0). */
const Tea: React.FC<{ t: number; hot?: number }> = ({ t, hot = 1 }) => (
  <g transform="translate(0 -40)">
    {hot > 0.02 ? [-9, 11].map((x, i) => <path key={x} d={`M ${x} -48 q ${9 * Math.sin(t * 3 + i * 2)} -18 0 -34 q ${-9 * Math.sin(t * 3 + i * 2)} -16 0 -28`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8 * hot} />) : null}
    <path d="M -28 -40 L 28 -40 L 22 34 L -22 34 Z" fill="#c4622a" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M -27 -40 L 27 -40 L 26 -22 L -26 -22 Z" fill="#fff" opacity={0.6} />
  </g>
);

// ------------------------------------------------------------------------------------------- « مراتك قالت «مفيش» » (30:21)

/** « مفيش. », and how many times she has said it. */
const Nothing: React.FC<{ x: number; y: number; k: number; to: Pt; n?: number; size?: number }> = ({ x, y, k, to, n, size = 92 }) => (
  <Pop x={x} y={y} k={k}>
    <Say x={x} y={y} text="مفيش." to={to} size={size} />
    {n ? <g transform={`translate(${x + size * 2.05} ${y - size * 0.86})`}><circle r={46} fill={RED} stroke={INK} strokeWidth={9} /><text y={20} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={56} fill="#fff">{n}</text></g> : null}
  </Pop>
);
/** What is « hidden » behind her: a safe, its chain, its dial. (0, 0): the middle of its foot. */
const Safe: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-216} y={-356} width={432} height={356} rx={26} fill="#5b6378" stroke={INK} strokeWidth={13} /><rect x={-176} y={-316} width={352} height={276} rx={16} fill="#7a849c" stroke={INK} strokeWidth={9} />
    <g transform={`translate(-58 -178) rotate(${Math.sin(t * 5) * 70})`}><circle r={70} fill="#dfe4ee" stroke={INK} strokeWidth={10} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 -52 L 0 -62" stroke={INK} strokeWidth={7} transform={`rotate(${i * 30})`} />)}<path d="M 0 0 L 0 -40" stroke={RED} strokeWidth={13} strokeLinecap="round" /></g>
    <path d="M 98 -230 L 98 -124" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M 98 -230 L 98 -124" stroke="#dfe4ee" strokeWidth={16} strokeLinecap="round" />
    <g transform="rotate(-7) translate(0 -36)"><rect x={-164} y={-50} width={328} height={84} rx={10} fill={YELLOW} stroke={INK} strokeWidth={9} /><text y={14} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={60} fill={INK} style={{ direction: "rtl" }}>سري جدًا!</text></g>
    {[-190, 190].map((x) => <rect key={x} x={x - 26} y={-4} width={52} height={20} rx={6} fill="#3a4152" stroke={INK} strokeWidth={8} />)}
  </g>
);
/** A T-shirt, a sock, a dress: what flies into the bag. */
const Cloth: React.FC<{ i: number }> = ({ i }) => {
  const c = ["#f2698f", "#18a999", "#ffd81f", "#ff7a2f", "#8fd3ff", "#cdb7ff", "#ffffff", "#8fe08a"][i % 8];
  return i % 3 === 2 ? <path d="M -20 -60 L 22 -60 L 24 10 L 62 34 Q 70 60 44 62 L -16 44 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    : <path d="M -34 -52 Q 0 -30 34 -52 L 84 -22 L 62 18 L 42 6 L 42 66 L -42 66 L -42 6 L -62 18 L -84 -22 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
};
/** The bag that packs itself: `shut` 0 to 1. (0, 0): the middle of its foot. */
const Suitcase: React.FC<{ shut: number; part: "lid" | "case" }> = ({ shut, part }) => part === "lid" ? (
  <g transform={`translate(0 -190) scale(1 ${lerp(1, -0.02, shut)})`}><path d="M -250 0 L -230 -230 Q -224 -262 -190 -262 L 190 -262 Q 224 -262 230 -230 L 250 0 Z" fill="#a5462f" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><path d="M -214 -12 L -198 -214 L 198 -214 L 214 -12 Z" fill="#f3d3a4" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
) : (
  <g>
    <rect x={-262} y={-200} width={524} height={200} rx={26} fill="#c8583a" stroke={INK} strokeWidth={13} /><path d="M -170 -196 L -170 -4 M 170 -196 L 170 -4" stroke="#8d3622" strokeWidth={24} />
    <path d="M -70 -200 Q -70 -250 0 -250 Q 70 -250 70 -200" stroke={INK} strokeWidth={28} fill="none" opacity={shut > 0.9 ? 1 : 0} /><path d="M -70 -200 Q -70 -250 0 -250 Q 70 -250 70 -200" stroke="#f0cf9a" strokeWidth={12} fill="none" opacity={shut > 0.9 ? 1 : 0} />
    {[-170, 170].map((x) => <rect key={x} x={x - 24} y={-206} width={48} height={42} rx={8} fill={YELLOW} stroke={INK} strokeWidth={8} />)}
  </g>
);
/** The plate of mahshi, its rolls standing; `bye`: each waves its handkerchief. (0, 0): the middle of the plate. */
const Mahshi: React.FC<{ t: number; bye?: boolean }> = ({ t, bye }) => (
  <g>
    <ellipse cy={18} rx={262} ry={58} fill="#fff" stroke={INK} strokeWidth={12} /><ellipse cy={8} rx={206} ry={36} fill="#dfe7f2" />
    {[-150, -76, 0, 76, 150].map((x, i) => (
      <g key={x} transform={`translate(${x} ${Math.abs(i - 2) * -4}) rotate(${(i - 2) * 5 + (bye ? Math.sin(t * 7 + i) * 5 : 0)})`}>
        {bye ? <g transform={`translate(${i % 2 ? 26 : -26} -96) rotate(${(i % 2 ? 1 : -1) * 24 + Math.sin(t * 10 + i * 1.3) * 26})`}><path d="M 0 0 L 0 -64" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d="M 0 -64 q 34 -26 66 -4 q -10 30 6 54 q -38 10 -72 -8 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g> : null}
        <rect x={-33} y={-142} width={66} height={152} rx={32} fill="#7da844" stroke={INK} strokeWidth={10} /><path d="M -20 -112 Q 4 -92 22 -114 M -22 -40 Q 2 -20 22 -42" stroke="#567a28" strokeWidth={7} fill="none" strokeLinecap="round" />
        {bye ? <><circle cx={-12} cy={-84} r={6} fill={INK} /><circle cx={12} cy={-84} r={6} fill={INK} /><path d="M -10 -60 Q 0 -70 10 -60" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /></> : null}
      </g>
    ))}
  </g>
);
/** Her day, in small pictures: 0 the rain, 1 the bus that leaves, 2 the broken heel, 3 the hour, 4 the glass that fell, 5 the
 * messages of work, 6 the tyre, 7 the shopping bag that tore. Each about 170 wide around (0, 0). */
const Day: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const s = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  switch (i % 8) {
    case 0: return <g>{[-44, -12, 20, 52].map((x, n) => <path key={x} d={`M ${x} ${22 + ((t * 90 + n * 17) % 44)} l -8 24`} stroke="#3b9be0" strokeWidth={9} strokeLinecap="round" />)}<path d="M -70 16 Q -98 -28 -52 -40 Q -36 -84 12 -66 Q 60 -78 66 -34 Q 98 -14 68 16 Z" fill="#aab4c4" {...s} /></g>;
    case 1: return <g transform={`translate(${Math.sin(t * 8) * 2} 0)`}><rect x={-84} y={-58} width={168} height={98} rx={16} fill="#e2563f" {...s} />{[-62, -14, 34].map((x) => <rect key={x} x={x} y={-42} width={36} height={34} rx={5} fill="#dff1ff" {...s} strokeWidth={6} />)}{[-44, 46].map((x) => <circle key={x} cx={x} cy={42} r={20} fill="#3a4152" {...s} />)}<path d="M -104 -20 l -30 0 M -104 10 l -44 0" {...s} fill="none" /></g>;
    case 2: return <g><path d="M -76 -34 Q -40 -26 -8 4 Q 30 36 78 30 Q 84 50 60 50 L -20 50 Q -44 20 -64 14 Z" fill={VEIL} {...s} /><path d="M -58 40 L -78 78 L -56 82 Z" fill={VEIL} {...s} /><path d="M -96 18 l -22 -12 M -92 44 l -28 6" stroke={RED} strokeWidth={9} strokeLinecap="round" /></g>;
    case 3: return <g><circle r={68} fill="#fff" {...s} strokeWidth={11} /><path d={`M 0 0 L ${Math.sin(t * 7) * 46} ${-Math.cos(t * 7) * 46}`} {...s} /><path d={`M 0 0 L ${Math.sin(t * 0.8) * 30} ${-Math.cos(t * 0.8) * 30}`} stroke={RED} strokeWidth={11} strokeLinecap="round" /></g>;
    case 4: return <g><path d="M -56 -52 L 50 -52 L 40 -6 L 18 -22 L 2 8 L -18 -16 L -46 6 Z" fill="#dff1ff" {...s} /><path d="M -60 52 l 34 -14 l 12 22 Z M 8 58 l 26 -30 l 22 30 Z" fill="#dff1ff" {...s} /><ellipse cx={2} cy={66} rx={82} ry={12} fill="#c4622a" opacity={0.7} /></g>;
    case 5: return <g><rect x={-46} y={-72} width={92} height={146} rx={16} fill="#22242c" {...s} /><rect x={-34} y={-58} width={68} height={112} rx={8} fill="#e9f2ff" /><circle cx={44} cy={-62} r={36} fill={RED} {...s} /><text x={44} y={-49} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={38} fill="#fff">99</text></g>;
    case 6: return <g><path d="M -76 8 Q -76 -66 0 -66 Q 76 -66 76 8 Q 72 58 40 58 L -40 58 Q -72 58 -76 8 Z" fill="#3a4152" {...s} /><ellipse cy={-6} rx={34} ry={36} fill="#cfd4de" {...s} /><path d="M 84 40 q 26 -8 40 6 M 82 54 q 24 6 34 20" {...s} fill="none" /></g>;
    default: return <g><path d="M -56 -34 L 56 -34 L 66 54 L 22 58 L 8 36 L -10 62 L -66 54 Z" fill="#f0cf9a" {...s} /><path d="M -28 -34 Q -26 -70 0 -70 Q 26 -70 28 -34" {...s} fill="none" />{[[-20, 78], [18, 84], [50, 76]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={15} fill={RED} {...s} strokeWidth={6} />)}</g>;
  }
};
const TITLE_2 = <SketchTitle x={540} y={420} lines={[{ text: "مراتك قالت", size: 108 }, { text: "«مفيش»؟!", band: true, size: 130 }]} />;
const LOW: FaceSpec = { eyes: "half", brows: "worried", mouth: "flat", look: [0.8, 0.3] };

const MAFISH: Record<string, Scene> = {
  hook: { set: "", still: 2.4, back: (_f, _u, t) => <Room t={t} bare />, draw: (u, t, at, cover) => {
    const wave = cover ? 0 : Math.sin(t * 7) * 12 * (at(1) < 0 ? 1 : 0.2);
    const said = at(1) > -0.05 || cover;
    return (
      <>
        <Push u={u} x={540} y={1100} still={cover}><Two t={t} him={{ face: said ? { ...FACES.shock, look: [0.8, 0] } : { eyes: "open", brows: "worried", mouth: "flat", look: [0.9, 0], open: at(0) > 0.9 && !cover ? 0.25 + 0.25 * Math.sin(t * 13) : 0 }, pose: P([-16, 10], [66 + wave, 60 + wave], [-8, 2], [8, -2], 6 + wave * 0.2, 6) }} her={{ face: { ...LOW, look: u > 0.8 && !said ? [0.95, -0.2] : LOW.look, open: said && at(1) < 0.8 && !cover ? 0.3 : 0 }, pose: FOLDED }} /></Push>
        {said ? <Marks x={330} y={856} r={186} n={4} from={-176} span={62} /> : null}
        <Nothing x={916} y={676} k={cover ? 1 : pop(at(1), 0)} to={[872, 768]} size={68} />
        {cover ? null : TITLE_2}
      </>
    );
  } },
  coach: coachScene("خبير «مفيش»!"),
  // One « nothing »: she must be hiding something. A safe falls in front of her.
  one: { set: "", still: 3, back: sun("#e3322f", "#f2524a"), draw: (u, t, at) => {
    const hides = at(2);
    const drop = ease(hides, -0.16, 0.06);
    const shake = hides > 0.05 && hides < 0.3 ? Math.sin(t * 90) * 9 : 0;
    return (
      <g transform={`translate(0 ${shake})`}>
        <Hany x={720} y={F + 40} s={0.88} pose={hides > 0 ? P([-60, -50], [60, 50], [-8, 2], [8, -2]) : HOLDS} face={hides > 0 ? { ...FACES.shock, look: [0, 0.8], sweat: 1 } : { ...FACES.calm, look: [-0.5, 0] }} look={MONA} t={t} front={<><Dress />{hides > 0 ? null : <g transform="translate(0 -250)"><Tea t={t} /></g>}</>} />
        <Hany x={196} y={F + 40} s={0.8} pose={P([-30, -60], [80, 18], [-10, 4], [12, -4], 6, 2)} face={{ ...SLY, look: [0.7, 0] }} look={COACH} t={t} front={LAPELS} right={<Match t={t} r={36} s={0.9} />} />
        <Nothing x={700} y={520} k={pop(u, u - at(1)) * (1 - ease(hides, -0.12, 0))} to={[720, 760]} n={1} />
        {drop > 0 ? <g transform={`translate(720 ${lerp(-300, F + 30, drop)})`}><Safe t={t} /></g> : null}
        {hides > 0.05 && hides < 0.5 ? <Marks x={720} y={1240} r={250} n={7} from={-190} span={200} /> : null}
        <Slogan k={pop(u, u - hides)} lines={[{ text: "مخبية", size: 146 }, { text: "حاجة!", band: true, size: 146 }]} />
      </g>
    );
  } },
  // Two: her bag packs itself, while she folds the washing.
  two: { set: "", still: 2.6, back: sun("#6a2bc4", "#8145dc"), draw: (u, t, at) => {
    const bag = at(1);
    const shut = ease(bag, 0.62, 0.74);
    return (
      <>
        <Nothing x={330} y={500} k={pop(u, 0.02) * (1 - ease(bag, -0.12, 0))} to={[760, 830]} n={1} size={80} /><Nothing x={740} y={600} k={pop(u, 0.3) * (1 - ease(bag, -0.12, 0))} to={[800, 830]} n={2} size={88} />
        <Hany x={850} y={F + 40} s={0.82} pose={HOLDS} face={{ eyes: "open", brows: "one", mouth: "flat", look: [-0.9, 0.3] }} look={MONA} t={t} front={<><Dress /><g transform="translate(0 -230) scale(0.9)"><Cloth i={4} /></g></>} />
        <g transform={`translate(360 ${F + 40 + (shut >= 1 && bag < 1 ? Math.sin(t * 80) * 6 : 0)})`}>
          <Suitcase shut={shut} part="lid" />
          {shut < 1 ? Array.from({ length: 9 }, (_, i) => {
            const q = Math.max(0, Math.min(1, (u - 0.25 - i * 0.24) / 0.62));
            return q <= 0 || q >= 1 ? null : <g key={i} transform={`translate(${lerp(i % 2 ? 640 : -440, -60 + 60 * (i % 3), q)} ${lerp(-560, -190, q) - Math.sin(q * Math.PI) * 220}) rotate(${q * 300 * (i % 2 ? -1 : 1)}) scale(0.9)`}><Cloth i={i} /></g>;
          }) : <g transform="translate(236 -190) rotate(70) scale(0.62)"><Cloth i={1} /></g>}
          <Suitcase shut={shut} part="case" />
        </g>
        <Slogan k={pop(u, u - bag)} y={440} lines={[{ text: "بتحضّر", size: 140 }, { text: "شنطتها!", band: true, size: 146 }]} />
      </>
    );
  } },
  // « Nothing », and a smile: her face alone, too calm; then the sirens.
  smile: { set: "", still: 1.3, back: (_f, _u, t, at) => at(2) > -0.06 ? <Sun a={t % 0.4 < 0.2 ? "#d5162b" : "#1f3fd0"} b={t % 0.4 < 0.2 ? "#f0304a" : "#3a5cf0"} t={t * 3} /> : <Sun a="#1a0e2e" b="#24143f" t={t} />, draw: (u, t, at) => {
    const [grin, run] = [at(1), at(2)];
    if (run > -0.06) {
      const s = Math.sin(t * 19);
      const x = lerp(330, 640, ease(run, 0, 1.1));
      return (
        <>
          {[250, 830].map((sx, i) => <g key={sx} transform={`translate(${sx} 1010)`}>{[-1, 1].map((q) => <path key={q} d={`M 0 0 L ${q * 900} ${-150 - 90 * Math.sin(t * 12 + i)} L ${q * 900} ${150 - 90 * Math.sin(t * 12 + i)} Z`} fill="#fff" opacity={0.2} />)}</g>)}
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={x - 170 - i * 70 - ((t * 260) % 70)} cy={F + 24 - i * 8} r={44 - i * 8} fill="#fff" stroke={INK} strokeWidth={8} opacity={0.9 - i * 0.2} />)}
          <Hany x={x} y={F + 40 - Math.abs(s) * 26} s={0.95} pose={P([-70 * s - 20, -80], [70 * s + 20, 80], [62 * s, -40 + 30 * s], [-62 * s, -40 - 30 * s], 20, -8)} face={{ ...FACES.panic, look: [0.6, 0] }} look={KARIM} t={t} shadow={false} />
          <Slogan k={pop(run, -0.06, 0.3)} y={560} size={260} lines={[{ text: "اجري!", band: true, size: 260 }]} />
        </>
      );
    }
    return (
      <>
        <circle cx={540} cy={1010} r={520} fill="#ff5a4a" opacity={0.16 + 0.05 * Math.sin(t * 5)} />
        <g transform={`translate(540 ${1000}) scale(${lerp(1.75, 2.15, ease(u, 0, 1.6))})`}>
          <BigHead face={grin > -0.05 ? { eyes: "happy", brows: "none", mouth: "smile" } : { eyes: "open", brows: "none", mouth: "flat" }} hair="none" t={t} under={MONA.under} over={MONA.over} />
        </g>
        <Nothing x={800} y={500} k={pop(u, 0.02) * (1 - ease(grin, -0.1, 0))} to={[660, 760]} n={3} />
        <Slogan k={pop(u, u - grin)} y={500} lines={[{ text: "وابتسمت؟!", band: true, size: 136 }]} />
      </>
    );
  } },
  // Last night's dinner, then what he makes of it: the plate leaves like a train.
  mahshi: { set: "", still: 4, back: (_f, _u, t, at) => at(2) > -0.1 ? <Sun a="#173a4a" b="#1e4a5e" t={t} /> : <Sun a="#ffc42e" b="#ffd662" t={t} />, draw: (u, t, at) => {
    const [made, bye] = [at(1), at(2)];
    if (bye > -0.1) {
      const go = 540 + 90 * Math.max(0, bye) * Math.max(0, bye);
      return (
        <>
          <path d="M -40 1130 L 1120 1130" stroke={INK} strokeWidth={20} />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 86 - 30} y={1130} width={38} height={36} fill="#8a5a3c" stroke={INK} strokeWidth={6} />)}
          {[0, 1, 2, 3].map((i) => { const q = (t * 0.9 + i / 4) % 1; return <circle key={i} cx={go - 236 - q * 260} cy={820 - q * 190} r={26 + q * 60} fill="#fff" stroke={INK} strokeWidth={7} opacity={1 - q} />; })}
          <g transform={`translate(${go} ${1010 + Math.sin(t * 16) * 3})`}>
            <rect x={-262} y={-176} width={52} height={120} rx={10} fill="#3a4152" stroke={INK} strokeWidth={9} /><rect x={-274} y={-196} width={76} height={34} rx={8} fill={RED} stroke={INK} strokeWidth={9} />
            <Mahshi t={t} bye />
            {[-170, 0, 170].map((x) => <g key={x} transform={`translate(${x} 84) rotate(${t * 200})`}><circle r={40} fill="#cfd4de" stroke={INK} strokeWidth={11} /><path d="M -34 0 L 34 0 M 0 -34 L 0 34" stroke={INK} strokeWidth={8} /></g>)}
          </g>
          <Hany x={250} y={F + 210} s={0.86} half shadow={false} pose={P([-30, -60], [118 + Math.sin(t * 9) * 14, 34], [-8, 2], [8, -2], 0, 4)} face={{ ...FACES.sad, look: [0.8, -0.4], sweat: 2 }} look={KARIM} t={t}
            right={<path d="M 0 0 q 34 -56 78 -40 q -8 34 12 58 q -48 14 -90 -18 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />} />
          <Slogan k={pop(bye, -0.02)} y={480} lines={[{ text: "محشي", size: 146 }, { text: "الوداع!", band: true, size: 146 }]} />
        </>
      );
    }
    const slide = ease(made, -0.15, 0.3);      // she comes in with it
    const plate = ease(u, 0.25, 0.7);
    return (
      <>
        <Thought x={600} y={740} k={pop(u, 0.12)} to={[300, 980]}>{null}</Thought>
        <Pop x={600} y={740} k={pop(u, 0.16)}>
          <ellipse cx={600} cy={730} rx={400} ry={300} fill="#fff" stroke={INK} strokeWidth={11} />
          <clipPath id="pair-memory"><ellipse cx={600} cy={730} rx={388} ry={288} /></clipPath>
          <g clipPath="url(#pair-memory)">
            <rect x={200} y={410} width={800} height={640} fill="#ffe9c2" />
            <g transform={`translate(${lerp(560, 0, slide)} 0)`}><Hany x={740} y={1210} s={0.96} half shadow={false} pose={P([-62, -30], [40, -100], [-8, 2], [8, -2])} face={FACES.joy} look={MONA} t={t} /></g>
            <g transform={`translate(${lerp(lerp(1100, 610, plate), 520, slide)} 930) scale(0.86)`}>
              {[-70, 0, 70].map((x, i) => <path key={x} d={`M ${x} -168 q ${16 * Math.sin(t * 3 + i)} -30 0 -56 q ${-16 * Math.sin(t * 3 + i)} -26 0 -48`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />)}
              <Mahshi t={t} />
            </g>
          </g>
        </Pop>
        <Hany x={230} y={F + 40} s={0.8} pose={P([-20, 10], [40, 132], [-8, 2], [8, -2], 0, -6)} face={{ eyes: "squint", brows: "one", mouth: "flat", look: [0.6, -0.8] }} look={KARIM} t={t} />
      </>
    );
  } },
  // « Play it cool »: dark glasses for him, and the match under the sofa.
  advice: { set: "", still: 3, back: sun("#ff7a1f", "#ff9440"), draw: (u, t, at) => {
    const [cool, never] = [at(1), at(2)];
    const lit = ease(never, 0, 0.9);
    return (
      <>
        <g transform={`translate(${760} ${F + 30}) scale(0.72)`}><Couch h={330} part="under" /><Couch h={330} part="over" /></g>
        {[[540, 0.7], [610, 1], [690, 0.8]].map(([x, s], i) => <Flame key={x} x={x} y={F + 26} s={lit * s * 0.9} t={t} i={i} />)}
        <Hany x={790} y={F - 122 + 188 * 0.8} s={0.8} half shadow={false} pose={cool > 0 ? SULKS : P([-20, 10], [40, 132], [-8, 2], [8, -2], -4, -4)} face={cool > 0 ? { eyes: "shades", brows: "none", mouth: "flat" } : { ...FACES.scared, look: [-0.8, 0] }} look={KARIM} t={t} />
        <g transform={`translate(${790} ${F + 30}) scale(0.94)`}><SeatedLegs x={0} y={0} look={KARIM} /></g>
        <Hany x={230} y={F + 40} s={0.9} pose={{ ...P([-46, -90], [lerp(64, 62, lit), lerp(50, 4, lit)], [-10, 4], [14, -4]), lean: 9, head: 6 }} face={{ ...SLY, look: [0.8, 0], open: 0.25 + 0.25 * Math.abs(Math.sin(t * 9)) }} look={COACH} t={t} front={LAPELS} right={<Match t={t} r={lerp(6, 84, lit)} />} />
        <Slogan k={pop(u, u - cool) * (1 - ease(never, -0.1, 0))} y={520} lines={[{ text: "اتقل!", band: true, size: 170 }]} />
        <Pop x={540} y={520} k={pop(u, u - never)}>
          <Say x={540} y={520} text="مالك؟" to={[700, 760]} size={130} />
          <path d={`M 330 640 L ${lerp(330, 750, ease(never, 0.1, 0.25))} ${lerp(640, 400, ease(never, 0.1, 0.25))}`} stroke={INK} strokeWidth={46} strokeLinecap="round" /><path d={`M 330 640 L ${lerp(330, 750, ease(never, 0.1, 0.25))} ${lerp(640, 400, ease(never, 0.1, 0.25))}`} stroke={RED} strokeWidth={26} strokeLinecap="round" />
        </Pop>
      </>
    );
  } },
  // The advice at work: nobody speaks, the sofa gets longer, it freezes.
  sofa: { set: "", still: 2, back: (_f, u, t) => <><Room t={t} bare /><rect x={-60} y={-60} width={1200} height={2040} fill="#8fd0ff" opacity={0.42 * ease(u, 0.4, 1.8)} /></>, draw: (u, t) => {
    const far = ease(u, 0.25, 1.35);
    return (
      <>
        <Two t={t} far={far} ice={ease(u, 0.7, 1.7)} him={{ face: { eyes: "shades", brows: "none", mouth: u > 1.5 ? "wobble" : "flat" }, pose: SULKS }} her={{ face: { ...LOW, look: [u > 1.2 ? -0.9 : 0.6, 0.4] }, pose: FOLDED }} />
        <WallClock t={u * 9} k={ease(u, 0.5, 0.9)} ice={ease(u, 1, 1.7)} /><Flakes t={t} k={ease(u, 0.6, 1.4)} />
      </>
    );
  } },
  // Her side: what the day was, and the one thing she waits for.
  truth: { set: "", still: 2.6, back: (_f, _u, t) => <Room t={t} bare night={0.7} />, draw: (u, t, at) => {
    const waits = at(2);
    const now = waits > -0.1;
    return (
      <>
        <Two t={t} far={1} ice={0.9} view={[1, 330]} him={{ face: FACES.calm }} her={{ face: now ? { ...FACES.plead, sweat: 0, mouth: "flat", look: [-1, -0.1] } : { ...FACES.sad, look: [-0.3, -0.7] }, pose: FOLDED }} />
        {now ? (
          <>
            <Thought x={390} y={560} k={pop(waits, -0.08)} to={[600, 800]}>{null}</Thought>
            <Pop x={390} y={560} k={pop(waits, 0)}><text x={390} y={608} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={150} fill={INK} style={{ direction: "rtl" }}>مالك؟</text></Pop>
          </>
        ) : (
          <>
            <Thought x={390} y={560} k={pop(u, 0.1)} to={[600, 800]}>{null}</Thought>
            {[[270, 510, 0], [500, 510, 1], [390, 650, 2]].map(([x, y, i]) => <Pop key={i} x={x} y={y} k={pop(u, 0.3 + i * 0.32)}><g transform={`translate(${x} ${y}) scale(0.92)`}><Day i={i} t={t} /></g></Pop>)}
          </>
        )}
      </>
    );
  } },
  turn: { set: "", back: (_f, u, t) => <Room t={t} bare night={ease(u, 0, 0.8)} />, draw: (_u, t) => (
    <Two t={t} far={1} ice={0.9} lamp={0} him={{ face: { ...FACES.guilty, sweat: 0, look: [0.3, 0.8] }, pose: FOLDED }} her={{ face: { ...FACES.sad, look: [-0.3, 0.8] }, pose: FOLDED }} />
  ) },
  // While the verse is recited the sofa gets short again and the ice goes; then a glass of tea, given without a word.
  warm: { set: "", still: 30, back: (_f, u, t) => <Room t={t} bare night={1 - 0.75 * ease(u, 3, 26)} />, draw: (u, t, at) => {
    const k = ease(u, 3, 24);
    const gives = ease(at(1), -0.2, 0.5);
    const near = at(0) > -0.6;
    return (
      <Two t={t} far={1 - k} ice={0.9 * (1 - ease(u, 2, 18))} melt={ease(u, 2, 12)} lamp={ease(u, 4, 25)}
        him={{ face: near ? { ...FACES.calm, look: [0.9, 0] } : { ...FACES.guilty, sweat: 0, look: [lerp(0.3, 0.9, k), 0.5] }, pose: near ? P([-18, 14], [lerp(20, 78, gives), lerp(100, 6, gives)], [-8, 2], [8, -2], 2 * gives, 2) : FOLDED, right: near ? <Tea t={t} /> : undefined }}
        her={{ face: at(1) > 0.2 ? { eyes: "happy", brows: "none", mouth: "smile" } : near ? { ...FACES.calm, look: [-0.9, 0.2] } : { ...FACES.sad, look: [lerp(-0.3, -0.9, k), 0.6] }, pose: near ? P([lerp(-34, -70, gives), lerp(112, -30, gives)], [34, -112], [-8, 2], [8, -2], 0, 2) : FOLDED }} />
    );
  } },
  // He asks once more. She looks at him.
  again: { set: "", still: 2.6, back: (_f, _u, t) => <Room t={t} bare night={0.15} />, draw: (u, t, at) => {
    const q = at(1);
    return (
      <>
        <Two t={t} lamp={1} him={{ face: { eyes: "open", brows: "worried", mouth: "smile", look: [0.9, 0], open: q > 0 && q < 0.45 ? 0.45 : 0 }, pose: ASKS }} her={{ face: q > 0.35 ? { ...FACES.plead, eyes: "bulge", sweat: 0, mouth: "wobble", look: [-0.7, 0] } : { ...LOW, look: [-0.4, 0.4] }, pose: HOLDS, right: undefined }} />
        <Pop x={330} y={560} k={pop(u, u - q)}><Say x={330} y={560} text="مالك؟" to={[330, 760]} size={130} /></Pop>
      </>
    );
  } },
  // And she tells him: her balloon fills the frame, the hours go by, the tea goes cold, he is still listening.
  talks: { set: "", still: 2.2, back: (_f, u, t) => <Room t={t} bare night={0.15 + 0.5 * Math.abs(Math.sin(u * 2.2)) * ease(u, 0.8, 1.1)} />, draw: (u, t) => {
    const k = ease(u, 0.05, 0.9);
    const [bw, bh] = [lerp(200, 980, k), lerp(110, 392, k)];
    const [bx, by] = [lerp(760, 540, k), lerp(620, 508, k)];
    const chat = 0.2 + 0.5 * Math.abs(Math.sin(t * 13));
    return (
      <>
        <Two t={t} lamp={undefined} him={{ face: { ...FACES.calm, look: [0.9, 0] }, pose: P([-18, 14], [20, 104], [-8, 2], [8, -2], 3, 8 + Math.sin(t * 5) * 3), right: <Tea t={t} hot={1 - ease(u, 0.8, 1.8)} /> }} her={{ face: { eyes: "open", brows: "up", mouth: "grin", look: [-0.7, 0], open: chat }, pose: P([-60 + Math.sin(t * 9) * 26, -60], [60 + Math.cos(t * 8) * 26, 60], [-8, 2], [8, -2]) }} />
        <path d={`M ${bx + 150 * k} ${by + bh / 2 - 10} L 770 ${by + bh / 2 + 130} L ${bx + 150 * k + 90} ${by + bh / 2 - 10} Z`} fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <rect x={bx - bw / 2} y={by - bh / 2} width={bw} height={bh} rx={70} fill="#fff" stroke={INK} strokeWidth={12} />
        <rect x={bx + 150 * k + 6} y={by + bh / 2 - 18} width={78} height={14} fill="#fff" />
        {Array.from({ length: 8 }, (_, i) => { const [x, y] = [190 + (i % 4) * 234, 412 + Math.floor(i / 4) * 188]; return <Pop key={i} x={x} y={y} k={pop(u, 0.45 + i * 0.17, 0.3)} r={[-5, 4, -3, 6][i % 4]}><g transform={`translate(${x} ${y}) scale(0.94)`}><Day i={i} t={t} /></g></Pop>; })}
      </>
    );
  } },
  share: { set: "", still: 1.5, back: (_f, _u, t) => <Room t={t} bare />, draw: (_u, t, at) => (
    <Two t={t} lamp={1} him={{ face: { ...FACES.joy, eyes: at(1) > 0 ? "happy" : "open" }, pose: P([-18, 14], [22, 100], [-8, 2], [8, -2], 3, 4), right: <Tea t={t} hot={0} /> }} her={{ face: { ...FACES.joy, eyes: "open", brows: "none" }, pose: P([-26, 120], [22, -100], [-8, 2], [8, -2], -3, -4) }} />
  ) },
};

// --------------------------------------------------------------------------------------------- « ناقص ملح » (Bukhari 5409, 25:74)

/** A slow push towards what matters, from the first frame. */
const Push: React.FC<{ u: number; x: number; y: number; k?: number; still?: boolean; children: React.ReactNode }> = ({ u, x, y, k = 0.022, still, children }) => <g transform={still ? undefined : `translate(${x} ${y}) scale(${1 + k * Math.min(4, u)}) translate(${-x} ${-y})`}>{children}</g>;
/** What is on the plate: her dish, whole. In the plate's own measures. */
const Dish: React.FC = () => (
  <g>
    <path d="M -104 -8 Q -84 -62 -10 -64 Q 82 -62 104 -8 Q 0 26 -104 -8 Z" fill="#7da844" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-56, -8, 42].map((x, i) => <rect key={x} x={x - 22} y={-54 + (i % 2) * 10} width={48} height={26} rx={13} fill="#5f8a30" stroke={INK} strokeWidth={6} transform={`rotate(${-12 + i * 12} ${x} -40)`} />)}
  </g>
);
const Steam: React.FC<{ t: number; dark?: boolean }> = ({ t, dark }) => <>{[-40, 6, 50].map((x, i) => <path key={x} d={`M ${x} -62 q ${18 * Math.sin(t * 2 + i)} -34 0 -66 q ${-18 * Math.sin(t * 2 + i)} -30 0 -58`} stroke={dark ? "#4a4650" : "#fff"} strokeWidth={dark ? 15 : 9} fill="none" strokeLinecap="round" opacity={0.8} />)}</>;
const Plate: React.FC<{ children?: React.ReactNode }> = ({ children }) => <g><ellipse rx={176} ry={52} fill="#fff" stroke={INK} strokeWidth={10} /><ellipse cy={-8} rx={122} ry={34} fill="#dfe7f2" />{children}</g>;
const Cellar: React.FC = () => (
  <g>
    <path d="M -40 20 L -30 -64 L 30 -64 L 40 20 Q 0 34 -40 20 Z" fill="#dff1ff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -34 -64 Q -30 -104 0 -104 Q 30 -104 34 -64 Z" fill="#aab4c4" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {[-12, 0, 12].map((x) => <circle key={x} cx={x} cy={-84} r={4} fill={INK} />)}
  </g>
);
const Water: React.FC = () => <g><path d="M -36 24 L -44 -84 L 44 -84 L 36 24 Q 0 36 -36 24 Z" fill="#eaf7ff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -34 20 L -39 -46 Q 0 -34 39 -46 L 34 20 Q 0 30 -34 20 Z" fill="#8fd3ff" /></g>;
/** A mountain of salt, h high, on the plate; its shade on the right. */
const Salt: React.FC<{ h: number }> = ({ h }) => h <= 26 ? null : (() => {
  const w = Math.min(290, 40 + h * 0.9);
  return (
    <g>
      <path d={`M ${-w} 6 Q ${-w * 0.62} ${-h * 0.2} ${-w * 0.34} ${-h * 0.66} Q ${-w * 0.12} ${-h * 1.04} ${w * 0.04} ${-h} Q ${w * 0.2} ${-h * 0.96} ${w * 0.36} ${-h * 0.6} Q ${w * 0.66} ${-h * 0.16} ${w} 6 Q 0 34 ${-w} 6 Z`} fill="#fff" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
      <path d={`M ${w * 0.1} ${-h * 0.88} Q ${w * 0.26} ${-h * 0.72} ${w * 0.34} ${-h * 0.5} Q ${w * 0.6} ${-h * 0.14} ${w * 0.84} 2 Q ${w * 0.4} 14 ${w * 0.1} 14 Q ${w * 0.34} ${-h * 0.36} ${w * 0.1} ${-h * 0.88} Z`} fill="#d5e4f5" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * w * 1.1} cy={-h * 0.36 * rnd(i + 7) - 4} r={5} fill="#b9cde4" />)}
    </g>
  );
})();
/** Their dinner table, its top at y; `plate` its plate and what is on it, `right` what stands beside it. */
const Table: React.FC<{ t: number; y?: number; plate?: React.ReactNode; right?: React.ReactNode }> = ({ t, y = 1236, plate, right }) => (
  <g>
    <path d={`M 60 ${y} L 1020 ${y} L 1066 ${y + 150} L 14 ${y + 150} Z`} fill="#fff1dc" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><path d={`M 14 ${y + 150} L 1066 ${y + 150} L 1066 ${y + 196} L 14 ${y + 196} Z`} fill="#e2563f" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <g transform={`translate(360 ${y + 66})`}>{plate ?? <><Steam t={t} /><Plate><Dish /></Plate></>}</g>
    <g transform={`translate(640 ${y + 58})`}>{right ?? <Cellar />}</g>
  </g>
);
type Eats = { face: FaceSpec; pose?: typeof POSES.hold; look?: Look; right?: React.ReactNode; left?: React.ReactNode; front?: React.ReactNode };
/** The two of them behind it. */
const Dinner: React.FC<{ t: number; him: Eats; her: Eats; plate?: React.ReactNode; right?: React.ReactNode; over?: React.ReactNode }> = ({ t, him, her, plate, right, over }) => (
  <>
    <Hany x={320} y={1420} s={0.94} half shadow={false} pose={him.pose ?? RESTS} face={him.face} look={him.look ?? KARIM} t={t} right={him.right} left={him.left} front={him.front} />
    <Hany x={800} y={1420} s={0.94} half shadow={false} pose={her.pose ?? RESTS} face={her.face} look={her.look ?? MONA} t={t + 3} right={her.right} left={her.left} front={her.front} />
    <Table t={t} plate={plate} right={right} />{over}
  </>
);
const RESTS = P([-34, 40], [34, -40], [0, 0], [0, 0], 0, 4);
/** The lamp over the table; `on`: how much it lights. */
const Pendant: React.FC<{ on: number }> = ({ on }) => (
  <g>
    <g transform="translate(560 1340)"><Glow k={on} r={760} id="dinner-glow" /></g>
    <path d="M 560 -20 L 560 470" stroke={INK} strokeWidth={12} /><path d="M 500 470 L 620 470 L 700 590 L 420 590 Z" fill="#6d6f86" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 500 470 L 620 470 L 700 590 L 420 590 Z" fill="#ffe28a" stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={on} />
  </g>
);
/** A lemon, 1 = 330 wide. */
const Lemon: React.FC<{ s?: number; cut?: boolean }> = ({ s = 1, cut }) => (
  <g transform={`scale(${s})`}>
    <path d="M -190 0 Q -170 -26 -140 -40 Q -80 -124 20 -122 Q 112 -116 146 -40 Q 176 -28 192 0 Q 176 28 146 40 Q 108 122 10 122 Q -84 122 -140 40 Q -170 26 -190 0 Z" fill="#ffe23b" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
    {cut ? <><circle r={92} fill="#fffbe0" stroke={INK} strokeWidth={8} />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M 0 -10 L 22 -74 Q 0 -86 -22 -74 Z" fill="#ffd21f" transform={`rotate(${i * 45})`} />)}</> : <path d="M -84 -54 Q -40 -92 22 -92" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8} />}
  </g>
);
/** The wedding cake, five tiers; (0, 0): the middle of its foot. */
const Cake: React.FC = () => (
  <g>
    {[[330, 120], [264, 112], [200, 104], [140, 96], [84, 84]].map(([w, h], i, a) => {
      const y = -a.slice(0, i).reduce((n, q) => n + q[1], 0);
      return (
        <g key={i}>
          <rect x={-w} y={y - h} width={2 * w} height={h} rx={18} fill={i % 2 ? "#ffd9e4" : "#fff"} stroke={INK} strokeWidth={11} />
          <path d={`M ${-w + 6} ${y - h + 20} ${Array.from({ length: Math.round(w / 32) }, () => `q ${w / Math.round(w / 32) - 0.2} 46 ${(2 * w - 12) / Math.round(w / 32)} 0`).join(" ")}`} stroke="#f2698f" strokeWidth={10} fill="none" strokeLinecap="round" />
          {Array.from({ length: Math.round(w / 55) }, (_, n, c = Math.round(w / 55)) => <circle key={n} cx={-w + (2 * w * (n + 0.5)) / c} cy={y - 22} r={11} fill={RED} stroke={INK} strokeWidth={5} />)}
        </g>
      );
    })}
    <path d="M 0 -528 C -60 -576 -46 -620 -18 -620 Q 0 -618 0 -596 Q 0 -618 18 -620 C 46 -620 60 -576 0 -528 Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
  </g>
);
/** The one slice he took. */
const CakeSlice: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -92 -20 L 62 -66 L 96 -30 L 96 48 L -92 48 Z" fill="#ffdf8a" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M -92 -20 L 96 -30 L 96 -6 L -92 6 Z" fill="#ffd9e4" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M -88 28 L 94 24" stroke="#f2698f" strokeWidth={10} />
    <circle cx={46} cy={-62} r={19} fill={RED} stroke={INK} strokeWidth={8} />
  </g>
);
const Bow = <g transform="translate(0 -392)"><path d="M 0 0 L -46 -26 L -46 26 Z M 0 0 L 46 -26 L 46 26 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" /><circle r={12} fill={RED} stroke={INK} strokeWidth={7} /></g>;
const GROOM: Look = { ...KARIM, shirt: "#23263a", shorts: "#23263a", shoes: "#111" };
const BRIDE: Look = { ...MONA, shirt: "#ffffff", shorts: "#ffffff", shoes: "#ffffff" };
/** The sack of salt; (0, 0): the middle of its foot. */
const Sack: React.FC = () => (
  <g>
    <path d="M -150 0 Q -186 -150 -128 -300 Q -150 -340 -118 -352 L 118 -352 Q 150 -340 128 -300 Q 186 -150 150 0 Q 0 26 -150 0 Z" fill="#f3e3c3" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><path d="M -126 -302 Q 0 -274 126 -302" stroke="#c9a868" strokeWidth={14} fill="none" />
    <text y={-106} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={130} fill="#2f6fd0" stroke="#fff" strokeWidth={10} style={{ direction: "rtl", paintOrder: "stroke" }}>ملح</text>
    <text y={-40} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={48} fill={INK} style={{ direction: "ltr" }}>50 kg</text>
  </g>
);
const Spoon: React.FC<{ full?: React.ReactNode; r?: number }> = ({ full, r = 0 }) => <g transform={`rotate(${r})`}><path d="M 0 10 L 0 -86" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M 0 10 L 0 -86" stroke="#dfe4ee" strokeWidth={8} strokeLinecap="round" /><ellipse cy={-112} rx={27} ry={36} fill="#dfe4ee" stroke={INK} strokeWidth={8} />{full}</g>;
/** What he cooks: a stone. */
const Burnt: React.FC = () => <g><path d="M -108 -6 Q -112 -72 -44 -84 Q 20 -104 74 -70 Q 118 -48 106 -6 Q 0 26 -108 -6 Z" fill="#2b2730" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -62 -52 l 20 16 l -8 18 M 22 -68 l -8 22 l 20 14" stroke="#ff7a2f" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
/** كريم in the kitchen: an apron, a cook's hat. */
const APRON = <g><path d="M -40 -384 L 40 -384 L 48 -300 L 74 -288 L 82 -150 L -82 -150 L -74 -288 L -48 -300 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M 0 -248 C -46 -286 -32 -316 -12 -314 Q 0 -312 0 -298 Q 0 -312 12 -314 C 32 -316 46 -286 0 -248 Z" fill={RED} /></g>;
const COOK: Look = { ...KARIM, over: <g>{KARIM.over}<path d="M -104 -168 L -112 -238 Q -186 -262 -158 -330 Q -128 -382 -66 -356 Q 0 -414 66 -356 Q 128 -382 158 -330 Q 186 -262 112 -238 L 104 -168 Q 0 -196 -104 -168 Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M -106 -200 Q 0 -230 106 -200" stroke="#cfd4de" strokeWidth={9} fill="none" /></g> };
const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
const greener = (k: number): Look => ({ ...KARIM, headSkin: `#${hex(lerp(255, 176, k))}${hex(lerp(255, 220, k))}${hex(lerp(255, 128, k))}` });
/** Two streams of tears under his eyes. */
const Tears: React.FC<{ x: number; y: number; t: number; k: number }> = ({ x, y, t, k }) => k <= 0.02 ? null : (
  <g transform={`translate(${x} ${y})`} opacity={k}>{[-1, 1].map((q) => <g key={q}><path d={`M ${q * 44} 0 q ${q * 10} 40 ${q * 12} 84`} stroke="#5cc3f5" strokeWidth={20} fill="none" strokeLinecap="round" /><circle cx={q * 58} cy={84 + ((t * 190 + (q + 1) * 40) % 130)} r={12} fill="#5cc3f5" stroke={INK} strokeWidth={5} /></g>)}</g>
);

const MALH: Record<string, Scene> = {
  hook: { set: "", still: 3, back: (_f, _u, t) => <Room t={t} bare />, draw: (u, t, at, cover) => (
    <>
      <Push u={u} x={540} y={1240} still={cover}><Dinner t={t} him={{ face: { eyes: "half", brows: "one", mouth: "flat", look: [0.3, 0.6], open: cover || at(1) > -0.1 ? 0 : 0.35 * Math.abs(Math.sin(t * 8)) }, pose: P([-30, 60], [58, 96 + (cover || at(1) > 0 ? 0 : 14 * Math.sin(t * 8))], [0, 0], [0, 0], 0, 4 + (cover || at(1) > 0 ? 0 : 3 * Math.sin(t * 8))), right: <Spoon r={-30} /> }} her={{ face: { ...FACES.shock, look: [-0.8, 0] }, pose: P([-120, -110], [120, 110], [0, 0], [0, 0], cover ? 0 : 2.5 * Math.sin(t * 9), -2) }} /></Push>
      {at(1) > -0.1 || cover ? <Marks x={320} y={900} r={214} n={5} from={-176} span={76} /> : null}
      {cover ? null : <SketchTitle x={540} y={430} lines={[{ text: "الأكل", size: 120 }, { text: "ناقص ملح؟!", band: true, size: 130 }]} />}
    </>
  ) },
  coach: coachScene("خبير ملح وعلاقات!", 78),
  // « Needs salt? » : she is only second on the podium.
  one: { set: "", still: 2.6, back: sun("#e3322f", "#f2524a"), draw: (u, t, at) => {
    const v = at(2);
    const up = ease(v, -0.12, 0.12);
    return (
      <>
        {up > 0 ? (
          <g transform={`translate(0 ${lerp(520, 0, up)})`}>
            {([[250, 330, 1, YELLOW], [520, 190, 2, "#cfd4de"]] as const).map(([x, h, n, c]) => (
              <g key={n}>
                <rect x={x - 134} y={F + 40 - h} width={268} height={h} rx={12} fill={c} stroke={INK} strokeWidth={12} /><text x={x} y={F + 40 - h / 2 + 46} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={130} fill={INK}>{n}</text>
                <g transform={`translate(${x} ${F + 10 - h}) scale(0.74)`}><Steam t={t + n} /><Plate><Dish /></Plate></g>
              </g>
            ))}
            <g transform={`translate(250 ${F - 440 + Math.sin(t * 6) * 6}) rotate(${Math.sin(t * 4) * 5})`}><path d="M -74 40 L -92 -44 L -40 -6 L 0 -70 L 40 -6 L 92 -44 L 74 40 Z" fill={YELLOW} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><circle cy={14} r={12} fill={RED} stroke={INK} strokeWidth={6} /></g>
            <Marks x={250} y={F - 420} r={150} n={7} from={-190} span={200} />
          </g>
        ) : null}
        <Hany x={v > -0.1 ? 850 : 620} y={F + 40} s={0.88} pose={v > 0 ? P([-70, -84], [58, 100], [-8, 2], [8, -2], 0, 0) : P([-20, 10], [40, 132], [-8, 2], [8, -2], 0, -4)} face={v > 0 ? { ...FACES.rage, rage: 0.5, look: [-0.8, 0.2] } : { eyes: "open", brows: "one", mouth: "flat", look: [-0.4, -0.5] }} look={MONA} t={t} front={<Dress />} />
        {v < -0.1 ? <Pop x={330} y={600} k={pop(u, u - at(1))}><Say x={330} y={600} text="ناقص ملح؟" to={[90, 860]} size={104} /></Pop> : null}
        <Slogan k={pop(u, u - v)} y={452} lines={[{ text: "بيقارنك", size: 138 }, { text: "بأمه!", band: true, size: 146 }]} />
      </>
    );
  } },
  // « A lemon? » : their wedding picture loses its colours.
  two: { set: "", still: 2.4, back: sun("#6a2bc4", "#8145dc"), draw: (u, t, at) => {
    const v = at(1);
    const grey = ease(v, 0.15, 0.8);
    return v < -0.05 ? (
      <Pop x={540} y={980} k={pop(u, 0.02, 0.35)} r={-10}><g transform={`translate(540 980) rotate(${Math.sin(t * 9) * 5})`}><Lemon s={2.1} /><text y={96} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={250} fill={INK}>؟</text></g></Pop>
    ) : (
      <>
        <g transform={`translate(540 1030) rotate(${lerp(0, -5, ease(v, 0.7, 0.85))})`}>
          <rect x={-400} y={-330} width={800} height={650} rx={18} fill="#c98a3d" stroke={INK} strokeWidth={13} />
          <clipPath id="pair-wedding"><rect x={-356} y={-286} width={712} height={562} rx={8} /></clipPath>
          <g clipPath="url(#pair-wedding)" style={{ filter: `grayscale(${grey}) brightness(${lerp(1, 0.82, grey)})` }}>
            <rect x={-356} y={-286} width={712} height={562} fill="#ffcfe0" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 12 C -34 -14 -26 -34 -10 -34 Q 0 -32 0 -22 Q 0 -32 10 -34 C 26 -34 34 -14 0 12 Z" fill="#ff8fb3" transform={`translate(${-330 + (i % 6) * 130} ${-230 + Math.floor(i / 6) * 150})`} />)}
            <Hany x={-150} y={430} s={0.94} half shadow={false} pose={P([-34, 30], [56, -30], [0, 0], [0, 0], 2, 4)} face={grey > 0.5 ? { ...FACES.tired, veins: false } : FACES.joy} look={GROOM} t={t} front={Bow} />
            <Hany x={150} y={430} s={0.94} half shadow={false} pose={P([-56, 30], [34, -30], [0, 0], [0, 0], -2, -4)} face={grey > 0.5 ? { ...FACES.tired, veins: false } : FACES.joy} look={BRIDE} t={t + 2} />
          </g>
        </g>
        <g transform="translate(860 760) rotate(24)"><Lemon s={0.82} cut /></g>
        {[0, 1, 2].map((i) => { const q = (t * 1.4 + i / 3) % 1; return <path key={i} d="M 0 -26 Q 22 6 0 18 Q -22 6 0 -26 Z" fill="#ffe23b" stroke={INK} strokeWidth={6} transform={`translate(${796 - i * 34} ${850 + q * 210})`} opacity={1 - q * q} />; })}
        <Slogan k={pop(u, u - v)} y={440} lines={[{ text: "مالهاش", size: 138 }, { text: "طعم!", band: true, size: 146 }]} />
      </>
    );
  } },
  // Their wedding, then what she makes of it: one slice under the magnifier.
  cake: { set: "", still: 5, back: (_f, _u, t, at) => at(3) > -0.05 ? <Sun a="#173a4a" b="#1e4a5e" t={t} /> : <Sun a="#ff9fbd" b="#ffb6cc" t={t} />, draw: (u, t, at) => {
    const sign = at(3);
    const bite = at(2);
    if (sign > -0.05) {
      return (
        <>
          <Hany x={820} y={F + 200} s={1.04} half shadow={false} pose={P([-82, -10], [30, 60], [0, 0], [0, 0], -8, -4)} face={{ eyes: "squint", brows: "angry", mouth: "flat", look: [-0.7, 0.2] }} look={MONA} t={t} />
          <g transform={`translate(${380 + Math.sin(t * 3) * 16} ${1010 + Math.cos(t * 2.4) * 10})`}>
            <path d="M 150 140 L 262 238" stroke={INK} strokeWidth={62} strokeLinecap="round" /><path d="M 150 140 L 262 238" stroke="#2f6fd0" strokeWidth={36} strokeLinecap="round" />
            <circle r={216} fill="#eaf7ff" stroke={INK} strokeWidth={50} /><circle r={216} fill="none" stroke="#2f6fd0" strokeWidth={26} />
            <clipPath id="pair-lens"><circle r={196} /></clipPath><g clipPath="url(#pair-lens)"><ellipse cy={104} rx={210} ry={44} fill="#fff" stroke={INK} strokeWidth={9} /><g transform="translate(0 40)"><CakeSlice s={1.5} /></g></g>
            <path d="M -140 -92 Q -98 -154 -28 -166" stroke="#fff" strokeWidth={20} strokeLinecap="round" fill="none" />
          </g>
          <Slogan k={pop(sign, -0.02)} y={450} lines={[{ text: "كانت", size: 138 }, { text: "علامة!", band: true, size: 150 }]} />
        </>
      );
    }
    return (
      <>
        {Array.from({ length: 26 }, (_, i) => <rect key={i} x={-9} y={-14} width={18} height={28} rx={4} fill={["#ffd81f", "#ffffff", "#18a999", "#7b3fd0"][i % 4]} stroke={INK} strokeWidth={4} transform={`translate(${rnd(i) * 1080} ${360 + ((rnd(i + 40) + t * (0.16 + 0.1 * rnd(i + 9))) % 1) * 1040}) rotate(${t * 160 * (rnd(i + 5) - 0.5) + i * 40})`} />)}
        <g transform={`translate(560 ${F + 30}) scale(${0.94 * pop(u, u - at(1), 0.35)})`}><ellipse cy={10} rx={390} ry={44} fill="#fff" stroke={INK} strokeWidth={11} /><Cake /></g>
        <Hany x={210} y={F + 40} s={0.8} pose={bite > 0 ? P([-30, 30], [40 + Math.sin(t * 8) * 8, 118], [-8, 2], [8, -2], 0, 4) : P([-50, -60], [40, 60], [-8, 2], [8, -2])} face={bite > 0 ? { eyes: "happy", brows: "none", mouth: "smile", open: 0.4 * Math.abs(Math.sin(t * 9)) } : FACES.joy} look={GROOM} t={t} front={Bow} right={bite > 0 ? <g transform="translate(16 -44)"><CakeSlice s={0.8} /></g> : undefined} />
        <Hany x={870} y={F + 40} s={0.8} pose={P([-40, 100], [40, -100], [-8, 2], [8, -2], 0, bite > 0 ? -6 : 2)} face={bite > 0 ? { eyes: "open", brows: "up", mouth: "smile", look: [-0.9, 0] } : FACES.joy} look={BRIDE} t={t + 2} front={<Dress colour="#ffffff" fold="#cfd4de" wide />} />
        <Pop x={300} y={600} k={pop(u, u - bite)}><g transform="translate(300 600)"><circle r={96} fill={YELLOW} stroke={INK} strokeWidth={12} /><text y={36} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={106} fill={INK} style={{ direction: "ltr" }}>×1</text></g></Pop>
      </>
    );
  } },
  // « All the salt! » : the sack lands between them.
  advice: { set: "", still: 3.1, back: sun("#ff7a1f", "#ff9440"), draw: (u, t, at) => {
    const [ask, all] = [at(1), at(2)];
    const drop = ease(all, -0.14, 0.05);
    return (
      <>
        <Hany x={196} y={F + 40} s={0.88} pose={P([-46, -90], [lerp(64, 90, drop), lerp(50, 10, drop)], [-10, 4], [14, -4], 8, 5)} face={{ ...SLY, look: [0.8, 0], open: 0.25 + 0.25 * Math.abs(Math.sin(t * 9)) }} look={COACH} t={t} front={LAPELS} left={<Match t={t} r={-30} />} />
        <Hany x={870} y={F + 40} s={0.84} pose={all > 0 ? P([-70, -40], [66, 50], [-8, 2], [8, -2], 0, 0) : P([-20, 10], [40, 132], [-8, 2], [8, -2], -4, -4)} face={all > 0 ? { eyes: "half", brows: "angry", mouth: "grin", look: [-0.7, 0.4] } : { eyes: "open", brows: "one", mouth: "flat", look: [-0.8, 0] }} look={MONA} t={t} front={<Dress />} />
        {drop > 0 ? <g transform={`translate(550 ${lerp(-60, F + 50, drop)}) scale(${1 + 0.08 * Math.max(0, 1 - Math.abs(all - 0.12) * 9)} ${1 - 0.1 * Math.max(0, 1 - Math.abs(all - 0.12) * 9)})`}><Sack /></g> : null}
        {all > 0.03 && all < 0.5 ? <Marks x={550} y={1240} r={260} n={9} from={-190} span={200} /> : null}
        <Pop x={440} y={620} k={pop(u, u - ask) * (1 - ease(all, -0.1, 0))}><Say x={440} y={620} text="عايز ملح؟" to={[250, 860]} size={104} /></Pop>
        <Slogan k={pop(u, u - all)} y={452} lines={[{ text: "الملح", size: 146 }, { text: "كله!", band: true, size: 156 }]} />
      </>
    );
  } },
  // Not a word: the sack goes into the plate, all of it. A flag on the summit.
  pour: { set: "", still: 2.05, back: (_f, _u, t) => <Room t={t} bare />, draw: (u, t) => {
    const h = 430 * ease(u, 0.28, 1.34);
    const out = ease(u, 1.36, 1.5);
    const flag = ease(u, 1.5, 1.6);
    return (
      <>
        <Hany x={760} y={1420} s={0.94} half shadow={false} pose={out > 0.5 ? P([-50, 128], [50, -128], [0, 0], [0, 0], 0, 0) : P([-128, -10], [-100, -34], [0, 0], [0, 0], -8, -2)} face={out > 0.5 ? { ...FACES.smug, look: [-0.7, 0.1] } : { ...FACES.fury, rage: 0.35, look: [-0.8, 0.2] }} look={MONA} t={t} />
        <Table t={t} plate={<><Plate><Dish /></Plate><Salt h={h} />{flag > 0 ? <g transform={`translate(8 ${-h + 6}) scale(${flag})`}><path d="M 0 0 L 0 -150" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d={`M 0 -148 Q 50 ${-170 + Math.sin(t * 9) * 8} 116 -138 Q 60 ${-110 + Math.sin(t * 9) * 8} 0 -90 Z`} fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g> : null}</>} right={<g />} />
        {out < 1 ? (
          <>
            {u > 0.22 && u < 1.36 ? <path d={`M 400 600 Q 336 690 338 860 L 332 ${1300 - h} L 394 ${1300 - h} L 398 860 Q 404 740 462 668 Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" /> : null}
            {u > 0.22 && u < 1.36 ? Array.from({ length: 16 }, (_, i) => { const q = (t * 2.2 + rnd(i)) % 1; return <circle key={i} cx={366 + (rnd(i + 4) - 0.5) * (90 + 200 * q)} cy={lerp(720, 1300 - h * 0.8, q)} r={5 + 6 * rnd(i + 8)} fill="#fff" stroke={INK} strokeWidth={4} />; }) : null}
            <g transform={`translate(${lerp(590, 1300, out)} ${lerp(560, 300, out)}) rotate(${lerp(-60, -118, ease(u, 0.05, 0.3)) + Math.sin(t * 26) * 3 + out * 200}) scale(0.8)`}><g transform="translate(0 170)"><Sack /></g></g>
          </>
        ) : null}
      </>
    );
  } },
  // He eats it all: green, in tears, and « bless your hands ».
  eats: { set: "", still: 3.2, back: (_f, _u, t) => <Room t={t} bare />, draw: (u, t, at) => {
    const said = at(2);
    const done = ease(u, 0, Math.max(0.6, u - at(1) - 0.1));
    const chew = Math.sin(t * 15);
    const k = ease(u, 0.1, 1.1);
    return (
      <>
        <Dinner t={t}
          him={said > -0.1 ? { look: greener(0.9), face: { eyes: "happy", brows: "worried", mouth: "wobble" }, pose: P([-34, 40], [58, 112], [0, 0], [0, 0], 0, 0) } : { look: greener(k), face: { eyes: "bulge", brows: "worried", mouth: "grit", sweat: 3, open: 0.5 + 0.5 * chew }, pose: P([-34, 40], [62 + chew * 24, 74 + chew * 34], [0, 0], [0, 0], 4, 4 + chew * 5), right: <Spoon r={-40} full={<circle cy={-124} r={24} fill="#fff" stroke={INK} strokeWidth={6} />} /> }}
          her={{ face: said > -0.1 ? { ...FACES.shock, sweat: 0, look: [-0.8, 0] } : { ...FACES.smug, look: [-0.7, 0.1] }, pose: said > -0.1 ? RESTS : P([-50, 128], [50, -128], [0, 0], [0, 0], 0, 0) }}
          plate={<Plate><Salt h={430 * (1 - done)} /></Plate>} right={<g />} />
        <Tears x={320} y={900} t={t} k={ease(u, 0.6, 1)} />
        <Pop x={560} y={560} k={pop(u, u - said)}><Say x={560} y={560} text="تسلم إيدك." to={[400, 780]} size={118} /></Pop>
      </>
    );
  } },
  // And she tastes.
  tastes: { set: "", still: 1.2, back: (_f, u, t) => u > 0.62 ? <Sun a="#bfe6ff" b="#ffffff" t={t * 3} /> : <Room t={t} bare />, draw: (u, t) => {
    const boom = u - 0.62;
    if (boom > 0) {
      return (
        <>
          {Array.from({ length: 34 }, (_, i) => { const a = rnd(i) * Math.PI * 2; const r = 240 + boom * (900 + 900 * rnd(i + 3)); return <rect key={i} x={-20} y={-20} width={40} height={40} rx={7} fill="#fff" stroke={INK} strokeWidth={7} transform={`translate(${540 + Math.cos(a) * r} ${1000 + Math.sin(a) * r}) rotate(${boom * 500 * (rnd(i + 5) - 0.5)}) scale(${0.7 + rnd(i + 9)})`} />; })}
          <g transform={`translate(540 1010) rotate(${Math.sin(t * 60) * 3}) scale(${pop(boom, 0, 0.3) * 1.85})`}><BigHead face={{ ...FACES.panic, rage: 0.35 }} hair="none" t={t} under={MONA.under} over={MONA.over} /></g>
          <Slogan k={pop(boom, 0.05)} y={470} size={190} lines={[{ text: "ملح!!!", band: true, size: 190 }]} />
        </>
      );
    }
    const lift = ease(u, 0.1, 0.5);
    return <Dinner t={t} him={{ look: greener(0.9), face: { eyes: "happy", brows: "worried", mouth: "wobble" } }} her={{ face: { eyes: "open", brows: "one", mouth: "flat", open: lift > 0.9 ? 0.5 : 0, look: [-0.3, 0.6] }, pose: P([lerp(-20, -58, lift), lerp(20, -150, lift)], [34, -40], [0, 0], [0, 0], 0, 4), left: <Spoon r={30} full={<circle cy={-124} r={20} fill="#fff" stroke={INK} strokeWidth={6} />} /> }} plate={<Plate>{[-58, -20, 14, 52, 80].map((x, i) => <circle key={x} cx={x} cy={-12 + (i % 2) * 14} r={9} fill="#fff" stroke={INK} strokeWidth={5} />)}</Plate>} right={<g />} />;
  } },
  // The evening of the same table: two glasses of water, and nobody is to blame.
  turn: { set: "", back: (_f, u, t) => <Room t={t} bare night={ease(u, 0, 0.8)} />, draw: (_u, t) => (
    <><Pendant on={0.55} /><Dinner t={t} him={{ face: { ...FACES.calm, look: [0.5, 0.5] } }} her={{ face: { ...FACES.guilty, sweat: 0, look: [-0.4, 0.7] }, pose: HOLDS }} plate={<g transform="translate(20 -4)"><Water /></g>} right={<Water />} /></>
  ) },
  table: { set: "", still: 20, back: (_f, u, t) => <Room t={t} bare night={1 - 0.7 * ease(u, 4, 19)} />, draw: (u, t, at) => {
    const glad = at(1) > -0.2 && u > 18.5;
    return (
      <>
        <Pendant on={lerp(0.55, 1, ease(u, 3, 18))} />
        <Dinner t={t} him={{ face: glad ? { eyes: "happy", brows: "none", mouth: "smile" } : { ...FACES.calm, look: [0.8, 0] } }} her={{ face: glad ? { eyes: "happy", brows: "none", mouth: "smile" } : u > 5 ? { ...FACES.calm, look: [-0.8, 0] } : { ...FACES.guilty, sweat: 0, look: [-0.6, 0.4] }, pose: HOLDS }} plate={<g transform="translate(20 -4)"><Water /></g>} right={<Water />} />
      </>
    );
  } },
  // The next day it is he who cooks.
  karim: { set: "", still: 3.8, back: sun("#18a999", "#2cc0b0"), draw: (u, t, at) => {
    const [cooks, thanks] = [at(1), at(3)];
    const served = ease(cooks, 0, 0.5);
    return (
      <>
        {Array.from({ length: 7 }, (_, i) => { const q = (t * 0.55 + i / 7) % 1; return <circle key={i} cx={330 + (rnd(i) - 0.5) * 260 + Math.sin(q * 5 + i) * 40} cy={1200 - q * 640} r={40 + q * 90} fill="#4a4650" opacity={0.5 * (1 - q)} />; })}
        <Hany x={320} y={1420} s={0.94} half shadow={false} pose={P([-70, -70], [70, 70], [0, 0], [0, 0], 0, -2)} face={{ ...FACES.joy, eyes: "open", look: [0.8, 0.2], sweat: 1 }} look={COOK} t={t} front={APRON} left={<Spoon r={-20} />} />
        <Hany x={800} y={1420} s={0.94} half shadow={false} pose={thanks > 0 ? P([-40, 104], [40, -104], [0, 0], [0, 0], 0, 4) : RESTS} face={thanks > 0 ? { eyes: "happy", brows: "worried", mouth: "grin", sweat: 2 } : { eyes: "bulge", brows: "up", mouth: "flat", look: [-0.8, 0.7], sweat: 1 }} look={MONA} t={t} />
        <Table t={t} plate={<g transform={`translate(0 ${lerp(-620, 0, served)})`}><Steam t={t} dark /><Plate><Burnt /></Plate></g>} />
        <Pop x={700} y={560} k={pop(u, u - thanks)}><Say x={700} y={560} text="تسلم إيدك." to={[790, 780]} size={112} /></Pop>
      </>
    );
  } },
  // The phone again. She puts the salt on it.
  burnt: { set: "", still: 0.75, back: sun("#18a999", "#2cc0b0"), draw: (u, t) => {
    const card = pop(u, 0.12) * (1 - ease(u, 1.12, 1.24));
    const lid = ease(u, 1.02, 1.2);
    return (
      <>
        <Dinner t={t} him={{ look: COOK, front: APRON, face: { ...FACES.joy, eyes: "open", look: [0.5, 0.6] } }} her={{ face: lid > 0.9 ? { eyes: "happy", brows: "none", mouth: "smile" } : { eyes: "half", brows: "one", mouth: "flat", look: [-0.2, 0.8] }, pose: P([lerp(-20, -44, lid), lerp(30, 6, lid)], [34, -40], [0, 0], [0, 0], 0, 4) }}
          plate={<><Steam t={t} dark /><Plate><Burnt /></Plate></>}
          right={<><g transform={`translate(${u < 1.1 ? Math.sin(t * 80) * 5 : 0} 16)`}><path d="M -96 -34 L 90 -34 L 106 32 L -112 32 Z" fill="#22242c" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -80 -24 L 76 -24 L 88 22 L -94 22 Z" fill={lid > 0.95 ? "#3a3f4c" : "#ffd27a"} /></g><g transform={`translate(${lerp(170, 0, lid)} ${-190 * Math.sin(lid * Math.PI)}) scale(1.1)`}><Cellar /></g></>} />
        {card > 0.01 ? (
          <Pop x={640} y={1270} k={card}>
            <path d="M 560 666 L 640 1230 L 640 666 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <rect x={90} y={352} width={900} height={320} rx={48} fill="#fff" stroke={INK} strokeWidth={12} /><path d="M 566 668 L 634 668" stroke="#fff" strokeWidth={16} />
            <g transform="translate(890 434) scale(0.27)"><BigHead face={SLY} hair="none" t={t} over={QUIFF} /></g>
            <text x={816} y={454} textAnchor="start" fontFamily={SKETCH} fontWeight={900} fontSize={56} fill="#7b3fd0" style={{ direction: "rtl" }}>الكوتش وِلعة</text>
            <text x={540} y={570} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={92} fill={RED} style={{ direction: "rtl" }}>ده انتقام الملح!!</text>
            <text x={540} y={636} textAnchor="middle" fontFamily={FONT.latin} fontStyle="italic" fontWeight={600} fontSize={42} fill={INK}>It&apos;s the revenge of the salt!!</text>
          </Pop>
        ) : null}
      </>
    );
  } },
  share: { set: "", still: 1.5, back: (_f, _u, t) => <Room t={t} bare />, draw: (_u, t, at) => (
    <><Dinner t={t} him={{ front: APRON, face: { ...FACES.joy, eyes: at(1) > 0 ? "happy" : "open" }, pose: P([-34, 40], [60, 100], [0, 0], [0, 0], 0, 4) }} her={{ face: { ...FACES.joy, brows: "none", eyes: at(1) > 0 ? "happy" : "open" }, pose: P([-60, -100], [34, -40], [0, 0], [0, 0], 0, -4) }} plate={<><Steam t={t} dark /><Plate><Burnt /></Plate></>} /></>
  ) },
};

export const COACHPAIR_PICTURES: Record<string, Drawn> = { mafish: sketch(MAFISH), malh: sketch(MALH) };
const LAYOUT: LayoutOverride = { ...TAKHAYYAL_LAYOUTS.tharwa, top: 322, size: 74, height: 240, verseGap: 78, caption: { top: 1408, size: 84, sub: 1560, always: true, face: "sketch", words: true } };
export const COACHPAIR_LAYOUTS: Record<string, LayoutOverride> = { mafish: LAYOUT, malh: LAYOUT };
export const COACHPAIR_NAMED: Record<string, [string, string]> = { mafish: ["الكوتش ولعة", "2"], malh: ["الكوتش ولعة", "3"] };
