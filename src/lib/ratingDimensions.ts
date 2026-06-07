import type { TeaEntry } from "../types";

/** Every star row we collect; order is form + card + averages. */
export const RATING_DEFINITIONS = [
  {
    key: "aroma",
    label: "Aroma",
    abbrev: "A",
    hint: "How the tea smells once it’s steeped—floral, grassy, toasty, malty, fruity, etc.",
  },
  {
    key: "taste",
    label: "Taste",
    abbrev: "T",
    hint: "Flavor on your tongue while you sip—not just strong vs weak, but what you actually taste.",
  },
  {
    key: "mouthfeel",
    label: "Mouthfeel",
    abbrev: "M",
    hint: "How it feels in your mouth: light or full-bodied, smooth, drying, creamy, or rough on the tongue.",
  },
  {
    key: "finish",
    label: "Finish",
    abbrev: "F",
    hint: "What happens after you swallow—how flavors linger or fade, and the aftertaste (clean, sweet, bitter, metallic, etc.).",
  },
  {
    key: "sweetness",
    label: "Sweetness",
    abbrev: "S",
    hint: "Natural sweetness or pleasant roundness vs harsh bitterness, strong astringency, or flat flavor.",
  },
  {
    key: "overall",
    label: "Overall",
    abbrev: "O",
    hint: "Your gut verdict for the whole cup—would you happily brew this again?",
  },
] as const;

export type RatingKey = (typeof RATING_DEFINITIONS)[number]["key"];

export function entryAvg(e: TeaEntry): number {
  let s = 0;
  for (const d of RATING_DEFINITIONS) {
    s += e[d.key];
  }
  return s / RATING_DEFINITIONS.length;
}

/** Short line for results tables, e.g. "A4 T3 M4 F5 S3 O4". */
export function compactScoreLine(e: TeaEntry): string {
  return RATING_DEFINITIONS.map((d) => `${d.abbrev}${e[d.key]}`).join(" ");
}
