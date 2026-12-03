// « بس ربنا قال », the Instagram stickman (docs/scripts/bonhomme.md; the owner's request of 2026-11-30): a glass-headed
// figure seen from the front, with a simple face (the owner allows one on an anonymous person when the expression shows
// the feeling, 2026-11-19) and the terracotta scarf of the hero of « الصاحب ساحب », in front of a painted set (FLUX,
// content/sets/bonhomme.yaml, video/public/bonhomme/), one or two props a scene. The texts are a cream bubble (LAYOUT).
// Nobody of the Quran or of a hadith is drawn: the figures are anyone, the colleague and the family grey.
import React from "react";
import { Easing, interpolate, spring, staticFile } from "remotion";
import { FONT, loadFonts } from "../fonts";
import type { Drawn, LayoutOverride } from "./Trial";

loadFonts();

const W = 1080;
const H = 1920;
const INK = "#17181d";
const SCARF = "#c0573e";
const GOLD = "#f2c66d";
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (u: number, a: number, b: number) => interpolate(u, [a, b], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });

// ------------------------------------------------------------------------------------------------------------ the sets

/** The look of every set, the owner's choice among the candidates of the workflow `sets` (photo or paint). */
export const SET_STYLE = "paint";            // « B, peint, pour tous » (the owner, 2026-11-30)
/** A painted set, full frame, scaled from 576x1024; a set not yet painted falls back to a gradient of its light. */
const FALLBACK: Record<string, [string, string]> = {
  "office-dusk": ["#6d6fb3", "#ffc38e"], "office-dawn": ["#8fb6e6", "#ffe2a8"], "bedroom-night": ["#0d1430", "#28335c"],
  "bedroom-dawn": ["#5a6aa0", "#f3c48c"], "street-grey": ["#4b5160", "#8a8f99"], "street-sun": ["#7fa6d6", "#ffd9a0"],
  "desk-night": ["#0c1226", "#2a2f4a"], "desk-dawn": ["#7d94c2", "#f6d2a0"], "meeting-room": ["#c9d6e6", "#f2efe8"],
  "living-room": ["#3a2a2a", "#a0704f"],
};
export const PAINTED = new Set<string>(Object.keys(FALLBACK));
const Painted: React.FC<{ id: string; o: number }> = ({ id, o }) => {
  if (o <= 0.001) return null;
  const [a, b] = FALLBACK[id] ?? ["#222", "#555"];
  return (
    <g opacity={o}>
      {PAINTED.has(id) ? (
        <image href={staticFile(`bonhomme/${id}-${SET_STYLE}.jpg`)} x={0} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <>
          <defs>
            <linearGradient id={`set-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
          </defs>
          <rect width={W} height={H} fill={`url(#set-${id})`} />
        </>
      )}
    </g>
  );
};

// --------------------------------------------------------------------------------------------------------- the figure

export type Face = "sad" | "worried" | "tired" | "calm" | "smile" | "hope" | "asleep" | "flat" | "pain" | "shock" | "sly" | "angry" | "shout";
export type Pose = "stand" | "phone" | "slump" | "sit" | "lie" | "push" | "up" | "walk" | "desk";

/** The glass head: a ring of ink, a pale glass gradient, one highlight; the face looks at us. */
export const Head: React.FC<{ r: number; face: Face; tone?: "white" | "grey"; look?: number }> = ({ r, face, tone = "white", look = 0 }) => {
  const id = tone === "white" ? "glass-w" : "glass-g";
  const s = r / 122;
  const ey = look * 14 * s;                     // eyes up (-) or down (+)
  const eye = (dx: number) => <ellipse cx={dx * s} cy={8 * s + ey} rx={11 * s} ry={16 * s} fill={INK} />;
  const line = (d: string, w = 9) => <path d={d} stroke={INK} strokeWidth={w * s} fill="none" strokeLinecap="round" />;
  const P = (x: number, y: number) => `${x * s} ${y * s}`;
  let marks: React.ReactNode;
  switch (face) {
    case "sad":
    case "worried":
      marks = (
        <>
          {line(`M ${P(-70, -30)} L ${P(-26, -48)}`)}{line(`M ${P(26, -48)} L ${P(70, -30)}`)}{eye(-40)}{eye(40)}
          {line(`M ${P(-30, 66)} Q ${P(0, 46)} ${P(30, 66)}`, 8)}
        </>
      );
      break;
    case "tired":
      marks = (
        <>
          {line(`M ${P(-66, -34)} L ${P(-22, -38)}`)}{line(`M ${P(22, -38)} L ${P(66, -34)}`)}
          <path d={`M ${P(-54, 6)} Q ${P(-40, 22)} ${P(-26, 6)} Z`} fill={INK} /><path d={`M ${P(26, 6)} Q ${P(40, 22)} ${P(54, 6)} Z`} fill={INK} />
          {line(`M ${P(-54, 5)} L ${P(-26, 5)}`, 6)}{line(`M ${P(26, 5)} L ${P(54, 5)}`, 6)}
          {line(`M ${P(-22, 60)} L ${P(22, 60)}`, 8)}
        </>
      );
      break;
    case "asleep":
      marks = (
        <>
          {line(`M ${P(-56, 10)} Q ${P(-40, 22)} ${P(-24, 10)}`, 7)}{line(`M ${P(24, 10)} Q ${P(40, 22)} ${P(56, 10)}`, 7)}
          {line(`M ${P(-16, 58)} Q ${P(0, 66)} ${P(16, 58)}`, 7)}
        </>
      );
      break;
    case "flat":
      marks = <>{eye(-40)}{eye(40)}{line(`M ${P(-20, 60)} L ${P(20, 60)}`, 8)}</>;
      break;
    case "pain":                              // eyes squeezed shut, mouth open: stung
      marks = (
        <>
          {line(`M ${P(-62, -6)} L ${P(-24, 10)} L ${P(-62, 24)}`)}{line(`M ${P(62, -6)} L ${P(24, 10)} L ${P(62, 24)}`)}
          <ellipse cx={0} cy={66 * s} rx={22 * s} ry={18 * s} fill={INK} />
        </>
      );
      break;
    case "shock":                             // round eyes, a small round mouth
      marks = (
        <>
          <circle cx={-40 * s} cy={4 * s} r={17 * s} fill={INK} /><circle cx={40 * s} cy={4 * s} r={17 * s} fill={INK} />
          <circle cx={-34 * s} cy={-2 * s} r={5 * s} fill="#fff" /><circle cx={46 * s} cy={-2 * s} r={5 * s} fill="#fff" />
          {line(`M ${P(-70, -52)} Q ${P(-48, -70)} ${P(-24, -58)}`)}{line(`M ${P(24, -58)} Q ${P(48, -70)} ${P(70, -52)}`)}
          <ellipse cx={0} cy={64 * s} rx={13 * s} ry={17 * s} fill={INK} />
        </>
      );
      break;
    case "angry":                             // brows down towards the nose, a tight frown (« فاهمينها غلط », the anger held)
      marks = (
        <>
          {line(`M ${P(-72, -44)} L ${P(-22, -22)}`, 11)}{line(`M ${P(22, -22)} L ${P(72, -44)}`, 11)}{eye(-40)}{eye(40)}
          {line(`M ${P(-26, 66)} Q ${P(0, 52)} ${P(26, 66)}`, 8)}
        </>
      );
      break;
    case "shout":                             // the same brows, the mouth wide open: the anger let out
      marks = (
        <>
          {line(`M ${P(-72, -44)} L ${P(-22, -22)}`, 11)}{line(`M ${P(22, -22)} L ${P(72, -44)}`, 11)}{eye(-40)}{eye(40)}
          <path d={`M ${P(-34, 46)} Q ${P(0, 36)} ${P(34, 46)} Q ${P(30, 92)} ${P(0, 94)} Q ${P(-30, 92)} ${P(-34, 46)} Z`} fill={INK} />
        </>
      );
      break;
    case "sly":                               // narrowed eyes, one brow down: he has understood
      marks = (
        <>
          <path d={`M ${P(-56, 8)} Q ${P(-40, 0)} ${P(-24, 8)} Z`} fill={INK} /><path d={`M ${P(24, 8)} Q ${P(40, 0)} ${P(56, 8)} Z`} fill={INK} />
          {line(`M ${P(-58, 6)} L ${P(-22, 6)}`, 7)}{line(`M ${P(22, 6)} L ${P(58, 6)}`, 7)}
          {line(`M ${P(-70, -30)} L ${P(-24, -22)}`)}{line(`M ${P(24, -40)} Q ${P(48, -50)} ${P(70, -40)}`)}
          {line(`M ${P(-18, 56)} Q ${P(6, 66)} ${P(28, 52)}`, 8)}
        </>
      );
      break;
    case "calm":
    case "smile":
    case "hope":
      marks = (
        <>
          {line(`M ${P(-72, -50)} Q ${P(-48, -62)} ${P(-24, -52)}`)}{line(`M ${P(24, -52)} Q ${P(48, -62)} ${P(72, -50)}`)}
          {eye(-40)}{eye(40)}
          {face === "smile"
            ? <path d={`M ${P(-34, 44)} Q ${P(0, 50)} ${P(34, 44)} Q ${P(24, 82)} ${P(0, 82)} Q ${P(-24, 82)} ${P(-34, 44)} Z`} fill={INK} />
            : line(`M ${P(-26, 50)} Q ${P(0, 70)} ${P(26, 50)}`, 8)}
        </>
      );
      break;
  }
  return (
    <g>
      <circle r={r} fill={`url(#${id})`} stroke={INK} strokeWidth={10 * s} />
      <path d={`M ${P(-86, -46)} A ${96 * s} ${96 * s} 0 0 1 ${P(-30, -98)}`} stroke="#fff" strokeWidth={12 * s} fill="none" strokeLinecap="round" opacity={0.9} />
      {marks}
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="glass-w" cx=".38" cy=".32" r=".8"><stop offset="0" stopColor="#ffffff" stopOpacity=".97" />
      <stop offset=".55" stopColor="#fbeff0" stopOpacity=".92" /><stop offset="1" stopColor="#e6c9d6" stopOpacity=".88" /></radialGradient>
    <radialGradient id="glass-g" cx=".38" cy=".32" r=".8"><stop offset="0" stopColor="#eef0f3" stopOpacity=".97" />
      <stop offset=".55" stopColor="#c9ccd3" stopOpacity=".92" /><stop offset="1" stopColor="#9fa3ad" stopOpacity=".9" /></radialGradient>
    <filter id="soft-glow"><feGaussianBlur stdDeviation="14" /></filter>
  </defs>
);

type FigureProps = { x: number; y: number; s?: number; pose: Pose; face: Face; tone?: "white" | "grey"; t?: number; look?: number;
  sweat?: number; phone?: number; scarf?: boolean; tilt?: number };

/** The figure, its feet at (x, y). Limbs are ink strokes; the head sits on a short neck, a little forward when sad. */
export const Glass: React.FC<FigureProps> = ({ x, y, s = 1, pose, face, tone = "white", t = 0, look = 0, sweat = 0, phone = 0, scarf = true, tilt = 0 }) => {
  const k = 12;
  const breath = Math.sin(t * 2.2) * 3;
  const st = (d: string) => <path d={d} stroke={INK} strokeWidth={k} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  let body: React.ReactNode;
  let head = { x: 0, y: -590 + breath, tilt };
  switch (pose) {
    case "lie":                               // in bed under a blanket, the head on the pillow, the face to us
      body = (
        <>
          <rect x={-330} y={-40} width={760} height={150} rx={20} fill="#5b4636" stroke={INK} strokeWidth={8} />
          <rect x={-310} y={-110} width={720} height={90} rx={24} fill="#eef1f6" stroke={INK} strokeWidth={6} />
          <ellipse cx={-230} cy={-140} rx={120} ry={52} fill="#ffffff" stroke={INK} strokeWidth={6} />
          {phone ? st("M -60 -150 L 10 -230 L 40 -260") : null}
          <path d="M -120 -120 Q 120 -190 410 -120 L 410 -40 L -120 -40 Z" fill="#6f8fc8" stroke={INK} strokeWidth={6} />
          <path d="M -120 -110 Q 120 -175 410 -110" stroke="#9fb6e0" strokeWidth={14} fill="none" />
        </>
      );
      head = { x: -220, y: -230, tilt: 0 };
      break;
    case "sit":                               // on a step, elbows on the knees, head in the hands
      body = <>{st("M 0 -300 L 0 -150")}{st("M 0 -150 L 110 -150 L 120 0")}{st("M 0 -150 L -100 -150 L -110 0")}{st("M 0 -280 L 80 -190 L 30 -360")}{st("M 0 -280 L -80 -190 L -30 -360")}</>;
      head = { x: 0, y: -400 + breath * 0.5, tilt: 0 };
      break;
    case "slump":
      body = <>{st("M 0 -470 L 0 -200")}{st("M 0 -200 L -46 -100 L -52 0")}{st("M 0 -200 L 44 -100 L 56 0")}{st("M 0 -440 L -40 -320 L -46 -230")}{st("M 0 -440 L 40 -320 L 46 -230")}</>;
      head = { x: 0, y: -560 + breath, tilt: 10 };
      break;
    case "push":                              // leaning forward, both arms out to the right
      body = <>{st("M 0 -200 L 60 -460")}{st("M 0 -200 L -60 -100 L -110 0")}{st("M 0 -200 L 40 -100 L 20 0")}{st("M 55 -430 L 170 -400 L 250 -380")}{st("M 55 -430 L 160 -340 L 250 -330")}</>;
      head = { x: 90, y: -560, tilt: 12 };
      break;
    case "desk":                              // seated at a desk, one hand on the keyboard
      body = <>{st("M 0 -470 L 0 -230")}{st("M 0 -230 L 120 -230 L 130 -60")}{st("M 0 -230 L 100 -240 L 110 -60")}{st("M 0 -430 L 90 -330 L 170 -330")}{st("M 0 -430 L -60 -330 L 10 -300")}</>;
      head = { x: 0, y: -590 + breath, tilt: 6 };
      break;
    default: {                                // stand, phone, up, walk
      const w = pose === "walk" ? Math.sin(t * 6) * 26 : 0;
      const armF = pose === "phone" ? "M 0 -440 L 70 -360 L 40 -300" : pose === "up" ? "M 0 -440 L 50 -330 L 70 -240" : `M 0 -440 L ${40 + w} -320 L ${46 + w} -230`;
      body = <>{st("M 0 -470 L 0 -200")}{st(`M 0 -200 L ${-46 - w} -100 L ${-52 - w} 0`)}{st(`M 0 -200 L ${44 + w} -100 L ${56 + w} 0`)}{st(`M 0 -440 L ${-40 - w} -320 L ${-46 - w} -230`)}{st(armF)}</>;
      head = { x: 0, y: -590 + breath, tilt: pose === "up" ? -8 : tilt };
    }
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {pose !== "lie" ? <ellipse cx={0} cy={4} rx={150} ry={20} fill="rgba(30,15,25,.3)" /> : null}
      {body}
      {pose === "phone" || (pose === "lie" && phone) ? (
        <g transform={pose === "lie" ? "translate(50 -290) rotate(-10)" : "translate(40 -330) rotate(-18)"}>
          <rect x={-29} y={-48} width={58} height={96} rx={12} fill="#2b2d36" stroke={INK} strokeWidth={6} />
          <rect x={-21} y={-38} width={42} height={72} rx={6} fill="#9fd7ff" />
          <circle r={90} fill="#9fd7ff" opacity={0.25 * phone} filter="url(#soft-glow)" />
        </g>
      ) : null}
      {scarf && pose !== "lie" ? (
        <g transform={`translate(${head.x * 0.6} ${head.y + 112})`}>
          <path d="M -58 6 Q 0 36 58 6 L 50 38 Q 0 64 -50 38 Z" fill={tone === "white" ? SCARF : "#7d7f86"} stroke={INK} strokeWidth={6} />
          <path d="M 30 38 L 52 128 L 18 124 Z" fill={tone === "white" ? SCARF : "#7d7f86"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : null}
      <g transform={`translate(${head.x} ${head.y}) rotate(${head.tilt})`}>
        <Head r={122} face={face} tone={tone} look={look} />
      </g>
      {sweat > 0.01 ? (
        <g opacity={sweat}>
          {[[-170, -680], [-188, -604]].map(([dx, dy], i) => (
            <path key={i} d={`M ${dx + head.x} ${dy + (head.y + 590) + Math.sin(t * 3 + i) * 5} q -20 30 0 44 q 20 -14 0 -44 Z`} fill="#7fd0f0" stroke={INK} strokeWidth={5} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// ----------------------------------------------------------------------------------------------------------- the props

const Notification: React.FC<{ x: number; y: number; k: number; big?: boolean }> = ({ x, y, k, big }) => {
  const s = big ? 1.6 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.85 + 0.15 * k)})`} opacity={k}>
      <rect x={-200} y={-70} width={400} height={140} rx={28} fill="rgba(255,255,255,.96)" style={{ filter: "drop-shadow(0 10px 22px rgba(0,0,0,.3))" }} />
      <text x={0} y={-22} textAnchor="middle" fontFamily={FONT.arabic} fontWeight={700} fontSize={26} fill={INK} opacity={0.55}>✉️ الموارد البشرية</text>
      <text x={0} y={34} textAnchor="middle" fontFamily={FONT.arabic} fontWeight={700} fontSize={38} fill={INK}>نعتذر… تم اختيار مرشح آخر</text>
    </g>
  );
};

const Clock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-110} y={-50} width={220} height={100} rx={20} fill="#1b1d26" stroke={INK} strokeWidth={6} />
    <text x={0} y={26} textAnchor="middle" fontFamily={FONT.latin} fontWeight={700} fontSize={64} fill="#ff6b5b">3:00</text>
  </g>
);

/** Small thought bubbles around the head: one word each, as the voice says it. */
const Thoughts: React.FC<{ x: number; y: number; k: number[]; words: string[] }> = ({ x, y, k, words }) => (
  <g>
    {words.map((w, i) => {
      const a = (-150 + i * 100) * (Math.PI / 180);
      const px = x + Math.cos(a) * 250;
      const py = y + Math.sin(a) * 140 - 60;
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${0.6 + 0.4 * k[i]})`} opacity={k[i]}>
          <ellipse rx={110} ry={62} fill="#f7ecd8" stroke={INK} strokeWidth={5} />
          <text y={14} textAnchor="middle" fontFamily={FONT.arabic} fontWeight={700} fontSize={40} fill={INK}>{w}</text>
        </g>
      );
    })}
  </g>
);

const Cloud: React.FC<{ x: number; y: number; dark: number; part: number }> = ({ x, y, dark, part }) => (
  <g transform={`translate(${x} ${y})`} opacity={1 - part}>
    {[[-90, 0, 90], [0, -30, 110], [100, 0, 90], [20, 30, 100]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx - part * (i % 2 ? 160 : -160)} cy={cy} r={r} fill={`rgb(${120 - 40 * dark},${124 - 40 * dark},${136 - 40 * dark})`} />
    ))}
  </g>
);

const Paper: React.FC<{ x: number; y: number; r: number; label?: string }> = ({ x, y, r, label }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-70} y={-90} width={140} height={180} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={5} />
    {[-50, -20, 10, 40].map((ly) => <line key={ly} x1={-48} x2={48} y1={ly} y2={ly} stroke="#9aa0aa" strokeWidth={6} />)}
    {label ? <text y={80} textAnchor="middle" fontFamily={FONT.latin} fontWeight={700} fontSize={34} fill="#c0392b">{label}</text> : null}
  </g>
);

const Car: React.FC<{ x: number; y: number; smoke: number; t: number }> = ({ x, y, smoke, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -230 -40 L -200 -120 Q -180 -160 -120 -160 L 90 -160 Q 140 -160 170 -110 L 230 -90 Q 260 -80 260 -40 L 260 0 L -230 0 Z" fill="#8fb8d8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-150} y={-140} width={110} height={60} rx={10} fill="#e8f3fb" stroke={INK} strokeWidth={6} />
    <rect x={-20} y={-140} width={110} height={60} rx={10} fill="#e8f3fb" stroke={INK} strokeWidth={6} />
    <circle cx={-140} cy={0} r={46} fill="#2b2d36" stroke={INK} strokeWidth={8} /><circle cx={160} cy={0} r={46} fill="#2b2d36" stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => {
      const u = ((t * 0.7 + i / 3) % 1);
      return <circle key={i} cx={240 + u * 60} cy={-110 - u * 220} r={30 + u * 50} fill="#9a9ea6" opacity={smoke * (1 - u) * 0.8} />;
    })}
  </g>
);

