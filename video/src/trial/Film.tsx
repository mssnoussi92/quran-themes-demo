// The long film of the trial (content/trial/film.yaml, docs/retention.md, 2026-11-11): the whole story of
// Moses and al-Khidr in 16:9, built on the three shorts. Same picture as the shorts (a filmed sky or sea, the
// drawn silhouette of what the verse tells), laid out for a wide frame: what is drawn on one side, the
// Arabic text on the other, the translation under them. Its timeline comes from tools/trial/prepare.py
// --film (public/trial/film-<voice>.json): segments (narration, verse, hadith read by a real voice), shots
// (which picture and scene from when), chapters, and when the subscribe reminder passes.
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadFonts } from "../fonts";
import { Boat, Fleet } from "./Boat";
import { House, Land } from "./Home";
import { Clip, GOLD, H as TALL_H, NarrationText, PICTURES, PLAYED, PlayedLayer, ReadingText, SHADOW, SKETCH_FACE, TRIAL_FPS, VerseText, W as TALL_W, layoutOf, reciting, ring, sceneOpacity } from "./Trial";
import { SAHW_OVERLAYS } from "./Sahw";
import type { Layout, Narration, Pause, Picture, Reading, Verse } from "./Trial";
import { Village, Wall } from "./Wall";
import { Call, Niche, Whale } from "./Dua";
import { Barrier, Chest, Cliffs, Dwellings } from "./Qarnayn";
import { KAHF_WIDE } from "./Kahf";
import { QADAR_WIDE } from "./Qadar";
import { HAYYIN_WIDE } from "./Hayyin";
import { AMTHAL_WIDE } from "./Amthal";
import { TAKHAYYAL_WIDE } from "./Takhayyal";
import { YUSUF_WIDE } from "./Yusuf";

loadFonts();

const W = 1920;
const H = 1080;

type Side = "left" | "right";
/** `center`: a line said over several pictures in a row (the opening): its text stays in the middle. */
type Column = Side | "center";
/** A filmed clip in the wide frame: the side of what is drawn over it, its horizon, how it is moved and darkened. */
/** `bare`: a picture of the film alone, a clip with nothing drawn over it (the east of Dhul-Qarnayn). */
/** `portrait`: how the same clip sits in the 9:16 frame of the vertical film (the settings of its short). */
type FilmPicture = { clip: string; clip_seconds: number; side: Side; horizon: number; shift?: number; brightness?: number; ground?: string; rate?: number; bare?: boolean; portrait?: Picture };
/** A `pause` (since « تخيّل لو… », 2026-12-03): a moment with no text, the drawing alone and its sounds. */
type FilmSegment = (Omit<Narration, "scene"> | Omit<Verse, "scene"> | Omit<Reading, "scene"> | Omit<Pause, "scene">) & {
  chapter: string; center?: boolean;
  /** `<short>.<narration>`: lines the film takes from a short (film.py); the film's own lines have none. */
  reused?: string;
};
type Shot = { start: number; picture: string; scene: string };
type Chapter = { id: string; title: { ar: string; en: string }; number: number | null; start: number };
export type FilmData = {
  film: string; voice: string; voice_name: string; handle: string; title: { ar: string; en: string };
  /** Where the page has another name (TikTok: content/publish.yaml, `handles`): prop `platform` of the vertical film. */
  handles?: Record<string, string>;
  seconds: number; outro: number; chapters: Chapter[]; pictures: Record<string, FilmPicture>;
  shots: Shot[]; subscribe: number[]; segments: FilmSegment[];
  /** The ambience under the narration: one recording per picture, silent under every verse and the hadith. */
  ambience?: string;
  /** The sound effects of the sketches (tools/trial/sfx.py), never under a verse or a hadith. */
  sfx?: string;
};
/** `film`: the id of the film (content/trial/<id>.yaml); the first one is « film ». */
/** `platform` (the vertical film only): where the page has another name (TikTok), the film is signed with it. */
/** `clean` (2026-11-21, the thumbnails of the film, TrialThumbFrame): the picture alone, no text layer at all (the verse,
 * its translation, the narration and its subtitles, the credit line, the chapter label, the page's name, the subscribe
 * button) and no sound; the clip, the drawings and the veil stay. Off by default: every render is as it was. */
export type FilmProps = { film: string; voice: string; platform?: string; data: FilmData | null; clean?: boolean };

export const filmMetadata: CalculateMetadataFunction<FilmProps> = async ({ props, abortSignal }) => {
  const res = await fetch(staticFile(`trial/${props.film}-${props.voice}.json`), { signal: abortSignal });
  if (!res.ok) throw new Error(`public/trial/${props.film}-${props.voice}.json is missing: run tools/trial/prepare.py --film ${props.film}`);
  const data = (await res.json()) as FilmData;
  return { durationInFrames: Math.ceil(data.seconds * TRIAL_FPS), props: { ...props, data } };
};

