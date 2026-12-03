// Fonts shipped in public/fonts/ (SIL Open Font License, see the OFL-*.txt files next to them).
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT = {
  /** Quran text (Uthmani, Hafs). */
  quran: "Amiri Quran",
  /** Narration and hadith texts in Arabic. */
  arabic: "Amiri",
  /** English: translations, subtitles, references. */
  latin: "Lora",
  /** The chalk style's hand (docs/styles.md): ruqaa, the handwriting of Egyptians. An Arabic subset
   * (letters, the digits ٠ to ٩, « ، ؟ ! »): the other signs (… . : « ») fall back to Amiri. */
  ruqaa: "Aref Ruqaa",
  /** The titles and speech bubbles of the sketches (« تخيّل لو… », Takhayyal.tsx): Cairo Black, heavy as on the sketch
   * thumbnails the owner sent. Two subsets, two families: the Arabic one, then the Latin one for digits and signs. */
  sketch: "Cairo",
  sketchLatin: "Cairo Latin",
} as const;

const FILES = [
  { family: FONT.quran, file: "AmiriQuran-Regular.ttf", weight: "400" },
  { family: FONT.arabic, file: "Amiri-Regular.ttf", weight: "400" },
  { family: FONT.arabic, file: "Amiri-Bold.ttf", weight: "700" },
  { family: FONT.latin, file: "Lora.ttf", weight: "400" },
  { family: FONT.ruqaa, file: "lab/aref-ruqaa-arabic-400-normal.woff2", weight: "400" },
  { family: FONT.ruqaa, file: "lab/aref-ruqaa-arabic-700-normal.woff2", weight: "700" },
  { family: FONT.sketch, file: "lab/cairo-arabic-900-normal.woff2", weight: "900" },
  { family: FONT.sketchLatin, file: "lab/cairo-latin-900-normal.woff2", weight: "900" },
];

let loading: Promise<void[]> | null = null;

/** Loads every font once; the render waits for them (delayRender inside loadFont). */
export const loadFonts = () => {
  loading ??= Promise.all(
    FILES.map(({ family, file, weight }) => loadFont({ family, url: staticFile(`fonts/${file}`), weight })),
  );
  return loading;
};
