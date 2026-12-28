// « الكوتش ولعة » 2 and 3 (docs/scripts/coach-2-3.md): a couple of today, كريم and منى, and the same « expert » (Coach.tsx).
// Both are invented and anonymous. منى is veiled and in a long dress, with the same simple face as he has: the owner is
// asked whether a woman may be drawn at all (none was before, 2026-12-28); nothing of these episodes is rendered before.
import React from "react";
import { BigHead, FACES, Hany, INK, Marks, P, POSES, Pop, Say, SketchTitle, TAKHAYYAL_LAYOUTS, sketch } from "./Takhayyal";
import type { FaceSpec, Look, Scene } from "./Takhayyal";
import { SeatedLegs, Sofa } from "./Nas";
import { FLOOR, Room } from "./Coach";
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
/** Her dress when she is seated, from the seat to her shoes, her place's feet at (x, y). */
const Skirt: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    {([-1, 1] as const).map((s) => <path key={s} d={`M ${x + s * 34 - 24} ${y - 40} L ${x + s * 34 - 24} ${y - 4} L ${x + s * 34 + 46} ${y - 4} Q ${x + s * 34 + 50} ${y - 24} ${x + s * 34 + 14} ${y - 40} Z`} fill={MONA.shoes} stroke={INK} strokeWidth={8} strokeLinejoin="round" transform={s === -1 ? `translate(${2 * (x - 34)} 0) scale(-1 1)` : undefined} />)}
    <path d={`M ${x - 84} ${y - 226} Q ${x} ${y - 252} ${x + 84} ${y - 226} L ${x + 104} ${y - 34} Q ${x} ${y - 14} ${x - 104} ${y - 34} Z`} fill={MONA.shorts} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d={`M ${x - 26} ${y - 190} L ${x - 34} ${y - 44} M ${x + 30} ${y - 190} L ${x + 40} ${y - 44}`} stroke="#6a2a5b" strokeWidth={7} strokeLinecap="round" />
  </g>
);

const SOFA: Pt = [540, 1366];
type Who = { face: FaceSpec; pose?: typeof POSES.hold; at?: number; right?: React.ReactNode };
/** Their sofa, he on the left of the frame and she on the right (`her` left out: his side alone). */
const Two: React.FC<{ t: number; him?: Who; her?: Who }> = ({ t, him, her }) => {
  const [x, y] = SOFA;
  const seat = (w: Who, look: Look, dx: number) => <Hany x={x + (w.at ?? dx)} y={y - 208 + 188 * 0.86} s={0.86} half shadow={false} pose={w.pose ?? POSES.stand} face={w.face} look={look} t={t + dx} right={w.right} />;
  const wide = `translate(${x} 0) scale(1.1 1) translate(${-x} 0)`;
  return (
    <g>
      <g transform={wide}><Sofa x={x} y={y} part="under" /></g>
      {him ? seat(him, KARIM, -210) : null}{her ? seat(her, MONA, 210) : null}
      <g transform={wide}><Sofa x={x} y={y} part="over" /></g>
      {him ? <SeatedLegs x={x + (him.at ?? -210)} y={y} look={KARIM} /> : null}{her ? <Skirt x={x + (her.at ?? 210)} y={y} /> : null}
    </g>
  );
};
const FOLDED = P([-34, 112], [34, -112], [-8, 2], [8, -2], 0, 6);
const ASKS = P([-16, 10], [66, 60], [-8, 2], [8, -2], 6, 6);

// ------------------------------------------------------------------------------------------- « مراتك قالت «مفيش» » (30:21)

const MAFISH: Record<string, Scene> = {
  hook: { set: "", still: 2.4, back: (_f, _u, t) => <Room t={t} bare />, draw: (_u, t, at, cover) => (
    <>
      <Two t={t} him={{ face: { ...FACES.shock, look: [0.8, 0] }, pose: ASKS }} her={{ face: { eyes: "half", brows: "worried", mouth: "flat", look: [0.8, 0.3] }, pose: FOLDED }} />
      {at(1) > -0.1 || cover ? <Say x={880} y={668} text="مفيش." to={[790, 780]} size={76} /> : <Marks x={330} y={856} r={186} n={4} from={-176} span={62} />}
      {cover ? null : <SketchTitle x={540} y={440} lines={[{ text: "مراتك قالت", size: 116 }, { text: "«مفيش»؟!", band: true, size: 140 }]} />}
    </>
  ) },
};
/** The same first image without her: her voice from the room behind the door. */
const HIDDEN: Record<string, Scene> = {
  hook: { set: "", still: 2.4, back: (_f, _u, t) => <Room t={t} />, draw: (_u, t, _at, cover) => (
    <>
      <Hany x={300} y={FLOOR + 130} s={0.9} pose={ASKS} face={{ ...FACES.shock, look: [0.9, 0] }} look={KARIM} t={t} />
      <Say x={810} y={800} text="مفيش." to={[850, 960]} size={92} />
      {cover ? null : <SketchTitle x={540} y={440} lines={[{ text: "مراتك قالت", size: 116 }, { text: "«مفيش»؟!", band: true, size: 140 }]} />}
    </>
  ) },
};

