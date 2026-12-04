// « واضرب لهم مثلًا » · A Parable (docs/scripts/amthal.md; script validated by the owner on 2026-12-03): a parable the
// Prophet ﷺ told, played while a real voice reads the hadith, phrase by phrase; then played again today as a sketch; then
// a verse recited whole.
// Two worlds, never mixed in one picture (the owner, 2026-12-03, as the session read him: CLAUDE.md, « Les gens d'une
// parabole »):
// - the parable: a picture in a book. A fine gold line around the frame, bare paper colours, sober grey stick figures
//   with a simple face (the side-view figure of « الصاحب ساحب ») who do what the text says and nothing else. Where the
//   text speaks of Allah the picture shows no one; a wreck or a death is never shown (the picture goes dark before).
// - the moral, today: the world of « تخيّل لو… », its hero هاني, expressive, with his gags. No line around the frame.
// The scenes are those of the sketch engine (Takhayyal.tsx, `sketch`): hard cuts, a move timed on each phrase. During
// the reading, `at(n)` is the second since the reader began the n-th phrase of the hadith (the registry's
// `recording.phrases`, Trial.tsx `ReadingPhrases`).
import React from "react";
import { loadFonts } from "../fonts";
import { keyed, walking } from "./Hooks";
import { walk } from "./Lens";
import { POSES as SP, Stick } from "./Sahib";
import type { Face as SFace, Pose as SPose } from "./Sahib";
import { F, FACES, FILM, FloorRug, Hany, INK, LOOKS, Marks, P, POSE, POSES, Phone, Pop, RED, Rays, Say, SketchTitle, TAKHAYYAL_LAYOUTS, TheSet, WIDE_K, WIDE_TOP, Window, YELLOW, ease, lerp, pop, rnd, sketch } from "./Takhayyal";
import type { FaceSpec, Frame, Scene } from "./Takhayyal";
import type { Drawn, LayoutOverride } from "./Trial";

loadFonts();

/** Written above the title on the first picture of each short, in the short only (`above` of a SketchTitle): the owner,
 * 2026-12-04, « commencer par النبي صلى الله عليه وسلم ضرب مثل… pour que les gens continuent à regarder », then his choice by
 * question, « Film dit, shorts écrit ». The Prophet ﷺ is named from the first second while the voice says the fact: on
 * Facebook and Instagram a short is watched 4 to 8 s, and the voice names him at 6 or 7 s. */
const TOLD = "مثل ضربه النبي ﷺ";

const GOLD = "#d8b25a";
const BLUE = "#62c8f5";

// ------------------------------------------------------------------------------------------- the picture in a book

/** A backdrop drawn in the short's own coordinates, wide enough for the film's frame (which shows the short's scene in
 * its middle, scaled: Takhayyal.tsx, WIDE_K): it draws from X0 to X1. */
const Wide: React.FC<{ f: Frame; children: React.ReactNode }> = ({ f, children }) => (
  <g transform={f.wide ? `translate(${(f.w - 1080 * WIDE_K) / 2} ${-WIDE_TOP * WIDE_K}) scale(${WIDE_K})` : undefined}>{children}</g>
);
const [X0, X1, Y1] = [-720, 1800, 1920];

/** The line around a picture of the parable: fine, gold, double; the hero's world has none. */
const border = (f: Frame) => {
  const m = f.wide ? 20 : 28;
  return (
    <g fill="none" stroke={GOLD}>
      <rect x={m} y={m} width={f.w - 2 * m} height={f.h - 2 * m} rx={m * 1.3} strokeWidth={f.wide ? 5 : 7} />
      <rect x={m + 13} y={m + 13} width={f.w - 2 * m - 26} height={f.h - 2 * m - 26} rx={m * 0.9} strokeWidth={2} opacity={0.85} />
    </g>
  );
};

/** The paper sky of every picture of a parable. */
const Paper: React.FC<{ id: string; a?: string; b?: string }> = ({ id, a = "#f2ead6", b = "#e4d5b2" }) => (
  <>
    <defs><linearGradient id={`am-sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <rect x={X0} y={0} width={X1 - X0} height={Y1} fill={`url(#am-sky-${id})`} />
  </>
);

const SEA = 1092;      // the surface of the sea
/** The sea of the ship's parable: a pale sun, a flat sea with a few strokes of foam; `storm`: a heavy sky far behind
 * (0 to 1: how near it has come). */
const Sea: React.FC<{ t: number; level?: number; storm?: number }> = ({ t, level = SEA, storm = 0 }) => (
  <>
    <Paper id="sea" />
    <circle cx={850} cy={610} r={74} fill="#fbf3dc" opacity={1 - storm * 0.8} />
    {storm > 0 ? (
      <g opacity={Math.min(1, storm * 1.6)} transform={`translate(${lerp(-420, 120, storm)} 0)`}>
        {[[0, 660, 250], [230, 610, 300], [520, 650, 260], [760, 620, 240], [-240, 640, 230]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y + Math.sin(t * 0.5 + i) * 6} rx={r} ry={r * 0.42} fill={i % 2 ? "#6f7480" : "#5d626e"} />
        ))}
      </g>
    ) : null}
    <rect x={X0} y={level} width={X1 - X0} height={Y1 - level} fill="#7ea4ad" />
    <rect x={X0} y={level + 150} width={X1 - X0} height={Y1 - level - 150} fill="#6c95a0" />
    <path d={`M ${X0} ${level} L ${X1} ${level}`} stroke={INK} strokeWidth={5} opacity={0.55} />
    {Array.from({ length: 16 }, (_, i) => {
      const x = X0 + ((i * 197 + t * (14 + (i % 3) * 6)) % (X1 - X0));
      const y = level + 36 + (i % 5) * 58;
      return <path key={i} d={`M ${x} ${y} q 22 -12 44 0 q 22 12 44 0`} stroke="#f4f7f1" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />;
    })}
  </>
);

// --------------------------------------------------------------------------------------------- the people of a parable

const S = 0.6;          // the size of a figure of the parable
const HIP = 100;        // from the floor under his feet up to his pelvis, standing
type Man = { x: number; floor: number; pose?: SPose; face?: SFace; facing?: 1 | -1; look?: 1 | -1; handF?: [number, number]; handB?: [number, number];
  heldF?: React.ReactNode; heldB?: React.ReactNode; bendF?: number; s?: number; lift?: number; low?: number };
/** Someone of a parable: grey, sober, a simple face; he stands on `floor` (`low`: 1 when he sits or lies on it;
 * `lift`: above it, on a mount). */
const Man: React.FC<Man> = ({ x, floor, pose = SP.stand, face = "neutral", facing = 1, look = 1, handF, handB, heldF, heldB, bendF, s = S, lift = 0, low = 0 }) => (
  <Stick x={x} y={floor - (lerp(HIP, 17, low) * s) / S - lift} s={s} tone="grey" pose={pose} face={face} facing={facing} look={look} handF={handF} handB={handB} heldF={heldF} heldB={heldB} bendF={bendF} />
);
const lookDown: SPose = { ...SP.stand, torso: 10, head: -16 };
const climbing = (phase: number): SPose => {
  const s = Math.sin(phase);
  return { torso: 4, head: 8, armF: [150 + 22 * s, 12], armB: [150 - 22 * s, 12], legF: [34 + 22 * s, -58], legB: [34 - 22 * s, -58] };
};

/** Someone who goes from place to place ([x, floor]), at a walk and up or down the ladder, from the second `start`:
 * where he is at the second v, his pose, the way he faces, and whether he has arrived. */
const route = (v: number, start: number, places: [number, number][], speed = 520) => {
  let [x, floor] = places[0];
  let from = start;
  let facing: 1 | -1 = places.length > 1 && places[1][0] < x ? -1 : 1;
  for (let i = 1; i < places.length; i++) {
    const [nx, nf] = places[i];
    const d = Math.abs(nx - x) / speed + Math.abs(nf - floor) / 480;
    if (nx !== x) facing = nx > x ? 1 : -1;
    if (v < from + d) {
      const k = Math.max(0, (v - from) / d);
      const [cx, cf] = [lerp(x, nx, k), lerp(floor, nf, k)];
      const pose = v <= from ? SP.stand : nf !== floor ? climbing(cf / 22) : { ...walk(Math.abs(cx - x) / 18), torso: 5 };
      return { x: cx, floor: cf, facing, pose, done: false };
    }
    from += d;
    [x, floor] = [nx, nf];
  }
  return { x, floor, facing, pose: SP.stand, done: true };
};

// ------------------------------------------------------------------------------------------------------------ the ship

const [DECK, HOLD] = [930, 1240];         // the deck and the floor of the hold
const LADDER = 800;
const MAST = 262;                         // its height over the deck
const YARD = DECK - MAST + 16;            // where the sail hangs from
const WOOD = { hull: "#7d5837", dark: "#5f4129", deck: "#a8845c", inside: "#d2b78f", plank: "#b99a70" };

/** The ship of the parable from the side, its deck at DECK. `cut`: opened like a drawing in a book, the hold shown under
 * the deck (0 closed, 1 open); `sail`: 0 to 1; `tilt`: degrees; its people are its children: they move with it. */
