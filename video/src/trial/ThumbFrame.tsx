// The dedicated thumbnail of a film (owner's decision, 2026-11-21): ONE scene of the film at full resolution, none of
// the film's text, a hook in two lines. The long film's 2.54 % click-through on YouTube (6 963 impressions, mostly as a
// suggested video, where the thumbnail is about 170 px wide) is why the three panels of TrialThumb169 (Cover.tsx) are
// not the only choice any more. The options are declared in the film's file (`thumbnail.options`) and rendered by the
// workflow `film` (`only: thumbnail`, or with `all` and `film`); the picture is the film itself, `clean` (Film.tsx:
// no text layer, no sound), frozen at the option's moment.
import type { CalculateMetadataFunction } from "remotion";
import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Freeze, staticFile, useVideoConfig } from "remotion";
import { FONT } from "../fonts";
import { INK_SHADOW, Tag, THUMB } from "./Cover";
import { Film } from "./Film";
import type { FilmData } from "./Film";
import { GOLD, TRIAL_FPS } from "./Trial";
import { ThumbArt } from "./ThumbArt";
import { SKETCH_INK } from "./Takhayyal";

export type ThumbOption = {
  name: string;
  /** A moment of the film: "5:40", "1:05:10" or a number of seconds (the picture is the clean film then). */
  at?: string | number;
  /** Or a scene drawn for the thumbnail alone (ThumbArt.tsx: « qarnayn-barrier »…; the owner, 2026-11-21: « entièrement
   * dessinée », not always a picture of the film). */
  art?: string;
  /** Two lines of Arabic: the first white, the second gold. */
  lines: [string, string];
  tag: string;
  /** Where the text goes: `top` (centred), `left` or `right` (a block of about 45 % of the width, right-aligned). */
  place: "top" | "left" | "right";
  /** 1 by default; more than 1 brightens the picture only, never the text. */
  brightness?: number;
  /** `sketch` (« تخيّل لو… », 2026-12-03): the hook in the letters of the sketch titles, as on the thumbnails the owner
   * sent: the first line yellow with a thick dark outline, the second white on a red band, the tag a yellow label; no
   * veil over the picture (a sketch is bright, its art leaves the side of the text calm). */
  face?: "sketch";
  file?: string;
};
export type ThumbFrameData = { film: FilmData | null; option: ThumbOption };
export type ThumbFrameProps = { film: string; voice: string; option: string; data: ThumbFrameData | null };

/** "5:40" -> 340, "1:05:10" -> 3910, a number of seconds stays. */
export const momentOf = (at: string | number): number => {
  if (typeof at === "number") return at;
  const parts = String(at).split(":").map(Number);
  if (parts.some((p) => !Number.isFinite(p))) throw new Error(`thumbnail option: « ${at} » is not a time (5:40 or seconds)`);
  return parts.reduce((sum, p) => sum * 60 + p, 0);
};

export const thumbFrameMetadata: CalculateMetadataFunction<ThumbFrameProps> = async ({ props, abortSignal }) => {
  const get = async (file: string, hint: string) => {
    const res = await fetch(staticFile(`trial/${file}`), { signal: abortSignal });
    if (!res.ok) throw new Error(`public/trial/${file} is missing: ${hint}`);
    return res.json();
  };
  // A moment of the film is drawn by the film's own sequences: the composition lasts as long as the film, or a sequence
  // that starts after its 60 frames is never shown (every moment came out as the film's opening, 2026-11-21).
  const lasting = (film: FilmData | null) => (film ? { durationInFrames: Math.max(60, Math.ceil(film.seconds * TRIAL_FPS) + 1) } : {});
  if (props.data) return { props, ...lasting(props.data.film) };   // given whole (a still rendered in a session: --props)
  // The thumbnail data (tools/trial/film.py) and, for a moment of the film, its timeline: both by prepare.py --film.
  const shown = (await get(`${props.film}.json`, `run tools/trial/prepare.py --film ${props.film}`)) as { thumbnail: { options?: ThumbOption[] } };
  const option = (shown.thumbnail.options ?? []).find((o) => o.name === props.option);
  if (!option) throw new Error(`content/trial/${props.film}.yaml: no thumbnail option « ${props.option} » (thumbnail.options)`);
  if (option.art) return { props: { ...props, data: { film: null, option } } };
  if (option.at === undefined) throw new Error(`thumbnail option « ${option.name} »: neither \`art\` nor \`at\``);
  momentOf(option.at);
  const film = (await get(`${props.film}-${props.voice}.json`, `run tools/trial/prepare.py --film ${props.film} --voice ${props.voice}`)) as FilmData;
  return { props: { ...props, data: { film, option } }, ...lasting(film) };
};

