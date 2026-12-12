// Google Analytics 4 Event Tracker for CSS Clamp Generator

export function trackEvent(action: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  try {
    window.gtag("event", action, params);
  } catch (error) {
    console.error("Failed to send GA4 event", error);
  }
}

export function trackClampCreated(params: {
  minSizePx: number;
  maxSizePx: number;
  minViewportPx: number;
  maxViewportPx: number;
  source: "input" | "preset";
  presetName?: string;
}) {
  trackEvent("clamp_created", {
    min_size_px: params.minSizePx,
    max_size_px: params.maxSizePx,
    min_viewport_px: params.minViewportPx,
    max_viewport_px: params.maxViewportPx,
    change_source: params.source,
    ...(params.presetName ? { preset_name: params.presetName } : {}),
  });
}

/**
 * Fired on Copy CSS or Copy Value Only.
 * Structured so `copy_clamp` is easy to mark as a Key Event in GA4.
 */
export function trackCopyClamp(params: {
  copyType: "css_declaration" | "value_only";
}) {
  trackEvent("copy_clamp", {
    event_category: "Conversion",
    event_label:
      params.copyType === "value_only" ? "Copy Clamp Value Only" : "Copy Clamp CSS",
    value: 1,
    copy_type: params.copyType,
  });
}
