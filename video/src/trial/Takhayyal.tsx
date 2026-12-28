// « تخيّل لو… » (docs/scripts/takhayyal.md; the owner's request of 2026-12-02 with three thumbnails of Egyptian stickman
// sketches: « si possible utiliser ce style »): a hero with a big round head, a very expressive face (bulging eyes,
// sweat, a shouting mouth: his choice of the same day, « Expressifs, anonymes seuls »), coloured clothes, in front of a
// painted set (content/sets/takhayyal.yaml, video/public/takhayyal/), a big yellow title on the first frame, speech
// bubbles, and a cloud border around everything that is imagined.
// The hero, « هاني », is nobody: an invented man of a life scene. Nobody of the Quran or of a hadith is drawn.
// The style images the owner validates before anything is animated (TakhayyalStyle), then the shorts, scene by scene
// (hard cuts, a gag timed on each phrase of the voice, the narration as a subtitle: `sketch`, at the end of the file).
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile } from "remotion";
import { FONT, loadFonts } from "../fonts";
import { keyed, walking } from "./Hooks";
import type { Pose } from "./Hooks";
import type { Drawn, LayoutOverride } from "./Trial";

loadFonts();

const INK = "#15161c";
const YELLOW = "#ffd81f";
const RED = "#e3262d";
const SKETCH = `${FONT.sketch}, "${FONT.sketchLatin}", ${FONT.arabic}`;
const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a: string, b: string, k: number) => {
  const [x, y] = [hex(a), hex(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join(",")})`;
};
/** A deterministic number in [0, 1) from an integer (the cloud border, the bills: the same on every frame). */
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ------------------------------------------------------------------------------------------------------------ the face

export type Eyes = "open" | "bulge" | "squint" | "closed" | "happy" | "half" | "shades";
export type Brows = "none" | "up" | "angry" | "worried" | "one";
export type Mouth = "smile" | "grin" | "shout" | "scream" | "gasp" | "flat" | "frown" | "grit" | "wobble" | "sleep";
export type FaceSpec = {
  eyes: Eyes; brows: Brows; mouth: Mouth;
  /** Where the pupils look, -1 to 1 each way. */
  look?: [number, number];
  /** 0 to 1: the head goes red (anger). */
  rage?: number;
  /** Red veins in the eyes (no sleep, or fury). */
  veins?: boolean;
  /** Drops of sweat around the head. */
  sweat?: number;
  /** The anger mark on the temple. */
  vein?: boolean;
  /** He is speaking: how open his mouth is now, 0 to 1 (the level of his voice: `talking` of a short with `speakers`,
   * « فيه ناس كده »); over 0.06 it takes the place of `mouth`. */
  open?: number;
};

export const FACES = {
  calm: { eyes: "open", brows: "none", mouth: "smile" },
  joy: { eyes: "happy", brows: "up", mouth: "grin" },
  shock: { eyes: "bulge", brows: "up", mouth: "gasp", sweat: 2 },
  panic: { eyes: "bulge", brows: "worried", mouth: "scream", sweat: 3 },
  rage: { eyes: "squint", brows: "angry", mouth: "shout", rage: 0.85, vein: true },
  fury: { eyes: "bulge", brows: "angry", mouth: "grit", rage: 0.6, veins: true, vein: true },
  smug: { eyes: "half", brows: "one", mouth: "smile" },
  tired: { eyes: "half", brows: "worried", mouth: "flat", veins: true },
  sad: { eyes: "open", brows: "worried", mouth: "frown" },
  scared: { eyes: "bulge", brows: "worried", mouth: "wobble", sweat: 3 },
  plead: { eyes: "open", brows: "worried", mouth: "wobble", sweat: 1 },
  asleep: { eyes: "closed", brows: "none", mouth: "sleep" },
  guilty: { eyes: "open", brows: "worried", mouth: "flat", sweat: 1, look: [0, 0.7] },
} satisfies Record<string, FaceSpec>;
export type Mood = keyof typeof FACES;

const R = 168;      // the head's radius as drawn; on the figure it is scaled by HEAD
const HEAD = 0.88;  // on the figure: the head is about two fifths of his height, as on the sketches the owner sent

/** The big head, its centre at (0, 0): white, outlined, a few hairs, and a face that says everything. */
export const BigHead: React.FC<{ face: FaceSpec; hair?: "spikes" | "tuft" | "none"; skin?: string; t?: number;
  /** What tells one character from another, in the head's own measures (its centre at 0, 0, its radius 168): `under`
   * the head (a beard that hangs under the chin), `over` the face (a moustache, a cap, hair). */
  under?: React.ReactNode; over?: React.ReactNode }> = ({ face, hair = "spikes", skin = "#ffffff", t = 0, under, over }) => {
  const [lx, ly] = face.look ?? [0, 0];
  const fill = blend(skin, "#ff5a4a", face.rage ?? 0);
  const big = face.eyes === "bulge";
  const [rx, ry] = big ? [62, 74] : [50, 60];
  const ex = big ? 70 : 64;
  const ey = big ? -22 : -14;
  const pupil = big ? 11 : 17;
  const eye = (side: -1 | 1) => {
    const cx = side * ex;
    switch (face.eyes) {
      case "shades":
        return (
          <g key={`eye${side}`}>
            {side === -1 ? <path d={`M ${-ex + 40} ${ey - 6} L ${ex - 40} ${ey - 6} M ${-ex - 58} ${ey - 8} L ${-R + 6} ${ey - 26} M ${ex + 58} ${ey - 8} L ${R - 6} ${ey - 26}`} stroke={INK} strokeWidth={10} strokeLinecap="round" /> : null}
            <path d={`M ${cx - 58} ${ey - 30} L ${cx + 58} ${ey - 30} Q ${cx + 60} ${ey + 44} ${cx} ${ey + 46} Q ${cx - 60} ${ey + 44} ${cx - 58} ${ey - 30} Z`} fill="#20222b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d={`M ${cx - 34} ${ey - 14} L ${cx - 10} ${ey + 22}`} stroke="#8fd3ff" strokeWidth={9} strokeLinecap="round" />
          </g>
        );
      case "closed":
        return <path key={`eye${side}`} d={`M ${cx - 40} ${ey + 8} Q ${cx} ${ey + 34} ${cx + 40} ${ey + 8}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />;
      case "happy":
        return <path key={`eye${side}`} d={`M ${cx - 42} ${ey + 14} Q ${cx} ${ey - 44} ${cx + 42} ${ey + 14}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />;
      case "squint":
        return (
          <g key={`eye${side}`}>
            <path d={`M ${cx - 48} ${ey - 6} L ${cx + 48} ${ey - 6 + side * -22} L ${cx + 44} ${ey + 34} Q ${cx} ${ey + 46} ${cx - 44} ${ey + 30} Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <circle cx={cx + lx * 14 - side * 6} cy={ey + 16 + ly * 8} r={12} fill={INK} />
          </g>
        );
      default: {
        const lid = face.eyes === "half";
        return (
          <g key={`eye${side}`}>
            <ellipse cx={cx} cy={ey} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={8} />
            {face.veins ? (
              <g stroke="#e0444d" strokeWidth={3.5} fill="none" strokeLinecap="round">
                <path d={`M ${cx - rx + 8} ${ey - 10} q 14 2 20 12 q 6 -10 14 -8`} /><path d={`M ${cx + rx - 8} ${ey + 14} q -14 -2 -22 -12`} />
                <path d={`M ${cx - 10} ${ey + ry - 8} q 2 -14 12 -20`} /><path d={`M ${cx + 8} ${ey - ry + 8} q -2 12 -12 18`} />
              </g>
            ) : null}
            <circle cx={cx + lx * (rx - pupil - 10)} cy={ey + ly * (ry - pupil - 10) + (lid ? 12 : 0)} r={pupil} fill={INK} />
            {lid ? (
              <>
                <path d={`M ${cx - rx - 4} ${ey - 2} A ${rx + 4} ${ry + 4} 0 0 1 ${cx + rx + 4} ${ey - 2} Z`} fill={fill} />
                <path d={`M ${cx - rx - 2} ${ey - 2} L ${cx + rx + 2} ${ey - 2}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
                <path d={`M ${cx - rx} ${ey - 2} A ${rx} ${ry} 0 0 1 ${cx + rx} ${ey - 2}`} stroke={INK} strokeWidth={8} fill="none" />
              </>
            ) : null}
          </g>
        );
      }
    }
  };
  const browY = ey - ry - (big ? 16 : 22);
  const brow = (side: -1 | 1) => {
    const [inner, outer] = [side * (ex - 44), side * (ex + 50)];
    const d = {
      none: "",
      up: `M ${inner} ${browY - 4} Q ${side * ex} ${browY - 30} ${outer} ${browY}`,
      angry: `M ${inner - side * 6} ${browY + 44} L ${outer} ${browY - 8}`,
      worried: `M ${inner} ${browY - 14} L ${outer} ${browY + 22}`,
      one: side === 1 ? `M ${inner} ${browY - 4} Q ${side * ex} ${browY - 34} ${outer} ${browY - 6}` : `M ${inner} ${browY + 26} L ${outer} ${browY + 14}`,
    }[face.brows];
    return d ? <path key={`brow${side}`} d={d} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /> : null;
  };
  const my = 84;
  let mouth: React.ReactNode;
  switch (face.mouth) {
    case "shout":
      mouth = (
        <g>
          <path d={`M -62 ${my - 26} Q 0 ${my - 44} 62 ${my - 26} Q 74 ${my + 44} 0 ${my + 58} Q -74 ${my + 44} -62 ${my - 26} Z`} fill="#6d1422" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M -50 ${my - 24} Q 0 ${my - 38} 50 ${my - 24} L 46 ${my - 8} Q 0 ${my - 20} -46 ${my - 8} Z`} fill="#fff" />
          <path d={`M -40 ${my + 34} Q 0 ${my + 8} 40 ${my + 34} Q 0 ${my + 58} -40 ${my + 34} Z`} fill="#ff7f8e" />
        </g>
      );
      break;
    case "scream":
      mouth = (
        <g>
          <path d={`M -34 ${my - 30} Q 0 ${my - 46} 34 ${my - 30} Q 64 ${my + 30} 46 ${my + 62} Q 0 ${my + 78} -46 ${my + 62} Q -64 ${my + 30} -34 ${my - 30} Z`} fill="#6d1422" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M -34 ${my + 52} Q 0 ${my + 22} 34 ${my + 52} Q 0 ${my + 72} -34 ${my + 52} Z`} fill="#ff7f8e" />
        </g>
      );
      break;
    case "gasp":
      mouth = <ellipse cx={0} cy={my + 8} rx={30} ry={40} fill="#6d1422" stroke={INK} strokeWidth={8} />;
      break;
    case "grin":
      mouth = (
        <g>
          <path d={`M -66 ${my - 22} Q 0 ${my - 6} 66 ${my - 22} Q 50 ${my + 52} 0 ${my + 54} Q -50 ${my + 52} -66 ${my - 22} Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M -56 ${my + 12} Q 0 ${my + 26} 56 ${my + 12}`} stroke={INK} strokeWidth={5} fill="none" />
        </g>
      );
      break;
    case "grit":
      mouth = (
        <g>
          <rect x={-58} y={my - 20} width={116} height={52} rx={16} fill="#fff" stroke={INK} strokeWidth={8} />
          <path d={`M -58 ${my + 6} L 58 ${my + 6} M -29 ${my - 20} L -29 ${my + 32} M 0 ${my - 20} L 0 ${my + 32} M 29 ${my - 20} L 29 ${my + 32}`} stroke={INK} strokeWidth={5} />
        </g>
      );
      break;
    case "flat":
      mouth = <path d={`M -34 ${my + 8} L 34 ${my + 8}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />;
      break;
    case "frown":
      mouth = <path d={`M -40 ${my + 26} Q 0 ${my - 14} 40 ${my + 26}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />;
      break;
    case "wobble":
      mouth = <path d={`M -52 ${my + 10} q 13 -22 26 0 t 26 0 t 26 0 t 26 0`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
      break;
    case "sleep":
      mouth = <ellipse cx={8} cy={my + 10} rx={15} ry={18 + Math.sin(t * 2) * 5} fill="#6d1422" stroke={INK} strokeWidth={7} />;
      break;
    default:
      mouth = <path d={`M -44 ${my - 6} Q 0 ${my + 36} 44 ${my - 6}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />;
  }
  const open = face.open ?? 0;
  if (open > 0.06) {
    // speaking: a mouth that opens with the voice, the tongue showing when it is wide
    const [mw, mh] = [38 + 18 * open, 14 + 64 * open];
    mouth = (
      <g>
        <path d={`M ${-mw} ${my - 8} Q 0 ${my - 20 - 8 * open} ${mw} ${my - 8} Q ${mw + 8} ${my - 8 + mh} 0 ${my - 4 + mh} Q ${-mw - 8} ${my - 8 + mh} ${-mw} ${my - 8} Z`} fill="#6d1422" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {open > 0.4 ? <path d={`M ${-mw * 0.62} ${my - 8 + mh * 0.84} Q 0 ${my - 8 + mh * 0.46} ${mw * 0.62} ${my - 8 + mh * 0.84} Q 0 ${my - 2 + mh} ${-mw * 0.62} ${my - 8 + mh * 0.84} Z`} fill="#ff7f8e" /> : null}
      </g>
    );
  }
  return (
    <g>
      {under}
      {hair === "spikes" ? (
        <path d={`M -86 ${-R + 26} L -104 ${-R - 34} M -44 ${-R + 8} L -52 ${-R - 60} M 0 ${-R + 2} L 4 ${-R - 70} M 44 ${-R + 8} L 60 ${-R - 56} M 86 ${-R + 26} L 112 ${-R - 26}`}
          stroke={INK} strokeWidth={13} strokeLinecap="round" fill="none" />
      ) : hair === "tuft" ? (
        <path d={`M -10 ${-R + 4} q -30 -50 6 -64 M 14 ${-R + 4} q 10 -40 44 -36`} stroke={INK} strokeWidth={12} strokeLinecap="round" fill="none" />
      ) : null}
      <circle r={R} fill={fill} stroke={INK} strokeWidth={13} />
      {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}{mouth}
      {face.vein ? (
        <g transform={`translate(${R - 46} ${-R + 34})`} stroke="#c9141c" strokeWidth={9} fill="none" strokeLinecap="round">
          <path d="M -22 -6 q 14 -2 16 -18 M 6 -24 q 2 14 18 16 M 22 8 q -14 2 -16 18 M -6 24 q -2 -14 -18 -16" />
        </g>
      ) : null}
      {over}
      {Array.from({ length: face.sweat ?? 0 }, (_, i) => {
        const [dx, dy] = [[-R - 34, -70], [R + 30, -96], [-R - 14, 26]][i % 3];
        return <path key={i} d={`M ${dx} ${dy + Math.sin(t * 3 + i) * 6} q -24 38 0 54 q 24 -16 0 -54 Z`} fill="#62c8f5" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------- the figure

const P = (armL: [number, number], armR: [number, number], legL: [number, number], legR: [number, number], lean = 0, head = 0, lift = 0): Pose =>
  ({ armL, armR, legL, legR, lean, head, lift });
export const POSES = {
  stand: P([-14, 8], [14, -8], [-8, 2], [8, -2]),
  /** Both arms thrown up: a jump of joy, or of fright. */
  cheer: P([-112, -24], [112, 24], [-22, 30], [22, -30], 0, 0, 90),
  /** Hands on the head. */
  dread: P([-120, -110], [120, 110], [-10, 4], [10, -4], 0, 4),
  /** The right arm holds something up beside the head, the left hand on the head. */
  hold: P([-120, -110], [78, 96], [-8, 2], [8, -2], 0, -4),
  /** Leaning in, a finger pointed down at someone smaller. */
  scold: P([-30, -70], [70, 20], [-12, 4], [16, -4], 12, 6),
  /** A kick with the right leg, arms out for balance. */
  kick: P([-70, -30], [60, 50], [-6, 2], [64, 16], -10, 0),
  /** Both hands out in front, clutching something. */
  clutch: P([-70, 60], [70, -60], [-10, 4], [10, -4], 0, 8),
} satisfies Record<string, Pose>;

export type Look = { shirt: string; shorts: string; shoes: string; hair?: "spikes" | "tuft" | "none"; skin?: string;
  /** What is drawn under and over his head (BigHead): a character of his own, in another series. `long`: trousers. */
  under?: React.ReactNode; over?: React.ReactNode; long?: boolean;
  /** The colour of the head alone, when it is not the hands' (`skin`): « أبو وشّين », green on one side, white on the other. */
  headSkin?: string };
/** هاني: a teal shirt, navy shorts, red shoes; the others of a scene are greyed (LOOKS.other). */
export const LOOKS: Record<"hany" | "pyjama" | "kid" | "other", Look> = {
  hany: { shirt: "#18a999", shorts: "#27356b", shoes: "#e3262d", hair: "spikes" },
  pyjama: { shirt: "#7cc4f0", shorts: "#7cc4f0", shoes: "#ffffff", hair: "spikes" },
  kid: { shirt: "#ffb020", shorts: "#3b6fd1", shoes: "#ffffff", hair: "tuft" },
  other: { shirt: "#a8adb8", shorts: "#6b7180", shoes: "#4a4f5c", hair: "none", skin: "#eef0f3" },
};

type HanyProps = { x: number; y: number; s?: number; pose: Pose; face: FaceSpec; look?: Look; t?: number; flip?: boolean;
  /** Drawn at the end of the right arm (a phone, a key) and of the left one. */
  right?: React.ReactNode; left?: React.ReactNode; shadow?: boolean;
  /** Hide what is under the hips (he is in bed, behind a desk). */
  half?: boolean;
  /** Sitting cross-legged (on a bed, on the floor): a lap and two feet instead of the legs. */
  sit?: boolean;
  /** Something held against the chest, in the figure's own units from his feet: over the shirt, under the arms. */
  front?: React.ReactNode;
  /** The head alone, larger (it swells with his anger). */
  big?: number;
  /** The head alone, squeezed sideways: 1 as drawn, 0 edge-on, back to 1 when it has turned (« أبو وشّين »: his head
   * flips from one face to the other). */
  turn?: number };

/** The figure seen from the front, its feet at (x, y): thin ink limbs, a shirt and shorts in colour, round hands, the big
 * head on a short neck. The same angles as the rig of Hooks.tsx (`Pose`), other proportions. */
export const Hany: React.FC<HanyProps> = ({ x, y, s = 1, pose: p, face, look = LOOKS.hany, t = 0, flip, right, left, shadow = true, half, sit, front, big = 1, turn = 1 }) => {
  const [L1, L2, TORSO, A1, A2, NECK] = [98, 96, 212, 104, 100, 134];
  const hip: [number, number] = [0, -(L1 + L2) + 6 - p.lift];
  const up = (len: number, a: number): [number, number] => [hip[0] + Math.sin(rad(a)) * len, hip[1] - Math.cos(rad(a)) * len];
  const neck = up(TORSO, p.lean);
  const shoulder = up(TORSO - 26, p.lean);
  const head: [number, number] = [neck[0] + Math.sin(rad(p.lean + p.head)) * NECK, neck[1] - Math.cos(rad(p.lean + p.head)) * NECK + Math.sin(t * 2.2) * 3];
  const limb = (o: [number, number], [a, b]: [number, number], l1: number, l2: number) => {
    const j: [number, number] = [o[0] + Math.sin(rad(a)) * l1, o[1] + Math.cos(rad(a)) * l1];
    const e: [number, number] = [j[0] + Math.sin(rad(a + b)) * l2, j[1] + Math.cos(rad(a + b)) * l2];
    return [j, e] as const;
  };
  const sh = (side: -1 | 1): [number, number] => [shoulder[0] + side * 50 * Math.cos(rad(p.lean)), shoulder[1] + side * 50 * Math.sin(rad(p.lean))];
  const hp = (side: -1 | 1): [number, number] => [hip[0] + side * 26, hip[1]];
  const [eL, hL] = limb(sh(-1), p.armL, A1, A2);
  const [eR, hR] = limb(sh(1), p.armR, A1, A2);
  const [kL, fL] = limb(hp(-1), p.legL, L1, L2);
  const [kR, fR] = limb(hp(1), p.legR, L1, L2);
  const d = (pts: [number, number][]) => `M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")}`;
  const ink = (pts: [number, number][], w = 14) => <path d={d(pts)} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  /** A piece of cloth around the first part of a limb: an ink stroke, then the colour inside it. */
  const cloth = (a: [number, number], b: [number, number], k: number, w: number, colour: string) => {
    const e: [number, number] = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    return <><path d={d([a, e])} stroke={INK} strokeWidth={w + 14} strokeLinecap="round" /><path d={d([a, e])} stroke={colour} strokeWidth={w} strokeLinecap="round" /></>;
  };
  const hand = (h: [number, number], extra?: React.ReactNode) => (
    <g transform={`translate(${h[0]} ${h[1]})`}>{extra}<circle r={17} fill={look.skin ?? "#fff"} stroke={INK} strokeWidth={8} /></g>
  );
  const shoe = (f: [number, number], side: -1 | 1) => (
    <path d={`M ${f[0] - 22} ${f[1] - 18} L ${f[0] - 22} ${f[1] + 8} L ${f[0] + 50} ${f[1] + 8} Q ${f[0] + 62} ${f[1] - 6} ${f[0] + 40} ${f[1] - 14} Q ${f[0] + 20} ${f[1] - 20} ${f[0] + 14} ${f[1] - 24} Z`}
      fill={look.shoes} stroke={INK} strokeWidth={8} strokeLinejoin="round" transform={side === -1 ? `translate(${2 * f[0]} 0) scale(-1 1)` : undefined} />
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow && !half ? <ellipse cx={0} cy={6} rx={150} ry={22} fill="rgba(20,12,30,.28)" opacity={Math.max(0.25, 1 - p.lift / 160)} /> : null}
      {sit ? (
        <g transform={`translate(${hip[0]} ${hip[1]})`}>
          <path d="M -178 26 q -40 2 -40 26 q 2 18 34 18 l 44 0 Z M 178 26 q 40 2 40 26 q -2 18 -34 18 l -44 0 Z" fill={look.shoes} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -60 -6 Q -190 -10 -196 34 Q -190 66 0 66 Q 190 66 196 34 Q 190 -10 60 -6 Z" fill={look.shorts} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
          <path d="M -70 30 Q 0 58 70 30" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      ) : half ? null : (
        <>
          {ink([hp(-1), kL, fL])}{ink([hp(1), kR, fR])}
          {cloth(hp(-1), kL, look.long ? 1 : 0.82, 34, look.shorts)}{cloth(hp(1), kR, look.long ? 1 : 0.82, 34, look.shorts)}
          {look.long ? <>{cloth(kL, fL, 0.9, 30, look.shorts)}{cloth(kR, fR, 0.9, 30, look.shorts)}</> : null}
          {shoe(fL, -1)}{shoe(fR, 1)}
        </>
      )}
      <g transform={`translate(${hip[0]} ${hip[1]}) rotate(${p.lean})`}>
        <path d={`M -58 14 L -66 ${-TORSO + 44} Q -66 ${-TORSO + 2} -30 ${-TORSO} L 30 ${-TORSO} Q 66 ${-TORSO + 2} 66 ${-TORSO + 44} L 58 14 Q 0 26 -58 14 Z`}
          fill={look.shirt} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        <path d={`M -22 ${-TORSO + 2} Q 0 ${-TORSO + 26} 22 ${-TORSO + 2}`} stroke={INK} strokeWidth={8} fill="none" />
      </g>
      {front}
      {ink([sh(-1), eL, hL])}{ink([sh(1), eR, hR])}
      {cloth(sh(-1), eL, 0.5, 30, look.shirt)}{cloth(sh(1), eR, 0.5, 30, look.shirt)}
      {hand(hL, left)}{hand(hR, right)}
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${p.lean + p.head}) scale(${(flip ? -HEAD : HEAD) * big * turn} ${HEAD * big})`}>
        <BigHead face={face} hair={look.hair} skin={look.headSkin ?? look.skin} t={t} under={look.under} over={look.over} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------- titles, bubbles, the cloud

/** A line of the sketch title: heavy letters, a thick dark outline, yellow; or white on a red brush band (`band`). */
const TitleLine: React.FC<{ x: number; y: number; size: number; text: string; band?: boolean; tilt?: number }> = ({ x, y, size, text, band, tilt = -3 }) => {
  const w = text.length * size * 0.5 + 90;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      {band ? (
        <path d={`M ${-w / 2 - 20} ${-size * 0.82} L ${w / 2 + 8} ${-size * 0.92} L ${w / 2 + 30} ${-size * 0.3} L ${w / 2 + 6} ${size * 0.34} L ${-w / 2 - 6} ${size * 0.4} L ${-w / 2 - 34} ${-size * 0.2} Z`}
          fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      ) : null}
      <text textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={size} fill={band ? "#fff" : YELLOW} stroke={INK} strokeWidth={size * 0.16}
        strokeLinejoin="round" paintOrder="stroke" style={{ direction: "rtl" }}>{text}</text>
    </g>
  );
};
/** In the film's frame (16:9) a scene has room beside its figure and little above it: what a short writes over the head
 * can name another place there (`wide` of a title). */
const InFilm = React.createContext(false);
/** The scene plays in its own short (not in a film, not on a cover): its first frame is the first thing a viewer sees. */
const Alone = React.createContext(false);

/** A small line above a title: whose words the sketch plays (« مثل ضربه النبي ﷺ »). A dark pill, yellow letters; Cairo
 * has no sign of blessing, Amiri draws it. */
const SIGN = /(\uFDFA)/;
const Above: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => {
  const [size, h] = [42, 68];
  const w = text.replace(SIGN, "").length * size * 0.5 + (SIGN.test(text) ? size * 1.5 : 0) + 96;
  return (
    <g transform={`translate(${x} ${y}) rotate(-1.5)`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={INK} />
      <text textAnchor="middle" y={size * 0.34} fontFamily={SKETCH} fontWeight={900} fontSize={size} fill={YELLOW} style={{ direction: "rtl" }}>
        {text.split(SIGN).map((part, i) => (i % 2 ? <tspan key={i} fontFamily={FONT.arabic} fontWeight={700} fontSize={size * 1.3}>{part}</tspan> : part))}
      </text>
    </g>
  );
};

/** `above`: a line over the title, in the short itself only (`Alone`: not in a film, which says it, nor on a cover). A
 * short's title leaves 24 px under the series' name, and a scene opens pushed in by 5 %, which lifts what is at the
 * top by 30 px on the first frame: the line sits 80 px over the title's first baseline (clear of the name on frame 0)
 * and the title is written at 78 %, its band where it was, which clears the line by 8 px or more. */
export const SketchTitle: React.FC<{ x: number; y: number; lines: { text: string; band?: boolean; size?: number }[]; size?: number; wide?: [number, number]; above?: string }> = ({ x, y, lines, size = 118, wide, above }) => {
  const film = React.useContext(InFilm);
  const k = React.useContext(Alone) && above ? 0.78 : 1;
  const [px, py0] = film && wide ? wide : [x, y];
  const sizes = lines.map((l) => l.size ?? size);
  const fall = (by: number) => sizes.slice(1).reduce((s, sz) => s + sz * by * 1.22, 0) + sizes[sizes.length - 1] * by * 0.4;      // from the first baseline to the foot of the last line
  const py = py0 + fall(1) - fall(k);
  let top = 0;
  return (
    <g>
      {k < 1 && above ? <Above x={px - 4} y={py0 - 80} text={above} /> : null}
      {lines.map((l, i) => {
        const sz = sizes[i] * k;
        top += sz * (i ? 1.22 : 0);
        return <TitleLine key={i} x={px + (i % 2 ? 14 : -10)} y={py + top} size={sz} text={l.text} band={l.band} tilt={i % 2 ? -2 : -4} />;
      })}
    </g>
  );
};

/** What a figure says: a white balloon with a tail towards (tx, ty), heavy letters. */
export const Say: React.FC<{ x: number; y: number; text: string; to: [number, number]; size?: number; shout?: boolean }> = ({ x, y, text, to, size = 62, shout }) => {
  const w = Math.max(240, text.replace(/[\u064b-\u0652]/g, "").length * size * 0.55 + 120);
  const h = size * 1.9;
  const [tx, ty] = [to[0] - x, to[1] - y];
  const base = Math.max(-w / 2 + 70, Math.min(w / 2 - 70, tx * 0.35));
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${base - 34} ${h / 2 - 8} L ${tx} ${ty} L ${base + 34} ${h / 2 - 8} Z`} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.42} fill="#fff" stroke={shout ? RED : INK} strokeWidth={shout ? 12 : 9} />
      <path d={`M ${base - 28} ${h / 2 - 12} L ${base + 28} ${h / 2 - 12}`} stroke="#fff" strokeWidth={14} />
      <text y={size * 0.34} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={size} fill={shout ? RED : INK} style={{ direction: "rtl" }}>{text}</text>
    </g>
  );
};

/** The border of everything imagined: puffs of cloud all around the frame (the same on every frame). */
export const Imagined: React.FC<{ w: number; h: number; o?: number; k?: number }> = ({ w, h, o = 1, k = 1 }) => {
  // `k`: the size of its puffs (the film's frame is half as high as a short's: a thinner border there)
  const puffs: [number, number, number][] = [];
  const step = 118 * k;
  for (let i = 0, x = -20 * k; x < w + 60; x += step, i++) {
    puffs.push([x, (-40 + rnd(i) * 26) * k, (78 + rnd(i + 50) * 30) * k], [x + 40 * k, h + (40 - rnd(i + 9) * 26) * k, (78 + rnd(i + 70) * 30) * k]);
  }
  for (let i = 0, y = 60 * k; y < h; y += step, i++) {
    puffs.push([(-44 + rnd(i + 20) * 24) * k, y, (70 + rnd(i + 90) * 28) * k], [w + (44 - rnd(i + 30) * 24) * k, y + 50 * k, (70 + rnd(i + 110) * 28) * k]);
  }
  return o <= 0.001 ? null : (
    <g opacity={o}>
      {puffs.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + 9} fill={INK} />)}
      {puffs.map(([x, y, r], i) => <circle key={`i${i}`} cx={x} cy={y} r={r} fill="#fff" />)}
    </g>
  );
};

/** Short yellow strokes around a point: something just happened here. */
const Marks: React.FC<{ x: number; y: number; r?: number; n?: number; from?: number; span?: number }> = ({ x, y, r = 230, n = 5, from = -150, span = 120 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => {
      const a = rad(from + (span * i) / Math.max(1, n - 1));
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return (
        <g key={i}>
          <path d={`M ${c * r} ${s * r} L ${c * (r + 62)} ${s * (r + 62)}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
          <path d={`M ${c * r} ${s * r} L ${c * (r + 62)} ${s * (r + 62)}`} stroke={YELLOW} strokeWidth={13} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------------------------------------------------ the props

/** A bed seen from the side, its floor line at y: the head of the bed on the left. `over`: the blanket, drawn after him. */
const Bed: React.FC<{ x: number; y: number; w?: number; blanket?: string; part: "under" | "over" }> = ({ x, y, w = 760, blanket = "#f0a43a", part }) => (
  <g transform={`translate(${x} ${y})`}>
    {part === "under" ? (
      <>
        <rect x={-w / 2 - 26} y={-330} width={52} height={330} rx={16} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
        <rect x={w / 2 - 26} y={-210} width={52} height={210} rx={16} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
        <rect x={-w / 2} y={-170} width={w} height={120} rx={22} fill="#f4f1ea" stroke={INK} strokeWidth={9} />
        <ellipse cx={-w / 2 + 120} cy={-196} rx={118} ry={48} fill="#ffffff" stroke={INK} strokeWidth={9} />
      </>
    ) : (
      <>
        <path d={`M ${-w / 2 + 170} -176 Q ${-w / 2 + 300} -236 ${0} -214 Q ${w / 4} -200 ${w / 2 - 6} -176 L ${w / 2 - 6} -40 Q 0 -22 ${-w / 2 + 170} -40 Z`}
          fill={blanket} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M ${-w / 2 + 196} -150 Q 0 -196 ${w / 2 - 30} -150 M ${-w / 2 + 196} -96 Q 0 -130 ${w / 2 - 30} -96`} stroke={blend(blanket, "#ffffff", 0.45)} strokeWidth={12} fill="none" strokeLinecap="round" />
        <rect x={-w / 2 - 8} y={-60} width={w + 16} height={44} rx={12} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
      </>
    )}
  </g>
);

/** A phone in a hand, its screen to us. */
const Phone: React.FC<{ glow?: string; cracked?: boolean }> = ({ glow = "#b9f0c8", cracked }) => (
  <g transform="rotate(-8)">
    <rect x={-44} y={-140} width={88} height={160} rx={16} fill="#22242c" stroke={INK} strokeWidth={8} />
    <rect x={-33} y={-126} width={66} height={124} rx={8} fill={glow} />
    {cracked ? <path d="M -30 -110 L 4 -70 L -12 -44 L 20 -8 M 4 -70 L 30 -96" stroke={INK} strokeWidth={5} fill="none" /> : null}
  </g>
);

/** The bank's message, out of the phone: the amount in 123. */
const Deposit: React.FC<{ x: number; y: number; s?: number; amount?: string; colour?: string }> = ({ x, y, s = 1, amount = "+10,000,000", colour = "#16a34a" }) => (
  <g transform={`translate(${x} ${y}) rotate(4) scale(${s})`}>
    <path d="M -150 80 L -196 168 L -70 80 Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-250} y={-92} width={500} height={184} rx={34} fill="#fff" stroke={INK} strokeWidth={10} />
    <path d="M -140 87 L -84 87" stroke="#fff" strokeWidth={12} />
    <circle cx={-176} cy={0} r={50} fill="#f6c343" stroke={INK} strokeWidth={8} /><circle cx={-176} cy={0} r={32} fill="none" stroke="#c98d12" strokeWidth={6} />
    <text x={-176} y={18} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={48} fill="#a36d00">$</text>
    <text x={60} y={-22} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={40} fill="#5d6270" style={{ direction: "rtl" }}>رصيدك دلوقتي</text>
    <text x={60} y={58} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={70} fill={colour} style={{ direction: "ltr" }}>{amount}</text>
  </g>
);

const BillNote: React.FC<{ x: number; y: number; r: number; s?: number }> = ({ x, y, r, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-62} y={-32} width={124} height={64} rx={8} fill="#7fd08a" stroke={INK} strokeWidth={7} />
    <circle r={18} fill="#c9efcf" stroke="#2f8f47" strokeWidth={5} /><rect x={-52} y={-22} width={104} height={44} rx={4} fill="none" stroke="#2f8f47" strokeWidth={4} />
  </g>
);
/** Bank notes in the air, each at [x, y, tilt, size]; they sway. */
const Bills: React.FC<{ at: [number, number, number, number][]; t?: number }> = ({ at, t = 0 }) => (
  <g>
    {at.map(([x, y, r, s], i) => <BillNote key={i} x={x} y={y + Math.sin(t * 2 + i) * 10} r={r + Math.sin(t * 3 + i * 1.7) * 10} s={s} />)}
  </g>
);

/** A small car from the side, its wheels on y; `fire`: flames out of the bonnet (the du'a said in anger, granted). */
const Car: React.FC<{ x: number; y: number; s?: number; fire?: number; t?: number; colour?: string; flip?: boolean }> = ({ x, y, s = 1, fire = 0, t = 0, colour = "#f2c230", flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {fire > 0.01 ? (
      <g transform="translate(250 -150)" opacity={Math.min(1, fire * 2)}>
        {[0, 1, 2].map((i) => {
          const k = 1 + Math.sin(t * 9 + i * 2) * 0.12;
          return (
            <g key={i} transform={`translate(${(i - 1) * 74} ${i === 1 ? -20 : 0}) scale(${fire * (i === 1 ? 1.25 : 0.9)} ${fire * k * (i === 1 ? 1.25 : 0.9)})`}>
              <path d="M 0 -210 Q 56 -130 44 -78 Q 84 -104 78 -38 Q 76 22 0 28 Q -76 22 -78 -38 Q -84 -96 -40 -72 Q -52 -140 0 -210 Z" fill="#ff5a1f" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
              <path d="M 0 -120 Q 34 -70 28 -38 Q 44 -44 42 -14 Q 38 14 0 16 Q -38 14 -42 -14 Q -44 -50 -22 -40 Q -28 -80 0 -120 Z" fill={YELLOW} />
            </g>
          );
        })}
      </g>
    ) : null}
    <path d="M -330 -60 L -300 -150 Q -280 -236 -190 -240 L 60 -240 Q 130 -238 170 -160 L 300 -140 Q 350 -128 350 -70 L 350 -20 L -330 -20 Z" fill={colour} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <path d="M -250 -150 Q -238 -206 -186 -208 L -90 -208 L -90 -150 Z" fill="#cfeeff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -58 -208 L 50 -208 Q 100 -206 128 -150 L -58 -150 Z" fill="#cfeeff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 176 -150 L 176 -24 M -74 -150 L -74 -24" stroke={INK} strokeWidth={6} />
    <rect x={300} y={-112} width={44} height={30} rx={10} fill="#fff7c2" stroke={INK} strokeWidth={7} />
    <rect x={-336} y={-52} width={690} height={30} rx={12} fill="#3a3d47" stroke={INK} strokeWidth={8} />
    {[-200, 210].map((cx) => <g key={cx}><circle cx={cx} cy={-12} r={66} fill="#2b2d36" stroke={INK} strokeWidth={11} /><circle cx={cx} cy={-12} r={26} fill="#c9ccd3" stroke={INK} strokeWidth={7} /></g>)}
  </g>
);

/** The alarm clock: two bells, a face that shows the hour, legs; `ring`: it shakes and rings. */
const Alarm: React.FC<{ s?: number; hour?: string; ring?: number; t?: number; scared?: boolean; asleep?: boolean; size?: number }> = ({ s = 1, hour = "6:00", ring = 0, t = 0, scared, asleep, size }) => (
  <g transform={`scale(${s}) rotate(${Math.sin(t * 40) * 5 * ring})`}>
    <path d="M -70 86 L -96 128 M 70 86 L 96 128" stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <path d="M -108 -70 A 60 60 0 0 1 -22 -122 Z" fill="#e3262d" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 108 -70 A 60 60 0 0 0 22 -122 Z" fill="#e3262d" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 0 -112 L 0 -146" stroke={INK} strokeWidth={12} strokeLinecap="round" /><circle cx={0} cy={-150} r={13} fill={INK} />
    <circle r={112} fill="#e3262d" stroke={INK} strokeWidth={11} />
    <circle r={86} fill="#fffdf2" stroke={INK} strokeWidth={8} />
    {scared ? (
      <>
        <ellipse cx={-30} cy={-22} rx={15} ry={20} fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={30} cy={-22} rx={15} ry={20} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={-30} cy={-18} r={5} fill={INK} /><circle cx={30} cy={-18} r={5} fill={INK} />
      </>
    ) : asleep ? (
      <path d="M -46 -22 q 16 14 32 0 M 14 -22 q 16 14 32 0" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
    ) : null}
    <text y={scared || asleep ? 56 : 24} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={size ?? (scared || asleep ? 46 : 64)} fill={INK} style={{ direction: "ltr" }}>{hour}</text>
  </g>
);

/** Lines of sound out of something that rings. */
const Ringing: React.FC<{ x: number; y: number; r: number; t?: number }> = ({ x, y, r, t = 0 }) => (
  <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round">
    {[-1, 1].map((side) => [0, 1].map((i) => {
      const q = r + i * 46 + (Math.sin(t * 12) + 1) * 6;
      return <path key={`${side}${i}`} d={`M ${side * q * 0.86} ${-q * 0.5} A ${q} ${q} 0 0 ${side === 1 ? 1 : 0} ${side * q * 0.86} ${q * 0.5}`} />;
    }))}
  </g>
);

const Zzz: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g fontFamily={SKETCH} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">
    {[0, 1, 2].map((i) => <text key={i} x={x + i * 54} y={y - i * 62} fontSize={54 + i * 22}>Z</text>)}
  </g>
);

// ------------------------------------------------------------------------------------------------- the style images

/** The hero's room, drawn (2026-12-03): a wall, a skirting board, a floor, in the colours of the hour. Painted, it came
 * three times with something in the way: a wardrobe where the scenes draw their window, then, asked bare, a floor too
 * low or in perspective (a bed drawn flat stood on the wall). A scene brings all its furniture: the room only has to
 * put the floor under it, the same in the short and in the film, in the morning, at night and on a grey morning. */
const ROOMS: Record<string, { wall: [string, string]; ceiling: string; board: string; floor: [string, string]; line: string }> = {
  "room-morning": { wall: ["#fbdcae", "#f5c690"], ceiling: "#fdecd2", board: "#c98a45", floor: ["#c9814a", "#a9612f"], line: "#6e3a18" },
  "room-night": { wall: ["#1c2757", "#151d45"], ceiling: "#222e66", board: "#0f1533", floor: ["#1d2550", "#121838"], line: "#070a1c" },
  "room-dawn": { wall: ["#ddd6cc", "#cdc3b6"], ceiling: "#e8e3db", board: "#9b8b79", floor: ["#a48b76", "#8a735f"], line: "#4f4036" },
};
const Room: React.FC<{ id: string; w: number; h: number; wide?: boolean }> = ({ id, w, h, wide }) => {
  const c = ROOMS[id];
  const k = wide ? WIDE_K : 1;
  const floor = wide ? (F - 40 - WIDE_TOP) * WIDE_K : F - 40;      // where the wall meets the floor: just above the feet (F + 30)
  const [top, board] = [h * 0.085, 46 * k];                         // the edge of the ceiling, under the names; the skirting board
  const rows = [0, 0.16, 0.36, 0.62, 1].map((r) => floor + (h - floor) * r);     // the boards of the floor, wider toward us
  return (
    <>
      <defs>
        <linearGradient id={`wall-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.wall[0]} /><stop offset="1" stopColor={c.wall[1]} /></linearGradient>
        <linearGradient id={`boards-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.floor[0]} /><stop offset="1" stopColor={c.floor[1]} /></linearGradient>
      </defs>
      <rect width={w} height={floor} fill={`url(#wall-${id})`} />
      <rect width={w} height={top} fill={c.ceiling} />
      <path d={`M 0 ${top} L ${w} ${top}`} stroke={c.line} strokeWidth={5 * k} opacity={0.5} />
      <rect y={floor} width={w} height={h - floor} fill={`url(#boards-${id})`} />
      {rows.slice(1, -1).map((y) => <path key={y} d={`M 0 ${y} L ${w} ${y}`} stroke={c.line} strokeWidth={4 * k} opacity={0.36} />)}
      {rows.slice(0, -1).flatMap((y, i) => [0.05, 0.3, 0.55, 0.8].map((x) => (
        <path key={`${i}-${x}`} d={`M ${w * (x + (i % 2) * 0.12)} ${y} L ${w * (x + (i % 2) * 0.12)} ${rows[i + 1]}`} stroke={c.line} strokeWidth={4 * k} opacity={0.28} />
      )))}
      <rect y={floor - board} width={w} height={board} fill={c.board} />
      <path d={`M 0 ${floor - board} L ${w} ${floor - board} M 0 ${floor} L ${w} ${floor}`} stroke={c.line} strokeWidth={5 * k} opacity={0.7} />
    </>
  );
};

/** A set, full frame: the room is drawn (ROOMS), the others painted (video/public/takhayyal/<id>-<look>.jpg); a flat
 * light while one is not painted yet. */
const SetImage: React.FC<{ id: string; look: string; w: number; h: number; painted: boolean; wide?: boolean }> = ({ id, look, w, h, painted, wide }) => {
  if (ROOMS[id]) return <Room id={id} w={w} h={h} wide={wide} />;
  const [a, b] = ({ "bedroom-morning": ["#ffe9b8", "#f3b27a"], "bedroom-night": ["#141a3c", "#3a3f78"], "street-morning": ["#9fd4ff", "#f4dfb0"],
    terrace: ["#7fd0ff", "#ffe6a8"], "villa-door": ["#ffd9a0", "#e8a268"], "salon-gold": ["#f6d27a", "#b9822e"], "bedroom-dawn": ["#b7c9ee", "#f7c9a0"],
    "meeting-room": ["#e6edf5", "#b7c3d4"], "living-night": ["#2d2c52", "#7a5560"] } as Record<string, [string, string]>)[id] ?? ["#333", "#777"];
  return painted ? (
    <image href={staticFile(`takhayyal/${id}${wide ? "-wide" : ""}-${look}.jpg`)} x={0} y={0} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
  ) : (
    <>
      <defs><linearGradient id={`flat-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width={w} height={h} fill={`url(#flat-${id})`} />
      <rect y={h * (wide ? 0.8 : 0.76)} width={w} height={h * 0.24} fill="rgba(60,40,30,.25)" />
    </>
  );
};

export type TakhayyalStyleProps = { shot: "tharwa" | "daawa" | "sarmad" | "beg" | "faces"; look: "cartoon" | "paint"; painted: boolean; t?: number };

const FLOOR = 1600;

/** First frames and gags of the series, as the validated storyboard describes them (docs/scripts/takhayyal.md), as style
 * images (9:16), and the hero's faces on one sheet. */
export const TakhayyalStyle: React.FC<TakhayyalStyleProps> = ({ shot, look, painted, t = 0.4 }) => {
  const [W, H] = [1080, 1920];
  let body: React.ReactNode;
  if (shot === "tharwa") {
    // The first frame of short 1: the wish as a title, هاني in bed, his eyes out of his head at what the phone says.
    body = (
      <>
        <SetImage id="bedroom-morning" look={look} w={W} h={H} painted={painted} />
        <Bills at={[[150, 730, -24, 1.1], [955, 690, 28, 1.15], [915, 1215, -38, 1.15], [150, 1290, 22, 1.05], [690, 1330, 14, 0.95]]} t={t} />
        <Bed x={520} y={FLOOR + 40} part="under" />
        <Hany x={450} y={FLOOR + 100} s={1.12} pose={POSES.hold} face={{ ...FACES.shock, look: [0.75, -0.2] }} look={LOOKS.pyjama} t={t} half right={<Phone />} />
        <Bed x={520} y={FLOOR + 40} part="over" />
        <Marks x={450} y={FLOOR - 500} r={236} n={4} from={-178} span={62} />
        <Deposit x={790} y={905} s={0.8} />
        <SketchTitle x={540} y={372} lines={[{ text: "لو صحيت", size: 132 }, { text: "لقيت نفسك", size: 132 }, { text: "غني؟!", band: true, size: 170 }]} />
        <Imagined w={W} h={H} />
      </>
    );
  } else if (shot === "daawa") {
    // A gag of short 2: « يا رب تولّعي! »… and the bonnet is on fire.
    body = (
      <>
        <SetImage id="street-morning" look={look} w={W} h={H} painted={painted} />
        <Car x={760} y={FLOOR + 20} s={0.98} fire={1} t={t} flip />
        <Hany x={230} y={FLOOR + 60} s={1.05} pose={POSES.dread} face={{ ...FACES.panic, look: [0.8, 0.2] }} t={t} />
        <Marks x={230} y={FLOOR - 540} r={230} n={5} from={-175} span={100} />
        <Say x={500} y={600} text="يا رب تولّعي!" to={[300, 900]} size={92} shout />
        <Imagined w={W} h={H} />
      </>
    );
  } else if (shot === "sarmad") {
    // The first frame of short 3, as the storyboard says: 6:00, the alarm screams, هاني red-eyed with both hands on it.
    body = (
      <>
        <SetImage id="bedroom-night" look={look} w={W} h={H} painted={painted} />
        <Bed x={520} y={FLOOR + 40} part="under" blanket="#5a74c9" />
        <Bed x={520} y={FLOOR + 40} part="over" blanket="#5a74c9" />
        <Hany x={500} y={FLOOR + 50} s={1.12} pose={POSES.clutch} face={{ ...FACES.fury, look: [0, 0.7] }} look={LOOKS.pyjama} t={t} sit shadow={false}
          front={<g transform="translate(0 -240)"><Alarm s={1.3} ring={1} t={t} scared /></g>} />
        <Ringing x={500} y={FLOOR - 219} r={214} t={t} />
        <SketchTitle x={540} y={430} lines={[{ text: "لو الليل", size: 150 }, { text: "ما خلصش؟!", band: true, size: 150 }]} />
        <Imagined w={W} h={H} />
      </>
    );
  } else if (shot === "beg") {
    // A gag of short 3 (scene `beg`): the night does not end, the alarm sleeps, and هاني begs it to ring.
    body = (
      <>
        <SetImage id="bedroom-night" look={look} w={W} h={H} painted={painted} />
        <Bed x={520} y={FLOOR + 40} part="under" blanket="#5a74c9" />
        <Bed x={520} y={FLOOR + 40} part="over" blanket="#5a74c9" />
        <Hany x={500} y={FLOOR + 50} s={1.12} pose={POSES.clutch} face={{ ...FACES.plead, look: [0, 0.7] }} look={LOOKS.pyjama} t={t} sit shadow={false}
          front={<g transform="translate(0 -240)"><Alarm s={1.3} hour="3:00" asleep /></g>} />
        <Zzz x={770} y={1330} />
        <Say x={540} y={705} text="رنّ… أبوس إيدك رنّ!" to={[590, 880]} size={78} />
        <Imagined w={W} h={H} />
      </>
    );
  } else {
    // The hero's faces, for the owner to judge the expressions.
    const moods: Mood[] = ["calm", "joy", "shock", "panic", "rage", "fury", "smug", "tired", "sad", "scared", "plead", "asleep"];
    body = (
      <>
        <rect width={W} height={H} fill="#fdf3dc" />
        <SketchTitle x={540} y={250} lines={[{ text: "هاني", size: 150 }]} />
        {moods.map((m, i) => (
          <g key={m} transform={`translate(${160 + (i % 4) * 254} ${520 + Math.floor(i / 4) * 290}) scale(0.58)`}>
            <BigHead face={FACES[m]} t={t} />
          </g>
        ))}
        <Hany x={150} y={1820} s={0.62} pose={POSES.stand} face={FACES.calm} t={t} />
        <Hany x={400} y={1820} s={0.62} pose={POSES.cheer} face={FACES.joy} t={t} />
        <Hany x={650} y={1820} s={0.62} pose={POSES.scold} face={FACES.rage} t={t} />
        <Hany x={960} y={1820} s={0.4} pose={POSES.stand} face={FACES.guilty} look={LOOKS.kid} t={t} />
      </>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{body}</svg>
    </AbsoluteFill>
  );
};

/** The film's frame (16:9): the same hero and set, wide; the title takes the right of the picture. */
export const TakhayyalStyleWide: React.FC<Omit<TakhayyalStyleProps, "shot">> = ({ look, painted, t = 0.4 }) => {
  const [W, H] = [1920, 1080];
  const floor = 930;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <SetImage id="bedroom-morning" look={look} w={W} h={H} painted={painted} wide />
        <Bills at={[[170, 170, -30, 1.2], [300, 560, 20, 1.05], [985, 170, 35, 1.2], [1000, 600, -20, 1.1], [1230, 800, 15, 1.05], [1540, 720, -32, 1.15], [1720, 880, 24, 1]]} t={t} />
        <g transform={`translate(0 ${floor - FLOOR}) `}>
          <Bed x={560} y={FLOOR + 30} w={700} part="under" />
          <Bed x={560} y={FLOOR + 30} w={700} part="over" />
        </g>
        <Hany x={640} y={floor - 150} s={0.86} pose={POSES.cheer} face={FACES.joy} look={LOOKS.pyjama} t={t} />
        <Marks x={640} y={floor - 790} r={200} n={6} from={-160} span={140} />
        <SketchTitle x={1400} y={330} lines={[{ text: "تخيّل لو…", size: 190 }, { text: "3 أمنيات", band: true, size: 130 }]} />
        <Imagined w={W} h={H} />
      </svg>
    </AbsoluteFill>
  );
};
export { Zzz, Ringing, Alarm };
// What another series drawn in this style needs (« واضرب لهم مثلًا », Amthal.tsx): the engine, its props, its measures.
export { sketch, toward, Pop, pop, ease, Marks, Tag, POSE, P, lerp, rnd, Phone, Bed, Window, FloorRug, RolledRug, F, FILM, WIDE_K, WIDE_TOP, InFilm, Alone, INK, YELLOW, RED, SKETCH };
export type { Scene, Cam, Frame };
/** A set as a scene shows it, for a picture inside a picture (Amthal.tsx: a frozen frame gone small in a corner). */
export const TheSet: React.FC<{ id: string }> = ({ id }) => <SetImage id={id} look={SET_LOOK} w={W} h={H} painted={PAINTED.has(id)} />;

// ---------------------------------------------------------------------------------------------------------- the shorts

const [W, H] = [1080, 1920];
/** The floor of a scene: the narration is written under it, as a subtitle (LAYOUT). */
const F = 1350;
/** The look of the painted sets: `cartoon`, the owner's choice of 2026-12-03 (« A · cartoon », over `paint`), and the
 * sets painted so far. */
export const SET_LOOK = "cartoon";
export const PAINTED = new Set<string>(["street-morning", "terrace", "villa-door", "salon-gold", "meeting-room", "living-night",
  // the sets of the film (16:9); the room is drawn in both formats (ROOMS)
  "villa-door-wide", "living-night-wide", "salon-gold-wide", "terrace-wide", "street-morning-wide", "meeting-room-wide"]);
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (u: number, a: number, b: number) => interpolate(u, [a, b], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
/** 0 → 1 from the second `a`, past 1 and back: something pops. */
const pop = (u: number, a: number, d = 0.4) => {
  const k = Math.max(0, Math.min(1, (u - a) / d));
  return k === 0 ? 0 : 1 - Math.pow(1 - k, 3) * Math.cos(k * Math.PI * 2.2);
};
const Pop: React.FC<{ x: number; y: number; k: number; r?: number; children: React.ReactNode }> = ({ x, y, k, r = 0, children }) =>
  k <= 0.001 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k}) translate(${-x} ${-y})`}>{children}</g>;

/** When a scene happens (« أول يوم », « بعد شهر »): a red band that pops as the voice says it. */
const Tag: React.FC<{ text: string; k: number; x?: number; y?: number; wide?: [number, number] }> = ({ text, k, x = 540, y = 470, wide }) => {
  const film = React.useContext(InFilm);
  const [px, py] = film && wide ? wide : [x, y];
  return <Pop x={px} y={py} k={k}><SketchTitle x={px} y={py} lines={[{ text, band: true, size: 100 }]} /></Pop>;
};

/** A window on the wall: a morning sky, or a field under a fine steady rain (42:27, « بقدر »; `grown`: its shoots, 0 to 1). */
const Window: React.FC<{ x: number; y: number; w?: number; h?: number; view?: "sky" | "rain" | "night"; t?: number; grown?: number; dawn?: number; sun?: number }> = ({ x, y, w = 280, h = 330, view = "sky", t = 0, grown = 0, dawn = 0, sun = 1 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 44} rx={14} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
    <clipPath id={`win-${view}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
    <g clipPath={`url(#win-${view})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={view === "sky" ? blend("#ffb37a", "#8fd3ff", sun) : view === "night" ? "#10163a" : "#a9bdd3"} />
      {view === "night" ? (
        <>
          {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-w / 2 + rnd(i + 60) * w} cy={-h / 2 + rnd(i + 80) * h * 0.6} r={3 + rnd(i) * 3} fill="#fff" opacity={(0.5 + 0.5 * Math.sin(t * 2 + i)) * (1 - dawn * 0.7)} />)}
          <circle cx={-w * 0.24} cy={-h * 0.26} r={w * 0.09} fill="#f4f1d0" opacity={1 - dawn * 0.5} />
          <rect x={-w / 2} y={h * 0.5 - h * 0.34 * dawn} width={w} height={h * 0.34 * dawn + 2} fill="#ff9d4a" opacity={0.85 * dawn} />
          <rect x={-w / 2} y={h * 0.3 - 5} width={w} height={10} fill="#ffe08a" opacity={Math.min(1, dawn * 2.5)} />
          <path d={`M ${-w / 2 - 10} ${h * 0.3} q ${w * 0.3} -26 ${w * 0.55} -4 q ${w * 0.25} -22 ${w * 0.55} 6 L ${w / 2 + 10} ${h / 2 + 10} L ${-w / 2 - 10} ${h / 2 + 10} Z`} fill="#070a1c" />
          <path d={`M ${w * 0.26} ${h * 0.34} l 0 ${-h * 0.36} q 0 -18 ${-w * 0.09} -18`} stroke="#070a1c" strokeWidth={9} fill="none" strokeLinecap="round" />
          <circle cx={w * 0.17} cy={-h * 0.02} r={11} fill="#ffe9a0" opacity={1 - dawn} />
        </>
      ) : view === "sky" ? (
        <>
          <circle cx={-w * 0.22} cy={lerp(h * 0.22, -h * 0.2, sun)} r={40} fill="#ffe36b" stroke={INK} strokeWidth={6} />
          <path d={`M ${-w / 2 - 10} ${h * 0.32} q ${w * 0.3} -70 ${w * 0.55} -14 q ${w * 0.25} -44 ${w * 0.55} 16 L ${w / 2 + 10} ${h / 2 + 10} L ${-w / 2 - 10} ${h / 2 + 10} Z`} fill="#7ccf7a" stroke={INK} strokeWidth={6} />
        </>
      ) : (
        <>
          <path d={`M ${-w / 2 - 10} ${-h * 0.2} q 60 -50 130 -16 q 50 -44 120 -6 q 60 -30 ${w * 0.5} 16 L ${w / 2 + 10} ${-h / 2 - 10} L ${-w / 2 - 10} ${-h / 2 - 10} Z`} fill="#8497ad" />
          <path d={`M ${-w / 2 - 10} ${h * 0.16} q ${w * 0.3} -40 ${w * 0.55} -6 q ${w * 0.25} -30 ${w * 0.55} 10 L ${w / 2 + 10} ${h / 2 + 10} L ${-w / 2 - 10} ${h / 2 + 10} Z`} fill="#8a6b45" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 9 }, (_, i) => {
            const [px, py] = [-w / 2 + 26 + ((i * 53) % (w - 40)), h * 0.26 + ((i * 37) % (h * 0.2))];
            const g = Math.max(0, Math.min(1, grown * 1.6 - rnd(i + 3) * 0.6));
            return <path key={`g${i}`} d={`M ${px} ${py} q -4 ${-22 * g} -14 ${-34 * g} M ${px} ${py} q 4 ${-22 * g} 14 ${-30 * g} M ${px} ${py} l 0 ${-40 * g}`} stroke="#3fae52" strokeWidth={7} fill="none" strokeLinecap="round" />;
          })}
          {Array.from({ length: 26 }, (_, i) => {
            const px = -w / 2 + rnd(i) * w;
            const py = ((rnd(i + 30) * h + t * 430) % (h + 40)) - h / 2 - 20;
            return <path key={i} d={`M ${px} ${py} l -5 26`} stroke="#f2f9ff" strokeWidth={3.5} strokeLinecap="round" />;
          })}
        </>
      )}
    </g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={INK} strokeWidth={7} />
    <rect x={-w / 2 - 44} y={h / 2 + 12} width={w + 88} height={26} rx={10} fill="#a8734f" stroke={INK} strokeWidth={8} />
  </g>
);

/** A big phone that rings, its screen to us: who calls, two buttons; `missed`: the calls he did not take, counted. */
const Ringer: React.FC<{ x: number; y: number; name: string; ring: number; t: number; missed: number }> = ({ x, y, name, ring, t, missed }) => (
  <g transform={`translate(${x} ${y}) rotate(${6 + Math.sin(t * 46) * 3.5 * ring})`}>
    <rect x={-170} y={-300} width={340} height={600} rx={46} fill="#22242c" stroke={INK} strokeWidth={11} />
    <rect x={-146} y={-270} width={292} height={540} rx={26} fill={missed > 0 ? "#3a3d47" : "#e9f7ee"} />
    <g transform="translate(0 -150) scale(0.5)" opacity={missed > 0 ? 0.55 : 1}><BigHead face={FACES.calm} hair="tuft" skin="#eef0f3" /></g>
    <text y={18} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={54} fill={missed > 0 ? "#c9ccd3" : INK} style={{ direction: "rtl" }}>{name}</text>
    {missed > 0 ? (
      <path d="M -54 100 L 54 208 M 54 100 L -54 208" stroke={RED} strokeWidth={26} strokeLinecap="round" />
    ) : (
      <>
        <circle cx={-76} cy={170} r={52} fill={RED} stroke={INK} strokeWidth={8} /><path d="M -100 170 q 24 -22 48 0" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" />
        <circle cx={76} cy={170} r={52} fill="#22b455" stroke={INK} strokeWidth={8} /><path d="M 56 152 q -6 30 40 36" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" />
      </>
    )}
    {missed > 0 ? (
      <g transform={`translate(150 -280) scale(${1 + 0.12 * Math.abs(Math.sin(missed * Math.PI))})`}>
        <circle r={62} fill={RED} stroke={INK} strokeWidth={9} />
        <text y={22} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={64} fill="#fff">{Math.max(1, Math.floor(missed))}</text>
      </g>
    ) : null}
  </g>
);

/** A deckchair from the side, its feet on y. */
const Deckchair: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -250 0 L -150 -150 M 240 0 L 150 -130 M -60 0 L -60 -130" stroke={INK} strokeWidth={20} strokeLinecap="round" />
    <path d="M -330 -360 L -220 -380 L -120 -150 L 280 -128 L 284 -84 L -150 -100 Z" fill="#ffcf3f" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -292 -312 L -186 -326 M -262 -250 L -158 -262 M -232 -190 L -130 -200 M 20 -142 L 20 -94 M 150 -134 L 150 -88" stroke="#e3262d" strokeWidth={14} strokeLinecap="round" />
  </g>
);

/** A parcel held against the chest. */
const Parcel: React.FC = () => (
  <g transform="translate(0 -300)">
    <rect x={-92} y={-70} width={184} height={140} rx={10} fill="#d9a066" stroke={INK} strokeWidth={9} />
    <path d="M 0 -70 L 0 70 M -92 -10 L 92 -10" stroke="#a8713a" strokeWidth={12} />
  </g>
);

/** The prayer rug, rolled and left standing in a corner; `dust`: 0 to 1, what has settled on it. */
const RolledRug: React.FC<{ x: number; y: number; dust: number; t: number }> = ({ x, y, dust, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={30} cy={8} rx={170} ry={26} fill="rgba(30,18,10,.3)" />
    <g transform="rotate(9)">
      <rect x={-82} y={-640} width={164} height={640} rx={30} fill="#9a2c3a" stroke={INK} strokeWidth={11} />
      {[-520, -400, -280, -160].map((yy) => <path key={yy} d={`M -82 ${yy} q 82 34 164 0 M -82 ${yy + 44} q 82 34 164 0`} stroke="#e8b84a" strokeWidth={9} fill="none" />)}
      <path d="M -82 -70 L 82 -70 M -70 -30 l 0 44 M -35 -30 l 0 50 M 0 -30 l 0 52 M 35 -30 l 0 50 M 70 -30 l 0 44" stroke="#e8b84a" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={0} cy={-640} rx={82} ry={30} fill="#c2495a" stroke={INK} strokeWidth={10} />
      <path d="M 44 -640 q -10 -18 -44 -16 q -40 4 -34 20 q 8 14 34 10 q 22 -4 14 -12" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <g opacity={dust}>
        <rect x={-82} y={-640} width={164} height={640} rx={30} fill="#b9b3a8" opacity={0.5} />
        <ellipse cx={0} cy={-640} rx={82} ry={30} fill="#c9c3b7" opacity={0.85} />
        <path d="M -70 -652 q 22 -26 50 -8 q 26 -22 54 0 q 22 -10 34 10" fill="#d8d2c6" stroke="#8d877c" strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
    {/* the cobweb, from the corner of the wall to the rug */}
    <g stroke="#f4f4f4" strokeWidth={5} fill="none" opacity={0.35 + 0.6 * dust} strokeLinecap="round">
      <path d="M 330 -900 L 96 -660 M 330 -900 L 150 -540 M 330 -900 L 250 -500 M 330 -900 L 40 -780" />
      <path d="M 268 -836 q -14 26 6 44 M 216 -784 q -30 40 12 86 q 30 34 66 30 M 150 -716 q -44 60 30 130 q 44 44 96 46 M 78 -700 q -20 20 -14 -74" />
    </g>
    <g transform={`translate(250 ${-900 + 250 * dust + Math.sin(t * 2) * 8})`} opacity={dust}>
      <path d={`M 0 ${-250 * dust} L 0 0`} stroke="#f4f4f4" strokeWidth={4} />
      <circle r={20} fill={INK} /><path d="M -18 -6 l -22 -14 M -20 4 l -26 2 M -16 14 l -20 18 M 18 -6 l 22 -14 M 20 4 l 26 2 M 16 14 l 20 18" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  </g>
);

/** The rug on the floor, seen from the side, unrolled over `open` (0 to 1) from its left end. */
const FloorRug: React.FC<{ x: number; y: number; open: number }> = ({ x, y, open }) => {
  const len = 60 + 300 * open;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M 0 0 L ${len} 0 L ${len + 70} 62 L 50 62 Z`} fill="#9a2c3a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {open > 0.5 ? <path d={`M 60 14 L ${len - 10} 14 L ${len + 34} 50 L 96 50 Z`} fill="none" stroke="#e8b84a" strokeWidth={7} strokeLinejoin="round" opacity={(open - 0.5) * 2} /> : null}
      {open < 0.98 ? <g transform={`translate(${len + 36} 20)`}><circle r={46 - 26 * open} fill="#c2495a" stroke={INK} strokeWidth={9} /><circle r={Math.max(4, 20 - 14 * open)} fill="none" stroke={INK} strokeWidth={5} /></g> : null}
    </g>
  );
};

const POSE = {
  /** The right arm up and back, something in the hand: about to throw. */
  wind: P([-34, -22], [165, 20], [-10, 4], [10, -4], -8, -4),
  /** The arm flung out to the right. */
  thrown: P([-44, 34], [80, 8], [-14, 4], [20, -8], 12, 6),
  /** A phone held to the mouth. */
  call: P([-18, 12], [48, 128], [-8, 2], [8, -2], -3, -4),
  /** Lying back, the right arm out to something beside him. */
  reach: P([-40, -80], [92, -6], [-8, 2], [8, -2], -6, -6),
  lounge: P([-150, -150], [30, 60], [-8, 2], [8, -2], -10, -8),
  /** A finger raised at someone. */
  finger: P([-30, 20], [120, 10], [-10, 4], [12, -4], 6, 4),
  /** Backing away, hands up. */
  recoil: P([-96, -70], [96, 70], [-22, 6], [2, 4], -14, -6),
  /** Bent to the floor on his right. */
  bend: P([-10, 30], [52, 10], [-12, 14], [14, 10], 26, 10),
  /** Both palms up in front of the chest. */
  ask: P([-50, -170], [50, 170], [-8, 2], [8, -2], 0, -6),
} satisfies Record<string, Pose>;

/** A scene of a sketch: its painted set and what is drawn on it. `u`: seconds since the scene began; `at(n)`: seconds
 * since the voice began the n-th phrase of the scene's narration (negative before); `cover`: the bare still of a
 * thumbnail's panel, which writes its own title (the cover of a short keeps the scene's drawn title: `titled`). `imagined`: inside the cloud border; `dreams`: the second the border closes in (the dream
 * begins); `wakes`: the second it bursts (the dream ends); `grey`: the set without its colours (the picture frozen);
 * `still`: the second of the scene a cover shows. `film`: drawn in the film's frame (16:9), where a scene has room beside
 * its figure and little above it: what the short puts over the head (a tag, a balloon, a window) stands beside it there.
 * `cam`: the film's shot of the scene. */
type Scene = { set: string; imagined?: boolean; wakes?: number; dreams?: number; grey?: boolean; still?: number;
  cam?: (u: number, at: (n: number) => number) => Cam;
  /** Drawn instead of the set, over the whole frame, short or film (a parable's bare sea, desert or field: Amthal.tsx);
   * when it draws nothing (null), the set is there. `over`: drawn over the whole frame, outside the camera (the line
   * around a picture in a book). */
  back?: (frame: Frame, u: number, t: number, at: (n: number) => number) => React.ReactNode;
  over?: (frame: Frame, u: number, t: number) => React.ReactNode;
  /** `talk(who)`: how open the mouth of the character `who` is now (0 when he says nothing): a short with a cast of
   * voices (« فيه ناس كده »); a scene told by the narrator alone leaves it. */
  draw: (u: number, t: number, at: (n: number) => number, cover: boolean, film: boolean, talk: (who: string) => number) => React.ReactNode };

/** A shot of the film: `[z, x, y]`, z times closer than the whole stage, the point (x, y) of the short's scene at the middle
 * of the picture (the frame above its subtitle). At z, the picture shows from y - 490 / z (under the cloud border, which
 * covers 70 px of each edge) down to y + 585 / z (where the subtitle begins) and 1135 / z on each side; the set always
 * covers the frame (the shot is held inside it). A standing figure and nothing over its head: `[1.45, x, 1015]`. */
type Cam = [number, number, number];
/** From one shot to another (`k`: 0 to 1): a push on a word is `toward(a, b, ease(at(n), 0, 0.25))`. */
const toward = (a: Cam, b: Cam, k: number): Cam => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** The frame a sketch is drawn in: the short's, or the film's (16:9). There the scene drawn for the short keeps the middle
 * of a wide set: what it draws stands between 380 and 1380 of the short, scaled so the subtitle keeps a band under it. */
type Frame = { w: number; h: number; wide: boolean };
const TALL: Frame = { w: W, h: H, wide: false };
const FILM: Frame = { w: 1920, h: 1080, wide: true };
// The film's frame: a short's scene from its title line (380) to its feet (1380) between the top border and the subtitle.
const [WIDE_K, WIDE_TOP, WIDE_PUFF] = [0.78, 272, 0.72];
/** The transform of a shot over the film's whole picture (the set and the scene on it). */
const shot = ([z, x, y]: Cam, frame: Frame) => {
  const [px, py] = [(frame.w - W * WIDE_K) / 2 + x * WIDE_K, (y - WIDE_TOP) * WIDE_K];
  const tx = Math.min(0, Math.max(frame.w * (1 - z), frame.w / 2 - px * z));
  const ty = Math.min(0, Math.max(frame.h * (1 - z), frame.h * 0.43 - py * z));
  return `translate(${tx} ${ty}) scale(${z})`;
};

const SILENT = () => 0;
const sketch = (scenes: Record<string, Scene>, frame: Frame = TALL): Drawn => ({ t, show, since, said, phrase, recited, titled, alone, talking }) => {
  const ids = Object.keys(scenes);
  const cover = !said && !phrase;                                         // a cover's still: no voice to time anything
  // hard cuts: the scene that is most there (a cross-fade's middle is 0.2 s before its segment)
  const now = ids.reduce((best, id) => (show(id) > show(best) ? id : best), ids[0]);
  const scene = scenes[now];
  const u = cover ? scene.still ?? 2 : t - since(now);
  const at = (n: number) => (cover ? u : t - (said ? said(now, n) : phrase ? phrase(now, n) : since(now) + n));
  const push = cover ? 1 : 1.05 - 0.05 * ease(u, -0.2, 0.22);
  const [cx, cy] = [frame.w / 2, frame.h / 2];
  const cam = frame.wide && !cover && scene.cam ? shot(scene.cam(u, at), frame) : "";
  // the cloud border: there around what is imagined; it closes in when the dream begins, bursts when it ends
  const away = cover ? (scene.imagined ? 0 : 1) : scene.wakes !== undefined ? ease(u, scene.wakes, scene.wakes + 0.35)
    : scene.dreams !== undefined ? 1 - ease(u, scene.dreams, scene.dreams + 0.45) : scene.imagined ? 0 : 1;
  return (
    <>
      <defs><filter id="tk-grey"><feColorMatrix type="saturate" values="0.05" /></filter></defs>
      <g transform={`translate(${cx} ${cy}) scale(${push}) translate(${-cx} ${-cy}) ${cam}`}>
        <g filter={scene.grey ? "url(#tk-grey)" : undefined}>
          {scene.back?.(frame, u, t, at)
            ?? <SetImage id={scene.set} look={SET_LOOK} w={frame.w} h={frame.h} painted={PAINTED.has(frame.wide ? `${scene.set}-wide` : scene.set)} wide={frame.wide} />}
        </g>
        <g transform={frame.wide ? `translate(${(frame.w - W * WIDE_K) / 2} ${-WIDE_TOP * WIDE_K}) scale(${WIDE_K})` : undefined}><InFilm.Provider value={frame.wide}><Alone.Provider value={!!alone && !cover && !frame.wide}>{scene.draw(u, t, at, cover && !titled, frame.wide, talking ?? SILENT)}</Alone.Provider></InFilm.Provider></g>
      </g>
      {away < 1 ? <g transform={`translate(${cx} ${cy}) scale(${1 + away * 0.45}) translate(${-cx} ${-cy})`}><Imagined w={frame.w} h={frame.h} o={1 - away} k={frame.wide ? WIDE_PUFF : 1} /></g> : null}
      {scene.over && !cover ? scene.over(frame, u, t) : null}
      {/* a verse is recited: a dark veil over the whole picture, its border too, under the verse's text */}
      {recited && !cover ? <rect width={frame.w} height={frame.h} fill="#070b1e" opacity={0.84 * recited} /> : null}
    </>
  );
};

/** Bank notes that rain over the whole frame. */
const rain = (u: number, film = false): [number, number, number, number][] =>
  Array.from({ length: film ? 28 : 12 }, (_, i) => [film ? -640 + rnd(i) * 2360 : 70 + rnd(i) * 940, ((rnd(i + 40) * 1500 + (u + 0.4) * 560) % 1500) + 180, rnd(i + 7) * 70 - 35, 0.9 + rnd(i + 11) * 0.3]);

// « لو صحيت لقيت نفسك غني؟ » (42:27): the wish, granted, and what it does to him.
const THARWA: Record<string, Scene> = {
  hook: { set: "room-morning", imagined: true, still: 1, cam: () => [1.27, 285, 968], draw: (_u, t, at, cover) => (
    <>
      <Bills at={[[150, 600, -24, 1.05], [960, 560, 28, 1.1], [930, 1090, -38, 1.1], [130, 1130, 22, 1], [700, 1200, 14, 0.9]]} t={t} />
      <Bed x={520} y={F + 30} part="under" />
      <Hany x={450} y={F + 96} pose={POSES.hold} face={{ ...FACES.shock, look: at(1) > 0 ? [0, 0.1] : [0.75, -0.2] }} look={LOOKS.pyjama} t={t} half right={<Phone />} />
      <Bed x={520} y={F + 30} part="over" />
      <Marks x={450} y={F - 438} r={200} n={4} from={-178} span={62} />
      <Pop x={765} y={830} k={1 + 0.035 * Math.sin(t * 7)}><Deposit x={765} y={830} s={0.72} /></Pop>
      {cover ? null : <SketchTitle x={540} y={376} wide={[-180, 720]} lines={[{ text: "لو صحيت", size: 106 }, { text: "لقيت نفسك", size: 106 }, { text: "غني؟!", band: true, size: 138 }]} />}
    </>
  ) },
  wake: { set: "room-morning", imagined: true, draw: (u, t, _at, _cover, film) => {
    const j = Math.abs(Math.sin(Math.max(0, u + 0.15) * 5.4));           // he jumps on the bed
    return (
      <>
        <Bed x={520} y={F + 30} part="under" />
        <Bed x={520} y={F + 30} part="over" />
        <Hany x={520} y={F - 150} s={0.94} pose={{ ...POSES.cheer, lift: 20 + j * 170, armL: [-112 - j * 20, -24], armR: [112 + j * 20, 24] }} face={FACES.joy} look={LOOKS.pyjama} t={t} shadow={false} />
        <Marks x={520} y={F - 660 - j * 160} r={196} n={6} from={-160} span={140} />
        <Bills at={rain(u, film)} t={t} />
      </>
    );
  } },
  quit: { set: "room-morning", imagined: true, cam: () => [1.36, 430, 990], draw: (u, t, at, _cover, film) => {
    const call = u - at(2);                                                // the second the voice says « وساب الشغل »
    const [wx, wy] = film ? [1080, 830] : [860, 650];                      // the window the alarm flies out of
    const [bx, by] = film ? [690, 790] : [470, 640];                       // his words
    const fly = Math.max(0, Math.min(1, (u - 0.62) / 0.42));              // the alarm in the air (its swish is at 0.58, it lands at 1.04)
    const pose = keyed(u, [[0.05, POSES.stand], [0.5, POSE.wind], [0.72, POSE.thrown], [1.3, POSE.thrown], [call + 0.1, POSE.call]]);
    const face = u < 0.6 ? FACES.fury : u < call ? { ...FACES.joy, look: [0.8, -0.3] as [number, number] } : FACES.smug;
    return (
      <>
        <Window x={wx} y={wy} t={t} />
        <Bed x={520} y={F + 30} part="under" />
        <Bed x={520} y={F + 30} part="over" />
        <Hany x={330} y={F + 30} s={0.95} pose={pose} face={face} look={LOOKS.pyjama} t={t}
          right={u < 0.62 ? <g transform="translate(0 -40)"><Alarm s={0.42} ring={1} t={t} scared /></g> : u > call ? <Phone /> : null} />
        {fly > 0 && fly < 1 ? (
          <g transform={`translate(${lerp(400, wx, fly)} ${lerp(880, wy, fly) - Math.sin(fly * Math.PI) * 170}) rotate(${fly * 560}) scale(${lerp(1, 0.4, fly)})`}>
            <Alarm s={0.42} scared />
          </g>
        ) : null}
        {fly > 0.1 && fly < 1 ? <path d={`M 420 870 Q ${lerp(420, (420 + wx) / 2, fly)} ${700 - 150 * fly} ${lerp(400, wx, fly) - 40} ${lerp(880, wy, fly) - Math.sin(fly * Math.PI) * 170 + 20}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="26 22" opacity={0.85} /> : null}
        <Pop x={wx} y={wy} k={u > 1.04 && u < 1.6 ? pop(u, 1.04, 0.3) * (1 - ease(u, 1.35, 1.6)) : 0}><Marks x={wx} y={wy} r={60} n={8} from={0} span={315} /></Pop>
        <Tag text="أول يوم" x={360} y={480} wide={[-170, 800]} k={pop(at(0), 0) * (1 - ease(u, call - 0.15, call))} />
        <Pop x={bx} y={by} k={pop(u, call + 0.25)} r={-4}><Say x={bx} y={by} text="مش جاي!" to={[400, 850]} size={96} shout /></Pop>
      </>
    );
  } },
  decline: { set: "terrace", imagined: true, cam: () => [1.3, 507, 975], draw: (u, t, at, _cover, film) => {
    const no = u - at(2);                                                  // « ومش بيرد »
    const missed = u < no ? 0 : 1 + ease(u, no + 0.15, no + 1.1) * 11;
    return (
      <>
        <circle cx={film ? 1250 : 900} cy={film ? 730 : 470} r={86} fill="#ffe36b" stroke={INK} strokeWidth={9} />
        <Deckchair x={390} y={F + 40} />
        <Hany x={330} y={F + 56} s={0.9} pose={u < no - 0.2 ? POSE.lounge : keyed(u, [[no - 0.2, POSE.lounge], [no, POSE.reach], [no + 0.5, POSE.reach], [no + 0.9, POSE.lounge]])}
          face={{ eyes: "shades", brows: u > no - 0.2 ? "one" : "none", mouth: u > no ? "smile" : "flat" }} t={t} sit shadow={false} />
        <Ringer x={770} y={900} name="صاحب العمر" ring={u > 0.15 && u < no ? 1 : 0} t={t} missed={missed} />
        {u > 0.15 && u < no ? <Ringing x={770} y={900} r={330} t={t} /> : null}
        <Tag text="بعد أسبوع" x={390} y={480} wide={[-70, 770]} k={pop(at(0), 0)} />
      </>
    );
  } },
  shout: { set: "villa-door", imagined: true, cam: (_u, at) => toward([1.33, 250, 985], [1.33, 760, 985], ease(at(2), -0.12, 0.2)),
    draw: (u, t, at, _cover, film) => {
    const [rise, cry] = [u - at(1), u - at(2)];                            // « بقى يزعّق في الناس », then his words
    const [bx, by] = film ? [980, 800] : [600, 520];                       // his words: over them both, beside him in the film
    const k = ease(u, rise, cry + 0.3);
    const shake = u > cry && u < cry + 0.5 ? Math.sin(u * 70) * 9 * (1 - (u - cry) / 0.5) : 0;
    return (
      <g transform={`translate(${shake} 0)`}>
        <Hany x={820} y={F + 30} s={lerp(0.86, 0.5, k)} pose={k > 0.3 ? POSES.clutch : POSES.stand} face={k > 0.15 ? { ...FACES.scared, look: [-0.7, -0.4] } : { ...FACES.calm, look: [-0.6, 0] }} look={LOOKS.other} t={t} front={<Parcel />} />
        <Hany x={310} y={F + 30} pose={keyed(u, [[rise - 0.1, POSES.stand], [rise + 0.3, POSES.scold]])}
          face={k < 0.1 ? { ...FACES.smug, look: [0.7, 0] } : { ...FACES.rage, rage: 0.25 + 0.6 * k, look: [0.7, 0.3] }} t={t} big={1 + 0.3 * k + (u > cry ? Math.sin(u * 30) * 0.015 : 0)} />
        <Tag text="بعد شهر" x={560} y={470} wide={[-190, 780]} k={pop(at(0), 0) * (1 - ease(u, cry - 0.2, cry - 0.05))} />
        <Pop x={bx} y={by} k={pop(u, cry, 0.3)} r={-3}><Say x={bx} y={by} text="إنت عارف أنا مين؟!" to={film ? [500, 850] : [430, 760]} size={84} shout /></Pop>
      </g>
    );
  } },
  rug: { set: "salon-gold", imagined: true, cam: () => [1.4, 600, 1020], draw: (u, t, at) => {
    const dust = ease(u, u - at(1) - 0.3, u - at(1) + 0.9);                // « التراب غطّاها »
    const k = 1 + 0.06 * ease(u, 0, 2.8);
    return (
      <g transform={`translate(540 1000) scale(${k}) translate(-540 -1000)`}>
        <path d={`M 800 300 L 800 ${F + 40}`} stroke="rgba(60,30,10,.35)" strokeWidth={10} />
        <RolledRug x={520} y={F + 40} dust={dust} t={t} />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={260 + rnd(i) * 560} cy={((rnd(i + 20) * 700 + u * 60) % 700) + 620} r={5 + rnd(i + 5) * 6} fill="#efe9dc" opacity={0.25 + 0.5 * dust} />
        ))}
      </g>
    );
  } },
  mirror: { set: "salon-gold", imagined: true, cam: (_u, at) => toward([1.3, 590, 985], [1.42, 560, 1005], ease(at(1), -0.1, 0.25)),
    draw: (u, t, at, _cover, film) => {
    const seen = u - at(1);                                                // « ما عرفش نفسه »
    const back = ease(u, seen - 0.1, seen + 0.25);
    const top = film ? 620 : 470;                                          // the mirror's top: lower in the film's frame
    return (
      <>
        <rect x={500} y={top} width={480} height={1330 - top} rx={60} fill="#e8b84a" stroke={INK} strokeWidth={12} />
        <clipPath id="mirror-glass"><rect x={536} y={top + 36} width={408} height={1258 - top} rx={36} /></clipPath>
        <rect x={536} y={top + 36} width={408} height={1258 - top} rx={36} fill="#cfe9f5" stroke={INK} strokeWidth={8} />
        <g clipPath="url(#mirror-glass)">
          <path d={`M 560 1010 L 760 ${top + 36} L 860 ${top + 36} L 660 1010 Z`} fill="#fff" opacity={0.5} />
          <Hany x={740} y={F + 30} s={0.9} pose={POSE.finger} face={{ ...FACES.rage, look: [-0.6, 0.2] }} t={t} flip shadow={false} />
        </g>
        <Hany x={250 - back * 50} y={F + 30} s={0.92} pose={keyed(u, [[seen - 0.1, POSES.stand], [seen + 0.25, POSE.recoil]])}
          face={back > 0.5 ? { ...FACES.scared, look: [0.8, 0] } : u > 0.6 ? { ...FACES.shock, look: [0.8, 0], sweat: 0 } : { ...FACES.smug, look: [0.7, 0] }} t={t} />
        {back > 0.5 ? <Marks x={250 - back * 50} y={F - 430} r={196} n={5} from={-170} span={110} /> : null}
      </>
    );
  } },
  // the dream ends: his bed, the night, the phone and what he really has
  pop: { set: "room-night", wakes: 0.3, cam: (_u, at) => toward([1.5, 540, 1035], [1.72, 600, 975], ease(at(0), -0.2, 0.5)), draw: (u, t, at) => {
    const told = u - at(0);
    const face = u < 0.3 ? { ...FACES.asleep, sweat: 2 } : u < told - 0.5 ? FACES.panic : u < told + 1.2 ? { ...FACES.tired, look: [0.75, -0.2] as [number, number] } : { ...FACES.sad, look: [0, 0] as [number, number] };
    return (
      <>
        <Bed x={520} y={F + 30} part="under" blanket="#5a74c9" />
        <Hany x={450} y={F + 96} pose={u < 0.3 ? POSES.stand : keyed(u, [[0.3, POSES.dread], [told - 0.7, POSES.dread], [told - 0.35, POSES.hold]])} face={face} look={LOOKS.pyjama} t={t} half
          right={u > told - 0.5 ? <Phone glow="#dfe6f5" /> : null} />
        <Bed x={520} y={F + 30} part="over" blanket="#5a74c9" />
        {u > 0.3 && u < 0.9 ? <Marks x={450} y={F - 438} r={206} n={7} from={-190} span={200} /> : null}
        <Pop x={765} y={830} k={pop(u, told - 0.3)}><Deposit x={765} y={830} s={0.72} amount="1,250" colour="#5d6270" /></Pop>
      </>
    );
  } },
  // the verse (a veil under its text), then its meaning: the rain that comes by measure, and what grows from it
  measure: { set: "room-dawn", cam: (_u, at) => toward([1.27, 690, 957], [1.45, 880, 950], ease(at(1), 0, 6)), draw: (_u, t, at, _cover, film) => {
    return (
      <>
        {film ? <Window x={1050} y={860} w={520} h={560} view="rain" t={t} grown={ease(at(1), 0, 5.5)} />
          : <Window x={730} y={760} w={440} h={520} view="rain" t={t} grown={ease(at(1), 0, 5.5)} />}
        <Bed x={330} y={F + 30} w={560} part="under" blanket="#5a74c9" />
        <Bed x={330} y={F + 30} w={560} part="over" blanket="#5a74c9" />
        <Hany x={300} y={F + 6} s={0.8} pose={P([-20, 30], [20, -30], [-8, 2], [8, -2], 0, 4)} face={{ ...FACES.calm, look: [0.8, -0.3] }} look={LOOKS.pyjama} t={t} sit shadow={false} />
      </>
    );
  } },
  rise: { set: "room-dawn", cam: () => [1.1, 560, 880], draw: (u, t, at, _cover, film) => {
    const ask = u - at(1);                                                 // « وسيب المقدار للي خبير بيك »
    return (
      <>
        <Window x={film ? 1340 : 830} y={film ? 720 : 640} t={t} />
        <Bed x={250} y={F + 10} w={440} part="under" />
        <rect x={190} y={F - 236} width={230} height={78} rx={16} fill="#5a74c9" stroke={INK} strokeWidth={9} /><path d={`M 190 ${F - 198} L 420 ${F - 198}`} stroke={INK} strokeWidth={6} />
        <FloorRug x={640} y={F + 4} open={ease(u, 0.5, 1.5)} />
        <Hany x={560} y={F + 30} s={0.9} pose={keyed(u, [[0.1, POSES.stand], [0.5, POSE.bend], [1.4, POSE.bend], [1.9, POSES.stand], [ask - 0.1, POSES.stand], [ask + 0.4, POSE.ask]])}
          face={u > ask ? { ...FACES.calm, look: [0, -0.5] } : { ...FACES.calm, look: [0.5, 0.6] }} look={LOOKS.pyjama} t={t} />
      </>
    );
  } },
  /** The last image of a video, held under its call to send it and, in the film, under the end screen: he walks in from
   * the left and stops in the middle (held for fifteen seconds, a walk on the spot is a treadmill). In the film the shot
   * is wider than the others: the last line is written large above him, his hair stays under it (30 % of the height). */
  walk: { set: "street-morning", cam: () => [1.15, 540, 934], draw: (u, t) => (
    <>
      <Hany x={lerp(330, 540, ease(u, 0, 2.2))} y={F + 30} s={0.86} pose={walking(u * 0.9, 24 * (1 - ease(u, 1.7, 2.4)))} face={FACES.calm} t={t}
        left={<g transform="translate(0 20)"><rect x={-48} y={0} width={96} height={76} rx={12} fill="#8a5a3c" stroke={INK} strokeWidth={8} /><path d="M -22 0 q 22 -34 44 0" stroke={INK} strokeWidth={8} fill="none" /></g>} />
    </>
  ) },
};

// ------------------------------------------------------------------------------- « لو دعوة الغضب اتحققت؟ » (10:11)

const Bolt: React.FC<{ x: number; y: number; s?: number; o?: number; flip?: boolean }> = ({ x, y, s = 1, o = 1, flip }) => (
  <path transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} d="M 30 -150 L -60 10 L -6 10 L -40 150 L 70 -30 L 14 -30 L 60 -150 Z" fill={YELLOW} stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={o} />
);
/** A puff of grey smoke that rises and fades (an engine that will not start). */
const Puffs: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => (
  <g>
    {[0, 0.35, 0.7].map((d, i) => {
      const k = ((u - d) % 1.05) / 1.05;
      return u > d ? <circle key={i} cx={x + k * 60 + i * 14} cy={y - k * 150} r={24 + k * 40} fill="#8b8f9a" stroke={INK} strokeWidth={7} opacity={0.9 * (1 - k)} /> : null;
    })}
  </g>
);
/** A wall clock; `glow`: one of its hours shines, and nobody knows which: the light goes round. */
/** A pile of paper that grows: `n` sheets. */
const Stack: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => (
      <rect key={i} x={-66 + ((i * 37) % 13) - 6} y={-(i + 1) * 15} width={132} height={15} rx={3} fill={i % 5 === 2 ? "#ffe9a0" : "#fff"} stroke={INK} strokeWidth={5} />
    ))}
  </g>
);

const HourClock: React.FC<{ x: number; y: number; r?: number; t: number; glow: number }> = ({ x, y, r = 190, t, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 22} fill="#8a5a3c" stroke={INK} strokeWidth={10} /><circle r={r} fill="#fffdf2" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = rad(i * 30);
      const near = Math.max(0, Math.cos(a - t * 1.1)) ** 6 * glow;
      return (
        <g key={i} transform={`translate(${Math.sin(a) * (r - 34)} ${-Math.cos(a) * (r - 34)})`}>
          {near > 0.02 ? <circle r={20 + near * 26} fill={YELLOW} opacity={0.55 * near} /> : null}
          <circle r={11 + near * 7} fill={near > 0.3 ? "#f2b400" : INK} />
        </g>
      );
    })}
    <path d={`M 0 0 L ${Math.sin(t * 0.5) * (r - 90)} ${-Math.cos(t * 0.5) * (r - 90)}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d={`M 0 0 L ${Math.sin(t * 2.2) * (r - 54)} ${-Math.cos(t * 2.2) * (r - 54)}`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
    <circle r={14} fill={INK} />
  </g>
);

const fists: Pose = { ...POSES.cheer, lift: 0, legL: [-12, 4], legR: [12, -4] };
/** Arms out on both sides of the head, the hands on an edge. */
const hang = P([-150, 60], [150, -60], [-6, 2], [6, -2], 0, -6);
/** A child's hands together in front of him, around a phone. */
const small = P([-30, 60], [56, -70], [-8, 2], [8, -2], 0, 6);

/** The evening of the sketch: هاني and his son, the phone broken between them. `swell`: his anger (0 to 1); `word`: his
 * bubble (0 to 1); `grey`: the picture frozen without its colours, all but the child. */
const Evening: React.FC<{ t: number; swell: number; word: number; grey?: boolean; father: FaceSpec; child: FaceSpec; broken: boolean; pose?: Pose; x?: number; s?: number; kid?: number }> = ({ t, swell, word, grey, father, child, broken, pose, x = 320, s = 1, kid = 820 }) => {
  const film = React.useContext(InFilm);
  const [bx, by] = film ? [830, 740] : [600, 500];                        // his word: over them in the short, between them in the film
  return (
    <>
      <g filter={grey ? "url(#tk-grey)" : undefined}>
        <Hany x={x} y={F + 30} s={s} pose={pose ?? (swell > 0.15 ? POSES.scold : POSES.stand)} face={father} t={grey ? 0 : t} big={1 + 0.28 * swell} />
        <Pop x={bx} y={by} k={word} r={-3}><Say x={bx} y={by} text="يا رب…" to={film ? [500, 860] : [470, 720]} size={112} shout /></Pop>
      </g>
      <Hany x={kid} y={F + 30} s={0.6} pose={small} face={child} look={LOOKS.kid} t={t} right={<Phone glow="#cfd6e6" cracked={broken} />} />
    </>
  );
};
/** The film's shot of that evening: the same for its three scenes (the picture freezes, then goes back). */
const EVENING: Cam = [1.33, 640, 985];

const DAAWA: Record<string, Scene> = {
  hook: { set: "street-morning", still: 1, cam: () => [1.36, 214, 1010], draw: (_u, t, _at, cover) => (
    <>
      <Bolt x={170} y={760} s={1.15} o={Math.sin(t * 19) > -0.3 ? 1 : 0.35} />
      <Bolt x={915} y={800} s={0.95} o={Math.sin(t * 23 + 1) > -0.3 ? 1 : 0.35} flip />
      <Hany x={540} y={F + 30} s={0.92} pose={fists} face={{ ...FACES.rage, mouth: "scream" }} t={t} big={1.08} />
      <Marks x={540} y={F - 465} r={214} n={7} from={-172} span={164} />
      {cover ? null : <SketchTitle x={540} y={476} wide={[-290, 840]} lines={[{ text: "لو دعوة الغضب", size: 92 }, { text: "اتحققت؟!", band: true, size: 128 }]} />}
    </>
  ) },
  wake: { set: "street-morning", dreams: 0.05, draw: (_u, t, at) => (
    <>
      <Car x={730} y={F + 20} s={0.92} t={t} flip />
      <Hany x={250} y={F + 30} s={0.95} pose={POSES.stand} face={{ ...FACES.calm, look: [0.4, 0] }} t={t} />
      <Tag text="يوم واحد" x={540} y={480} k={pop(at(1), 0)} />
    </>
  ) },
  car: { set: "street-morning", imagined: true, cam: () => [1.4, 630, 1010], draw: (u, t, at, _cover, film) => {
    const [curse, burn] = [u - at(1), u - at(2)];                          // « يا رب تولّعي! », then « فولّعت »
    const [bx, by] = film ? [800, 760] : [480, 560];
    const fire = ease(u, burn - 0.05, burn + 0.5);
    const cough = u > 0.2 && u < 1.5 ? Math.sin(u * 44) * 5 : 0;           // the engine turns over and dies
    const pose = u < curse - 0.1 ? keyed(u, [[0.9, POSES.stand], [1.12, POSES.kick], [1.45, POSES.kick], [1.7, POSES.stand]]) : u < burn ? fists : POSES.dread;
    const face: FaceSpec = u < 0.9 ? { ...FACES.sad, look: [0.7, 0.2] } : u < burn ? { ...FACES.rage, look: [0.7, 0.2] } : { ...FACES.panic, look: [0.8, 0.1] };
    return (
      <>
        <g transform={`translate(${cough} 0)`}><Car x={730} y={F + 20} s={0.92} fire={fire} t={t} flip /></g>
        {u > 0.2 && u < curse ? <Puffs x={1010} y={F - 40} u={u - 0.2} /> : null}
        <Hany x={250} y={F + 30} s={0.95} pose={pose} face={face} t={t} />
        {fire > 0.3 ? <Marks x={250} y={F - 480} r={206} n={5} from={-175} span={100} /> : null}
        <Pop x={bx} y={by} k={pop(u, curse + 0.05) * (1 - ease(u, burn + (film ? 0.05 : 1.3), burn + (film ? 0.3 : 1.6)))} r={-3}><Say x={bx} y={by} text="يا رب تولّعي!" to={film ? [400, 860] : [330, 790]} size={86} shout /></Pop>
      </>
    );
  } },
  floor: { set: "meeting-room", imagined: true, cam: (_u, at) => toward([1.42, 685, 1025], [1.8, 430, 1120], ease(at(2), 0.05, 0.4)),
    draw: (u, t, at, _cover, film) => {
    const [curse, open] = [u - at(1), u - at(2)];                          // « يا رب الأرض تنشق… », then « فانشقت »
    const [bx, by] = film ? [890, 790] : [540, 500];
    const k = ease(u, open, open + 0.4);
    const shake = u > open && u < open + 0.5 ? Math.sin(u * 70) * 10 * (1 - (u - open) / 0.5) : 0;
    const face: FaceSpec = k > 0.3 ? FACES.panic : u > curse ? { ...FACES.scared, look: [0.6, 0] } : { ...FACES.guilty, sweat: 2, look: [0.7, 0.2] };
    return (
      <g transform={`translate(${shake} 0)`}>
        {[640, 815, 990].map((x, i) => (
          <Hany key={x} x={x} y={F - 20} s={0.6} pose={POSES.stand} face={{ eyes: k > 0.3 ? "bulge" : "open", brows: i === 1 ? "one" : "none", mouth: k > 0.3 ? "gasp" : "flat", look: [-0.85, k > 0.3 ? 0.5 : 0.1] }} look={LOOKS.other} t={t} half shadow={false} />
        ))}
        <rect x={510} y={F - 250} width={680} height={56} rx={14} fill="#c08a5c" stroke={INK} strokeWidth={9} />
        <rect x={540} y={F - 194} width={640} height={224} fill="#9a6a45" stroke={INK} strokeWidth={9} />
        {k > 0 ? (
          <path d={`M ${270 - 240 * k} ${F + 24} l ${52 * k} ${-50 * k} l ${62 * k} ${20 * k} l ${72 * k} ${-36 * k} l ${84 * k} ${28 * k} l ${94 * k} ${-24 * k} l ${116 * k} ${62 * k} l ${-96 * k} ${52 * k} l ${-84 * k} ${-18 * k} l ${-94 * k} ${30 * k} l ${-84 * k} ${-24 * k} l ${-74 * k} ${12 * k} Z`}
            fill="#0b0c12" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        ) : null}
        <clipPath id="tk-hole"><rect x={-40} y={0} width={W + 80} height={F + 34} /></clipPath>
        <g clipPath="url(#tk-hole)">
          <Hany x={270} y={F + 30 + k * 395} s={0.95} pose={k > 0.15 ? hang : u > curse ? POSES.dread : POSES.hold} face={face} t={t} shadow={k < 0.05}
            right={k < 0.15 && u < curse ? <Phone /> : null} />
        </g>
        {u > 0.3 && u < curse ? <Ringing x={390} y={F - 520} r={120} t={t} /> : null}
        <Pop x={bx} y={by} k={pop(u, curse + 0.05) * (1 - ease(u, open + 0.1, open + 0.3))} r={-2}><Say x={bx} y={by} text="يا رب الأرض تنشق وتبلعني!" to={film ? [410, 860] : [360, 760]} size={58} shout /></Pop>
        <Pop x={310} y={960} k={pop(u, open + 0.35)} r={-4}><Say x={310} y={960} text="مش قصدي!" to={[280, 1180]} size={72} /></Pop>
      </g>
    );
  } },
  kid: { set: "living-night", imagined: true, cam: () => EVENING, draw: (u, t, at) => {
    const [yell, word] = [u - at(1), u - at(2)];                           // « فتح بقه وقال: », then « يا رب… »
    const k = ease(u, yell, word);
    const broken = u > 1.6;                                                // the glass of its sound
    return (
      <>
        <Evening t={t} swell={k} word={pop(u, word)} broken={broken}
          father={k > 0.1 ? { ...FACES.rage, rage: 0.2 + 0.65 * k, look: [0.7, 0.3], mouth: k > 0.8 ? "scream" : "grit" } : broken ? { ...FACES.shock, look: [0.8, 0.3] } : { ...FACES.calm, look: [0.7, 0.3] }}
          child={broken ? { ...FACES.guilty, look: [-0.6, -0.5] } : { ...FACES.joy }} />
        {u > 1.6 && u < 2.2 ? <Marks x={850} y={F - 190} r={70} n={8} from={0} span={315} /> : null}
      </>
    );
  } },
  // the picture stops, without its colours: only the child keeps his
  freeze: { set: "living-night", imagined: true, grey: true, cam: () => EVENING, draw: (u, t, at) => (
    <>
      <Evening t={t} swell={1} word={1} grey broken father={{ ...FACES.rage, look: [0.7, 0.3], mouth: "scream" }} child={{ ...FACES.scared, look: [-0.6, -0.5] }} />
      <Tag text="استنى." x={790} y={800} wide={[1190, 940]} k={pop(at(0), 0) * (1 - ease(u, u - at(2) - 0.3, u - at(2)))} />
    </>
  ) },
  // the verse (a veil under its text): the word is taken back; then its meaning
  rewind: { set: "living-night", wakes: 0.1, cam: () => EVENING, draw: (u, t) => {
    const back = ease(u, 0.3, 2.6);
    return (
      <>
        <Evening t={t} swell={1 - back} word={1 - ease(u, 0.2, 0.9)} broken
          father={back < 0.7 ? { ...FACES.rage, rage: 0.85 * (1 - back), look: [0.7, 0.3], mouth: back > 0.35 ? "grit" : "scream", vein: back < 0.5 } : { ...FACES.sad, look: [0.7, 0.4] }}
          child={{ ...FACES.guilty, look: [-0.6, -0.5] }} />
      </>
    );
  } },
  hour: { set: "living-night", cam: () => [1.36, 800, 985], draw: (u, t, at, _cover, film) => (
    <>
      <HourClock x={film ? 1260 : 700} y={film ? 810 : 570} r={180} t={t} glow={ease(u, u - at(1) - 0.2, u - at(1) + 0.5)} />
      <Evening t={t} swell={0} word={0} broken father={{ ...FACES.guilty, sweat: 0, look: [0.4, -0.8] }} child={{ ...FACES.calm, look: [-0.5, -0.8] }} />
    </>
  ) },
  hug: { set: "living-night", cam: () => [1.5, 400, 1040], draw: (u, t, at, _cover, film) => {
    const kind = u - at(1);                                                // « ادعي له، مش عليه »
    const [bx, by] = film ? [130, 800] : [430, 630];
    return (
      <>
        <Evening t={t} swell={0} word={0} broken x={510} s={0.9} kid={840} pose={keyed(u, [[0, POSES.stand], [0.6, POSE.bend]])}
          father={{ ...FACES.calm, look: [0.6, 0.6] }} child={u > kind ? FACES.joy : { ...FACES.calm, look: [-0.5, -0.6] }} />
        <Pop x={bx} y={by} k={pop(u, kind + 0.1) * (1 - ease(at(3), -0.35, -0.1))} r={-3}><Say x={bx} y={by} text="ربنا يهديك" to={film ? [520, 900] : [590, 800]} size={92} /></Pop>
      </>
    );
  } },
};

// --------------------------------------------------------------------------------- « لو الليل ما خلصش؟ » (28:71)

/** Asleep in the bed at (x, y): the head on the pillow, the body under the blanket (drawn between the bed's two parts). */
const Sleeper: React.FC<{ x: number; y: number; w?: number; face: FaceSpec; t: number }> = ({ x, y, w = 760, face, t }) => (
  <g transform={`translate(${x - w / 2 + 150} ${y - 268 + Math.sin(t * 1.6) * 4}) rotate(-72) scale(0.8)`}><BigHead face={face} t={t} /></g>
);
/** A bedside table, its feet on y, and what stands on it. */
const Bedside: React.FC<{ x: number; y: number; children?: React.ReactNode }> = ({ x, y, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={-200} width={180} height={200} rx={12} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
    <rect x={-66} y={-160} width={132} height={56} rx={8} fill="#a8734f" stroke={INK} strokeWidth={7} /><circle cx={0} cy={-132} r={9} fill={INK} />
    <g transform="translate(0 -306)">{children}</g>
  </g>
);
/** A plant in its pot; `wilt`: 0 green and up, 1 brown and hanging. */
const Plant: React.FC<{ x: number; y: number; wilt: number }> = ({ x, y, wilt }) => (
  <g transform={`translate(${x} ${y})`}>
    {[-1, 0, 1].map((i) => {
      const [tx, ty] = [i * lerp(60, 128, wilt), lerp(-300 + Math.abs(i) * 40, -70, wilt)];
      const c = blend("#3fae52", "#8a6b45", wilt);
      return (
        <g key={i}>
          <path d={`M 0 -110 Q ${i * 30} ${-240 + 60 * wilt} ${tx} ${ty}`} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d={`M 0 -110 Q ${i * 30} ${-240 + 60 * wilt} ${tx} ${ty}`} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" />
          <ellipse cx={tx} cy={ty} rx={44} ry={22} transform={`rotate(${i * 30 + 90 * wilt * (i || 1)} ${tx} ${ty})`} fill={c} stroke={INK} strokeWidth={7} />
        </g>
      );
    })}
    <path d="M -84 -120 L 84 -120 L 62 0 L -62 0 Z" fill="#d9774a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-96} y={-140} width={192} height={34} rx={10} fill="#e58a5c" stroke={INK} strokeWidth={9} />
  </g>
);

const stretch: Pose = { ...POSES.cheer, lift: 0, legL: [-10, 4], legR: [10, -4], head: -6 };

const SARMAD: Record<string, Scene> = {
  hook: { set: "room-morning", still: 1, cam: () => [1.5, 170, 1040], draw: (_u, t, _at, cover) => (
    <>
      <Bed x={520} y={F + 30} part="under" blanket="#5a74c9" />
      <Bed x={520} y={F + 30} part="over" blanket="#5a74c9" />
      <Hany x={500} y={F + 9} s={0.9} pose={POSES.clutch} face={{ ...FACES.fury, look: [0, 0.7] }} look={LOOKS.pyjama} t={t} sit shadow={false}
        front={<g transform="translate(0 -240)"><Alarm s={1.3} ring={1} t={t} scared /></g>} />
      <Ringing x={500} y={F - 207} r={178} t={t} />
      {cover ? null : <SketchTitle x={540} y={470} wide={[-250, 870]} lines={[{ text: "لو الليل", size: 112 }, { text: "ما خلصش؟!", band: true, size: 118 }]} />}
    </>
  ) },
  // he turns it off and sleeps again; his wish comes true: the night stays, the cloud closes in
  wish: { set: "room-morning", dreams: 1.4, draw: (u, t, at) => {
    const night = ease(at(1), -0.1, 0.7);
    return (
      <>
        <Window x={880} y={790} h={250} view={night > 0.5 ? "night" : "sky"} t={t} sun={0.4} />
        <rect x={-1200} y={-600} width={W + 2400} height={H + 1200} fill="#0b1030" opacity={0.6 * night} />
        <Bed x={440} y={F + 30} w={640} part="under" blanket="#5a74c9" />
        <Sleeper x={440} y={F + 30} w={640} face={{ ...FACES.asleep, mouth: "smile" }} t={t} />
        <Bed x={440} y={F + 30} w={640} part="over" blanket="#5a74c9" />
        <Bedside x={910} y={F + 30}><Alarm s={0.8} asleep /></Bedside>
        <Pop x={470} y={540} k={pop(u, 0.25) * (1 - ease(at(1), 0.9, 1.2))} r={-2}><Say x={470} y={540} text="لو الليل يطول شوية…" to={[330, 960]} size={62} /></Pop>
      </>
    );
  } },
  sleep: { set: "room-night", imagined: true, cam: () => [1.38, 340, 995], draw: (u, t, at) => (
    <>
      <Window x={880} y={790} h={250} view="night" t={t} />
      <Bed x={440} y={F + 30} w={640} part="under" blanket="#5a74c9" />
      <Sleeper x={440} y={F + 30} w={640} face={{ eyes: "happy", brows: "none", mouth: "grin" }} t={t} />
      <Bed x={440} y={F + 30} w={640} part="over" blanket="#5a74c9" />
      <Bedside x={910} y={F + 30}><Alarm s={0.8} hour={["6:00", "12:00", "18:00", "0:00"][Math.min(3, Math.floor(Math.max(0, u + 0.2) / 0.8))]} /></Bedside>
      <Zzz x={430} y={F - 470} />
      <Tag text="أول يوم" x={420} y={480} wide={[-150, 850]} k={pop(at(0), 0)} />
    </>
  ) },
  dark: { set: "room-night", imagined: true, cam: () => [1.34, 290, 982], draw: (u, t, at, _cover, film) => {
    const open = u - at(2);                                                // « وفتح الشباك: لسه ليل »
    const k = ease(u, open - 0.1, open + 0.35);
    const [wy, wh] = film ? [860, 440] : [760, 520];                       // the window and its curtain: lower in the film
    const top = wy - wh / 2 - 22;
    const [qx, qy] = film ? [40, 800] : [300, 640];
    return (
      <>
        <Window x={720} y={wy} w={440} h={wh} view="night" t={t} />
        <rect x={478} y={top} width={484 * (1 - k * 0.82)} height={wh + 60} rx={10} fill="#c2495a" stroke={INK} strokeWidth={9} />
        {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M ${478 + 484 * (1 - k * 0.82) * f} ${top + 14} l 0 ${wh + 32}`} stroke="#9a2c3a" strokeWidth={8} />)}
        <rect x={452} y={top - 26} width={536} height={34} rx={12} fill="#8a5a3c" stroke={INK} strokeWidth={8} />
        <Hany x={270} y={F + 30} s={0.92} look={LOOKS.pyjama} t={t}
          pose={u < open - 0.3 ? keyed(u, [[0.15, POSES.stand], [0.55, stretch], [1.3, stretch], [1.55, POSES.stand]]) : keyed(u, [[open - 0.3, POSES.stand], [open, POSE.thrown], [open + 0.5, POSE.thrown], [open + 0.9, POSES.stand]])}
          face={u < open - 0.3 ? { eyes: "closed", brows: "up", mouth: "gasp" } : k < 0.9 ? { ...FACES.calm, look: [0.8, -0.2] } : { eyes: "open", brows: "one", mouth: "flat", look: [0.8, -0.3] }} />
        <Pop x={qx} y={qy} k={pop(at(3), 0.1)} r={-8}><SketchTitle x={qx} y={qy} lines={[{ text: "؟!", size: 150 }]} /></Pop>
        <Tag text="تالت يوم" x={540} y={400} wide={[-200, 800]} k={pop(at(0), 0) * (1 - ease(u, open - 0.2, open))} />
      </>
    );
  } },
  plant: { set: "room-night", imagined: true, cam: () => [1.3, 255, 967], draw: (u, t, at) => (
    <>
      <Window x={730} y={800} w={400} h={440} view="night" t={t} />
      <Plant x={880} y={F + 30} wilt={ease(u, u - at(1) - 0.2, u - at(1) + 1.1)} />
      <Hany x={300} y={F + 150} s={0.95} pose={P([-26, 50], [26, -50], [-8, 2], [8, -2], 0, 6)} face={{ ...FACES.tired, look: [0.8, -0.3] }} look={LOOKS.pyjama} t={t} sit shadow={false}
        front={<path d="M -120 -404 Q 0 -452 120 -404 L 168 -196 Q 0 -150 -168 -196 Z" fill="#c9824a" stroke={INK} strokeWidth={11} strokeLinejoin="round" />} />
      <g transform={`translate(590 ${F + 10}) rotate(-12)`}>
        <rect x={-70} y={-36} width={140} height={72} rx={12} fill="#22242c" stroke={INK} strokeWidth={8} />
        <rect x={-50} y={-18} width={64} height={36} rx={6} fill="none" stroke={RED} strokeWidth={6} /><rect x={-44} y={-12} width={10} height={24} fill={RED} /><rect x={16} y={-8} width={7} height={16} fill={RED} />
        <text x={46} y={10} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={26} fill="#fff">1%</text>
      </g>
      <Tag text="بعد أسبوعين" x={450} y={450} wide={[-200, 900]} k={pop(at(0), 0)} />
    </>
  ) },
  beg: { set: "room-night", imagined: true, cam: () => [1.36, 840, 1000], draw: (_u, t, at, _cover, film) => (
    <>
      <Bed x={520} y={F + 30} part="under" blanket="#5a74c9" />
      <Bed x={520} y={F + 30} part="over" blanket="#5a74c9" />
      <Hany x={500} y={F + 30} s={1.02} pose={POSES.clutch} face={{ ...FACES.plead, look: [0, 0.7] }} look={LOOKS.pyjama} t={t} sit shadow={false}
        front={<g transform={`translate(0 -240) rotate(${at(1) > 0 && at(3) < 0 ? Math.sin(t * 16) * 7 : 0})`}><Alarm s={1.3} hour="3:00" asleep /></g>} />
      <Zzz x={770} y={F - 250} />
      <Pop x={film ? 1150 : 540} y={film ? 800 : 500} k={pop(at(1), 0.05) * (1 - ease(at(3), -0.3, -0.05))} r={-2}><Say x={film ? 1150 : 540} y={film ? 800 : 500} text="رنّ… أبوس إيدك رنّ!" to={film ? [660, 900] : [590, 690]} size={74} /></Pop>
    </>
  ) },
  // the verse over the black window; when its meaning is said, a line of light at the horizon
  window: { set: "room-night", imagined: true, cam: (_u, at) => toward([1.32, 560, 975], [1.5, 660, 965], ease(at(2), 0, 8)), draw: (_u, t, at, _cover, film) => (
    <>
      {film ? <Window x={700} y={880} w={760} h={560} view="night" t={t} dawn={ease(at(2), -0.3, 2.4) * 0.8} />
        : <Window x={600} y={800} w={600} h={700} view="night" t={t} dawn={ease(at(2), -0.3, 2.4) * 0.8} />}
      <Hany x={film ? 130 : 200} y={F + 150} s={0.8} pose={P([-26, 50], [26, -50], [-8, 2], [8, -2], 0, 6)} face={{ ...(at(2) > 0 ? FACES.calm : FACES.tired), look: [0.85, -0.4] }} look={LOOKS.pyjama} t={t} sit shadow={false} />
    </>
  ) },
  // the film alone (takhayyal.yaml): the opposite wish, a day that never ends, 28:72 recited over it, then its meaning
  noon: { set: "room-morning", imagined: true, cam: (_u, at) => toward([1.3, 640, 967], [1.4, 520, 992], ease(at(7), 0, 0.6)), draw: (_u, t, at, _cover, film) => {
    const work = ease(at(2), 0, 1.1) + 0.25 * ease(at(2), 1.1, 9);       // « شغل من غير آخر… »: the piles grow
    const awake = at(3) > 0;                                             // « ونوم ما بيجيش… »
    const turn = Math.max(0, at(4));                                     // « وشمس ما بتغيبش. »: the hours go round, the sun stays
    const worn = at(7) > 0;                                              // after the verse: « الجسم كان تعب… »
    const [wx, wy, ww, wh] = film ? [760, 800, 420, 440] : [800, 720, 380, 500];
    const [sx, sy] = [wx - ww * 0.22, wy - wh * 0.2];                    // the sun in the window (Window, « sky », sun 1)
    const piles = film ? [1090, 1250, 1405] : [640, 800, 955];
    const glare = pop(at(1), 0) + 0.5 * pop(at(4), 0);
    const pose = worn ? P([-4, 6], [10, -4], [-10, 4], [10, -4], 16, 16)
      : awake && at(4) < 0 ? POSES.dread
      : at(2) > 0 && !awake ? P([-30, -40], [30, 40], [-8, 2], [8, -2], 6, 8)
      : P([-14, 8], [118, 104], [-8, 2], [8, -2], 0, -4);                // a hand over the eyes, against the light
    const face: FaceSpec = worn ? { ...FACES.tired, sweat: 2 }
      : awake ? { eyes: "bulge", brows: "worried", mouth: "flat", veins: true, look: at(4) > 0 ? [0.8, -0.5] : [0, 0] }
      : at(2) > 0 ? { ...FACES.tired, look: [0.6, 0.6] }
      : { eyes: "squint", brows: "worried", mouth: "grit", look: [0.8, -0.4] };
    return (
      <>
        <Window x={wx} y={wy} w={ww} h={wh} t={t} sun={1} />
        <g transform={`translate(${sx} ${sy}) rotate(${t * 16})`}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 30})`} d={`M 0 ${-(58 + 5 * Math.sin(t * 5 + i))} l 0 ${-(18 + 46 * glare)}`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 30})`} d={`M 0 ${-(58 + 5 * Math.sin(t * 5 + i))} l 0 ${-(18 + 46 * glare)}`} stroke={YELLOW} strokeWidth={10} strokeLinecap="round" />
          ))}
        </g>
        <HourClock x={film ? -70 : 446} y={film ? 810 : 520} r={film ? 112 : 96} t={1.2 + turn * 7} glow={0} />
        <Stack x={piles[0]} y={F + 30} n={15 * work} /><Stack x={piles[1]} y={F + 30} n={24 * work} /><Stack x={piles[2]} y={F + 30} n={18 * work} />
        <Hany x={270} y={F + 30} s={0.92} look={LOOKS.pyjama} t={t} pose={pose} face={face} />
        {awake && at(4) < 0 ? <ellipse cx={270} cy={F - 628} rx={170} ry={58} transform={`rotate(-5 270 ${F - 628})`} fill="#fff" stroke={INK} strokeWidth={10} /> : null}
      </>
    );
  } },
  sunrise: { set: "room-morning", wakes: 0.2, cam: () => [1.5, 580, 1040], draw: (u, t) => (
    <>
      <Window x={880} y={856} h={250} t={t} sun={ease(u, 0.2, 2)} />
      <Bed x={440} y={F + 30} w={640} part="under" blanket="#5a74c9" />
      <Bed x={440} y={F + 30} w={640} part="over" blanket="#5a74c9" />
      <Hany x={440} y={F + 6} s={0.85} pose={POSES.clutch} face={FACES.joy} look={LOOKS.pyjama} t={t} sit shadow={false}
        front={<g transform="translate(0 -240)"><Alarm s={1.25} ring={1} t={t} /></g>} />
      <Ringing x={440} y={F - 198} r={190} t={t} />
    </>
  ) },
};

// ------------------------------------------------------------------------------------------------ the film's thumbnails
// Drawn for the 16:9 thumbnail alone (ThumbArt.tsx, 1920x1080; the hook is written over them by ThumbFrame.tsx, `face:
// "sketch"`), as the sketch thumbnails the owner sent: a big head with a face that says it all, flat bright rays behind
// it, the side of the text left calm, nothing that matters in the bottom right corner (YouTube writes the duration there).

export const SKETCH_INK = { ink: INK, yellow: YELLOW, red: RED, face: SKETCH };

/** Flat rays in two tones turning around (cx, cy), inside the band from x to x + w. */
export const Rays: React.FC<{ id: string; cx: number; cy: number; a: string; b: string; n?: number; x?: number; w?: number }> = ({ id, cx, cy, a, b, n = 16, x = 0, w = 1920 }) => (
  <g>
    <defs><clipPath id={id}><rect x={x} y={0} width={w} height={1080} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <rect x={x} y={0} width={w} height={1080} fill={a} />
      {Array.from({ length: n }, (_, i) => {
        const [a0, a1] = [rad((i * 360) / n), rad(((i + 0.5) * 360) / n)];
        return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * 2600} ${cy + Math.sin(a0) * 2600} L ${cx + Math.cos(a1) * 2600} ${cy + Math.sin(a1) * 2600} Z`} fill={b} />;
      })}
    </g>
  </g>
);

/** « rich »: هاني close on the left, the deposit out of his phone, bank notes in the air; the hook keeps the right. */
const ThumbRich: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <Rays id="tk-rays-rich" cx={430} cy={560} a="#ffb229" b="#ffc957" />
    <Bills at={[[1640, 150, 24, 1.7], [1830, 380, -30, 1.4], [96, 170, -24, 1.6], [880, 960, 28, 1.7], [1330, 1010, -16, 1.5], [70, 820, 20, 1.5]]} t={0.4} />
    <g transform="translate(430 560) scale(1.3)"><Marks x={0} y={0} r={262} n={3} from={-168} span={40} /></g>
    <Hany x={430} y={1655} s={2.05} pose={POSES.hold} face={{ ...FACES.shock, look: [0.75, -0.2] }} look={LOOKS.pyjama} t={0.4} shadow={false} right={<Phone />} />
    <Deposit x={1070} y={222} s={1.3} />
  </svg>
);

/** « three »: the three wishes side by side, a head each (the first on the right, as Arabic is read): rich and stunned,
 * red with anger, sleepless in a night that does not end; the hook keeps the top. */
const ThumbThree: React.FC = () => {
  const head = (x: number, face: FaceSpec, k = 1.35) => <g transform={`translate(${x} 822) scale(${k})`}><BigHead face={face} t={0.4} /></g>;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <Rays id="tk-rays-night" cx={330} cy={822} a="#1f2760" b="#283275" x={0} w={660} />
      <Rays id="tk-rays-storm" cx={960} cy={822} a="#5f7fe0" b="#7693ea" x={640} w={660} />
      <Rays id="tk-rays-gold" cx={1590} cy={822} a="#ffb229" b="#ffc957" x={1280} w={640} />
      {/* the night: a crescent and a few stars, no sun to come */}
      <path transform="translate(96 96) scale(1.5)" d="M 0 0 a 74 74 0 1 0 96 96 a 60 60 0 1 1 -96 -96 Z" fill="#ffe9a8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[[420, 110, 9], [330, 250, 7], [70, 430, 8], [520, 300, 6], [590, 120, 7], [250, 60, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff6d0" />)}
      <Bolt x={676} y={900} s={1.15} /><Bolt x={1244} y={900} s={1.15} flip />
      <Bills at={[[1790, 150, 26, 1.5], [1420, 250, -24, 1.4], [1860, 620, -30, 1.3], [1330, 660, 22, 1.2]]} t={0.4} />
      {[640, 1280].map((x) => <path key={x} d={`M ${x + 16} 0 L ${x - 16} 1080`} stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
      {head(330, { ...FACES.tired, eyes: "bulge", look: [0, 0.2] })}
      {head(960, { ...FACES.rage, mouth: "scream" })}
      {head(1590, { ...FACES.shock, look: [0, -0.1] })}
    </svg>
  );
};

/** What `thumbnail.options[].art` may name for the film of the sketches (ThumbArt.tsx lists them in its ART table). */
export const TAKHAYYAL_ART = { rich: ThumbRich, three: ThumbThree };

export const TAKHAYYAL_PICTURES: Record<string, Drawn> = { tharwa: sketch(THARWA), daawa: sketch(DAAWA), sarmad: sketch(SARMAD) };
/** The same scenes in the film's frame (Film.tsx: no clip, no veil, no slow zoom under them). */
export const TAKHAYYAL_WIDE: Record<string, Drawn> = { tharwa: sketch(THARWA, FILM), daawa: sketch(DAAWA, FILM), sarmad: sketch(SARMAD, FILM) };

/** The texts of a sketch: every narration is a subtitle under the floor, heavy and outlined (no veil over these sets);
 * the call to follow, the last line, keeps the top of the frame. */
const LAYOUT: LayoutOverride = {
  top: 400, size: 92, height: 360,
  caption: { top: 1412, size: 62, sub: 1600, always: true, face: "sketch" },
};
export const TAKHAYYAL_LAYOUTS: Record<string, LayoutOverride> = { tharwa: LAYOUT, daawa: LAYOUT, sarmad: LAYOUT };
