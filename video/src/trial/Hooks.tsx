// The hook pilot (docs/scripts/accroches.md; the owner's storyboards of 2026-12-02): six shorts where the scenes tell the
// idea and the voice says little (« plus d'animation que de texte et de bla-bla »). The glass-headed figure of
// « بس ربنا قال » gets real joints here: arms, legs and torso move between key poses (`Rig`, `keyed`), so a hand goes
// into a hole, a body jumps back, climbs, runs. Three bodies: the stickman (juhr, ghina, kabad), the split screen (huzn,
// istikhara: the same moment lived two ways, side by side), the animated typography (tabayyun: the words are the actors).
// Nobody of a hadith or of the Quran is drawn (not the Prophet ﷺ, nor his son, nor Jacob): only our anonymous figures.
import React from "react";
import { Easing, interpolate, spring, staticFile } from "remotion";
import { FONT, loadFonts } from "../fonts";
import { Defs, Head, type Face } from "./Bonhomme";
import { Praying, QIYAM, twoProstrations } from "./Sahw";
import type { Drawn, LayoutOverride } from "./Trial";

loadFonts();

export const W = 1080;
export const H = 1920;
export const INK = "#17181d";
const SCARF = "#c0573e";
export const GOLD = "#f2c66d";
export const RED = "#d8442f";
export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (u: number, a: number, b: number) => interpolate(u, [a, b], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
export const pop = (u: number) => spring({ frame: Math.round(Math.max(0, u) * 30), fps: 30, config: { damping: 11 }, durationInFrames: 20 });
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------------------------------------------- the sets

/** The painted sets (content/sets/accroches.yaml and bonhomme.yaml, painted style), full frame. */
export const SetImage: React.FC<{ id: string; o: number; clip?: [number, number] }> = ({ id, o, clip }) =>
  o <= 0.001 ? null : (
    <g opacity={o}>
      {clip ? <clipPath id={`clip-${id}-${clip[0]}`}><rect x={clip[0]} y={0} width={clip[1] - clip[0]} height={H} /></clipPath> : null}
      <image href={staticFile(`bonhomme/${id}-paint.jpg`)} x={0} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice"
        clipPath={clip ? `url(#clip-${id}-${clip[0]})` : undefined} />
    </g>
  );

// -------------------------------------------------------------------------------------------------- the jointed rig

/** Angles in degrees: a limb's first segment from straight down (positive: towards +x), then the bend of the second.
 * `lean`: the torso's tilt (positive: its top towards +x); `head`: the head's tilt; `lift`: the whole body up (a jump). */
export type Pose = { armL: [number, number]; armR: [number, number]; legL: [number, number]; legR: [number, number]; lean: number; head: number; lift: number };
export const P = (armL: [number, number], armR: [number, number], legL: [number, number], legR: [number, number], lean = 0, head = 0, lift = 0): Pose =>
  ({ armL, armR, legL, legR, lean, head, lift });
export const STAND = P([-12, 6], [12, -6], [-8, 2], [8, -2]);
const mix = (a: Pose, b: Pose, k: number): Pose => ({
  armL: [lerp(a.armL[0], b.armL[0], k), lerp(a.armL[1], b.armL[1], k)], armR: [lerp(a.armR[0], b.armR[0], k), lerp(a.armR[1], b.armR[1], k)],
  legL: [lerp(a.legL[0], b.legL[0], k), lerp(a.legL[1], b.legL[1], k)], legR: [lerp(a.legR[0], b.legR[0], k), lerp(a.legR[1], b.legR[1], k)],
  lean: lerp(a.lean, b.lean, k), head: lerp(a.head, b.head, k), lift: lerp(a.lift, b.lift, k),
});
/** The pose at time u, between key poses [time, pose], eased. */
export const keyed = (u: number, keys: [number, Pose][]): Pose => {
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (u <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], Easing.inOut(Easing.cubic)((u - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  }
  return keys[keys.length - 1][1];
};
/** A walk on the spot (a cycle of the legs and the arms), `phase` in seconds. */
export const walking = (phase: number, amp = 26): Pose => {
  const w = Math.sin(phase * 7) * amp;
  return P([-12 - w * 0.6, 8], [12 + w * 0.6, -8], [-6 + w, -Math.max(0, -w) * 0.8], [6 - w, Math.max(0, w) * 0.8], 3, 0, Math.abs(Math.sin(phase * 7)) * 6);
};
const rad = (d: number) => (d * Math.PI) / 180;

type RigProps = { x: number; y: number; s?: number; pose: Pose; face: Face; tone?: "white" | "grey"; look?: number; scarf?: boolean;
  hand?: React.ReactNode; flip?: boolean; inside?: React.ReactNode };

/** The figure seen from the front, its feet at (x, y). `hand`: something drawn at the end of the right arm (a key, a
 * stick); `inside`: something drawn inside the glass head (a cloud); `flip`: mirrored (faces the other way). */
export const Rig: React.FC<RigProps> = ({ x, y, s = 1, pose: p, face, tone = "white", look = 0, scarf = true, hand, flip, inside }) => {
  const hip: [number, number] = [0, -200 - p.lift];
  const torso = 270;
  const neck: [number, number] = [hip[0] + Math.sin(rad(p.lean)) * torso, hip[1] - Math.cos(rad(p.lean)) * torso];
  const shoulder: [number, number] = [hip[0] + Math.sin(rad(p.lean)) * (torso - 30), hip[1] - Math.cos(rad(p.lean)) * (torso - 30)];
  const head: [number, number] = [neck[0] + Math.sin(rad(p.lean + p.head)) * 120, neck[1] - Math.cos(rad(p.lean + p.head)) * 120];
  const limb = (o: [number, number], [a, b]: [number, number], l1: number, l2: number) => {
    const j: [number, number] = [o[0] + Math.sin(rad(a)) * l1, o[1] + Math.cos(rad(a)) * l1];
    const e: [number, number] = [j[0] + Math.sin(rad(a + b)) * l2, j[1] + Math.cos(rad(a + b)) * l2];
    return [j, e] as const;
  };
  const [eL, hL] = limb(shoulder, p.armL, 120, 110);
  const [eR, hR] = limb(shoulder, p.armR, 120, 110);
  const [kL, fL] = limb(hip, p.legL, 105, 100);
  const [kR, fR] = limb(hip, p.legR, 105, 100);
  const st = (pts: [number, number][]) => (
    <path d={`M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  const clipId = `head-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={20} fill="rgba(30,15,25,.3)" opacity={Math.max(0, 1 - p.lift / 200)} />
      {st([hip, kL, fL])}{st([hip, kR, fR])}
      <ellipse cx={fL[0] - 8} cy={fL[1] + 2} rx={30} ry={12} fill={INK} /><ellipse cx={fR[0] + 8} cy={fR[1] + 2} rx={30} ry={12} fill={INK} />
      {st([hip, neck])}
      {st([shoulder, eL, hL])}{st([shoulder, eR, hR])}
      {hand ? <g transform={`translate(${hR[0]} ${hR[1]})`}>{hand}</g> : null}
      {scarf ? (
        <g transform={`translate(${neck[0]} ${neck[1] + 6}) rotate(${p.lean})`}>
          <path d="M -58 6 Q 0 36 58 6 L 50 38 Q 0 64 -50 38 Z" fill={tone === "white" ? SCARF : "#7d7f86"} stroke={INK} strokeWidth={6} />
          <path d="M 30 38 L 52 128 L 18 124 Z" fill={tone === "white" ? SCARF : "#7d7f86"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : null}
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${p.lean + p.head}) scale(${flip ? -1 : 1} 1)`}>
        <Head r={122} face={face} tone={tone} look={look} />
        {inside ? (
          <>
            <clipPath id={clipId}><circle r={112} /></clipPath>
            <g clipPath={`url(#${clipId})`}>{inside}</g>
          </>
        ) : null}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------- props

const Key: React.FC = () => (
  <g><circle cx={0} cy={0} r={16} fill="none" stroke="#e2b23c" strokeWidth={7} /><rect x={12} y={-4} width={40} height={8} fill="#e2b23c" /><rect x={40} y={0} width={6} height={14} fill="#e2b23c" /></g>
);
/** The hole in the wall, drawn over the painted wall: we know where it is. */
const Hole: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={70} ry={52} fill="#1a1210" stroke="#6b5444" strokeWidth={10} />
    <path d="M -70 -10 L -110 -40 M 60 30 L 110 60 M 10 -52 L 20 -95" stroke="#6b5444" strokeWidth={5} fill="none" />
  </g>
);
/** A cartoon scorpion coming out over the hole's rim (`out`: 0 inside, 1 out; `k`: its tail striking), rust on the pale wall. */
const SCORPION = "#b4532a";
const Scorpion: React.FC<{ x: number; y: number; out: number; k: number }> = ({ x, y, out, k }) => (
  <g transform={`translate(${x} ${y - 64 * out}) scale(1.55)`} opacity={out > 0.01 ? Math.min(1, out * 3) : 0}>
    <path d={`M 26 -6 Q 64 -40 ${40 + 10 * k} -76 Q ${30 + 20 * k} -96 ${10 + 30 * k} ${-80 + 16 * k}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d={`M 26 -6 Q 64 -40 ${40 + 10 * k} -76 Q ${30 + 20 * k} -96 ${10 + 30 * k} ${-80 + 16 * k}`} stroke={SCORPION} strokeWidth={11} fill="none" strokeLinecap="round" />
    <path d={`M ${8 + 30 * k} ${-78 + 16 * k} l -16 9 l 5 -18 z`} fill={INK} />
    <path d="M -30 -10 Q -60 -30 -72 -12 M -30 10 Q -60 30 -72 14" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -30 -10 Q -60 -30 -72 -12 M -30 10 Q -60 30 -72 14" stroke={SCORPION} strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse rx={36} ry={21} fill={SCORPION} stroke={INK} strokeWidth={4} />
    <circle cx={-16} cy={-6} r={5} fill="#fff" stroke={INK} strokeWidth={2} /><circle cx={-3} cy={-6} r={5} fill="#fff" stroke={INK} strokeWidth={2} />
  </g>
);
/** Stars turning around a head (the second sting). */
export const Stars: React.FC<{ x: number; y: number; t: number; o: number }> = ({ x, y, t, o }) => (
  <g opacity={o}>
    {[0, 1, 2, 3].map((i) => {
      const a = t * 4 + (i * Math.PI) / 2;
      return <text key={i} x={x + Math.cos(a) * 130} y={y + Math.sin(a) * 34} textAnchor="middle" fontSize={56} fill={GOLD} stroke={INK} strokeWidth={2}>★</text>;
    })}
  </g>
);
export const Burst: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={k > 0.02 ? Math.min(1, 2 - k) : 0}>
    <path d="M 0 -60 L 14 -18 L 58 -24 L 24 4 L 46 44 L 6 22 L -26 52 L -20 10 L -60 -6 L -18 -18 Z" fill="#ffd34d" stroke={INK} strokeWidth={5} />
    <text x={0} y={16} textAnchor="middle" fontFamily={FONT.latin} fontWeight={700} fontSize={44} fill={RED}>!</text>
  </g>
);
/** A stick held in the hand, its tip at STICK_TIP (in the hole when the figure pokes). */
const STICK_TIP: [number, number] = [150, -72];
const Stick: React.FC<{ k: number }> = ({ k }) => (
  <g opacity={k}>
    <path d={`M -46 22 L ${STICK_TIP[0]} ${STICK_TIP[1]}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d={`M -46 22 L ${STICK_TIP[0]} ${STICK_TIP[1]}`} stroke="#9a6a3a" strokeWidth={11} strokeLinecap="round" />
  </g>
);
/** A pile of coins, `n` coins high, drawn from its base. */
const Pile: React.FC<{ x: number; y: number; n: number; grey?: boolean; slide?: number }> = ({ x, y, n, grey, slide = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => {
      const dx = Math.sin(i * 1.7 + slide) * 10;
      return <ellipse key={i} cx={dx} cy={-i * 16} rx={110} ry={20} fill={grey ? (i % 2 ? "#9aa0aa" : "#b8bcc4") : (i % 2 ? "#e0aa3c" : "#f2c66d")} stroke={INK} strokeWidth={4} />;
    })}
  </g>
);
export const Bill: React.FC = () => (
  <g transform="rotate(-12)"><rect x={-10} y={-34} width={120} height={64} rx={6} fill="#6fbf73" stroke={INK} strokeWidth={5} />
    <circle cx={50} cy={-2} r={18} fill="#a9dcaa" stroke={INK} strokeWidth={3} /></g>
);
export const Counter: React.FC<{ x: number; y: number; text: string; o?: number; size?: number; color?: string }> = ({ x, y, text, o = 1, size = 88, color = GOLD }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT.latin} fontWeight={700} fontSize={size} fill={color} stroke={INK} strokeWidth={6}
    paintOrder="stroke" opacity={o}>{text}</text>
);
const Dust: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g opacity={k}>
    {Array.from({ length: 24 }, (_, i) => {
      const x = (i * 97) % W;
      const y = ((t * 40 + i * 83) % 900) + 700;
      return <circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill="#fff6e0" opacity={0.6} />;
    })}
  </g>
);
const Alarm: React.FC<{ x: number; y: number; t: number; ring: number }> = ({ x, y, t, ring }) => (
  <g transform={`translate(${x + Math.sin(t * 60) * 6 * ring} ${y}) rotate(${Math.sin(t * 50) * 8 * ring})`}>
    <circle r={58} fill="#e24c3b" stroke={INK} strokeWidth={6} /><circle r={42} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    <path d="M 0 0 L 0 -26 M 0 0 L 18 8" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <circle cx={-40} cy={-52} r={16} fill="#e24c3b" stroke={INK} strokeWidth={5} /><circle cx={40} cy={-52} r={16} fill="#e24c3b" stroke={INK} strokeWidth={5} />
    {ring > 0.1 ? <path d="M -90 -30 q -16 30 0 60 M 90 -30 q 16 30 0 60" stroke={INK} strokeWidth={5} fill="none" /> : null}
  </g>
);
const Bed: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-330} y={-40} width={760} height={150} rx={20} fill="#5b4636" stroke={INK} strokeWidth={8} />
    <rect x={-310} y={-110} width={720} height={90} rx={24} fill="#eef1f6" stroke={INK} strokeWidth={6} />
    <ellipse cx={-230} cy={-140} rx={120} ry={52} fill="#ffffff" stroke={INK} strokeWidth={6} />
  </g>
);
const Blanket: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -120 -120 Q 120 -190 410 -120 L 410 -40 L -120 -40 Z" fill="#6f8fc8" stroke={INK} strokeWidth={6} />
  </g>
);
const Sofa: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-300} y={-260} width={600} height={140} rx={40} fill="#9c6a54" stroke={INK} strokeWidth={8} />
    <rect x={-300} y={-150} width={600} height={170} rx={40} fill="#8a5a46" stroke={INK} strokeWidth={8} />
    <path d="M -270 -120 Q 0 -150 270 -120" stroke="#b07a62" strokeWidth={10} fill="none" strokeLinecap="round" />
    {[-1, 1].map((d) => <rect key={d} x={d < 0 ? -350 : 290} y={-200} width={60} height={220} rx={28} fill="#7c4f3d" stroke={INK} strokeWidth={8} />)}
  </g>
);
export const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g transform="rotate(-18)">
    <rect x={-29} y={-48} width={58} height={96} rx={12} fill="#2b2d36" stroke={INK} strokeWidth={6} />
    <rect x={-21} y={-38} width={42} height={72} rx={6} fill="#9fd7ff" />
    <circle r={80} fill="#9fd7ff" opacity={0.22 * glow} />
  </g>
);

