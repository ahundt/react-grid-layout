// Platform-agnostic mathematical functions for react-grid-layout
// Extracted from react-grid-layout/lib/calculateUtils.js with TypeScript and worklet compatibility
// These functions work identically on web and React Native

import { GridConfig, Position, LayoutItem } from './types';

/**
 * Helper for generating column width
 * Directly ported from react-grid-layout/lib/calculateUtils.js lines 14-19
 * 
 * @param gridConfig Grid configuration parameters
 * @returns Column width in pixels
 */
export function calcGridColWidth(gridConfig: GridConfig): number {
  // Input validation to prevent crashes
  if (!gridConfig) {
    throw new Error('gridConfig is required');
  }
  
  const { margin, containerPadding, width, cols } = gridConfig;
  
  // Defensive programming for edge cases
  if (cols <= 0) {
    throw new Error('cols must be positive');
  }
  
  if (width < 0) {
    throw new Error('width must be non-negative');
  }
  
  return (
    (width - margin[0] * (cols - 1) - containerPadding[0] * 2) / cols
  );
}

/**
 * Worklet-compatible version for React Native performance on UI thread
 * Uses 'worklet' directive for React Native Reanimated 4.x
 */
export const calcGridColWidthWorklet = (gridConfig: GridConfig): number => {
  'worklet';
  
  // Input validation for worklet context
  if (!gridConfig) {
    return 0; // Worklets should return safe defaults, not throw
  }
  
  const { margin, containerPadding, width, cols } = gridConfig;
  
  if (cols <= 0 || width < 0) {
    return 0;
  }
  
  return (
    (width - margin[0] * (cols - 1) - containerPadding[0] * 2) / cols
  );
};

/**
 * Calculate grid item width or height in pixels from grid units
 * Ported from react-grid-layout/lib/calculateUtils.js lines 25-35
 * 
 * This can be called as:
 * calcGridItemWHPx(w, colWidth, margin[0]) for width
 * calcGridItemWHPx(h, rowHeight, margin[1]) for height
 */
export function calcGridItemWHPx(
  gridUnits: number,
  colOrRowSize: number,
  marginPx: number
): number {
  // Handle edge cases defensively
  if (!Number.isFinite(gridUnits)) return gridUnits;
  if (gridUnits < 0) return 0; // Negative positions should return 0, not negative values
  if (colOrRowSize < 0) return 0; // Negative sizes should return 0
  
  return Math.round(
    colOrRowSize * gridUnits + Math.max(0, gridUnits - 1) * marginPx
  );
}

/**
 * Return position on the page given an x, y, w, h.
 * left, top, width, height are all in pixels.
 * Ported from react-grid-layout/lib/calculateUtils.js lines 47-90
 * 
 * @param gridConfig Grid configuration parameters
 * @param x X coordinate in grid units
 * @param y Y coordinate in grid units  
 * @param w Width in grid units
 * @param h Height in grid units
 * @param state Optional state object for dragging/resizing (web compatibility)
 * @returns Object containing pixel coordinates
 */
export function calcGridItemPosition(
  gridConfig: GridConfig,
  x: number,
  y: number,
  w: number,
  h: number,
  state?: any
): Position {
  const { margin, containerPadding, rowHeight } = gridConfig;
  const colWidth = calcGridColWidth(gridConfig);
  const out: any = {};

  // If resizing, use the exact width and height as returned from resizing callbacks.
  if (state && state.resizing) {
    out.width = Math.round(state.resizing.width);
    out.height = Math.round(state.resizing.height);
  }
  // Otherwise, calculate from grid units.
  else {
    out.width = calcGridItemWHPx(w, colWidth, margin[0]);
    out.height = calcGridItemWHPx(h, rowHeight, margin[1]);
  }

  // If dragging, use the exact width and height as returned from dragging callbacks.
  if (state && state.dragging) {
    out.top = Math.round(state.dragging.top);
    out.left = Math.round(state.dragging.left);
  } else if (
    state &&
    state.resizing &&
    typeof state.resizing.top === "number" &&
    typeof state.resizing.left === "number"
  ) {
    out.top = Math.round(state.resizing.top);
    out.left = Math.round(state.resizing.left);
  }
  // Otherwise, calculate from grid units.
  else {
    out.top = Math.round((rowHeight + margin[1]) * y + containerPadding[1]);
    out.left = Math.round((colWidth + margin[0]) * x + containerPadding[0]);
  }

  return out as Position;
}

