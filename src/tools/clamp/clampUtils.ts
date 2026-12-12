export interface ClampConfig {
  minViewportPx: number;
  maxViewportPx: number;
  minSizePx: number;
  maxSizePx: number;
  rootPx: number;
}

export interface ClampCalculationResult {
  isValid: boolean;
  isFixedSize: boolean;
  errorMsg: string | null;
  minRem: number;
  maxRem: number;
  interceptRem: number;
  slopeVw: number;
  clampValue: string;
  cssDeclaration: string;
}

export function clampNum(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundDec(val: number, decimals = 3): number {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(val * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatUnit(val: number, unit: "rem" | "vw"): string {
  return `${roundDec(val, 3)}${unit}`;
}

export function calculateClamp(config: ClampConfig): ClampCalculationResult {
  const { minViewportPx, maxViewportPx, minSizePx, maxSizePx, rootPx } = config;
  const safeRoot = rootPx > 0 ? rootPx : 16;

  if (!Number.isFinite(minViewportPx) || !Number.isFinite(maxViewportPx) || !Number.isFinite(minSizePx) || !Number.isFinite(maxSizePx) || safeRoot <= 0) {
    return {
      isValid: false,
      isFixedSize: false,
      errorMsg: "Please enter valid positive numbers for screens and font sizes.",
      minRem: 0,
      maxRem: 0,
      interceptRem: 0,
      slopeVw: 0,
      clampValue: "",
      cssDeclaration: "",
    };
  }

  if (minViewportPx >= maxViewportPx) {
    return {
      isValid: false,
      isFixedSize: false,
      errorMsg: `Smallest screen (${minViewportPx}px) must be narrower than largest screen (${maxViewportPx}px). Swap or adjust those screen widths.`,
      minRem: 0,
      maxRem: 0,
      interceptRem: 0,
      slopeVw: 0,
      clampValue: "",
      cssDeclaration: "",
    };
  }

  if (minSizePx > maxSizePx) {
    return {
      isValid: false,
      isFixedSize: false,
      errorMsg: `Size on small screens (${minSizePx}px) is larger than size on large screens (${maxSizePx}px). Swap those sizes or increase the large screen size.`,
      minRem: 0,
      maxRem: 0,
      interceptRem: 0,
      slopeVw: 0,
      clampValue: "",
      cssDeclaration: "",
    };
  }

  const minRem = roundDec(minSizePx / safeRoot, 3);
  const maxRem = roundDec(maxSizePx / safeRoot, 3);

  if (minSizePx === maxSizePx) {
    const fixed = formatUnit(minRem, "rem");
    return {
      isValid: true,
      isFixedSize: true,
      errorMsg: null,
      minRem,
      maxRem,
      interceptRem: minRem,
      slopeVw: 0,
      clampValue: fixed,
      cssDeclaration: `font-size: ${fixed};`,
    };
  }

  const slope = (maxSizePx - minSizePx) / (maxViewportPx - minViewportPx);
  const slopeVw = roundDec(slope * 100, 3);
  const interceptPx = minSizePx - slope * minViewportPx;
  const interceptRem = roundDec(interceptPx / safeRoot, 3);

  let preferredExpr: string;
  if (interceptRem === 0) {
    preferredExpr = formatUnit(slopeVw, "vw");
  } else if (interceptRem > 0) {
    preferredExpr = `${formatUnit(interceptRem, "rem")} + ${formatUnit(slopeVw, "vw")}`;
  } else {
    preferredExpr = `${formatUnit(slopeVw, "vw")} - ${formatUnit(Math.abs(interceptRem), "rem")}`;
  }

  const clampValue = `clamp(${formatUnit(minRem, "rem")}, ${preferredExpr}, ${formatUnit(maxRem, "rem")})`;

  return {
    isValid: true,
    isFixedSize: false,
    errorMsg: null,
    minRem,
    maxRem,
    interceptRem,
    slopeVw,
    clampValue,
    cssDeclaration: `font-size: ${clampValue};`,
  };
}

export function evaluateFluidSizePx(widthPx: number, config: ClampConfig): number {
  const { minViewportPx, maxViewportPx, minSizePx, maxSizePx } = config;
  if (minSizePx >= maxSizePx) return minSizePx;
  if (minViewportPx >= maxViewportPx) return minSizePx;
  if (widthPx <= minViewportPx) return minSizePx;
  if (widthPx >= maxViewportPx) return maxSizePx;
  const t = (widthPx - minViewportPx) / (maxViewportPx - minViewportPx);
  return roundDec(minSizePx + t * (maxSizePx - minSizePx), 2);
}
