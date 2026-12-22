/** Pure viewport geometry shared by workspace state, analysis and renderers.
 * No React, scene construction, curriculum, storage or browser side effects.
 */
export interface Viewport {
  cx: number;
  cy: number;
  spanX: number;
  spanY: number;
}

export const initialViewport: Viewport = {cx: 0, cy: 0, spanX: 12, spanY: 10};

export function boundViewport(v: Viewport): Viewport {
  const clamp = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(max, Number.isFinite(n) ? n : 0));
  return {
    cx: clamp(v.cx, -50, 50),
    cy: clamp(v.cy, -50, 50),
    spanX: clamp(v.spanX, .5, 80),
    spanY: clamp(v.spanY, .5, 80),
  };
}

export function bounds(v: Viewport) {
  return {
    left: v.cx - v.spanX / 2,
    right: v.cx + v.spanX / 2,
    bottom: v.cy - v.spanY / 2,
    top: v.cy + v.spanY / 2,
  };
}

export function zoom(v: Viewport, factor: number): Viewport {
  return boundViewport({...v, spanX: v.spanX * factor, spanY: v.spanY * factor});
}

export function pan(v: Viewport, dx: number, dy: number): Viewport {
  return boundViewport({...v, cx: v.cx + dx * v.spanX, cy: v.cy + dy * v.spanY});
}