const Ship: React.FC<{ cut?: number; sail?: number; tilt?: number; t?: number; sink?: number; children?: React.ReactNode }> = ({ cut = 1, sail = 0.7, tilt = 0, t = 0, sink = 0, children }) => {
  const bob = Math.sin(t * 1.3) * 5;
  const hull = `M 96 ${DECK - 26} L 1004 ${DECK - 46} Q 962 ${HOLD + 66} 800 ${HOLD + 78} L 262 ${HOLD + 78} Q 128 ${HOLD + 62} 96 ${DECK - 26} Z`;
  const inside = `M 150 ${DECK + 22} L 944 ${DECK + 22} Q 918 ${HOLD} 800 ${HOLD} L 276 ${HOLD} Q 176 ${HOLD - 8} 150 ${DECK + 22} Z`;
  return (
    <g transform={`translate(540 ${SEA + bob + sink}) rotate(${tilt + Math.sin(t * 0.9) * 0.8}) translate(-540 ${-SEA})`}>
      {/* the mast and its sail, behind everyone */}
      <rect x={493} y={DECK - MAST} width={14} height={MAST} fill={WOOD.dark} stroke={INK} strokeWidth={5} />
      {sail > 0.02 ? (
        <g>
          <path d={`M 372 ${YARD - 4} L 632 ${YARD - 4}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d={`M 384 ${YARD} L 620 ${YARD} Q ${640 + 18 * sail} ${YARD + 90 * sail} 606 ${YARD + 180 * sail} L 398 ${YARD + 180 * sail} Q ${420 + 18 * sail} ${YARD + 90 * sail} 384 ${YARD} Z`}
            fill="#f3ead6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : null}
      <path d={hull} fill={WOOD.hull} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[0.3, 0.55, 0.8].map((k) => <path key={k} d={`M ${130 + k * 60} ${lerp(DECK, HOLD + 70, k)} L ${985 - k * 110} ${lerp(DECK - 16, HOLD + 70, k)}`} stroke={WOOD.dark} strokeWidth={5} opacity={0.7} />)}
      {cut > 0.02 ? (
        <g opacity={cut}>
          <path d={inside} fill={WOOD.inside} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {[1, 2, 3].map((i) => <path key={i} d={`M ${170 + i * 14} ${DECK + 22 + i * 72} L ${930 - i * 26} ${DECK + 22 + i * 72}`} stroke={WOOD.plank} strokeWidth={4} />)}
          <path d={`M 276 ${HOLD} L 800 ${HOLD}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${LADDER - 22} ${DECK - 6} L ${LADDER - 22} ${HOLD} M ${LADDER + 22} ${DECK - 6} L ${LADDER + 22} ${HOLD} ${[0, 1, 2, 3, 4, 5, 6].map((i) => `M ${LADDER - 22} ${DECK + 30 + i * 42} L ${LADDER + 22} ${DECK + 30 + i * 42}`).join(" ")}`}
            stroke={WOOD.dark} strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
      ) : null}
      <rect x={100} y={DECK} width={LADDER - 34 - 100} height={22} fill={WOOD.deck} stroke={INK} strokeWidth={6} />
      <rect x={LADDER + 34} y={DECK} width={996 - LADDER - 34} height={22} fill={WOOD.deck} stroke={INK} strokeWidth={6} />
      {children}
    </g>
  );
};

/** The ship somewhere else in the picture: its waterline at (x, level), k times its size. */
const Placed: React.FC<{ x?: number; level?: number; k?: number; children: React.ReactNode }> = ({ x = 540, level = SEA, k = 1, children }) => (
  <g transform={`translate(${x} ${level}) scale(${k}) translate(-540 ${-SEA})`}>{children}</g>
);

/** The mark on the floor of the hold, and later on the hero's tiles: a dashed red ring whose dashes turn. */
const Ring: React.FC<{ x: number; y: number; rx?: number; ry?: number; t: number; o?: number; w?: number }> = ({ x, y, rx = 72, ry = 17, t, o = 1, w = 7 }) =>
  o <= 0.01 ? null : <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={RED} strokeWidth={w} strokeDasharray={`${w * 2.4} ${w * 1.7}`} strokeDashoffset={-t * 26} strokeLinecap="round" opacity={o} />;

const Bucket: React.FC<{ full?: boolean }> = ({ full }) => (
  <g>
    <path d="M -16 6 q 16 -22 32 0" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M -18 6 L 18 6 L 13 40 L -13 40 Z" fill="#8f8a80" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {full ? <path d="M -15 9 L 15 9 L 14 15 L -14 15 Z" fill={BLUE} /> : null}
  </g>
);

const [UP, LOW] = [[230, 400, 640], [300, 470, 650]];          // where the people of the deck and of the hold stand
const MARK: [number, number] = [560, HOLD];                      // where the hole would be
const ALL = [190, 310, 430, 590, 700, 860];                      // everyone on the deck

/** The people aboard at rest: three on the deck, three in the hold. `low`: what the three below do. */
const crew = (low: Partial<Man>[] = [], up: Partial<Man>[] = []) => (
  <>
    {UP.map((x, i) => <Man key={`u${i}`} x={x} floor={DECK} facing={i === 0 ? -1 : 1} {...up[i]} />)}
    {LOW.map((x, i) => <Man key={`l${i}`} x={x} floor={HOLD} facing={i === 2 ? -1 : 1} {...low[i]} />)}
  </>
);

const seaBack = (storm = 0): Scene["back"] => (f, _u, t) => <Wide f={f}><Sea t={t} storm={storm} /></Wide>;

/** Bukhari 2493, phrase after phrase. */
const shipParable = (t: number, at: (n: number) => number) => {
  const n = [6, 5, 4, 3, 2, 1, 0].find((i) => at(i) >= -0.12) ?? 0;
  const v = at(n);
  if (n === 0) {
    // the sea, the ship far away; the words alone
    return <Placed x={lerp(420, 470, ease(v, 0, 4.5))} k={0.26 + 0.04 * ease(v, 0, 4.5)}><Ship cut={0} sail={1} t={t} /></Placed>;
  }
  if (n === 1) {
    // « استهموا على سفينة »: on the quay, in front of the moored ship, they draw lots: straws of different lengths
    const QUAY = 1262;
    const big = 0.86;
    const drawn = [0.5, 1.2, 1.9].map((a) => pop(v, a, 0.3));
    const straw = (len: number, k = 1) => (k <= 0.01 ? null : (
      <g><path d={`M 0 8 L 0 ${-len * k}`} stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d={`M 0 8 L 0 ${-len * k}`} stroke="#e9c75f" strokeWidth={8} strokeLinecap="round" /></g>
    ));
    const pull = ease(v, 1.9, 2.3);
    return (
      <>
        <Placed x={610} k={0.94}><Ship cut={0} sail={0} t={t * 0.4} /></Placed>
        <rect x={X0} y={QUAY} width={X1 - X0} height={Y1 - QUAY} fill="#c2b59c" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${X0} ${QUAY + 70 + i * 74} L ${X1} ${QUAY + 70 + i * 74}`} stroke="#a6987e" strokeWidth={4} />)}
        <path d={`M ${X0} ${QUAY} L ${X1} ${QUAY}`} stroke={INK} strokeWidth={8} />
        <path d={`M 968 ${QUAY} L 968 ${QUAY - 74} M 944 ${QUAY - 68} L 992 ${QUAY - 68}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <Man s={big} x={150} floor={QUAY} handF={[226, QUAY - 300]} heldF={straw(118, drawn[0])} />
        <Man s={big} x={350} floor={QUAY} handF={[lerp(436, 420, pull), lerp(QUAY - 268, QUAY - 318, pull)]} heldF={straw(74, drawn[2])} />
        <Man s={big} x={560} floor={QUAY} facing={-1} handF={[478, QUAY - 262]} bendF={1}
          heldF={<g>{[-14, 0, 14].map((dx, i) => (i === 1 && drawn[2] > 0.5 ? null : <g key={dx} transform={`translate(${dx} 0)`}>{straw(46)}</g>))}</g>} />
        <Man s={big} x={790} floor={QUAY} facing={-1} handF={[712, QUAY - 300]} bendF={1} heldF={straw(40, drawn[1])} />
      </>
    );
  }
  if (n === 2) {
    // « فأصاب بعضهم أعلاها وبعضهم أسفلها »: three stay on the deck, three go down into the hold
    return (
      <Ship sail={0.7} t={t}>
        {UP.map((x, i) => { const m = route(v, 0.1 + i * 0.3, [[120 - i * 40, DECK], [UP[2 - i], DECK]]); return <Man key={`u${x}`} {...m} />; })}
        {LOW.map((x, i) => { const m = route(v, 0.9 + i * 0.5, [[150, DECK], [LADDER, DECK], [LADDER, HOLD], [LOW[i], HOLD]], 600); return v < 0.9 + i * 0.5 ? null : <Man key={`l${x}`} {...m} />; })}
      </Ship>
    );
  }
  if (n === 3) {
    // « إذا استقوا من الماء مروا على من فوقهم »: one goes up the ladder with his bucket, past those above, to the side,
    // and comes back the same way, his bucket full; the two others wait below
    const out = route(v, 0.15, [[LOW[0], HOLD], [LADDER, HOLD], [LADDER, DECK], [150, DECK]], 560);
    const dip = out.done ? ease(v, 3.05, 3.5) - ease(v, 3.9, 4.3) : 0;
    const back = route(v, 4.3, [[150, DECK], [LADDER, DECK], [LADDER, HOLD], [LOW[0], HOLD]], 620);
    const a = v < 4.3 ? out : back;
    const full = v > 3.6;
    const near = (x: number) => a.floor === DECK && Math.abs(a.x - x) < 110;
    return (
      <Ship sail={0.7} t={t}>
        {UP.map((x, i) => <Man key={x} x={x} floor={DECK} facing={i === 0 ? -1 : 1} look={near(x) ? -1 : 1} pose={near(x) ? { ...SP.stand, torso: -8 } : SP.stand} face={near(x) && full ? "worried" : "neutral"} />)}
        <Man x={LOW[1]} floor={HOLD} heldF={<Bucket />} />
        <Man x={LOW[2]} floor={HOLD} facing={-1} />
        {dip > 0 ? <path d={`M 118 ${DECK - 96} L 106 ${DECK - 96 + 216 * dip}`} stroke={INK} strokeWidth={4} /> : null}
        {dip > 0 ? <g transform={`translate(106 ${DECK - 96 + 216 * dip})`}><Bucket full={full} /></g> : null}
        <Man {...a} handF={dip > 0 ? [118, DECK - 96] : undefined} heldF={dip > 0 ? undefined : <Bucket full={full} />} />
        {v > 4.3 && !back.done ? [0, 1, 2].map((i) => {
          const f = (v * 1.7 + i * 0.37) % 1;
          return <path key={i} d={`M ${a.x + a.facing * 34 - 8 + i * 8} ${a.floor - 106 + f * 70} q -5 9 0 13 q 5 -4 0 -13`} fill={BLUE} stroke={INK} strokeWidth={2.5} opacity={1 - f} />;
        }) : null}
      </Ship>
    );
  }
  if (n === 4) {
    // « لو أنا خرقنا في نصيبنا خرقا، ولم نؤذ من فوقنا »: they look at one another; one shows the floor; so as not to
    // trouble those above
    const [show, kind] = [ease(v, 1.3, 1.8), ease(v, 3.5, 4.0)];
    const z = 1 + 0.36 * ease(v, 0, 1.2);
    return (
      <g transform={`translate(540 1130) scale(${z}) translate(-540 -1130)`}>
        <Ship sail={0.7} t={t * 0.5}>
          {crew([
            { look: v < 1.2 ? 1 : 1, pose: show > 0.5 ? lookDown : SP.stand },
            { handF: show > 0 ? [lerp(500, MARK[0] - 26, show), lerp(HOLD - 150, HOLD - 26, show)] : undefined, pose: show > 0.5 ? { ...SP.stand, torso: 14, head: -14 } : SP.stand, bendF: 1 },
            { handF: kind > 0 ? [lerp(620, 600, kind), lerp(HOLD - 160, DECK + 60, kind)] : undefined, face: kind > 0.5 ? "kind" : "neutral", pose: show > 0.5 && kind < 0.2 ? lookDown : SP.stand },
          ])}
          <g transform={`translate(690 ${HOLD - 44})`}><Bucket /></g>
          <Ring x={MARK[0]} y={MARK[1]} t={t} o={pop(v, 1.6, 0.35)} />
        </Ship>
      </g>
    );
  }
  if (n === 5) {
    // « فإن يتركوهم وما أرادوا هلكوا جميعا »: those above look away; the ship leans; the picture goes dark before anything
    const lean = ease(v, 1.5, 3.4);
    return (
      <>
        <Ship sail={0.7} t={t} tilt={lean * 9} sink={lean * 26}>
          {crew([{ pose: lookDown }, { handF: [MARK[0] - 26, HOLD - 26], pose: { ...SP.stand, torso: 14, head: -14 }, bendF: 1 }, { pose: lookDown }],
            [{ facing: -1 }, { facing: -1, look: 1 }, { facing: 1 }])}
          <Ring x={MARK[0]} y={MARK[1]} t={t} />
        </Ship>
        <rect x={X0} y={0} width={X1 - X0} height={Y1} fill="#0b0d16" opacity={ease(v, 2.2, 3.1)} />
      </>
    );
  }
  // « وإن أخذوا على أيديهم نجوا ونجوا جميعا »: one of those above has come down, his hand on the hand of the one who was
  // to pierce; then the ship goes on, upright, everyone on its deck
  const hand: [number, number] = [MARK[0] - 30, HOLD - 96];
  if (v > 2.5) return (
    <g transform={`translate(${lerp(-60, 60, ease(v, 2.5, 6))} 0)`}>
      <Ship cut={0} sail={1} t={t}>
        {ALL.map((x, i) => <Man key={x} x={x} floor={DECK} face={i % 2 ? "calm" : "smile"} />)}
      </Ship>
    </g>
  );
  return (
    <g transform="translate(540 1130) scale(1.36) translate(-540 -1130)">
      <Ship sail={0.7} t={t * 0.5}>
        <Man x={UP[0]} floor={DECK} />
        <Man x={UP[1]} floor={DECK} pose={lookDown} />
        <Man x={LOW[0]} floor={HOLD} />
        <Man x={730} floor={HOLD} facing={-1} />
        <Man x={LOW[1]} floor={HOLD} handF={hand} pose={{ ...SP.stand, torso: 8 }} face="worried" />
        <Man x={LOW[1] + 150} floor={HOLD} facing={-1} handF={[hand[0] + 8, hand[1] + 10 - 12 * ease(v, 0.3, 0.8)]} face="kind" />
        <Ring x={MARK[0]} y={MARK[1]} t={t} o={1 - ease(v, 1.2, 2.2)} />
      </Ship>
    </g>
  );
};

// -------------------------------------------------------------------------------------------- the ship, today: هاني

/** A power drill held point down, its handle at (0, 0): huge, yellow; `on`: it shakes. */
const Drill: React.FC<{ on?: boolean; t?: number; len?: number }> = ({ on, t = 0, len = 150 }) => (
  <g transform={`translate(${on ? Math.sin(t * 52) * 4 : 0} 0)`}>
    <rect x={-10} y={86} width={20} height={len} fill="#9aa0aa" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -10 ${104 + i * 34} L 10 ${118 + i * 34}`} stroke={INK} strokeWidth={5} />)}
    <rect x={-26} y={50} width={52} height={40} rx={8} fill="#3b3f4a" stroke={INK} strokeWidth={7} />
    <rect x={-74} y={-64} width={148} height={120} rx={26} fill="#f2c230" stroke={INK} strokeWidth={9} />
    <rect x={-104} y={-30} width={38} height={52} rx={12} fill="#3b3f4a" stroke={INK} strokeWidth={7} />
    <rect x={66} y={-30} width={38} height={52} rx={12} fill="#3b3f4a" stroke={INK} strokeWidth={7} />
    <path d="M -40 -30 L 40 -30 M -40 -6 L 40 -6" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
  </g>
);
/** Both hands together in front of the belly, on a handle. */
const grip = P([-40, 80], [40, -80], [-14, 4], [14, -4], 0, 8);
const [HX, HY] = [540, F + 30];      // where هاني stands, and the hole between his feet

/** Dust, or spray, thrown out from a point on the floor. */
const Puffs: React.FC<{ x: number; y: number; t: number; colour?: string; n?: number }> = ({ x, y, t, colour = "#e9dfd0", n = 7 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const f = (t * 1.6 + rnd(i) * 1) % 1;
      const a = -Math.PI * (0.15 + 0.7 * rnd(i + 20));
      return <circle key={i} cx={x + Math.cos(a) * f * 210} cy={y + Math.sin(a) * f * 170} r={18 + 30 * f} fill={colour} stroke={INK} strokeWidth={6} opacity={Math.min(1, 2.2 * (1 - f))} />;
    })}
  </>
);

/** A neighbour who has come up, soaked: grey clothes, drops around his head; `reach`: an arm out to the middle. */
const Neighbour: React.FC<{ x: number; t: number; reach?: number; side: 1 | -1; face?: keyof typeof FACES; s?: number; hold?: React.ReactNode }> = ({ x, t, reach = 0, side, face = "calm", s = 0.78, hold }) => (
  <Hany x={x} y={HY} s={s} look={LOOKS.other} t={t} face={{ ...FACES[face], sweat: 2, look: [side * 0.7, 0.2] }}
    pose={side === 1 ? P([-14, 8], [lerp(14, 78, reach), lerp(-8, 8, reach)], [-8, 2], [8, -2], 4 * reach) : P([lerp(-14, -78, reach), lerp(8, -8, reach)], [14, -8], [-8, 2], [8, -2], -4 * reach)}
    left={side === -1 ? undefined : hold} right={hold && side === -1 ? hold : undefined} />
);
const Mop = (
  <g>
    <rect x={-7} y={-330} width={14} height={360} rx={6} fill="#b98a55" stroke={INK} strokeWidth={6} />
    <path d="M -46 20 L 46 20 L 56 78 L -56 78 Z" fill="#dfe6ee" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -30 30 L -34 72 M -8 30 L -10 72 M 14 30 L 16 72 M 34 30 L 40 72" stroke="#9aa6b4" strokeWidth={5} />
  </g>
);

