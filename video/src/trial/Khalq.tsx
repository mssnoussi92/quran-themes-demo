// « أعطى كل شيء خلقه » (docs/scripts/khalq.md; the owner's choice of 2026-12-27: « Blender, vraie 3D »): the picture is one
// clay video, drawn picture by picture on the times of the short's own voices (tools/clay/<id>.py, the workflow clay), and
// played as the short's clip. Here, only what is written over it: the title of the first picture, in the heavy letters of
// the sketches, and the veil that makes the verse and the hadith's card readable while the bee goes on building.
import React from "react";
import { SketchTitle, TAKHAYYAL_LAYOUTS } from "./Takhayyal";
import type { Drawn, LayoutOverride } from "./Trial";

const [W, H] = [1080, 1920];

/** Dark where the text is, clear lower down, where the bee is at work. */
const Veil: React.FC<{ k: number; id: string }> = ({ k, id }) =>
  k <= 0 ? null : (
    <g opacity={k}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0e05" stopOpacity={0.66} />
          <stop offset="0.42" stopColor="#1a0e05" stopOpacity={0.70} />
          <stop offset="0.60" stopColor="#1a0e05" stopOpacity={0.30} />
          <stop offset="1" stopColor="#1a0e05" stopOpacity={0.36} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
    </g>
  );

const Nahla: Drawn = ({ show, recited = 0, titled, alone }) => (
  <>
    {(titled || alone) && show("street") > 0.5 ? (
      <SketchTitle x={540} y={446} lines={[{ text: "إنت نحلة", size: 138 }, { text: "ولا دبّانة؟!", band: true, size: 138 }]} />
    ) : null}
    <Veil k={titled ? 0 : recited} id="khalq-veil" />
  </>
);

export const KHALQ_PICTURES: Record<string, Drawn> = { nahla: Nahla };
export const KHALQ_LAYOUTS: Record<string, LayoutOverride> = { nahla: { ...TAKHAYYAL_LAYOUTS.tharwa, cardRoom: 570 } };      // the card ends above the bee's wings
export const KHALQ_NAMED: Record<string, [string, string]> = { nahla: ["أعطى كل شيء خلقه", "1"] };
