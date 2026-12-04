// « تلات قمصان » · Three Shirts (docs/scripts/yusuf.md; script validated by the owner on 2026-12-03): the story of
// Yusuf عليه السلام told by its three shirts. Nobody is drawn, ever: one clear thing in a dark picture, the shirt, which
// moves as cloth does, over a painted set (content/sets/yusuf.yaml: a doorstep at night, a house of ancient Egypt, the
// desert at dusk). The life example of each short is an object too (a phone's screen).
// This file holds the shirt and the style images shown to the owner before any voice of the series (`YusufStyle`): the
// first frame of each short, which he validated on 2026-12-03 in the sober look, with the shirt as drawn.
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { FONT, loadFonts } from "../fonts";

loadFonts();

const GOLD = "#f2c66d";
const INK = "#2e2619";
const CLOTH = { light: "#f3ead6", mid: "#e2d7bd", dark: "#c9bc9d", fold: "#a99b7c", blood: "#9b1e1a", clot: "#6c1411" };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

type ShirtProps = {
  x: number; y: number; s?: number;
  /** Seen from behind (no opening at the neck). */
  back?: boolean;
  /** 0 to 1: the tear down its back, from the collar to the hem. */
  torn?: number;
  /** The false blood on its front. */
  stained?: boolean;
  /** -1 to 1: where the air pushes its hem. */
  sway?: number;
  /** 0: its sleeves hang; 1: spread out, the shirt laid flat. */
  spread?: number;
  /** 0 to 1: a soft light behind it. */
  glow?: number };