/** The street under water: a pale sky, the water, the building afloat like a ship, a neighbour who rows on a door. */
const Afloat: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const rock = Math.sin(t * 1.7) * 5;
  const row = Math.sin(t * 3.4);
  const nx = lerp(40, 820, ease(u, 0, 3.4));
  return (
    <>
      <rect x={X0} y={0} width={X1 - X0} height={Y1} fill="#bfe6ff" />
      <circle cx={880} cy={560} r={84} fill="#ffe36b" stroke={INK} strokeWidth={9} />
      <g transform={`translate(520 1170) rotate(${rock}) translate(-520 -1170)`}>
        <path d="M 520 470 L 520 330" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M 528 340 Q ${650 + rock * 6} 400 528 470 Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={300} y={470} width={440} height={760} fill="#f1c48a" stroke={INK} strokeWidth={10} />
        <rect x={282} y={452} width={476} height={34} fill="#c9814a" stroke={INK} strokeWidth={9} />
        {[0, 1, 2].flatMap((r) => [0, 1].map((c) => (
          <g key={`${r}${c}`} transform={`translate(${372 + c * 190} ${540 + r * 210})`}>
            <rect x={0} y={0} width={110} height={130} rx={8} fill={r === 0 && c === 1 ? "#62c8f5" : "#7fb6d6"} stroke={INK} strokeWidth={8} />
            <path d="M 55 0 L 55 130 M 0 62 L 110 62" stroke={INK} strokeWidth={6} />
          </g>
        )))}
        {/* the washing, hung between the windows: its sails */}
        <path d="M 300 760 Q 420 790 482 752" stroke={INK} strokeWidth={5} fill="none" />
        {[[330, 768, "#e3262d"], [386, 776, "#ffd81f"], [440, 770, "#18a999"]].map(([x, y, c]) => (
          <path key={x} d={`M ${x} ${y} l 36 4 l ${-4 + rock} 62 l -34 -6 Z`} fill={c as string} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        ))}
        {/* the burst pipe still throws its water out of his window */}
        <path d={`M 617 600 Q ${760 + row * 14} 560 ${790 + row * 20} 760 Q 800 900 790 1160`} stroke={BLUE} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d={`M 617 600 Q ${760 + row * 14} 560 ${790 + row * 20} 760 Q 800 900 790 1160`} stroke="#d9f3ff" strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      <rect x={X0} y={1170} width={X1 - X0} height={Y1 - 1170} fill="#3aa3dc" />
      <path d={`M ${X0} 1170 ${Array.from({ length: 28 }, (_, i) => `q 45 ${-16 - 6 * Math.sin(t * 2 + i)} 90 0`).join(" ")}`} fill="#3aa3dc" stroke={INK} strokeWidth={8} />
      {/* a neighbour rows by on a door */}
      <g transform={`translate(${nx} ${1262 + Math.sin(t * 2.2) * 8})`}>
        <Hany x={0} y={-6} s={0.62} look={LOOKS.other} face={{ ...FACES.tired, sweat: 2 }} pose={P([-60, -40], [70 + row * 26, 30], [-8, 2], [8, -2], row * 6)} t={t} sit shadow={false}
          right={<g transform={`rotate(${20 + row * 20})`}><rect x={-7} y={-40} width={14} height={250} rx={6} fill="#b98a55" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={220} rx={26} ry={44} fill="#b98a55" stroke={INK} strokeWidth={6} /></g>} />
        <rect x={-170} y={0} width={340} height={46} rx={8} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
        <circle cx={126} cy={22} r={10} fill="#ffd81f" stroke={INK} strokeWidth={5} />
      </g>
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${X0 + ((i * 290 + t * 30) % (X1 - X0))} ${1330 + (i % 4) * 90} q 26 -14 52 0 q 26 14 52 0`} stroke="#d9f3ff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />)}
    </>
  );
};

/** The floor from above, close: its boards, the hole he drilled, the same red ring around it; and, in a small picture
 * of the parable, the mark on the floor of the hold. */
const HoleClose: React.FC<{ t: number; same: number }> = ({ t, same }) => (
  <>
    <rect x={X0} y={0} width={X1 - X0} height={Y1} fill="#c9814a" />
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${X0} ${190 + i * 150} L ${X1} ${190 + i * 150}`} stroke="#6e3a18" strokeWidth={6} opacity={0.5} />)}
    {Array.from({ length: 13 }, (_, i) => [0, 1, 2, 3, 4].map((c) => <path key={`${i}${c}`} d={`M ${X0 + 200 + c * 520 + (i % 2) * 260} ${190 + i * 150} l 0 150`} stroke="#6e3a18" strokeWidth={5} opacity={0.4} />))}
    <path d="M 300 1010 L 356 930 L 430 900 L 500 846 L 600 862 L 690 846 L 760 920 L 800 1010 L 742 1080 L 660 1120 L 540 1136 L 420 1110 L 340 1076 Z" fill="#12233f" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 380 1016 q 60 -22 120 0 q 60 22 120 0 q 40 -14 80 0" stroke={BLUE} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.9} />
    <path d="M 440 1070 q 40 -14 80 0 q 40 14 80 0" stroke={BLUE} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6} />
    <Ring x={548} y={992} rx={330 + 8 * Math.sin(t * 5)} ry={196 + 5 * Math.sin(t * 5)} t={t} w={15} />
    <Pop x={770} y={580} k={same}>
      <g>
        <circle cx={770} cy={580} r={196} fill="#ecdfc0" stroke={INK} strokeWidth={10} />
        <clipPath id="am-same"><circle cx={770} cy={580} r={186} /></clipPath>
        <g clipPath="url(#am-same)">
          <g transform={`translate(770 600) scale(0.92) translate(${-MARK[0]} ${-(HOLD - 96)})`}>
            <rect x={0} y={DECK + 22} width={1080} height={HOLD - DECK - 22} fill={WOOD.inside} />
            {[1, 2, 3].map((i) => <path key={i} d={`M 0 ${DECK + 22 + i * 72} L 1080 ${DECK + 22 + i * 72}`} stroke={WOOD.plank} strokeWidth={4} />)}
            <rect x={0} y={HOLD} width={1080} height={200} fill={WOOD.hull} />
            <path d={`M 0 ${HOLD} L 1080 ${HOLD}`} stroke={INK} strokeWidth={7} />
            <Man x={LOW[1]} floor={HOLD} handF={[MARK[0] - 26, HOLD - 26]} pose={{ ...SP.stand, torso: 14, head: -14 }} bendF={1} />
            <Ring x={MARK[0]} y={MARK[1]} t={t} />
          </g>
        </g>
        <circle cx={770} cy={580} r={186} fill="none" stroke={GOLD} strokeWidth={7} />
      </g>
    </Pop>
  </>
);

/** A window of his flat that gives on the sea, the ship of the parable far out on it. */
const SeaWindow: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-162} y={-187} width={324} height={374} rx={14} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
    <clipPath id="am-win"><rect x={-140} y={-165} width={280} height={330} /></clipPath>
    <g clipPath="url(#am-win)">
      <rect x={-140} y={-165} width={280} height={330} fill="#9fd4ff" />
      <rect x={-140} y={40} width={280} height={130} fill="#3aa3dc" />
      <g transform={`translate(${-40 + Math.sin(t * 0.4) * 10} ${44 + Math.sin(t * 1.3) * 3})`}>
        <path d="M -70 0 L 78 -6 Q 66 34 40 36 L -44 36 Q -64 30 -70 0 Z" fill={WOOD.hull} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 0 -4 L 0 -96 M -40 -92 L 44 -92" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M -36 -88 L 40 -88 Q 50 -56 36 -26 L -30 -26 Q -22 -56 -36 -88 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
    <path d="M 0 -165 L 0 165 M -140 0 L 140 0" stroke={INK} strokeWidth={7} />
  </g>
);

const SAFINA: Record<string, Scene> = {
  // the first frame: the ship opened like a picture in a book, and the mark on the floor of the hold
  hook: { set: "sea", back: seaBack(), over: border, still: 1.2, cam: () => [1.12, 540, 960], draw: (_u, t, at, cover) => {
    const decided = at(1) > 0;                                          // « واللي تحت قرروا يخرموها! »
    return (
      <>
        <Ship sail={0.4} t={t}>
          {crew([{ pose: lookDown }, { handF: decided ? [MARK[0] - 26, HOLD - 26] : undefined, pose: decided ? { ...SP.stand, torso: 14, head: -14 } : lookDown, bendF: 1 }, { pose: lookDown }])}
          <Ring x={MARK[0]} y={MARK[1]} t={t} w={8} />
          {decided ? <Marks x={MARK[0]} y={MARK[1] - 10} r={86} n={5} from={-160} span={140} /> : null}
        </Ship>
        {cover ? null : <SketchTitle x={540} y={452} wide={[-190, 690]} above={TOLD} lines={[{ text: "هيخرموا", size: 116 }, { text: "السفينة؟!", band: true, size: 130 }]} />}
      </>
    );
  } },
  intent: { set: "sea", back: seaBack(), over: border, cam: () => [1.3, 520, 1040], draw: (_u, t, at) => {
    const well = ease(at(1), 0, 0.4);                                   // « إن نيتهم كانت كويسة »
    return (
      <Ship sail={0.55} t={t}>
        {crew([{ look: -1, facing: 1 }, { handF: [lerp(500, 520, well), lerp(HOLD - 150, HOLD - 300, well)], face: well > 0.5 ? "kind" : "neutral", bendF: 1 }, { look: 1 }])}
        <Ring x={MARK[0]} y={MARK[1]} t={t} w={8} />
      </Ship>
    );
  } },
  away: { set: "sea", back: seaBack(), over: border, cam: () => [1.05, 540, 940], draw: (u, t) => {
    const k = lerp(1, 0.3, ease(u, 0.3, 3.2));
    return (
      <g transform={`translate(${lerp(540, 430, ease(u, 0.3, 3.2))} ${SEA}) scale(${k}) translate(-540 ${-SEA})`}>
        <Ship cut={1 - ease(u, 0, 0.5)} sail={lerp(0.55, 1, ease(u, 0.2, 1))} t={t}>
          {u < 0.4 ? <g opacity={1 - ease(u, 0, 0.4)}>{crew()}</g> : null}
        </Ship>
      </g>
    );
  } },
  parable: { set: "sea", back: seaBack(), over: border, cam: () => [1.1, 540, 960], draw: (_u, t, at) => shipParable(t, at) },
  // « المية… ما بتفرّقش بين فوق وتحت »: the same sea all around both decks; the mark goes
  water: { set: "sea", back: seaBack(), over: border, cam: () => [1.12, 540, 980], draw: (u, t) => (
    <>
      <Ship sail={0.8} t={t}>
        {crew()}
        <Ring x={MARK[0]} y={MARK[1]} t={t} o={1 - ease(u, 0.3, 1.6)} />
      </Ship>
      <path d={`M ${X0} ${SEA} L ${X1} ${SEA}`} stroke="#2f7f9c" strokeWidth={6} strokeDasharray="22 16" opacity={0.9 * ease(u, 0.2, 0.9)} />
    </>
  ) },
  // « زي هاني… بيخرم أرضية شقته. «أنا حر… دي شقتي!» »
  drill: { set: "room-morning", cam: () => [1.25, 560, 960], draw: (u, t, at, _cover, film) => {
    const says = u - at(2);
    const drilling = u < says;
    return (
      <>
        <Window x={film ? 1180 : 870} y={film ? 760 : 640} t={t} />
        {drilling ? <Puffs x={HX} y={HY} t={t} /> : null}
        <Hany x={HX + (drilling ? Math.sin(t * 52) * 3 : 0)} y={HY} s={0.9} pose={grip} t={t}
          face={drilling ? { eyes: "squint", brows: "angry", mouth: "grit", sweat: 2 } : FACES.smug} />
        <g transform={`translate(${HX} ${HY - 236})`}><Drill on={drilling} t={t} /></g>
        <Pop x={film ? 1010 : 560} y={film ? 700 : 520} k={pop(u, says + 0.05)} r={-3}>
          <Say x={film ? 1010 : 560} y={film ? 700 : 520} text="أنا حر… دي شقتي!" to={[HX + 60, HY - 560]} size={76} shout />
        </Pop>
      </>
    );
  } },
  // « الماسورة ضربت… والعمارة كلها عامت »
  flood: { set: "room-morning", cam: () => [1.12, 540, 950],
    back: (f, _u, t, at) => (at(1) > 0 ? <Wide f={f}><Afloat t={t} u={at(1)} /></Wide> : null),
    draw: (u, t, at) => {
      if (at(1) > 0) return null;
      const up = ease(u, 0.05, 0.5);
      return (
        <>
          <path d={`M ${HX - 60} ${HY} Q ${HX - 70} ${lerp(HY, 560, up)} ${HX - 150} ${lerp(HY, 470, up)} L ${HX + 150} ${lerp(HY, 470, up)} Q ${HX + 70} ${lerp(HY, 560, up)} ${HX + 60} ${HY} Z`} fill={BLUE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <path d={`M ${HX - 20} ${HY} L ${HX - 26} ${lerp(HY, 520, up)} M ${HX + 24} ${HY} L ${HX + 30} ${lerp(HY, 540, up)}`} stroke="#d9f3ff" strokeWidth={9} strokeLinecap="round" />
          <Puffs x={HX} y={lerp(HY, 480, up)} t={t} colour="#d9f3ff" n={9} />
          <g transform={`translate(${HX + 20} ${lerp(HY - 236, 430, up)}) rotate(${u * 420})`}><Drill len={90} /></g>
          <Hany x={HX - 250} y={HY} s={0.86} pose={{ ...POSES.cheer, lift: 30 + Math.abs(Math.sin(u * 7)) * 40 }} face={FACES.panic} t={t} />
        </>
      );
    } },
  // « فالجيران طلعوله… ومسكوا إيده »: nobody shouts; hands on his hand, and a mop held out
  hands: { set: "room-morning", cam: () => [1.2, 540, 960], draw: (u, t, at) => {
    const held = u - at(1);
    const come = (from: number, to: number, a: number) => lerp(from, to, ease(u, a, a + 0.9));
    return (
      <>
        <ellipse cx={HX} cy={HY + 10} rx={330} ry={34} fill={BLUE} stroke={INK} strokeWidth={7} opacity={0.85} />
        <Neighbour x={come(-140, 118, 0.1)} t={t} side={1} reach={ease(u, held, held + 0.3)} s={0.72} />
        <Neighbour x={come(1240, 938, 0.2)} t={t} side={-1} hold={Mop} face="calm" s={0.72} />
        <Neighbour x={come(-260, 300, 0)} t={t} side={1} reach={ease(u, held + 0.1, held + 0.4)} s={0.76} />
        <Neighbour x={come(1180, 778, 0.05)} t={t} side={-1} reach={ease(u, held + 0.2, held + 0.5)} s={0.76} />
        <Hany x={HX} y={HY} s={0.9} pose={grip} t={t} face={u > held ? { ...FACES.guilty, rage: 0.45 } : { ...FACES.shock, look: [Math.sin(u * 5), 0] }} />
        <g transform={`translate(${HX} ${HY - 236})`}><Drill /></g>
        {[[-78, -8], [74, -14], [-40, -52], [40, -56], [0, -92]].map(([dx, dy], i) => (
          <Pop key={i} x={HX + dx} y={HY - 236 + dy} k={pop(u, held + 0.05 + i * 0.12, 0.3)}>
            <circle cx={HX + dx} cy={HY - 236 + dy} r={34} fill={i === 4 ? "#fff" : "#eef0f3"} stroke={INK} strokeWidth={8} />
          </Pop>
        ))}
      </>
    );
  } },
  // « وكل حرام بيتعمل قدام الكل… خرم زي ده. » then « والقرآن قال: »
  hole: { set: "room-morning", cam: () => [1.0, 540, 960],
    back: (f, _u, t, at) => <Wide f={f}><HoleClose t={t} same={pop(at(1), 0.1, 0.45)} /></Wide>, draw: () => null },
  // 8:25 recited (a veil under its text), then its meaning on the same picture: the ship calm, out at sea, a heavy sky
  // far behind it
  sea: { set: "sea", over: border, cam: () => [1.1, 540, 940],
    back: (f, u, t) => <Wide f={f}><Sea t={t} storm={0.3 + 0.14 * ease(u, 0, 24)} /></Wide>,
    draw: (_u, t) => (
      <Ship cut={0} sail={1} t={t}>
        {ALL.map((x) => <Man key={x} x={x} floor={DECK} />)}
      </Ship>
    ) },
  // « «أنا حر»… لحد خشب السفينة »: he fills his hole, the neighbours beside him; out of the window, the sea
  mend: { set: "room-morning", cam: () => [1.2, 560, 960], draw: (u, t, _at, _cover, film) => {
    const done = ease(u, 0.3, 1.8);
    return (
      <>
        <SeaWindow x={film ? 1200 : 850} y={film ? 760 : 650} t={t} />
        <Neighbour x={170} t={t} side={1} face="joy" s={0.76} />
        <ellipse cx={HX + 60} cy={HY + 6} rx={lerp(20, 120, done)} ry={lerp(4, 20, done)} fill="#b9bcc4" stroke={INK} strokeWidth={7} />
        <Hany x={HX - 60} y={HY} s={0.88} t={t} face={FACES.calm}
          pose={keyed(u, [[0, P([-10, 30], [52, 10], [-12, 14], [14, 10], 26, 10)], [0.6, P([-10, 30], [70, 0], [-12, 14], [14, 10], 30, 10)], [1.2, P([-10, 30], [48, 14], [-12, 14], [14, 10], 26, 10)], [1.8, P([-10, 30], [66, 4], [-12, 14], [14, 10], 28, 10)], [2.6, POSES.stand]])}
          right={<g><rect x={-8} y={-10} width={16} height={50} rx={6} fill="#8a5a3c" stroke={INK} strokeWidth={6} /><path d="M -34 40 L 34 40 L 0 96 Z" fill="#cfd4dc" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>} />
      </>
    );
  } },
  // the last picture, held under the call to send it and the page's name: the ship goes on, everyone aboard
  end: { set: "sea", over: border, cam: () => [1.05, 540, 960],
    back: (f, _u, t) => <Wide f={f}><Sea t={t} level={1262} /></Wide>,
    draw: (u, t) => (
      <Placed x={lerp(470, 590, ease(u, 0, 7))} level={1262} k={0.84}>
        <Ship cut={0} sail={1} t={t}>
          {ALL.map((x, i) => <Man key={x} x={x} floor={DECK} face={i % 2 ? "calm" : "smile"} />)}
        </Ship>
      </Placed>
    ) },
};

// ------------------------------------------------------------------------------------------- wind, for two parables

/** Wind one can see: long strokes that cross the picture, a curl at their end. `dir`: 1 when it blows to the right;
 * `k`: how much of it (0: none); `until`: how far in it has come (the short's x), for a wind that arrives. */
const Gusts: React.FC<{ t: number; dir?: 1 | -1; k?: number; top?: number; bottom?: number; colour?: string; until?: number; n?: number }> = ({ t, dir = 1, k = 1, top = 720, bottom = 1240, colour = "#8fa2a8", until, n = 7 }) =>
  k <= 0.01 ? null : (
    <g opacity={Math.min(1, k)} stroke={colour} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => {
        const span = X1 - X0 + 700;
        const p = (t * (560 + (i % 3) * 150) + i * 397) % span;
        const head = dir === 1 ? X0 - 200 + p : X1 + 200 - p;
        const y = lerp(top, bottom, rnd(i + 3));
        const len = 190 + 170 * rnd(i + 11);
        const o = until === undefined ? 1 : Math.min(1, Math.max(0, (dir * (until - head)) / 160));
        return o <= 0 ? null : <path key={i} opacity={o} d={`M ${head - dir * len} ${y} L ${head} ${y} q ${dir * 40} -2 ${dir * 38} -32 q ${-dir * 2} -24 ${-dir * 24} -20`} />;
      })}
    </g>
  );

