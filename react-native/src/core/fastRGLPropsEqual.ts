// Fast props comparison for React Grid Layout performance optimization
// Ported from react-grid-layout/lib/fastRGLPropsEqual.js
// Uses proper fast-equals library exactly as original implementation

import { deepEqual } from 'fast-equals';
import { Position } from './types';

/**
 * Fast React Grid Layout props comparison
 * Ported from react-grid-layout/lib/fastRGLPropsEqual.js
 * 
 * Optimized comparison function that compares props efficiently using fast-equals
 * library for deep equality checking on complex props (layout arrays, style objects, etc.)
 * while using reference equality for simple values.
 * 
 * The original implementation generates this function dynamically, but we implement
 * it statically with the same comparison logic for all known react-grid-layout props.
 * 
 * @param a First props object
 * @param b Second props object  
 * @param isEqualImpl Deep equality implementation function (defaults to fast-equals deepEqual)
 * @returns true if props are equal, false otherwise
 */
export function fastRGLPropsEqual(
  a: any, 
  b: any, 
  isEqualImpl: (a: any, b: any) => boolean = deepEqual
): boolean {
  if (a === b) return true;
  
  // Fast comparison for commonly changed props
  if (a.layout !== b.layout && !isEqualImpl(a.layout, b.layout)) return false;
  if (a.cols !== b.cols) return false;
  if (a.rowHeight !== b.rowHeight) return false;
  if (a.width !== b.width) return false;
  if (a.margin !== b.margin && !isEqualImpl(a.margin, b.margin)) return false;
  if (a.containerPadding !== b.containerPadding && !isEqualImpl(a.containerPadding, b.containerPadding)) return false;
  if (a.maxRows !== b.maxRows) return false;
  if (a.autoSize !== b.autoSize) return false;
  if (a.isDraggable !== b.isDraggable) return false;
  if (a.isResizable !== b.isResizable) return false;
  if (a.isBounded !== b.isBounded) return false;
  if (a.allowOverlap !== b.allowOverlap) return false;
  if (a.preventCollision !== b.preventCollision) return false;
  if (a.compactType !== b.compactType) return false;
  if (a.verticalCompact !== b.verticalCompact) return false;
  if (a.className !== b.className) return false;
  if (a.style !== b.style && !isEqualImpl(a.style, b.style)) return false;
  if (a.isDroppable !== b.isDroppable) return false;
  if (a.droppingItem !== b.droppingItem && !isEqualImpl(a.droppingItem, b.droppingItem)) return false;
  if (a.resizeHandles !== b.resizeHandles && !isEqualImpl(a.resizeHandles, b.resizeHandles)) return false;
  if (a.useCSSTransforms !== b.useCSSTransforms) return false;
  if (a.transformScale !== b.transformScale) return false;
  
  // Event handlers comparison (function reference equality)
  if (a.onLayoutChange !== b.onLayoutChange) return false;
  if (a.onDragStart !== b.onDragStart) return false;
  if (a.onDrag !== b.onDrag) return false;
  if (a.onDragStop !== b.onDragStop) return false;
  if (a.onResizeStart !== b.onResizeStart) return false;
  if (a.onResize !== b.onResize) return false;
  if (a.onResizeStop !== b.onResizeStop) return false;
  if (a.onDrop !== b.onDrop) return false;

  return true;
}

/**
 * Fast position comparison
 * Ported from react-grid-layout/lib/utils.js lines 201-208
 * 
 * @param a First position
 * @param b Second position
 * @returns true if positions are equal
 */
export function fastPositionEqual(a: Position, b: Position): boolean {
  return (
    a.left === b.left &&
    a.top === b.top &&
    a.width === b.width &&
    a.height === b.height
  );
}

/**
 * Children equality comparison
 * Ported from react-grid-layout/lib/utils.js lines 176-200
 * 
 * Compare React children for changes using fast-equals
 */
export function childrenEqual(a: React.ReactNode, b: React.ReactNode): boolean {
  // Use fast-equals for proper deep comparison of children
  return deepEqual(a, b);
}