/** The shirt, its collar at (x, y): a long plain tunic, light, the only clear thing of the picture. */
export const Shirt: React.FC<ShirtProps> = ({ x, y, s = 1, back, torn = 0, stained, sway = 0, spread = 0, glow = 0 }) => {
  const w = sway * 16;
  const body = `M -150 0 Q -100 -26 -56 -22 Q 0 ${back ? -8 : 28} 56 -22 Q 100 -26 150 0 L ${188 + w} 540 Q ${92 + w} 574 ${w} 562 Q ${-92 + w} 550 ${-188 + w} 540 Z`;
  const sleeve = (side: 1 | -1) => {
    const [cx, cy] = [lerp(238 + side * w * 0.3, 344, spread), lerp(252, 92, spread)];            // the cuff's outer corner
    const [ix, iy] = [lerp(170 + side * w * 0.3, 318, spread), lerp(264, 166, spread)];           // and its inner one
    return `M ${side * 150} 0 Q ${side * lerp(216, 250, spread)} ${lerp(40, 14, spread)} ${side * cx} ${cy} L ${side * ix} ${iy} Q ${side * lerp(150, 220, spread)} ${lerp(150, 130, spread)} ${side * 134} 98 Z`;
  };
  // the tear: two ragged edges that part in the middle
  const rag: [number, number][] = [[0, -6], [-14, 58], [-5, 128], [-18, 208], [-7, 300], [-20, 388], [-9, 470], [-16, 552]];
  const gap = (py: number) => torn * (7 + 26 * Math.sin((Math.PI * Math.max(0, py)) / 552));
  const tear = `M ${rag.map(([px, py]) => `${px - gap(py)} ${py}`).join(" L ")} L ${[...rag].reverse().map(([px, py]) => `${px + gap(py)} ${py}`).join(" L ")} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 ? (
        <>
          <defs><radialGradient id="yu-glow"><stop offset="0" stopColor="#fff3d2" stopOpacity={0.5 * glow} /><stop offset="1" stopColor="#fff3d2" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={0} cy={270} rx={470} ry={520} fill="url(#yu-glow)" />
        </>
      ) : null}
      <path d={sleeve(-1)} fill={CLOTH.mid} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={sleeve(1)} fill={CLOTH.mid} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={body} fill={CLOTH.light} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* the side away from the light, and a few folds */}
      <path d={`M 150 0 L ${188 + w} 540 Q ${150 + w} 556 ${112 + w} 562 Q 120 300 96 -10 Z`} fill={CLOTH.mid} opacity={0.85} />
      <path d={`M -70 70 Q -84 300 ${-96 + w} 536 M 34 110 Q 50 320 ${62 + w} 552 M -12 240 Q -18 400 ${-22 + w} 556`} stroke={CLOTH.fold} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      {back ? (
        <path d="M -56 -22 Q 0 -4 56 -22" stroke={INK} strokeWidth={5} fill="none" />
      ) : (
        <>
          <path d="M -56 -22 Q 0 32 56 -22" stroke={INK} strokeWidth={5} fill="none" />
          <path d="M 0 30 L 0 128" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </>
      )}
      {stained && !back ? (
        <g>
          <path d="M -96 120 q 30 -34 70 -14 q 44 -10 50 30 q 24 40 -14 62 q -10 44 -58 30 q -52 6 -56 -40 q -22 -38 8 -68 Z" fill={CLOTH.blood} stroke={CLOTH.clot} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 40 262 q 40 -22 66 10 q 30 30 2 60 q -22 34 -62 14 q -38 -24 -6 -84 Z" fill={CLOTH.blood} stroke={CLOTH.clot} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -60 372 q 34 -18 56 12 q 16 34 -18 46 q -40 10 -50 -22 q -4 -22 12 -36 Z" fill={CLOTH.blood} stroke={CLOTH.clot} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -20 196 q 4 30 -6 52 M 86 334 q 6 26 0 44 M -84 150 q -18 22 -14 52" stroke={CLOTH.blood} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      {back && torn > 0.01 ? (
        <g>
          <path d={tear} fill="#17110c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {rag.slice(1, -1).map(([px, py], i) => <path key={i} d={`M ${px + (i % 2 ? 1 : -1) * gap(py)} ${py} l ${(i % 2 ? 1 : -1) * 16} ${8 - (i % 3) * 8}`} stroke={CLOTH.fold} strokeWidth={3} strokeLinecap="round" />)}
        </g>
      ) : null}
    </g>
  );
};

/** The shirt folded, its middle at (x, y): what a traveller carries. */
export const ShirtFolded: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 ? (
      <>
        <defs><radialGradient id="yu-glow-f"><stop offset="0" stopColor="#fff3d2" stopOpacity={0.75 * glow} /><stop offset="1" stopColor="#fff3d2" stopOpacity={0} /></radialGradient></defs>
        <ellipse cx={0} cy={0} rx={330} ry={250} fill="url(#yu-glow-f)" />
      </>
    ) : null}
    <rect x={-132} y={-64} width={264} height={156} rx={18} fill={CLOTH.dark} stroke={INK} strokeWidth={6} />
    <rect x={-136} y={-84} width={272} height={156} rx={18} fill={CLOTH.light} stroke={INK} strokeWidth={6} />
    <path d="M -46 -84 Q 0 -40 46 -84" stroke={INK} strokeWidth={5} fill={CLOTH.mid} />
    <path d="M 0 -58 L 0 0 M -92 -84 L -92 72 M 92 -84 L 92 72" stroke={CLOTH.fold} strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** A camel far away, in shadow, its feet at (x, y): no rider, ever. */
const FarCamel: React.FC<{ x: number; y: number; s?: number; colour?: string }> = ({ x, y, s = 1, colour = "#231a26" }) => (
  <path transform={`translate(${x} ${y}) scale(${s}) translate(-50 -80)`} fill={colour}
    d="M 2 62 Q 2 40 14 34 Q 24 30 30 22 Q 40 4 50 20 Q 60 28 68 28 Q 74 26 76 10 L 79 -6 Q 82 -14 92 -12 L 99 -8 L 98 -2 L 88 0 L 86 22 Q 86 40 76 46 L 77 80 L 72 80 L 70 52 L 64 52 L 62 80 L 57 80 L 57 54 L 28 54 L 27 80 L 22 80 L 21 54 L 16 54 L 14 80 L 9 80 L 9 52 Q 4 52 4 66 Z" />
);

// --------------------------------------------------------------------------------------------- the style images

/** `look`: the one he chose on 2026-12-03 (« B · sober »); the `paint` pictures he compared it with are gone. */
export type YusufStyleProps = { shot: "damm" | "qudda" | "rih"; look: "sober" };

const SHOTS = {
  damm: { set: "threshold-night", n: "1", title: ["دم…", "ومفيش قطع؟"], ar: ["قميص عليه دم…", "ومفيهوش قطع واحد."], en: "A shirt covered in blood… without a single tear." },
  qudda: { set: "egypt-hall", n: "2", title: ["مقطوع من ورا…", "ليه؟"], ar: ["قميص مقطوع من ورا…", "برّأ نبي."], en: "A shirt torn from behind… cleared a prophet." },
  rih: { set: "desert-dusk", n: "3", title: ["ريحة قميص…", "من 8 أيام؟"], ar: ["أب شمّ ريحة ابنه…", "والقميص لسه على بُعد 8 أيام."], en: "A father caught his son's scent… with the shirt still 8 days away." },
} as const;

/** The first frame of each short as it would look, on its painted set: what the owner chose the look on (sober, over
 * paint) before any voice of the series. */
export const YusufStyle: React.FC<YusufStyleProps> = ({ shot, look }) => {
  const c = SHOTS[shot];
  const shadow = "drop-shadow(0 3px 14px rgba(4,6,18,.95))";
  const outline = { stroke: "rgba(8,9,20,.92)", strokeWidth: 12, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0c18" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <linearGradient id="yu-dim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#060814" stopOpacity={0.62} /><stop offset="0.36" stopColor="#060814" stopOpacity={0.2} />
            <stop offset="0.7" stopColor="#060814" stopOpacity={0.3} /><stop offset="1" stopColor="#060814" stopOpacity={0.82} />
          </linearGradient>
        </defs>
        <image href={staticFile(`yusuf/${c.set}-${look}.jpg`)} x={0} y={0} width={1080} height={1920} preserveAspectRatio="xMidYMid slice" />
        <rect width={1080} height={1920} fill="url(#yu-dim)" />
        {shot === "damm" ? (
          // the shirt laid on the doorstep, whole, stained; the lamp's light on it
          <g>
            <ellipse cx={450} cy={1352} rx={300} ry={34} fill="#05060e" opacity={0.5} />
            <g transform="translate(450 1158) rotate(-7) scale(1 0.5)"><Shirt x={0} y={0} s={0.98} stained spread={1} glow={0.9} /></g>
          </g>
        ) : shot === "qudda" ? (
          // the shirt hung in the hall, seen from behind: one long tear from top to bottom
          <g>
            <path d="M 380 640 L 700 640" stroke="#1c140e" strokeWidth={12} strokeLinecap="round" />
            <path d="M 540 640 L 540 596" stroke="#1c140e" strokeWidth={8} strokeLinecap="round" />
            <Shirt x={540} y={668} s={1.02} back torn={1} sway={0.35} glow={1} />
          </g>
        ) : (
          // far away, a caravan in shadow; on one saddle the folded shirt, the one clear thing; a thread of wind from it
          // across the whole picture to the house
          <g>
            {[150, 268, 392].map((cx, i) => <FarCamel key={cx} x={cx} y={1010 - i * 8} s={1.25 - i * 0.08} />)}
            <ShirtFolded x={270} y={938} s={0.2} glow={1} />
            <path d="M 300 934 C 470 850 560 1040 700 1010 S 930 1150 880 1290" stroke="#fbf0d2" strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="34 22" opacity={0.9} style={{ filter: "drop-shadow(0 0 10px rgba(255,236,190,.9))" }} />
            <path d="M 700 1010 q 30 -34 62 -10 M 880 1290 q -30 26 -58 6" stroke="#fbf0d2" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
          </g>
        )}
        {/* the series' name and the page's, as on every short */}
        <circle cx={114} cy={268} r={24} fill="none" stroke={GOLD} strokeWidth={2.5} />
        <text x={114} y={281} textAnchor="middle" fontFamily={FONT.arabic} fontWeight={700} fontSize={30} fill={GOLD}>{c.n}</text>
        <text x={152} y={280} fontFamily={FONT.arabic} fontWeight={700} fontSize={34} fill={GOLD} style={{ filter: shadow }}>تلات قمصان</text>
        <text x={966} y={278} textAnchor="end" fontFamily={FONT.latin} fontSize={28} fill="rgba(255,255,255,.82)" style={{ filter: shadow }}>@quran_words_daily</text>
        {/* the title drawn on the first frame */}
        <g fontFamily={`${FONT.sketch}, ${FONT.arabic}`} fontWeight={900} textAnchor="middle" style={{ direction: "rtl" }}>
          <text x={540} y={430} fontSize={c.title[0].length > 10 ? 104 : 128} fill="#fff" {...outline}>{c.title[0]}</text>
          <text x={540} y={574} fontSize={c.title[1].length > 9 ? 112 : 132} fill={GOLD} {...outline}>{c.title[1]}</text>
        </g>
        {/* what the voice says over it, written under the picture, and its English */}
        <g textAnchor="middle" style={{ filter: shadow }}>
          <text x={540} y={1500} fontFamily={FONT.arabic} fontWeight={700} fontSize={62} fill="#fff" style={{ direction: "rtl" }}>{c.ar[0]}</text>
          <text x={540} y={1592} fontFamily={FONT.arabic} fontWeight={700} fontSize={62} fill={GOLD} style={{ direction: "rtl" }}>{c.ar[1]}</text>
          <text x={540} y={1682} fontFamily={FONT.latin} fontStyle="italic" fontSize={36} fill="rgba(255,255,255,.92)">{c.en}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