/** The column of the text: the side the picture leaves free. */
const layoutFor = (side: Column): Layout => ({
  width: W,
  left: side === "left" ? 900 : side === "center" ? 330 : 80,
  right: side === "left" ? 80 : side === "center" ? 330 : 900,
  top: side === "center" ? 150 : 176, size: 90, height: side === "center" ? 420 : 600,
  verseTop: 150, verseSize: 60, verseComfortable: 110,
  sub: { top: 936, left: 250, right: 250, size: 40, rows: 2 },
  credit: { top: 846, size: 26 },
});

/** A sketch's texts in the wide frame: every narration a subtitle under the scene (its feet stand at 830), heavy and
 * outlined; the film's last line keeps the top. */
const SKETCH_LAYOUT: Layout = {
  width: W, left: 120, right: 120, top: 120, size: 86, height: 320, verseTop: 150, verseSize: 60, verseComfortable: 110,
  sub: { top: 936, left: 250, right: 250, size: 34, rows: 2 }, credit: { top: 846, size: 24 },
  caption: { top: 0, size: 50, sub: 0, flow: 70, always: true, face: "sketch" },
};

type Drawn = React.FC<{ t: number; show: (id: string) => number; since: (id: string) => number; horizon: number; phrase?: (id: string, n: number) => number;
  said?: (id: string, n: number) => number; recited?: number }>;

/** The boat, on the left of the wide frame: `holed`, `fleet` (the king's ships on the horizon), `sail`,
 * `bird` (the sparrow of the hadith on its edge, before anything was torn), `sea` (the sea alone). */
const BoatWide: Drawn = ({ t, show, since, horizon }) => (
  <>
    <g opacity={show("fleet")}>
      <g transform="translate(-250 0)">
        <Fleet horizon={horizon} t={t} />
      </g>
      <Boat id="fb-fleet" x={330} y={horizon + 320} scale={0.58} t={t} holed splash={false} plank={false} />
    </g>
    <g opacity={show("holed")}>
      <Boat id="fb-holed" x={500} y={horizon + 292} scale={0.74} t={t} holed splash />
    </g>
    <g opacity={show("bird")}>
      <Boat id="fb-bird" x={500} y={horizon + 292} scale={0.74} t={t} holed={false} splash={false} plank={false} bird />
    </g>
    <g opacity={show("sail")}>
      <Boat id="fb-sail" x={560 - 3 * Math.min(60, Math.max(0, t - since("sail")))} y={horizon + 270} scale={0.64} t={t} holed splash={false} plank={false} />
    </g>
  </>
);

/** The parents' house, on the right of the wide frame, under the filmed moon. */
const HomeWide: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="fl-home" horizon={horizon} rim="#9fb6e6" width={W} />
    <g opacity={show("home")}>
      <House id="fh-home" x={1450} y={horizon + 34} scale={0.95} t={t} lights={1} />
    </g>
    <g opacity={show("given")}>
      <House id="fh-given" x={1450} y={horizon + 34} scale={0.95} t={t} lights={2} />
    </g>
    <g opacity={show("far")}>
      <House id="fh-far" x={1500} y={horizon + 30} scale={0.5} t={t} lights={2} />
    </g>
  </>
);

/** The wall, on the left of the wide frame, the town behind it across the whole width. */
const WallWide: Drawn = ({ t, show, horizon }) => (
  <>
    <g opacity={Math.max(show("leaning"), show("raised"), show("treasure"))}>
      <Village horizon={horizon} wide />
    </g>
    <Land id="fl-wall" horizon={horizon + 16} rim="#ffbe7a" width={W} />
    <g opacity={show("leaning")}>
      <Wall id="fw-leaning" x={520} y={horizon + 30} scale={0.86} t={t} leaning />
    </g>
    <g opacity={show("raised")}>
      <Wall id="fw-raised" x={520} y={horizon + 30} scale={0.86} t={t} />
    </g>
    <g opacity={show("treasure")}>
      <Wall id="fw-treasure" x={520} y={horizon + 30} scale={0.86} t={t} treasure />
    </g>
    <g opacity={show("far")}>
      <Wall id="fw-far" x={560} y={horizon + 26} scale={0.46} t={t} treasure />
    </g>
  </>
);

/** The house of the first call of the du'a film, on the left of the wide frame, at dawn. */
const AskedWide: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="fl-asked" horizon={horizon} rim="#ffc98a" width={W} />
    <g opacity={show("lit")}>
      <House id="fa-more" x={930} y={horizon + 8} scale={0.46} t={t + 3} lights={2} rim="#ffc98a" />
    </g>
    <g opacity={show("dark")}>
      <House id="fa-dark" x={480} y={horizon + 34} scale={0.95} t={t} lights={0} rim="#ffc98a" />
    </g>
    <g opacity={show("call")}>
      <House id="fa-call" x={480} y={horizon + 34} scale={0.95} t={t} lights={1} rim="#ffc98a" />
    </g>
    <g opacity={show("lit")}>
      <House id="fa-lit" x={480} y={horizon + 34} scale={0.95} t={t} lights={2} rim="#ffc98a" />
    </g>
  </>
);

