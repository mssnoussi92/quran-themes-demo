/**
 * Maryam under the palm (19:23, 19:26), the TikTok pilot (docs/tiktok.md, docs/scripts/tiktok-pilot.md): the night and a
 * palm alone on a dark land. Nobody is drawn: neither Maryam, nor her child, nor the one who called to her (the rule of
 * CLAUDE.md: nobody of a story of the Quran) - the palm, the stream, the dates, the night and then the dawn tell it.
 *
 * Scenes: `night` (the question, 19:23 recited): the palm under the stars, cold; `pain` (her three pains, after as-Sa'di on
 * 19:23): the same, darker; `answer` (19:26 recited, the answers after as-Sa'di on it): a stream
 * runs at its foot and its dates light up; `dawn` (the call to follow): the sky warms behind it, the stars go.
 */
import { interpolate } from "remotion";
import { Palm, Stars } from "./Ayah";
import { Land } from "./Home";
import type { Drawn } from "./Trial";

const W = 1080;
const H = 1920;
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The stream from the foot of the palm down to the bottom of the frame: a band of water and the light running on it. */
const Stream: React.FC<{ x: number; y: number; t: number; on: number }> = ({ x, y, t, on }) => {
  const d = `M ${x + 12} ${y + 4} C ${x - 30} ${y + 70} ${x - 170} ${y + 120} ${x - 250} ${y + 230} C ${x - 320} ${y + 330} ${x - 300} ${y + 450} ${x - 380} ${H + 40}`;
  const length = 1100;                    // it comes from the foot of the palm downwards as it appears
  const drawn = { strokeDasharray: length, strokeDashoffset: length * (1 - on) };
  return (
    <g opacity={Math.min(1, on * 1.4)}>
      <path d={d} fill="none" stroke="#7fa8e6" strokeWidth={26} strokeLinecap="round" opacity={0.16} {...drawn} />
      <path d={d} fill="none" stroke="#b9d6ff" strokeWidth={9} strokeLinecap="round" opacity={0.3} {...drawn} />
      {/* the light running on the water, downwards */}
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" opacity={0.75 * on} strokeDasharray="22 96" strokeDashoffset={-t * 70} />
      <path d={d} fill="none" stroke="#e8f2ff" strokeWidth={2.5} strokeLinecap="round" opacity={0.5 * on} strokeDasharray="10 140" strokeDashoffset={-t * 52 - 60} />
    </g>
  );
};

const MaryamPicture: Drawn = ({ t, show, since, horizon }) => {
  const pain = show("pain");
  const answer = show("answer");
  const dawn = show("dawn");
  // the dates light up and the stream runs once 19:26 is recited; they stay through the dawn
  const given = interpolate(t - since("answer"), [0.6, 2.6], [0, 1], CLAMP) * Math.min(1, answer + dawn);
  const warm = interpolate(t - since("dawn"), [0, 2.2], [0, 1], CLAMP) * dawn;
  const x = 600;
  return (
    <>
      {/* the night, colder and darker while her pains are told */}
      <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="#03050f" opacity={0.45 + 0.25 * pain - 0.35 * warm} />
      <Stars t={t} night={1 - warm} />
      {/* the dawn behind the land */}
      <defs>
        <linearGradient id="m-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb9a0" stopOpacity="0" />
          <stop offset=".62" stopColor="#ff9f7a" stopOpacity=".28" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity=".6" />
        </linearGradient>
      </defs>
      <rect x={-40} y={horizon - 620} width={W + 80} height={640} fill="url(#m-dawn)" opacity={warm} />
      <defs>
        <radialGradient id="m-moon">
          <stop offset="0" stopColor="#dfe8ff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#9fb6e6" stopOpacity=".22" />
          <stop offset="1" stopColor="#9fb6e6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={x + 20} cy={horizon - 400} r={430} fill="url(#m-moon)" opacity={(1 - warm) * (1 - 0.45 * pain)} />
      <circle cx={x + 20} cy={horizon - 400} r={46} fill="#eef3ff" opacity={0.85 * (1 - warm) * (1 - 0.45 * pain)} />
      <g opacity={1 - warm}>
        <Land id="l-maryam" horizon={horizon} rim="#9fb6e6" />
      </g>
      <g opacity={warm}>
        <Land id="l-maryam-dawn" horizon={horizon} rim="#ffb9a0" />
      </g>
      <Stream x={x} y={horizon + 18} t={t} on={given} />
      <g opacity={1 - warm}>
        <Palm id="m-palm" x={x} y={horizon + 18} scale={1.1} t={t} fruit={given} rim="#9fb6e6" />
      </g>
      <g opacity={warm}>
        <Palm id="m-palm-dawn" x={x} y={horizon + 18} scale={1.1} t={t} fruit={given} rim="#ffb9a0" />
      </g>
    </>
  );
};

export const MARYAM_PICTURES: Record<string, Drawn> = { maryam: MaryamPicture };
