// Covers of the trial videos (docs/retention.md, 2026-11-11), proposed to the owner:
// - TrialCover916: the 9:16 cover of a short (Reels, TikTok, Shorts), the scene of its story, its title in
//   large and a tag above it (`cover` of content/trial/<id>.yaml). Title and silhouette stay inside the square
//   in the middle of the frame: that is what a profile grid shows.
// - TrialThumb169: the YouTube thumbnail of the long film (1280x720), the three stories side by side (the
//   first on the right, as Arabic is read), the name of the story in large (`thumbnail` of film.yaml).
// Same rules as the other thumbnails: readable at 170 px wide, three to five words, nothing in the bottom
// right corner of the 16:9 one (YouTube writes the duration there). Session only, like the trial itself.
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { FONT, loadFonts } from "../fonts";
import { Clip, GOLD, H, LAYOUTS, NAMED, PICTURES, SeriesBadge, W, ring } from "./Trial";
import type { TrialData } from "./Trial";

loadFonts();

export const INK_SHADOW = "0 4px 30px rgba(4,7,20,.95), 0 0 80px rgba(4,7,20,.8)";

const load = async (trial: string, voice: string, signal: AbortSignal) => {
  const res = await fetch(staticFile(`trial/${trial}-${voice}.json`), { signal });
  if (!res.ok) throw new Error(`public/trial/${trial}-${voice}.json is missing: run tools/trial/prepare.py (--draft is enough)`);
  return (await res.json()) as TrialData;
};

/** The picture of a short at one of its scenes: its clip, what is drawn over it, the same veil as in the video.
 * `cover.at`: the second of the clip, as the short plays it, that the cover shows (the sun of the first short of
 * Dhul-Qarnayn is above the frame when the clip starts, and low over the water a minute and a half later). */
const Scene: React.FC<{ data: TrialData; scene: string; cast?: string; titled?: boolean }> = ({ data, scene, cast, titled }) => {
  const picture = data.picture ?? {};
  const { fps } = useVideoConfig();
  const Drawing = PICTURES[data.drawing ?? data.trial];      // an English version draws what its Arabic short draws
  if (!Drawing) throw new Error(`no picture is drawn for the trial « ${data.drawing ?? data.trial} »`);
  return (
    <AbsoluteFill style={{ width: W, height: H, background: picture.ground ?? "#04070f" }}>
      <Sequence from={-Math.round((data.cover?.at ?? 0) * fps)} layout="none">
        <Clip src={data.clip} clipSeconds={data.clip_seconds} picture={picture} />
      </Sequence>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Drawing t={2} show={(id) => (id === scene ? 1 : 0)} since={() => 0} horizon={picture.horizon ?? 1300} cast={cast} lang={data.lang ?? "ar"} titled={titled} />
      </svg>
    </AbsoluteFill>
  );
};

export const Tag: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div dir="rtl" lang="ar" style={{ display: "inline-block", padding: `${size * 0.16}px ${size * 0.6}px ${size * 0.26}px`, borderRadius: size * 0.36, background: GOLD, color: "#141006", fontFamily: FONT.arabic, fontWeight: 700, fontSize: size, lineHeight: 1.3 }}>
    {text}
  </div>
);

/** `platform`: where the page has another name (content/publish.yaml, `handles`), the cover is signed with it (the
 * quizzes of the test page on Meta, 2026-11-18), as the video is (Trial.tsx). */
export type CoverProps = { trial: string; voice: string; cast?: string; platform?: string; data: TrialData | null };
export const coverMetadata: CalculateMetadataFunction<CoverProps> = async ({ props, abortSignal }) => ({
  props: { ...props, data: await load(props.trial, props.voice, abortSignal) },
});