/** Dust thrown up once from a point on the ground (`v`: seconds since). */
const Burst: React.FC<{ x: number; y: number; v: number; colour?: string; n?: number; wide?: number }> = ({ x, y, v, colour = "#e9dfc6", n = 9, wide = 260 }) =>
  v <= 0 || v > 1.6 ? null : (
    <>
      {Array.from({ length: n }, (_, i) => {
        const f = Math.min(1, v / (0.9 + 0.6 * rnd(i + 2)));
        const a = -Math.PI * (0.08 + 0.84 * rnd(i + 20));
        return <circle key={i} cx={x + (rnd(i + 40) - 0.5) * wide + Math.cos(a) * f * 150} cy={y + Math.sin(a) * f * 130} r={20 + 34 * f} fill={colour} stroke={INK} strokeWidth={5} opacity={0.9 * (1 - f)} />;
      })}
    </>
  );

// ---------------------------------------------------------------------------------------- the desert (Bukhari 6308)

const SAND = 1246;     // the floor of the hollow where he halts
const CAMP = 430;      // where the mount stands in it
const BED = 790;       // where he lies down (his hips; his head toward the mount)
const rad = (d: number) => (d * Math.PI) / 180;

/** The desert: a paper sky, a pale sun, bare dunes. `sun`: its size (1: at rest); `dawn`: first light (the sun low, the
 * sand cool); `heat`: 0 to 1, the air shimmers; `level`: where the floor of the hollow is. */
const Desert: React.FC<{ t: number; sun?: number; dawn?: boolean; heat?: number; level?: number }> = ({ t, sun = 1, dawn, heat = 0, level = SAND }) => {
  const d = level - SAND;
  return (
    <>
      <Paper id={dawn ? "dawn" : "sand"} a={dawn ? "#e8dfe2" : "#f5ecd4"} b={dawn ? "#f4d6ae" : "#eedaa6"} />
      {dawn ? (
        <g><circle cx={300} cy={1010 + d} r={158} fill="#fbe7b8" opacity={0.55} /><circle cx={300} cy={1010 + d} r={98} fill="#fdf2d2" /></g>
      ) : (
        <g><circle cx={800} cy={700} r={100 * sun + 44} fill="#fbf3dc" opacity={0.5} /><circle cx={800} cy={700} r={100 * sun} fill="#fef9e8" /></g>
      )}
      <g transform={`translate(0 ${d})`}>
        <path d={`M ${X0} 1030 Q -260 960 120 1000 T 820 985 T 1500 1010 T ${X1} 990 L ${X1} ${Y1 + 600} L ${X0} ${Y1 + 600} Z`} fill={dawn ? "#dcc6a2" : "#e7d09a"} />
        <path d={`M ${X0} 1130 Q -100 1050 360 1105 T 1180 1080 T ${X1} 1120 L ${X1} ${Y1 + 600} L ${X0} ${Y1 + 600} Z`} fill={dawn ? "#cfb58a" : "#ddc184"} />
        <path d={`M ${X0} 1160 Q 40 1150 210 ${SAND - 4} L 880 ${SAND + 2} Q 1060 1244 1230 1165 T ${X1} 1150 L ${X1} ${Y1 + 600} L ${X0} ${Y1 + 600} Z`}
          fill={dawn ? "#c2a474" : "#d2b16c"} stroke={INK} strokeWidth={5} strokeOpacity={0.4} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${-300 + i * 330} ${1330 + (i % 3) * 86} q 60 -16 120 0 q 60 16 120 0`} stroke={dawn ? "#a98c5e" : "#b99755"} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />)}
      </g>
      {heat > 0.01 ? [0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M ${90 + i * 150} ${1190 + d - ((t * 60 + i * 37) % 120)} q 18 -22 0 -44 q -18 -22 0 -44`} stroke="#fff8e2" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75 * heat} />
      )) : null}
    </>
  );
};

/** Prints in the sand along a path, smaller as they go away: the mount's (two crescents a step) or a man's (`feet`). */
const Tracks: React.FC<{ from?: [number, number]; via?: [number, number]; to?: [number, number]; n?: number; k?: [number, number]; o?: number; feet?: boolean }> = ({ from = [520, 1262], via = [770, 1168], to = [1010, 1036], n = 13, k = [1, 0.3], o = 1, feet }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const f = i / (n - 1);
        const x = (1 - f) ** 2 * from[0] + 2 * f * (1 - f) * via[0] + f ** 2 * to[0];
        const y = (1 - f) ** 2 * from[1] + 2 * f * (1 - f) * via[1] + f ** 2 * to[1];
        const s = lerp(k[0], k[1], f);
        const side = i % 2 ? 1 : -1;
        return feet
          ? <ellipse key={i} cx={x + side * 14 * s} cy={y} rx={17 * s} ry={8 * s} fill="#8f7140" opacity={0.7} />
          : <path key={i} d={`M ${x + side * 13 * s - 7 * s} ${y - 7 * s} q ${-8 * s} ${7 * s} 0 ${14 * s} M ${x + side * 13 * s + 7 * s} ${y - 7 * s} q ${8 * s} ${7 * s} 0 ${14 * s}`}
            stroke="#8f7140" strokeWidth={4 * s + 1.5} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );

const CAMEL = { coat: "#b89c6e", far: "#9a8258", cloth: "#8c5a48", skin: "#6b4d36", sack: "#dccfae" };
/** The mount: a camel from the side, its feet at (x, y), facing +x; `step`: the phase of its walk (none: it stands);
 * his food and his water hang at its flank. */
const Mount: React.FC<{ x: number; y: number; s?: number; step?: number; o?: number }> = ({ x, y, s = 1, step, o = 1 }) => {
  const w = step === undefined ? 0 : Math.sin(step * 5.4);
  const leg = (hx: number, a: number, far: boolean) => {
    const [kx, ky] = [hx + Math.sin(rad(a)) * 82, -160 + Math.cos(rad(a)) * 82];
    const d = `M ${hx} -172 L ${kx} ${ky} L ${kx + Math.sin(rad(a * 0.3)) * 78} -6`;
    return (
      <g key={`${hx}${far}`}>
        <path d={d} stroke={INK} strokeWidth={31} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={far ? CAMEL.far : CAMEL.coat} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  return o <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {leg(-72, 15 * w, true)}{leg(84, -15 * w, true)}
      <g transform={`translate(0 ${step === undefined ? 0 : -Math.abs(w) * 5})`}>
        <path d="M -122 -212 q -36 30 -26 92" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 96 -222 Q 160 -244 174 -340" stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M 96 -222 Q 160 -244 174 -340" stroke={CAMEL.coat} strokeWidth={34} fill="none" strokeLinecap="round" />
        <g transform="translate(178 -354) rotate(-6)">
          <path d="M -14 -18 l -10 -24 l 22 10 Z" fill={CAMEL.coat} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={20} cy={0} rx={48} ry={27} fill={CAMEL.coat} stroke={INK} strokeWidth={7} />
          <circle cx={26} cy={-8} r={5} fill={INK} />
          <path d="M 44 12 L 66 9" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
        <path d="M -66 -244 Q -6 -350 64 -246 Z" fill={CAMEL.coat} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <ellipse cx={0} cy={-200} rx={128} ry={62} fill={CAMEL.coat} stroke={INK} strokeWidth={7} />
        <path d="M -58 -246 Q -6 -330 56 -247" stroke={CAMEL.coat} strokeWidth={14} fill="none" />
        <path d="M -84 -230 Q -8 -338 78 -232 L 70 -176 L -76 -176 Z" fill={CAMEL.cloth} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -70 -196 L 64 -196" stroke="#d9b98a" strokeWidth={6} />
        <path d="M -46 -178 q -34 62 0 98 q 38 -34 8 -98 Z" fill={CAMEL.skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -52 -150 q 14 8 28 0" stroke="#b08d68" strokeWidth={5} fill="none" strokeLinecap="round" />
        <rect x={6} y={-176} width={64} height={82} rx={18} fill={CAMEL.sack} stroke={INK} strokeWidth={6} />
        <path d="M 14 -156 q 24 12 48 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {leg(-98, -15 * w, false)}{leg(58, 15 * w, false)}
    </g>
  );
};

const two = (a: [number, number], b: [number, number], k: number): [number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** From one pose of a parable's figure to another. */
const between = (a: SPose, b: SPose, k: number): SPose => ({ torso: lerp(a.torso, b.torso, k), head: lerp(a.head, b.head, k),
  armF: two(a.armF, b.armF, k), armB: two(a.armB, b.armB, k), legF: two(a.legF, b.legF, k), legB: two(a.legB, b.legB, k) });
const RIDE: SPose = { torso: 3, head: 0, armF: [36, 44], armB: [28, 36], legF: [52, -44], legB: [44, -36] };
const GROUNDED: SPose = { torso: -6, head: 0, armF: [22, 34], armB: [-34, -16], legF: [86, 3], legB: [79, 9] };     // sitting on the sand, his legs out
const LYING: SPose = { torso: -85, head: 4, armF: [48, 84], armB: [-96, -40], legF: [88, 1], legB: [82, 7] };       // on his back, an arm round his head
const PROPPED: SPose = { torso: -50, head: 12, armF: [30, 50], armB: [-66, 36], legF: [88, 1], legB: [80, 9] };     // up on an elbow

const Sweat: React.FC<{ x: number; y: number; v: number }> = ({ x, y, v }) => (
  <>
    {[0, 1].map((i) => {
      const f = (v * 0.9 + i * 0.5) % 1;
      return <path key={i} d={`M ${x + (i ? 44 : -40)} ${y + f * 60} q -7 12 0 18 q 7 -6 0 -18 Z`} fill="#9cc3d6" stroke={INK} strokeWidth={3} opacity={1 - f} />;
    })}
  </>
);

/** Bukhari 6308 (the Prophet's ﷺ words in it), phrase after phrase. */
const desertParable = (at: (n: number) => number) => {
  const n = [8, 7, 6, 5, 4, 3, 2, 1, 0].find((i) => at(i) >= -0.12) ?? 0;
  const v = at(n);
  const HOME = BED - 34;                                                // where he stands before he lies down
  if (n === 0) return null;                                             // « لله أفرح بتوبة عبده »: the desert, no one; the words alone
  if (n === 1) {
    // « من رجل نزل منزلا وبه مهلكة »: he rides into the hollow, gets down
    const come = ease(v, 0, 1.9);
    const cx = lerp(-320, CAMP, come);
    const down = ease(v, 1.95, 2.5);
    const walks = route(v, 2.55, [[CAMP + 16, SAND], [HOME, SAND]], 330);
    return (
      <>
        <Mount x={cx} y={SAND} step={come < 1 ? v : undefined} />
        {v < 2.55
          ? <Man x={lerp(cx - 2, cx + 16, down)} floor={SAND} lift={lerp(224, 0, down) + (come < 1 ? Math.abs(Math.sin(v * 5.4)) * 5 : 0)} pose={between(RIDE, SP.stand, down)} />
          : <Man {...walks} />}
      </>
    );
  }
  if (n === 2) {
    // « ومعه راحلته عليها طعامه وشرابه »: the mount, close: a waterskin, a sack
    return (
      <g transform={`translate(540 1090) scale(1.55) translate(${-CAMP - 30} -1090)`}>
        <Mount x={CAMP} y={SAND} />
        <Man x={CAMP + 156} floor={SAND} facing={-1} handF={[CAMP + 66, SAND - 150]} bendF={1} />
      </g>
    );
  }
  if (n === 3) {
    // « فوضع رأسه فنام نومة »
    const [sit, lay] = [ease(v, 0.1, 0.75), ease(v, 0.8, 1.5)];
    return (
      <>
        <Mount x={CAMP} y={SAND} />
        <Man x={lerp(HOME, BED, sit)} floor={SAND} low={sit} pose={lay > 0 ? between(GROUNDED, LYING, lay) : between(SP.stand, GROUNDED, sit)} face={lay > 0.9 ? "calm" : "neutral"} />
      </>
    );
  }
  if (n === 4) {
    // « فاستيقظ وقد ذهبت راحلته »: he sits up: nothing left but its prints
    const up = ease(v, 0.1, 0.6);
    return (
      <>
        <Tracks />
        <Man x={BED} floor={SAND} low={1} pose={between(LYING, { ...GROUNDED, torso: 8 }, up)} face={up > 0.5 ? "shock" : "calm"} look={v > 1.1 && v < 1.9 ? -1 : 1} />
      </>
    );
  }
  if (n === 5) {
    // « حتى اشتد عليه الحر والعطش أو ما شاء الله »: he has gone looking; the sun grows; he wipes his brow
    const rise = ease(v, 0, 0.3);
    const goes = route(v, 0.3, [[HOME, SAND], [930, SAND]], 150);
    const wipe = goes.done ? ease(v, 1.6, 2.0) : 0;
    return (
      <>
        <Tracks o={0.55} />
        {v < 0.3
          ? <Man x={lerp(BED, HOME, rise)} floor={SAND} low={1 - rise} pose={between({ ...GROUNDED, torso: 8 }, SP.stand, rise)} face="worried" />
          : <Man {...goes} pose={goes.done ? SP.bent : { ...goes.pose, torso: 12 }} face="worried" handF={wipe > 0 ? [goes.x + 26, SAND - lerp(150, 236, wipe)] : undefined} />}
        {goes.done ? <Sweat x={930} y={SAND - 250} v={v} /> : null}
      </>
    );
  }
  if (n === 6) {
    // « قال أرجع إلى مكاني »
    const back = route(v, 0.35, [[930, SAND], [HOME, SAND]], 110);
    return (
      <>
        <Tracks o={0.4} />
        <Man {...back} facing={v < 0.2 ? 1 : -1} pose={back.pose === SP.stand ? SP.bent : { ...back.pose, torso: 14 }} face="worried" />
        <Sweat x={back.x} y={SAND - 250} v={v} />
      </>
    );
  }
  if (n === 7) {
    // « فرجع فنام نومة »
    const [sit, lay] = [ease(v, 0, 0.5), ease(v, 0.5, 1.1)];
    return (
      <>
        <Tracks o={0.3} />
        <Man x={lerp(HOME, BED, sit)} floor={SAND} low={sit} pose={lay > 0 ? between(GROUNDED, LYING, lay) : between(SP.bent, GROUNDED, sit)} face={lay > 0.9 ? "calm" : "worried"} />
      </>
    );
  }
  // « ثم رفع رأسه فإذا راحلته عنده »: a shade falls on him; he lifts his head: it stands there
  const [shade, here, up] = [ease(v, 0.1, 0.7), ease(v, 0.5, 0.85), ease(v, 0.8, 1.4)];
  return (
    <>
      <ellipse cx={BED - 96} cy={SAND + 6} rx={170} ry={20} fill="#3a2d1c" opacity={0.26 * shade} />
      <Mount x={CAMP + 30} y={SAND} o={here} />
      <Man x={BED} floor={SAND} low={1} pose={between(LYING, PROPPED, up)} face={up > 0.6 ? "smile" : "calm"} />
    </>
  );
};

// ------------------------------------------------------------------------------------- the lost mount, today: هاني

const Sofa: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-230} y={-250} width={460} height={170} rx={34} fill="#d9653a" stroke={INK} strokeWidth={10} />
    <rect x={-210} y={-130} width={420} height={96} rx={22} fill="#f08a4b" stroke={INK} strokeWidth={10} />
    <rect x={-262} y={-170} width={70} height={150} rx={26} fill="#d9653a" stroke={INK} strokeWidth={10} />
    <rect x={192} y={-170} width={70} height={150} rx={26} fill="#d9653a" stroke={INK} strokeWidth={10} />
    <path d="M -190 -20 l 0 20 M 190 -20 l 0 20" stroke={INK} strokeWidth={14} strokeLinecap="round" />
  </g>
);
const Cushion: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-100} y={-66} width={200} height={132} rx={36} fill="#ffd81f" stroke={INK} strokeWidth={9} />
    <path d="M -60 -30 q 60 26 120 0 M -60 28 q 60 -26 120 0" stroke="#e0a800" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
