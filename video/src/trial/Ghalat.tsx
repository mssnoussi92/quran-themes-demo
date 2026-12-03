// « فاهمينها غلط » (docs/scripts/ghalat.md; the owner's idea and his four storyboards, 2026-12-02): the wrong version played
// without a word by our glass-headed figure, frozen, stamped « غلط », wound back, then the right one played while the verse
// is recited. The rig, the sets and the cross-fade are those of the hook pilot (Hooks.tsx). Only our anonymous figures
// are drawn (the white one, ours; grey ones, the others), with a simple face where it shows the difference (the owner's
// rule of 2026-11-19); nobody of a hadith or of the Quran, nothing of the unseen.
import React from "react";
import { interpolate } from "remotion";
import { FONT } from "../fonts";
import type { Face } from "./Bonhomme";
import {
  CLAMP, FEET, GOLD, H, INK, LAYOUT, along, LOW, LOW_S, P, RED, Rig, STAND, SetImage, W, Counter, Phone, Burst, ease, keyed, lerp, picture,
  pop, walking, type Pose, type Scene,
} from "./Hooks";
import type { Drawn, LayoutOverride } from "./Trial";

// -------------------------------------------------------------------------------------------------------- the camera

/** The camera pulls back (k from 0 to 1): everything drawn at FEET comes down to LOW and LOW_S, under the card, the
 * subtitles and the verse's translation (860 to about 1020). The painted set does not move. */
const cam = (k: number) => `translate(540 ${lerp(FEET, LOW, k)}) scale(${lerp(1, LOW_S, k)}) translate(-540 ${-FEET})`;

// ------------------------------------------------------------------------------------------- freeze, stamp, rewind

/** The stamp « غلط », pressed on the frozen picture. */
const Stamp: React.FC<{ k: number; o: number; lang: string }> = ({ k, o, lang }) => (
  <g transform={`translate(540 1130) rotate(-10) scale(${lerp(1.8, 1, k)})`} opacity={o * Math.min(1, k * 3)}>
    <rect x={-250} y={-125} width={500} height={220} rx={26} fill="rgba(255,240,235,.18)" stroke={RED} strokeWidth={16} />
    <text x={0} y={lang === "ar" ? 40 : 30} textAnchor="middle" fontFamily={lang === "ar" ? FONT.arabic : FONT.latin} fontWeight={700}
      fontSize={lang === "ar" ? 170 : 120} fill={RED}>{lang === "ar" ? "غلط" : "WRONG"}</text>
  </g>
);
/** The picture running backwards: bands of a tape wound back, and the sign ◀◀. */
const Tape: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g opacity={k}>
    {Array.from({ length: 7 }, (_, i) => {
      const y = ((t * 2600 + i * 311) % (H + 200)) - 100;
      return <rect key={i} x={0} y={y} width={W} height={10 + (i % 3) * 8} fill="#fffaf0" opacity={0.16} />;
    })}
    <g transform="translate(540 1420)">
      <rect x={-120} y={-62} width={240} height={124} rx={22} fill="rgba(20,20,28,.55)" />
      <path d="M 4 -40 L -62 0 L 4 40 Z M 78 -40 L 12 0 L 78 40 Z" fill="#fffaf0" />
    </g>
  </g>
);

type Step = { draw: Scene["draw"]; set: string; len: number };
const FREEZE = 0.55;
const BACK = 2.25;
/** The freeze, the stamp and the rewind of the wrong version (`steps`, in their order, each with how long it plays), back
 * to the second `land` of the first one. The picture holds still, greys, takes the stamp, then runs backwards. */
const rewinder = (steps: Step[], land: number, pull = true): Scene => ({
  set: steps[steps.length - 1].set,
  draw: (u, t, lang) => {
    const span = steps.reduce((n, s) => n + s.len, 0) - land;
    const k = interpolate(u, [FREEZE, BACK], [0, 1], CLAMP);
    let at = land + span * (1 - k);
    let i = 0;
    while (i < steps.length - 1 && at > steps[i].len) {
      at -= steps[i].len;
      i++;
    }
    const s = steps[i];
    const shake = u > FREEZE && u < BACK ? Math.sin(t * 90) * 9 : 0;
    const grey = ease(u, 0, 0.2) * (1 - ease(u, BACK, BACK + 0.3));
    return (
      <>
        {s.set !== steps[steps.length - 1].set ? <SetImage id={s.set} o={1} /> : null}
        <g transform={`translate(${shake} 0)`}><g transform={cam(pull ? ease(u, BACK, BACK + 0.35) : 0)}>{s.draw(Math.min(at, s.len), t, lang)}</g></g>
        <rect x={0} y={0} width={W} height={H} fill="#8a8a8a" opacity={0.85 * grey} style={{ mixBlendMode: "saturation" }} />
        <rect x={0} y={0} width={W} height={H} fill="#10121a" opacity={0.18 * grey} />
        <Tape t={t} k={ease(u, FREEZE - 0.05, FREEZE + 0.1) * (1 - ease(u, BACK - 0.1, BACK + 0.1))} />
        <Stamp k={pop(u - 0.08)} o={1 - ease(u, FREEZE + 0.3, FREEZE + 0.7)} lang={lang} />
      </>
    );
  },
});

// ------------------------------------------------------------------------------------------------------------ props

/** Steam out of a hot head: puffs rising and swelling, `k` how hot. */
const Steam: React.FC<{ x: number; y: number; t: number; k: number }> = ({ x, y, t, k }) =>
  k <= 0.01 ? null : (
    <g opacity={Math.min(1, k * 1.5)}>
      {Array.from({ length: 6 }, (_, i) => {
        const v = (t * 0.9 + i / 6) % 1;
        const side = i % 2 ? 1 : -1;
        return <circle key={i} cx={x + side * (80 + v * 60)} cy={y - v * 240} r={(24 + v * 46) * (0.6 + 0.4 * k)} fill="#f4f6fa" stroke="#9aa3b2" strokeWidth={5}
          opacity={Math.min(1, (1 - v) * 1.6)} />;
      })}
    </g>
  );