export const TrialCover: React.FC<CoverProps> = ({ data, cast, platform }) => {
  if (!data) throw new Error("no trial data: calculateMetadata did not run");
  if (!data.cover) throw new Error(`content/trial/${data.trial}.yaml has no cover`);
  // A platform with no name of its own in `handles` fails the render rather than sign with the wrong account.
  const handle = platform ? data.handles?.[platform] : data.handle;
  if (!handle) throw new Error(`no handle for the platform « ${platform} » (content/publish.yaml, handles)`);
  const { scene, title, tag } = data.cover;
  // A sketch (« تخيّل لو… », 2026-12-03): its first image is its cover, as on the sketch thumbnails the owner sent: the
  // scene with the title it draws itself (heavy yellow letters, a red band), the series badge and the page's name as the
  // video shows them; no veil and no second title (`cover.title` says the same words: publish.py and the page read it).
  if (LAYOUTS[data.drawing ?? data.trial]?.caption?.face === "sketch") {
    const named = NAMED[data.trial];
    return (
      <AbsoluteFill style={{ background: "#04070f" }}>
        <Scene data={data} scene={scene} cast={cast} titled />
        {named ? (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <SeriesBadge name={named[0]} n={named[1]} sketch />
          </svg>
        ) : null}
        <div style={{ position: "absolute", top: 250, right: 90, fontFamily: FONT.latin, fontWeight: 600, fontSize: 30, color: "#fff", textShadow: ring(4) }}>{handle}</div>
      </AbsoluteFill>
    );
  }
  // A title may be cut in two lines by « \n » (the long quote of quiz 11 was half the size of the others): its size
  // is that of its longest line. A title without one is sized as before.
  const longest = Math.max(...title.split("\n").map((line) => line.length));
  // An English version (the TikTok channel): its title in the Latin face, left to right (a Latin letter is about 0.5 em).
  const latin = (data.lang ?? "ar") !== "ar";
  const size = Math.round(Math.min(latin ? 104 : 190, (W - 120) / (longest * (latin ? 0.5 : 0.43)) * (latin ? 1.9 : 1)));
  const veil = data.picture?.veil ?? 1;      // a picture in full daylight keeps a day sky behind its title
  return (
    <AbsoluteFill style={{ background: "#04070f" }}>
      <Scene data={data} scene={scene} cast={cast} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,7,20,${0.82 * veil}) 0%, rgba(4,7,20,${0.62 * veil}) 34%, rgba(4,7,20,.06) 56%, rgba(4,7,20,.45) 100%)` }} />
      <div style={{ position: "absolute", top: data.cover.top ?? 450, left: 50, right: 50, textAlign: "center" }}>
        {latin ? (
          <div style={{ display: "inline-block", padding: "8px 30px 12px", borderRadius: 18, background: GOLD, color: "#141006", fontFamily: FONT.latin, fontWeight: 600, fontSize: 44, lineHeight: 1.3 }}>{tag}</div>
        ) : <Tag text={tag} size={50} />}
        <div dir={latin ? "ltr" : "rtl"} lang={latin ? "en" : "ar"} style={{ marginTop: 26, fontFamily: latin ? FONT.latin : FONT.arabic, fontWeight: latin ? 600 : 700, fontSize: size, lineHeight: 1.35, color: "#fff", textShadow: INK_SHADOW, textWrap: "balance", whiteSpace: "pre-line" }}>
          {title}
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 300, left: 0, right: 0, textAlign: "center", fontFamily: FONT.latin, fontWeight: 600, fontSize: 36, color: GOLD, opacity: 0.92, textShadow: INK_SHADOW }}>
        {handle}
      </div>
    </AbsoluteFill>
  );
};

export const THUMB = { width: 1280, height: 720 };
type Film = { title: { ar: string; en: string }; handle: string; thumbnail: { title: string; tag: string; panels: string[] } };
/** `film`: the id of the film (content/trial/<id>.yaml; the first one is « film »); `data`: its thumbnail, loaded. */
export type ThumbProps = { film: string; voice: string; data: Film | null; panels: TrialData[] | null };
export const thumbMetadata: CalculateMetadataFunction<ThumbProps> = async ({ props, abortSignal }) => {
  const res = await fetch(staticFile(`trial/${props.film}.json`), { signal: abortSignal });
  if (!res.ok) throw new Error(`public/trial/${props.film}.json is missing: run tools/trial/prepare.py --film ${props.film}`);
  const data = (await res.json()) as Film;
  const panels = await Promise.all(data.thumbnail.panels.map((trial) => load(trial, props.voice, abortSignal)));
  return { props: { ...props, data, panels } };
};

export const TrialThumb: React.FC<ThumbProps> = ({ data: film, panels }) => {
  if (!film || !panels) throw new Error("no film data: calculateMetadata did not run");
  const width = THUMB.width / panels.length;
  // Each panel is the 9:16 picture of a short, reduced and a little enlarged around what is drawn (`focus` of
  // its cover: the height of the middle of the subject in the picture), which sits at two thirds of the height.
  const scale = (width / W) * 1.15;
  return (
    <AbsoluteFill style={{ background: "#04070f" }}>
      {panels.map((data, i) => (
        // the first story on the right
        <div key={data.trial} style={{ position: "absolute", top: 0, left: THUMB.width - (i + 1) * width, width, height: THUMB.height, overflow: "hidden" }}>
          <div style={{ position: "absolute", top: THUMB.height * 0.66 - (data.cover?.focus ?? 1200) * scale, left: (width - W * scale) / 2, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Scene data={data} scene={data.cover?.scene ?? ""} />
          </div>
          {i > 0 ? <div style={{ position: "absolute", top: 0, bottom: 0, right: -2, width: 4, background: GOLD, opacity: 0.85 }} /> : null}
        </div>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,20,.9) 0%, rgba(4,7,20,.72) 30%, rgba(4,7,20,.12) 52%, rgba(4,7,20,.3) 100%)" }} />
      <div style={{ position: "absolute", top: 22, left: 30, right: 30, textAlign: "center" }}>
        <Tag text={film.thumbnail.tag} size={60} />
        <div dir="rtl" lang="ar" style={{ marginTop: -6, fontFamily: FONT.arabic, fontWeight: 700, fontSize: 176, lineHeight: 1.25, color: "#fff", textShadow: INK_SHADOW }}>
          {film.thumbnail.title}
        </div>
      </div>
    </AbsoluteFill>
  );
};