const Wallet: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-80} y={-50} width={160} height={100} rx={14} fill="#7a4b33" stroke={INK} strokeWidth={6} />
    <g transform={`translate(${60 + u * 220} ${-40 - u * 120 + Math.sin(u * 9) * 20})`} opacity={interpolate(u, [0, 0.2, 1.6, 2], [0, 1, 1, 0], CLAMP)}>
      <ellipse cx={-22} cy={0} rx={26} ry={16 + Math.sin(u * 30) * 8} fill="#d9d3c4" stroke={INK} strokeWidth={4} />
      <ellipse cx={22} cy={0} rx={26} ry={16 + Math.sin(u * 30) * 8} fill="#d9d3c4" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={7} ry={18} fill={INK} />
    </g>
  </g>
);

const Folders: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: Math.round(n) }, (_, i) => (
      <rect key={i} x={-90 + (i % 2) * 6} y={-24 - i * 26} width={180} height={24} rx={4} fill={["#f2d48a", "#e9b96e", "#cfe0f2"][i % 3]} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);

const Desk: React.FC<{ x: number; y: number; lamp: number }> = ({ x, y, lamp }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-260} y={-20} width={520} height={30} rx={6} fill="#6b4a3a" stroke={INK} strokeWidth={6} />
    <rect x={-240} y={10} width={20} height={230} fill="#4a3328" /><rect x={220} y={10} width={20} height={230} fill="#4a3328" />
    <rect x={-40} y={-170} width={190} height={130} rx={10} fill="#2b2d36" stroke={INK} strokeWidth={6} />
    <rect x={-28} y={-158} width={166} height={104} rx={4} fill="#a9d4ff" opacity={0.8} />
    <path d="M -200 -20 L -200 -150 L -140 -200" stroke={INK} strokeWidth={8} fill="none" />
    <path d="M -170 -215 L -110 -185 L -130 -160 Z" fill="#3b2f3f" />
    <circle cx={-120} cy={-160} r={110} fill="rgba(255,214,140,.55)" opacity={lamp} filter="url(#soft-glow)" />
  </g>
);