/** The shout: a zigzag bubble full of signs, no word. */
const Zigzag: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  const pts = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const r = i % 2 ? 130 : 175;
    return `${(Math.cos(a) * r * 1.35).toFixed(1)} ${(Math.sin(a) * r * 0.8).toFixed(1)}`;
  }).join(" L ");
  return (
    <g transform={`translate(${x + Math.sin(t * 50) * 5 * k} ${y}) scale(${k})`} opacity={k > 0.02 ? 1 : 0}>
      <path d={`M ${pts} Z`} fill="#fff4d6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={30} textAnchor="middle" fontFamily={FONT.latin} fontWeight={700} fontSize={92} fill={RED}>#@!%</text>
    </g>
  );
};
const Crown: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${lerp(y - 420, y, k)})`} opacity={k > 0.01 ? 1 : 0}>
    <path d="M -72 0 L -82 -78 L -40 -38 L 0 -96 L 40 -38 L 82 -78 L 72 0 Z" fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-82, 0, 82].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -96 : -78} r={10} fill="#ff7a5c" stroke={INK} strokeWidth={4} />)}
  </g>
);
/** Breathing: a ring that swells and empties, `k` from 0 to 1 over one breath. */
const Breath: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  const r = 40 + 180 * Math.sin(Math.PI * Math.min(1, Math.max(0, k)));
  return k <= 0 || k >= 1 ? null : <circle cx={x} cy={y} r={r} fill="none" stroke="#bfe8ff" strokeWidth={10} opacity={0.75} />;
};
const Loaf: React.FC = () => (
  <g><ellipse rx={54} ry={34} fill="#d89a4e" stroke={INK} strokeWidth={5} />
    <path d="M -28 -12 q 8 10 0 22 M 0 -18 q 8 14 0 30 M 28 -12 q 8 10 0 22" stroke="#a56a2a" strokeWidth={5} fill="none" /></g>
);
const Coin: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <g>
    {glow > 0 ? <circle r={70} fill="#ffe9a3" opacity={0.45 * glow} /> : null}
    <circle r={24} fill={GOLD} stroke={INK} strokeWidth={5} /><circle r={13} fill="none" stroke="#c49422" strokeWidth={4} />
  </g>
);
const Wallet: React.FC<{ lock?: number }> = ({ lock = 0 }) => (
  <g transform="rotate(-8)">
    <rect x={-46} y={-32} width={92} height={64} rx={12} fill="#7a4e2e" stroke={INK} strokeWidth={6} />
    <path d="M -46 -6 L 46 -6" stroke="#5a361e" strokeWidth={5} />
    {lock > 0.01 ? (
      <g transform={`translate(0 ${-6 - 20 * (1 - lock)}) scale(${0.8 + 0.2 * lock})`}>
        <path d="M -16 -6 L -16 -22 Q 0 -40 16 -22 L 16 -6" stroke={INK} strokeWidth={7} fill="none" />
        <rect x={-24} y={-8} width={48} height={40} rx={7} fill="#c9a24a" stroke={INK} strokeWidth={5} />
      </g>
    ) : null}
  </g>
);
/** The donation box on the mosque's wall: wood, a slot, no word. */
const BoxOnWall: React.FC<{ x: number; y: number; chime?: number }> = ({ x, y, chime = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-95} y={-120} width={190} height={240} rx={14} fill="#2f6b4f" stroke={INK} strokeWidth={8} />
    <rect x={-50} y={-86} width={100} height={14} rx={6} fill="#10261c" />
    <path d="M -70 -10 L 70 -10 M -70 50 L 70 50" stroke="#24533d" strokeWidth={6} />
    {chime > 0.01 ? <circle cx={0} cy={-80} r={40 + 60 * chime} fill="none" stroke={GOLD} strokeWidth={6} opacity={1 - chime} /> : null}
  </g>
);
const StarGold: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y - 120 * k}) scale(${0.4 + 0.6 * k})`} opacity={Math.min(1, k * 3)}>
    <circle r={60} fill="#fff1b8" opacity={0.35} />
    <path d="M 0 -44 L 12 -14 L 44 -12 L 18 8 L 28 40 L 0 22 L -28 40 L -18 8 L -44 -12 L -12 -14 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
  </g>
);

// ---------------------------------------------------------------------------------------------------------- poses

const SHOUT = P([-30, 20], [130, -60], [-12, 6], [14, -6], -4, 6);
const AKIMBO = P([-55, 105], [55, -105], [-12, 4], [12, -4], -8, -8);
const BREATHE = P([-34, 18], [34, -18], [-8, 2], [8, -2], 0, -6);
const GO_ON = P([-12, 6], [78, -18], [-8, 2], [8, -2], 6, 4);          // flipped: the open hand towards the counter
const HOLD = P([-12, 6], [30, -150], [-8, 2], [8, -2], 0, 10);         // something held before the chest, looked at
const CARRY = P([-12, 6], [50, -30], [-8, 2], [8, -2], 0, 0);          // something carried at the side
const EAR = P([-12, 6], [110, 50], [-8, 2], [8, -2], 0, -4);           // a phone at the ear
const CROSSED = P([-20, 112], [20, -112], [-8, 2], [8, -2], -4, -4);
const GIVE = P([-12, 6], [70, -10], [-8, 2], [8, -2], 8, 8);           // flipped: the hand out to the left
const HUG = P([30, 110], [-30, -110], [-8, 2], [8, -2], 6, 8);
const WAVE = P([-12, 6], [150, -40], [-8, 2], [8, -2], 0, 0);
const KNOCK = P([-12, 6], [80, -40], [-8, 2], [8, -2], 6, 0);

