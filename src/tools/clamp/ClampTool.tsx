import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Braces,
  Check,
  Code2,
  Copy,
  Info,
  Monitor,
  ShieldCheck,
  Smartphone,
  Tablet,
} from "lucide-react";
import {
  calculateClamp,
  clampNum,
  evaluateFluidSizePx,
  type ClampConfig,
} from "./clampUtils";
import { CLAMP_PRESETS, INITIAL_CLAMP_PRESET, type ClampPreset } from "./presets";
import { trackClampCreated, trackCopyClamp } from "./analytics";

type CopyKey = "css" | "value" | null;

const MAX_CARD_FONT_PX = 56;

export default function ClampTool() {
  const [config, setConfig] = useState<ClampConfig>(INITIAL_CLAMP_PRESET.config);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    INITIAL_CLAMP_PRESET.id
  );
  const [testWidthPx, setTestWidthPx] = useState<number>(900);
  const [copiedKey, setCopiedKey] = useState<CopyKey>(null);

  // Numeric draft buffers so backspacing inputs works smoothly
  const [drafts, setDrafts] = useState<Record<keyof ClampConfig, string>>({
    minViewportPx: String(INITIAL_CLAMP_PRESET.config.minViewportPx),
    maxViewportPx: String(INITIAL_CLAMP_PRESET.config.maxViewportPx),
    minSizePx: String(INITIAL_CLAMP_PRESET.config.minSizePx),
    maxSizePx: String(INITIAL_CLAMP_PRESET.config.maxSizePx),
    rootPx: String(INITIAL_CLAMP_PRESET.config.rootPx),
  });

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const calc = useMemo(() => calculateClamp(config), [config]);

  const midpointPx = useMemo(
    () => Math.round((config.minViewportPx + config.maxViewportPx) / 2),
    [config.maxViewportPx, config.minViewportPx]
  );

  const previewWidths = useMemo(
    () => [
      {
        id: "phone",
        label: "Small screen",
        widthPx: config.minViewportPx,
        icon: Smartphone,
        computedPx: evaluateFluidSizePx(config.minViewportPx, config),
      },
      {
        id: "tablet",
        label: "Midpoint screen",
        widthPx: midpointPx,
        icon: Tablet,
        computedPx: evaluateFluidSizePx(midpointPx, config),
      },
      {
        id: "desktop",
        label: "Large screen",
        widthPx: config.maxViewportPx,
        icon: Monitor,
        computedPx: evaluateFluidSizePx(config.maxViewportPx, config),
      },
    ],
    [config, midpointPx]
  );

  const customPreviewPx = useMemo(
    () => evaluateFluidSizePx(testWidthPx, config),
    [config, testWidthPx]
  );

  const updateField = (
    field: keyof ClampConfig,
    val: number,
    syncDraft = true
  ) => {
    const nextConfig: ClampConfig = { ...config, [field]: val };
    setConfig(nextConfig);
    setActivePresetId(null);
    if (syncDraft) {
      setDrafts((prev) => ({ ...prev, [field]: String(val) }));
    }
    trackClampCreated({
      minSizePx: nextConfig.minSizePx,
      maxSizePx: nextConfig.maxSizePx,
      minViewportPx: nextConfig.minViewportPx,
      maxViewportPx: nextConfig.maxViewportPx,
      source: "input",
    });
  };

  const handleNumberInput = (
    field: keyof ClampConfig,
    raw: string,
    min: number,
    max: number
  ) => {
    setDrafts((prev) => ({ ...prev, [field]: raw }));
    if (raw.trim() === "") return;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    // Let user type multi-digit numbers (e.g. "16" or "1440") without clamping mid-keystroke
    if (parsed >= min && parsed <= max) {
      updateField(field, Math.round(parsed), false);
    }
  };

  const handleNumberBlur = (
    field: keyof ClampConfig,
    min: number,
    max: number
  ) => {
    const raw = drafts[field];
    const parsed = Number(raw);
    const valid = Number.isFinite(parsed) && raw.trim() !== ""
      ? Math.round(clampNum(parsed, min, max))
      : config[field];
    setDrafts((prev) => ({ ...prev, [field]: String(valid) }));
    if (valid !== config[field]) {
      updateField(field, valid, true);
    }
  };

  const handleApplyPreset = (preset: ClampPreset) => {
    setConfig(preset.config);
    setDrafts({
      minViewportPx: String(preset.config.minViewportPx),
      maxViewportPx: String(preset.config.maxViewportPx),
      minSizePx: String(preset.config.minSizePx),
      maxSizePx: String(preset.config.maxSizePx),
      rootPx: String(preset.config.rootPx),
    });
    setActivePresetId(preset.id);
    setTestWidthPx(
      Math.round((preset.config.minViewportPx + preset.config.maxViewportPx) / 2)
    );
    trackClampCreated({
      minSizePx: preset.config.minSizePx,
      maxSizePx: preset.config.maxSizePx,
      minViewportPx: preset.config.minViewportPx,
      maxViewportPx: preset.config.maxViewportPx,
      source: "preset",
      presetName: preset.name,
    });
  };

  const setTemporaryCopied = (key: CopyKey) => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopiedKey(key);
    copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1800);
  };

  const writeClipboard = async (text: string, key: CopyKey) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setTemporaryCopied(key);
  };

  const handleCopy = (type: "css" | "value") => {
    if (!calc.isValid) return;
    const payload = type === "css" ? calc.cssDeclaration : calc.clampValue;
    void writeClipboard(payload, type === "css" ? "css" : "value");
    trackCopyClamp({
      copyType: type === "css" ? "css_declaration" : "value_only",
    });
  };

  const scrubMin = Math.max(200, Math.min(320, config.minViewportPx - 40));
  const scrubMax = Math.max(1600, config.maxViewportPx + 160);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Presets Bar */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4F4E55]">
            Quick Presets (360px to 1440px)
          </p>
          <div className="flex items-center gap-2 text-xs text-[#4F4E55]">
            <label htmlFor="clamp-root-px" className="font-medium">
              Root size (1rem =
            </label>
            <input
              id="clamp-root-px"
              data-testid="root-px-input"
              type="number"
              min={8}
              max={32}
              value={drafts.rootPx}
              onChange={(e) => handleNumberInput("rootPx", e.target.value, 8, 32)}
              onBlur={() => handleNumberBlur("rootPx", 8, 32)}
              aria-label="Root font size in pixels (default 16px)"
              className="w-14 rounded-lg border border-[#E5E1D6] bg-white px-2 py-1 font-mono text-xs font-bold text-[#0B0B0D] text-center focus:border-[#176E64] focus:outline-none"
            />
            <span className="font-medium">px)</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CLAMP_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={`preset-${preset.id}`}
                aria-pressed={active}
                onClick={() => handleApplyPreset(preset)}
                className={`rounded-xl border p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64] ${
                  active
                    ? "border-[#176E64] bg-white shadow-xs ring-1 ring-[#176E64]/30"
                    : "border-[#E5E1D6] bg-white hover:border-[#176E64]/60"
                }`}
              >
                <p className="text-xs sm:text-sm font-bold text-[#0B0B0D]">
                  {preset.name}
                </p>
                <p className="font-mono text-[11px] text-[#176E64] font-semibold mt-0.5">
                  {preset.rangeLabel}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Controls Grid */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-7 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Smallest screen */}
          <div className="space-y-2.5 rounded-xl bg-[#F4F2EC]/60 border border-[#E5E1D6] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="clamp-min-vw-num"
                className="text-xs sm:text-sm font-bold text-[#0B0B0D]"
              >
                Smallest screen
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="clamp-min-vw-num"
                  data-testid="min-vw-number"
                  type="number"
                  min={200}
                  max={2400}
                  value={drafts.minViewportPx}
                  onChange={(e) =>
                    handleNumberInput("minViewportPx", e.target.value, 200, 2400)
                  }
                  onBlur={() => handleNumberBlur("minViewportPx", 200, 2400)}
                  aria-label="Smallest screen width in pixels"
                  className="w-20 rounded-lg border border-[#E5E1D6] bg-white px-2 py-1 font-mono text-xs sm:text-sm font-bold text-[#0B0B0D] text-center focus:border-[#176E64] focus:outline-none"
                />
                <span className="font-mono text-xs text-[#4F4E55]">px</span>
              </div>
            </div>
            <input
              id="clamp-min-vw-slider"
              data-testid="min-vw-slider"
              type="range"
              min={240}
              max={1000}
              step={10}
              value={clampNum(config.minViewportPx, 240, 1000)}
              onChange={(e) =>
                updateField("minViewportPx", Number(e.target.value))
              }
              aria-label="Smallest screen width slider"
              className="w-full h-2 rounded-full cursor-pointer accent-[#176E64]"
            />
            <p className="text-[11px] text-[#4F4E55]">
              Default 360px (phones) — stops shrinking below this width
            </p>
          </div>

          {/* Largest screen */}
          <div className="space-y-2.5 rounded-xl bg-[#F4F2EC]/60 border border-[#E5E1D6] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="clamp-max-vw-num"
                className="text-xs sm:text-sm font-bold text-[#0B0B0D]"
              >
                Largest screen
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="clamp-max-vw-num"
                  data-testid="max-vw-number"
                  type="number"
                  min={200}
                  max={2400}
                  value={drafts.maxViewportPx}
                  onChange={(e) =>
                    handleNumberInput("maxViewportPx", e.target.value, 200, 2400)
                  }
                  onBlur={() => handleNumberBlur("maxViewportPx", 200, 2400)}
                  aria-label="Largest screen width in pixels"
                  className="w-20 rounded-lg border border-[#E5E1D6] bg-white px-2 py-1 font-mono text-xs sm:text-sm font-bold text-[#0B0B0D] text-center focus:border-[#176E64] focus:outline-none"
                />
                <span className="font-mono text-xs text-[#4F4E55]">px</span>
              </div>
            </div>
            <input
              id="clamp-max-vw-slider"
              data-testid="max-vw-slider"
              type="range"
              min={600}
              max={2000}
              step={10}
              value={clampNum(config.maxViewportPx, 600, 2000)}
              onChange={(e) =>
                updateField("maxViewportPx", Number(e.target.value))
              }
              aria-label="Largest screen width slider"
              className="w-full h-2 rounded-full cursor-pointer accent-[#176E64]"
            />
            <p className="text-[11px] text-[#4F4E55]">
              Default 1440px (desktops) — stops growing above this width
            </p>
          </div>

          {/* Size on small screens */}
          <div className="space-y-2.5 rounded-xl bg-[#F4F2EC]/60 border border-[#E5E1D6] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="clamp-min-size-num"
                className="text-xs sm:text-sm font-bold text-[#0B0B0D]"
              >
                Size on small screens
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="clamp-min-size-num"
                  data-testid="min-size-number"
                  type="number"
                  min={8}
                  max={180}
                  value={drafts.minSizePx}
                  onChange={(e) =>
                    handleNumberInput("minSizePx", e.target.value, 8, 180)
                  }
                  onBlur={() => handleNumberBlur("minSizePx", 8, 180)}
                  aria-label="Font size on small screens in pixels"
                  className="w-20 rounded-lg border border-[#E5E1D6] bg-white px-2 py-1 font-mono text-xs sm:text-sm font-bold text-[#0B0B0D] text-center focus:border-[#176E64] focus:outline-none"
                />
                <span className="font-mono text-xs text-[#4F4E55]">px</span>
              </div>
            </div>
            <input
              id="clamp-min-size-slider"
              data-testid="min-size-slider"
              type="range"
              min={10}
              max={96}
              step={1}
              value={clampNum(config.minSizePx, 10, 96)}
              onChange={(e) => updateField("minSizePx", Number(e.target.value))}
              aria-label="Font size on small screens slider"
              className="w-full h-2 rounded-full cursor-pointer accent-[#176E64]"
            />
            <p className="text-[11px] text-[#4F4E55]">
              Minimum size reached at {config.minViewportPx}px wide
            </p>
          </div>

          {/* Size on large screens */}
          <div className="space-y-2.5 rounded-xl bg-[#F4F2EC]/60 border border-[#E5E1D6] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="clamp-max-size-num"
                className="text-xs sm:text-sm font-bold text-[#0B0B0D]"
              >
                Size on large screens
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="clamp-max-size-num"
                  data-testid="max-size-number"
                  type="number"
                  min={8}
                  max={220}
                  value={drafts.maxSizePx}
                  onChange={(e) =>
                    handleNumberInput("maxSizePx", e.target.value, 8, 220)
                  }
                  onBlur={() => handleNumberBlur("maxSizePx", 8, 220)}
                  aria-label="Font size on large screens in pixels"
                  className="w-20 rounded-lg border border-[#E5E1D6] bg-white px-2 py-1 font-mono text-xs sm:text-sm font-bold text-[#0B0B0D] text-center focus:border-[#176E64] focus:outline-none"
                />
                <span className="font-mono text-xs text-[#4F4E55]">px</span>
              </div>
            </div>
            <input
              id="clamp-max-size-slider"
              data-testid="max-size-slider"
              type="range"
              min={12}
              max={120}
              step={1}
              value={clampNum(config.maxSizePx, 12, 120)}
              onChange={(e) => updateField("maxSizePx", Number(e.target.value))}
              aria-label="Font size on large screens slider"
              className="w-full h-2 rounded-full cursor-pointer accent-[#176E64]"
            />
            <p className="text-[11px] text-[#4F4E55]">
              Maximum size reached at {config.maxViewportPx}px wide
            </p>
          </div>
        </div>

        {/* Validation Error or Fixed-Size Notice */}
        {calc.errorMsg && (
          <div
            role="alert"
            data-testid="clamp-error"
            className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-red-900"
          >
            <AlertCircle
              className="h-5 w-5 shrink-0 text-red-600 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm font-semibold">{calc.errorMsg}</p>
          </div>
        )}

        {calc.isValid && calc.isFixedSize && (
          <div
            role="status"
            data-testid="clamp-fixed-notice"
            className="rounded-xl border border-[#176E64]/30 bg-[#EBF7F5] p-3.5 flex items-center gap-2.5 text-[#0B0B0D]"
          >
            <Info className="h-4 w-4 shrink-0 text-[#176E64]" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium">
              Size on small and large screens are both {config.minSizePx}px — outputs a fixed{" "}
              <span className="font-mono font-bold">{calc.clampValue}</span> size.
            </p>
          </div>
        )}
      </div>

      {/* Output Code Block & Copy Buttons */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-[#176E64]" aria-hidden="true" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#0B0B0D]">
              Generated CSS Clamp
            </h3>
          </div>
          <span className="font-mono text-[11px] text-[#4F4E55]">
            Calculated at {config.rootPx}px root
          </span>
        </div>

        {calc.isValid ? (
          <div className="rounded-2xl bg-[#0B0B0D] p-4 sm:p-6 space-y-3 overflow-x-auto">
            <div>
              <p className="font-mono text-[11px] text-white/60 mb-1">
                Full CSS declaration:
              </p>
              <pre
                data-testid="clamp-css-output"
                className="font-mono text-sm sm:text-base font-bold text-[#F4F2EC] whitespace-pre-wrap break-all"
              >
                {calc.cssDeclaration}
              </pre>
            </div>
            <div className="border-t border-white/10 pt-3">
              <p className="font-mono text-[11px] text-white/60 mb-1">
                Value only (for CSS variables or Tailwind text-[...]):
              </p>
              <code
                data-testid="clamp-value-output"
                className="font-mono text-xs sm:text-sm text-[#5CE1CF] break-all"
              >
                {calc.clampValue}
              </code>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#E5E1D6] bg-[#F4F2EC]/70 p-6 text-center text-xs sm:text-sm text-[#4F4E55]">
            Fix the highlighted values above to generate a valid CSS clamp() expression.
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="copy-clamp-css-btn"
            disabled={!calc.isValid}
            onClick={() => handleCopy("css")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176E64] hover:bg-[#115E59] px-5 py-3 text-xs sm:text-sm font-bold text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0D]"
          >
            {copiedKey === "css" ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy CSS</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="copy-clamp-value-btn"
            disabled={!calc.isValid}
            onClick={() => handleCopy("value")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E1D6] bg-[#F4F2EC] hover:border-[#176E64] hover:bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#0B0B0D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64]"
          >
            {copiedKey === "value" ? (
              <>
                <Check className="h-4 w-4 text-[#176E64]" aria-hidden="true" />
                <span className="text-[#176E64]">Copied</span>
              </>
            ) : (
              <>
                <Braces className="h-4 w-4 text-[#176E64]" aria-hidden="true" />
                <span>Copy Value Only</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Preview at Multiple Viewport Widths + Interactive Drag Width Slider */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#0B0B0D]">
              Live Size Preview Across Screens
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4E55]">
              Exact calculated pixel sizes across mobile, midpoint, and desktop widths.
            </p>
          </div>
        </div>

        {/* 3 Viewport Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {previewWidths.map((card) => {
            const Icon = card.icon;
            const isScaled = card.computedPx > MAX_CARD_FONT_PX;
            const renderFontPx = isScaled ? MAX_CARD_FONT_PX : card.computedPx;
            return (
              <div
                key={card.id}
                data-testid={`preview-card-${card.id}`}
                className="rounded-2xl border border-[#E5E1D6] bg-white p-5 flex flex-col justify-between gap-4 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E5E1D6] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B0B0D]">
                    <Icon className="h-3.5 w-3.5 text-[#176E64]" aria-hidden="true" />
                    <span>
                      {card.label} ({card.widthPx}px)
                    </span>
                  </span>
                  <span
                    data-testid={`preview-size-${card.id}`}
                    className="font-mono text-xs font-bold text-[#176E64] bg-[#EBF7F5] px-2 py-0.5 rounded-lg"
                  >
                    {card.computedPx}px
                  </span>
                </div>

                <p
                  className="font-bold tracking-tight text-[#0B0B0D] leading-[1.12] break-words"
                  style={{ fontSize: `${renderFontPx}px` }}
                >
                  A brand people trust cleanly.
                </p>

                {isScaled && (
                  <p className="text-[11px] font-medium text-[#4F4E55] bg-[#F4F2EC] rounded-lg px-2.5 py-1.5">
                    Preview capped at {MAX_CARD_FONT_PX}px to fit this card cleanly — true output
                    size is {card.computedPx}px.
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Interactive Width Scrub Bar */}
        <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="clamp-test-width"
              className="text-xs sm:text-sm font-bold text-[#0B0B0D]"
            >
              Drag to inspect any screen width
            </label>
            <div className="flex items-center gap-2">
              <span
                data-testid="scrub-width-readout"
                className="font-mono text-xs font-semibold text-[#4F4E55] bg-[#F4F2EC] px-2.5 py-1 rounded-lg"
              >
                Screen: {testWidthPx}px
              </span>
              <span
                data-testid="scrub-size-readout"
                className="font-mono text-xs font-bold text-white bg-[#176E64] px-2.5 py-1 rounded-lg"
              >
                {customPreviewPx}px
              </span>
            </div>
          </div>

          <input
            id="clamp-test-width"
            data-testid="scrub-width-slider"
            type="range"
            min={scrubMin}
            max={scrubMax}
            step={1}
            value={clampNum(testWidthPx, scrubMin, scrubMax)}
            onChange={(e) => setTestWidthPx(Number(e.target.value))}
            className="w-full h-2 rounded-full cursor-pointer accent-[#176E64]"
          />

          <div className="rounded-xl border border-[#E5E1D6] bg-[#F4F2EC]/50 p-4 overflow-hidden">
            <p
              className="font-bold tracking-tight text-[#0B0B0D] leading-[1.12] break-words transition-[font-size] duration-75"
              style={{
                fontSize: `${Math.min(customPreviewPx, 80)}px`,
              }}
            >
              Fluid headlines at {testWidthPx}px
            </p>
            {customPreviewPx > 80 && (
              <p className="mt-2 text-[11px] text-[#4F4E55]">
                Preview visually capped at 80px to fit card — true calculated size is{" "}
                {customPreviewPx}px.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Prominent Privacy Badge */}
      <div className="rounded-2xl border border-[#176E64]/25 bg-[#EBF7F5] p-4 sm:p-5 flex items-center justify-center gap-3 text-center">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#176E64]" aria-hidden="true" />
        <p className="text-xs sm:text-sm font-semibold text-[#0B0B0D]">
          100% private. Nothing is uploaded, the maths happens in your browser.
        </p>
      </div>
    </div>
  );
}