/** The sea of the second call, the tail of the great fish on the left of the wide frame. */
const WrittenWide: Drawn = ({ t, show, since, horizon }) => {
  const dark = Math.max(show("deep"), show("light"));
  return (
    <>
      <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#02030a" opacity={0.42 * dark} />
      <g opacity={show("light")}>
        <Call id="fw-call" x={520} y={horizon + 190} t={t} />
      </g>
      <g opacity={show("deep")}>
        <Whale id="fw-deep" x={520} y={horizon + 190} scale={1.15} t={t} sink={Math.min(1, Math.max(0, (t - since("deep") - 9) / 14))} />
      </g>
    </>
  );
};

/** The place of prayer of the third call, on the right of the wide frame, under the filmed moon (the text takes the dark side). */
const WaitedWide: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="fl-waited" horizon={horizon} rim="#9fb6e6" width={W} />
    <g opacity={show("niche")}>
      <Niche id="fn-niche" x={1450} y={horizon + 34} scale={0.95} t={t} lights={1} />
    </g>
    <g opacity={show("two")}>
      <Niche id="fn-two" x={1450} y={horizon + 34} scale={0.95} t={t} lights={2} />
    </g>
    <g opacity={show("far")}>
      <Niche id="fn-far" x={1500} y={horizon + 30} scale={0.5} t={t} lights={2} />
    </g>
  </>
);

const both = (a: number, b: number) => Math.min(1, a + b);

/** Dhul-Qarnayn, the west: the dwellings by the water, on the left of the wide frame. */
const WestWide: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="fl-west" horizon={horizon} rim="#ffc98a" width={W} />
    <g opacity={both(show("sun"), show("choice"))}>
      <Dwellings id="fd-dark" x={470} y={horizon + 34} scale={0.85} t={t} lit={0} />
    </g>
    <g opacity={show("just")}>
      <Dwellings id="fd-just" x={470} y={horizon + 34} scale={0.85} t={t} lit={5} />
    </g>
  </>
);

/** Dhul-Qarnayn, the tribute refused: the dwellings, the chest, the first blocks, on the left of the wide frame. */
const TributeWide: Drawn = ({ t, show, since, horizon }) => (
  <>
    <Land id="fl-tribute" horizon={horizon} rim="#cfd8e6" width={W} />
    <g opacity={Math.min(1, show("pass") + show("offer") + show("refused"))}>
      <Dwellings id="fd-pass" x={250} y={horizon + 30} scale={0.55} t={t} lit={2} rim="#cfd8e6" />
    </g>
    <g opacity={show("offer")}>
      <Chest id="fc-offer" x={540} y={horizon + 130} scale={1.1} t={t} open />
    </g>
    <g opacity={show("refused")}>
      <Chest id="fc-left" x={540} y={horizon + 130} scale={1.1} t={t} open={false} />
      <Barrier id="fb-first" x={780} y={horizon + 60} span={230} full={216} level={Math.min(1, Math.max(0, (t - since("refused") - 1.5) / 9))} heat={0} copper={0} t={t} rim="#cfd8e6" />
    </g>
  </>
);

/** Dhul-Qarnayn, the barrier between its two walls of rock, on the right of the wide frame. */
const BarrierWide: Drawn = ({ t, show, since, horizon }) => {
  const wall = { x: 1480, y: horizon + 40, span: 560, full: 432, t, rim: "#b9c6e6" };
  const fire = show("fire") * Math.min(1, Math.max(0, t - since("fire")) / 3);
  const rock = (
    <g transform="translate(960 0)">
      <Cliffs id="fk-barrier" horizon={horizon} middle={520} gap={340} height={480} rim="#b9c6e6" width={960} glow={fire} open />
    </g>
  );
  return (
    <>
      <g opacity={show("blocks")}>
        <Barrier id="fb-rise" {...wall} level={Math.min(1, 0.3 + Math.max(0, t - since("blocks")) / 14)} heat={0} copper={0} />
      </g>
      <g opacity={show("fire")}>
        <Barrier id="fb-fire" {...wall} level={1} heat={Math.min(1, Math.max(0, t - since("fire")) / 3)} copper={Math.min(1, Math.max(0, t - since("fire") - 7) / 9)} />
      </g>
      <g opacity={both(show("done"), show("land"))}>
        <Barrier id="fb-done" {...wall} level={1} heat={0} copper={1} />
      </g>
      {rock}
      <Land id="fl-barrier" horizon={horizon + 26} rim="#b9c6e6" width={W} />
    </>
  );
};

/** A picture of the film alone (`pictures` of the film's file): the filmed clip, nothing drawn over it. */
const Bare: Drawn = () => null;

/** A short's own picture laid out again for the wide frame (the owner's choice of 2026-11-21 for the films of whole series:
 * « Dessins refaits en 16:9 »): what the short draws (its cards, its prayer room, the scenes its figures play), at `scale`
 * on the left of the frame, from the line `top` of the short down; the rooms the figures play in and the floor of the
 * prayer room go on across the whole width (Played.tsx and Sahw.tsx, `BLEED`), under the text on the right. The track
 * of the prayer that a short of « إزاي أعملها؟ » draws above its text is drawn above the picture, at `track`. */