const face = (u: number, keys: [number, Face][]): Face => keys.reduce<Face>((f, [at, k]) => (u >= at ? k : f), keys[0][1]);

// ------------------------------------------------------------------------------------- 1 · qawi · the strong one

// The queue on the bakery's sidewalk: the counter is on the left, he waits at ME, the other walks in and stops at CUT.
const ME = 600;
const CUT = 300;
/** The other walks in from the right and stops in front of him, at CUT. */
const cutter = (u: number) => {
  const x = u < 0.8 ? 1220 : lerp(1220, CUT, ease(u, 0.8, 2.6));
  return <Rig x={x} y={FEET} s={0.96} pose={u < 2.6 ? walking(u * 1.3) : STAND} face={u < 2.6 ? "sly" : "flat"} tone="grey" scarf={false} flip />;
};
const qawiStart = (u: number) => (
  <>
    {cutter(u)}
    <Rig x={ME} y={FEET} pose={STAND} face={face(u, [[0, "flat"], [2.3, "shock"]])} look={u < 2.3 ? 0 : -0.2} flip />
  </>
);
const QAWI_HOOK: Scene["draw"] = (u) => qawiStart(u);
const QAWI_SHOUT: Scene["draw"] = (u, t) => {
  const shrink = ease(u, 1.2, 2.4);
  return (
    <>
      <Rig x={lerp(CUT, CUT - 120, shrink)} y={FEET} s={lerp(0.96, 0.6, shrink)} pose={STAND} face={u < 1.2 ? "flat" : "shock"} tone="grey" scarf={false} flip />
      <Rig x={ME} y={FEET} pose={keyed(u, [[0, STAND], [0.9, SHOUT]])} face={u < 0.9 ? "angry" : "shout"} flip
        inside={<circle r={130} fill="#ff4d3a" opacity={0.25 + 0.3 * ease(u, 0, 0.9)} />} />
      <Steam x={ME} y={FEET - 700} t={t} k={ease(u, 0.1, 0.6)} />
      <Zigzag x={ME - 360} y={FEET - 900} k={pop(u - 0.95)} t={t} />
    </>
  );
};
const QAWI_CROWN: Scene["draw"] = (u, t) => (
  <>
    <Rig x={CUT - 120} y={FEET} s={0.6} pose={STAND} face="sad" tone="grey" scarf={false} flip />
    <Rig x={ME} y={FEET} pose={keyed(u, [[0, SHOUT], [0.4, AKIMBO]])} face={u < 0.4 ? "shout" : "sly"} flip
      inside={<circle r={130} fill="#ff4d3a" opacity={0.55 * (1 - ease(u, 0, 1))} />} />
    <Steam x={ME} y={FEET - 700} t={t} k={1 - ease(u, 0, 0.8)} />
    <Crown x={ME + 40} y={FEET - 708} k={ease(u, 0.15, 0.5)} />
    <Burst x={ME + 190} y={FEET - 820} k={pop(u - 0.5)} />
  </>
);
const QAWI: Record<string, Scene> = {
  hook: { set: "bakery-front", draw: QAWI_HOOK },
  wrong1: { set: "bakery-front", draw: QAWI_SHOUT },
  wrong2: { set: "bakery-front", draw: QAWI_CROWN },
  rewind: rewinder([{ draw: QAWI_HOOK, set: "bakery-front", len: 4.6 }, { draw: QAWI_SHOUT, set: "bakery-front", len: 3.35 },
    { draw: QAWI_CROWN, set: "bakery-front", len: 3.35 }], 1.9),
  // the card, the meaning, « وربنا قال: »: the other cuts in again, the steam starts to rise
  again: { set: "bakery-front", draw: (u, t) => (
    <g transform={cam(1)}>
      {cutter(1.9 + Math.min(u * 0.7, 0.9))}
      <Rig x={ME} y={FEET} pose={STAND} face={u < 3 ? "shock" : "angry"} flip
        inside={<circle r={130} fill="#ff4d3a" opacity={0.3 * ease(u, 3, 8)} />} />
      <Steam x={ME} y={FEET - 700} t={t} k={0.6 * ease(u, 4, 9)} />
    </g>
  ) },
  // 3:134: three breaths, the steam falls, a smile and the open hand « go on »; the other, embarrassed, steps behind him
  right: { set: "bakery-front", draw: (u, t) => {
    const back = ease(u, 12, 16);
    const calm = ease(u, 1, 9);
    return (
      <g transform={cam(1)}>
        <Rig x={lerp(CUT, 900, back)} y={FEET} s={0.96} pose={u > 12 && u < 16 ? walking(u * 1.3) : STAND} face={u < 10 ? "flat" : "worried"}
          tone="grey" scarf={false} flip={u < 12} />
        <Rig x={ME} y={FEET} pose={keyed(u, [[0, STAND], [1, BREATHE], [9, BREATHE], [10, STAND], [10.8, GO_ON], [13, GO_ON], [14, STAND]])}
          face={face(u, [[0, "angry"], [6, "calm"], [10.4, "smile"]])} flip
          inside={<circle r={130} fill="#ff4d3a" opacity={0.3 * (1 - calm)} />} />
        <Steam x={ME} y={FEET - 700} t={t} k={0.6 * (1 - calm)} />
        {[1, 4, 7].map((at) => <Breath key={at} x={ME} y={FEET - 420} k={(u - at) / 2.6} />)}
      </g>
    );
  } },
  end: { set: "bakery-front", draw: (u) => (
    <g transform={cam(1)}>
      <Rig x={900} y={FEET} s={0.96} pose={STAND} face="calm" tone="grey" scarf={false} flip />
      <Rig x={ME - 120 * ease(u, 0, 1.5)} y={FEET} pose={keyed(u, [[0, STAND], [1.5, CARRY]])} face="smile" flip
        hand={u > 1.5 ? <g transform="scale(1.3)"><Loaf /></g> : null} />
    </g>
  ) },
};