// -------------------------------------------------------------------------------------------------- the stickman

export type Scene = { set: string; draw: (u: number, t: number, lang: string) => React.ReactNode; clip?: boolean };
export const FEET = 1590;
/** Where a figure stands when the verse's or the card's translation (860 to about 1020) is on screen: lower and smaller,
 * its head under it. The credits are at the bottom (LAYOUT). */
export const LOW = 1680;
export const LOW_S = 0.78;
// juhr: the figure stands on the left of the alley, the hole is on the clear wall under the arched window (the painted
// pots are on its right).
const JX = 250;
const HOLE: [number, number] = [520, 1262];

// juhr · the same mistake twice: a key in a hole, a sting, a sting again, then a stick.
const REACH = P([-12, 6], [74, -16], [-10, 4], [14, -6], 14, 10);
const JUMP = P([-60, 30], [120, 30], [-24, 20], [24, -20], -10, -6, 60);
const sting = (u: number, t: number, tired: boolean) => {
  const pose = keyed(u, [[0, STAND], [0.8, REACH], [1.0, REACH], [1.25, JUMP], [1.8, STAND]]);
  // it comes out as the hand reaches the hole, strikes, and stays out about a second and a half before it goes back in
  const out = ease(u, 0.7, 0.9) - ease(u, 2.3, 2.7);
  const k = ease(u, 0.8, 1.0);
  const swollen = u > 1.0 ? 1 : 0;
  return (
    <>
      <Hole x={HOLE[0]} y={HOLE[1]} />
      <Scorpion x={HOLE[0] + 6} y={HOLE[1] - 6} out={out} k={u < 1.3 ? k : Math.max(0, 1 - (u - 1.3) * 3)} />
      <Rig x={JX} y={FEET} pose={pose} face={u < 0.95 ? "flat" : u < 1.8 ? "pain" : tired ? "tired" : "sad"} look={u < 0.9 ? 0.5 : 0}
        hand={swollen ? <circle r={34} fill="#ff8a7a" stroke={INK} strokeWidth={5} /> : null} />
      <Burst x={HOLE[0] - 90} y={HOLE[1] - 70} k={pop(u - 1.0)} />
      {tired ? <Stars x={JX} y={FEET - 760} t={t} o={ease(u, 1.3, 1.6)} /> : null}
    </>
  );
};
const JUHR: Record<string, Scene> = {
  hook: { set: "wall-alley-morning", draw: (u) => (
    <>
      <Hole x={HOLE[0]} y={HOLE[1]} />
      <g transform={`translate(${lerp(JX + 40, HOLE[0], ease(u, 0.1, 0.7))} ${lerp(FEET - 245, HOLE[1], ease(u, 0.1, 0.7))}) rotate(${u * 300})`} opacity={1 - ease(u, 0.65, 0.8)}><Key /></g>
      <Rig x={JX} y={FEET} pose={keyed(u, [[0, P([-12, 6], [40, -60], [-8, 2], [8, -2])], [0.5, STAND]])} face="shock" look={0.4} hand={u < 0.1 ? <Key /> : null} />
    </>
  ) },
  sting1: { set: "wall-alley-morning", draw: (u, t) => sting(u, t, false) },
  // the next day: the same alley under another light (the set painted with text on a wall was left out)
  sting2: { set: "wall-alley-morning", draw: (u, t) => <><rect x={0} y={0} width={W} height={H} fill="#ffcf8a" opacity={0.22} />{sting(u, t, true)}</> },
  stick: { set: "wall-alley-morning", draw: (u) => {
    // a step back, the arm half out: the stick's tip is in the hole (the hand at about 373, 1332)
    const poke = P([-12, 6], [40, -5], [-10, 4], [14, -6], -4, 6);
    const pose = keyed(u, [[0, STAND], [0.9, STAND], [1.5, poke], [2.2, poke], [2.7, P([-12, 6], [100, -60], [-8, 2], [8, -2])]]);
    return (
      <>
        <Hole x={HOLE[0]} y={HOLE[1]} />
        <Rig x={JX} y={FEET} pose={pose} face={u < 0.9 ? "sly" : u < 2.4 ? "flat" : "smile"} look={0.3}
          hand={<g><Stick k={ease(u, 0.6, 0.9)} />{u > 2.2 ? <g transform={`translate(${STICK_TIP[0]} ${STICK_TIP[1]})`}><Key /></g> : null}</g>} />
      </>
    );
  } },
  walk: { set: "wall-alley-morning", draw: (u) => (
    <>
      <Hole x={HOLE[0]} y={HOLE[1]} />
      <Rig x={JX + Math.min(u, 6) * 50} y={LOW} s={LOW_S} pose={walking(u)} face="smile" hand={<Key />} />
      {[0, 1, 2].map((i) => {
        const v = (u * 0.8 + i / 3) % 1;
        return <text key={i} x={JX + 110 + Math.min(u, 6) * 50 + v * 60} y={LOW - 600 - v * 90} fontSize={54} fill={INK} opacity={1 - v}>♪</text>;
      })}
    </>
  ) },
};