const wideTall = (name: string, o: { scale: number; top: number; track?: number }): Drawn => {
  const Wide: Drawn = ({ t, show, since, phrase }) => {
    const Picture = PICTURES[name];
    const Overlay = (SAHW_OVERLAYS as Record<string, Drawn | undefined>)[name];
    const said = phrase ?? ((id: string, n: number) => since(id) + n);
    const played = (PLAYED[name] ?? []).filter((p) => p.from === undefined);
    return (
      <>
        <g transform={`translate(0 ${-o.top * o.scale}) scale(${o.scale})`}>
          <Picture t={t} show={show} since={since} horizon={1300} phrase={said} />
          {played.map((p, i) => <PlayedLayer key={i} p={p} t={t} segments={[]} show={show} since={since} phrase={said} />)}
        </g>
        {Overlay && o.track !== undefined ? (
          <g transform={`translate(0 ${o.track - 300 * o.scale}) scale(${o.scale})`}>
            <Overlay t={t} show={show} since={since} horizon={1300} phrase={said} />
          </g>
        ) : null}
      </>
    );
  };
  return Wide;
};
/** « سؤال صعب »: the cards and the played scenes stand between 690 and 1360 in the short. */
const SUAL_WIDE = Object.fromEntries(["dank", "tayyiba", "ghafur"].map((id) => [id, wideTall(id, { scale: 0.8, top: 412 })]));
/** « إزاي أعملها؟ »: the room, the figure and the cards between 800 and 1420; the track above, under the chapter's name. */
const SAHW_WIDE = Object.fromEntries(["sahun", "khams", "nasit", "shakk"].map((id) => [id, wideTall(id, { scale: 0.8, top: 487, track: 118 })]));

const WIDE: Record<string, Drawn> = {
  boat: BoatWide, boy: HomeWide, wall: WallWide,
  asked: AskedWide, written: WrittenWide, waited: WaitedWide,
  west: WestWide, tribute: TributeWide, barrier: BarrierWide,
  ...KAHF_WIDE,
  ...QADAR_WIDE,
  ...HAYYIN_WIDE,
  ...SUAL_WIDE,
  ...SAHW_WIDE,
  ...TAKHAYYAL_WIDE,
  ...AMTHAL_WIDE,
  ...YUSUF_WIDE,
};
/** The sketches (« تخيّل لو… », 2026-12-03): a picture that fills the wide frame with its own painted set and cuts hard.
 * No filmed clip under it, no veil, no slow zoom; its narration is a subtitle, as in its short (SKETCH_LAYOUT). */
const SKETCHES = new Set([...Object.keys(TAKHAYYAL_WIDE), ...Object.keys(AMTHAL_WIDE)]);
/** « تلات قمصان » (2026-12-04): painted sets under their own cameras, in the film's usual frame (the picture on the left,
 * the text on the right, the veils); what they draw is timed on the words said and on the recitation, as in the shorts. */
const QUIET = new Set(Object.keys(YUSUF_WIDE));

/** When the n-th phrase is said of the narration a scene is shown on (its last time so far in this stretch), as a short's
 * `phrase` (Trial.tsx): what a short's drawing times by the words (a figure that turns, a row of a table) keeps its time. */
const phraseIn = (shots: Shot[], segments: FilmSegment[], t: number, from: number) => (id: string, n: number) => {
  const mine = shots.filter((s) => s.scene === id);
  const shot = [...mine].reverse().find((s) => s.start <= t + 0.05) ?? mine[0];
  if (!shot) return from + n;
  const seg = segments.find((s) => s.kind === "narration" && s.start <= shot.start + 0.05 && shot.start < s.start + s.seconds);
  const said = seg && seg.kind === "narration" ? seg.lines.flatMap((l) => l.phrases) : [];
  return seg && said[n] ? seg.start + said[n].start : shot.start + n;
};

/** How long two stretches of a film cross: each one stays that long under the next. */
const CROSS = 0.7;

/** When the voice begins the n-th phrase said on a scene in this stretch (a short's `said`, Trial.tsx): a sketch's gag
 * keeps its word. The phrases are those of the short's own lines shown on the scene (`reused`), so a line the film adds
 * before them (« الأولى… ») does not shift the count; a scene the film alone narrates counts the film's lines. */
const saidIn = (shots: Shot[], segments: FilmSegment[], from: number, until: number) => (id: string, n: number) => {
  const shown = (at: number) => [...shots].reverse().find((s) => s.start <= at + 0.05)?.scene;
  const all = segments.flatMap((s) => ((s.kind === "narration" || (s.kind === "reading" && s.phrases)) && s.start > from - 0.05 && s.start < until - 0.05 && shown(s.start) === id ? [s] : []));
  // a stretch stays CROSS seconds under the next one, whose first line begins then: it is not this scene's when the scene
  // has lines of its own (a liaison the film alone narrates took the next short's first phrases, 2026-12-03)
  const own = all.filter((s) => s.start < until - CROSS - 0.05);
  const on = own.length ? own : all;
  const short = on.filter((s) => s.kind === "reading" || s.reused);
  // a reading played phrase by phrase counts its own phrases, as in its short (a parable's drawing follows the hadith)
  const starts = (short.length ? short : on).flatMap((s) => (s.kind === "reading" ? (s.phrases ?? []).map((ph) => s.start + ph.start) : s.kind === "narration" ? s.lines.flatMap((l) => l.phrases.map((ph) => s.start + ph.start)) : []));
  return starts[n] ?? (shots.find((s) => s.scene === id)?.start ?? from) + n;
};

