// Trial shorts of 2026-11-11 (docs/retention.md, content/trial/*.yaml): the model proposed to the owner,
// to be judged on a video before anything is rebuilt. One continuous picture (a filmed sky or sea, the drawn
// silhouette of what the verse tells), the voice going on over it, each verse recited over the scene with
// its word lit as it is recited. Session only: its data and the filmed clip are prepared by
// tools/trial/prepare.py into public/trial/ (not in the repository).
import { Fragment } from "react";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, Easing, Html5Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadFonts } from "../fonts";
import { subtitleChunks } from "../templates/Subtitles";
import type { WordTiming } from "../types";
import { Caravan, Footprints, Gate, Lantern, Palm, Purse, Rain, Sermon, Stars, Track, trackAt } from "./Ayah";
import { DoorPlayed, PrayPlayed, RumorPlayed, type Played } from "./AyahPlayed";
import { BalconyPlayed, BedPlayed, BreathPlayed, CheatPlayed, CrowdPlayed, CupPlayed, DarkRoomPlayed, DayPlayed, ExamPlayed, FatherPlayed, JusticePlayed, LaterPlayed, MannerPlayed, MirrorPlayed, ModestPlayed, OfficePlayed, RichPlayed, SalaryPlayed, SharePlayed, StagePlayed, StudentPlayed, WallsPlayed, WorkPlayed, WorkshopPlayed } from "./Played";
import { Boat, Fleet } from "./Boat";
import { Call, Niche, Whale } from "./Dua";
import { House, Land } from "./Home";
import { Barrier, Chest, Cliffs, Dwellings } from "./Qarnayn";
import { Village, Wall } from "./Wall";
import { SIGNS_LAYOUTS, SIGNS_OVERLAYS, SIGNS_PICTURES } from "./Signs";
import { KALIMA_OVERLAYS, KALIMA_PICTURES } from "./Kalima";
import { COUNT_LAYOUTS, COUNT_OVERLAYS, COUNT_PICTURES } from "./Count";
import { FARQ_LAYOUTS, FARQ_OVERLAYS, FARQ_PICTURES } from "./Farq";
import { MAP_LAYOUTS, MAP_OVERLAYS, MAP_PICTURES } from "./WordMap";
import { SUAL_LAYOUTS, SUAL_OVERLAYS, SUAL_PICTURES } from "./Sual";
import { LENS_PICTURES } from "./Lens";
import { KAHF_PICTURES } from "./Kahf";
import { MARYAM_PICTURES } from "./Maryam";
import { QADAR_PICTURES } from "./Qadar";
import { HAYYIN_PICTURES } from "./Hayyin";
import { SAHIB_LAYOUTS, SAHIB_OVERLAYS, SAHIB_PICTURES } from "./Sahib";
import { DHIKR_LAYOUTS, DHIKR_PICTURES } from "./Dhikr";
import { QUIZ_LAYOUTS, QUIZ_OVERLAYS, QUIZ_PICTURES } from "./Quiz";
import { SAHW_LAYOUTS, SAHW_OVERLAYS, SAHW_PICTURES } from "./Sahw";
import { BONHOMME_LAYOUTS, BONHOMME_PICTURES } from "./Bonhomme";
import { HOOKS_LAYOUTS, HOOKS_PICTURES } from "./Hooks";
import { GHALAT_LAYOUTS, GHALAT_PICTURES } from "./Ghalat";
import { TAKHAYYAL_LAYOUTS, TAKHAYYAL_PICTURES } from "./Takhayyal";
import { AMTHAL_LAYOUTS, AMTHAL_NAMED, AMTHAL_PICTURES } from "./Amthal";
import { COACH_LAYOUTS, COACH_NAMED, COACH_PICTURES } from "./Coach";
import { COACHPAIR_LAYOUTS, COACHPAIR_NAMED, COACHPAIR_PICTURES } from "./CoachPair";
import { KHALQ_LAYOUTS, KHALQ_NAMED, KHALQ_PICTURES } from "./Khalq";
import { NAS_LAYOUTS, NAS_NAMED, NAS_PICTURES } from "./Nas";
import { RAMADAN_LAYOUTS, RAMADAN_NAMED, RAMADAN_PICTURES } from "./NasRamadan";
import { COACHPAGE_LAYOUTS, COACHPAGE_NAMED, COACHPAGE_PICTURES } from "./CoachPage";
import { YUSUF_LAYOUTS, YUSUF_NAMED, YUSUF_PICTURES } from "./Yusuf";

loadFonts();

/** An English text. Lora draws it; what Lora lacks is drawn with Amiri, which ships with the project too, never
 * by the machine's own font (« the Prophet ﷺ » came out as a pixel font in a session and as an empty box on a
 * GitHub runner, 2026-11-11). An Arabic sign is upright and a little larger. A dotted letter of a transliteration
 * (« al-Khiḍr », « Muḥammad ») is asked from Amiri first: Lora has no such letter and would draw its own « d »
 * and a loose dot, which lands under the next letter. tools/trial/rules.py refuses a sign neither font has. */
const ENGLISH = `${FONT.latin}, ${FONT.arabic}`;
const NOT_LORA = /([\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]+|[\u1E00-\u1E9F])/;
export const English: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(NOT_LORA).map((part, i) =>
      i % 2 === 0 ? part
        : part.charCodeAt(0) < 0x1e00 || part.charCodeAt(0) > 0x1e9f
          ? <span key={i} lang="ar" style={{ fontFamily: FONT.arabic, fontStyle: "normal", fontSize: "1.25em", lineHeight: 0 }}>{part}</span>
          : <span key={i} style={{ fontFamily: `${FONT.arabic}, ${FONT.latin}` }}>{part}</span>)}
  </>
);

type Phrase = { text: string; start: number };
type Line = { ar: string; en: string; phrases: Phrase[]; end: number };
/** `file` is null in a draft: the script and the scenes are looked at before any voice says them. */
/** `refs`: what the lines rest on (the report the narration tells in its own words, the tafsir its meaning comes
 * from): a reference written small while they are said, never read (tools/trial/sources.py, `references`). */
/** `on_card`: said while the hadith's card just before it stays on screen (« فاهمينها غلط », 2026-12-03): the card is
 * drawn, not the lines. */
/** `speaker`, `mouth`: a line said by a character in his own voice (`speakers` of the short's file, tools/trial/prepare.py):
 * who he is on the picture, and how open his mouth is on each frame of the segment (30 a second, 0 to 1). */
export type Narration = { kind: "narration"; scene: string; start: number; seconds: number; file: string | null; lines: Line[]; refs?: { ar: string; en: string }; silent?: boolean; on_card?: boolean;
  speaker?: string; mouth?: number[] };
/** `verses`: a passage (verses recited without a break, tools/trial/sources.py `passage`): where each verse starts
 * and ends among the words, and its translation. The pages turn between two verses. */
export type Verse = {
  kind: "verse"; scene: string; start: number; seconds: number; file: string;
  reference: string; text: string; en: string; words: WordTiming[]; credit: string;
  verses?: { en: string; fr?: string | null; first: number; last: number }[];
  /** The French translation (Hamidullah) and its translator, kept in the data; an English version (the TikTok channel)
   * writes only the Arabic and the English during a verse, its reference (`reference_en`) and credit on its last screen. */
  fr?: string | null; credit_fr?: string | null; reference_en?: string;
};
/** A hadith read by a real voice (the registry's recording); `file` is null in a draft when no reading is found yet.
 * `card`: a dhikr to read (adhkar to save): never read, no sound; `count` and `label` are our own words written with
 * it (« 3 مرات », « بعد المغرب »). */
export type Reading = {
  kind: "reading"; scene: string; start: number; seconds: number; file: string | null;
  reference: string; text: string; en: string; credit: string;
  card?: boolean; count?: string | null; label?: string | null;
  /** The reading phrase by phrase (the registry's `recording.phrases`; tools/trial/sources.py): the words of each phrase,
   * when the reader starts it, the words of the translation that say it. The picture plays each phrase as it is read. */
  phrases?: ReadingPhrase[];
};
export type ReadingPhrase = { start: number; text: string; en: string };
/** A moment with no text at all (« الصاحب ساحب »: a moment played without a word): only the picture and its sounds. */
export type Pause = { kind: "pause"; scene: string; start: number; seconds: number; file: null };
/** The word's screen before a short (`opening` of its file, owner's trial of 2026-11-29; tools/trial/prepare.py): a word
 * of a verse of the registry, large, the question under it, and the narrator asking it (`file`, from `voice_at`); the
 * voice never says the word. The short's own timeline comes after it. */
export type Opening = {
  kind: "opening"; scene: string; start: number; seconds: number; file: string | null;
  word: string; reference: string; question: { ar: string; en: string }; voice_at: number;
};
type Segment = Narration | Verse | Reading | Pause | Opening;
/** How the filmed clip sits in the frame: where it is cropped, how far down (or up) it is moved to leave the
 * text its place, how dark, the colour behind it, where its horizon is (the picture grows around it). */
/** `veil`: how much of the dark veil behind the text is laid over the top of the clip (1 when not said; less for a
 * picture in full daylight, whose sky must stay a day sky). `sharp`: no blur (a clay video is the picture itself, not a
 * background; tools/clay). */
export type Picture = { position?: string; shift?: number; brightness?: number; ground?: string; horizon?: number; rate?: number; veil?: number; sharp?: boolean };
export type TrialData = {
  trial: string; voice: string; voice_name: string; handle: string; handles?: Record<string, string>;
  /** The language said and written large, and the one of the subtitles: Egyptian Arabic and English unless the file
   * says otherwise (the TikTok channel, 2026-11-29: `en` and `fr`). The lines keep `ar` for what is said, `en` for
   * the subtitle. `drawing`: the short whose drawings, scenes and layout this one reuses (an English version). */
  lang?: string; sub_lang?: string; drawing?: string;
  clip: string; clip_seconds: number; picture?: Picture; seconds: number; segments: Segment[];
  /** The ambience under the narration, as long as the video and already silent under each verse (tools/trial/ambience.py). */
  ambience?: string;
  /** The sound effects (tools/trial/sfx.py): ticks, a knock, a breath of air, clicks; never under a verse. */
  sfx?: string;
  /** The 9:16 cover of the short: the scene it shows, its title in large, a tag above it. */
  /** `top`: where the tag and the title start (450): higher when a title in two lines would cover what is drawn. */
  cover?: { scene: string; title: string; tag: string; focus?: number; at?: number; top?: number } | null;
};
/** `platform`: where the page has another name (TikTok: content/publish.yaml, `handles`), the video is signed with it. */
/** `cast`: for a series drawn twice (content/trial/<series>.yaml, `casts`), which drawing: `pov` or `figure`. */
/** `version`: "cut", the short version for Facebook and Instagram (`prepare.py --cut`: <trial>-<voice>-cut.json). */
export type TrialProps = { trial: string; voice: string; platform?: string; cast?: string; version?: string; data: TrialData | null };

export const TRIAL_FPS = 30;
export const trialMetadata: CalculateMetadataFunction<TrialProps> = async ({ props, abortSignal }) => {
  const file = `${props.trial}-${props.voice}${props.version ? `-${props.version}` : ""}.json`;
  const res = await fetch(staticFile(`trial/${file}`), { signal: abortSignal });
  if (!res.ok) throw new Error(`public/trial/${file} is missing: run tools/trial/prepare.py${props.version === "cut" ? " --cut" : ""}`);
  const data = (await res.json()) as TrialData;
  return { durationInFrames: Math.ceil(data.seconds * TRIAL_FPS), props: { ...props, data } };
};

export const W = 1080;
export const H = 1920;
export const GOLD = "#ffcf6a";
export const SHADOW = "0 2px 24px rgba(4,7,20,.9), 0 0 60px rgba(4,7,20,.7)";
const FADE = 0.6;
/** Most words of a verse on screen at once: a long verse is shown page by page, as it is recited. */
const VERSE_PAGE = 14;