const Glow: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 220 }) => (
  <circle cx={x} cy={y} r={r * (0.7 + 0.3 * k)} fill={GOLD} opacity={0.5 * k} filter="url(#soft-glow)" />
);

// ------------------------------------------------------------------------------------------------------- the shorts

const FEET = 1590;      // where a standing figure stands (the bubble keeps the top of the frame)
const spr = (u: number) => spring({ frame: Math.round(Math.max(0, u) * 30), fps: 30, config: { damping: 14 }, durationInFrames: 18 });

/** Each short: the set of each scene (cross-faded by Trial's scene opacity), then what is drawn over it. */
type Scene = { set: string; draw: (u: number, t: number) => React.ReactNode };

const FURSA: Record<string, Scene> = {
  hook: { set: "office-dusk", draw: (_u, t) => <><Glass x={540} y={FEET} pose="phone" face="sad" sweat={1} phone={1} t={t} look={0.5} /><Notification x={760} y={1250} k={1} /></> },
  wait: { set: "bedroom-night", draw: (_u, t) => <Glass x={430} y={1420} pose="lie" phone={1} face="worried" t={t} look={-0.6} scarf={false} /> },
  sorry: { set: "bedroom-night", draw: (u, t) => <><Glass x={430} y={1420} pose="lie" phone={1} face="sad" t={t} look={-0.6} scarf={false} sweat={spr(u - 0.4)} /><Notification x={540} y={900} k={spr(u)} big /></> },
  steps: { set: "office-dusk", draw: (_u, t) => <Glass x={540} y={FEET} pose="sit" face="sad" t={t} look={0.6} sweat={0.6} /> },
  turn: { set: "office-dusk", draw: (u, t) => <Glass x={540} y={FEET} pose="sit" face="flat" t={t} look={-ease(u, 0.2, 0.8)} /> },
  dawn: { set: "office-dawn", draw: (_u, t) => <Glass x={540} y={1700} s={0.78} pose="up" face="hope" t={t} look={-0.8} /> },
  rise: { set: "office-dawn", draw: (_u, t) => <Glass x={540} y={1700} s={0.78} pose="stand" face="calm" t={t} /> },
  walk: { set: "office-dawn", draw: (u, t) => <Glass x={540 + u * 60} y={FEET} pose="walk" face="smile" t={t} /> },
};