/** One stretch of the film on the same clip: the clip, what is drawn over it scene after scene, a slow zoom. */
const Stage: React.FC<{ picture: FilmPicture; name: string; shots: Shot[]; from: number; fade: number; segments: FilmSegment[] }> = ({ picture, name, shots, from, fade, segments }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = from + frame / fps;
  const Drawing = picture.bare ? Bare : WIDE[name];
  if (!Drawing) throw new Error(`no wide picture is drawn for « ${name} »`);
  if (SKETCHES.has(name)) {
    return (
      <AbsoluteFill style={{ background: "#04070f", opacity: fade ? interpolate(frame, [(fade / 2 - 0.1) * fps, (fade / 2) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1 }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <Drawing t={t} show={(id) => sceneOpacity(shots, id, t)} since={(id) => shots.find((s) => s.scene === id)?.start ?? from} horizon={picture.horizon}
            phrase={phraseIn(shots, segments, t, from)} said={saidIn(shots, segments, from, from + durationInFrames / fps)} recited={reciting(segments, t)} />
        </svg>
      </AbsoluteFill>
    );
  }
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  // The text side is darkened, the side of the drawing is left clear.
  const veil = picture.side === "left"
    ? "linear-gradient(90deg, rgba(4,7,20,.12) 0%, rgba(4,7,20,.2) 38%, rgba(4,7,20,.72) 62%, rgba(4,7,20,.8) 100%)"
    : "linear-gradient(270deg, rgba(4,7,20,.12) 0%, rgba(4,7,20,.2) 38%, rgba(4,7,20,.72) 62%, rgba(4,7,20,.8) 100%)";
  return (
    <AbsoluteFill style={{ background: picture.ground ?? "#04070f", opacity: fade ? interpolate(frame, [0, fade * fps], [0, 1], { extrapolateRight: "clamp" }) : 1 }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${picture.side === "left" ? 28 : 72}% ${(picture.horizon / H) * 100}%` }}>
        <Clip src={picture.clip} clipSeconds={picture.clip_seconds} picture={{ shift: picture.shift, brightness: picture.brightness, rate: picture.rate }} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <Drawing t={t} show={(id) => sceneOpacity(shots, id, t)} since={(id) => shots.find((s) => s.scene === id)?.start ?? from} horizon={picture.horizon} phrase={phraseIn(shots, segments, t, from)}
            {...(QUIET.has(name) ? { said: saidIn(shots, segments, from, from + durationInFrames / fps), recited: reciting(segments, t) } : {})} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: veil }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,20,.5) 0%, rgba(4,7,20,0) 16%, rgba(4,7,20,0) 74%, rgba(4,7,20,.72) 100%)" }} />
    </AbsoluteFill>
  );
};

const BELL = "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z";

/** The name of the page, top right; when the subscribe reminder passes it becomes the button for four
 * seconds: « اشترك · Subscribe » and a bell, which fills with gold and reads « مشترك ✓ » as the bell swings,
 * then the name comes back. No pointer, no sound. (Bell: Material Icons, Apache 2.0, as in the other videos.) */
const Signature: React.FC<{ handle: string; reminders: number[]; t: number; sketch?: boolean }> = ({ handle, reminders, t, sketch }) => {
  const { fps } = useVideoConfig();
  const at = reminders.find((r) => t >= r - 0.1 && t < r + 4.3);
  const local = at === undefined ? -1 : t - at;
  const open = at === undefined ? 0 : Math.min(spring({ frame: Math.round(local * fps), fps, config: { damping: 200 }, durationInFrames: 10 }), interpolate(local, [3.7, 4.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pressed = interpolate(local, [1.5, 1.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const press = 1 - 0.07 * Math.sin(Math.PI * interpolate(local, [1.4, 1.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const swing = local > 1.75 && local < 3.2 ? 16 * Math.sin((local - 1.75) * 14) * Math.exp(-(local - 1.75) * 2.2) : 0;
  const mix = (a: number, b: number) => Math.round(a + (b - a) * pressed);
  return (
    <div style={{ position: "absolute", top: sketch ? 48 : 40, right: sketch ? 96 : 70, height: 84, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
      {/* over a sketch (a bright set, a white border): white with a dark outline, as in its short */}
      <div style={{ position: "absolute", right: 0, fontFamily: FONT.latin, fontWeight: sketch ? 700 : 600, fontSize: 30, color: sketch ? "#fff" : GOLD, opacity: (sketch ? 1 : 0.9) * (1 - open), textShadow: sketch ? ring(5) : SHADOW, whiteSpace: "nowrap" }}>
        {handle}
      </div>
      <div style={{
        opacity: open, transform: `scale(${(0.9 + 0.1 * open) * press})`, transformOrigin: "100% 50%", display: "flex", alignItems: "center", gap: 18, padding: "12px 36px 14px 28px",
        borderRadius: 999, border: `3px solid ${GOLD}`, background: `rgba(${mix(4, 255)},${mix(7, 207)},${mix(20, 106)},${0.6 + 0.4 * pressed})`,
        color: `rgb(${mix(255, 20)},${mix(207, 16)},${mix(106, 6)})`, whiteSpace: "nowrap",
      }}>
        <svg width={48} height={48} viewBox="0 0 24 24" style={{ transform: `rotate(${swing}deg)`, transformOrigin: "50% 12%" }}>
          <path d={BELL} fill="currentColor" />
        </svg>
        <span dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontWeight: 700, fontSize: 50, lineHeight: 1.2 }}>{pressed > 0.5 ? "مشترك ✓" : "اشترك"}</span>
        <span style={{ fontFamily: FONT.latin, fontWeight: 600, fontSize: 34, opacity: 0.85 }}>{pressed > 0.5 ? "Subscribed" : "Subscribe"}</span>
      </div>
    </div>
  );
};

export const Film: React.FC<FilmProps> = ({ data, clean = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!data) throw new Error("no film data: calculateMetadata did not run");
  const t = frame / fps;
  // Stretches of the film on the same clip: each one fades in over the one before.
  const runs: { name: string; from: number; shots: Shot[] }[] = [];
  for (const shot of data.shots) {
    const last = runs[runs.length - 1];
    if (last && last.name === shot.picture) last.shots.push(shot);
    else runs.push({ name: shot.picture, from: shot.start, shots: [shot] });
  }
  const FADE = CROSS;
  const current = [...data.segments].reverse().find((s) => t >= s.start - 0.3) ?? data.segments[0];
  const shot = [...data.shots].reverse().find((s) => t >= s.start) ?? data.shots[0];
  const sketchy = SKETCHES.has(shot.picture);
  const layout = sketchy ? SKETCH_LAYOUT : layoutFor(current.center ? "center" : data.pictures[shot.picture].side);
  const chapter = [...data.chapters].reverse().find((c) => t >= c.start) ?? data.chapters[0];
  const chapterIn = interpolate(t - chapter.start, [0.2, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ended = t > data.seconds - data.outro + 4.6;      // the last line stays while the reminder passes, then the picture alone
  return (
    <AbsoluteFill style={{ background: "#04070f" }}>
      {runs.map((run, i) => {
        const first = i === 0;
        const start = first ? 0 : run.from - FADE / 2;
        const end = i + 1 < runs.length ? runs[i + 1].from + FADE : data.seconds;
        return (
          <Sequence key={i} from={Math.round(start * fps)} durationInFrames={Math.ceil((end - start) * fps)} layout="none">
            <Stage picture={data.pictures[run.name]} name={run.name} shots={run.shots} from={start} fade={first ? 0 : FADE} segments={data.segments} />
          </Sequence>
        );
      })}
      {data.ambience && !clean ? <Html5Audio src={staticFile(data.ambience)} /> : null}
      {data.sfx && !clean ? <Html5Audio src={staticFile(data.sfx)} /> : null}
      {data.segments.map((seg, i) =>
        seg.file && !clean ? (
          <Sequence key={i} from={Math.round(seg.start * fps)} durationInFrames={Math.ceil(seg.seconds * fps) + 2} layout="none">
            <Html5Audio src={staticFile(seg.file)} />
          </Sequence>
        ) : null,
      )}
      {clean || ended || current.kind === "pause" ? null : current.kind === "narration" ? (
        <NarrationText seg={{ ...current, scene: shot.scene, refs: sketchy ? current.refs : undefined }} t={t} last={current === data.segments[data.segments.length - 1]} handle="" layout={layout} low={!!layout.caption?.always} />
      ) : current.kind === "verse" ? (
        <VerseText seg={{ ...current, scene: shot.scene }} t={t} layout={layout} />
      ) : (
        <ReadingText seg={{ ...current, scene: shot.scene }} t={t} layout={layout} />
      )}
      {/* where we are in the story: the chapter, top left */}
      {clean ? null : (
        <div dir="rtl" lang="ar" style={sketchy
          ? { position: "absolute", top: 62, left: 96, opacity: chapterIn * (ended ? 0 : 1), fontFamily: SKETCH_FACE, fontWeight: 900, fontSize: 32, color: "#fff", textShadow: ring(6) }
          : { position: "absolute", top: 50, left: 70, opacity: 0.86 * chapterIn * (ended ? 0 : 1), fontFamily: FONT.arabic, fontWeight: 700, fontSize: 36, color: GOLD, textShadow: SHADOW }}>
          {chapter.number ? `${chapter.number} · ` : ""}{chapter.title.ar}
        </div>
      )}
      {clean ? null : <Signature handle={data.handle} reminders={data.subscribe} t={t} sketch={sketchy} />}
    </AbsoluteFill>
  );
};

// -- The vertical film (9:16): the same timeline and the same sound, laid out as the shorts are. Each stretch shows
// the picture of the short it comes from, as that short shows it; the texts sit where a short puts them. For the
// platforms whose player is vertical (every video on Facebook is a reel): the 16:9 film there is a band in the
// middle of a phone, and this picture is text to read.

/** One stretch of the vertical film on the same clip: the clip in its 9:16 setting, the short's drawing, its veil. */
const StageTall: React.FC<{ picture: FilmPicture; name: string; shots: Shot[]; from: number; fade: number; segments: FilmSegment[] }> = ({ picture, name, shots, from, fade, segments }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = from + frame / fps;
  const tall = picture.portrait ?? {};
  const horizon = tall.horizon ?? 1300;
  const Drawing = picture.bare ? Bare : PICTURES[name];
  if (!Drawing) throw new Error(`no picture is drawn for « ${name} »`);
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const veil = tall.veil ?? 1;
  const show = (id: string) => sceneOpacity(shots, id, t);
  const since = (id: string) => shots.find((s) => s.scene === id)?.start ?? from;
  const phrase = phraseIn(shots, segments, t, from);
  const played = picture.bare ? [] : (PLAYED[name] ?? []).filter((p) => p.from === undefined);
  const Overlay = picture.bare ? undefined : (SAHW_OVERLAYS as Record<string, Drawn | undefined>)[name];
  if (SKETCHES.has(name)) {
    // a sketch as its short shows it: its own set, hard cuts, nothing over it
    return (
      <AbsoluteFill style={{ background: "#04070f", opacity: fade ? interpolate(frame, [(fade / 2 - 0.1) * fps, (fade / 2) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1 }}>
        <svg width={TALL_W} height={TALL_H} viewBox={`0 0 ${TALL_W} ${TALL_H}`} style={{ position: "absolute", inset: 0 }}>
          <Drawing t={t} show={show} since={since} horizon={horizon} phrase={phrase} said={saidIn(shots, segments, from, from + durationInFrames / fps)} recited={reciting(segments, t)} />
        </svg>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: tall.ground ?? "#04070f", opacity: fade ? interpolate(frame, [0, fade * fps], [0, 1], { extrapolateRight: "clamp" }) : 1 }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `50% ${(horizon / TALL_H) * 100}%` }}>
        <Clip src={picture.clip} clipSeconds={picture.clip_seconds} picture={tall} />
        <svg width={TALL_W} height={TALL_H} viewBox={`0 0 ${TALL_W} ${TALL_H}`} style={{ position: "absolute", inset: 0 }}>
          <Drawing t={t} show={show} since={since} horizon={horizon} phrase={phrase} {...(QUIET.has(name) ? { said: saidIn(shots, segments, from, from + durationInFrames / fps), recited: reciting(segments, t) } : {})} />
          {/* the scenes its figures play, as the short plays them (its teasers in a card are the short's opening only) */}
          {played.map((p, i) => <PlayedLayer key={i} p={p} t={t} segments={[]} show={show} since={since} phrase={phrase} />)}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,7,20,${0.78 * veil}) 0%, rgba(4,7,20,${0.45 * veil}) 30%, rgba(4,7,20,.05) 52%, rgba(4,7,20,.38) 100%)` }} />
      {/* the track of the prayer above the text (« إزاي أعملها؟ »), still, as in the short */}
      {Overlay ? (
        <svg width={TALL_W} height={TALL_H} viewBox={`0 0 ${TALL_W} ${TALL_H}`} style={{ position: "absolute", inset: 0 }}>
          <Overlay t={t} show={show} since={since} horizon={horizon} phrase={phrase} />
        </svg>
      ) : null}
      {/* a clip with nothing drawn has no dark land under the translation: it is given one */}
      {picture.bare ? <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,20,0) 62%, rgba(4,7,20,.82) 76%, rgba(4,7,20,.94) 100%)" }} /> : null}
    </AbsoluteFill>
  );
};

/** The name of the page, top right as in a short; when the reminder passes it becomes « تابعنا » and the name, large,
 * for four seconds. No bell and no « Subscribe »: those are another platform's. */
const Follow: React.FC<{ handle: string; reminders: number[]; t: number; sketch?: boolean }> = ({ handle, reminders, t, sketch }) => {
  const { fps } = useVideoConfig();
  const at = reminders.find((r) => t >= r - 0.1 && t < r + 4.3);
  const local = at === undefined ? -1 : t - at;
  const open = at === undefined ? 0 : Math.min(spring({ frame: Math.round(local * fps), fps, config: { damping: 200 }, durationInFrames: 10 }), interpolate(local, [3.7, 4.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <div style={{ position: "absolute", top: 226, right: 90, height: 84, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
      <div style={{ position: "absolute", right: 0, fontFamily: FONT.latin, fontWeight: sketch ? 700 : 600, fontSize: 30, color: sketch ? "#fff" : GOLD, opacity: (sketch ? 1 : 0.9) * (1 - open), textShadow: sketch ? ring(5) : SHADOW, whiteSpace: "nowrap" }}>
        {handle}
      </div>
      <div style={{ opacity: open, transform: `scale(${0.9 + 0.1 * open})`, transformOrigin: "100% 50%", display: "flex", alignItems: "center", gap: 18, padding: "8px 34px 10px", borderRadius: 999, border: `3px solid ${GOLD}`, background: "rgba(4,7,20,.6)", color: GOLD, whiteSpace: "nowrap" }}>
        <span dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontWeight: 700, fontSize: 46, lineHeight: 1.2 }}>تابعنا</span>
        <span style={{ fontFamily: FONT.latin, fontWeight: 600, fontSize: 34 }}>{handle}</span>
      </div>
    </div>
  );
};

export const FilmTall: React.FC<FilmProps> = ({ data, platform }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!data) throw new Error("no film data: calculateMetadata did not run");
  // A platform with no name of its own in `handles` fails the render rather than sign with the wrong account
  // (on TikTok, @quran_words_daily is someone else's: the du'a film went there so on 2026-11-16).
  const handle = platform ? data.handles?.[platform] : data.handle;
  if (!handle) throw new Error(`no handle for the platform « ${platform} » (content/publish.yaml, handles)`);
  const t = frame / fps;
  const runs: { name: string; from: number; shots: Shot[] }[] = [];
  for (const shot of data.shots) {
    const last = runs[runs.length - 1];
    if (last && last.name === shot.picture) last.shots.push(shot);
    else runs.push({ name: shot.picture, from: shot.start, shots: [shot] });
  }
  const FADE = CROSS;
  const current = [...data.segments].reverse().find((s) => t >= s.start - 0.3) ?? data.segments[0];
  const shot = [...data.shots].reverse().find((s) => t >= s.start) ?? data.shots[0];
  const chapter = [...data.chapters].reverse().find((c) => t >= c.start) ?? data.chapters[0];
  const chapterIn = interpolate(t - chapter.start, [0.2, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const final = data.segments[data.segments.length - 1];
  const ended = t > data.seconds - data.outro + 4.6;      // the last line stays with the page's name under it, then the picture alone
  // the texts where the short of this picture puts them (a series whose cards or track take part of the frame)
  const tallLayout = data.pictures[shot.picture]?.bare ? undefined : layoutOf(shot.picture);
  return (
    <AbsoluteFill style={{ background: "#04070f" }}>
      {runs.map((run, i) => {
        const first = i === 0;
        const start = first ? 0 : run.from - FADE / 2;
        const end = i + 1 < runs.length ? runs[i + 1].from + FADE : data.seconds;
        return (
          <Sequence key={i} from={Math.round(start * fps)} durationInFrames={Math.ceil((end - start) * fps)} layout="none">
            <StageTall picture={data.pictures[run.name]} name={run.name} shots={run.shots} from={start} fade={first ? 0 : FADE} segments={data.segments} />
          </Sequence>
        );
      })}
      {data.ambience ? <Html5Audio src={staticFile(data.ambience)} /> : null}
      {data.sfx ? <Html5Audio src={staticFile(data.sfx)} /> : null}
      {data.segments.map((seg, i) =>
        seg.file ? (
          <Sequence key={i} from={Math.round(seg.start * fps)} durationInFrames={Math.ceil(seg.seconds * fps) + 2} layout="none">
            <Html5Audio src={staticFile(seg.file)} />
          </Sequence>
        ) : null,
      )}
      {ended || current.kind === "pause" ? null : current.kind === "narration" ? (
        <NarrationText seg={{ ...current, scene: shot.scene, refs: SKETCHES.has(shot.picture) ? current.refs : undefined }} t={t} last={current === final} handle={handle} layout={tallLayout} low={!!tallLayout?.caption?.always} />
      ) : current.kind === "verse" ? (
        <VerseText seg={{ ...current, scene: shot.scene }} t={t} layout={tallLayout} />
      ) : (
        <ReadingText seg={{ ...current, scene: shot.scene }} t={t} layout={tallLayout} />
      )}
      {/* where we are in the story: the chapter, top left, facing the name of the page */}
      <div dir="rtl" lang="ar" style={SKETCHES.has(shot.picture)
        ? { position: "absolute", top: 244, left: 90, opacity: chapterIn * (ended ? 0 : 1), fontFamily: SKETCH_FACE, fontWeight: 900, fontSize: 34, color: "#fff", textShadow: ring(6) }
        : { position: "absolute", top: 240, left: 90, opacity: 0.86 * chapterIn * (ended ? 0 : 1), fontFamily: FONT.arabic, fontWeight: 700, fontSize: 36, color: GOLD, textShadow: SHADOW }}>
        {chapter.number ? `${chapter.number} · ` : ""}{chapter.title.ar}
      </div>
      {/* the reminder of the last line is the page's name under that line, as in a short */}
      <Follow handle={handle} reminders={data.subscribe.filter((r) => r < final.start)} t={t} sketch={SKETCHES.has(shot.picture)} />
    </AbsoluteFill>
  );
};