/** The filmed clip, played a little slower than life and looped with a cross-fade. */
export const Clip: React.FC<{ src: string; clipSeconds: number; picture: Picture }> = ({ src, clipSeconds, picture }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const rate = picture.rate ?? 0.85;
  const shift = picture.shift ?? 0;
  const length = Math.floor((clipSeconds / rate) * fps) - 3;
  const cross = fps;
  const step = length - cross;
  const copies = Math.ceil(durationInFrames / step);
  // A clip moved down leaves its top edge in the frame (moved up: its bottom edge): it fades into the ground colour.
  const mask = shift > 0 ? "linear-gradient(180deg, transparent 0, #000 260px)" : shift < 0 ? "linear-gradient(0deg, transparent 0, #000 200px)" : undefined;
  return (
    <AbsoluteFill style={{ transform: `translateY(${shift}px)`, maskImage: mask, WebkitMaskImage: mask }}>
      {Array.from({ length: copies }, (_, i) => (
        <Sequence key={i} from={i * step} durationInFrames={length} layout="none">
          <OffthreadVideo
            muted
            src={staticFile(src)}
            playbackRate={rate}
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: picture.position ?? "50% 50%",
              filter: `${picture.sharp ? "" : "blur(1.5px) "}brightness(${picture.brightness ?? 0.8}) saturate(1.1)`,
              opacity: i === 0 ? 1 : interpolate(frame - i * step, [0, cross], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** How much a verse is being recited at time t, 0 to 1: a sketch darkens under its text (its sets are bright, nothing
 * veils them otherwise), from the cut that brings the verse's scene until the voice comes back. */
export const reciting = (segments: { kind: string; start: number; seconds: number; card?: boolean }[], t: number, cards = false) => {
  // `cards`: a hadith's card too (a sketch's bright set under its white text: « فيه ناس كده », the card told by the narrator)
  const verse = segments.find((s) => (s.kind === "verse" || (cards && s.kind === "reading" && s.card)) && t >= s.start - 0.45 && t < s.start + s.seconds + 0.6);
  if (!verse) return 0;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  return Math.min(interpolate(t, [verse.start - 0.45, verse.start - 0.2], [0, 1], clamp), interpolate(t, [verse.start + verse.seconds, verse.start + verse.seconds + 0.6], [1, 0], clamp));
};

/** How much of a scene shows at time t: scenes follow one another with a cross-fade. */
export const sceneOpacity = (segments: { scene: string; start: number }[], id: string, t: number) => {
  let shown = 0;
  let current: string | null = null;
  for (const seg of segments) {
    if (seg.scene === current) continue;
    const at = current === null ? -1 : seg.start - 0.2;
    const p = interpolate(t, [at - FADE / 2, at + FADE / 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    shown = seg.scene === id ? Math.max(shown, p) : shown * (1 - p);
    current = seg.scene;
  }
  return shown;
};

/** What a short draws over its clip. `show(id)`: how much of that scene is there now; `since(id)`: when it first came. */
/** `phrase(id, n)`: when the n-th phrase (counted over its lines) of the first narration on the scene `id` is said, in
 * seconds; a drawing that does not get it (a cover, the film) falls back on its own times. */
/** `lang`: the language of the short (`ar`; `en`, an English version of the TikTok channel): a drawing that writes words
 * of its own (the badge of a series, the labels of a timeline) leaves them out of a version in another language. */
export type Drawn = React.FC<{ t: number; show: (id: string) => number; since: (id: string) => number; horizon: number; phrase?: (id: string, n: number) => number; cast?: string; lang?: string;
  /** When the voice begins the n-th phrase said on a scene, over every narration of that scene (`phrase` knows the first
   * narration only): the sketches time a gag on it. */
  said?: (id: string, n: number) => number;
  /** `reciting` now: a verse is being recited (a sketch veils itself under it). */
  recited?: number;
  /** A cover that keeps what the scene writes itself (a sketch's drawn title): the cover of its short, not a panel. */
  titled?: boolean;
  /** The short itself, not a film that plays its scenes again: what only a short's first frame needs (« مثل ضربه النبي ﷺ »
   * of the parables, written while the voice says the fact; their film says it in its first line). */
  alone?: boolean;
  /** How open the mouth of the character `who` is now, 0 to 1 (0: he says nothing): the level of his own voice, in a
   * short with `speakers` (« فيه ناس كده »). */
  talking?: (who: string) => number }>;

/** The boat (18:71, 18:79): `holed` close, `fleet` the king's ships behind it, `sail` going on its way, `sea` the sea alone;
 * `bird`: the sparrow of the hadith on its edge, before anything was torn (a scene of the film, shown by its vertical version). */
const BoatPicture: Drawn = ({ t, show, since, horizon }) => (
  <>
    <g opacity={show("fleet")}>
      <Fleet horizon={horizon} t={t} />
      <Boat id="b-fleet" x={370} y={1235} scale={0.56} t={t} holed splash={false} plank={false} />
    </g>
    <g opacity={show("holed")}>
      <Boat id="b-holed" x={500} y={1185} scale={0.72} t={t} holed splash />
    </g>
    <g opacity={show("bird")}>
      <Boat id="b-bird" x={500} y={1185} scale={0.72} t={t} holed={false} splash={false} plank={false} bird />
    </g>
    <g opacity={show("sail")}>
      <Boat id="b-sail" x={560 - 4 * Math.max(0, t - since("sail"))} y={1170} scale={0.66} t={t} holed splash={false} plank={false} />
    </g>
  </>
);

/** The boy (18:74, 18:80-81): nobody is drawn. `home`: the parents' house under the moon, one window lit;
 * `given`: a second light (18:81, what they are given in his place); `far`: the house from afar; `sky`: the land alone. */
const HomePicture: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="l-home" horizon={horizon} rim="#9fb6e6" path />
    <g opacity={show("home")}>
      <House id="h-home" x={340} y={horizon + 34} scale={1} t={t} lights={1} />
    </g>
    <g opacity={show("given")}>
      <House id="h-given" x={340} y={horizon + 34} scale={1} t={t} lights={2} />
    </g>
    <g opacity={show("far")}>
      <House id="h-far" x={300} y={horizon + 22} scale={0.52} t={t} lights={2} />
    </g>
  </>
);

/** The wall (18:77, 18:82): `leaning` in a town with no light at its windows; `raised`; `treasure`: the
 * glow of what lies under it; `far`: the wall from afar, the glow still there; `land`: the land alone. */
const WallPicture: Drawn = ({ t, show, horizon }) => (
  <>
    <g opacity={Math.max(show("leaning"), show("raised"), show("treasure"))}>
      <Village horizon={horizon} />
    </g>
    <Land id="l-wall" horizon={horizon + 16} rim="#ffbe7a" />
    <g opacity={show("leaning")}>
      <Wall id="w-leaning" x={600} y={horizon + 40} scale={1} t={t} leaning />
    </g>
    <g opacity={show("raised")}>
      <Wall id="w-raised" x={600} y={horizon + 40} scale={1} t={t} />
    </g>
    <g opacity={show("treasure")}>
      <Wall id="w-treasure" x={600} y={horizon + 40} scale={1} t={t} treasure />
    </g>
    <g opacity={show("far")}>
      <Wall id="w-far" x={560} y={horizon + 34} scale={0.5} t={t} treasure />
    </g>
  </>
);

/** The du'a, first call (21:83-84): a house alone at dawn. `dark`: no light at its windows; `call`: one window lit;
 * `lit`: every window lit, and another house beside it (his family, and as many again); `land`: the land alone. */
const AskedPicture: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="l-asked" horizon={horizon} rim="#ffc98a" />
    <g opacity={show("lit")}>
      <House id="a-more" x={900} y={horizon + 4} scale={0.5} t={t + 3} lights={2} rim="#ffc98a" />
    </g>
    <g opacity={show("dark")}>
      <House id="a-dark" x={470} y={horizon + 34} scale={1} t={t} lights={0} rim="#ffc98a" />
    </g>
    <g opacity={show("call")}>
      <House id="a-call" x={470} y={horizon + 34} scale={1} t={t} lights={1} rim="#ffc98a" />
    </g>
    <g opacity={show("lit")}>
      <House id="a-lit" x={470} y={horizon + 34} scale={1} t={t} lights={2} rim="#ffc98a" />
    </g>
  </>
);

/** The du'a, second call (21:87-88, 37:143-144): the sea, and nobody. `deep`: the dark closes on the tail of the
 * great fish going down; `light`: a light under the water, where the call comes from; `shore`, `sea`: the sea alone. */
const WrittenPicture: Drawn = ({ t, show, since, horizon }) => {
  const dark = Math.max(show("deep"), show("light"));
  return (
    <>
      <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#02030a" opacity={0.42 * dark} />
      <g opacity={show("light")}>
        <Call id="w-call" x={560} y={horizon + 170} t={t} />
      </g>
      <g opacity={show("deep")}>
        <Whale id="w-deep" x={560} y={horizon + 150} scale={1.5} t={t} sink={Math.min(1, Math.max(0, (t - since("deep") - 9) / 14))} />
      </g>
    </>
  );
};

/** The du'a, third call (19:4, 21:89-90): the place where he prays, under the stars. `niche`: its lamp; `two`: a
 * second light beside it (what he is given); `far`: the same from afar; `sky`: the land alone. */
const WaitedPicture: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="l-waited" horizon={horizon} rim="#9fb6e6" path />
    <g opacity={show("niche")}>
      <Niche id="n-niche" x={340} y={horizon + 34} scale={1} t={t} lights={1} />
    </g>
    <g opacity={show("two")}>
      <Niche id="n-two" x={340} y={horizon + 34} scale={1} t={t} lights={2} />
    </g>
    <g opacity={show("far")}>
      <Niche id="n-far" x={300} y={horizon + 22} scale={0.52} t={t} lights={2} />
    </g>
  </>
);

const both = (a: number, b: number) => Math.min(1, a + b);

/** Dhul-Qarnayn, the west (18:86-88): a people is its dwellings by the water where the sun goes down. `sun`,
 * `choice`: dark, their fate not yet said; `just`: lit, each one treated as he deserves; `land`: the lake alone. */
const WestPicture: Drawn = ({ t, show, horizon }) => (
  <>
    <Land id="l-west" horizon={horizon} rim="#ffc98a" />
    <g opacity={both(show("sun"), show("choice"))}>
      <Dwellings id="d-dark" x={470} y={horizon + 36} scale={1.02} t={t} lit={0} />
    </g>
    <g opacity={show("just")}>
      <Dwellings id="d-just" x={470} y={horizon + 36} scale={1.02} t={t} lit={5} />
    </g>
  </>
);

/** Dhul-Qarnayn, the tribute refused (18:93-95): the filmed gorge is the pass between the two mountains. `pass`:
 * the dwellings of the people at its foot; `offer`: the chest they offer, open; `refused`: the chest closed and
 * left aside, the first blocks of iron laid by their hands; `land`: the gorge alone. */
const TributePicture: Drawn = ({ t, show, since, horizon }) => (
  <>
    <Land id="l-tribute" horizon={horizon} rim="#cfd8e6" />
    <g opacity={Math.min(1, show("pass") + show("offer") + show("refused"))}>
      <Dwellings id="d-pass" x={270} y={horizon + 30} scale={0.6} t={t} lit={2} rim="#cfd8e6" />
    </g>
    <g opacity={show("offer")}>
      <Chest id="c-offer" x={610} y={horizon + 150} scale={1.3} t={t} open />
    </g>
    <g opacity={show("refused")}>
      <Chest id="c-left" x={610} y={horizon + 150} scale={1.3} t={t} open={false} />
      <Barrier id="b-first" x={900} y={horizon + 70} span={270} full={216} level={Math.min(1, Math.max(0, (t - since("refused") - 1.5) / 9))} heat={0} copper={0} t={t} rim="#cfd8e6" />
    </g>
  </>
);

/** Dhul-Qarnayn, the barrier (18:96-98): two walls of rock, and what is built between them. `blocks`: the courses
 * of iron going up; `fire`: the fire blown, the copper run into the joints; `done`, `land`: the barrier standing. */
const BarrierPicture: Drawn = ({ t, show, since, horizon }) => {
  const ground = horizon + 46;
  // The walls stand lower than the text and leave the filmed mist above them; the barrier is laid from one to
  // the other (the rock covers its ends) up to their shoulders; the fire lights the faces that look into the pass.
  const wall = { x: 540, y: ground, span: 640, full: 540, t, rim: "#b9c6e6" };
  const fire = show("fire") * Math.min(1, Math.max(0, t - since("fire")) / 3);
  const rock = <Cliffs id="k-barrier" horizon={horizon} middle={540} gap={400} height={600} rim="#b9c6e6" glow={fire} />;
  return (
    <>
      <g opacity={show("blocks")}>
        <Barrier id="b-rise" {...wall} level={Math.min(1, 0.3 + Math.max(0, t - since("blocks")) / 14)} heat={0} copper={0} />
      </g>
      <g opacity={show("fire")}>
        <Barrier id="b-fire" {...wall} level={1} heat={Math.min(1, Math.max(0, t - since("fire")) / 3)} copper={Math.min(1, Math.max(0, t - since("fire") - 7) / 9)} />
      </g>
      <g opacity={both(show("done"), show("land"))}>
        <Barrier id="b-done" {...wall} level={1} heat={0} copper={1} />
      </g>
      {rock}
      <Land id="l-barrier" horizon={horizon + 30} rim="#b9c6e6" />
    </>
  );
};

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A life example played on a drawn set of its own (AyahPlayed.tsx), over the landscape while its scene is shown. */
const played = (Set: Played, id: string, t: number, show: (id: string) => number, since: (id: string) => number, phrase?: (id: string, n: number) => number) => {
  const o = show(id);
  if (o <= 0.001) return null;
  const from = since(id);
  return <g opacity={o}><Set u={t - from} t={t} at={(n) => (phrase ? phrase(id, n) : from + 2 + 1.5 * n) - from} /></g>;
};

/** « آية وحكايتها », the caravan (62:11), at midday (the Friday prayer): where the sermon is given, in full daylight
 * (`sermon`: palm trunks, a roof of leaves, the steps of a minbar); the loaded camels come in while the verse is
 * recited and tracks leave the shade for them (`caravan`, `twelve`); any other scene (`phone`): the desert alone, the
 * viewer's own day. Nobody is drawn, and nothing counts those who left: the report gives only the twelve who stayed. */
const CaravanPicture: Drawn = ({ t, show, since, horizon }) => {
  const came = Math.max(show("caravan"), show("twelve"));
  const there = Math.max(show("sermon"), came);
  const sinceCaravan = t - since("caravan");
  const enter = interpolate(sinceCaravan, [0, 7], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const left = interpolate(sinceCaravan, [3, 17], [0, 1], CLAMP);
  const y = horizon + 30;
  return (
    <>
      <g opacity={there}>
        <Land id="l-caravan" horizon={horizon} rim="#fff0d2" top="#a48a5e" />
        <g opacity={came}>
          <Footprints shown={left} trails={[
            { from: [520, y + 22], to: [150, y + 58], bend: 10 }, { from: [640, y + 30], to: [250, y + 84], bend: 14 },
            { from: [760, y + 24], to: [60, y + 96], bend: 20 }, { from: [860, y + 36], to: [330, y + 112], bend: 12 },
            { from: [960, y + 28], to: [180, y + 128], bend: 22 }, { from: [580, y + 44], to: [20, y + 74], bend: 8 },
          ]} />
        </g>
        <Sermon id="s-caravan" x={452} y={y} scale={0.98} rim="#fff0d2" />
      </g>
      <g opacity={came}>
        <Caravan id="c-caravan" x={470 - 560 * (1 - enter)} y={y} scale={0.7} t={t} count={3} right rim="#fff0d2" />
      </g>
    </>
  );
};

/** « آية وحكايتها », Ad-Duha (93:1-8): a still night over a dark house (`night`: a veil and its stars); the veil
 * lifts and the filmed dawn is there (`dawn`); then three lights, one for each thing the surah recalls, each when
 * its verse is recited (`day`: the house lit, a shelter; a lantern, a guidance; a palm heavy with dates, a
 * provision). They stay lit when the night comes back. */
const DuhaPicture: Drawn = ({ t, show, since, horizon, phrase }) => {
  const night = show("night");
  const day = t - since("day");
  const lit = (at: number) => interpolate(day, [at, at + 1.4], [0, 1], CLAMP);
  return (
    <>
      <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="#03050f" opacity={0.6 * night} />
      <Stars t={t} night={night} />
      <Land id="l-duha" horizon={horizon} rim="#ffb9a0" />
      <g opacity={1 - lit(0)}>
        <House id="d-dark" x={250} y={horizon + 40} scale={0.78} t={t} lights={0} rim="#ffb9a0" />
      </g>
      <g opacity={lit(0)}>
        <House id="d-lit" x={250} y={horizon + 40} scale={0.78} t={t} lights={1} rim="#ffb9a0" />
      </g>
      <Lantern id="d-lantern" x={590} y={horizon + 28} scale={0.95} t={t} lit={lit(4.2)} rim="#ffb9a0" />
      <Palm id="d-palm" x={880} y={horizon + 16} scale={0.95} t={t} fruit={lit(9.16)} rim="#ffb9a0" />
      {played(PrayPlayed, "pray", t, show, since, phrase)}
    </>
  );
};

/** « آية وحكايتها », Az-Zumar 39:53: a road in the dark, a gate at its end, closed (`road`); the rain comes
 * (`rain`, while the verse is recited and its meaning said); the gate opens and its light pours down the road
 * (`gate`). Nobody on the road: the viewer is the one who comes back. */
const HopePicture: Drawn = ({ t, show, since, horizon, phrase }) => (
  <>
    <Land id="l-hope" horizon={horizon} rim="#9fb6e6" path />
    <Gate id="g-hope" x={490} y={horizon + 24} scale={0.92} t={t} open={show("gate")} />
    <g opacity={show("rain")}>
      <Rain t={t} />
    </g>
    {played(DoorPlayed, "door", t, show, since, phrase)}
  </>
);

/** « آية وحكايتها », An-Nur 24:22, under a filmed moon: two houses and the track between their doors. `cut`: the
 * purse stays at the door of the first, the track is broken in its middle, the second house dark (the oath); `back`:
 * the track closes, the purse goes along it, and the window of the second house lights when it arrives (the
 * answer); `whole`: the track whole, the purse at the second door, both lit. Nobody is drawn: the houses are kin. */
const ForgivePicture: Drawn = ({ t, show, since, horizon, phrase }) => {
  const rim = "#c9d4ee";
  const from: [number, number] = [276, horizon + 46];
  const c1: [number, number] = [380, horizon + 168];
  const c2: [number, number] = [700, horizon + 172];
  const to: [number, number] = [800, horizon + 66];
  const sinceBack = t - since("back");
  // each state of the drawing, and the scenes' weights: a crossfade between two scenes slides from one to the other
  const states = [
    { w: show("back"), gap: interpolate(sinceBack, [0.4, 2.4], [1, 0], CLAMP), u: interpolate(sinceBack, [2.4, 7.4], [0.06, 0.94], { ...CLAMP, easing: Easing.inOut(Easing.cubic) }), lit: interpolate(sinceBack, [7.2, 8.4], [0, 1], CLAMP) },
    { w: show("whole"), gap: 0, u: 0.94, lit: 1 },
  ];
  const weight = states.reduce((s, x) => s + x.w, 0);
  const cut = Math.max(0, 1 - weight);
  const mix = (k: "gap" | "u" | "lit", rest: number) => (states.reduce((s, x) => s + x.w * x[k], 0) + cut * rest) / (weight + cut);
  const gap = mix("gap", 1);
  const u = mix("u", 0.06);
  const lit = mix("lit", 0);
  const [px, py] = trackAt(from, c1, c2, to, u);
  return (
    <>
      <Land id="l-forgive" horizon={horizon} rim={rim} />
      <House id="f-near" x={300} y={horizon + 40} scale={0.85} t={t} lights={1} rim={rim} />
      <g opacity={1 - lit}>
        <House id="f-far-dark" x={820} y={horizon + 60} scale={0.7} t={t} lights={0} rim={rim} />
      </g>
      <g opacity={lit}>
        <House id="f-far-lit" x={820} y={horizon + 60} scale={0.7} t={t} lights={1} rim={rim} />
      </g>
      <Track from={from} c1={c1} c2={c2} to={to} gap={gap} rim={rim} />
      <Purse id="f-purse" x={px} y={py + 10} scale={1.05} t={t} />
      {played(RumorPlayed, "rumor", t, show, since, phrase)}
    </>
  );
};

export const PICTURES: Record<string, Drawn> = {
  boat: BoatPicture, boy: HomePicture, wall: WallPicture,
  asked: AskedPicture, written: WrittenPicture, waited: WaitedPicture,
  west: WestPicture, tribute: TributePicture, barrier: BarrierPicture,
  caravan: CaravanPicture, duha: DuhaPicture, hope: HopePicture, forgive: ForgivePicture,
  ...SIGNS_PICTURES,
  ...KALIMA_PICTURES,
  ...COUNT_PICTURES,
  ...FARQ_PICTURES,
  ...MAP_PICTURES,
  ...SUAL_PICTURES,
  ...LENS_PICTURES,
  ...KAHF_PICTURES,
  ...MARYAM_PICTURES,
  ...QADAR_PICTURES,
  ...HAYYIN_PICTURES,
  ...DHIKR_PICTURES,
  ...QUIZ_PICTURES,
  ...SAHW_PICTURES, ...BONHOMME_PICTURES, ...HOOKS_PICTURES, ...GHALAT_PICTURES, ...TAKHAYYAL_PICTURES, ...AMTHAL_PICTURES, ...YUSUF_PICTURES, ...NAS_PICTURES, ...KHALQ_PICTURES, ...COACH_PICTURES, ...COACHPAIR_PICTURES, ...RAMADAN_PICTURES, ...COACHPAGE_PICTURES,
  ...SAHIB_PICTURES,
};

/** Scenes played by stick figures over a short's own picture (the audit of 2026-11-20, docs/scripts/audit-apres-verset.md:
 * « sur toute la vidéo, si on peut jouer une scène, on la joue »). Each entry is drawn while its `scene` is shown; with
 * `from`, only from the phrase `from` of the first narration on that scene to the end of that narration: an « annonce »,
 * a few seconds of the played scene on the opening line that speaks to the viewer, the story's picture before it. */
export type PlayedAt = { scene: string; set: Played; variant?: string; from?: number; to?: number; card?: boolean };
export const PLAYED: Record<string, PlayedAt[]> = {
  caravan: [{ scene: "work", set: WorkPlayed }],
  west: [{ scene: "sun", set: OfficePlayed, variant: "tease", from: 5, card: true }, { scene: "office-us", set: OfficePlayed, variant: "us" }, { scene: "office", set: OfficePlayed, variant: "ex" }],
  tribute: [{ scene: "pass", set: WorkshopPlayed, variant: "tease", from: 7, card: true }, { scene: "workshop-us", set: WorkshopPlayed, variant: "us" }, { scene: "workshop", set: WorkshopPlayed, variant: "ex" }],
  barrier: [{ scene: "blocks", set: StagePlayed, variant: "tease", from: 7, card: true }, { scene: "stage-us", set: StagePlayed, variant: "us" }, { scene: "stage", set: StagePlayed, variant: "ex" }],
  duha: [{ scene: "night", set: PrayPlayed, variant: "tease", from: 8, card: true }, { scene: "pray-us", set: PrayPlayed, variant: "us" }, { scene: "pray-count", set: PrayPlayed, variant: "count" }],
  hope: [{ scene: "road", set: DoorPlayed, variant: "tease", from: 8, card: true }],
  forgive: [{ scene: "cut", set: RumorPlayed, variant: "tease", from: 8, card: true }],
  universe: [{ scene: "walls", set: WallsPlayed }],
  refuge: [{ scene: "leave", set: CheatPlayed, variant: "tease", from: 6, card: true }, { scene: "cheat", set: CheatPlayed, variant: "ex" }, { scene: "dawn", set: CheatPlayed, variant: "dua", from: 0, to: 4 }],
  sunpath: [{ scene: "rise", set: BalconyPlayed, variant: "tease", from: 5, card: true }, { scene: "balcony", set: BalconyPlayed, variant: "ex" }],
  awake: [{ scene: "years", set: BedPlayed, variant: "tease", from: 5, card: true }, { scene: "bed", set: BedPlayed, variant: "ex" }],
  sky: [{ scene: "open", set: BreathPlayed, from: 5, to: 6 }],
  kanud: [{ scene: "word", set: DayPlayed, variant: "tease", from: 1, to: 3, card: true }, { scene: "ledger", set: DayPlayed, variant: "ledger" }, { scene: "day", set: DayPlayed, variant: "day" }, { scene: "count", set: DayPlayed, variant: "count" }],
  stone: [{ scene: "cup", set: CupPlayed }],
  haluu: [{ scene: "salary", set: SalaryPlayed, variant: "salary" }, { scene: "cure", set: SalaryPlayed, variant: "cure" }],
  womb: [{ scene: "mirror", set: MirrorPlayed, from: 0, to: 3 }],
  qalb: [{ scene: "crowd", set: CrowdPlayed }],
  nur: [{ scene: "darkroom", set: DarkRoomPlayed }],
  sadr: [{ scene: "exam", set: ExamPlayed }],
  rizq: [{ scene: "father", set: FatherPlayed, variant: "ex" }, { scene: "again", set: FatherPlayed, variant: "calm", from: 0, to: 2 }],
  days: [{ scene: "whole", set: SharePlayed, from: 2, to: 5 }],
  dank: [{ scene: "ask", set: RichPlayed, variant: "ask" }, { scene: "inside", set: RichPlayed, variant: "inside" }, { scene: "example", set: RichPlayed, variant: "ex" }],
  tayyiba: [{ scene: "ask", set: ModestPlayed, variant: "ask" }, { scene: "inside", set: ModestPlayed, variant: "inside" }, { scene: "example", set: StudentPlayed }],
  ghafur: [{ scene: "ask", set: LaterPlayed, variant: "ask" }, { scene: "example", set: LaterPlayed, variant: "ex" }],
  adab: [{ scene: "lamp", set: MannerPlayed }],
  qist: [{ scene: "scales", set: JusticePlayed }],
};

export const PlayedLayer: React.FC<{ p: PlayedAt; t: number; segments: Segment[]; show: (id: string) => number; since: (id: string) => number; phrase: (id: string, n: number) => number; lang?: string }> = ({ p, t, segments, show, since, phrase, lang = "ar" }) => {
  let o: number;
  let origin: number;
  if (p.from !== undefined) {
    const seg = segments.find((s) => s.scene === p.scene && s.kind === "narration");
    if (!seg) return null;
    origin = phrase(p.scene, p.from);
    const end = p.to !== undefined ? phrase(p.scene, p.to) - 0.2 : seg.start + seg.seconds;
    o = interpolate(t, [origin - 0.3, origin, end, end + 0.35], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  } else {
    o = show(p.scene);
    origin = since(p.scene);
  }
  if (o <= 0.001) return null;
  const Set = p.set;
  const drawn = <Set u={t - origin} t={t} at={(n) => phrase(p.scene, n) - origin} variant={p.variant} lang={lang} />;
  if (!p.card) return <g opacity={o}>{drawn}</g>;
  // An annonce plays in a card under the opening's large text (which ends near 790) and above the translation (1490):
  // the part of the set where its figures stand (x 40 to 1040, y 690 to 1357), at nine tenths, framed in gold.
  const id = `card-${p.scene}-${p.variant ?? ""}`;
  return (
    <g opacity={o}>
      <rect x={82} y={824} width={916} height={616} rx={38} fill="#000" opacity={0.35} />
      <clipPath id={id}><rect x={90} y={830} width={900} height={600} rx={32} /></clipPath>
      <g clipPath={`url(#${id})`}><g transform="translate(90 830) scale(0.9) translate(-40 -690)">{drawn}</g></g>
      <rect x={90} y={830} width={900} height={600} rx={32} fill="none" stroke={GOLD} strokeWidth={6} />
    </g>
  );
};

/** What a short draws above its veil, under its texts, outside the slowly growing picture: a timeline, a badge,
 * anything that must not move. None by default; a short registers its own here. */
export const OVERLAYS: Record<string, Drawn> = { ...SIGNS_OVERLAYS, ...KALIMA_OVERLAYS, ...COUNT_OVERLAYS, ...FARQ_OVERLAYS, ...MAP_OVERLAYS, ...SUAL_OVERLAYS, ...QUIZ_OVERLAYS, ...SAHW_OVERLAYS, ...SAHIB_OVERLAYS };

/** The name of the series, or of the film a short comes from, and the number of the short in a ring, top left, still, as
 * every series drawn with its own badge (« سؤال صعب », « كلمة من القرآن »…). The owner, 2026-11-21: « il manque parfois le nom
 * de la série, même sur certaines vidéos que j'ai validées », then « partout où il manque » (question à choix): the shorts
 * that had none. */
export const NAMED: Record<string, [string, string]> = {
  caravan: ["آية وحكايتها", "1"], duha: ["آية وحكايتها", "2"], hope: ["آية وحكايتها", "3"], forgive: ["آية وحكايتها", "4"],
  blackout: ["بص تاني", "1"], drought: ["بص تاني", "2"], scroll: ["بص تاني", "3"],
  sahun: ["إزاي أعملها؟", "1"], khams: ["إزاي أعملها؟", "2"], nasit: ["إزاي أعملها؟", "3"], shakk: ["إزاي أعملها؟", "4"],
  west: ["ذو القرنين", "1"], tribute: ["ذو القرنين", "2"], barrier: ["ذو القرنين", "3"],
  refuge: ["أصحاب الكهف", "1"], sunpath: ["أصحاب الكهف", "2"], awake: ["أصحاب الكهف", "3"],
  amal: ["مخيّر ولا مسيّر؟", "1"], shaa: ["مخيّر ولا مسيّر؟", "2"], law: ["مخيّر ولا مسيّر؟", "3"],
  // out of the reserve for the calendar of 2026-11-21 (its film on 14 December): the same badge
  ghiba: ["وتحسبونه هيّنًا", "1"], namima: ["وتحسبونه هيّنًا", "2"], riya: ["وتحسبونه هيّنًا", "3"],
  // « بس ربنا قال », the stickman of Instagram (the owner, 2026-11-30: « n'oublie pas d'ajouter le nom de la série »)
  // numbered in the order they go out (the owner, 2026-12-02): the hook pilot's four come out 8-12 December, between
  // the first (6 December) and the others (13, 20, 27 December)
  fursa: ["بس ربنا قال", "1"], daqat: ["بس ربنا قال", "6"], qalaq: ["بس ربنا قال", "7"], saay: ["بس ربنا قال", "8"],
  // « تخيّل لو… », the sketches (2026-12-03)
  tharwa: ["تخيّل لو…", "1"], daawa: ["تخيّل لو…", "2"], sarmad: ["تخيّل لو…", "3"],
  // the hook pilot (docs/scripts/accroches.md, 2026-12-02): two names, the owner's choice of the same day: the four with a
  // verse go on « بس ربنا قال » (2 to 5), the two with a hadith alone get their own (« mais Allah a dit » would not be true there)
  ghina: ["بس ربنا قال", "2"], kabad: ["بس ربنا قال", "3"], huzn: ["بس ربنا قال", "4"], tabayyun: ["بس ربنا قال", "5"],
  juhr: ["والنبي ﷺ علّمنا", "1"], istikhara: ["والنبي ﷺ علّمنا", "2"],
  // « واضرب لهم مثلًا », the parables played (2026-12-03)
  ...AMTHAL_NAMED, ...NAS_NAMED, ...KHALQ_NAMED, ...COACH_NAMED, ...COACHPAIR_NAMED, ...RAMADAN_NAMED, ...COACHPAGE_NAMED,
  ...YUSUF_NAMED,
};

export const SeriesBadge: React.FC<{ name: string; n: string; sketch?: boolean }> = ({ name, n, sketch }) => sketch ? (
  // over a bright sketch: white heavy letters with a dark outline, the number in a yellow disc
  <g fontFamily={`${FONT.sketch}, ${FONT.arabic}`} fontWeight={900}>
    <circle cx={116} cy={268} r={26} fill="#ffd81f" stroke="#15161c" strokeWidth={6} />
    <text x={116} y={280} textAnchor="middle" fontSize={32} fill="#15161c">{n}</text>
    <text x={158} y={281} textAnchor="end" fontSize={36} fill="#fff" stroke="#15161c" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke" style={{ direction: "rtl" }}>{name}</text>
  </g>
) : (
  <g>
    <circle cx={114} cy={268} r={24} fill="none" stroke={GOLD} strokeWidth={2.5} />
    <text x={114} y={281} textAnchor="middle" fontFamily={FONT.arabic} fontWeight={700} fontSize={30} fill={GOLD}>{n}</text>
    <text x={152} y={280} fontFamily={FONT.arabic} fontWeight={700} fontSize={34} fill={GOLD} style={{ filter: "drop-shadow(0 2px 10px rgba(4,7,20,.9))" }}>{name}</text>
  </g>
);

const hasLetter = (token: string) => /\p{L}/u.test(token);
export const fit = (base: number, text: string, comfortable: number) => Math.round(base * Math.min(1, Math.sqrt(comfortable / Math.max(1, text.length))));

/** Where the texts sit in the frame: the column of the Arabic text (the whole width of a short, the side of
 * the frame the picture leaves free in the 16:9 film), the translation under the picture, the credit. */
export type Layout = {
  width: number; left: number; right: number;
  /** A narration line: its top, its largest size, the most height it may take. */
  top: number; size: number; height: number;
  /** An English version's last screen (the line, its French, the page's name, the credits), where it starts when it is
   * taller than the line's space: centred there, it went up over the page's name (« سؤال صعب », the stick figures). */
  finale?: number;
  /** A verse: the top of its reference, its largest size, the length it is comfortable at that size. */
  verseTop: number; verseSize: number; verseComfortable: number;
  /** From the top of the reference to the top of the verse (50 when not said). Amiri Quran draws a pause sign
   * (ۚ ۖ ۗ) high above its line: on the first line, 50 px puts it in the reference (masaa, 2:286, 2026-11-18). */
  verseGap?: number;
  /** The translation: `rows`, the most rows it may take before the bottom of the frame (it is written smaller to fit). */
  sub: { top: number; left: number; right: number; size: number; rows?: number };
  credit: { top: number; size: number };
  /** The length a hadith's text is comfortable at, at its largest size (90 when not said: the film). */
  readingComfortable?: number;
  /** A narration after the first verse written as a subtitle, low and smaller, the translation under it: the picture
   * keeps the middle of the frame (the owner, 2026-11-20, on « آية وحكايتها »: « on écrit ce que le narrateur dit »).
   * `top`: the top of the Arabic; `size`: its largest size (smaller to stay on two rows); `sub`: the top of the English.
   * The call to follow, the last line of the short, keeps its large place: it is a card, not a subtitle. */
  caption?: { top: number; size: number; sub: number; credit?: number;
    /** « تخيّل لو… » (2026-12-03): every narration is a subtitle, from the first line (the picture is a sketch, its first
     * frame carries its own title); `face: "sketch"`: the heavy face of the sketch titles, white with a dark outline, over
     * a bright set with no veil; the page's name and the series' name are outlined the same way. */
    always?: boolean; face?: "sketch";
    /** The told satire (« الكوتش ولعة », 2026-12-28): one phrase at a time, on one row, the word being said in yellow. The
     * take gives the second of a phrase, not of a word: a word's time is its share of the phrase's letters. */
    words?: boolean;
    /** The film of the sketches (16:9): the subtitle, its English and its reference are one block that sits this far
     * from the bottom of the frame and grows upward (one row when the line fits, two for the few long ones), so that a
     * short line does not leave an empty row over its English; `top` and `sub` are not read then. */
    flow?: number };
  /** The narration in a speech bubble (« بس ربنا قال », 2026-11-30, the owner's reference: a stickman reel): `fill` the
   * bubble, `ink` its text, `point` the colour of a line's last phrase; the English is inside, under the Arabic. */
  bubble?: { fill: string; ink: string; point: string };
  /** A hadith on a card (shown, never read) between its reference and its translation: the height it has there. Without
   * it, the card has the middle of the frame (a dhikr to read, its count under it). The bubble shorts of 2026-12-02 keep
   * their translation at 860: the card's rows must stop above it. */
  cardRoom?: number;
  /** « تلات قمصان » (2026-12-04): a picture with its own slow cameras, scene by scene: the whole frame does not grow on top
   * of them (what is drawn stays where its scene puts it, under the verse and over the subtitle). */
  still?: boolean;
};
export const PORTRAIT: Layout = {
  width: W, left: 70, right: 70, top: 340, size: 104, height: 450, verseTop: 316, verseSize: 66, verseComfortable: 150,
  sub: { top: 1490, left: 80, right: 80, size: 44 }, credit: { top: 1716, size: 30 }, readingComfortable: 120,
};

/** A short that needs its texts elsewhere (a timeline above the picture, a narrower column) says so here: what it
 * gives is merged over PORTRAIT (`sub` and `credit` one level deeper, so that `sub: { top }` keeps the rest). */
export type LayoutOverride = Omit<Partial<Layout>, "sub" | "credit"> & { sub?: Partial<Layout["sub"]>; credit?: Partial<Layout["credit"]> };
/** « آية وحكايتها », the shorts redone on 2026-11-20 (the first, published, keeps its texts): the narration after the
 * verse is a subtitle under the drawings, which stand on the horizon (1330) and rise to about 1170. */
const AYAH_CAPTION: LayoutOverride = { caption: { top: 1392, size: 56, sub: 1584 } };
/** Dhul-Qarnayn's west: its dwellings stand on a horizon at 1420, down to about 1450: the subtitle goes lower. */
const WEST_CAPTION: LayoutOverride = { caption: { top: 1474, size: 52, sub: 1640 } };
export const LAYOUTS: Record<string, LayoutOverride> = { duha: AYAH_CAPTION, hope: AYAH_CAPTION, forgive: AYAH_CAPTION,
  caravan: AYAH_CAPTION, west: WEST_CAPTION, tribute: AYAH_CAPTION, barrier: AYAH_CAPTION, refuge: AYAH_CAPTION, sunpath: AYAH_CAPTION, awake: AYAH_CAPTION,
  kanud: AYAH_CAPTION, stone: AYAH_CAPTION, haluu: AYAH_CAPTION, ...SIGNS_LAYOUTS, ...COUNT_LAYOUTS, ...FARQ_LAYOUTS, ...MAP_LAYOUTS, ...SUAL_LAYOUTS, ...QUIZ_LAYOUTS, ...DHIKR_LAYOUTS, ...SAHW_LAYOUTS, ...SAHIB_LAYOUTS, ...BONHOMME_LAYOUTS, ...HOOKS_LAYOUTS, ...GHALAT_LAYOUTS, ...TAKHAYYAL_LAYOUTS, ...AMTHAL_LAYOUTS, ...YUSUF_LAYOUTS, ...NAS_LAYOUTS, ...KHALQ_LAYOUTS, ...COACH_LAYOUTS, ...COACHPAIR_LAYOUTS, ...RAMADAN_LAYOUTS, ...COACHPAGE_LAYOUTS,
  // « خريطة كلمة » and « لاحظت الفرق؟ » keep their own layouts; their narration after the verse becomes a subtitle too (the
  // audit of 2026-11-20), its tafsir reference under it, lower than their verse credit.
  ...Object.fromEntries(["qalb", "nur", "sadr"].map((id) => [id, { ...MAP_LAYOUTS[id], caption: { top: 1385, size: 54, sub: 1545, credit: 1690 } }])),
  ...Object.fromEntries(["rizq", "adab", "qist"].map((id) => [id, { ...FARQ_LAYOUTS[id], caption: { top: 1385, size: 54, sub: 1545, credit: 1690 } }])),
  ...Object.fromEntries(["dank", "tayyiba", "ghafur"].map((id) => [id, { ...SUAL_LAYOUTS[id], caption: { top: 1385, size: 54, sub: 1545, credit: 1690 } }])),
};
export const layoutOf = (trial: string): Layout => {
  const own = LAYOUTS[trial];
  return own ? { ...PORTRAIT, ...own, sub: { ...PORTRAIT.sub, ...own.sub }, credit: { ...PORTRAIT.credit, ...own.credit } } : PORTRAIT;
};

/** The largest size at which the phrases of a line, each on its own row (a long one on two), stay above
 * the picture: at most 450 px of text under the top margin. A letter of the bold Arabic face is about 0.41 em wide. */
const narrationSize = (phrases: string[], layout: Layout, em = 0.41) => {
  const width = layout.width - layout.left - layout.right;
  for (let size = layout.size; size > 50; size -= 2) {
    const rows = phrases.reduce((n, text) => n + Math.ceil((text.length * em * size) / width), 0);
    if (rows * size * 1.5 <= layout.height) return size;
  }
  return 50;
};

/** The size of a translation: the layout's, or smaller when the line would take more rows than the layout has
 * under it (the film has two before the bottom of the frame). A letter of the italic Latin face is about 0.49 em wide;
 * 8 % is kept for the words that do not fill their row. */
const subSize = (text: string, layout: Layout) => {
  if (!layout.sub.rows) return layout.sub.size;
  const width = layout.width - layout.sub.left - layout.sub.right;
  return Math.min(layout.sub.size, Math.floor((layout.sub.rows * width * 0.92) / (0.49 * Math.max(1, text.length))));
};

/** A formula of blessing is never cut between two rows: its spaces do not break (seen on the first frame of a
 * short, 2026-11-12: « صلى الله عليه » on one row and « وسلم » on the next). */
const FORMULAS = ["صلى الله عليه وسلم", "عليه السلام", "عليهم السلام", "رضي الله عنه", "رضي الله عنها", "رضي الله عنهم"];
const whole = (text: string) => FORMULAS.reduce((out, formula) => out.split(formula).join(formula.replace(/ /g, " ")), text);

/** The sketch face of a subtitle (« تخيّل لو… »): the heavy letters of the sketch titles, and a dark outline made of
 * shadows all around (a text stroke would eat the letters). */
export const SKETCH_FACE = `${FONT.sketch}, ${FONT.arabic}`;
export const ring = (w: number, colour = "#15161c") =>
  Array.from({ length: 16 }, (_, i) => `${(Math.cos((i * Math.PI) / 8) * w).toFixed(1)}px ${(Math.sin((i * Math.PI) / 8) * w).toFixed(1)}px 0 ${colour}`).join(", ") + `, 0 ${w + 3}px 0 ${colour}`;

/** The size of a subtitle: its largest, or smaller so that the line stays on two rows. */
const captionSize = (text: string, layout: Layout, largest: number, em = 0.41, words?: number) => {
  const width = (layout.width - layout.left - layout.right) * 0.94;
  // `words` (the sketches, 2026-12-03): two rows by the area are not two rows by the words. A line of 62 letters held
  // in 1.85 row, and no cut between two of its words gave two rows that fit: it took three, the English written over
  // the third (the film in 9:16, its opening). So the words are laid row after row, as the browser does, each letter
  // `words` em wide: 0.54 for Cairo Black, whose lines measure 0.44 to 0.57 em a letter (82 lines measured in Chromium:
  // none takes three rows at the size this gives, 0.50 left one).
  // A formula of blessing is one word here too, as `whole` writes it (2026-12-04, the parables' film in 9:16: « النبي
  // صلى الله عليه وسلم… » counted word by word fitted two rows, and took three with its formula kept whole).
  const rows = (size: number) => whole(text).split(" ").reduce(([r, x], w) => {
    const [word, gap] = [w.length * (words ?? em) * size, (words ?? em) * size];
    return x === 0 ? [r, word] : x + gap + word <= width ? [r, x + gap + word] : [r + 1, word];
  }, [1, 0])[0];
  for (let size = largest; size > 40; size -= 2) if (Math.ceil((text.length * em * size) / width) <= 2 && (words === undefined || rows(size) <= 2)) return size;
  return 40;
};

export const NarrationText: React.FC<{ seg: Narration; t: number; last: boolean; handle: string; layout?: Layout; low?: boolean; lang?: string }> = ({ seg, t, last, handle, layout = PORTRAIT, low = false, lang = "ar" }) => {
  // What the voice says, written large: Egyptian Arabic, right to left; or English (the TikTok channel), left to right
  // in the Latin face, a little smaller (a Latin letter of Lora is about 0.5 em wide, an Arabic one of Amiri Bold 0.41).
  const latin = lang !== "ar";
  const said = latin
    ? { dir: "ltr" as const, lang, fontFamily: ENGLISH, fontWeight: 600, em: 0.5, scale: 0.86 }
    : { dir: "rtl" as const, lang: "ar", fontFamily: FONT.arabic, fontWeight: 700, em: 0.41, scale: 1 };
  const { fps } = useVideoConfig();
  const local = t - seg.start;
  const index = seg.lines.findIndex((l, i) => local < l.end || i === seg.lines.length - 1);
  const line = seg.lines[index];
  const lineStart = line.phrases[0].start;
  const lineEnd = index === seg.lines.length - 1 ? seg.seconds + (last ? 5 : 0.25) : line.end;
  // The first line of the video is written on its first frame, before the voice: it is what stops the thumb.
  const opening = seg.start < 1 && index === 0;
  const show = interpolate(local, [opening ? -10 : lineStart - 0.25, opening ? -9 : lineStart - 0.05, lineEnd - 0.2, lineEnd], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const size = Math.round(narrationSize(line.phrases.map((p) => p.text), layout, said.em) * said.scale);
  const caption = low && layout.caption && !(last && index === seg.lines.length - 1) ? layout.caption : null;
  if (caption && caption.flow !== undefined) {
    const sketch = caption.face === "sketch";
    const width = layout.width - layout.left - layout.right;
    const text = line.phrases.map((p) => p.text).join(" ");
    // a letter of the heavy face with its spaces is about 0.56 em wide: one row if a slightly smaller size holds it
    const small = [0, 2, 4, 6, 8].map((d) => caption.size - d).find((s) => text.length * 0.56 * s <= width * 0.96) ?? caption.size - 4;
    const english = Math.max(28, Math.min(layout.sub.size, Math.floor((width * 0.96) / (0.47 * Math.max(1, line.en.length)))));
    return (
      <div style={{ position: "absolute", left: layout.left, right: layout.right, bottom: caption.flow, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div dir={said.dir} lang={said.lang} style={{ textAlign: "center", opacity: show, fontFamily: sketch && !latin ? SKETCH_FACE : said.fontFamily, fontWeight: sketch ? 900 : said.fontWeight, fontSize: small, lineHeight: 1.4, color: "#fff", textShadow: sketch ? ring(6) : SHADOW, textWrap: "balance" }}>
          {line.phrases.map((phrase, i) => {
            const k = spring({ frame: Math.round((local - phrase.start + 0.1) * fps), fps, config: { damping: 200 }, durationInFrames: 8 });
            const point = line.phrases.length > 1 && i === line.phrases.length - 1;
            return <span key={i} style={{ opacity: k, color: point ? (sketch ? "#ffd81f" : GOLD) : "#fff" }}>{whole(phrase.text)}{i < line.phrases.length - 1 ? " " : ""}</span>;
          })}
        </div>
        <div lang={latin ? "fr" : "en"} style={{ textAlign: "center", marginTop: 6, opacity: show, fontFamily: ENGLISH, fontStyle: "italic", fontSize: english, lineHeight: 1.35, color: sketch ? "#fff" : "rgba(255,255,255,.92)", textShadow: sketch ? ring(4) : SHADOW, textWrap: "balance" }}>
          <English text={line.en} />
        </div>
        {seg.refs ? (
          <div style={{ textAlign: "center", fontSize: layout.credit.size, lineHeight: 1.3, color: sketch ? "#fff" : "rgba(255,255,255,.62)", textShadow: sketch ? ring(3) : SHADOW, opacity: interpolate(local, [0, 0.4, seg.seconds - 0.1, seg.seconds + 0.25], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {latin ? null : <span dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontSize: layout.credit.size * 1.15 }}>{seg.refs.ar}</span>}
            <span style={{ fontFamily: FONT.latin }}>{latin ? seg.refs.en : `  ·  ${seg.refs.en}`}</span>
          </div>
        ) : null}
      </div>
    );
  }
  if (caption) {
    // A subtitle: the phrases on one row after the other, each as the voice reaches it, the last one in gold.
    const sketch = caption.face === "sketch";
    if (caption.words) {
      const n = Math.max(0, line.phrases.filter((p) => p.start - 0.1 <= local).length - 1);
      const { text, start } = line.phrases[n];
      const stop = n + 1 < line.phrases.length ? line.phrases[n + 1].start - 0.3 : Math.min(line.end ?? seg.seconds, seg.seconds - 0.25);
      const tokens = text.split(" ");
      const letters = tokens.map((w) => w.replace(/[^\p{L}]/gu, "").length + 1);
      const reach = Math.max(0, (local - start) / Math.max(0.2, stop - start)) * letters.reduce((a, b) => a + b, 0);
      let upTo = 0;
      const now = tokens.findIndex((_, i) => (upTo += letters[i]) > reach);
      const size = Math.min(caption.size, Math.floor((layout.width - layout.left - layout.right) * 0.96 / (0.53 * text.length)));
      const k = spring({ frame: Math.round((local - start + 0.1) * fps), fps, config: { damping: 14 }, durationInFrames: 9 });
      return (
        <>
          <div dir={said.dir} lang={said.lang} style={{ position: "absolute", top: caption.top, left: layout.left, right: layout.right, textAlign: "center", whiteSpace: "nowrap", opacity: show, transform: `scale(${0.86 + 0.14 * k})`, fontFamily: SKETCH_FACE, fontWeight: 900, fontSize: size, lineHeight: 1.45, textShadow: ring(8) }}>
            {tokens.map((w, i) => <span key={i} style={{ color: i === (now < 0 ? tokens.length - 1 : now) ? "#ffd81f" : "#fff" }}>{w}{i < tokens.length - 1 ? " " : ""}</span>)}
          </div>
          <div lang="en" style={{ position: "absolute", top: caption.sub, left: layout.sub.left, right: layout.sub.right, textAlign: "center", opacity: show, fontFamily: ENGLISH, fontStyle: "italic", fontSize: 38, lineHeight: 1.35, color: "#fff", textShadow: ring(4), textWrap: "balance" }}>
            <English text={line.en} />
          </div>
          {seg.refs ? (
            <div style={{ position: "absolute", top: caption.credit ?? layout.credit.top, left: layout.left, right: layout.right, textAlign: "center", fontSize: layout.credit.size, color: "#fff", textShadow: ring(3), opacity: show }}>
              <span dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontSize: layout.credit.size * 1.15 }}>{seg.refs.ar}</span>
              <span style={{ fontFamily: FONT.latin }}>{`  ·  ${seg.refs.en}`}</span>
            </div>
          ) : null}
        </>
      );
    }
    const small = Math.round(captionSize(line.phrases.map((p) => p.text).join(" "), layout, caption.size, sketch && !latin ? 0.5 : 0.41, sketch && !latin ? 0.54 : undefined) * said.scale);
    return (
      <>
        <div dir={said.dir} lang={said.lang} style={{ position: "absolute", top: caption.top, left: layout.left, right: layout.right, textAlign: "center", opacity: show, fontFamily: sketch && !latin ? SKETCH_FACE : said.fontFamily, fontWeight: sketch ? 900 : said.fontWeight, fontSize: small, lineHeight: 1.45, color: "#fff", textShadow: sketch ? ring(7) : SHADOW, textWrap: "balance" }}>
          {line.phrases.map((phrase, i) => {
            const k = spring({ frame: Math.round((local - phrase.start + 0.1) * fps), fps, config: { damping: 200 }, durationInFrames: 8 });
            const point = line.phrases.length > 1 && i === line.phrases.length - 1;
            return <span key={i} style={{ opacity: k, color: point ? (sketch ? "#ffd81f" : GOLD) : "#fff" }}>{whole(phrase.text)}{i < line.phrases.length - 1 ? " " : ""}</span>;
          })}
        </div>
        <div lang={latin ? "fr" : "en"} style={{ position: "absolute", top: caption.sub, left: layout.sub.left, right: layout.sub.right, textAlign: "center", opacity: show, fontFamily: ENGLISH, fontStyle: "italic", fontSize: Math.min(38, layout.sub.size, Math.floor((2 * (layout.width - layout.sub.left - layout.sub.right) * 0.9) / (0.49 * Math.max(1, line.en.length)))), lineHeight: 1.35, color: sketch ? "#fff" : "rgba(255,255,255,.92)", textShadow: sketch ? ring(4) : SHADOW, textWrap: "balance" }}>
          <English text={line.en} />
        </div>
        {seg.refs ? (
          <div style={{ position: "absolute", top: caption.credit ?? layout.credit.top, left: layout.left, right: layout.right, textAlign: "center", fontSize: layout.credit.size, color: sketch ? "#fff" : "rgba(255,255,255,.62)", textShadow: sketch ? ring(3) : SHADOW, opacity: interpolate(local, [0, 0.4, seg.seconds - 0.1, seg.seconds + 0.25], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {latin ? null : <span dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontSize: layout.credit.size * 1.15 }}>{seg.refs.ar}</span>}
            <span style={{ fontFamily: FONT.latin }}>{latin ? seg.refs.en : `  ·  ${seg.refs.en}`}</span>
          </div>
        ) : null}
      </>
    );
  }
  if (layout.bubble) {
    // A speech bubble: the phrases inside as the voice says them, the English under them, smaller; the call to follow
    // keeps the page's name under the bubble.
    const b = layout.bubble;
    const pop = opening ? 1 : spring({ frame: Math.round((local - lineStart + 0.3) * fps), fps, config: { damping: 13 }, durationInFrames: 12 });
    return (
      <>
        <div style={{ position: "absolute", top: layout.top, left: layout.left - 60, right: layout.right - 60, display: "flex", flexDirection: "column", alignItems: "center", opacity: show }}>
          <div style={{ position: "relative", padding: "40px 56px 38px", background: b.fill, borderRadius: "90px 110px 96px 120px / 120px 90px 120px 96px", boxShadow: "0 14px 40px rgba(40,20,30,.32)", transform: `scale(${0.85 + 0.15 * pop})`, textAlign: "center" }}>
            <div dir={said.dir} lang={said.lang} style={{ fontFamily: said.fontFamily, fontWeight: said.fontWeight, fontSize: size, lineHeight: 1.45, color: b.ink }}>
              {line.phrases.map((phrase, i) => {
                // The hook is whole on the first frame (« جرّب: » alone would stop no thumb; the trailer opened on its whole
                // question): every phrase of the video's first line is there from the start, the voice reads it after.
                const k = opening ? 1 : spring({ frame: Math.round((local - phrase.start + 0.1) * fps), fps, config: { damping: 200 }, durationInFrames: 8 });
                const point = line.phrases.length > 1 && i === line.phrases.length - 1;
                return <div key={i} style={{ opacity: k, color: point ? b.point : b.ink, textWrap: "balance" }}>{whole(phrase.text)}</div>;
              })}
            </div>
            <div lang={latin ? "fr" : "en"} style={{ marginTop: 14, fontFamily: ENGLISH, fontStyle: "italic", fontSize: Math.min(36, subSize(line.en, layout)), lineHeight: 1.3, color: b.ink, opacity: 0.72, textWrap: "balance" }}>
              <English text={line.en} />
            </div>
            <div style={{ position: "absolute", bottom: -34, left: "46%", width: 46, height: 46, borderRadius: "50%", background: b.fill }} />
            <div style={{ position: "absolute", bottom: -72, left: "52%", width: 24, height: 24, borderRadius: "50%", background: b.fill }} />
          </div>
          {last && handle && index === seg.lines.length - 1 ? (
            <div dir="ltr" style={{ marginTop: 96, padding: "10px 44px", borderRadius: 999, border: `3px solid ${GOLD}`, background: "rgba(4,7,20,.55)", fontFamily: FONT.latin, fontWeight: 600, fontSize: 46, lineHeight: 1.4, color: GOLD, opacity: interpolate(local, [lineStart + 0.2, lineStart + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              {handle}
            </div>
          ) : null}
        </div>
        {seg.refs ? (
          <div style={{ position: "absolute", top: layout.credit.top, left: layout.left, right: layout.right, textAlign: "center", fontSize: layout.credit.size, color: "rgba(255,255,255,.8)", textShadow: SHADOW, opacity: interpolate(local, [0, 0.4, seg.seconds - 0.1, seg.seconds + 0.25], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {latin ? null : <span dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontSize: layout.credit.size * 1.15 }}>{seg.refs.ar}</span>}
            <span style={{ fontFamily: FONT.latin }}>{latin ? seg.refs.en : `  ·  ${seg.refs.en}`}</span>
          </div>
        ) : null}
      </>
    );
  }
  // The sketches: their only large line is the call to follow, in the heavy outlined face of their titles.
  const heavy = layout.caption?.face === "sketch";
  return (
    <>
      <div dir={said.dir} lang={said.lang} style={{ position: "absolute", top: layout.top, left: layout.left, right: layout.right, textAlign: "center", opacity: show, fontFamily: heavy && !latin ? SKETCH_FACE : said.fontFamily, fontWeight: heavy ? 900 : said.fontWeight, fontSize: heavy ? Math.round(size * 0.86) : size, lineHeight: 1.5, color: "#fff", textShadow: heavy ? ring(9) : SHADOW }}>
        {line.phrases.map((phrase, i) => {
          // The very first phrase of the video is on its first frame; the others come as the voice reaches them.
          const first = opening && i === 0;
          const k = first ? 1 : spring({ frame: Math.round((local - phrase.start + 0.1) * fps), fps, config: { damping: 200 }, durationInFrames: 8 });
          const point = line.phrases.length > 1 && i === line.phrases.length - 1;
          return (
            <div key={i} style={{ opacity: k, transform: `translateY(${(1 - k) * 18}px)`, color: point ? (heavy ? "#ffd81f" : GOLD) : "#fff", textWrap: "balance" }}>
              {whole(phrase.text)}
            </div>
          );
        })}
        {/* The last line of the short is its call to follow: the page to follow is written under it, large. */}
        {last && handle && index === seg.lines.length - 1 ? (
          <div dir="ltr" style={{ display: "inline-block", marginTop: 34, padding: "10px 44px", borderRadius: 999, border: `3px solid ${GOLD}`, background: "rgba(4,7,20,.55)", fontFamily: FONT.latin, fontWeight: 600, fontSize: 50, lineHeight: 1.4, color: GOLD, textShadow: "none", opacity: interpolate(local, [lineStart + 0.2, lineStart + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {handle}
          </div>
        ) : null}
      </div>
      <div lang={latin ? "fr" : "en"} style={{ position: "absolute", top: layout.sub.top, left: layout.sub.left, right: layout.sub.right, textAlign: "center", opacity: show, fontFamily: ENGLISH, fontStyle: "italic", fontSize: subSize(line.en, layout), lineHeight: 1.4, color: heavy ? "#fff" : "rgba(255,255,255,.92)", textShadow: heavy ? ring(4) : SHADOW, textWrap: "balance" }}>
        <English text={line.en} />
      </div>
      {/* What these lines rest on, where a verse has its credit: there for the whole segment, not line by line. */}
      {seg.refs ? (
        <div style={{ position: "absolute", top: layout.credit.top, left: layout.left, right: layout.right, textAlign: "center", fontSize: layout.credit.size, color: "rgba(255,255,255,.62)", textShadow: SHADOW, opacity: interpolate(local, [0, 0.4, seg.seconds - 0.1, seg.seconds + 0.25], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          {latin ? null : <span dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontSize: layout.credit.size * 1.15 }}>{seg.refs.ar}</span>}
          <span style={{ fontFamily: FONT.latin }}>{latin ? seg.refs.en : `  ·  ${seg.refs.en}`}</span>
        </div>
      ) : null}
    </>
  );
};

/** An English version (the TikTok channel; the owner, 2026-11-29: « ne pas avoir beaucoup de texte », « une phrase à la
 * fois »): one phrase of the voice at a time, large, as the voice says it, and under it its French subtitle on one row
 * (the French line cut where the English one is, after « … , . ! ? : »: tools/trial/rules.py checks they match). Before the first verse it
 * stands in the middle of the space above the picture; after it, where the layout puts its subtitle. What the line rests
 * on (a hadith told in the narrator's words, a tafsir) is written small under it; the last line, the call to follow,
 * carries the page's name and the credits of the video (its verses, the reciter, the translation). */
const piecesOf = (text: string) => text.trim().split(/(?<=[،,….!?؟:])\s+/).filter(Boolean);    // PHRASE_CUT of prepare.py
export const PhraseText: React.FC<{ seg: Narration; t: number; last: boolean; handle: string; layout: Layout; low: boolean; credits: string[] }> = ({ seg, t, last, handle, layout, low, credits }) => {
  const { fps } = useVideoConfig();
  const local = t - seg.start;
  const index = seg.lines.findIndex((l, i) => local < l.end || i === seg.lines.length - 1);
  const line = seg.lines[index];
  const finale = last && index === seg.lines.length - 1;
  const lineEnd = index === seg.lines.length - 1 ? seg.seconds + (last ? 5 : 0.25) : line.end;
  const k = Math.max(0, line.phrases.findIndex((_, i) => i === line.phrases.length - 1 || local < line.phrases[i + 1].start - 0.05));
  // The first line of the video is its hook: written whole on the first frame (each phrase on its row, the last in gold)
  // and kept until the voice has said it; « One sentence… » alone would stop no thumb.
  // A silent line (the counting start of « خريطة كلمة ») is held whole on screen: there is no voice to follow.
  const hook = (seg.start < 1 && index === 0) || !!seg.silent;
  const phrase = hook ? { text: line.phrases.map((p) => p.text).join(" "), start: line.phrases[0].start } : line.phrases[k];
  const opening = hook;
  const from = opening ? -10 : phrase.start - 0.12;
  const until = hook || k === line.phrases.length - 1 ? lineEnd : line.phrases[k + 1].start - 0.05;
  const show = interpolate(local, [from, from + 0.12, until - 0.1, until], [0, 1, 1, 0], CLAMP);
  const come = opening ? 1 : spring({ frame: Math.round((local - from) * fps), fps, config: { damping: 200 }, durationInFrames: 8 });
  const width = layout.width - layout.left - layout.right;
  // The largest size (92 at most) at which what is written fits the space above the picture with its subtitle (the
  // counting lines of « خريطة كلمة » are three or four rows: at 92 they went over the page's name at the top).
  const shown = hook ? line.phrases.map((p) => p.text) : [phrase.text];
  const rowsAt = (px: number) => shown.reduce((n, text) => n + Math.ceil((text.length * 0.5 * px) / (width * 0.92)), 0);
  let size = 92;
  while (size > 48 && (rowsAt(size) * size * 1.22 + 110 > layout.height || (!hook && rowsAt(size) > 2))) size -= 2;
  const fr = piecesOf(line.en);
  const sub = !hook && fr.length === line.phrases.length ? fr[k] : line.en;
  const subWidth = layout.width - layout.sub.left - layout.sub.right;
  const subFont = Math.max(30, Math.min(40, Math.floor((subWidth * 0.94) / (0.49 * Math.max(1, sub.length)))));
  const caption = low && layout.caption && !finale ? layout.caption : null;
  const fade = interpolate(local, [0, 0.4, seg.seconds - 0.1, seg.seconds + 0.25], [0, 1, 1, 0], CLAMP);
  const block = (
    <>
      <div style={{ opacity: show, transform: `translateY(${(1 - come) * 16}px)` }}>
        <div dir="ltr" lang="en" style={{ fontFamily: ENGLISH, fontWeight: 600, fontSize: size, lineHeight: 1.22, color: !hook && k > 0 && k === line.phrases.length - 1 ? GOLD : "#fff", textShadow: SHADOW, textWrap: "balance" }}>
          {hook ? line.phrases.map((p, i) => (
            <div key={i} style={{ color: line.phrases.length > 1 && i === line.phrases.length - 1 ? GOLD : "#fff" }}><English text={whole(p.text)} /></div>
          )) : <English text={whole(phrase.text)} />}
        </div>
        {sub ? (
          <div lang="fr" style={{ marginTop: 22, fontFamily: ENGLISH, fontStyle: "italic", fontSize: subFont, lineHeight: 1.3, color: "rgba(255,255,255,.88)", textShadow: SHADOW, textWrap: "balance" }}>
            <English text={sub} />
          </div>
        ) : null}
      </div>
      {seg.refs && !finale ? (
        <div style={{ marginTop: 26, fontFamily: FONT.latin, fontSize: layout.credit.size, color: "rgba(255,255,255,.66)", textShadow: SHADOW, opacity: fade }}>
          {seg.refs.en}
        </div>
      ) : null}
      {finale ? (
        <div style={{ opacity: interpolate(local, [phrase.start + 0.2, phrase.start + 0.6], [0, 1], CLAMP) }}>
          <div dir="ltr" style={{ display: "inline-block", marginTop: 34, padding: "10px 44px", borderRadius: 999, border: `3px solid ${GOLD}`, background: "rgba(4,7,20,.55)", fontFamily: FONT.latin, fontWeight: 600, fontSize: 50, lineHeight: 1.4, color: GOLD }}>
            {handle}
          </div>
          {credits.map((c, i) => (
            <div key={i} style={{ marginTop: i === 0 ? 40 : 10, fontFamily: FONT.latin, fontSize: 30, lineHeight: 1.35, color: "rgba(255,255,255,.72)", textShadow: SHADOW, textWrap: "balance" }}>{c}</div>
          ))}
        </div>
      ) : null}
    </>
  );
  return caption ? (
    <div style={{ position: "absolute", top: caption.top, left: layout.left, right: layout.right, textAlign: "center" }}>{block}</div>
  ) : (
    // The last screen of a layout with `finale` starts there and runs down over the picture (Layout.finale).
    finale && layout.finale !== undefined ? (
      <div style={{ position: "absolute", top: layout.finale, left: layout.left, right: layout.right, textAlign: "center" }}>{block}</div>
    ) : (
      <div style={{ position: "absolute", top: layout.top, height: layout.height, left: layout.left, right: layout.right, display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center" }}>{block}</div>
    )
  );
};

/** The credits of an English version, on its last screen: the verses recited, the reciter and the translation, then
 * what the narration rests on (each once, in the order they come). */
const creditsOf = (segments: Segment[]) => {
  const verses = segments.filter((s): s is Verse => s.kind === "verse");
  // « Quran 21:87-88 », never « Quran 21:87, Quran 21:88 »: the verses that follow one another are joined.
  const spans: [number, number, number][] = [];
  for (const v of verses) {
    const m = /^Quran (\d+):(\d+)(?:-(\d+))?$/.exec(v.reference_en ?? "");
    if (!m) continue;
    const [surah, a, b] = [Number(m[1]), Number(m[2]), Number(m[3] ?? m[2])];
    const prev = spans[spans.length - 1];
    if (prev && prev[0] === surah && prev[2] + 1 === a) prev[2] = b;
    else spans.push([surah, a, b]);
  }
  const quran = spans.length ? `Quran ${spans.map(([s, a, b]) => `${s}:${a}${b > a ? `-${b}` : ""}`).join(", ")}` : "";
  const first = [quran, ...new Set(verses.flatMap((v) => [v.credit, v.fr ? v.credit_fr ?? "" : ""]))].filter(Boolean).join(" · ");
  const rests = [...new Set(segments.flatMap((s) => (s.kind === "narration" && s.refs ? s.refs.en.split(" · ") : [])))];
  return [first, rests.join(" · ")].filter(Boolean);
};

export const VerseText: React.FC<{ seg: Verse; t: number; layout?: Layout; lang?: string }> = ({ seg, t, layout = PORTRAIT, lang = "ar" }) => {
  // The TikTok channel (`lang: en`, the owner, 2026-11-29): the Arabic, a little smaller, the recited word in gold, the
  // English translation large and the French one under it; the reference and the credits go to the last screen.
  const latin = lang !== "ar";
  const local = t - seg.start;
  const show = interpolate(local, [-0.3, 0.1, seg.seconds - 0.1, seg.seconds + 0.3], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const active = seg.words.find((w) => local >= w.start && local < w.end)?.position;
  let position = 0;
  const tokens = seg.text.split(/\s+/).map((token) => ({ token, position: hasLetter(token) ? ++position : null }));
  // A long verse is shown page by page (pages of the same size), each one from the moment its first word is recited.
  // A passage turns its pages between two verses: whole verses, pages of about the same size.
  const count = position;
  const firsts: number[] = [1];                // the first word of each page of a passage
  let onPage = 0;
  const even = count / Math.ceil(count / VERSE_PAGE);       // pages of about the same size
  for (const v of seg.verses ?? []) {
    const size = v.last - v.first + 1;
    if (onPage > 0 && (onPage + size > VERSE_PAGE || onPage >= even)) {
      firsts.push(v.first);
      onPage = 0;
    }
    onPage += size;
  }
  const pages = seg.verses ? firsts.length : Math.ceil(count / VERSE_PAGE);
  const perPage = Math.ceil(count / pages);
  const pageOf = (p: number) => (seg.verses ? firsts.filter((f) => f <= p).length - 1 : Math.min(pages - 1, Math.floor((p - 1) / perPage)));
  const firstOf = (k: number) => (seg.verses ? firsts[k] : k * perPage + 1);
  const reached = [...seg.words].reverse().find((w) => local >= w.start)?.position ?? 1;
  const page = pageOf(reached);
  let lastPosition = 1;
  const shown = tokens.filter(({ position: p }) => {
    lastPosition = p ?? lastPosition;          // a mark with no letter (۞, a pause sign) stays with the word before it
    return pageOf(lastPosition) === page;
  });
  const pageStart = page === 0 ? -1 : seg.words.find((w) => w.position === firstOf(page))?.start ?? 0;
  const turn = interpolate(local, [pageStart - 0.05, pageStart + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const longestPage = Math.max(...Array.from({ length: pages }, (_, k) => tokens.filter(({ position: p }) => p !== null && pageOf(p) === k).reduce((n, x) => n + x.token.length + 1, 0)));
  // The translation in short chunks, each starting with the recited word at the same place in the verse.
  // In a passage each verse has its own translation, cut the same way among its own words.
  const cuesOf = (key: "en" | "fr") => (seg.verses ?? [{ en: seg.en, fr: seg.fr, first: 1, last: seg.words.length }]).flatMap((verse, n) => {
    const words = seg.words.filter((w) => w.position >= verse.first && w.position <= verse.last);
    const chunks = subtitleChunks(verse[key] ?? "");
    const total = chunks.reduce((sum, c) => sum + c.length, 0) || 1;
    let done = 0;
    return chunks.map((text, k) => {
      const word = words[Math.min(words.length - 1, Math.floor((words.length * done) / total))];
      const start = done === 0 ? (n === 0 ? 0 : (words[0]?.start ?? 0)) : (word?.start ?? 0);
      const from = done / total;
      done += text.length;
      return { text, start, verse: n, k, of: chunks.length, from, to: done / total };
    });
  });
  const cues = cuesOf("en");
  const cue = [...cues].reverse().find((c) => local >= c.start) ?? cues[0];
  // Under the English, the French (Hamidullah), smaller: the owner asked for it back on 2026-11-29 (« add the translation
  // of the verse in French also »), after the first renders had the English alone. It follows the English piece by piece
  // (the k-th of k pieces with the k-th): timed on its own letters, it ran ahead (2:7, « un grand châtiment » under « a veil »).
  // Each French piece goes under the English piece that holds most of it, measured as shares of the verse's letters
  // (the two translations say the same things in the same order, cut at different places): a French piece with 40 % or
  // more of its share inside the English piece's share shows under it, one after the other over its time when there are
  // several; when none is, the French piece shown before stays (the French never runs ahead: 6:151, « forbidden [to be
  // killed] except by [legal] right » holds 37 % of « Voilà ce qu'[Allah]… » and 28 % of « Ne tuez qu'en toute justice… »).
  // Pairing by the pieces' numbers drifted when the two cut differently (6:151: « Ne tuez pas vos enfants… » under « We
  // will provide for you and them »); timing the French on its own letters ran ahead (2:7).
  const cuesFr = latin && seg.fr ? cuesOf("fr") : [];
  type Cue = (typeof cues)[number];
  const overlap = (en: Cue, fr: Cue) => Math.max(0, Math.min(en.to, fr.to) - Math.max(en.from, fr.from));
  const frenchUnder = (en: Cue): Cue[] => {
    const same = cuesFr.filter((c) => c.verse === en.verse);
    if (!same.length) return [];
    const under = same.filter((c) => overlap(en, c) >= 0.4 * (c.to - c.from));
    if (under.length) return under;
    const before = cues.find((c) => c.verse === en.verse && c.k === en.k - 1);
    const held = before ? frenchUnder(before).slice(-1) : [];
    return held.length ? held : [same.reduce((best, c) => (overlap(en, c) > overlap(en, best) ? c : best))];
  };
  const cueFr = (() => {
    if (!cue) return undefined;
    const under = frenchUnder(cue);
    if (!under.length) return undefined;
    const next = cues.find((c) => c.start > cue.start)?.start ?? seg.seconds;
    const progress = Math.max(0, Math.min(0.999, (local - cue.start) / Math.max(0.1, next - cue.start)));
    const weight = under.reduce((sum, c) => sum + overlap(cue, c), 0) || 1;
    let reached = 0;
    return under.find((c) => (reached += (overlap(cue, c) || weight / under.length) / weight) > progress) ?? under[under.length - 1];
  })();

  return (
    <div style={{ opacity: show }}>
      {latin ? null : (
        <div dir="rtl" lang="ar" style={{ position: "absolute", top: layout.verseTop, left: layout.left, right: layout.right, textAlign: "center", fontFamily: FONT.arabic, fontSize: 34, color: "rgba(255,255,255,.72)", textShadow: SHADOW }}>
          {seg.reference}
        </div>
      )}
      <div dir="rtl" lang="ar" style={{ position: "absolute", top: layout.verseTop + (layout.verseGap ?? 50), left: layout.left - 6, right: layout.right - 6, textAlign: "center", opacity: turn, fontFamily: FONT.quran, fontSize: Math.round(fit(layout.verseSize, "x".repeat(longestPage), layout.verseComfortable) * (latin ? 0.8 : 1)), lineHeight: 1.95, color: "#fff", textShadow: SHADOW, textWrap: "balance" }}>
        {shown.map(({ token, position: p }, i) => (
          <Fragment key={`${page}-${i}`}>
            {i > 0 ? " " : null}
            <span style={{ color: p !== null && p === active ? GOLD : "#fff" }}>{token}</span>
          </Fragment>
        ))}
      </div>
      {latin ? (
        <div style={{ position: "absolute", top: layout.sub.top - 90, left: layout.sub.left, right: layout.sub.right, textAlign: "center", textShadow: SHADOW, textWrap: "balance" }}>
          <div lang="en" style={{ fontFamily: ENGLISH, fontWeight: 600, fontSize: 58, lineHeight: 1.3, color: "#fff" }}>
            <English text={cue.text} />
          </div>
          {cueFr ? (
            <div lang="fr" style={{ marginTop: 16, fontFamily: ENGLISH, fontStyle: "italic", fontSize: 38, lineHeight: 1.3, color: "rgba(255,255,255,.86)" }}>
              <English text={cueFr.text} />
            </div>
          ) : null}
        </div>
      ) : (
        <div lang="en" style={{ position: "absolute", top: layout.sub.top, left: layout.sub.left, right: layout.sub.right, textAlign: "center", fontFamily: ENGLISH, fontStyle: "italic", fontSize: layout.sub.size, lineHeight: 1.4, color: "rgba(255,255,255,.92)", textShadow: SHADOW, textWrap: "balance" }}>
          <English text={cue.text} />
        </div>
      )}
      {latin ? null : (
        <div style={{ position: "absolute", top: layout.credit.top, left: layout.left, right: layout.right, textAlign: "center", fontFamily: FONT.latin, fontSize: layout.credit.size, color: "rgba(255,255,255,.62)", textShadow: SHADOW }}>
          {seg.credit}
        </div>
      )}
    </div>
  );
};

/** How long before the reader starts a phrase its words are written: the eye is there when the voice comes. */
const PHRASE_LEAD = 0.12;

/** A reading played phrase by phrase (a parable played as it is read, « واضرب لهم مثلًا », 2026-12-03): only the phrase
 * the reader says now, in gold, where the layout writes its subtitles (in the verse's place when it has none), and under
 * it the words of the published translation that say it. The reference and the reader stay for the whole reading. The
 * picture keeps the frame: it plays what each phrase says (`said` of a drawing counts these phrases). The words are cut
 * only where the reader breathes, and every one of them is written. */
const ReadingPhrases: React.FC<{ seg: Reading; phrases: ReadingPhrase[]; t: number; layout: Layout }> = ({ seg, phrases, t, layout }) => {
  const local = t - seg.start;
  const show = interpolate(local, [-0.3, 0.1, seg.seconds - 0.1, seg.seconds + 0.3], [0, 1, 1, 0], CLAMP);
  const k = Math.max(0, phrases.findIndex((_, i) => i === phrases.length - 1 || local < phrases[i + 1].start - PHRASE_LEAD));
  const phrase = phrases[k];
  const [from, to] = [k === 0 ? 0 : phrase.start - PHRASE_LEAD, k === phrases.length - 1 ? seg.seconds : phrases[k + 1].start - PHRASE_LEAD];
  const turn = k === 0 ? 1 : interpolate(local, [from, from + 0.18], [0, 1], CLAMP);
  // Its translation in short chunks, each for its share of the phrase (a phrase of 26 English words in 4 s is two screens).
  const chunks = subtitleChunks(phrase.en);
  const total = chunks.reduce((n, c) => n + c.length, 0) || 1;
  let done = 0;
  const cue = chunks.find((c) => (done += c.length) / total > (local - from) / Math.max(0.1, to - from)) ?? chunks[chunks.length - 1] ?? "";
  // One size for the whole reading (that of its longest phrase, counted in letters: the vowel signs take no width).
  const letters = (text: string) => text.replace(/[^\u0621-\u064A ]/g, "");
  const longest = phrases.map((x) => letters(x.text)).reduce((a, b) => (b.length > a.length ? b : a), "");
  const caption = layout.caption;
  const sketch = caption?.face === "sketch";
  const width = layout.width - layout.left - layout.right;
  const arabic = { fontFamily: FONT.arabic, fontWeight: 700, lineHeight: 1.6, color: GOLD, textShadow: sketch ? ring(6) : SHADOW, textWrap: "balance" as const };
  const english = { fontFamily: ENGLISH, fontStyle: "italic" as const, lineHeight: 1.35, color: sketch ? "#fff" : "rgba(255,255,255,.92)", textShadow: sketch ? ring(4) : SHADOW, textWrap: "balance" as const };
  const small = { fontFamily: FONT.latin, fontSize: layout.credit.size, color: sketch ? "#fff" : "rgba(255,255,255,.66)", textShadow: sketch ? ring(3) : SHADOW };
  if (caption && caption.flow !== undefined) {
    // The film of the sketches: one block that grows upward from the bottom, as its subtitles do.
    const size = [0, 2, 4, 6, 8, 10].map((d) => caption.size - d).find((x) => longest.length * 0.46 * x <= width * 1.9) ?? caption.size - 10;
    return (
      <div style={{ position: "absolute", left: layout.left, right: layout.right, bottom: caption.flow, display: "flex", flexDirection: "column", alignItems: "center", opacity: show }}>
        <div dir="rtl" lang="ar" style={{ ...arabic, textAlign: "center", fontSize: size, opacity: turn }}>{phrase.text}</div>
        <div lang="en" style={{ ...english, textAlign: "center", marginTop: 4, fontSize: Math.min(layout.sub.size, 32), opacity: turn }}><English text={cue} /></div>
        <div style={{ ...small, textAlign: "center", marginTop: 6 }}>{seg.reference} · {seg.credit}</div>
      </div>
    );
  }
  const top = caption ? caption.top : layout.verseTop + 56;
  const size = caption ? captionSize(longest, layout, caption.size, 0.44) : fit(64, longest, layout.readingComfortable ?? 90);
  return (
    <div style={{ opacity: show }}>
      <div style={{ ...small, position: "absolute", top: caption ? top - 64 : layout.verseTop, left: layout.left, right: layout.right, textAlign: "center", fontSize: 30 }}>{seg.reference}</div>
      {/* under a sketch, two rows of the phrase end where its English begins (1.6 a row ran 10 px into it) */}
      <div dir="rtl" lang="ar" style={{ ...arabic, lineHeight: caption ? 1.45 : 1.6, position: "absolute", top, left: layout.left, right: layout.right, textAlign: "center", fontSize: size, opacity: turn }}>{phrase.text}</div>
      <div lang="en" style={{ ...english, position: "absolute", top: caption ? caption.sub : layout.sub.top, left: layout.sub.left, right: layout.sub.right, textAlign: "center", fontSize: Math.min(38, layout.sub.size), opacity: turn }}>
        <English text={cue} />
      </div>
      <div style={{ ...small, position: "absolute", top: caption?.credit ?? layout.credit.top, left: layout.left, right: layout.right, textAlign: "center" }}>{seg.credit}</div>
    </div>
  );
};

/** A hadith read by a real voice: its words between « », its reference above, the reader and the translator under. */
export const ReadingText: React.FC<{ seg: Reading; t: number; layout?: Layout; told?: Narration }> = ({ seg, t, layout = PORTRAIT, told }) => {
  if (seg.phrases?.length && !seg.card) return <ReadingPhrases seg={seg} phrases={seg.phrases} t={t} layout={layout} />;
  return <ReadingWhole seg={seg} t={t} layout={layout} told={told} />;
};

const ReadingWhole: React.FC<{ seg: Reading; t: number; layout: Layout; told?: Narration }> = ({ seg, t, layout, told }) => {
  const local = t - seg.start;
  const show = interpolate(local, [-0.3, 0.1, seg.seconds - 0.1, seg.seconds + 0.3], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // The translation in short chunks, each for its share of the reading (there are no word times for a reader).
  const chunks = subtitleChunks(seg.en);
  const total = chunks.reduce((n, c) => n + c.length, 0) || 1;
  let done = 0;
  const cue = chunks.find((c) => (done += c.length) / total > local / seg.seconds) ?? chunks[chunks.length - 1];
  // A hadith of a few words (« الدعاء هو العبادة ») is read in under two seconds: written large, it is read at a glance.
  const brief = seg.text.replace(/[^\u0621-\u064A]/g, "").length <= 24;
  // An English version tells the card in the narrator's words (`on_card`): his French subtitle, phrase by phrase as the
  // voice says it, written small under the card's English (the owner, 2026-12-03: « Ajouter la ligne française »).
  // A hadith with no published English (content/policy.yaml, hadith.exceptions): the line under the card is the narrator's
  // own, as he says it, at the size of a subtitle; never a translation of the card written here.
  const ours = told && !seg.en ? toldFrench(told, t) : null;
  const french = told && seg.en ? toldFrench(told, t) : null;
  return (
    <div style={{ opacity: show }}>
      <div style={{ position: "absolute", top: layout.verseTop, left: layout.left, right: layout.right, textAlign: "center", fontFamily: FONT.latin, fontSize: 30, color: "rgba(255,255,255,.72)", textShadow: SHADOW }}>
        {seg.reference}
      </div>
      <div dir="rtl" lang="ar" style={{ position: "absolute", top: layout.verseTop + 56, left: layout.left, right: layout.right, textAlign: "center", fontFamily: FONT.arabic, fontSize: seg.card ? cardSize(seg.text, layout) : brief ? 96 : fit(64, seg.text, layout.readingComfortable ?? 90), lineHeight: 1.8, color: "#fff", textShadow: SHADOW, textWrap: "balance" }}>
        « {seg.text} »
      </div>
      <div lang="en" style={{ position: "absolute", top: layout.sub.top, left: layout.sub.left, right: layout.sub.right, textAlign: "center", fontFamily: ENGLISH, fontStyle: "italic", fontSize: layout.sub.size, lineHeight: 1.4, color: "rgba(255,255,255,.92)", textShadow: SHADOW, textWrap: "balance" }}>
        <English text={ours ?? cue ?? ""} />
        {french ? (
          <div lang="fr" style={{ marginTop: 16, fontSize: Math.round(layout.sub.size * 0.8), lineHeight: 1.3, color: "rgba(255,255,255,.86)" }}>
            <English text={french} />
          </div>
        ) : null}
      </div>
      <div style={{ position: "absolute", top: layout.credit.top, left: layout.left, right: layout.right, textAlign: "center", fontFamily: FONT.latin, fontSize: layout.credit.size, color: "rgba(255,255,255,.62)", textShadow: SHADOW }}>
        {seg.credit}
      </div>
      {seg.card && (seg.label || seg.count) ? <CardCount seg={seg} local={local} layout={layout} /> : null}
    </div>
  );
};

/** The French subtitle of the phrase the narrator says now (its line cut where the English one is, as PhraseText does). */
const toldFrench = (seg: Narration, t: number): string | null => {
  const local = t - seg.start;
  if (local < -0.1) return null;
  const index = seg.lines.findIndex((l, i) => local < l.end || i === seg.lines.length - 1);
  const line = seg.lines[index];
  const k = Math.max(0, line.phrases.findIndex((_, i) => i === line.phrases.length - 1 || local < line.phrases[i + 1].start - 0.05));
  const fr = piecesOf(line.en);
  return fr.length === line.phrases.length ? fr[k] : line.en;
};

/** A dhikr to read has the middle of the frame to itself (nothing is drawn there): from under its reference down to its
 * count, about 730 px; the largest size at which its letters (vowel signs apart) fill that height, never above 96. */
const cardSize = (text: string, layout?: Layout) => {
  const letters = text.replace(/[\u064B-\u0652\u0670\u0640\u200e\u200f]/g, "").length;
  if (!layout?.cardRoom) return Math.min(96, Math.floor(Math.sqrt(780000 / Math.max(1, letters))));
  // Its rows counted (« » and a letter of Amiri about 0.41 em wide), each 1.8 of the size high: the largest size that fits.
  const width = layout.width - layout.left - layout.right;
  for (let size = 96; size > 44; size -= 2) {
    if (Math.ceil(((letters + 4) * 0.41 * size) / width) * size * 1.8 <= layout.cardRoom) return size;
  }
  return 44;
};

/** Under a dhikr to read: when to say it (`label`) and how many times (`count`), our own words, in gold, large enough to
 * be read on a phone at a glance; the count comes in a moment after the text. */
const CardCount: React.FC<{ seg: Reading; local: number; layout: Layout }> = ({ seg, local, layout }) => {
  const come = interpolate(local, [0.6, 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div dir="rtl" lang="ar" style={{ position: "absolute", top: layout.sub.top - 300, left: layout.left, right: layout.right, textAlign: "center", opacity: come, transform: `scale(${0.92 + 0.08 * come})` }}>
      {seg.label ? (
        <div style={{ fontFamily: FONT.arabic, fontSize: 46, color: "rgba(255,255,255,.88)", textShadow: SHADOW, marginBottom: 14 }}>{seg.label}</div>
      ) : null}
      {seg.count ? (
        <div style={{ display: "inline-block", padding: "10px 46px", borderRadius: 60, border: `3px solid ${GOLD}`, background: "rgba(4,7,20,.55)", fontFamily: FONT.arabic, fontSize: 64, lineHeight: 1.3, color: GOLD, textShadow: SHADOW }}>
          {seg.count}
        </div>
      ) : null}
    </div>
  );
};

/** The word's screen: there whole from the first frame (the first frame is the hook), growing a little, over the clip
 * alone under a veil (the scene's drawing comes as the screen goes); the word in gold, the question and its English
 * under it; it fades out as the short's first line comes. */
export const OpeningText: React.FC<{ seg: Opening; t: number }> = ({ seg, t }) => {
  const grow = interpolate(t, [0, seg.seconds], [0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const gone = interpolate(t, [seg.seconds - 0.35, seg.seconds + 0.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: gone }}>
      <AbsoluteFill style={{ background: "rgba(4,7,20,.58)" }} />
      <div style={{ position: "absolute", top: 600, left: 90, right: 90, textAlign: "center", transform: `scale(${grow})`, transformOrigin: "50% 40%" }}>
        {/* the word alone: Amiri and Amiri Quran both draw « » as two round brackets */}
        <div dir="rtl" lang="ar" style={{ fontFamily: FONT.quran, fontSize: fit(240, seg.word, 8), lineHeight: 1.9, color: GOLD, textShadow: SHADOW }}>
          {seg.word}
        </div>
        <div dir="rtl" lang="ar" style={{ fontFamily: FONT.arabic, fontWeight: 700, fontSize: 80, lineHeight: 1.4, color: "#fff", textShadow: SHADOW, marginTop: 24 }}>
          {seg.question.ar}
        </div>
        <div style={{ fontFamily: ENGLISH, fontSize: 42, lineHeight: 1.35, color: "rgba(255,255,255,.88)", textShadow: SHADOW, marginTop: 18 }}>
          {seg.question.en}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Trial: React.FC<TrialProps> = ({ data, platform, cast }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  if (!data) throw new Error("no trial data: calculateMetadata did not run");
  // A platform with no name of its own in `handles` fails the render rather than sign with the wrong account.
  const handle = platform ? data.handles?.[platform] : data.handle;
  if (!handle) throw new Error(`no handle for the platform « ${platform} » (content/publish.yaml, handles)`);
  const t = frame / fps;
  const picture = data.picture ?? {};
  const horizon = picture.horizon ?? 1300;
  const art = data.drawing ?? data.trial;            // an English version draws what its Arabic short draws
  const lang = data.lang ?? "ar";
  const Drawing = PICTURES[art];
  if (!Drawing) throw new Error(`no picture is drawn for the trial « ${art} »`);
  const Overlay = OVERLAYS[art];
  const layout = layoutOf(art);
  // A sketch (« تخيّل لو… »): bright painted sets cut one after the other, each with its own small push; no slow growth
  // of the whole picture (its cloud border would leave the frame) and no dark veil over it.
  const sketch = layout.caption?.face === "sketch";
  const zoom = sketch || layout.still ? 1 : interpolate(frame, [0, durationInFrames], [1, 1.07]);
  // The word's screen (`opening`): what the first scene draws and writes over its clip waits until the screen is gone
  // (a scene may draw the very word asked, or something in the middle of the frame).
  const first = data.segments[0];
  const opened = first.kind === "opening" ? interpolate(t, [first.seconds - 0.35, first.seconds + 0.1], [1, 0], CLAMP) : 0;
  const latest = [...data.segments].reverse().find((s) => t >= s.start - 0.3) ?? data.segments[0];
  // A narration said over a hadith's card (`on_card`): the card goes on being drawn while the voice tells it.
  const current = latest.kind === "narration" && latest.on_card ? data.segments[data.segments.indexOf(latest) - 1] : latest;
  const show = (id: string) => sceneOpacity(data.segments, id, t);
  const since = (id: string) => data.segments.find((s) => s.scene === id)?.start ?? 0;
  const phrase = (id: string, n: number) => {
    const seg = data.segments.find((s) => s.scene === id && s.kind === "narration") as Narration | undefined;
    const said = seg ? seg.lines.flatMap((l) => l.phrases) : [];
    return seg && said[n] ? seg.start + said[n].start : since(id) + n;
  };
  // `said`: when the n-th phrase begins on a scene: the voice's phrases of its narrations, the reader's phrases of a
  // reading played phrase by phrase (a parable's drawing follows the hadith's own words).
  const saidOn = (id: string, n: number) =>
    data.segments.flatMap((s) => (s.scene !== id ? [] : s.kind === "narration" ? s.lines.flatMap((l) => l.phrases.map((p) => s.start + p.start))
      : s.kind === "reading" ? (s.phrases ?? []).map((p) => s.start + p.start) : []))[n] ?? since(id) + n;
  // A character speaks (a short with `speakers`): how open his mouth is on this frame.
  const talking = (who: string) => {
    const seg = data.segments.find((s) => s.kind === "narration" && s.speaker === who && t >= s.start && t < s.start + s.seconds) as Narration | undefined;
    return seg?.mouth?.[Math.floor((t - seg.start) * 30)] ?? 0;
  };
  return (
    <AbsoluteFill style={{ background: picture.ground ?? "#04070f" }}>
      {/* the picture: it grows slowly around the horizon, the texts never move */}
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `50% ${(horizon / H) * 100}%` }}>
        <Clip src={data.clip} clipSeconds={data.clip_seconds} picture={picture} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity: 1 - opened }}>
          <Drawing t={t} show={show} since={since} horizon={horizon} phrase={phrase} cast={cast} lang={lang} said={saidOn} recited={reciting(data.segments, t, sketch)} alone talking={talking} />
          {(PLAYED[art] ?? []).map((p, i) => <PlayedLayer key={i} p={p} t={t} segments={data.segments} show={show} since={since} phrase={phrase} lang={lang} />)}
        </svg>
      </AbsoluteFill>
      {sketch ? null : <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,7,20,${0.78 * (picture.veil ?? 1)}) 0%, rgba(4,7,20,${0.45 * (picture.veil ?? 1)}) 30%, rgba(4,7,20,.05) 52%, rgba(4,7,20,.38) 100%)` }} />}
      {Overlay ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity: 1 - opened }}>
          <Overlay t={t} show={show} since={since} horizon={horizon} phrase={phrase} cast={cast} lang={lang} />
        </svg>
      ) : null}
      {NAMED[data.trial] ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <SeriesBadge name={NAMED[data.trial][0]} n={NAMED[data.trial][1]} sketch={sketch} />
        </svg>
      ) : null}
      {data.ambience ? <Html5Audio src={staticFile(data.ambience)} /> : null}
      {data.sfx ? <Html5Audio src={staticFile(data.sfx)} /> : null}
      {data.segments.map((seg, i) =>
        seg.file ? (
          <Sequence key={i} from={Math.round(seg.start * fps)} durationInFrames={Math.ceil(seg.seconds * fps) + 2} layout="none">
            <Html5Audio src={staticFile(seg.file)} />
          </Sequence>
        ) : null,
      )}
      {current.kind === "opening" ? (
        <OpeningText seg={current} t={t} />
      ) : current.kind === "narration" && lang !== "ar" ? (
        <PhraseText seg={current} t={t} last={current === data.segments[data.segments.length - 1]} handle={handle} layout={layout} credits={creditsOf(data.segments)}
          low={data.segments.findIndex((s) => s.kind === "verse") >= 0 && data.segments.indexOf(current) > data.segments.findIndex((s) => s.kind === "verse")} />
      ) : current.kind === "narration" ? (
        <NarrationText seg={current} t={t} last={current === data.segments[data.segments.length - 1]} handle={handle} layout={layout} lang={lang}
          low={!!layout.caption?.always || (data.segments.findIndex((s) => s.kind === "verse") >= 0 && data.segments.indexOf(current) > data.segments.findIndex((s) => s.kind === "verse"))} />
      ) : current.kind === "verse" ? (
        <VerseText seg={current} t={t} layout={layout} lang={lang} />
      ) : current.kind === "reading" ? (
        <ReadingText seg={current} t={t} layout={layout} told={latest !== current && latest.kind === "narration" && (lang !== "ar" || (current.kind === "reading" && !current.en)) ? latest : undefined} />
      ) : null}
      <div style={{ position: "absolute", top: 250, right: 90, fontFamily: FONT.latin, fontWeight: 600, fontSize: 30, color: sketch ? "#fff" : GOLD, opacity: sketch ? 1 : 0.9, textShadow: sketch ? ring(4) : SHADOW }}>
        {handle}
      </div>
    </AbsoluteFill>
  );
};
