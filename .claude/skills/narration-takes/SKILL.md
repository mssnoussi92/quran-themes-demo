---
name: narration-takes
description: Get the narration of a short or a film said by the voice the owner chose (Gemini 3.8 Flash TTS, Algieba, Egyptian Arabic) inside the free tier of ten requests a day - one text file and one request per short, one for the film's own lines, the take kept in the repository and never asked for again; find every phrase of the text in that one long take (tools/audio/align.py), check what was said, tighten the pauses, and put every correction in a single request. Use once the owner has validated a script, when a take must be redone, and to budget the voice of a film before it is written.
---

# Narration takes

The owner chose the voice by ear (2026-11-11): **Gemini 3.8 Flash TTS, voice `Algieba`, in Egyptian**,
label `D`. The fallback, if the free tier ends, is VoiceTut `Mohammed`, label `V`
(`docs/legacy/skills/narration-takes.md`). The voice never says a verse: verses are recited. A hadith
is read by a real reader (skill `find-hadith-recording`).

## The budget is the method

- The free tier gives **10 requests a day for this model, per Google project** (not per key); each
  model has its own counter; it comes back at midnight, Pacific time. In practice the counter is not
  strict: a request refused « for the day » passed a few minutes later. Do not count on it.
- So: **one request says one whole text**. A short is one text (thirteen to fifteen lines, about 65 s
  of voice in a request); the film's own lines are one text; the film reuses the shorts' takes line by
  line (`reuse`) and asks for nothing more. A film and five shorts: six requests.
- **The text is validated by the owner before the request** (skill `new-theme`, step 4). Work on the
  pictures with a draft (`--draft`, no voice) until then.
- **A take made is kept** (`content/trial/takes/`, FLAC, committed) and never asked for again.
- One voice for the narration; a short with characters who speak has one more voice per character, each its own
  text and its own request (§8). Never a second Google project or account to get more requests; never a paid tier
  without the owner's word (zero spending).

## 1. The voice text

`content/voice-test/NN-trial-<id>.txt` (`text:` of the short or of the film names it without `.txt`):

- first line, the direction given to the voice, never spoken; copy it from `20-trial-boat.txt`:
  `# style: A calm, warm storyteller telling a story to a friend, in Egyptian colloquial Arabic (Cairo). …`
- then every narration line of the file, in order, one per line, identical to the `ar` of the YAML
  (`prepare.py` stops on any difference).

The pauses come from the writing: the voice pauses at each « … » and between two lines.

## 2. One request