/** A chest of drawers, its foot at (x, y); `open`: 0 to 1, its drawers pulled out. */
const Chest: React.FC<{ x: number; y: number; open?: number }> = ({ x, y, open = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-112} y={-330} width={224} height={330} rx={12} fill="#8a5a3c" stroke={INK} strokeWidth={10} />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-open * (30 + i * 34)} ${open * i * 6})`}>
        <rect x={-96} y={-312 + i * 102} width={192} height={88} rx={8} fill="#a8744e" stroke={INK} strokeWidth={8} />
        <circle cx={0} cy={-268 + i * 102} r={10} fill="#ffd81f" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);
/** What was on the phone, flying off: his work, his money, his photos. */
const Icon: React.FC<{ x: number; y: number; k: number; r?: number; kind: "work" | "money" | "photo"; t: number }> = ({ x, y, k, r = 0, kind, t }) => (
  <Pop x={x} y={y} k={k} r={r}>
    <g transform={`translate(${x} ${y})`}>
      {[-1, 1].map((side) => (
        <path key={side} transform={`scale(${side} 1) translate(64 -10) rotate(${-24 + Math.sin(t * 16) * 22})`} d="M 0 0 q 44 -46 96 -30 q -22 12 -30 26 q -30 -2 -66 4 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      ))}
      <rect x={-72} y={-72} width={144} height={144} rx={32} fill="#fff" stroke={INK} strokeWidth={9} />
      {kind === "work" ? (
        <path d="M -44 -32 L -12 -32 L 0 -18 L 44 -18 L 44 38 L -44 38 Z" fill="#ffc83d" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      ) : kind === "money" ? (
        <g><rect x={-46} y={-28} width={92} height={56} rx={8} fill="#3fbf6a" stroke={INK} strokeWidth={7} /><circle r={15} fill="#bff0cd" stroke={INK} strokeWidth={5} /></g>
      ) : (
        <g>
          <rect x={-46} y={-36} width={92} height={72} fill="#7fd0ff" stroke={INK} strokeWidth={7} />
          <circle cx={22} cy={-14} r={9} fill="#ffe36b" stroke={INK} strokeWidth={4} />
          <path d="M -46 36 L -14 -2 L 8 20 L 22 8 L 46 36 Z" fill="#4fae5a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
    </g>
  </Pop>
);
const Confetti: React.FC<{ u: number; n?: number }> = ({ u, n = 26 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = 80 + rnd(i) * 920;
      const y = 380 + ((u * (260 + rnd(i + 9) * 240) + rnd(i + 5) * 900) % 900);
      return <rect key={i} x={x} y={y} width={24} height={13} rx={3} fill={[YELLOW, RED, "#18a999", "#62c8f5", "#ffffff"][i % 5]} stroke={INK} strokeWidth={3} transform={`rotate(${(u * 200 + i * 47) % 360} ${x + 12} ${y + 6})`} />;
    })}
  </>
);
const flat = (k: number, face: FaceSpec, t: number) => (          // هاني flat on the floor (k: 0 standing, 1 down), his head on the right
  <g transform={`translate(300 ${HY - 70 * k}) rotate(${90 * k})`}>
    <Hany x={0} y={0} s={0.8} t={t} shadow={false} face={face} pose={P([-18, 10], [18, -10], [-6, 2], [6, -2])} />
  </g>
);
const PILLOW: [number, number] = [800, HY - 30];
/** His flat after the search: the sofa on its back, the drawers out. */
const turnedOver = (
  <>
    <Sofa x={250} y={F - 216} r={180} s={0.8} />
    <Chest x={930} y={F - 30} open={1} />
    <rect x={840} y={F + 6} width={190} height={70} rx={8} fill="#a8744e" stroke={INK} strokeWidth={8} transform={`rotate(-8 935 ${F + 40})`} />
  </>
);
/** The picture of his joy: on his feet, the phone held up, confetti. */
const found = (k: number, t: number, u: number) => (
  <>
    {turnedOver}
    <Cushion x={PILLOW[0] + 90} y={HY - 20} r={24} />
    <Confetti u={u} />
    <Hany x={HX} y={HY} s={0.9} t={t} face={FACES.joy} pose={{ ...POSES.cheer, lift: 40 + Math.abs(Math.sin(k * 9)) * 50 }} right={<Phone />} />
  </>
);

const RAHILA: Record<string, Scene> = {
  // the first frame: an empty desert under a huge sun, a man on the sand, prints that go away to the horizon
  hook: { set: "desert", over: border, still: 1.5, cam: () => [1.1, 600, 1000],
    back: (f, _u, t) => <Wide f={f}><Desert t={t} sun={1.5} /></Wide>,
    draw: (_u, _t, _at, cover) => (
      <>
        <Tracks />
        <Man x={640} floor={SAND} low={1} pose={{ ...GROUNDED, torso: 14, head: -14 }} face="worried" />
        {cover ? null : <SketchTitle x={540} y={452} wide={[-70, 690]} above={TOLD} lines={[{ text: "ضاع منه كل حاجة…", size: 88 }, { text: "في الصحرا", band: true, size: 128 }]} />}
      </>
    ) },
  // its prints, close: the wind wipes them
  tracks: { set: "desert", over: border, cam: () => [1.1, 520, 1080],
    back: (f, _u, t) => <Wide f={f}><Desert t={t} level={SAND - 300} sun={0.9} /></Wide>,
    draw: (u, t) => (
      <>
        <Tracks from={[650, 1400]} via={[540, 1160]} to={[330, 968]} n={9} k={[3.3, 1.3]} o={1 - 0.9 * ease(u, 1.2, 6)} />
        <Gusts t={t} k={0.8} top={990} bottom={1390} colour="#f7edd2" n={6} />
      </>
    ) },
  parable: { set: "desert", over: border, cam: () => [1.1, 600, 1000],
    back: (f, _u, t, at) => <Wide f={f}><Desert t={t} sun={1 + 0.8 * (ease(at(5), 0, 3) - ease(at(8), 0, 1.2))} heat={ease(at(5), 0.4, 2.4) - ease(at(8), 0, 1)} /></Wide>,
    draw: (_u, _t, at) => desertParable(at) },
  // « زي هاني لما موبايله ضاع… وعليه شغله وفلوسه وصوره. »
  lost: { set: "room-night", cam: () => [1.2, 540, 940], draw: (u, t, at) => {
    const gone = at(1);
    const pat = Math.floor(u * 4) % 2 === 0;
    return (
      <>
        <Sofa x={250} y={F - 20} s={0.8} />
        <Chest x={930} y={F - 30} />
        <Hany x={HX} y={HY} s={0.9} t={t} face={gone > 0 ? FACES.panic : { ...FACES.shock, look: [pat ? 0.8 : -0.8, 0.7] }}
          pose={pat ? P([-30, 110], [36, -76], [-10, 4], [10, -4], -4, 6) : P([-36, 76], [30, -110], [-10, 4], [10, -4], 4, 6)} />
        {(["work", "money", "photo"] as const).map((kind, i) => {
          const f = ease(gone, 0.1 + i * 0.25, 1.7 + i * 0.25);
          const [tx, ty] = [[220, 560], [560, 440], [880, 580]][i];
          return <Icon key={kind} kind={kind} t={t + i} k={pop(gone, 0.1 + i * 0.25, 0.3)} r={(i - 1) * 8} x={lerp(HX + (i - 1) * 110, tx, f)} y={lerp(HY - 700, ty, f) + Math.sin(t * 6 + i) * 10} />;
        })}
      </>
    );
  } },
  // « قلب البيت… ويئس… ونام على الأرض. »
  search: { set: "room-night", cam: () => [1.1, 540, 960], draw: (u, t, at) => {
    const [gaveUp, down] = [at(1), at(2)];
    if (gaveUp <= 0) {
      const toss = ease(u, 0.1, 0.95);
      return (
        <>
          <Sofa x={250} y={lerp(F - 20, F - 216, toss) - 330 * Math.sin(Math.PI * toss)} r={180 * toss} s={0.8} />
          <Chest x={930} y={F - 30} open={ease(u, 0.2, 0.7)} />
          {[0, 1, 2].map((i) => {
            const f = Math.min(1, Math.max(0, (u - 0.2 - i * 0.22) / 0.9));
            return f <= 0 || f >= 1 ? null : <Cushion key={i} s={0.7} x={lerp(650, 250 + i * 240, f)} y={HY - 200 - 560 * Math.sin(Math.PI * f)} r={f * 500 * (i % 2 ? 1 : -1)} />;
          })}
          <Puffs x={650} y={HY} t={t} colour="#dfe3f5" />
          <Hany x={650} y={HY} s={0.88} t={t} face={{ eyes: "bulge", brows: "angry", mouth: "grit", sweat: 3 }}
            pose={keyed((u * 3) % 1, [[0, POSE.bend], [0.5, P([-110, -30], [40, 20], [-12, 14], [14, 10], 20, 6)], [1, POSE.bend]])} />
        </>
      );
    }
    const k = ease(down, 0, 0.45);
    return (
      <>
        {turnedOver}
        <Cushion x={PILLOW[0]} y={PILLOW[1]} r={-6} />
        {down > 0.5 ? <ellipse cx={690} cy={HY + 54} rx={150 * ease(down, 0.5, 1.6)} ry={22 * ease(down, 0.5, 1.6)} fill={BLUE} stroke={INK} strokeWidth={7} /> : null}
        {down > 0 ? flat(k, k > 0.9 ? { eyes: "closed", brows: "worried", mouth: "wobble" } : FACES.tired, t)
          : <Hany x={300} y={HY} s={0.8} t={t} face={{ ...FACES.sad, look: [0, 0.8] }} pose={P([-6, 4], [6, -4], [-6, 2], [6, -2], 0, 16)} />}
      </>
    );
  } },
  // « وفجأة… رنّ من تحت المخدة! »
  ring: { set: "room-night", cam: () => [1.12, 560, 960], draw: (u, t, at) => {
    const rings = at(1);
    if (rings > 0.8) return found(rings - 0.8, t, rings - 0.8);
    const shake = rings > 0 ? Math.sin(t * 70) * 6 : 0;
    return (
      <>
        {turnedOver}
        {rings > 0 ? <ellipse cx={PILLOW[0]} cy={PILLOW[1] + 40} rx={190} ry={60} fill="#b9f0c8" opacity={0.55 + 0.3 * Math.sin(t * 20)} /> : null}
        <Cushion x={PILLOW[0] + shake} y={PILLOW[1]} r={-6} />
        <ellipse cx={690} cy={HY + 54} rx={150} ry={22} fill={BLUE} stroke={INK} strokeWidth={7} />
        {flat(1, rings > 0 ? FACES.shock : { eyes: "open", brows: "worried", mouth: "flat", look: [0.6, 0] }, t)}
        {rings > 0 ? [-1, 1].map((side) => [0, 1].map((i) => (
          <path key={`${side}${i}`} d={`M ${PILLOW[0] + side * (150 + i * 44)} ${PILLOW[1] - 60} q ${side * 34} 60 0 120`} stroke={YELLOW} strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 24 + i)} />
        ))) : null}
        {u > 0 && rings <= 0 ? <Marks x={770} y={HY - 250} r={70} n={3} from={-120} span={60} /> : null}
      </>
    );
  } },
  // « الفرحة دي… ربنا بيفرح بتوبتك أكتر منها. » then « والقرآن قال: »: the picture of his joy stops, goes small into a
  // corner of the parable's desert; where the text speaks of Allah, nobody is drawn
  joy: { set: "desert", over: (f, u) => (u > 0.95 ? border(f) : null), cam: () => [1.05, 540, 960],
    back: (f, _u, t) => <Wide f={f}><Desert t={t} /></Wide>,
    draw: (u, t) => {
      const k = ease(u, 0.5, 1.4);
      const z = lerp(1, 0.4, k);
      const [top, h] = [lerp(0, 330, k), lerp(1920, 1180, k)];
      return (
        <g transform={`translate(${lerp(540, 268, k)} ${lerp(920, 690, k)}) rotate(${-5 * k}) scale(${z}) translate(-540 -920)`}>
          <clipPath id="am-joy"><rect x={0} y={top} width={1080} height={h} rx={70 * k} /></clipPath>
          <g clipPath="url(#am-joy)">
            <TheSet id="room-night" />
            {found(0.17, t - u, 0.4)}
          </g>
          {k > 0 ? <rect x={0} y={top} width={1080} height={h} rx={70 * k} fill="none" stroke="#fff" strokeWidth={44 * k} /> : null}
          {k > 0 ? <rect x={-22 * k} y={top - 22 * k} width={1080 + 44 * k} height={h + 44 * k} rx={84 * k} fill="none" stroke={INK} strokeWidth={10 * k} /> : null}
        </g>
      );
    } },
  // 42:25 recited, then its meaning: the desert at first light; a man's steps that come back to the hollow
  dawn: { set: "desert", over: border, cam: () => [1.08, 600, 1000],
    back: (f, _u, t) => <Wide f={f}><Desert t={t} dawn /></Wide>,
    draw: () => <Tracks feet from={[1010, 1040]} via={[830, 1150]} to={[600, 1260]} n={12} k={[0.35, 1]} /> },
  // « مهما بعدت… فيه اللي بيفرح برجوعك. »: he puts the phone down, unrolls his prayer rug
  rug: { set: "room-dawn", cam: () => [1.2, 520, 960], draw: (u, t, _at, _cover, film) => (
    <>
      <Window x={film ? 1180 : 850} y={film ? 760 : 650} t={t} dawn={1} />
      {u > 0.55 ? <g transform={`translate(150 ${HY + 8}) rotate(82)`}><Phone glow="#39404e" /></g> : null}
      <FloorRug x={500} y={F + 4} open={ease(u, 1.1, 2.5)} />
      <Hany x={330} y={HY} s={0.86} t={t} face={FACES.calm} left={u > 0.55 ? undefined : <Phone glow="#39404e" />}
        pose={keyed(u, [[0, P([-40, 30], [14, -8], [-8, 2], [8, -2], -8, 6)], [0.55, P([-70, 10], [14, -8], [-12, 14], [14, 10], -22, 8)], [1.1, POSE.bend], [2.5, POSE.bend], [3.1, POSES.stand]])} />
    </>
  ) },
  // the last picture, held under the call to send it: first light, the steps that came back
  end: { set: "desert", over: border, cam: () => [1.05, 600, 1000],
    back: (f, _u, t) => <Wide f={f}><Desert t={t} dawn /></Wide>,
    draw: () => <Tracks feet from={[1010, 1040]} via={[830, 1150]} to={[600, 1260]} n={12} k={[0.35, 1]} /> },
};

// ------------------------------------------------------------------------------------------ the field (Bukhari 5644)

const GROUND = 1262;                      // where the two stand in the field
const [STALK, CEDAR] = [250, 570];

/** The field: a paper sky, low hills, bare earth in furrows. `morning`: after the wind, the sun low. */
const Field: React.FC<{ morning?: boolean }> = ({ morning }) => (
  <>
    <Paper id={morning ? "morn" : "field"} a={morning ? "#e9f0e8" : "#f2ead6"} b={morning ? "#f8e7bd" : "#e9dfba"} />
    {morning ? <g><circle cx={800} cy={1062} r={156} fill="#fdf0c4" opacity={0.6} /><circle cx={800} cy={1062} r={98} fill="#fff8de" /></g> : <circle cx={850} cy={720} r={72} fill="#fbf3dc" />}
    <path d={`M ${X0} 1130 Q -80 1040 380 1100 T 1220 1075 T ${X1} 1110 L ${X1} ${Y1} L ${X0} ${Y1} Z`} fill={morning ? "#c0d0a2" : "#c8c9a0"} />
    <path d={`M ${X0} ${GROUND - 26} Q 540 ${GROUND - 48} ${X1} ${GROUND - 26} L ${X1} ${Y1} L ${X0} ${Y1} Z`} fill={morning ? "#b9c582" : "#c6bd86"} stroke={INK} strokeWidth={5} strokeOpacity={0.4} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${X0} ${GROUND + 44 + i * (64 + i * 16)} Q 540 ${GROUND + 26 + i * (64 + i * 16)} ${X1} ${GROUND + 44 + i * (64 + i * 16)}`} stroke={morning ? "#9aa868" : "#a99f68"} strokeWidth={4} fill="none" opacity={0.6} />)}
    {[-520, -260, 40, 420, 760, 1010, 1330, 1600].map((x, i) => <path key={x} d={`M ${x} ${GROUND - 30 + (i % 3) * 5} l -8 -20 M ${x + 8} ${GROUND - 30 + (i % 3) * 5} l 2 -26 M ${x + 16} ${GROUND - 30 + (i % 3) * 5} l 10 -18`} stroke={morning ? "#8ea45c" : "#9c9a5e"} strokeWidth={5} strokeLinecap="round" />)}
  </>
);