const DAQAT: Record<string, Scene> = {
  hook: { set: "street-grey", draw: (u, t) => <><Cloud x={540} y={720} dark={1} part={0} />{[0, 1, 2].map((i) => <Paper key={i} x={420 + i * 120} y={760 + ((u * 300 + i * 160) % 600)} r={i * 25 - 20} />)}<Glass x={540} y={FEET} pose="slump" face="worried" sweat={1} t={t} /></> },
  money: { set: "street-grey", draw: (u, t) => <><Cloud x={540} y={720} dark={1} part={0} /><Glass x={540} y={FEET} pose="phone" face="flat" t={t} look={0.6} /><Wallet x={620} y={1240} u={u} /></> },
  car: { set: "street-grey", draw: (u, t) => <><Car x={700} y={1600} smoke={1} t={t} /><Glass x={330 + u * 10} y={FEET} pose="push" face="tired" sweat={1} t={t} /></> },
  more: { set: "street-grey", draw: (u, t) => <><Cloud x={540} y={720} dark={1} part={0} /><Paper x={560} y={interpolate(u, [0.6, 1.2], [600, 880], CLAMP)} r={-12} label="فاتورة" /><Glass x={540} y={FEET} pose="slump" face="tired" t={t} /></> },
  turn: { set: "street-grey", draw: (u, t) => <><Cloud x={540} y={720} dark={1 - ease(u, 0.3, 1)} part={0} /><Glass x={540} y={FEET} pose="up" face="flat" t={t} look={-ease(u, 0.2, 0.8)} /></> },
  ray: { set: "street-sun", draw: (u, t) => <><Glow x={540} y={1260} k={ease(u, 0.5, 3)} r={300} /><Glass x={540} y={1700} s={0.78} pose="up" face="hope" t={t} look={-0.8} /></> },
  clear: { set: "street-sun", draw: (_u, t) => <Glass x={540} y={1700} s={0.78} pose="stand" face="calm" t={t} /> },
  sun: { set: "street-sun", draw: (_u, t) => <Glass x={540} y={FEET} pose="up" face="smile" t={t} look={-0.5} /> },
};