// --------------------------------------------------------------------------------------------- « ناقص ملح » (Bukhari 5409, 25:74)

/** Their dinner table, its top at y: a plate that steams, a salt cellar. */
const Table: React.FC<{ t: number; y?: number }> = ({ t, y = 1236 }) => (
  <g>
    <path d={`M 60 ${y} L 1020 ${y} L 1066 ${y + 150} L 14 ${y + 150} Z`} fill="#fff1dc" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><path d={`M 14 ${y + 150} L 1066 ${y + 150} L 1066 ${y + 196} L 14 ${y + 196} Z`} fill="#e2563f" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <g transform={`translate(360 ${y + 66})`}>
      {[-40, 6, 50].map((x, i) => <path key={x} d={`M ${x} -62 q ${18 * Math.sin(t * 2 + i)} -34 0 -66 q ${-18 * Math.sin(t * 2 + i)} -30 0 -58`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.8} />)}
      <ellipse rx={176} ry={52} fill="#fff" stroke={INK} strokeWidth={10} /><ellipse cy={-8} rx={122} ry={34} fill="#dfe7f2" />
      <path d="M -104 -8 Q -84 -62 -10 -64 Q 82 -62 104 -8 Q 0 26 -104 -8 Z" fill="#7da844" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[-56, -8, 42].map((x, i) => <rect key={x} x={x - 22} y={-54 + (i % 2) * 10} width={48} height={26} rx={13} fill="#5f8a30" stroke={INK} strokeWidth={6} transform={`rotate(${-12 + i * 12} ${x} -40)`} />)}
    </g>
    <g transform={`translate(640 ${y + 58})`}>
      <path d="M -40 20 L -30 -64 L 30 -64 L 40 20 Q 0 34 -40 20 Z" fill="#dff1ff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -34 -64 Q -30 -104 0 -104 Q 30 -104 34 -64 Z" fill="#aab4c4" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {[-12, 0, 12].map((x) => <circle key={x} cx={x} cy={-84} r={4} fill={INK} />)}
    </g>
  </g>
);
const MALH: Record<string, Scene> = {
  hook: { set: "", still: 3, back: (_f, _u, t) => <Room t={t} bare />, draw: (_u, t, at, cover) => (
    <>
      <Hany x={320} y={1420} s={0.94} half shadow={false} pose={P([-30, 60], [58, 96], [0, 0], [0, 0], 0, 4)} face={{ eyes: "half", brows: "one", mouth: "flat", look: [0.3, 0.6] }} look={KARIM} t={t} />
      <Hany x={800} y={1420} s={0.94} half shadow={false} pose={P([-120, -110], [120, 110], [0, 0], [0, 0], 0, -2)} face={{ ...FACES.shock, look: [-0.8, 0] }} look={MONA} t={t} />
      <Table t={t} />
      {at(1) > -0.1 || cover ? <Marks x={320} y={900} r={214} n={5} from={-176} span={76} /> : null}
      {cover ? null : <SketchTitle x={540} y={430} lines={[{ text: "الأكل", size: 120 }, { text: "ناقص ملح؟!", band: true, size: 130 }]} />}
    </>
  ) },
};

export const COACHPAIR_PICTURES: Record<string, Drawn> = { mafish: sketch(MAFISH), malh: sketch(MALH), "mafish-hidden": sketch(HIDDEN) };
const LAYOUT: LayoutOverride = { ...TAKHAYYAL_LAYOUTS.tharwa, top: 322, size: 74, height: 240, verseGap: 78, caption: { top: 1408, size: 84, sub: 1560, always: true, face: "sketch", words: true } };
export const COACHPAIR_LAYOUTS: Record<string, LayoutOverride> = { mafish: LAYOUT, malh: LAYOUT, "mafish-hidden": LAYOUT };
export const COACHPAIR_NAMED: Record<string, [string, string]> = { mafish: ["الكوتش ولعة", "2"], malh: ["الكوتش ولعة", "3"], "mafish-hidden": ["الكوتش ولعة", "2"] };
void BigHead; void Pop;