/**
 * Worklet-compatible version for React Native performance
 */
export const calcGridItemPositionWorklet = (
  gridConfig: GridConfig,
  x: number,
  y: number,
  w: number,
  h: number
): Position => {
  'worklet';
  const { margin, containerPadding, rowHeight } = gridConfig;
  const colWidth = calcGridColWidthWorklet(gridConfig);
  
  return {
    left: Math.round((colWidth + margin[0]) * x + containerPadding[0]),
    top: Math.round((rowHeight + margin[1]) * y + containerPadding[1]),
    width: Math.round(colWidth * w + Math.max(0, w - 1) * margin[0]),
    height: Math.round(rowHeight * h + Math.max(0, h - 1) * margin[1])
  };
};

/**
 * Translate x and y coordinates from pixels to grid units.
 * Ported from react-grid-layout/lib/calculateUtils.js lines 101-121
 * 
 * @param gridConfig Grid configuration parameters
 * @param top Top position (relative to parent) in pixels
 * @param left Left position (relative to parent) in pixels
 * @param w W coordinate in grid units
 * @param h H coordinate in grid units
 * @returns x and y in grid units
 */
export function calcXY(
  gridConfig: GridConfig,
  top: number,
  left: number,
  w: number,
  h: number
): { x: number, y: number } {
  const { margin, containerPadding, cols, rowHeight, maxRows } = gridConfig;
  const colWidth = calcGridColWidth(gridConfig);

  // left = containerPaddingX + x * (colWidth + marginX)
  // x * (colWidth + marginX) = left - containerPaddingX
  // x = (left - containerPaddingX) / (colWidth + marginX)
  let x = Math.round((left - containerPadding[0]) / (colWidth + margin[0]));
  let y = Math.round((top - containerPadding[1]) / (rowHeight + margin[1]));

  // Capping
  x = clamp(x, 0, cols - w);
  y = clamp(y, 0, maxRows - h);
  return { x, y };
}

/**
 * Given a height and width in pixel values, calculate grid units.
 * Ported from react-grid-layout/lib/calculateUtils.js lines 133-160
 * 
 * @param gridConfig Grid configuration parameters
 * @param width Width in pixels
 * @param height Height in pixels  
 * @param x X coordinate in grid units
 * @param y Y coordinate in grid units
 * @param handle Resize handle identifier
 * @returns w, h as grid units
 */
export function calcWH(
  gridConfig: GridConfig,
  width: number,
  height: number,
  x: number,
  y: number,
  handle: string
): { w: number, h: number } {
  const { margin, maxRows, cols, rowHeight } = gridConfig;
  const colWidth = calcGridColWidth(gridConfig);

  // width = colWidth * w - (margin * (w - 1))
  // ...
  // w = (width + margin) / (colWidth + margin)
  let w = Math.round((width + margin[0]) / (colWidth + margin[0]));
  let h = Math.round((height + margin[1]) / (rowHeight + margin[1]));

  // Capping
  let _w = clamp(w, 0, cols - x);
  let _h = clamp(h, 0, maxRows - y);
  if (["sw", "w", "nw"].indexOf(handle) !== -1) {
    _w = clamp(w, 0, cols);
  }
  if (["nw", "n", "ne"].indexOf(handle) !== -1) {
    _h = clamp(h, 0, maxRows);
  }
  return { w: _w, h: _h };
}

/**
 * Utility function similar to _.clamp
 * Ported from react-grid-layout/lib/calculateUtils.js lines 163-169
 */
export function clamp(
  num: number,
  lowerBound: number,
  upperBound: number
): number {
  return Math.max(Math.min(num, upperBound), lowerBound);
}