const QALAQ: Record<string, Scene> = {
  hook: { set: "bedroom-night", draw: (_u, t) => <><Clock x={820} y={1180} /><Glass x={430} y={1420} pose="lie" face="worried" t={t} look={-0.8} scarf={false} sweat={0.7} /></> },
  thoughts: { set: "bedroom-night", draw: (u, t) => <><Glass x={430} y={1420} pose="lie" face="worried" t={t} look={-0.8} scarf={false} /><Thoughts x={620} y={1000} words={["بكرة", "الشغل", "الفلوس", "الناس"]} k={[0, 1, 2, 3].map((i) => spr(u - i * 0.75))} /></> },
  scroll: { set: "bedroom-night", draw: (_u, t) => <><Glass x={430} y={1420} pose="lie" phone={1} face="worried" t={t} look={-0.6} scarf={false} sweat={1} /></> },
  turn: { set: "bedroom-night", draw: (_u, t) => <Glass x={430} y={1420} pose="lie" face="flat" t={t} look={-0.2} scarf={false} /> },
  calm: { set: "bedroom-dawn", draw: (_u, t) => <Glass x={430} y={1420} pose="lie" face="calm" t={t} scarf={false} /> },
  rest: { set: "bedroom-dawn", draw: (_u, t) => <Glass x={430} y={1420} pose="lie" face="calm" t={t} scarf={false} /> },
  sleep: { set: "bedroom-dawn", draw: (_u, t) => <Glass x={430} y={1420} pose="lie" face="asleep" t={t} scarf={false} /> },
};

