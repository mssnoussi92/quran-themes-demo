---
name: release-render
description: Render, check and hand over the videos of a film and its shorts in the model of quran-themes-demo (docs/model.md) - the renders run in the session one after the other from one bundle (each short, its TikTok version, the film), each video is looked at on sheets of frames and measured before it is sent (tools/trial/check.py), the ambience is put under the narration without rendering again, a few seconds can be re-rendered and spliced in without encoding the rest, covers, thumbnail and the texts to paste go with them, and the owner's « je valide » is recorded on their word. Use when a film and its shorts are prepared with their voice, when the owner asks for the videos or sends corrections, and when the owner validates.
---

# Render, check, hand over

## 0. The workflow `film` (the normal path)

`.github/workflows/film.yml` prepares and renders a film, its shorts and their TikTok versions in parallel
jobs (a video per job) and puts them in a **draft** release `<files>-candidate` that only the owner sees. In
service since 2026-11-11: the du'a (seven videos) took 70 minutes, the film alone 65. The first film, which
reads an old episode in `verses`, is refused: it is rendered in the session (below).

- **Dispatch** with `gh` (`gh api -X POST repos/mssnoussi92/quran-themes-demo/actions/workflows/film.yml/dispatches
  -f ref=<branch> -f "inputs[film]=<film>" -f "inputs[voice]=D" -f "inputs[only]=<id>"`: the same in a cloud session and
  on the owner's computer, `docs/local-environment.md`, §4), or from the Actions tab once the file is on the default branch. A push that changes
  the workflow file itself tries it on one short of the du'a (no inputs on a push; its draft is
  `<files>-workflow-test`).
  Inputs: `film` (required: the film's id, `qadar`, whose file is `content/trial/<film>.yaml`; a path is refused), `voice` (D), `only` (`all`, `shorts`, `film`,
  `tiktok`, or one short's id: only that short is prepared), `ambience` (true: the bed is under the narration),
  `from_run` (see below).
- **Needs** the repository secret `PIXABAY_API_KEY` (it fails at once, saying so, when it is missing), the
  voice takes already in `content/trial/takes/` (it never asks Gemini), and a film that reads the registry.
- **What you get**: the draft release with `<files>-short-<n>-<id>.mp4`, the `-tiktok` twins,
  `<files>-film-16x9.mp4`, the covers, the thumbnail, the check sheets (`sheets/`), and the texts to paste as
  the body; each video is also a run artifact for 7 days. `tools/trial/videos.py --film <film>` lists the
  expected names. If a render failed, the rest is published, the notes name what is missing and the run is
  red: re-run the failed jobs.
- **`from_run: <run id>`** (same `film`, `voice`, `only`): nothing is prepared or rendered, the draft is made
  again from that run's artifacts, in a minute. For a release step that failed, or texts to paste corrected
  after the render.
- **A run of a part adds to the draft** (`only` other than `all` and `tall`, or `add: true`): its files go into
  the draft already there, a file of the same name replaced, the others kept; `only: all` replaces the draft.
  A new short of a series is rendered alone (`only: <id>`) without touching the shorts validated before it.
  Before 2026-11-15 every run replaced the draft: `only: forgive` emptied `ayah-candidate` of its three validated
  shorts, put back from their run with `from_run` and `add: true`.
- **Check before the owner sees anything.** Download each video and its check files from the draft
  (`python3 tools/trial/release.py <files>-candidate --out video/out/<files>/ci-<n> '<files>-short-<n>-*'`; with no
  pattern it lists the draft's files), read its `-check.txt`, open its sheets, and **look at a few frames at full
  size**: a sheet shows a frame at 500 px, where a wrong glyph is invisible (« ﷺ » was an empty box in a
  whole film, 2026-11-11, and nothing on the sheets said so). A render machine has none of the session's
  fonts: `rules.py` refuses a sign the project's fonts lack, and a new kind of text on screen is still looked
  at once at full size.
- Then send the owner the videos in the conversation, or the draft's link. **The validation is still
  recorded on the owner's word** (`validated`, section 9): the workflow validates nothing.

The session path below stays valid, unchanged.

The videos of the model are rendered **in the session**, not by a workflow: the filmed clips and the
ambience recordings are not in the repository. They are sent to the owner in the conversation, and
they are in no release: tell them to keep their copies. The owner validates once, on the videos, and
only their word is recorded. The old circuit (workflow `render`, candidate, `promote`) is in
`docs/legacy/skills/release-render.md`, for a video published before.

## 1. Before

- Every short prepared with its voice, then the film (skill `new-theme`, step 7): the timelines are
  `video/public/trial/<id>-D.json`.
- `cd video && npm run typecheck`.
- **Prepare without the ambience for the first delivery** (`--no-ambience` on each `prepare.py`): the
  bed is then put under the rendered videos in two minutes (§4), and the owner can ask for another
  level or another recording without an hour of rendering. A timeline that has `ambience` plays it by
  itself: use that once the level is settled.

## 2. Render

About four frames a second on four vCPU: thirteen to twenty minutes for a short, seventy for a film
of eight minutes, and the shorts once more for TikTok. Count two hours and a half for a film and
three shorts.

```bash
cd video && export REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell   # a cloud session only; on the owner's computer leave it unset
npx remotion bundle src/index.ts --out-dir <scratchpad>/bundle          # once; again after any change to video/src or to the data (on his computer: ../build/bundle)
npx remotion render <bundle> Trial916 out/<files>-short-<n>-<id>.mp4 --concurrency=4 --crf=21 --props='{"trial":"<id>","voice":"D","data":null}'
npx remotion render <bundle> TrialFilm169 out/<files>-film-16x9.mp4 --concurrency=4 --crf=21 --props='{"film":"<film>","voice":"D","data":null}'
npx remotion render <bundle> Trial916 out/<files>-short-<n>-<id>-tiktok.mp4 --concurrency=4 --crf=21 --props='{"trial":"<id>","voice":"D","platform":"tiktok","data":null}'
```

- **One script, one render at a time, in the background**: a shell script that renders each video in
  turn and appends « done <name> exit <code> » to a status file, started with `run_in_background`;
  wait on that file with a background `until grep …; do sleep 15; done`, never with sleep in the
  foreground. Shorts first (send each as it is checked), then the film, then the TikTok versions.
- **Nothing heavy beside a render**: decoding two long videos while one rendered took its memory and
  the kernel killed it at frame 1965 of 2793. An exit code other than 0: read the render's log and
  start that video again.
- The TikTok version differs by its signature only (`@quran.words.daily`, `handles.tiktok` of
  `content/publish.yaml`): `@quran_words_daily` is someone else's account there. A platform without a
  name fails the render rather than sign with the wrong account.
- The bundle copies `video/public/`: build it after the data is final, and build another one after a
  change (a render in progress keeps reading its own).

## 3. Check each video before it is sent

```bash
python3 tools/trial/check.py video/out/<video>.mp4 --data video/public/trial/<id>-D.json
```

It prints the format, the length against the timeline, the loudness (-16 to -16.5 LUFS: every part
is levelled to -16), and writes sheets of sixteen frames chosen from the timeline: the first frame,
the middle of every segment, each subscribe reminder as it opens and once filled, the last line, the
last second. **Open every sheet** and look for:

- a line of text or a translation that leaves the frame or crosses the drawing (the first film had a
  translation of three rows cut by the bottom edge: seen on the sheet, nowhere else);
- a verse on its scene, the recited word in gold, its reference and the recitation credit;
- the right signature on each version; the page's name large under the last line of a short;
- **a face or an object drawn twice** (old eyes left under the new ones, 2026-12-28): a still cannot show it, each one
  starts from an empty page; look at the frames of the render itself, close to the faces;
- in the film: the chapter at the top left, both reminders (never over a verse or a hadith), the
  hadith's reader named, the calm picture at the end;
- a picture that did not change where the script changes scene.

`--at <seconds…>` takes the frames you name (a closer look at a doubt). What no check tells: how the
voice sounds and whether the ambience is right. Say to the owner that you did not hear the videos.

## 4. The ambience, without rendering again

Prepare again **with** the ambience (the same commands without `--no-ambience`: the timeline does
not move, the bed is written beside it), then:

```bash
python3 tools/trial/ambience.py --mix video/out/<video>.mp4 --bed video/public/trial/<id>-D-ambience.wav --out video/out/<video>-ambience.mp4
```

The picture is copied as it is, the sound is the video's plus the bed; the tool prints the loudness.
The TikTok version takes the same bed. Another level or recording (`ambience` of the short, skill
`new-scene`): prepare, mix, two minutes for seven videos. The bed is zero under every verse and
hadith or the tool stops.

## 5. A few seconds to redo in an hour of render

When a fix changes the picture of short stretches and **nothing in the timeline or the sound** (a sign
drawn wrong, a text that overflowed, a drawing), render those stretches alone and splice them in: the
rest is not encoded again, and a video the owner validated stays, frame for frame, what they validated.

```bash
npx remotion bundle src/index.ts --out-dir <scratchpad>/bundle          # with the fix
python3 tools/trial/splice.py video/out/<video>.mp4 --bundle <scratchpad>/bundle --composition Trial916 \
    --props '{"trial":"<id>","voice":"D","data":null}' --frames <first>-<last> [<first>-<last> …] --out video/out/<dir>/<video>.mp4
```

- `--frames`: seconds x 30, from the timeline (`start` of the segment, of the line). The tool widens
  each stretch to the keyframes around it (a film has one every eight seconds at most), renders it,
  copies the rest and the sound, and **proves the result** on the hash of every decoded picture:
  outside the stretches identical to the video, inside identical to the patch; it writes nothing
  otherwise. Splice the file the owner has (the one with the ambience): its sound is kept.
- Read the last lines: « the picture changes in 599-670 (2.4 s) » must be the fix and nothing else. The
  code may have moved since the video was rendered; a change elsewhere in a stretch is a difference
  the owner did not validate.
- Look at one frame of each change at full size, old and new side by side.
- It renders: one at a time, nothing heavy beside it. The first film's seven videos (a sign in a
  subtitle, eleven stretches) took forty minutes instead of two hours and a half (2026-11-11).
- If the lengths or the sound change, this is not the tool: render the whole video.

**A validated video rendered again whole** after a fix of its drawing: `uv run --with numpy python3 tools/trial/same.py
<validated>.mp4 <new>.mp4` lists the only stretches that differ; send him that list and a before / after picture, and
replace the public file (`page-files`) once he has said yes.

## 6. Covers, thumbnail, texts

```bash
npx remotion still <bundle> TrialCover916 out/<id>-cover.png --frame=45 --props='{"trial":"<id>","voice":"D","data":null}'
npx remotion still <bundle> TrialThumb169 out/<film>-thumbnail.png --frame=45 --props='{"film":"<film>","voice":"D","data":null,"panels":null}'
ffmpeg -i out/<name>.png -q:v 2 out/<name>.jpg
uv run --with pyyaml python3 tools/trial/publish.py --film <film>
```

Look at the thumbnail reduced to 170 px wide. `publish.py` writes the texts to paste: on YouTube four
cards (title, description with the line that declares the AI voice, credits with the sources quoted,
the footage and the ambience, hashtags; the film's chapters in its description); on Facebook,
Instagram and TikTok the short caption, three cards (title, the hook of `publish.hook` in Egyptian
Arabic and English with the AI voice line, 3 or 5 hashtags; owner, 2026-11-15). It stops on a title or
a caption over a platform's limit. Write the hook from the description the owner validates (a sentence
or a question of it, both languages); it is validated with the texts (`hook.validated`), and until
then the texts say so and quran-reels publishes nothing of them. Give the covers the names of `cover.file` and `thumbnail.file`: the texts cite them.

## 7. Hand over

Send each video as soon as it is checked (`SendUserFile`, with its length and its loudness in the
caption), then the covers and the file of texts. In a session on the owner's computer nothing is sent: the
videos are on his disk, give him their paths. The message the owner reads:

- what is delivered, with the lengths and the film's chapters;
- what you decided alone since their last word, and why;
- what they must judge: the voice on whole videos, the lessons and the endings, the montage and the
  reminder, the ambience, the titles and the covers;
- what you find weak, plainly, and what you would do about it;
- that the videos exist only in the conversation.

### The owner's page

The owner asked (2026-11-11) to see the films and shorts again without asking a session: a private page of
their claude.ai account, « Films et shorts à publier », with for each film and each short a light preview,
the thumbnail or cover, and every text to paste with a Copy button, one tab per platform. Refresh it whenever
a film is delivered, corrected or validated:

```bash
uv run --with pyyaml python3 tools/trial/gallery.py --film film=<dir> --film dua=<dir> --film <new>=<dir> \
    --release dua=<url of the draft release> --release <new>=<url>          # every film, the newest last
    [--tall dua=<the film in 9:16>.mp4 --release dua-9x16=<url>]            # a film's vertical version, for Facebook
```

- `<dir>` holds a film's delivered videos and stills under the names `tools/trial/videos.py` gives them
  (download a run's artifacts into one folder); `publish.out` of the film must exist (`publish.py`).
- It writes `build/gallery/` (ignored): `index.html` and `media/` (each preview under 20 MiB: a page serves
  nothing larger). Look at the page once (a screenshot of `index.html`), then publish it with the artifacts
  server from those files: `list_artifacts` finds the page by its title, `get_artifact` gives the version to
  republish over; send `index.html` and the media that changed, 64 MiB at most a call (`files.json` lists them).
- **The page holds 256 MiB.** `gallery.py` stops above it, but with witness videos its own total is not the page's:
  add what you send to the sizes `list_files` gives for the page online, less what leaves it (2026-12-04: 85 MB
  counted locally, 280 MiB for real with two new series). A film's preview is 360 px, 15 frames a second, mono
  (about 5 MB for six minutes); when the encoding of films changes, the films already on the page are encoded
  again from their public files (`page-<doc>`, `page-<doc>-9x16`) put in place of their witnesses, and sent in a
  call of their own before the page (the same paths: the page online keeps working), 64 MiB a call.
- The page says what is validated from the files (`validated`): never mark by hand. It only shows; the files to
  publish are the full ones (the draft release, or the conversation for the first film).
- **What a series leaves off the page**: a short written and not delivered yet (no video in `<dir>`), and a short
  the series gives another page only (`elsewhere` of its file: the quizzes 4 to 6, published on the test page; the
  owner, 2026-12-06: « u can delete the quiz from the page »). The tool says which; `remove` their media from the
  page online.
- **The calendar** opens the page: read from `docs/retention/calendar.md` (the hour, the week's grid, the measures
  routine, each dated row linked to its video's card), never typed in the tool; `--calendar none` leaves it out.
  When the owner says what he published, or quran-reels published it (`themes.json` of its `state` branch: since
  23 November it publishes the calendar), strike its date in that file (`~~sam. 14 nov.~~`) and republish the page:
  a struck row's videos leave it by themselves, their cards and their media (owner, 2026-11-18: « supprimer ceux qui
  sont publiés »); send `index.html` and `remove` the media `files.json` no longer lists. The page marks the next row
  itself, from the reader's date. A film delivered by another session whose videos you do not have: a witness video of
  the right length (read in its texts) and a witness still, never sent (only `index.html` is):
  `tools/trial/witness.py --out <dir> <film> …` writes them and prints the `--film` and `--tall` to give `gallery.py`.
  Which films are on the page, in which order, and their release links: read them in the page itself (`read_file` of
  the artifact with `paths: ["index.html"]` saves it to disk; its `<section class="film">` blocks, the last given
  first). Then compare the rebuilt cards with that page: the same, but for what you add or what was published.

## 8. The owner's answer

- **Corrections**: make them, check, send the videos that changed. A line changed is a script to
  validate and a text to say again (skill `narration-takes`, §5).
- **« je valide »**: write in each file `validated: { by: <owner>, on: <date>, what: [...] }` with
  exactly what they saw and heard (`voice`, `montage`, `cover` or `thumbnail`, `subscribe`, `publish`,
  `ambience`). Something added after it (an ambience, a new line) is not covered: it waits for their
  next word. The sources he validated: `python3 tools/sources/approve.py --by <owner> <id> …` (`--what recording`
  for a reading he heard). Run `publish.py` again (it says whether the texts are validated and names the final
  files), then `tools/trial/reels_reads.py docs/retention/publication-<doc>.md`: what quran-reels' own reader sees,
  each video ready or pending. Commit, push. Never on your own judgement.
- The owner publishes by hand. On YouTube: the end screen on the last twelve seconds of the film, and
  the film as the « related video » of each short. Shorts that promise a sequel go out close together.
- **The public files of the Page** (owner's decision, 2026-11-15): once the videos and their texts are
  validated, run the workflow `page-files` on `main` with the publication texts concerned (e.g.
  `dua dua-9x16`). It copies the files each text names from the draft `<doc>-candidate` into the
  public pre-release `page-<doc>`, which quran-reels publishes from at 19:00 (Facebook, Instagram,
  TikTok draft, following `docs/retention/calendar.md`; YouTube stays by hand). After a correction of a
  validated video, run it again for that text: the Page publishes what `page-<doc>` holds.

## 9. Record

`docs/history.md` (one task entry at the end: what was delivered, decided, validated), `CLAUDE.md` (only
« Où on en est », kept current and short), `docs/model.md` if a setting or
a catalog changed, `docs/themes.md`; commit and push on the session's branch.
