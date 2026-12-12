import type { ClampConfig } from "./clampUtils";

export interface ClampPreset {
  id: string;
  name: string;
  rangeLabel: string;
  config: ClampConfig;
}

export const CLAMP_PRESETS: ClampPreset[] = [
  {
    id: "body",
    name: "Body Text",
    rangeLabel: "16 to 18px",
    config: {
      minViewportPx: 360,
      maxViewportPx: 1440,
      minSizePx: 16,
      maxSizePx: 18,
      rootPx: 16,
    },
  },
  {
    id: "subheading",
    name: "Subheading",
    rangeLabel: "20 to 28px",
    config: {
      minViewportPx: 360,
      maxViewportPx: 1440,
      minSizePx: 20,
      maxSizePx: 28,
      rootPx: 16,
    },
  },
  {
    id: "heading",
    name: "Heading",
    rangeLabel: "28 to 44px",
    config: {
      minViewportPx: 360,
      maxViewportPx: 1440,
      minSizePx: 28,
      maxSizePx: 44,
      rootPx: 16,
    },
  },
  {
    id: "hero",
    name: "Hero Headline",
    rangeLabel: "36 to 72px",
    config: {
      minViewportPx: 360,
      maxViewportPx: 1440,
      minSizePx: 36,
      maxSizePx: 72,
      rootPx: 16,
    },
  },
];

// Initial load state: Heading preset immediately
export const INITIAL_CLAMP_PRESET = CLAMP_PRESETS[2];