const SAAY: Record<string, Scene> = {
  hook: { set: "desk-night", draw: (_u, t) => <><Desk x={620} y={1320} lamp={1} /><Glass x={420} y={1560} pose="desk" face="tired" t={t} sweat={0.5} /></> },
  late: { set: "desk-night", draw: (u, t) => <><Desk x={620} y={1320} lamp={1} /><Folders x={820} y={1300} n={2 + u * 3} /><Glass x={420} y={1560} pose="desk" face="tired" t={t} /></> },
  meeting: { set: "meeting-room", draw: (_u, t) => (
    <>
      <Glass x={330} y={FEET} s={0.85} pose="stand" face="sad" t={t} />
      <Glass x={640} y={FEET - 40} s={0.8} pose="stand" face="smile" tone="grey" scarf={false} t={t + 1} />
      <Glass x={860} y={FEET - 40} s={0.8} pose="stand" face="smile" tone="grey" scarf={false} t={t + 2} />
      <Folders x={680} y={1330} n={3} />
    </>
  ) },
  home: { set: "living-room", draw: (_u, t) => (
    <>
      <Glass x={280} y={FEET} s={0.85} pose="stand" face="flat" t={t} />
      {[600, 820].map((x, i) => <Glass key={x} x={x} y={FEET - 30} s={0.72} pose="phone" phone={1} face="flat" tone="grey" scarf={false} look={0.6} t={t + i} />)}
    </>
  ) },
  turn: { set: "living-room", draw: (u, t) => <Glass x={280} y={FEET} s={0.85} pose="up" face="flat" t={t} look={-ease(u, 0.2, 0.8)} /> },
  glow: { set: "desk-dawn", draw: (u, t) => <><Desk x={620} y={1320} lamp={0} /><Folders x={820} y={1300} n={5} /><Glow x={820} y={1200} k={ease(u, 0.5, 3)} /><Glass x={330} y={1700} s={0.78} pose="up" face="hope" t={t} look={-0.6} /></> },
  seen: { set: "desk-dawn", draw: (_u, t) => <><Desk x={620} y={1320} lamp={0} /><Folders x={820} y={1300} n={5} /><Glow x={820} y={1200} k={1} /><Glass x={330} y={1700} s={0.78} pose="stand" face="calm" t={t} /></> },
  close: { set: "desk-dawn", draw: (_u, t) => <><Desk x={620} y={1320} lamp={0} /><Glass x={330} y={FEET} pose="stand" face="smile" t={t} /></> },
};