/** The tender stalk, its foot at (x, y). `bend`: -1 to 1, how far the wind lays it over (1: down to the ground on the
 * right); `dew`: drops on its leaves; `shade`: only its shadow, in that colour. */
const Stalk: React.FC<{ x: number; y?: number; bend?: number; h?: number; dew?: boolean; shade?: string }> = ({ x, y = GROUND, bend = 0, h = 330, dew, shade }) => {
  const N = 14;
  const pts: [number, number, number][] = [[0, 0, 0]];
  for (let i = 1; i <= N; i++) {
    const a = bend * 150 * (i / N);
    pts.push([pts[i - 1][0] + Math.sin(rad(a)) * (h / N), pts[i - 1][1] - Math.cos(rad(a)) * (h / N), a]);
  }
  const d = `M ${pts.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(" L ")}`;
  const k = h / 330;
  const leaves: [number, 1 | -1][] = [[4, 1], [7, -1], [10, 1]];
  const [tx, ty, ta] = pts[N];
  return (
    <g transform={`translate(${x} ${y})`}>
      {leaves.map(([i, side]) => (
        <path key={i} transform={`translate(${pts[i][0]} ${pts[i][1]}) rotate(${pts[i][2]}) scale(${side * k} ${k})`} d="M 0 0 Q 30 -46 96 -42 Q 52 -8 0 0 Z"
          fill={shade ?? "#8fae58"} stroke={shade ? "none" : INK} strokeWidth={5} strokeLinejoin="round" />
      ))}
      {shade ? null : <path d={d} stroke={INK} strokeWidth={22 * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      <path d={d} stroke={shade ?? "#7f9c4e"} strokeWidth={(shade ? 20 : 12) * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${tx} ${ty}) rotate(${ta}) scale(${k})`}>
        <ellipse cx={0} cy={-34} rx={15} ry={42} fill={shade ?? "#d6bd5e"} stroke={shade ? "none" : INK} strokeWidth={5} />
        {shade ? null : <path d="M -9 -54 l -12 -16 M 9 -54 l 12 -16 M -11 -32 l -15 -13 M 11 -32 l 15 -13 M 0 -76 l 0 -22" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      </g>
      {dew && !shade ? leaves.map(([i, side]) => (
        <g key={i} transform={`translate(${pts[i][0] + side * 50 * k} ${pts[i][1] - 26 * k})`}><ellipse rx={9} ry={11} fill="#cfeaf5" stroke={INK} strokeWidth={3} /><circle cx={-3} cy={-4} r={2.5} fill="#fff" /></g>
      )) : null}
    </g>
  );
};

/** The cedar, its foot at (x, y): heavy, in flat tiers. `crack`: the break at its foot (0 to 1); `fall`: 0 standing, 1
 * down in one piece, to the right, lying on its branches (what is under the trunk is pressed flat on the ground, so the
 * tree stays above the texts); `shade`: only its shadow. */
const Cedar: React.FC<{ x: number; y?: number; s?: number; fall?: number; crack?: number; shade?: string }> = ({ x, y = GROUND, s = 0.8, fall = 0, crack = 0, shade }) => {
  const tier = (i: number) => {
    const [w, ty] = [[310, 280, 228, 166, 100][i], -246 - i * 94];
    return <path key={i} d={`M ${-w} ${ty} Q ${-w * 0.5} ${ty - 80} 0 ${ty - 86} Q ${w * 0.5} ${ty - 80} ${w} ${ty} Q ${w * 0.5} ${ty + 28} 0 ${ty + 24} Q ${-w * 0.5} ${ty + 28} ${-w} ${ty} Z`}
      fill={shade ?? (i % 2 ? "#4c6848" : "#557450")} stroke={shade ? "none" : INK} strokeWidth={8} strokeLinejoin="round" />;
  };
  const tree = (
    <g transform={`translate(38 -24) rotate(${fall * 86}) translate(-38 24)`}>
      <path d="M -38 0 L -26 -330 L 26 -330 L 38 0 Z" fill={shade ?? "#6f4d35"} stroke={shade ? "none" : INK} strokeWidth={8} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map(tier)}
    </g>
  );
  const pressed = lerp(1, 0.1, ease(fall, 0.55, 1));         // how much is left of what ends under the trunk
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {fall > 0.02 && !shade ? <path d="M -38 0 L -36 -30 l 16 12 l 12 -18 l 18 16 l 14 -14 L 38 0 Z" fill="#6f4d35" stroke={INK} strokeWidth={8} strokeLinejoin="round" /> : null}
      {fall > 0.02 ? (
        <>
          <clipPath id="cedar-above"><rect x={-1200} y={-1400} width={2400} height={1410} /></clipPath>
          <clipPath id="cedar-under"><rect x={-1200} y={10} width={2400} height={1400} /></clipPath>
          <g transform={`translate(0 10) scale(1 ${pressed}) translate(0 -10)`}><g clipPath="url(#cedar-under)">{tree}</g></g>
          <g clipPath="url(#cedar-above)">{tree}</g>
        </>
      ) : tree}
      {crack > 0 && fall < 0.02 ? <path d="M -48 -22 l 20 -12 l 12 14 l 18 -14 l 14 12 l 22 -10" stroke={shade ? "#ffffff" : INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} /> : null}
    </g>
  );
};

/** Something of the field seen from nearer: `x` comes to the middle of the picture. */
const nearer = (children: React.ReactNode, x: number, k = 1.45) => <g transform={`translate(540 ${GROUND}) scale(${k}) translate(${-x} ${-GROUND})`}>{children}</g>;
/** The two side by side, from a little further: the cedar has room to come down inside the picture. */
const pair = (children: React.ReactNode) => nearer(children, 620, 0.86);
const fieldBack = (morning?: boolean): Scene["back"] => (f) => <Wide f={f}><Field morning={morning} /></Wide>;

/** Bukhari 5644, phrase after phrase. Nobody is in this parable. */
const fieldParable = (t: number, at: (n: number) => number) => {
  const n = [4, 3, 2, 1, 0].find((i) => at(i) >= -0.12) ?? 0;
  const v = at(n);
  const quiver = 0.02 * Math.sin(t * 9);
  if (n === 0) return nearer(<Stalk x={STALK} bend={0.05 * Math.sin(t * 1.4)} />, STALK);        // « مثل المؤمن كمثل الخامة من الزرع »
  if (n === 1) {
    // « من حيث أتتها الريح كفأتها »: from the left, it lies to the right; from the right, to the left, down to the ground
    const b = 0.8 * ease(v, 0.1, 0.7) - 1.7 * ease(v, 1.1, 1.95);
    return (
      <>
        {nearer(<Stalk x={STALK} bend={b + quiver} />, STALK)}
        <Gusts t={t} dir={v < 1 ? 1 : -1} k={v < 1 ? ease(v, 0, 0.2) - ease(v, 0.8, 1) : ease(v, 1, 1.2)} top={820} bottom={1220} />
      </>
    );
  }
  if (n === 2) {
    // « فإذا اعتدلت تكفأ بالبلاء »: it stands straight again… and another gust bends it
    const b = -0.9 + 0.9 * ease(v, 0.1, 1.2) + 0.75 * ease(v, 1.9, 2.7);
    return (
      <>
        {nearer(<Stalk x={STALK} bend={b + (v > 1.9 ? quiver : 0)} />, STALK)}
        <Gusts t={t} k={ease(v, 1.7, 1.9)} top={820} bottom={1220} />
      </>
    );
  }
  if (n === 3) {
    // « والفاجر كالأرزة صماء معتدلة »: the same wind passes; not a branch moves
    return (
      <>
        {nearer(<Cedar x={CEDAR} />, CEDAR, 1.12)}
        <Gusts t={t} k={ease(v, 0.2, 0.5)} top={640} bottom={1220} n={9} />
      </>
    );
  }
  // « حتى يقصمها الله إذا شاء »: a break at its foot; it comes down in one piece; behind it, the stalk stands up again
  const fall = Math.pow(Math.min(1, Math.max(0, (v - 0.75) / 0.75)), 2.3);
  return pair(
    <>
      <Stalk x={STALK} bend={-0.7 * (1 - ease(v, 1.3, 2.3))} />
      <Cedar x={CEDAR} crack={ease(v, 0.15, 0.5)} fall={fall} />
      <Burst x={CEDAR + 260} y={GROUND - 10} v={v - 1.5} wide={420} />
    </>,
  );
};

// ------------------------------------------------------------------------------ the stalk and the cedar, today: هاني

const BillSheet: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-150} y={-190} width={300} height={380} rx={10} fill="#fff" stroke={INK} strokeWidth={9} />
    <rect x={-150} y={-190} width={300} height={84} rx={10} fill={RED} stroke={INK} strokeWidth={9} />
    <text x={0} y={-128} textAnchor="middle" fontFamily="Cairo, sans-serif" fontWeight={900} fontSize={58} fill="#fff" style={{ direction: "rtl" }}>فاتورة</text>
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -110 ${-60 + i * 52} L ${110 - (i % 2) * 60} ${-60 + i * 52}`} stroke="#9aa0aa" strokeWidth={12} strokeLinecap="round" />)}
    <path d="M 20 120 L 110 120" stroke={INK} strokeWidth={14} strokeLinecap="round" />
  </g>
);
const Files: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${(i % 2) * 14 - 7} ${-i * 46}) rotate(${(i % 3) * 3 - 3})`}>
        <rect x={-130} y={-44} width={260} height={46} rx={8} fill={["#ffc83d", "#62c8f5", "#f08a4b", "#8fae58", "#ffc83d"][i]} stroke={INK} strokeWidth={8} />
        <rect x={-110} y={-32} width={70} height={18} rx={4} fill="#fff" stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </g>
);
/** How far he leans, a moment after a blow: over at once, then back in a few swings. */
const spring = (v: number, to: number) => (v <= 0 ? 0 : v < 0.2 ? to * (v / 0.2) : to * Math.exp(-(v - 0.2) * 4.4) * Math.cos((v - 0.2) * 13));
const DOWN = 62;                                                        // bent to the ground under his files
const under = (lean: number): [number, number] => [HX + Math.sin(rad(lean)) * 420, HY - Math.cos(rad(lean)) * 420 - 130];      // over his head

const KHAMA: Record<string, Scene> = {
  // the first frame: a thin green stalk, a massive cedar beside it; at the edge, the wind arrives
  hook: { set: "field", back: fieldBack(), over: border, still: 3.6, cam: () => [1.08, 540, 960], draw: (_u, t, at, cover) => (
    <>
      <Cedar x={CEDAR} />
      <Stalk x={STALK} bend={0.04 * Math.sin(t * 1.4)} />
      <Gusts t={t} k={cover ? 1 : ease(at(2), 0, 0.3)} until={300} top={900} bottom={1230} />
      {cover ? null : <SketchTitle x={540} y={452} wide={[-190, 690]} above={TOLD} lines={[{ text: "الهوا", size: 122 }, { text: "هيوقّع مين؟", band: true, size: 126 }]} />}
    </>
  ) },
  wind: { set: "field", back: fieldBack(), over: border, cam: () => [1.08, 540, 960], draw: (u, t) => (
    <>
      <Cedar x={CEDAR} />
      <Stalk x={STALK} bend={0.12 * ease(u, 1.2, 3.2) + 0.03 * Math.sin(t * 6)} />
      <Gusts t={t} until={lerp(300, 700, ease(u, 0, 3.5))} top={860} bottom={1230} />
    </>
  ) },
  parable: { set: "field", back: fieldBack(), over: border, cam: () => [1.08, 540, 960], draw: (_u, t, at) => fieldParable(t, at) },
  // « الزرعة بتميل… وترجع تقف. والأرزة ما بتميلش… لحد ما تقع. »: the two side by side
  both: { set: "field", back: fieldBack(), over: border, cam: () => [1.08, 540, 960], draw: (_u, _t, at) => pair(
    <>
      <Stalk x={STALK} bend={0.6 * (ease(at(0), 0.1, 0.8) - ease(at(1), 0, 0.7))} />
      {/* it stands while the stalk bends and rises, and comes down on « لحد ما تقع » (it lay there from the first frame:
          seen with the voice, 2026-12-04, the picture did not say « ما بتميلش ») */}
      <Cedar x={CEDAR} fall={ease(at(3), 0, 0.7)} />
    </>,
  ) },
  // « زي هاني: فاتورة تميّله… دور برد يميّله… همّ الشغل يميّله. »
  bends: { set: "street-morning", cam: () => [1.15, 540, 940], draw: (u, t, at) => {
    const [bill, cold, work] = [at(1), at(2), at(3)];
    const lean = work > 0.15 ? DOWN * ease(work, 0.15, 0.5) : cold > 0 ? spring(cold, -42) : spring(bill - 0.2, 42);
    const face: FaceSpec = work > 0.15 ? { eyes: "bulge", brows: "worried", mouth: "grit", sweat: 2 } : cold > 0 && cold < 0.7 ? { eyes: "closed", brows: "worried", mouth: "shout" }
      : bill > 0.2 && bill < 0.9 ? FACES.shock : FACES.joy;
    const drop = lerp(-500, 0, ease(work, 0, 0.18));
    const [fx, fy] = under(lean);
    return (
      <>
        <Hany x={HX} y={HY} s={0.88} t={t} face={face} pose={{ ...walking(u, bill > 0.2 ? 0 : 22), lean }} />
        {bill > 0 && bill < 1.5 ? <BillSheet x={bill < 0.2 ? lerp(-260, HX - 150, bill / 0.2) : HX - 150 - (bill - 0.2) * 260} y={HY - 520 + Math.max(0, bill - 0.2) ** 2 * 900} r={-14 + bill * 60} /> : null}
        {cold > 0 && cold < 0.7 ? <Marks x={HX - 250} y={HY - 470} r={90} n={5} from={150} span={70} /> : null}
        {work > 0 ? <Files x={fx} y={fy + drop} r={lean * 0.9} /> : null}
      </>
    );
  } },
  // « وكل مرة… بيقول الحمد لله… ويرجع يقف. »
  rises: { set: "street-morning", cam: () => [1.15, 540, 940], draw: (u, t, at) => {
    const lean = DOWN - 30 * ease(u, 0.3, 1.2) - 32 * ease(at(2), 0, 0.6);
    const off = ease(u, 0.3, 0.9);
    const [fx, fy] = under(DOWN);
    const said = at(1);
    return (
      <>
        <Files x={fx + 170 * off} y={lerp(fy, HY - 10, off)} r={DOWN * 0.9 + 28 * off} />
        <Hany x={HX} y={HY} s={0.88} t={t} face={at(2) > 0.4 ? FACES.joy : said > 0 ? FACES.calm : FACES.tired}
          pose={at(2) > 0.7 ? keyed((at(2) * 2.4) % 1, [[0, { ...POSES.stand, lean }], [0.5, P([-30, 100], [30, -100], [-8, 2], [8, -2], lean)], [1, { ...POSES.stand, lean }]]) : { ...POSES.stand, lean }} />
        <Pop x={300} y={600} k={pop(said, 0.05) * (1 - ease(at(2), 1, 1.3))} r={-3}>
          <Say x={300} y={600} text="الحمد لله" to={[HX + Math.sin(rad(lean)) * 380 - 60, HY - Math.cos(rad(lean)) * 380 - 150]} size={84} />
        </Pop>
      </>
    );
  } },
  // « ده مش ضعف… دي الزرعة. »: behind him, in shadow, the stalk makes the same move
  shadow: { set: "street-morning", cam: () => [1.1, 540, 940], draw: (u, t) => {
    const sway = Math.sin(u * 2.3);
    return (
      <>
        <Stalk x={HX + 30} y={HY} h={1000} bend={sway * 0.2} shade="rgba(30,40,70,.24)" />
        <Hany x={HX} y={HY} s={0.88} t={t} face={FACES.calm} pose={{ ...POSES.stand, lean: sway * 30 }} />
      </>
    );
  } },
  // « ولو شفت واحد ماشي في الغلط… وواقف ما بيتهزش… ما تتخدعش. » then « والقرآن قال: »: at the end of the street the
  // shadow of a cedar, huge, still; at its foot, a very small break
  cedar: { set: "street-morning", cam: () => [1.0, 540, 940], draw: (_u, t, at) => (
    <>
      <Cedar x={720} y={HY} s={1.22} shade="rgba(26,32,58,.34)" crack={ease(at(2), 0, 0.3)} />
      <Gusts t={t} k={ease(at(1), 0, 0.3)} top={600} bottom={1250} colour="#ffffff" />
      <Hany x={220} y={HY} s={0.62} t={t} face={{ ...FACES.calm, look: [0.8, -0.6] }} pose={POSES.stand} />
      <Pop x={470} y={HY - 190} k={pop(at(2), 0.1, 0.35)}>
        <g>
          <path d={`M 560 ${HY - 120} L 680 ${HY - 40}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <circle cx={470} cy={HY - 190} r={128} fill="#fff" stroke={INK} strokeWidth={10} />
          <path d={`M 390 ${HY - 176} l 34 -22 l 22 26 l 32 -26 l 26 22 l 40 -18`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Pop>
    </>
  ) },
  // 2:155 recited, then its meaning: the field after the wind, in the morning; the stalk upright, drops on it
  morning: { set: "field", back: fieldBack(true), over: border, cam: () => [1.08, 540, 960], draw: (_u, t) => nearer(<Stalk x={STALK} dew bend={0.03 * Math.sin(t * 1.2)} />, STALK, 1.4) },
  // « ميل مع الريح… وارجع اقف. »: he sets off again, a little bent, smiling
  walk: { set: "street-morning", cam: () => [1.15, 540, 940], draw: (u, t) => (
    <>
      <Gusts t={t} k={0.8} top={640} bottom={1200} colour="#ffffff" n={5} />
      <Hany x={lerp(420, 620, ease(u, 0, 3))} y={HY} s={0.88} t={t} face={FACES.joy} pose={{ ...walking(u, 22), lean: 9 + 4 * Math.sin(u * 2.6) }} />
    </>
  ) },
  // the last picture, held under the call to send it: the morning field, the stalk standing
  end: { set: "field", back: fieldBack(true), over: border, cam: () => [1.05, 540, 960], draw: (_u, t) => nearer(<Stalk x={STALK} dew bend={0.03 * Math.sin(t * 1.2)} />, STALK, 1.15) },
};

