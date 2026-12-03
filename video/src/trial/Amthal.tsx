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
import { keyed } from "./Hooks";
import { walk } from "./Lens";
import { POSES as SP, Stick } from "./Sahib";
import type { Face as SFace, Pose as SPose } from "./Sahib";
import { F, FACES, FILM, Hany, INK, LOOKS, Marks, P, POSES, Pop, RED, Say, SketchTitle, TAKHAYYAL_LAYOUTS, WIDE_K, WIDE_TOP, Window, ease, lerp, pop, rnd, sketch } from "./Takhayyal";
import type { Frame, Scene } from "./Takhayyal";
import type { Drawn, LayoutOverride } from "./Trial";

loadFonts();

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
  heldF?: React.ReactNode; heldB?: React.ReactNode; bendF?: number; s?: number; lift?: number };
/** Someone of a parable: grey, sober, a simple face; he stands on `floor`. */
const Man: React.FC<Man> = ({ x, floor, pose = SP.stand, face = "neutral", facing = 1, look = 1, handF, handB, heldF, heldB, bendF, s = S, lift = 0 }) => (
  <Stick x={x} y={floor - (HIP * s) / S - lift} s={s} tone="grey" pose={pose} face={face} facing={facing} look={look} handF={handF} handB={handB} heldF={heldF} heldB={heldB} bendF={bendF} />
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
        {cover ? null : <SketchTitle x={540} y={452} wide={[-190, 690]} lines={[{ text: "هيخرموا", size: 116 }, { text: "السفينة؟!", band: true, size: 130 }]} />}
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

export const AMTHAL_PICTURES: Record<string, Drawn> = { safina: sketch(SAFINA) };
/** The same scenes in the film's frame (Film.tsx: no clip, no veil, no slow zoom under them). */
export const AMTHAL_WIDE: Record<string, Drawn> = { safina: sketch(SAFINA, FILM) };
/** The texts of a parable: those of a sketch (every narration a subtitle under the floor, heavy and outlined); the
 * hadith's phrases are written at the same place, in gold. */
export const AMTHAL_LAYOUTS: Record<string, LayoutOverride> = { safina: TAKHAYYAL_LAYOUTS.tharwa };
export const AMTHAL_NAMED: Record<string, [string, string]> = { safina: ["واضرب لهم مثلًا", "1"] };