// --------------------------------------------------------------------------------- 2 · yasal · the one who asks

// Two lit windows of two neighbouring buildings, drawn over the night city; a figure in each, seen to the waist.
const WIN: [number, number][] = [[275, 1250], [805, 1250]];
const WW = 380;
const WH = 470;
const Window: React.FC<{ x: number; y: number; id: string; warm: number; children: React.ReactNode }> = ({ x, y, id, warm, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-WW / 2 - 26} y={-WH / 2 - 26} width={WW + 52} height={WH + 52} rx={10} fill="#3a3340" stroke={INK} strokeWidth={8} />
    <clipPath id={`win-${id}`}><rect x={-WW / 2} y={-WH / 2} width={WW} height={WH} /></clipPath>
    <g clipPath={`url(#win-${id})`}>
      <rect x={-WW / 2} y={-WH / 2} width={WW} height={WH} fill={`rgb(${Math.round(lerp(196, 255, warm))},${Math.round(lerp(178, 214, warm))},${Math.round(lerp(150, 150, warm))})`} />
      {children}
    </g>
    <rect x={-WW / 2 - 40} y={WH / 2} width={WW + 80} height={34} rx={6} fill="#5a4f5e" stroke={INK} strokeWidth={6} />
  </g>
);
/** The calendar on his wall: pages torn off one by one, flying away. */
const Calendar: React.FC<{ x: number; y: number; n: number; f: number }> = ({ x, y, n, f }) => (
  <g transform={`translate(${x} ${y}) scale(1.45)`}>
    <rect x={-44} y={-52} width={88} height={104} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <rect x={-44} y={-52} width={88} height={22} rx={6} fill={RED} />
    {Array.from({ length: n }, (_, i) => {
      const v = Math.max(0, Math.min(1, f - i));
      return v <= 0 || v >= 1 ? null : (
        <rect key={i} x={-40 + v * 160} y={-28 - v * 200 + v * v * 120} width={80} height={76} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={4}
          transform={`rotate(${v * 200})`} opacity={1 - v} />
      );
    })}
  </g>
);
/** The wall of ice between the two windows: `k` how high, `melt` how far gone. */
const Ice: React.FC<{ k: number; melt: number; t: number }> = ({ k, melt, t }) => {
  const h = 760 * k * (1 - melt);
  return h <= 2 && melt <= 0 ? null : (
    <g>
      <path d={`M 470 1520 L 470 ${1520 - h} L 500 ${1520 - h - 30} L 540 ${1520 - h + 10} L 580 ${1520 - h - 40} L 610 ${1520 - h} L 610 1520 Z`}
        fill="#bfe6ff" opacity={0.78} stroke="#e9f7ff" strokeWidth={6} />
      <path d={`M 500 1500 L 520 ${1540 - h} M 570 1500 L 585 ${1560 - h}`} stroke="#ffffff" strokeWidth={6} opacity={0.6} />
      {melt > 0 && melt < 1 ? [0, 1, 2, 3].map((i) => {
        const v = (t * 0.8 + i / 4) % 1;
        return <path key={i} d={`M ${490 + i * 34} ${1520 - h + 40 + v * (h + 60)} q -8 14 0 22 q 8 -8 0 -22 Z`} fill="#7fd0f0" opacity={1 - v} />;
      }) : null}
      {melt > 0 ? <ellipse cx={540} cy={1530} rx={30 + 110 * melt} ry={14} fill="#7fd0f0" opacity={0.55} /> : null}
    </g>
  );
};
const inWindow = (side: 0 | 1, pose: Pose, f: Face, hand?: React.ReactNode) => (
  <Rig x={side ? 70 : -70} y={WH / 2 + 200} s={0.82} pose={pose} face={f} tone={side ? "grey" : "white"} scarf={!side} flip={!side} hand={hand} />
);
const yasalFrame = (o: { me: Pose; meFace: Face; meHand?: React.ReactNode; other: Pose; otherFace: Face; otherHand?: React.ReactNode;
  cal?: number; ice?: number; melt?: number; warm?: number; t: number; line?: number }) => (
  <>
    <Window x={WIN[0][0]} y={WIN[0][1]} id="me" warm={o.warm ?? 0}>
      <Calendar x={100} y={-150} n={6} f={o.cal ?? 0} />
      {inWindow(0, o.me, o.meFace, o.meHand)}
    </Window>
    <Window x={WIN[1][0]} y={WIN[1][1]} id="other" warm={o.warm ?? 0}>{inWindow(1, o.other, o.otherFace, o.otherHand)}</Window>
    <Ice k={o.ice ?? 0} melt={o.melt ?? 0} t={o.t} />
    {(o.line ?? 0) > 0.01 ? (
      <path d={`M 420 1080 Q 540 ${980 - 30 * o.line!} 660 1080`} stroke={GOLD} strokeWidth={8} fill="none" strokeDasharray="18 16" opacity={o.line} />
    ) : null}
  </>
);
const YASAL_HOOK: Scene["draw"] = (_u, t) => yasalFrame({ me: HOLD, meFace: "flat", meHand: <Phone />, other: HOLD, otherFace: "flat", otherHand: <Phone />, t });
const YASAL_WAIT: Scene["draw"] = (u, t) =>
  yasalFrame({ me: HOLD, meFace: u < 1.5 ? "flat" : "worried", meHand: <Phone glow={0.4} />, other: HOLD, otherFace: u < 1.5 ? "flat" : "worried",
    otherHand: <Phone glow={0.4} />, cal: u * 2, t });