// ------------------------------------------------------------------------------------------ the film's own pictures
// What the film adds to its three shorts (content/trial/amthal.yaml): the opening, the two liaisons, the conclusion. In the
// film's frame a drawing has the short's x from -690 to 1770 and, above its subtitles, the short's y from 272 to 1360.

/** Each parable as one picture: the mark in the hold, the prints in the sand, the stalk before the cedar. `at`: the
 * point of the short's drawing that comes to the middle of a card. */
const EMBLEMS: { id: string; at: [number, number]; draw: (t: number) => React.ReactNode }[] = [
  { id: "ship", at: [540, 1000], draw: (t) => (
    <>
      <Sea t={t} />
      <Ship sail={0.5} t={t}>
        {crew([{ pose: lookDown }, { pose: lookDown }, { pose: lookDown }])}
        <Ring x={MARK[0]} y={MARK[1]} t={t} w={11} />
      </Ship>
    </>
  ) },
  { id: "sand", at: [790, 1040], draw: (t) => <><Desert t={t} sun={1.2} /><Tracks k={[2, 0.55]} /></> },
  { id: "field", at: [430, 950], draw: (t) => <><Field /><Cedar x={CEDAR} /><Stalk x={STALK} bend={0.05 * Math.sin(t * 1.4)} /></> },
];

/** One parable as a card: a window of w × h onto its picture, k times its size, a white edge around it. */
const Card: React.FC<{ n: number; x: number; y: number; w: number; h: number; k: number; r?: number; t: number; o?: number }> = ({ n, x, y, w, h, k, r = 0, t, o = 1 }) => {
  const e = EMBLEMS[n];
  return o <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${r})`} opacity={o}>
      <rect x={-w / 2 - 18} y={-h / 2 - 18} width={w + 36} height={h + 36} rx={30} fill="#fffaf0" stroke={INK} strokeWidth={8} />
      <clipPath id={`am-card-${e.id}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} /></clipPath>
      <g clipPath={`url(#am-card-${e.id})`}><g transform={`scale(${k}) translate(${-e.at[0]} ${-e.at[1]})`}>{e.draw(t)}</g></g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="none" stroke={GOLD} strokeWidth={5} />
    </g>
  );
};

type Spot = { x: number; y: number; w: number; h: number; k: number; r: number };
// Inside the film's frame with room to spare: the film opens on them (2026-12-04) and a scene opens pushed in by 5 %,
// which cut the outer two at the frame's edges and put the page's name over their top (690 x 850 at -250, 540, 1330).
const SIDE_BY_SIDE: Spot[] = [-230, 540, 1310].map((x) => ({ x, y: 856, w: 650, h: 800, k: 0.585, r: 0 }));
const ON_A_PAGE: Spot[] = [{ x: -150, y: 770, r: -5 }, { x: 540, y: 830, r: 2 }, { x: 1230, y: 780, r: 5 }].map((c) => ({ ...c, w: 470, h: 600, k: 0.42 }));
// The film in 9:16 (Film.tsx, FilmTall: the short's frame): the three pictures one under the other, the first on top,
// then kept on a page that stands upright.
const STACKED: Spot[] = [500, 846, 1192].map((y) => ({ x: 540, y, w: 680, h: 284, k: 0.42, r: 0 }));
const ON_A_TALL_PAGE: Spot[] = [{ x: 350, y: 560, r: -5 }, { x: 730, y: 830, r: 3 }, { x: 370, y: 1100, r: 4 }].map((c) => ({ ...c, w: 420, h: 250, k: 0.33 }));
const between2 = (a: Spot, b: Spot, k: number): Spot => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), k: lerp(a.k, b.k, k), r: lerp(a.r, b.r, k) });