export const TrialThumbFrame: React.FC<ThumbFrameProps> = ({ film: id, voice, data }) => {
  const { fps } = useVideoConfig();
  if (!data) throw new Error("no thumbnail data: calculateMetadata did not run");
  const { option } = data;
  const at = option.art ? 0 : momentOf(option.at ?? -1);
  if (!option.art && (!data.film || at < 0 || at >= data.film.seconds))
    throw new Error(`thumbnail option « ${option.name} »: ${option.at} is outside the film`);
  const scale = THUMB.width / 1920;                  // the film is 1920x1080, reduced to 1280x720
  const side = option.place !== "top";
  const [first, second] = option.lines;
  const room = side ? THUMB.width * 0.47 : THUMB.width - 80;
  // A drawn scene leaves its text side calm already: a lighter veil, so that its colours stay.
  const k = option.art ? 0.6 : 1;
  const ink = (a: number) => `rgba(4,7,20,${(a * k).toFixed(2)})`;
  const veil = option.place === "left"
    ? `linear-gradient(90deg, ${ink(0.78)} 0%, ${ink(0.55)} 40%, rgba(4,7,20,0) 62%)`
    : option.place === "right"
      ? `linear-gradient(270deg, ${ink(0.78)} 0%, ${ink(0.55)} 40%, rgba(4,7,20,0) 62%)`
      : `linear-gradient(180deg, ${ink(0.8)} 0%, ${ink(0.55)} 34%, rgba(4,7,20,0) 58%)`;
  // The bottom right corner stays empty: YouTube writes the duration there.
  const block: React.CSSProperties = side
    ? { position: "absolute", top: 120, [option.place]: 40, width: THUMB.width * 0.47, textAlign: "right" }
    : { position: "absolute", top: 26, left: 40, right: 40, textAlign: "center" };
  const sketch = option.face === "sketch";
  return (
    <AbsoluteFill style={{ background: "#04070f" }}>
      <AbsoluteFill style={{ filter: option.brightness && option.brightness !== 1 ? `brightness(${option.brightness})` : undefined }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: 1920, height: 1080, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
          {option.art ? <ThumbArt art={option.art} /> : (
            <Freeze frame={Math.round(at * fps)}>
              <Film film={id} voice={voice} data={data.film} clean />
            </Freeze>
          )}
        </div>
      </AbsoluteFill>
      {sketch ? <SketchHook option={option} /> : (
        <>
          <AbsoluteFill style={{ background: veil }} />
          <div style={block}>
            <Tag text={option.tag} size={50} />
            <HookLines first={first} second={second} room={room} align={side ? "right" : "center"} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/** The hook of a sketch thumbnail: the tag and the two lines, each as large as its block allows (their widths measured
 * once the fonts are loaded, as HookLines does), a little tilted. On a side: a block of 45 % of the width, in the lower
 * two thirds (the art keeps what it shows above it); on top: the whole width, the lines smaller. */
const SketchHook: React.FC<{ option: ThumbOption }> = ({ option }) => {
  const { ink, yellow, red, face } = SKETCH_INK;
  const side = option.place !== "top";
  const [x0, x1, top, cap] = side ? [option.place === "left" ? 40 : 664, option.place === "left" ? 616 : 1240, 250, 170] : [70, 1210, 20, 100];
  const texts = [option.tag, ...option.lines];
  const refs = [useRef<SVGTextElement>(null), useRef<SVGTextElement>(null), useRef<SVGTextElement>(null)];
  const [em, setEm] = useState<number[] | null>(null);          // the width of each text for a size of 1
  const [handle] = useState(() => delayRender("thumbnail: measuring the sketch hook"));
  useLayoutEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      setEm(refs.map((r) => (r.current?.getComputedTextLength() ?? 0) / 100));
      continueRender(handle);
    });
    return () => {
      live = false;
    };
  }, [texts.join("|"), handle]);   // eslint-disable-line react-hooks/exhaustive-deps
  const room = x1 - x0;
  const cx = (x0 + x1) / 2;
  const letters = { fontFamily: face, fontWeight: 900, textAnchor: "middle" as const, style: { direction: "rtl" as const } };
  if (!em) {
    return (
      <svg width={THUMB.width} height={THUMB.height} style={{ position: "absolute", inset: 0, opacity: 0 }}>
        {texts.map((text, i) => <text key={i} ref={refs[i]} {...letters} fontSize={100}>{text}</text>)}
      </svg>
    );
  }
  const tagSize = 46;
  const [first, second] = [Math.min(cap, (room - 40) / em[1]), Math.min(cap, (room - 110) / em[2])];
  const tagW = em[0] * tagSize + 56;
  const y1 = top + (side ? 96 : 76) + first * 0.86;                // the baseline of the first line, under the tag and clear of it
  const y2 = y1 + second * 1.3;
  const w2 = em[2] * second;
  return (
    <svg width={THUMB.width} height={THUMB.height} viewBox={`0 0 ${THUMB.width} ${THUMB.height}`} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${cx} ${top + 34}) rotate(-3)`}>
        <rect x={-tagW / 2} y={-34} width={tagW} height={68} rx={18} fill={yellow} stroke={ink} strokeWidth={7} />
        <text y={16} {...letters} fontSize={tagSize} fill={ink}>{option.tag}</text>
      </g>
      <g transform={`translate(${cx - 8} ${y1}) rotate(-4)`}>
        <text {...letters} fontSize={first} fill={yellow} stroke={ink} strokeWidth={first * 0.16} strokeLinejoin="round" paintOrder="stroke">{option.lines[0]}</text>
      </g>
      <g transform={`translate(${cx + 8} ${y2}) rotate(-2)`}>
        <path d={`M ${-w2 / 2 - 44} ${-second * 0.84} L ${w2 / 2 + 30} ${-second * 0.94} L ${w2 / 2 + 52} ${-second * 0.3} L ${w2 / 2 + 28} ${second * 0.36} L ${-w2 / 2 - 30} ${second * 0.42} L ${-w2 / 2 - 56} ${-second * 0.2} Z`}
          fill={red} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
        <text {...letters} fontSize={second} fill="#fff" stroke={ink} strokeWidth={second * 0.16} strokeLinejoin="round" paintOrder="stroke">{option.lines[1]}</text>
      </g>
    </svg>
  );
};

/** The two lines of hook at 122 px, both reduced by the same factor when the longer one would leave its block: measured
 * once the fonts are loaded (2026-11-21: « وقال: مش مني! », sized by an estimate of 0.38 em a letter, ran 30 px past its
 * block and touched the edge of the frame). */
const HookLines: React.FC<{ first: string; second: string; room: number; align: "right" | "center" }> = ({ first, second, room, align }) => {
  const refs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const [k, setK] = useState(1);
  const [handle] = useState(() => delayRender("thumbnail: measuring the hook"));
  useLayoutEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      const widest = Math.max(...refs.map((r) => r.current?.scrollWidth ?? 0));
      setK(widest > room ? room / widest : 1);
      continueRender(handle);
    });
    return () => {
      live = false;
    };
  }, [first, second, room, handle]);   // eslint-disable-line react-hooks/exhaustive-deps
  const line: React.CSSProperties = { fontFamily: FONT.arabic, fontWeight: 700, fontSize: 122 * k, lineHeight: 1.12, textShadow: INK_SHADOW,
    whiteSpace: "nowrap", width: "max-content", marginLeft: "auto", marginRight: align === "center" ? "auto" : 0 };
  return (
    <div dir="rtl" lang="ar" style={{ marginTop: 14 }}>
      <div ref={refs[0]} style={{ ...line, color: "#fff" }}>{first}</div>
      <div ref={refs[1]} style={{ ...line, color: GOLD }}>{second}</div>
    </div>
  );
};