const YASAL_ICE: Scene["draw"] = (u, t) =>
  yasalFrame({ me: keyed(u, [[0, HOLD], [0.5, CROSSED]]), meFace: u < 0.5 ? "worried" : "flat", meHand: u < 0.4 ? <Phone glow={0.2} /> : null,
    other: keyed(u, [[0.2, HOLD], [0.7, CROSSED]]), otherFace: u < 0.7 ? "worried" : "flat", otherHand: u < 0.6 ? <Phone glow={0.2} /> : null,
    cal: 6, ice: ease(u, 1.1, 2.6), t });
const YASAL: Record<string, Scene> = {
  hook: { set: "city-night-blur", draw: YASAL_HOOK },
  wrong1: { set: "city-night-blur", draw: YASAL_WAIT },
  wrong2: { set: "city-night-blur", draw: YASAL_ICE },
  rewind: rewinder([{ draw: YASAL_HOOK, set: "city-night-blur", len: 4.6 }, { draw: YASAL_WAIT, set: "city-night-blur", len: 3.35 },
    { draw: YASAL_ICE, set: "city-night-blur", len: 3.35 }], 4.2),
  // he takes his phone again, his thumb hesitates; the ice starts to grow again, slowly
  again: { set: "city-night-blur", draw: (u, t) => (
    <g transform={cam(1)}>
      {yasalFrame({ me: HOLD, meFace: u < 4 ? "flat" : "worried", meHand: <Phone glow={0.6 + 0.4 * Math.sin(u * 3)} />, other: HOLD, otherFace: "flat",
        otherHand: <Phone glow={0.3} />, ice: 0.5 * ease(u, 3, 10), t })}
    </g>
  ) },
  // 41:34: he calls first; the other's phone lights, he hesitates, picks up, smiles; the ice melts drop by drop
  right: { set: "city-night-blur", draw: (u, t) => (
    <g transform={cam(1)}>
      {yasalFrame({ me: keyed(u, [[0, HOLD], [1.2, EAR]]), meFace: face(u, [[0, "worried"], [1.2, "hope"], [7, "smile"]]), meHand: <Phone glow={1} />,
        other: keyed(u, [[0, HOLD], [5.5, HOLD], [6.4, EAR]]), otherFace: face(u, [[0, "flat"], [2.4, "shock"], [4, "worried"], [7, "smile"]]),
        otherHand: <Phone glow={u > 2.2 && u < 6.4 ? 0.6 + 0.4 * Math.sin(u * 14) : 0.3} />, ice: 0.5, melt: ease(u, 6, 14), warm: ease(u, 7, 10),
        line: ease(u, 6.4, 7.4), t })}
    </g>
  ) },
  end: { set: "city-night-blur", draw: (_u, t) => (
    <g transform={cam(1)}>
      {yasalFrame({ me: EAR, meFace: "smile", meHand: <Phone glow={1} />, other: EAR, otherFace: "smile", otherHand: <Phone glow={1} />, warm: 1, line: 1, t })}
    </g>
  ) },
};

// --------------------------------------------------------------------------------------------- 3 · sadaqa · charity

