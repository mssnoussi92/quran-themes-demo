// « تخيّل لو… » (docs/scripts/takhayyal.md; the owner's request of 2026-12-02 with three thumbnails of Egyptian stickman
// sketches: « si possible utiliser ce style »): a hero with a big round head, a very expressive face (bulging eyes,
// sweat, a shouting mouth: his choice of the same day, « Expressifs, anonymes seuls »), coloured clothes, in front of a
// painted set (content/sets/takhayyal.yaml, video/public/takhayyal/), a big yellow title on the first frame, speech
// bubbles, and a cloud border around everything that is imagined.
// The hero, « هاني », is nobody: an invented man of a life scene. Nobody of the Quran or of a hadith is drawn.
// This file starts with the style images the owner validates before anything is animated (TakhayyalStyle).
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { FONT, loadFonts } from "../fonts";
import type { Pose } from "./Hooks";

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

export type Eyes = "open" | "bulge" | "squint" | "closed" | "happy" | "half";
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
export const BigHead: React.FC<{ face: FaceSpec; hair?: "spikes" | "tuft" | "none"; skin?: string; t?: number }> = ({ face, hair = "spikes", skin = "#ffffff", t = 0 }) => {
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
      case "closed":
        return <path key={side} d={`M ${cx - 40} ${ey + 8} Q ${cx} ${ey + 34} ${cx + 40} ${ey + 8}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />;
      case "happy":
        return <path key={side} d={`M ${cx - 42} ${ey + 14} Q ${cx} ${ey - 44} ${cx + 42} ${ey + 14}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />;
      case "squint":
        return (
          <g key={side}>
            <path d={`M ${cx - 48} ${ey - 6} L ${cx + 48} ${ey - 6 + side * -22} L ${cx + 44} ${ey + 34} Q ${cx} ${ey + 46} ${cx - 44} ${ey + 30} Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <circle cx={cx + lx * 14 - side * 6} cy={ey + 16 + ly * 8} r={12} fill={INK} />
          </g>
        );
      default: {
        const lid = face.eyes === "half";
        return (
          <g key={side}>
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
    return d ? <path key={side} d={d} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /> : null;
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
  return (
    <g>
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

type Look = { shirt: string; shorts: string; shoes: string; hair?: "spikes" | "tuft" | "none"; skin?: string };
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
  front?: React.ReactNode };

/** The figure seen from the front, its feet at (x, y): thin ink limbs, a shirt and shorts in colour, round hands, the big
 * head on a short neck. The same angles as the rig of Hooks.tsx (`Pose`), other proportions. */
export const Hany: React.FC<HanyProps> = ({ x, y, s = 1, pose: p, face, look = LOOKS.hany, t = 0, flip, right, left, shadow = true, half, sit, front }) => {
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
          {cloth(hp(-1), kL, 0.82, 34, look.shorts)}{cloth(hp(1), kR, 0.82, 34, look.shorts)}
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
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${p.lean + p.head}) scale(${flip ? -HEAD : HEAD} ${HEAD})`}>
        <BigHead face={face} hair={look.hair} skin={look.skin} t={t} />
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
export const SketchTitle: React.FC<{ x: number; y: number; lines: { text: string; band?: boolean; size?: number }[]; size?: number }> = ({ x, y, lines, size = 118 }) => {
  let top = 0;
  return (
    <g>
      {lines.map((l, i) => {
        const sz = l.size ?? size;
        top += sz * (i ? 1.22 : 0);
        return <TitleLine key={i} x={x + (i % 2 ? 14 : -10)} y={y + top} size={sz} text={l.text} band={l.band} tilt={i % 2 ? -2 : -4} />;
      })}
    </g>
  );
};

/** What a figure says: a white balloon with a tail towards (tx, ty), heavy letters. */
export const Say: React.FC<{ x: number; y: number; text: string; to: [number, number]; size?: number; shout?: boolean }> = ({ x, y, text, to, size = 62, shout }) => {
  const w = Math.max(240, text.length * size * 0.47 + 110);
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
export const Imagined: React.FC<{ w: number; h: number; o?: number }> = ({ w, h, o = 1 }) => {
  const puffs: [number, number, number][] = [];
  const step = 118;
  for (let i = 0, x = -20; x < w + 60; x += step, i++) {
    puffs.push([x, -40 + rnd(i) * 26, 78 + rnd(i + 50) * 30], [x + 40, h + 40 - rnd(i + 9) * 26, 78 + rnd(i + 70) * 30]);
  }
  for (let i = 0, y = 60; y < h; y += step, i++) {
    puffs.push([-44 + rnd(i + 20) * 24, y, 70 + rnd(i + 90) * 28], [w + 44 - rnd(i + 30) * 24, y + 50, 70 + rnd(i + 110) * 28]);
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
const Deposit: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(4) scale(${s})`}>
    <path d="M -150 80 L -196 168 L -70 80 Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-250} y={-92} width={500} height={184} rx={34} fill="#fff" stroke={INK} strokeWidth={10} />
    <path d="M -140 87 L -84 87" stroke="#fff" strokeWidth={12} />
    <circle cx={-176} cy={0} r={50} fill="#f6c343" stroke={INK} strokeWidth={8} /><circle cx={-176} cy={0} r={32} fill="none" stroke="#c98d12" strokeWidth={6} />
    <text x={-176} y={18} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={48} fill="#a36d00">$</text>
    <text x={60} y={-22} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={40} fill="#5d6270" style={{ direction: "rtl" }}>رصيدك دلوقتي</text>
    <text x={60} y={58} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={70} fill="#16a34a" style={{ direction: "ltr" }}>+10,000,000</text>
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
const Alarm: React.FC<{ s?: number; hour?: string; ring?: number; t?: number; scared?: boolean; asleep?: boolean }> = ({ s = 1, hour = "6:00", ring = 0, t = 0, scared, asleep }) => (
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
    <text y={scared || asleep ? 56 : 24} textAnchor="middle" fontFamily={SKETCH} fontWeight={900} fontSize={scared || asleep ? 46 : 64} fill={INK} style={{ direction: "ltr" }}>{hour}</text>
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

/** A painted set, full frame (video/public/takhayyal/<id>-<look>.jpg); a flat light while it is not painted yet. */
const SetImage: React.FC<{ id: string; look: string; w: number; h: number; painted: boolean; wide?: boolean }> = ({ id, look, w, h, painted, wide }) => {
  const [a, b] = ({ "bedroom-morning": ["#ffe9b8", "#f3b27a"], "bedroom-night": ["#141a3c", "#3a3f78"], "street-morning": ["#9fd4ff", "#f4dfb0"] } as Record<string, [string, string]>)[id] ?? ["#333", "#777"];
  return painted ? (
    <image href={staticFile(`takhayyal/${id}${wide ? "-wide" : ""}-${look}.jpg`)} x={0} y={0} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
  ) : (
    <>
      <defs><linearGradient id={`flat-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width={w} height={h} fill={`url(#flat-${id})`} />
      <rect y={h * 0.76} width={w} height={h * 0.24} fill="rgba(60,40,30,.25)" />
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
export { Zzz, Ringing };