/** A figure moving through key places [u, x, y, scale], straight from one to the next. */
export const along = (u: number, keys: [number, number, number, number][]): [number, number, number] => {
  if (u <= keys[0][0]) return [keys[0][1], keys[0][2], keys[0][3]];
  for (let i = 1; i < keys.length; i++) {
    if (u <= keys[i][0]) {
      const k = (u - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
      return [lerp(keys[i - 1][1], keys[i][1], k), lerp(keys[i - 1][2], keys[i][2], k), lerp(keys[i - 1][3], keys[i][3], k)];
    }
  }
  const last = keys[keys.length - 1];
  return [last[1], last[2], last[3]];
};
/** The camera pulls back (k from 0 to 1): the drawing smaller and lower, its ground from FEET to LOW. */
const pull = (k: number) => `translate(540 ${lerp(FEET, LOW, k)}) scale(${lerp(1, 0.6, k)}) translate(-540 ${-FEET})`;

// ghina · money: the pile grows, the smile does not; a higher pile next door; the race on a pile that never ends.
const GHINA: Record<string, Scene> = {
  hook: { set: "office-dusk", draw: (u) => (
    <Rig x={540} y={FEET} pose={keyed(u, [[0, STAND], [0.4, P([-12, 6], [150, -70], [-8, 2], [8, -2])]])} face="smile" hand={<Bill />} />
  ) },
  pile: { set: "office-dusk", draw: (u) => {
    const n = interpolate(u, [0, 2.6], [2, 18], CLAMP);
    const sum = u < 0.9 ? "1,000" : u < 1.8 ? "10,000" : "100,000";
    return (
      <>
        <Pile x={760} y={FEET} n={n} />
        <Counter x={760} y={FEET - n * 16 - 80} text={sum} o={pop(u)} />
        <Rig x={360} y={FEET} pose={STAND} face={u < 1.2 ? "smile" : "flat"} look={-0.2} />
      </>
    );
  } },
  neighbour: { set: "office-dusk", draw: (u) => (
    <>
      <Pile x={330} y={FEET} n={18} />
      <Pile x={800} y={FEET} n={interpolate(u, [0, 1.5], [18, 30], CLAMP)} grey />
      <Rig x={330} y={FEET - 18 * 16 * ease(u, 1.4, 2.4)} s={0.85} pose={keyed(u, [[0, STAND], [1.4, STAND], [2.0, P([-40, 20], [40, -20], [-30, 40], [20, -10], 0, 0, 30)], [2.4, STAND]])}
        face={u < 0.8 ? "flat" : "sad"} look={-0.6} />
      <Rig x={800} y={FEET - 30 * 16} s={0.7} pose={STAND} face="smile" tone="grey" scarf={false} />
    </>
  ) },
  race: { set: "office-dusk", draw: (u) => (
    <g transform={pull(ease(u, 0.3, 1.2))}>
      <Pile x={540} y={FEET} n={20} slide={u * 12} />
      <Pile x={880} y={FEET} n={interpolate(u, [0, 2], [30, 40], CLAMP)} grey />
      <Rig x={540} y={FEET - 20 * 16} s={0.85} pose={walking(u * 1.8, 40)} face="worried" look={-0.4} />
    </g>
  ) },
  freeze: { set: "office-dusk", draw: (u, t) => (
    <>
      <g transform={pull(1)}>
        <Pile x={540} y={FEET} n={20} /><Pile x={880} y={FEET} n={40} grey />
        <Rig x={540} y={FEET - 20 * 16} s={0.75} pose={STAND} face="flat" look={-0.8} />
      </g>
      <Dust t={t} k={ease(u, 0, 1)} />
    </>
  ) },
  down: { set: "office-dusk", draw: (u) => (
    <g transform={pull(1)}>
      <g opacity={1 - ease(u, 1, 2.5)}><Pile x={540} y={FEET} n={20} /><Pile x={880} y={FEET} n={40} grey /></g>
      <Rig x={540} y={FEET - 20 * 16 * (1 - ease(u, 0, 1.2))} s={0.85} pose={keyed(u, [[0, STAND], [0.6, P([-40, 20], [40, -20], [-30, 40], [20, -10], 0, 0, 30)], [1.2, STAND]])}
        face="calm" />
    </g>
  ) },
  table: { set: "living-room", draw: (u) => (
    <>
      <g transform={`translate(600 ${LOW - 181}) scale(0.8)`}>
        <rect x={-240} y={0} width={480} height={26} rx={6} fill="#7a5230" stroke={INK} strokeWidth={6} />
        <rect x={-220} y={26} width={18} height={200} fill="#5b3d24" /><rect x={202} y={26} width={18} height={200} fill="#5b3d24" />
        <path d="M -40 0 L -30 -60 L 30 -60 L 40 0 Z" fill="#f6efe0" stroke={INK} strokeWidth={5} />
        <path d="M -10 -80 q 10 -20 0 -40 M 14 -80 q 10 -20 0 -40" stroke="#c8c0b0" strokeWidth={5} fill="none" opacity={0.6 + 0.4 * Math.sin(u * 3)} />
      </g>
      <Rig x={300} y={LOW} s={LOW_S} pose={STAND} face="smile" />
    </>
  ) },
};

// kabad · "I'll start tomorrow": the alarm slapped, thirty days on the sofa, then the hill.
const KABAD: Record<string, Scene> = {
  hook: { set: "bedroom-night", draw: (u, t) => (
    <>
      <Bed x={430} y={1420} />
      <g transform="translate(210 1190)"><Head r={122} face={u < 1.6 ? "tired" : "asleep"} /></g>
      <Blanket x={430} y={1420} />
      <Alarm x={850} y={1250} t={t} ring={u < 1.4 ? 1 : 0} />
      <path d={`M 300 1290 Q ${lerp(400, 760, ease(u, 0.6, 1.2))} ${lerp(1200, 1180, ease(u, 0.6, 1.2))} ${lerp(420, 800, ease(u, 0.6, 1.2))} ${lerp(1300, 1230, ease(u, 0.6, 1.2))}`}
        stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" opacity={ease(u, 0.5, 0.6) * (1 - ease(u, 1.6, 1.8))} />
    </>
  ) },
  days: { set: "living-room", draw: (u) => {
    const day = Math.min(30, 1 + Math.floor(u * 11));
    return (
      <>
        <Sofa x={540} y={FEET - 40} />
        <Rig x={540} y={FEET - 60} s={0.85} pose={P([-30, 40], [40, -100], [-70, 80], [70, -80], -4)} face="flat" look={0.6}
          hand={<Phone />} />
        <Counter x={540} y={730} text={`${day}`} size={190} />
        <text x={540} y={820} textAnchor="middle" fontFamily={FONT.arabic} fontWeight={700} fontSize={64} fill="#fffaf0" stroke={INK} strokeWidth={5} paintOrder="stroke">يوم</text>
      </>
    );
  } },
  // the hill's path (hill-dawn): its foot at about (666, 1462), a bend at (750, 1294), another at (619, 1106). The figure
  // goes smaller as it climbs, and stays under the verse's translation (its head under about 1000).
  climb: { set: "hill-dawn", draw: (u) => {
    const [x, y, s] = along(u, [[0, 300, 1680, 0.62], [1.5, 660, 1490, 0.5]]);
    const slip = u > 0.8 && u < 1.2 ? 1 : 0;
    return <Rig x={x - slip * 30} y={y + slip * 24} s={s} pose={walking(u * 1.5, 34)} face={slip ? "shock" : "tired"} look={-0.3} />;
  } },
  top: { set: "hill-dawn", draw: (u) => {
    const [x, y, s] = along(u, [[0, 660, 1490, 0.5], [2, 748, 1330, 0.42], [4, 725, 1265, 0.38]]);
    return <Rig x={x} y={y} s={s} pose={walking(u * 1.3, 30)} face="tired" look={-0.3} />;
  } },
  look: { set: "hill-dawn", draw: (u) => {
    const [x, y, s] = along(u, [[0, 725, 1265, 0.38], [3, 630, 1140, 0.31]]);
    return (
      <Rig x={x} y={y} s={s} pose={u < 3 ? walking(u * 1.3, 30) : keyed(u, [[3, STAND], [3.6, P([-150, 10], [150, -10], [-8, 2], [8, -2])]])}
        face={u < 3 ? "tired" : "smile"} look={-0.3} />
    );
  } },
};

// ------------------------------------------------------------------------------------------------- the split screen

/** The divide: the same moment, lived two ways side by side (left and right halves; a thin line between them). */
const Divide: React.FC = () => <rect x={W / 2 - 3} y={0} width={6} height={H} fill="rgba(255,250,240,.75)" />;
const LEFT = 280;
const RIGHT = 800;
const FEET2 = 1600;

/** A grey cloud inside a glass head: `size` 0..1.3, `rain` 0..1, `dark` 0..1, `clear` 0..1. */
const InnerCloud: React.FC<{ t: number; size: number; rain: number; dark: number; clear: number }> = ({ t, size, rain, dark, clear }) => {
  const c = Math.round(lerp(190, 90, dark));
  return (
    <g opacity={1 - clear}>
      <g transform={`scale(${size})`}>
        {[[-30, -10, 44], [10, -26, 52], [44, -6, 40], [0, 8, 46]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={`rgb(${c},${c + 4},${c + 12})`} />)}
      </g>
      {rain > 0.01 ? Array.from({ length: 10 }, (_, i) => {
        const y = ((t * 220 + i * 37) % 90) + 30;
        return <line key={i} x1={-50 + i * 11} y1={y} x2={-54 + i * 11} y2={y + 16} stroke="#7fd0f0" strokeWidth={5} opacity={rain} />;
      }) : null}
    </g>
  );
};
const Mask: React.FC<{ k: number }> = ({ k }) => (
  <g opacity={k} transform="translate(0 20)">
    <ellipse rx={92} ry={70} fill="#f3e3d0" stroke={INK} strokeWidth={6} />
    <path d="M -50 18 Q 0 60 50 18" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx={-34} cy={-16} rx={10} ry={14} fill={INK} /><ellipse cx={34} cy={-16} rx={10} ry={14} fill={INK} />
  </g>
);
const Tear: React.FC<{ t: number; o: number }> = ({ t, o }) => (
  <path d={`M 40 ${10 + ((t * 60) % 80)} q -10 18 0 26 q 10 -8 0 -26 Z`} fill="#7fd0f0" stroke={INK} strokeWidth={3} opacity={o} />
);
const RAISED = P([-150, 40], [150, -40], [-80, 90], [80, -90], 0, -8, -150);   // sitting, both hands raised

const HUZN: Record<string, Scene> = {
  hook: { set: "room-soft", draw: (u, t) => (
    <>
      <Divide />
      {[LEFT, RIGHT].map((x) => (
        <Rig key={x} x={x} y={FEET2} s={0.72} pose={P([-12, 6], [40, -110], [-8, 2], [8, -2])} face="shock" hand={<Phone />}
          inside={<InnerCloud t={t} size={ease(u, 0.6, 1.6) * 0.8} rain={0} dark={0.3} clear={0} />} />
      ))}
    </>
  ) },
  react: { set: "room-soft", draw: (u, t) => (
    <>
      <Divide />
      <Rig x={LEFT} y={FEET2} s={0.72} pose={keyed(u, [[0, STAND], [0.8, P([-12, 6], [150, -150], [-8, 2], [8, -2])]])} face="sad"
        inside={<InnerCloud t={t} size={interpolate(u, [0, 5], [0.8, 1.35], CLAMP)} rain={0} dark={ease(u, 0, 4)} clear={0} />} />
      <g transform={`translate(${LEFT} ${FEET2 - 590 * 0.72})`}><Mask k={ease(u, 0.3, 0.8)} /></g>
      <Rig x={RIGHT} y={FEET2} s={0.72} pose={keyed(u, [[0, STAND], [1.6, STAND], [2.6, RAISED]])} face="sad"
        inside={<><InnerCloud t={t} size={0.8} rain={ease(u, 2.4, 3)} dark={0.3} clear={ease(u, 3.5, 5)} /><Tear t={t} o={ease(u, 0.4, 0.8)} /></>} />
    </>
  ) },
  tears: { set: "room-soft", draw: (_u, t) => (
    <>
      <Divide />
      <Rig x={LEFT} y={FEET2} s={0.72} pose={P([-12, 6], [150, -150], [-8, 2], [8, -2])} face="sad"
        inside={<InnerCloud t={t} size={1.35} rain={0} dark={1} clear={0} />} />
      <g transform={`translate(${LEFT} ${FEET2 - 590 * 0.72})`}><Mask k={1} /></g>
      <Rig x={RIGHT} y={FEET2} s={0.72} pose={RAISED} face="calm" />
    </>
  ) },
  jacob: { set: "room-soft", draw: (_u, t) => HUZN.tears.draw(0, t, "ar") },
  clear: { set: "room-soft", draw: (u, t) => (
    <>
      <Divide />
      {/* the one who hid it lowers his mask, cries, and his cloud empties too */}
      <Rig x={LEFT} y={FEET2} s={0.72} pose={keyed(u, [[0, P([-12, 6], [150, -150], [-8, 2], [8, -2])], [2, STAND], [5, RAISED]])} face={u < 3 ? "sad" : "calm"}
        inside={<><InnerCloud t={t} size={interpolate(u, [0, 8], [1.35, 0.8], CLAMP)} rain={ease(u, 2, 3)} dark={1 - ease(u, 4, 9)} clear={ease(u, 8, 12)} /><Tear t={t} o={ease(u, 2, 2.4) * (1 - ease(u, 9, 10))} /></>} />
      <g transform={`translate(${LEFT} ${FEET2 - 590 * 0.72 + ease(u, 0, 1.5) * 400})`}><Mask k={1 - ease(u, 0.5, 1.8)} /></g>
      <Rig x={RIGHT} y={FEET2} s={0.72} pose={keyed(u, [[0, RAISED], [3, STAND]])} face="smile" />
    </>
  ) },
};

/** The left one of « istikhara »: lists that pile up around him while the days go by. */
const Papers: React.FC<{ x: number; y: number; n: number; t: number }> = ({ x, y, n, t }) => (
  <g>
    {Array.from({ length: Math.round(n) }, (_, i) => (
      <g key={i} transform={`translate(${x + Math.sin(i * 2.3) * 140} ${y - (i % 5) * 50 - Math.floor(i / 5) * 18}) rotate(${Math.sin(i * 1.3 + t) * 14})`}>
        <rect x={-40} y={-26} width={80} height={52} rx={4} fill="#fffdf6" stroke={INK} strokeWidth={3} />
        <line x1={-26} x2={26} y1={-8} y2={-8} stroke="#9aa0aa" strokeWidth={4} /><line x1={-26} x2={16} y1={8} y2={8} stroke="#9aa0aa" strokeWidth={4} />
      </g>
    ))}
  </g>
);
/** Two doors drawn over each half (we know where they are): closing for the one who never chooses, one opening for the other. */
const Doors: React.FC<{ cx: number; shut: number; open: number }> = ({ cx, shut, open }) => (
  <g>
    {[-110, 110].map((dx, i) => {
      const x = cx + dx;
      const w = 170 * (1 - (i === 1 ? open * 0.85 : 0));
      return (
        <g key={i}>
          <rect x={x - 85} y={980} width={170} height={330} fill={i === 1 && open > 0.05 ? "#fff2c2" : "#3a2a22"} stroke={INK} strokeWidth={6} />
          <rect x={x - 85} y={980} width={w} height={330} fill={shut > 0.5 ? "#4a3a30" : "#8a5a3c"} stroke={INK} strokeWidth={6} />
          <circle cx={x - 85 + w - 22} cy={1150} r={9} fill={GOLD} />
          {shut > 0.5 ? <path d={`M ${x - 60} 1050 L ${x + 60} 1240 M ${x + 60} 1050 L ${x - 60} 1240`} stroke={RED} strokeWidth={10} opacity={shut} /> : null}
        </g>
      );
    })}
    {open > 0.05 ? <rect x={cx + 25} y={980} width={170} height={330} fill="#fff2c2" opacity={0.35 * open} /> : null}
  </g>
);
/** The praying silhouette of « إزاي أعملها؟ » on the right half, about as tall as the figures, on their floor. */
const PRAY_S = 0.72;
const PrayRight: React.FC<{ u: number }> = ({ u }) => (
  <g transform={`translate(${RIGHT - 520 * PRAY_S} ${FEET2 - 1336 * PRAY_S}) scale(${PRAY_S})`}>
    <Praying id="istikhara-pray" body={u < 0.4 ? QIYAM : twoProstrations(u, 0.4, QIYAM)} scale={1.2} />
  </g>
);
const ISTIKHARA: Record<string, Scene> = {
  hook: { set: "two-doors", draw: () => (
    <>
      <Divide />
      <Doors cx={LEFT} shut={0} open={0} /><Doors cx={RIGHT} shut={0} open={0} />
      <Rig x={LEFT} y={FEET2} s={0.6} pose={P([-20, 30], [40, -120], [-8, 2], [8, -2], 0, 10)} face="worried" look={-0.3} />
      <Rig x={RIGHT} y={FEET2} s={0.6} pose={P([-20, 30], [40, -120], [-8, 2], [8, -2], 0, 10)} face="worried" look={-0.3} />
    </>
  ) },
  doors: { set: "two-doors", draw: (u, t) => {
    const day = Math.min(30, 14 + Math.floor(u * 4));
    return (
      <>
        <Divide />
        <Doors cx={LEFT} shut={ease(u, 3.3, 3.7)} open={0} />
        <Papers x={LEFT} y={FEET2 - 80} n={interpolate(u, [0, 4], [2, 16], CLAMP)} t={t} />
        <Rig x={LEFT} y={FEET2} s={0.6} pose={keyed(u % 1.2, [[0, P([-60, 40], [60, -40], [-8, 2], [8, -2])], [0.6, P([-20, 80], [20, -80], [-8, 2], [8, -2])], [1.2, P([-60, 40], [60, -40], [-8, 2], [8, -2])]])}
          face={u < 3.4 ? "worried" : "shock"} />
        <Counter x={LEFT} y={860} text={`${day}`} size={110} />
        <text x={LEFT} y={920} textAnchor="middle" fontFamily={FONT.arabic} fontWeight={700} fontSize={44} fill="#fffaf0" stroke={INK} strokeWidth={4} paintOrder="stroke">يوم</text>
        <Doors cx={RIGHT} shut={0} open={0} />
        <PrayRight u={u} />
      </>
    );
  } },
  pray: { set: "two-doors", draw: (u, t) => (
    <>
      <Divide />
      <Doors cx={LEFT} shut={1} open={0} /><Papers x={LEFT} y={FEET2 - 80} n={16} t={t} />
      <Rig x={LEFT} y={FEET2} s={0.6} pose={P([-60, 40], [60, -40], [-8, 2], [8, -2])} face="sad" />
      <Doors cx={RIGHT} shut={0} open={ease(u, 1.5, 3)} />
      <Rig x={RIGHT - 60} y={FEET2} s={0.6} pose={keyed(u, [[0, RAISED], [1.2, STAND], [1.8, P([-12, 6], [80, -20], [-8, 2], [8, -2])]])} face="calm" />
    </>
  ) },
  open: { set: "two-doors", draw: (u, t) => (
    <>
      <Divide />
      <Doors cx={LEFT} shut={1} open={0} /><Papers x={LEFT} y={FEET2 - 80} n={16} t={t} />
      <Rig x={LEFT} y={FEET2} s={0.6} pose={P([-60, 40], [60, -40], [-8, 2], [8, -2])} face="flat" look={0.4} />
      <Doors cx={RIGHT} shut={0} open={1} />
      <g opacity={1 - ease(u, 2, 3)}><Rig x={lerp(RIGHT - 60, RIGHT + 110, ease(u, 0, 2))} y={lerp(FEET2, FEET2 - 290, ease(u, 0, 2))} s={lerp(0.6, 0.35, ease(u, 0, 2))} pose={walking(u)} face="smile" /></g>
    </>
  ) },
};

// --------------------------------------------------------------------------------------------- the animated words

/** The rumour, in the language of the version: the bubble of the first phone, then each forward changes a word. */
const RUMOUR: Record<string, { first: string; words: string[]; to: string[] }> = {
  ar: { first: "فلان", words: ["اتأخر عن الشغل", "اترفد", "سرق؟"], to: ["↪ 1", "↪ 12", "↪ 340"] },
  en: { first: "X", words: ["was late", "got fired", "stole?"], to: ["↪ 1", "↪ 12", "↪ 340"] },
};
/** A word changing letter by letter into another (k from 0 to 1): the letters of the old one give way to the new one. */
const morph = (from: string, to: string, k: number) => {
  const n = Math.max(from.length, to.length);
  const cut = Math.round(n * k);
  return (to.slice(0, cut) + from.slice(cut)).trim();
};
export const PhoneBig: React.FC<{ x: number; y: number; k: number; tilt?: number }> = ({ x, y, k, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${0.8 + 0.2 * k})`} opacity={0.35 + 0.65 * k}>
    <rect x={-120} y={-210} width={240} height={420} rx={34} fill="#1f2230" stroke={INK} strokeWidth={8} />
    <rect x={-104} y={-186} width={208} height={372} rx={20} fill="#2c3247" />
  </g>
);
const Bubble: React.FC<{ x: number; y: number; text: string; lang: string; red?: number; size?: number; o?: number }> = ({ x, y, text, lang, red = 0, size = 64, o = 1 }) => {
  const w = Math.max(260, text.length * size * (lang === "ar" ? 0.5 : 0.56) + 80);
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect x={-w / 2} y={-size} width={w} height={size * 1.9} rx={30} fill={red > 0.5 ? "#ffe4df" : "#dcf8c6"} stroke={INK} strokeWidth={5} />
      <text x={0} y={size * 0.22} textAnchor="middle" fontFamily={lang === "ar" ? FONT.arabic : FONT.latin} fontWeight={700} fontSize={size}
        fill={red > 0.5 ? RED : INK}>{text}</text>
    </g>
  );
};
const TABAYYUN: Record<string, Scene> = {
  hook: { set: "city-night-blur", draw: (_u, _t, lang) => {
    const r = RUMOUR[lang] ?? RUMOUR.ar;
    return (
      <>
        <PhoneBig x={540} y={1300} k={1} />
        <Bubble x={540} y={1260} text={`${r.first} ${r.words[0]}`} lang={lang} size={54} />
      </>
    );
  } },
  chain: { set: "city-night-blur", draw: (u, _t, lang) => {
    const r = RUMOUR[lang] ?? RUMOUR.ar;
    const hop = Math.min(2, Math.floor(u / 1.4));
    const k = ease(u - hop * 1.4, 0, 0.6);
    const xs = [250, 830, 300, 780];
    const ys = [1220, 1340, 1460, 1240];
    const word = hop === 0 ? morph(r.words[0], r.words[1], k) : hop === 1 ? morph(r.words[1], r.words[2], k) : r.words[2];
    const at = [lerp(xs[hop], xs[hop + 1], ease(u - hop * 1.4, 0, 0.5)), lerp(ys[hop], ys[hop + 1], ease(u - hop * 1.4, 0, 0.5))];
    const stamp = pop(u - 4.4);
    return (
      <>
        {xs.map((x, i) => <PhoneBig key={i} x={x} y={ys[i] + 60} k={i <= hop + 1 ? 1 : 0.3} tilt={i % 2 ? 8 : -8} />)}
        <Counter x={at[0]} y={at[1] - 140} text={r.to[hop]} size={56} color="#fffaf0" />
        <Bubble x={at[0]} y={at[1]} text={`${r.first} ${word}`} lang={lang} size={50} red={hop === 2 ? 1 : 0} />
        {u > 4.3 ? (
          <g transform={`translate(540 980) scale(${0.6 + 0.6 * stamp}) rotate(-8)`}>
            <text x={0} y={0} textAnchor="middle" fontFamily={lang === "ar" ? FONT.arabic : FONT.latin} fontWeight={700} fontSize={150} fill={RED}
              stroke={INK} strokeWidth={8} paintOrder="stroke">{r.words[2]}</text>
          </g>
        ) : null}
      </>
    );
  } },
  stop: { set: "city-night-blur", draw: (u, t, lang) => {
    const r = RUMOUR[lang] ?? RUMOUR.ar;
    return (
      <g transform={`translate(${540 + Math.sin(t * 40) * 6 * (1 - ease(u, 0, 1))} 980) scale(1.2) rotate(-8)`}>
        <text x={0} y={0} textAnchor="middle" fontFamily={lang === "ar" ? FONT.arabic : FONT.latin} fontWeight={700} fontSize={150} fill={RED}
          stroke={INK} strokeWidth={8} paintOrder="stroke">{r.words[2]}</text>
      </g>
    );
  } },
  // the verse: the rumour waits, small and grey, under the recitation (its words written by Trial, the recited one in gold)
  verse: { set: "city-night-blur", draw: (_u, _t, lang) => {
    const r = RUMOUR[lang] ?? RUMOUR.ar;
    return <Bubble x={540} y={1420} text={`${r.first} ${r.words[2]}`} lang={lang} size={44} red={1} o={0.55} />;
  } },
  undo: { set: "city-night-blur", draw: (u, _t, lang) => {
    const r = RUMOUR[lang] ?? RUMOUR.ar;
    const k = ease(u, 0, 2.4);
    const word = k < 0.5 ? morph(r.words[2], r.words[1], k * 2) : morph(r.words[1], r.words[0], (k - 0.5) * 2);
    return (
      <>
        <PhoneBig x={540} y={1340} k={1} />
        <Bubble x={540} y={1300} text={`${r.first} ${word}`} lang={lang} size={50} red={k < 0.5 ? 1 : 0} />
        {k > 0.98 ? <text x={760} y={1230} fontSize={90} fill="#5bd16a" stroke={INK} strokeWidth={4} paintOrder="stroke">✓</text> : null}
      </>
    );
  } },
};

// --------------------------------------------------------------------------------------------------- the pictures

export const picture = (scenes: Record<string, Scene>): Drawn => ({ t, show, since, lang = "ar" }) => {
  const ids = Object.keys(scenes);
  const cover = since(ids[0]) === since(ids[ids.length - 1]);
  const sets = Array.from(new Set(ids.map((id) => scenes[id].set)));
  return (
    <>
      <Defs />
      {sets.map((set) => <SetImage key={set} id={set} o={Math.min(1, ids.filter((id) => scenes[id].set === set).reduce((n, id) => n + show(id), 0))} />)}
      {ids.map((id) => {
        const o = show(id);
        if (o <= 0.001) return null;
        const u = cover ? 2 : t - since(id);
        return <g key={id} opacity={o}>{scenes[id].draw(u, t, lang)}</g>;
      })}
    </>
  );
};

export const HOOKS_PICTURES: Record<string, Drawn> = {
  juhr: picture(JUHR), ghina: picture(GHINA), kabad: picture(KABAD), huzn: picture(HUZN), istikhara: picture(ISTIKHARA), tabayyun: picture(TABAYYUN),
};

/** The bubble of « بس ربنا قال » for all six (the hook whole on the first frame); the verse higher, its translation above the
 * figures. The credits (reciter, translation, tafsir) at the bottom, under the figures' feet: at 1060 they went over a
 * head in every short (stills of 2026-12-02). A hadith's card stops above its translation (`cardRoom`). */
export const LAYOUT: LayoutOverride = {
  top: 330, size: 76, height: 330, left: 150, right: 150, verseTop: 320, verseSize: 62, verseComfortable: 140,
  sub: { top: 860, left: 100, right: 100, size: 38, rows: 3 }, credit: { top: 1722, size: 28 }, cardRoom: 452,
  bubble: { fill: "#f7ecd8", ink: INK, point: "#b0562f" },
};
export const HOOKS_LAYOUTS: Record<string, LayoutOverride> = Object.fromEntries(["juhr", "ghina", "kabad", "huzn", "istikhara", "tabayyun"].map((id) => [id, LAYOUT]));