// The box is fixed on the painted wall (the plain stone between the doorway and the corner of mosque-street): it is drawn
// outside the camera, which pulls back only the figures; the coin's flight is aimed at it through `uncam`.
const BOX: [number, number] = [420, 1170];
const SX = 640;
/** Where a point of the screen is inside the camera pulled back (cam(1)). */
const uncam = ([x, y]: [number, number]): [number, number] => [540 + (x - 540) / LOW_S, FEET + (y - LOW) / LOW_S];
const SLOT = uncam([BOX[0], BOX[1] - 80]);
/** A scene of sadaqa with the box on the wall, under the figures and under the rewind's grey veil. */
const onWall = (s: Scene): Scene => ({ set: s.set, draw: (u, t, lang) => <><BoxOnWall x={BOX[0]} y={BOX[1]} />{s.draw(u, t, lang)}</> });
const SADAQA_HOOK: Scene["draw"] = (u) => (
  <>
    <Rig x={lerp(1000, SX, ease(u, 0, 2.6))} y={FEET} pose={u < 2.6 ? walking(u * 1.2) : HOLD} face={u < 2.8 ? "flat" : "worried"} look={u > 2.8 ? 0.3 : 0}
      flip hand={<Wallet />} />
  </>
);
const SADAQA_COIN: Scene["draw"] = (u) => {
  const out = ease(u, 0.5, 1.0) * (1 - ease(u, 2.0, 2.6));
  return (
    <>
        <Rig x={SX} y={FEET} pose={HOLD} face={face(u, [[0, "worried"], [1.2, "flat"], [2.1, "sly"]])} look={0.3} flip
        hand={<g><Wallet />{out > 0.02 ? <g transform={`translate(${-20 - 40 * out} ${-30 - 60 * out})`}><Coin /></g> : null}</g>} />
      <Counter x={SX + 210} y={FEET - 640} text="100" o={pop(u - 0.1)} />
    </>
  );
};
const SADAQA_LOCK: Scene["draw"] = (u) => (
  <>
    <Rig x={lerp(SX, 940, ease(u, 1.4, 3.35))} y={FEET} pose={u < 1.4 ? HUG : walking(u * 2.2, 34)} face={u < 1.5 ? "sly" : "worried"} flip
      hand={<Wallet lock={ease(u, 0.7, 0.95)} />} />
    <Counter x={lerp(SX, 940, ease(u, 1.4, 3.35)) + 210} y={FEET - 640} text="100" o={1 - ease(u, 1.6, 2.4)} />
  </>
);
const SADAQA: Record<string, Scene> = {
  hook: onWall({ set: "mosque-street", draw: SADAQA_HOOK }),
  wrong1: onWall({ set: "mosque-street", draw: SADAQA_COIN }),
  wrong2: onWall({ set: "mosque-street", draw: SADAQA_LOCK }),
  rewind: onWall(rewinder([{ draw: SADAQA_HOOK, set: "mosque-street", len: 4.6 }, { draw: SADAQA_COIN, set: "mosque-street", len: 3.35 },
    { draw: SADAQA_LOCK, set: "mosque-street", len: 3.35 }], 3.4)),
  // he stands at the box again and takes the coin out, slowly
  again: onWall({ set: "mosque-street", draw: (u) => (
    <g transform={cam(1)}>
      <Rig x={SX} y={FEET} pose={HOLD} face={face(u, [[0, "worried"], [6, "calm"]])} look={0.3} flip
        hand={<g><Wallet />{u > 3 ? <g transform={`translate(${-20 - 40 * ease(u, 3, 5)} ${-30 - 60 * ease(u, 3, 5)})`}><Coin /></g> : null}</g>} />
      <Counter x={SX + 210} y={FEET - 640} text="100" />
    </g>
  ) }),
  // 34:39: the coin into the box, the counter down to 99… a coin of light back into the wallet, a small gold star above him
  right: { set: "mosque-street", draw: (u, t) => {
    const fly = ease(u, 0.8, 2.2);
    const gone = u > 2.2;
    const back = ease(u, 6, 9);
    return (
      <>
      <BoxOnWall x={BOX[0]} y={BOX[1]} chime={u > 2.2 && u < 3.4 ? (u - 2.2) / 1.2 : 0} />
      <g transform={cam(1)}>
        <Rig x={lerp(SX, 760, ease(u, 14, 20))} y={FEET} pose={u > 14 && u < 20 ? walking(u * 1.2) : keyed(u, [[0, HOLD], [0.6, GIVE], [2.6, HOLD]])}
          face={face(u, [[0, "calm"], [2.4, "smile"]])} flip hand={<Wallet />} />
        {!gone ? (
          <g transform={`translate(${lerp(SX - 200, SLOT[0], fly)} ${lerp(FEET - 360, SLOT[1], fly) - Math.sin(Math.PI * fly) * 160})`}><Coin /></g>
        ) : null}
        <Counter x={lerp(SX, 760, ease(u, 14, 20)) + 210} y={FEET - 640} text={u < 2.4 ? "100" : "99"} color={u > 2.4 && u < 4 ? "#ffb4a6" : GOLD} />
        {back > 0.01 && back < 0.99 ? (
          <g transform={`translate(${lerp(540, SX - 60, back)} ${lerp(700, FEET - 360, back)})`}><Coin glow={1} /></g>
        ) : null}
        <StarGold x={lerp(SX, 760, ease(u, 14, 20)) + 120} y={FEET - 640} k={ease(u, 10, 13)} />
        {u > 9 ? <circle cx={lerp(SX, 760, ease(u, 14, 20)) - 60} cy={FEET - 360} r={70 + 8 * Math.sin(t * 4)} fill="#ffe9a3" opacity={0.3 * (1 - ease(u, 9, 14))} /> : null}
      </g>
      </>
    );
  } },
  end: onWall({ set: "mosque-street", draw: () => (
    <g transform={cam(1)}>
      <Rig x={760} y={FEET} pose={HOLD} face="smile" flip hand={<Wallet />} />
      <Counter x={760 + 210} y={FEET - 640} text="99" />
      <StarGold x={760 + 120} y={FEET - 640} k={1} />
    </g>
  ) }),
};

// ----------------------------------------------------------------------------------------- 4 · miskin · the poor

// The landing (stair-landing): the neighbour's door is the painted one on the left (x 256-496, y 636-1272, its handle on
// the right), the stairs on the right. The figures stand in the foreground, low and small enough that a head never goes
// over the card or the translation (860 to about 1060): no camera here, the drawn door must stay on the painted one.
const DOOR_X = 376;
const DOOR_W = 240;
const DOOR_TOP = 636;
const DOOR_BOT = 1272;
const FG = 1630;            // the foreground's ground
const FG_S = 0.76;          // a head's top at FG - 712 * FG_S = 1089
const AT_DOOR: [number, number] = [DOOR_X + 20, DOOR_BOT + 8];
/** The neighbour's door, drawn over the painted one only when it moves: `open` 0 shut (the painting), 1 open (the inside
 * dark, the leaf turned on its hinge, on the left); `light`: the cold light of the fridge under the door; `warm`: the
 * light of the open door. */