The key is the repository secret `GEMINI_API_KEY`: it is never typed in a conversation, never
printed, and only the workflow `voice-test` uses it. Push the text first (the workflow reads the
branch), then dispatch the workflow `voice-test` on that branch with `gh` (the same command in a cloud session
and on the owner's computer; `docs/local-environment.md`, §4):

```bash
R=repos/mssnoussi92/quran-themes-demo
gh api -X POST $R/actions/workflows/voice-test.yml/dispatches -f ref=<branch> \
  -f "inputs[voicetut_speakers]=none" -f "inputs[gemini_voices]=D=Algieba" \
  -f "inputs[gemini_texts]=content/voice-test/NN-trial-<id>.txt" -f "inputs[gemini_max_requests]=1"
```

- `voicetut_speakers: "none"`: an empty value starts five VoiceTut jobs nobody asked for.
- `gemini_texts` takes several files, space-separated: one request each. Set `gemini_max_requests` to
  the number you mean to spend; the run refuses to start above it.
- Count before you dispatch: what was already asked today, from wherever it was asked (a cloud session, the
  owner's computer, book-vs-science while it shares the key): the day starts at 08:00 UTC.
  `gh api "$R/actions/workflows/voice-test.yml/runs?per_page=16" --jq '.workflow_runs[] | [.id, .created_at, .status, .conclusion] | @tsv'`

Wait in the background, not with sleep in the foreground:

```bash
for i in $(seq 1 40); do s=$(gh api $R/actions/runs/<id> --jq '.status + " " + (.conclusion // "")'); \
  case "$s" in completed*) echo "$s"; exit 0;; esac; sleep 30; done; echo timeout
```

A request refused (429) leaves the takes already made in the release; read the job's log
(`gh api $R/actions/runs/<id>/jobs --jq '.jobs[] | [.id, .name, .conclusion] | @tsv'`, then
`gh api $R/actions/jobs/<job>/logs`), wait, and dispatch **that text only** once more. Tell the owner what was spent.

## 3. Keep the take

The run attaches `D-trial-<id>.flac` (the label, then the text's name without its number) to the
pre-release `voice-test-latest`:

```bash
python3 tools/trial/release.py voice-test-latest --out content/trial/takes 'D-trial-<id>.flac'    # no pattern: its files
ffprobe -v error -show_entries format=duration -of csv=p=0 content/trial/takes/D-trial-<id>.flac
```

Commit it at once: a later run of the same text replaces the file in the release.

## 4. Find every phrase, and check what was said

```bash
uv run --with faster-whisper==1.1.1 --with numpy tools/audio/align.py content/trial/takes/D-trial-<id>.flac content/voice-test/NN-trial-<id>.txt
```

One line per phrase: where it starts in the take, the pause before it, the share of its letters
Whisper heard, and what Whisper heard when that is not everything. `!!` marks a phrase mostly not
heard: a line the voice changed, skipped or said twice.

- Whisper's spelling is not the voice's fault (hamza forms, « ﷺ », an Egyptian ق heard as ء): read
  what it heard before you call a line wrong.
- A phrase said straight after a one-word question (« السر؟ ») has no pause of its own before it: it
  starts where the question ends, not at the pause before the question.
- **Two phrases at the same second** is the sign to look for in the list. Two causes were met and are
  handled since 2026-11-11 (`tests/test_align.py`): a one-word phrase (« شكرًا. ») given the long pause
  that follows it, so that it appeared after the voice had said it; two phrases said in one breath
  (« نقول: ده تعبي… ») given the same pause. A third since 2026-11-13: a word Whisper heard short (« قده » for « قدها »)
  lent its missing letter to the next word, which then counted as said by the phrase before (« التالتة: »
  took the start of the phrase after it, `stone`); a word now belongs to the phrase that has most of its letters. If it comes back, print Whisper's words and the silences
  around that second before anything is rendered.
- « warning: no pause before « … » » from `prepare.py`: a segment starts at a phrase with no pause found
  before it, so the cut would fall on Whisper's word boundary, which puts the pause inside the next
  word and clips the word before. Since 2026-11-11 a pause that is not silence (a breath, lifted by
  the levelling) is looked for at higher floors, and the warning should not come back; if it does,
  look at the envelope around that second before rendering, never render over it.
- **An English take** (the TikTok channel): `align.py --lang en`; without it Whisper hears Arabic and invents it.
- **A phrase written before it is said, in a take of one short line** (2026-12-06, « وإنت… مرتبك كام؟ », three
  seconds): the voice drew « وإنت… » out for a second, Whisper timed the word at 0.4 s and gave its tail to the next
  one, so the punchline was placed 1.3 s early with « no pause ». Read the timeline `prepare.py` prints against the
  envelope (`python3 tools/audio/listen.py --envelope <take>`): when a phrase after a « … » has no pause and the
  envelope shows one further on, set it in the short's file, `pauses: { <voice text>: { <phrase, counted from 1>:
  [start, end] } }` (docs/model.md); `prepare.py` refuses a stretch that is not quiet in the take, so a new take of
  the text makes the setting fail until it is read again or removed. Tell the owner which phrase was set by hand.
- **Whisper drops a short last word** (same take: « كام؟ », 0.3 s, written by Whisper on neither of two takes). Before
  asking for the text again, cut the take just before its last syllable and transcribe that: if the whole word before
  is still heard, the syllable is another word, said short. Say so to the owner, who hears it on the video; a third
  take is one more request of the day's ten.
- **Words said outside the text** (`!! … said, and in no line of the text`, since 2026-11-30): the voice
  may go on past a line. After « بس ربنا قال: » it said 53:39 itself (`saay`), and every phrase was still
  found. The voice never says the Quran: cut that stretch out of the take (between the silences around it,
  nothing else touched), commit, align again, and tell the owner; or ask for the text once more.
- Whisper says whether the words are there. It does not say whether the voice is good: a voice the
  owner found « very bad » was transcribed without a fault. The owner's ear judges the voice, on the
  whole videos.

Then prepare the short (`tools/trial/prepare.py --trial <id> --voice D --takes content/trial/takes
--clip <clip>`): it cuts the take between its segments, in the pauses, and **tightens them**: at most
0.5 s of silence inside a line and 0.7 s between two lines, the middle of the pause removed (the voice
holds up to 1.5 s at each « … »). Read the timeline it prints: each phrase with the second it is
said. Two phrases at the same second: one was not found.

## 5. A line to redo

There is no patch: a text is one take. Fix the line (the owner validates a changed line), then ask
for **that whole text again, one request**, with every correction of that text in it. Several texts
to redo: one run, one request each, on the same day's budget. The old take stays in the history.

A word the voice says wrong: skill `voice-spelling`.

## 6. The film

Its own lines are one text (`text:` of the film's file) and one request. The lines it takes from a
short (`reuse: <short>.<narration>`) are cut from that short's take: nothing to ask. So the shorts'
takes come first, and the film is prepared after them (`prepare.py --film <film> --voice D --takes
content/trial/takes`).

## 7. What the owner validates

The voice heard on the whole videos (`validated`, `what: [voice, …]`), never a take on its own, and
never by you. Until then a take can be replaced.

## 8. Several voices in one short (« فيه ناس كده », 2026-12-04)

A sketch with dialogue: each character has a voice of his own, the narrator keeps `D`. `docs/model.md`, « Plusieurs
voix dans un short ».

- **The file**: `speakers: { H: { text: 153-trial-hasud-hasud, who: hasud }, … }`, each label in `voices` with the
  voice's name; a narration a character says carries `voice: H`. One voice text per voice
  (`content/voice-test/NNN-trial-<id>-<who>.txt`): its style line says it is ONE character (who he is, how he speaks),
  that each line is a separate reply with a clear silence after it, and that only the written lines are said, never a
  verse nor a hadith. `rules.py` checks each text against the lines of its voice.
- **The budget**: one request per voice, so a short with three characters and a narrator costs four. Count the day's
  requests of both repositories before dispatching (book-vs-science shares the key while its own is not made).
- **One run per voice**: `gemini_voices: "H=Fenrir"`, `gemini_texts: content/voice-test/153-trial-hasud-hasud.txt`,
  `gemini_max_requests: "1"`. The take is `H-trial-hasud-hasud.flac` in the release `voice-test-latest`: download it
  into `content/trial/takes/`, commit, align (`tools/audio/align.py <take> <text>`).
- **Dispatch the runs one after the other**, each once the one before has finished: the workflow's concurrency group
  (`voice-test`) keeps one run going and one waiting, and a new run cancels the one waiting (2026-12-07: five runs
  dispatched at once, three cancelled before any request; nothing spent, but they had to be dispatched again).
- **Choosing a voice** is the owner's ear: send him each character's take as an MP3 as soon as it is made, with the
  voice's name; a voice he dislikes is asked again with another name, the next day if the quota is spent. The voices
  are validated on the whole video like the narrator's.
- **A short line said alone** (two words) is where a voice drifts: check the alignment of every phrase, and listen
  for words outside the text (`!! … said, and in no line of the text`).
- `prepare.py` takes each line from the take of its voice; `--draft --takes content/trial/takes` plays the voices
  already recorded and keeps the others silent, to time the pictures before the last takes are made.
