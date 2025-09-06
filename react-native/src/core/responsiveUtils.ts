// Platform-agnostic responsive utility functions for react-grid-layout
// Ported from react-grid-layout/lib/responsiveUtils.js with TypeScript
// These functions handle breakpoint management and responsive layout generation

import { cloneLayout, compact, correctBounds } from './utils';
import { CompactType, Layout } from './types';

export type Breakpoint = string;
export type DefaultBreakpoints = "lg" | "md" | "sm" | "xs" | "xxs";

export type ResponsiveLayout<T extends Breakpoint = Breakpoint> = {
  readonly [breakpoint in T]?: Layout;
};

export type Breakpoints<T extends Breakpoint = Breakpoint> = {
  readonly [breakpoint in T]: number;
};

export type OnLayoutChangeCallback = (
  layout: Layout,
  layouts: { [key: string]: Layout }
) => void;

/**
 * Given a width, find the highest breakpoint that matches is valid for it (width > breakpoint).
 * Ported from react-grid-layout/lib/responsiveUtils.js lines 30-41
 *
 * @param breakpoints Breakpoints object (e.g. {lg: 1200, md: 960, ...})
 * @param width Screen width
 * @returns Highest breakpoint that is less than width
 */
export function getBreakpointFromWidth(
  breakpoints: Breakpoints<Breakpoint>,
  width: number
): Breakpoint {
  const sorted = sortBreakpoints(breakpoints);
  let matching = sorted[0];
  for (let i = 1, len = sorted.length; i < len; i++) {
    const breakpointName = sorted[i];
    // Use >= instead of > to match original behavior for edge cases
    if (width >= breakpoints[breakpointName]) matching = breakpointName;
  }
  return matching;
}

/**
 * Given a breakpoint, get the # of cols set for it.
 * Ported from react-grid-layout/lib/responsiveUtils.js lines 49-61
 * 
 * @param breakpoint Breakpoint name
 * @param cols Map of breakpoints to cols
 * @returns Number of cols
 */
export function getColsFromBreakpoint(
  breakpoint: Breakpoint,
  cols: Breakpoints<Breakpoint>
): number {
  if (!cols[breakpoint]) {
    throw new Error(
      "ResponsiveReactGridLayout: `cols` entry for breakpoint " +
        breakpoint +
        " is missing!"
    );
  }
  return cols[breakpoint];
}

/**
 * Given existing layouts and a new breakpoint, find or generate a new layout.
 * Ported from react-grid-layout/lib/responsiveUtils.js lines 77-102
 *
 * This finds the layout above the new one and generates from it, if it exists.
 *
 * @param layouts Existing layouts
 * @param breakpoints All breakpoints
 * @param breakpoint New breakpoint
 * @param lastBreakpoint Last breakpoint (for fallback)
 * @param cols Column count at new breakpoint
 * @param compactType Whether or not to compact the layout vertically
 * @returns New layout
 */
export function findOrGenerateResponsiveLayout(
  layouts: ResponsiveLayout<Breakpoint>,
  breakpoints: Breakpoints<Breakpoint>,
  breakpoint: Breakpoint,
  lastBreakpoint: Breakpoint,
  cols: number,
  compactType: CompactType
): Layout {
  // If it already exists, just return it.
  if (layouts[breakpoint]) return cloneLayout(layouts[breakpoint]);
  // Find or generate the next layout
  let layout = layouts[lastBreakpoint];
  const breakpointsSorted = sortBreakpoints(breakpoints);
  const breakpointsAbove = breakpointsSorted.slice(
    breakpointsSorted.indexOf(breakpoint)
  );
  for (let i = 0, len = breakpointsAbove.length; i < len; i++) {
    const b = breakpointsAbove[i];
    if (layouts[b]) {
      layout = layouts[b];
      break;
    }
  }
  layout = cloneLayout(layout || []); // clone layout so we don't modify existing items
  return compact(correctBounds(layout, { cols: cols }), compactType, cols);
}

/**
 * Given breakpoints, return an array of breakpoints sorted by width. This is usually
 * e.g. ['xxs', 'xs', 'sm', ...]
 * Ported from react-grid-layout/lib/responsiveUtils.js lines 111-118
 *
 * @param breakpoints Key/value pair of breakpoint names to widths
 * @returns Sorted breakpoints
 */
export function sortBreakpoints(
  breakpoints: Breakpoints<Breakpoint>
): Array<Breakpoint> {
  const keys: Array<string> = Object.keys(breakpoints);
  return keys.sort(function (a, b) {
    return breakpoints[a] - breakpoints[b];
  });
}