const Door: React.FC<{ open: number; light?: number; warm?: number }> = ({ open, light = 0, warm = 0 }) => {
  const x0 = DOOR_X - DOOR_W / 2;
  const h = DOOR_BOT - DOOR_TOP;
  const leaf = DOOR_W * (1 - 0.82 * open);
  return (
    <g>
      {open > 0.01 ? (
        <>
          <rect x={x0} y={DOOR_TOP} width={DOOR_W} height={h} fill={warm > 0 ? "#3a2a1c" : "#1c1612"} />
          {warm > 0 ? <rect x={x0} y={DOOR_TOP} width={DOOR_W} height={h} fill="#ffcf7a" opacity={0.55 * warm} /> : null}
          <rect x={x0} y={DOOR_TOP} width={leaf} height={h} fill="#a95b2d" stroke="#5e2f17" strokeWidth={6} />
          <circle cx={x0 + leaf - 26} cy={DOOR_TOP + h * 0.58} r={9} fill="#cfcfcf" stroke={INK} strokeWidth={3} />
        </>
      ) : null}
      {light > 0.01 ? (
        <>
          <rect x={x0 + 6} y={DOOR_BOT - 12} width={DOOR_W - 12} height={13} fill="#f2fdff" opacity={light} />
          <path d={`M ${x0} ${DOOR_BOT} L ${x0 - 70} ${DOOR_BOT + 70} L ${x0 + DOOR_W + 70} ${DOOR_BOT + 70} L ${x0 + DOOR_W} ${DOOR_BOT} Z`}
            fill="#dff6ff" opacity={0.55 * light} />
        </>
      ) : null}
      {warm > 0.01 ? (
        <path d={`M ${x0} ${DOOR_BOT} L ${x0 - 120} ${DOOR_BOT + 140} L ${x0 + DOOR_W + 120} ${DOOR_BOT + 140} L ${x0 + DOOR_W} ${DOOR_BOT} Z`}
          fill="#ffd98a" opacity={0.35 * warm} />
      ) : null}
    </g>
  );
};
/** What the door hides, seen through it: an open fridge, empty, its light on, and a bill on the table. */
const Behind: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * k})`} opacity={k}>
      <circle r={190} fill="#26303c" stroke="#fffaf0" strokeWidth={10} />
      <clipPath id="behind"><circle r={180} /></clipPath>
      <g clipPath="url(#behind)">
        <rect x={-150} y={-150} width={170} height={300} rx={14} fill="#e8f2f6" stroke={INK} strokeWidth={6} />
        <rect x={-136} y={-136} width={142} height={270} fill="#f9fdff" />
        <circle cx={-65} cy={-120} r={70} fill="#dff6ff" opacity={0.6} />
        {[-60, 0, 60].map((y2) => <path key={y2} d={`M -132 ${y2} L 2 ${y2}`} stroke="#aac4d0" strokeWidth={5} />)}
        <rect x={30} y={60} width={160} height={20} fill="#7a5230" />
        <g transform="translate(110 30) rotate(-8)">
          <rect x={-46} y={-30} width={92} height={60} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={4} />
          {[-12, 2, 16].map((y2) => <path key={y2} d={`M -32 ${y2} L ${y2 === 16 ? 6 : 30} ${y2}`} stroke={y2 === 16 ? RED : "#9a9a9a"} strokeWidth={5} />)}
        </g>
      </g>
      <path d="M 120 150 L 170 210" stroke="#fffaf0" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
/** The worn shoes, seen close: a hole in each sole. */
const Shoes: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}>
      <circle r={130} fill="#f2e6d4" stroke="#fffaf0" strokeWidth={10} />
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 52} 20)`}>
          <path d="M -44 -20 Q -38 -48 0 -44 Q 38 -38 44 0 L 44 22 L -44 22 Z" fill="#5a4636" stroke={INK} strokeWidth={6} />
          <ellipse cx={d * 10} cy={8} rx={11} ry={8} fill="#f2e6d4" stroke={INK} strokeWidth={3} />
          <path d="M -30 -24 l 12 8 M 10 -32 l 10 10" stroke="#3a2a1e" strokeWidth={4} />
        </g>
      ))}
    </g>
  );