const picture = (scenes: Record<string, Scene>): Drawn => ({ t, show, since }) => {
  const ids = Object.keys(scenes);
  const cover = since(ids[0]) === since(ids[ids.length - 1]);
  const sets = Array.from(new Set(ids.map((id) => scenes[id].set)));
  return (
    <>
      <Defs />
      {sets.map((set) => <Painted key={set} id={set} o={Math.min(1, ids.filter((id) => scenes[id].set === set).reduce((n, id) => n + show(id), 0))} />)}
      {ids.map((id) => {
        const o = show(id);
        if (o <= 0.001) return null;
        const u = cover ? 2 : t - since(id);
        return <g key={id} opacity={o}>{scenes[id].draw(u, t)}</g>;
      })}
    </>
  );
};

export const BONHOMME_PICTURES: Record<string, Drawn> = { fursa: picture(FURSA), daqat: picture(DAQAT), qalaq: picture(QALAQ), saay: picture(SAAY) };

/** The texts, under the series' name (NAMED of Trial.tsx, top left): the narration in a cream bubble (dark ink), the verse over the set under a light veil, its
 * translation above the figure, which steps back while the verse is recited. */
const LAYOUT: LayoutOverride = {
  top: 330, size: 76, height: 330, left: 150, right: 150, verseTop: 320, verseSize: 62, verseComfortable: 140,
  sub: { top: 860, left: 100, right: 100, size: 38, rows: 3 }, credit: { top: 1060, size: 28 },
  bubble: { fill: "#f7ecd8", ink: INK, point: "#b0562f" },
};
export const BONHOMME_LAYOUTS: Record<string, LayoutOverride> = { fursa: LAYOUT, daqat: LAYOUT, qalaq: LAYOUT, saay: LAYOUT };