/** A page of a notebook on a desk: where three pictures are kept. */
const Page: React.FC<{ o?: number; film?: boolean }> = ({ o = 1, film = true }) => {
  const [cy, w, h, rows] = film ? [806, 2260, 1000, 9] : [850, 960, 1040, 10];           // the sheet: upright in the short's frame
  return (
    <g opacity={o}>
      <rect x={X0} y={0} width={X1 - X0} height={Y1} fill="#b89468" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M ${X0} ${330 + i * 230} L ${X1} ${318 + i * 230}`} stroke="#a47f55" strokeWidth={6} opacity={0.7} />)}
      <g transform={`translate(540 ${cy}) rotate(-1.5)`}>
        <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w} height={h} rx={14} fill="#00000030" />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#fbf6e6" stroke={INK} strokeWidth={7} />
        {Array.from({ length: rows }, (_, i) => <path key={i} d={`M ${-w / 2 + 40} ${-h / 2 + 100 + i * 104} L ${w / 2 - 40} ${-h / 2 + 100 + i * 104}`} stroke="#d9d2bd" strokeWidth={4} />)}
      </g>
    </g>
  );
};
/** The pencil lines under a picture kept on the page: a caption nobody has to read. */
const Scribble: React.FC<{ x: number; y: number; r: number; o: number; under?: number; s?: number }> = ({ x, y, r, o, under = 364, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) translate(0 ${under}) scale(${s})`} opacity={o} stroke="#8d8672" strokeWidth={9} strokeLinecap="round" fill="none">
    <path d="M -150 0 q 40 -12 80 0 t 80 0 t 80 0 t 60 0" /><path d="M -90 40 q 40 -12 80 0 t 80 0 t 30 0" />
  </g>
);
/** The three pictures, from where `trio` leaves them (k: 0) to the page that keeps them (k: 1); `film`: in its frame. */
const page = (k: number, t: number, film = true) => {
  const [from, kept] = film ? [SIDE_BY_SIDE, ON_A_PAGE] : [STACKED, ON_A_TALL_PAGE];
  return (
    <>
      <Page o={k} film={film} />
      {kept.map((spot, n) => <Scribble key={`s${n}`} x={spot.x} y={spot.y} r={spot.r} o={ease(k, 0.7, 1)} {...(film ? {} : { under: 186, s: 0.62 })} />)}
      {from.map((spot, n) => <Card key={n} n={n} t={t} {...between2(spot, kept[n], k)} />)}
    </>
  );
};

/** An open mushaf on its stand. No hand; no word is drawn on its pages, lines only. */
const Mushaf: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => {
  const edge = (px: number, f: number) => -160 - (66 / 384) * px - f * 244;        // a point of the right page, f up its height
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 ? [1, 0.82, 0.64, 0.46].map((k) => <ellipse key={k} cx={0} cy={-250} rx={700 * k} ry={440 * k} fill="#fff6d8" opacity={0.2 * glow} />) : null}
      <ellipse cx={0} cy={252} rx={330} ry={26} fill="#00000026" />
      <path d="M -292 -70 L 150 250 L 216 250 L -226 -70 Z" fill="#7d5837" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 292 -70 L -150 250 L -216 250 L 226 -70 Z" fill="#94703f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M 0 -130 L 404 -200 L 404 -236 L 0 -166 Z" fill="#2f6b4f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M 0 -160 Q 190 -236 384 -226 L 384 -470 Q 190 -480 0 -404 Z`} fill="#fbf5e3" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M 34 ${edge(34, 0.1) - 14} Q 190 ${edge(190, 0.1) - 40} 352 ${edge(352, 0.1)} L 352 ${edge(352, 0.9)} Q 190 ${edge(190, 0.9) - 40} 34 ${edge(34, 0.9) - 14} Z`} fill="none" stroke={GOLD} strokeWidth={5} strokeLinejoin="round" />
          {[0.24, 0.37, 0.5, 0.63, 0.76].map((f) => (
            <path key={f} d={`M 64 ${edge(64, f) - 20} Q 190 ${edge(190, f) - 40} 322 ${edge(322, f) - 4}`} stroke="#bfb28e" strokeWidth={7} fill="none" strokeLinecap="round" />
          ))}
        </g>
      ))}
      <path d="M 0 -404 L 0 -150" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M 6 -150 q 22 60 -4 128 l -16 -22 l -14 20 q 22 -62 6 -126 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const SAFINA_FILM: Record<string, Scene> = {
  // the opening, a picture per phrase: « سفينة هتتخرم من تحت… »
  first: { set: "sea", back: seaBack(), over: border, cam: (u) => [lerp(1.25, 1.45, ease(u, 0, 4)), 550, 1090], draw: (_u, t) => EMBLEMS[0].draw(t) },
  // « تلات أمثال ضربها النبي صلى الله عليه وسلم… وكل مثل فيهم بيتكلم عنك. »: the three pictures side by side. The film
  // opens on them since 2026-12-04 (the owner's choice: the Prophet ﷺ named in the first line): they are there on the
  // first frame, and each swells a little in its turn before the voice begins (they used to pop in one by one, which
  // left frame 0 an empty page).
  trio: { set: "paper", over: border, back: (f) => <Wide f={f}><Paper id="trio" /></Wide>, draw: (u, t, _at, _cover, film) => (
    <>
      {(film ? SIDE_BY_SIDE : STACKED).map((spot, n) => {
        const k = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.2 - n * 0.3) / 0.4)));
        return <Card key={n} n={n} t={t} {...spot} w={spot.w * k} h={spot.h * k} k={spot.k * k} o={1} />;
      })}
    </>
  ) },
  // « المثل صورة… تشوفها مرة، ما تنساهاش. »: the three become three small drawings kept on a page
  page: { set: "paper", back: (f) => <Wide f={f}><Paper id="trio" /></Wide>, draw: (u, t, _at, _cover, film) => page(ease(u, 0.1, 1.1), t, film) },
  // « طب ليه أمثال؟ ليه مش كلام مباشر؟ »: the same page; a question over it
  why: { set: "paper", back: (f) => <Wide f={f}><Paper id="trio" /></Wide>, draw: (_u, t, at, _cover, film) => (
    <>
      {page(1, t, film)}
      <Pop x={film ? 885 : 800} y={film ? 830 : 1120} k={pop(at(0), 0.1, 0.35)} r={8}>
        <text x={film ? 885 : 800} y={film ? 920 : 1210} textAnchor="middle" fontFamily="Cairo, sans-serif" fontWeight={900} fontSize={270} fill={RED} stroke={INK} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">؟</text>
      </Pop>
    </>
  ) },
  // the liaison: the ship goes away; the sand arrives. « ده مثل عنك وعن الناس. اللي جاي… عنك وعن ربنا. »
  leave: { set: "sea", back: seaBack(), over: border, draw: (u, t, at, _cover, film) => {
    const gone = ease(u, 0, 6);
    const [x0, x1] = film ? [620, 1380] : [520, 900];                    // it sails off to the right, as far as the frame goes
    const sand = ease(at(1), 0, 1.5);
    const edge = lerp(X1 + 320, X0 - 420, sand);
    return (
      <>
        <Placed x={lerp(x0, x1, gone)} k={lerp(0.66, 0.3, gone)}>
          <Ship cut={0} sail={1} t={t}>{ALL.map((x) => <Man key={x} x={x} floor={DECK} />)}</Ship>
        </Placed>
        {sand > 0 ? (
          <>
            <clipPath id="am-sand"><path d={`M ${edge} 0 Q ${edge - 300} 520 ${edge + 40} 1000 T ${edge - 160} ${Y1} L ${X1 + 400} ${Y1} L ${X1 + 400} 0 Z`} /></clipPath>
            <g clipPath="url(#am-sand)"><Desert t={t} /><Tracks /></g>
          </>
        ) : null}
      </>
    );
  } },
  // « القرآن نفسه مليان أمثال… وقال ليه: », 39:27 recited, « عشان المثل بيقرّب المعنى… »: an open mushaf, set down; no hand
  // The stand keeps clear of the two-line caption and its tafsir credit: the camera closes in around its feet (seen with the
  // voice, 2026-12-04: zoomed around the middle of the frame, the legs slid under « عشان المثل بيقرّب المعنى… »).
  book: { set: "paper", over: border, cam: (u) => [lerp(1.02, 1.1, ease(u, 0, 30)), 540, 1300],
    back: (f) => (
      <Wide f={f}>
        <Paper id="book" a="#efe6cf" b="#dcc9a0" />
        <rect x={X0} y={1250} width={X1 - X0} height={Y1 - 1250} fill="#b89468" /><path d={`M ${X0} 1250 L ${X1} 1250`} stroke={INK} strokeWidth={6} opacity={0.6} />
      </Wide>
    ),
    draw: (u) => <Mushaf x={540} y={1030} s={1} glow={0.6 + 0.4 * ease(u, 0, 2)} /> },
};
const RAHILA_FILM: Record<string, Scene> = {
  // « راجل ضاع منه جمله في الصحرا… »
  first: { set: "desert", over: border, cam: (u) => [lerp(1.1, 1.25, ease(u, 0, 4)), 760, 1060],
    back: (f, _u, t) => <Wide f={f}><Desert t={t} sun={1.2} /></Wide>, draw: () => <Tracks k={[2, 0.55]} /> },
};
const KHAMA_FILM: Record<string, Scene> = {
  // « وزرعة واقفة قدام أرزة. »
  first: { set: "field", back: fieldBack(), over: border, cam: (u) => [lerp(1.1, 1.25, ease(u, 0, 4)), 430, 950], draw: (_u, t) => (
    <>
      <Cedar x={CEDAR} />
      <Stalk x={STALK} bend={0.05 * Math.sin(t * 1.4)} />
    </>
  ) },
  // the liaison: « ولما ترجع… الدنيا مش هتبقى سهلة. المثل التالت عن كده. »: the desert of the dawn turns green; the field
  green: { set: "field", over: border,
    back: (f, _u, t, at) => <Wide f={f}><Desert t={t} dawn /><g opacity={ease(at(1), 0, 1.8)}><Field /></g></Wide>,
    draw: (_u, t, at, _cover, film) => {
      const green = ease(at(1), 0, 1.8);
      const grown = ease(at(2), 0, 1.3);
      return (
        <>
          <g opacity={1 - green}><Tracks feet from={[1010, 1040]} via={[830, 1150]} to={[600, 1260]} n={12} k={[0.35, 1]} /></g>
          <g transform={`translate(${film ? 130 : 0} 0)`}>
            <g opacity={ease(at(2), 0.5, 1.6)}><Cedar x={CEDAR} /></g>
            {green > 0.5 ? <Stalk x={STALK} h={lerp(40, 330, grown)} bend={0.05 * Math.sin(t * 1.4)} /> : null}
          </g>
        </>
      );
    } },
};

// ------------------------------------------------------------------------------------------------ the film's thumbnail
// Drawn in 1920x1080 (ThumbFrame.tsx reduces it and writes the hook over it): the side of the hook is left calm, and
// nothing that matters is in the bottom right corner, where YouTube writes the duration.

/** « ship »: the ship of the first parable, opened like a drawing in a book and close, its stern out of the frame: the
 * three below look at the red mark where they would make their hole. The hook keeps the right. */
const ThumbShip: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform="translate(-305 -820) scale(1.3)">
      <Sea t={0.4} />
      <Ship sail={0.5}>
        {/* the three of the deck stand a little further in than in the film: the frame cuts the stern, never one of them */}
        {[300, 420, 640].map((x, i) => <Man key={`u${x}`} x={x} floor={DECK} facing={i === 0 ? -1 : 1} />)}
        {LOW.map((x, i) => <Man key={`l${x}`} x={x} floor={HOLD} facing={i === 2 ? -1 : 1} pose={lookDown} />)}
        <Ring x={MARK[0]} y={MARK[1]} rx={86} ry={21} t={0.4} w={14} />
      </Ship>
    </g>
  </svg>
);

/** « three »: the three parables as three pictures side by side, the first on the right as Arabic is read (the ship, the
 * prints in the sand, the stalk before the cedar). The hook keeps the top. */
const ThumbThree: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <Rays id="am-rays-three" cx={960} cy={810} a="#ecdfba" b="#f5ecd4" />
    {([[1590, 3], [960, -2], [330, -4]] as const).map(([x, r], n) => <Card key={n} n={n} x={x} y={806} w={500} h={420} k={0.5} r={r} t={0.4} />)}
  </svg>
);

/** What `thumbnail.options[].art` may name for the film of the parables (ThumbArt.tsx lists them in its ART table). */
export const AMTHAL_ART = { ship: ThumbShip, three: ThumbThree };

// The film's own pictures are in the shorts' table too: the film in 9:16 plays them in the short's frame (a short names
// none of them, and its first scene stays the first of its table).
export const AMTHAL_PICTURES: Record<string, Drawn> = {
  safina: sketch({ ...SAFINA, ...SAFINA_FILM }), rahila: sketch({ ...RAHILA, ...RAHILA_FILM }), khama: sketch({ ...KHAMA, ...KHAMA_FILM }),
};
/** The same scenes in the film's frame (Film.tsx: no clip, no veil, no slow zoom under them). */
export const AMTHAL_WIDE: Record<string, Drawn> = {
  safina: sketch({ ...SAFINA, ...SAFINA_FILM }, FILM), rahila: sketch({ ...RAHILA, ...RAHILA_FILM }, FILM), khama: sketch({ ...KHAMA, ...KHAMA_FILM }, FILM),
};
/** The texts of a parable: those of a sketch (every narration a subtitle under the floor, heavy and outlined); the
 * hadith's phrases are written at the same place, in gold. */
export const AMTHAL_LAYOUTS: Record<string, LayoutOverride> = { safina: TAKHAYYAL_LAYOUTS.tharwa, rahila: TAKHAYYAL_LAYOUTS.tharwa, khama: TAKHAYYAL_LAYOUTS.tharwa };
export const AMTHAL_NAMED: Record<string, [string, string]> = { safina: ["واضرب لهم مثلًا", "1"], rahila: ["واضرب لهم مثلًا", "2"], khama: ["واضرب لهم مثلًا", "3"] };