const Bag: React.FC = () => (
  <g>
    <path d="M -54 -60 L 54 -60 L 64 60 L -64 60 Z" fill="#d8b98a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={-18} cy={-70} rx={34} ry={18} fill="#d89a4e" stroke={INK} strokeWidth={4} />
    <circle cx={26} cy={-74} r={20} fill="#e0573e" stroke={INK} strokeWidth={4} />
    <path d="M 8 -96 q 10 -16 24 -6" stroke="#3c8a3c" strokeWidth={6} fill="none" />
  </g>
);
const NX = 360;             // the neighbour, in front of his door
const MX = 790;             // him, in front of the stairs
const ASKER = P([-12, 6], [70, -10], [-8, 2], [8, -2], 6, 8);
/** The neighbour goes back in: from the foreground to his door, smaller, gone as it shuts. */
const goingIn = (k: number) => {
  const [x, y, s] = along(k, [[0, NX, FG, FG_S], [1, AT_DOOR[0], AT_DOOR[1], 0.52]]);
  return k >= 1 ? null : (
    <g opacity={1 - ease(k, 0.75, 1)}>
      <Rig x={x} y={y} s={s} pose={walking(k * 3)} face="flat" tone="grey" scarf={false} />
    </g>
  );
};
const MISKIN_HOOK: Scene["draw"] = (u) => {
  const give = ease(u, 2.0, 2.8);
  return (
    <>
      <Rig x={lerp(240, 330, ease(u, 0, 1.5))} y={FEET} s={0.92} pose={keyed(u, [[0, P([-12, 6], [60, -20], [-8, 2], [8, -2], 4, 6)], [1.5, ASKER]])}
        face={u < 2.8 ? "worried" : "hope"} tone="grey" scarf={false} />
      <Rig x={lerp(1150, 700, ease(u, 0, 1.8))} y={FEET} pose={u < 1.8 ? walking(u * 1.2) : keyed(u, [[1.8, STAND], [2.2, GIVE], [3.0, STAND]])}
        face={face(u, [[0, "flat"], [3.0, "sly"]])} flip hand={give > 0.02 && give < 0.98 ? <Coin /> : null} />
      {give > 0.98 ? <g transform="translate(470 1310)"><Coin /></g> : null}
    </>
  );
};
const MISKIN_HELLO: Scene["draw"] = (u) => (
  <>
    <Rig x={NX} y={FG} s={FG_S} pose={keyed(u, [[0, STAND], [0.8, WAVE], [2.0, STAND]])} face="smile" tone="grey" scarf={false} />
    <Rig x={lerp(1180, MX, ease(u, 0, 1.4))} y={FG} s={FG_S} pose={u < 1.4 ? walking(u * 1.2) : keyed(u, [[1.4, STAND], [1.9, WAVE], [2.8, STAND]])}
      face="smile" flip />
  </>
);
const MISKIN_DOOR: Scene["draw"] = (u) => (
  <>
    <Door open={ease(u, 0.15, 0.4) - ease(u, 0.75, 1.0)} />
    {goingIn(ease(u, 0, 0.75))}
    <Behind x={DOOR_X} y={470} k={ease(u, 1.0, 1.5)} />
    <Rig x={lerp(MX, 1200, ease(u, 0.6, 2.4))} y={FG} s={FG_S} pose={u > 0.6 && u < 2.4 ? walking(u * 1.2) : STAND} face="smile" />
  </>
);
const MISKIN: Record<string, Scene> = {
  hook: { set: "street-sun", draw: MISKIN_HOOK },
  wrong1: { set: "stair-landing", draw: MISKIN_HELLO },
  wrong2: { set: "stair-landing", draw: MISKIN_DOOR },
  rewind: rewinder([{ draw: MISKIN_HELLO, set: "stair-landing", len: 3.35 }, { draw: MISKIN_DOOR, set: "stair-landing", len: 3.35 }], 2.0, false),
  // the greeting again
  again: { set: "stair-landing", draw: (u) => (
    <>
      <Rig x={NX} y={FG} s={FG_S} pose={keyed(u, [[0, STAND], [1, WAVE], [2.4, STAND]])} face="smile" tone="grey" scarf={false} />
      <Rig x={MX} y={FG} s={FG_S} pose={keyed(u, [[0, STAND], [1.4, WAVE], [2.8, STAND]])} face={u < 5 ? "smile" : "calm"} look={u > 6 ? 0.4 : 0} flip />
    </>
  ) },
  // 2:273: this time he sees the worn shoes, then the fridge's light under the door; in the evening a bag at the door, a
  // knock, and he is gone before it opens; it opens on a light
  right: { set: "stair-landing", draw: (u) => {
    const evening = ease(u, 11, 13);
    const go = u > 14 && u < 24;
    const [gx, gy, gs] = along(u, [[14, 1180, FG, FG_S], [18, AT_DOOR[0] + 110, AT_DOOR[1] + 70, 0.5], [20.4, AT_DOOR[0] + 110, AT_DOOR[1] + 70, 0.5],
      [24, 1180, FG, FG_S]]);
    return (
      <>
        <rect x={0} y={0} width={W} height={H} fill="#1c2340" opacity={0.38 * evening} />
        <Door open={u < 26.5 ? ease(u, 6.2, 6.5) - ease(u, 6.9, 7.2) : ease(u, 27, 28)} light={u > 7.4 && u < 27 ? 0.8 + 0.2 * Math.sin(u * 2) : 0}
          warm={ease(u, 27, 28)} />
        {u < 6 ? <Rig x={NX} y={FG} s={FG_S} pose={STAND} face="calm" tone="grey" scarf={false} /> : u < 7 ? goingIn(ease(u, 6, 7)) : null}
        <Shoes x={NX + 230} y={FG - 150} k={ease(u, 1.5, 2.2) * (1 - ease(u, 5, 5.6))} />
        {u > 18.3 && u < 28.5 ? <g transform={`translate(${AT_DOOR[0] + 50} ${AT_DOOR[1] - 24}) scale(0.45)`}><Bag /></g> : null}
        {go ? (
          <Rig x={gx} y={gy} s={gs} pose={u < 18 ? walking(u * 1.2) : u < 20.4 ? keyed(u, [[18, STAND], [18.3, P([-12, 6], [40, -20], [-30, 60], [30, -60], 20, 10)], [18.8, STAND], [19.2, KNOCK], [19.6, STAND], [20, KNOCK]]) : walking(u * 1.6, 34)}
            face={u < 20.4 ? "calm" : "smile"} flip={u < 20.4} hand={u < 18.3 ? <Bag /> : null} />
        ) : null}
        {u < 14 ? (
          <Rig x={MX} y={FG} s={FG_S} pose={STAND} face={face(u, [[0, "calm"], [2, "worried"], [8, "worried"], [10.5, "hope"]])} look={u > 1.5 && u < 10 ? 0.6 : 0} flip />
        ) : null}
      </>
    );
  } },
  // the door open on a smile, the bag in his arms
  end: { set: "stair-landing", draw: () => (
    <>
      <rect x={0} y={0} width={W} height={H} fill="#1c2340" opacity={0.38} />
      <Door open={1} warm={1} />
      {/* he has stepped out onto the landing with the bag, the warm doorway behind him: in the doorway his head stood
          under the narration bubble and the closing signature */}
      <Rig x={DOOR_X + DOOR_W / 2 + 70} y={FG} s={FG_S} pose={HOLD} face="smile" tone="grey" scarf={false} hand={<g transform="scale(0.8)"><Bag /></g>} />
    </>
  ) },
};

export const GHALAT_PICTURES: Record<string, Drawn> = { qawi: picture(QAWI), yasal: picture(YASAL), sadaqa: picture(SADAQA), miskin: picture(MISKIN) };

/** The layout of the hook pilot: the hook whole in the bubble on the first frame, the verse high, its translation above the
 * figures (pulled down by `cam` under the card and the verse), the credits under their feet. */
export const GHALAT_LAYOUTS: Record<string, LayoutOverride> = Object.fromEntries(["qawi", "yasal", "sadaqa", "miskin"].map((id) => [id, LAYOUT]));
