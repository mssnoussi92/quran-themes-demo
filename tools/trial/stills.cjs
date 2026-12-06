// Many stills from one bundle. `npx remotion still` bundles the project for each image (about two minutes each on
// four cores); this bundles once, then draws every frame asked for. Run it from video/:
//
//   node ../tools/trial/stills.cjs <bundle-dir> <out-dir> <composition> <job> [<job> ...]
//
// A job is one of
//   <id>:<frame>[,<frame>...]       frames of a short (Trial916, TrialCover916…) or of a film (TrialFilm…: its id)
//                                   -> <out-dir>/<id>-<frame, five digits>.jpg
//   <name>=<json props>[@<frame>]   one still of any composition with its own props (a thumbnail, a character's sheet)
//                                   -> <out-dir>/<name>.jpg
//
// VOICE: the voice of the timeline to read (default D; X for a draft without voice).
// SCALE: default 0.5 for the frames of a video (they are looked at on sheets, tools/trial/sheet.py), 1 for a props job.
// REMOTION_BROWSER_EXECUTABLE: the browser of a cloud session (CLAUDE.md); unset on a laptop, Remotion uses its own.
// The bundle copies video/public: keep one, and build it after the data is final (docs/model.md).
const path = require("path");
const { createRequire } = require("module");

const req = createRequire(path.join(process.cwd(), "package.json"));
const { bundle } = req("@remotion/bundler");
const { renderStill, selectComposition } = req("@remotion/renderer");

const parse = (job, composition, voice) => {
  const eq = job.indexOf("=");
  const colon = job.indexOf(":");
  if (eq > 0 && (colon < 0 || eq < colon)) {
    const m = job.slice(eq + 1).match(/^(.*\})@(\d+)$/s);
    const props = JSON.parse(m ? m[1] : job.slice(eq + 1));
    return { name: () => job.slice(0, eq), inputProps: props, frames: [m ? Number(m[2]) : 0], scale: 1, quality: 90 };
  }
  if (colon <= 0) throw new Error(`a job is <id>:<frame>[,<frame>...] or <name>=<json props>[@<frame>]: ${job}`);
  const id = job.slice(0, colon);
  const frames = job.slice(colon + 1).split(",").map(Number);
  if (frames.some((f) => !Number.isInteger(f) || f < 0)) throw new Error(`frames are whole numbers: ${job}`);
  const key = composition.startsWith("TrialFilm") || composition.startsWith("TrialThumb") ? "film" : "trial";
  return {
    name: (f) => `${id}-${String(f).padStart(5, "0")}`,
    inputProps: { [key]: id, voice, data: null },
    frames,
    scale: 0.5,
    quality: 85,
  };
};

(async () => {
  const [, , bundleArg, outDirArg, composition, ...jobs] = process.argv;
  if (!composition || !jobs.length) {
    console.error("usage: node ../tools/trial/stills.cjs <bundle-dir> <out-dir> <composition> <job> [<job> ...]");
    process.exit(2);
  }
  // relative to where it is run (video/): webpack refuses a relative bundle directory (2026-12-06, ../build/bundle)
  const out = path.resolve(bundleArg);
  const outDir = path.resolve(outDirArg);
  const voice = process.env.VOICE || "D";
  const plans = jobs.map((job) => parse(job, composition, voice));     // a job written wrong stops before the bundle
  const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || null;
  const serveUrl = await bundle({
    entryPoint: path.join(process.cwd(), "src/index.ts"),
    outDir: out,
    publicDir: path.join(process.cwd(), "public"),
  });
  for (const plan of plans) {
    const comp = await selectComposition({ serveUrl, id: composition, inputProps: plan.inputProps, browserExecutable });
    for (const frame of plan.frames) {
      const output = path.join(outDir, `${plan.name(frame)}.jpg`);
      await renderStill({
        composition: comp, serveUrl, output, frame, inputProps: plan.inputProps, browserExecutable,
        imageFormat: "jpeg", jpegQuality: plan.quality, scale: Number(process.env.SCALE || plan.scale),
      });
      console.log(output);
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });
