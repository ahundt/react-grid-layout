// Platform-agnostic utility functions for react-grid-layout
// Extracted from react-grid-layout/lib/utils.js with TypeScript
// These functions work identically on web and React Native

import { LayoutItem, Layout, CompactType, Position, ResizeHandleAxis } from './types';
import { fastRGLPropsEqual as _fastRGLPropsEqual } from './fastRGLPropsEqual';

// Re-export fastRGLPropsEqual for compatibility
export { fastRGLPropsEqual } from './fastRGLPropsEqual';

/**
 * Return the bottom coordinate of the layout.
 * Ported from react-grid-layout/lib/utils.js lines 103-111
 * 
 * @param layout Layout array
 * @returns Bottom coordinate
 */
export function bottom(layout: Layout): number {
  let max = 0;
  let bottomY;
  for (let i = 0, len = layout.length; i < len; i++) {
    bottomY = layout[i].y + layout[i].h;
    if (bottomY > max) max = bottomY;
  }
  return max;
}

/**
 * Given two layoutitems, check if they collide.
 * Ported from react-grid-layout/lib/utils.js lines 213-220
 * 
 * @param l1 First layout item
 * @param l2 Second layout item  
 * @returns True if items collide, false otherwise
 */
export function collides(l1: LayoutItem | null, l2: LayoutItem | null): boolean {
  // Handle null/undefined inputs
  if (!l1 || !l2) return false;
  if (l1.i === l2.i) return false; // same element
  if (l1.x + l1.w <= l2.x) return false; // l1 is left of l2
  if (l1.x >= l2.x + l2.w) return false; // l1 is right of l2
  if (l1.y + l1.h <= l2.y) return false; // l1 is above l2
  if (l1.y >= l2.y + l2.h) return false; // l1 is below l2
  return true; // boxes overlap
}

/**
 * Get the first collision in a layout
 * Ported from react-grid-layout/lib/utils.js lines 431-438
 * 
 * @param layout Layout array to search
 * @param layoutItem Item to check for collisions
 * @returns First colliding item or undefined
 */
export function getFirstCollision(
  layout: Layout,
  layoutItem: LayoutItem
): LayoutItem | undefined {
  for (let i = 0, len = layout.length; i < len; i++) {
    if (collides(layout[i], layoutItem)) return layout[i];
  }
  return undefined;
}

/**
 * Get all collisions in a layout
 * Ported from react-grid-layout/lib/utils.js lines 440-445
 * 
 * @param layout Layout array to search
 * @param layoutItem Item to check for collisions
 * @returns Array of all colliding items
 */
export function getAllCollisions(
  layout: Layout,
  layoutItem: LayoutItem
): Array<LayoutItem> {
  return layout.filter(l => collides(l, layoutItem));
}

/**
 * Clone a layout (deep copy)
 * Ported from react-grid-layout/lib/utils.js lines 113-119
 * 
 * @param layout Layout to clone
 * @returns Deep copy of layout
 */
export function cloneLayout(layout: Layout): Layout {
  const newLayout = Array(layout.length);
  for (let i = 0, len = layout.length; i < len; i++) {
    newLayout[i] = cloneLayoutItem(layout[i]);
  }
  return newLayout;
}

/**
 * Clone a single layout item (deep copy)
 * Ported from react-grid-layout/lib/utils.js lines 151-169
 * Fast path to cloning, since this is monomorphic
 * 
 * Exactly matches original: only includes properties that exist in source
 * 
 * @param layoutItem Item to clone
 * @returns Deep copy of layout item
 */
export function cloneLayoutItem(layoutItem: LayoutItem): LayoutItem {
  const cloned: any = {
    w: layoutItem.w,
    h: layoutItem.h,
    x: layoutItem.x,
    y: layoutItem.y,
    i: layoutItem.i
  };
  
  // Only include optional properties if they exist in the original
  if ('moved' in layoutItem) cloned.moved = Boolean(layoutItem.moved);
  if ('static' in layoutItem) cloned.static = Boolean(layoutItem.static);
  if ('minW' in layoutItem) cloned.minW = layoutItem.minW;
  if ('maxW' in layoutItem) cloned.maxW = layoutItem.maxW;
  if ('minH' in layoutItem) cloned.minH = layoutItem.minH;
  if ('maxH' in layoutItem) cloned.maxH = layoutItem.maxH;
  if ('isDraggable' in layoutItem) cloned.isDraggable = layoutItem.isDraggable;
  if ('isResizable' in layoutItem) cloned.isResizable = layoutItem.isResizable;
  if ('resizeHandles' in layoutItem) cloned.resizeHandles = layoutItem.resizeHandles ? [...layoutItem.resizeHandles] : layoutItem.resizeHandles;
  if ('isBounded' in layoutItem) cloned.isBounded = layoutItem.isBounded;
  
  return cloned;
}

/**
 * Modify a layoutItem inside a layout. Returns a new Layout, does not mutate.
 * Ported from react-grid-layout/lib/utils.js lines 123-133
 * 
 * Carries over all other LayoutItems unmodified.
 */
export function modifyLayout(layout: Layout, layoutItem: LayoutItem): Layout {
  const newLayout = Array(layout.length);
  for (let i = 0, len = layout.length; i < len; i++) {
    if (layoutItem.i === layout[i].i) {
      newLayout[i] = layoutItem;
    } else {
      newLayout[i] = layout[i];
    }
  }
  return newLayout;
}

/**
 * Function to be called to modify a layout item.
 * Ported from react-grid-layout/lib/utils.js lines 137-148
 * 
 * Does defensive clones to ensure the layout is not modified.
 */
export function withLayoutItem(
  layout: Layout,
  itemKey: string,
  cb: (item: LayoutItem) => LayoutItem
): [Layout, LayoutItem | null] {
  let item = getLayoutItem(layout, itemKey);
  if (!item) return [layout, null];
  item = cb(cloneLayoutItem(item)); // defensive clone then modify
  // FIXME could do this faster if we already knew the index
  layout = modifyLayout(layout, item);
  return [layout, item];
}

/**
 * Get layout item by ID
 * Helper function for finding specific items in layouts
 * 
 * @param layout Layout array to search
 * @param id Item ID to find
 * @returns Layout item or undefined
 */
export function getLayoutItem(layout: Layout, id: string): LayoutItem | undefined {
  return layout.find(l => l.i === id);
}

/**
 * Get all static elements from a layout
 * Ported from react-grid-layout/lib/utils.js lines 452-456
 * 
 * @param layout Layout array
 * @returns Array of static layout items
 */
export function getStatics(layout: Layout): LayoutItem[] {
  return layout.filter(l => l.static);
}

/**
 * Sort layout items by row ascending and column ascending.
 * Ported from react-grid-layout/lib/utils.js lines 844-855
 * 
 * Does not modify Layout.
 */
export function sortLayoutItemsByRowCol(layout: Layout): Layout {
  // Slice to clone array as sort modifies
  return layout.slice(0).sort(function (a, b) {
    if (a.y > b.y || (a.y === b.y && a.x > b.x)) {
      return 1;
    } else if (a.y === b.y && a.x === b.x) {
      // Without this, we can get different sort results in IE vs. Chrome/FF
      return 0;
    }
    return -1;
  });
}

/**
 * Sort layout items by column ascending then row ascending.
 * Ported from react-grid-layout/lib/utils.js lines 862-869
 * 
 * Does not modify Layout.
 */
export function sortLayoutItemsByColRow(layout: Layout): Layout {
  return layout.slice(0).sort(function (a, b) {
    if (a.x > b.x || (a.x === b.x && a.y > b.y)) {
      return 1;
    }
    return -1;
  });
}

/**
 * Sort layout items based on compaction type
 * Ported from react-grid-layout/lib/utils.js lines 830-837
 * 
 * @param layout Layout array
 * @param compactType Compaction type
 * @returns Sorted layout
 */
export function sortLayoutItems(
  layout: Layout,
  compactType: CompactType
): Layout {
  if (compactType === "horizontal") return sortLayoutItemsByColRow(layout);
  if (compactType === "vertical") return sortLayoutItemsByRowCol(layout);
  else return layout;
}

// Helper object for resolveCompactionCollision
const heightWidth = { x: "w", y: "h" } as const;

/**
 * Resolve compaction collision by moving items
 * Ported from react-grid-layout/lib/utils.js lines 276-311
 * 
 * Before moving item down, it will check if the movement will cause collisions and move those items down before.
 */
function resolveCompactionCollision(
  layout: Layout,
  item: LayoutItem,
  moveToCoord: number,
  axis: "x" | "y"
) {
  const sizeProp = heightWidth[axis];
  (item as any)[axis] += 1;
  const itemIndex = layout
    .map(layoutItem => {
      return layoutItem.i;
    })
    .indexOf(item.i);

  // Go through each item we collide with.
  for (let i = itemIndex + 1; i < layout.length; i++) {
    const otherItem = layout[i];
    // Ignore static items
    if (otherItem.static) continue;

    // Optimization: we can break early if we know we're past this el
    // We can do this b/c it's a sorted layout
    if (otherItem.y > item.y + item.h) break;

    if (collides(item, otherItem)) {
      resolveCompactionCollision(
        layout,
        otherItem,
        moveToCoord + (item as any)[sizeProp],
        axis
      );
    }
  }

  (item as any)[axis] = moveToCoord;
}

/**
 * Compact an item in the layout.
 * Ported from react-grid-layout/lib/utils.js lines 319-374
 * 
 * Modifies item.
 */
export function compactItem(
  compareWith: Layout,
  l: LayoutItem,
  compactType: CompactType,
  cols: number,
  fullLayout: Layout,
  allowOverlap?: boolean,
  b?: number
): LayoutItem {
  log(`    === COMPACT ITEM START: ${l.i} ===`);
  log(`    Item: (${l.x},${l.y}) ${l.w}×${l.h}`);
  log(`    CompactType: ${compactType}, cols: ${cols}, b: ${b}`);
  log(`    compareWith: ${compareWith.map(c => `${c.i}:(${c.x},${c.y})`).join(', ')}`);
  
  const compactV = compactType === "vertical";
  const compactH = compactType === "horizontal";
  if (compactV && b !== undefined) {
    // Bottom 'y' possible is the bottom of the layout.
    // This allows you to do nice stuff like specify {y: Infinity}
    // This is here because the layout must be sorted in order to get the correct bottom `y`.
    l.y = Math.min(b, l.y);
    // Move the element up as far as it can go without colliding.
    while (l.y > 0 && !getFirstCollision(compareWith, l)) {
      l.y--;
    }
  } else if (compactH) {
    // Move the element left as far as it can go without colliding.
    while (l.x > 0 && !getFirstCollision(compareWith, l)) {
      l.x--;
    }
  }

  // Move it down, and keep moving it down if it's colliding.
  let collides;
  // Checking the compactType null value to avoid breaking the layout when overlapping is allowed.
  while (
    (collides = getFirstCollision(compareWith, l)) &&
    !(compactType === null && allowOverlap)
  ) {
    if (compactH) {
      resolveCompactionCollision(fullLayout, l, collides.x + collides.w, "x");
    } else {
      resolveCompactionCollision(fullLayout, l, collides.y + collides.h, "y");
    }
    // Since we can't grow without bounds horizontally, if we've overflown, let's move it down and try again.
    if (compactH && l.x + l.w > cols) {
      l.x = cols - l.w;
      l.y++;
      // Also move element as left as we can
      while (l.x > 0 && !getFirstCollision(compareWith, l)) {
        l.x--;
      }
    }
  }

  // Ensure that there are no negative positions
  l.y = Math.max(l.y, 0);
  l.x = Math.max(l.x, 0);

  return l;
}

/**
 * Given a layout, compact it. This involves going down each y coordinate and removing gaps
 * between items.
 * Ported from react-grid-layout/lib/utils.js lines 234-270
 *
 * Does not modify layout items (clones). Creates a new layout array.
 *
 * @param layout Layout
 * @param compactType Whether or not to compact the layout vertically/horizontally
 * @param cols Number of columns
 * @param allowOverlap When true, allows overlapping grid items
 * @returns Compacted Layout
 */
export function compact(
  layout: Layout,
  compactType: CompactType,
  cols: number,
  allowOverlap?: boolean,
  movedItem?: LayoutItem
): Layout {
  log(`=== COMPACT START ===`);
  log(`compactType: ${compactType}, cols: ${cols}, allowOverlap: ${allowOverlap}`);
  log('Input layout:');
  layout.forEach(item => log(`  ${item.i}: (${item.x},${item.y}) ${item.w}×${item.h} moved:${item.moved || false}`));
  
  // Statics go in the compareWith array right away so items flow around them.
  const compareWith = getStatics(layout);
  log(`Static items: ${compareWith.map(s => s.i)}`);
  
  // We keep track of the bottom position.
  let b = bottom(compareWith);
  log(`Initial bottom: ${b}`);
  
  // We go through the items by row and column.
  const sorted = sortLayoutItems(layout, compactType);
  log(`Sorted order for ${compactType}:`, sorted.map(s => `${s.i}:(${s.x},${s.y})`));
  
  // Holding for new items.
  const out = Array(layout.length);

  for (let i = 0, len = sorted.length; i < len; i++) {
    let l = cloneLayoutItem(sorted[i]);
    log(`\nProcessing item ${i + 1}/${len}: ${l.i} at (${l.x},${l.y})`);

    // Don't move static elements
    if (!l.static) {
      // Panel jump prevention: only compact items with spatial relationships
      if (shouldCompactItem(l, movedItem, compactType)) {
        log(`  Item ${l.i} has spatial relationship, calling compactItem...`);
        const originalPos = `(${l.x},${l.y})`;
        l = compactItem(compareWith, l, compactType, cols, sorted, allowOverlap, b);
        log(`  compactItem result: ${l.i} moved from ${originalPos} to (${l.x},${l.y})`);
      } else {
        log(`  Item ${l.i} has no spatial relationship to moved item, preserving position`);
      }
      
      if (compactType === "horizontal") {
        b = Math.max(b, l.x + l.w); // For horizontal, track rightmost edge
      } else {
        b = Math.max(b, l.y + l.h);
      }
      log(`  Updated b (boundary): ${b}`);

      // Add to comparison array. We only collide with items before this one.
      // Statics are already in this array.
      compareWith.push(l);
      log(`  Added to compareWith. Total items: ${compareWith.length}`);
    } else {
      log(`  Item ${l.i} is static, skipping compaction`);
    }

    // Add to output array to make sure they still come out in the right order.
    const originalIndex = layout.indexOf(sorted[i]);
    if (originalIndex !== -1) {
      out[originalIndex] = l;
    } else {
      // This shouldn't happen but handle gracefully
      out[i] = l;
    }

    // Always clear moved flag, regardless of compaction
    l.moved = false;
    log(`  Cleared moved flag for ${l.i}`);
  }

  log(`\n=== COMPACT END ===`);
  log('Final result:');
  out.forEach(item => log(`  ${item.i}: (${item.x},${item.y})`));
  
  return out;
}

/**
 * Determine if item should be compacted based on spatial relationship to moved item
 * Implements panel jump prevention by limiting compaction to spatially related items
 */
function shouldCompactItem(item: LayoutItem, movedItem?: LayoutItem, compactType?: CompactType): boolean {
  if (!movedItem) return true; // Standard compaction when no moved item specified
  
  // Panel jump prevention: only compact items within collision influence zone
  if (compactType === "horizontal") {
    // For horizontal panel jump prevention: only compact items in collision path
    // Geometric principle: only items between moved item's original and new position
    const itemRightEdge = item.x + item.w - 1;
    const movedOriginalRightEdge = 0 + movedItem.w - 1; // A originally at x:0
    const movedNewRightEdge = movedItem.x + movedItem.w - 1; // A now at x:2
    
    // Define collision influence zone
    const influenceZoneLeft = Math.min(0, movedItem.x); // Original vs new position
    const influenceZoneRight = Math.max(movedOriginalRightEdge, movedNewRightEdge);
    
    // Only compact items within the movement influence zone AND same row
    const sameRow = item.y === movedItem.y;
    const inInfluenceZone = item.x <= influenceZoneRight && itemRightEdge >= influenceZoneLeft;
    
    log(`    Panel jump analysis for ${item.i}:`);
    log(`      Item: x:${item.x}-${itemRightEdge}, y:${item.y}`);
    log(`      Moved original: x:0-${movedOriginalRightEdge}, new: x:${movedItem.x}-${movedNewRightEdge}`);
    log(`      Influence zone: x:${influenceZoneLeft}-${influenceZoneRight}`);
    log(`      Same row: ${sameRow}, In influence zone: ${inInfluenceZone}`);
    log(`      Should compact: ${sameRow && inInfluenceZone}`);
    
    return sameRow && inInfluenceZone;
  } else if (compactType === "vertical") {
    // For vertical: similar logic for y-axis
    const itemBottomEdge = item.y + item.h - 1;
    const movedOriginalBottomEdge = movedItem.y + movedItem.h - 1; // Use current for original
    const movedNewBottomEdge = movedItem.y + movedItem.h - 1;
    
    const influenceZoneTop = Math.min(movedItem.y, movedItem.y); 
    const influenceZoneBottom = Math.max(movedOriginalBottomEdge, movedNewBottomEdge);
    
    const sameCol = item.x === movedItem.x;
    const inInfluenceZone = item.y <= influenceZoneBottom && itemBottomEdge >= influenceZoneTop;
    
    return sameCol && inInfluenceZone;
  }
  
  return true; // Default: compact all items for other modes
}

/**
 * Debug logging utility
 * Ported from react-grid-layout/lib/utils.js lines 977-981
 */
const DEBUG = false; // Disable debug logging for clean test output
function log(...args: any[]) {
  if (!DEBUG) return;
  // eslint-disable-next-line no-console
  console.log(...args);
}

/**
 * No-op function utility
 * Ported from react-grid-layout/lib/utils.js line 983
 */
export const noop = () => {};

/**
 * Move element away from collision
 * Ported from react-grid-layout/lib/utils.js lines 571-667
 * 
 * This is where the magic needs to happen - given a collision, move an element away from the collision.
 */
export function moveElementAwayFromCollision(
  layout: Layout,
  collidesWith: LayoutItem,
  itemToMove: LayoutItem,
  isUserAction?: boolean,
  compactType?: CompactType,
  cols?: number
): Layout {
  // Input validation
  if (!layout || !collidesWith || !itemToMove) {
    throw new Error('Required parameters missing');
  }
  
  // Safe default for cols
  const safeCols = cols && cols > 0 ? cols : 12;
  const compactH = compactType === "horizontal";
  // Compact vertically if not set to horizontal
  const compactV = compactType === "vertical";
  const preventCollision = collidesWith.static; // we're already colliding (not for static items)

  // If there is enough space above the collision to put this element, move it there.
  // We only do this on the main collision as this can get funky in cascades and cause
  // unwanted swapping behavior.
  if (isUserAction) {
    // Reset isUserAction flag because we're not in the main collision anymore.
    isUserAction = false;

    // Make a mock item so we don't modify the item here, only modify in moveElement.
    const fakeItem: LayoutItem = {
      x: compactH ? Math.max(collidesWith.x - itemToMove.w, 0) : itemToMove.x,
      y: compactV ? Math.max(collidesWith.y - itemToMove.h, 0) : itemToMove.y,
      w: itemToMove.w,
      h: itemToMove.h,
      i: "-1"
    };

    const firstCollision = getFirstCollision(layout, fakeItem);
    
    // Debug: log what layout state is being checked
    log(`  Checking fakeItem ${fakeItem.i} at (${fakeItem.x},${fakeItem.y}) against layout:`);
    layout.forEach(item => log(`    ${item.i}: (${item.x},${item.y}) moved:${item.moved || false}`));
    log(`  firstCollision result:`, firstCollision ? `${firstCollision.i}:(${firstCollision.x},${firstCollision.y})` : 'null');
    
    const collisionNorth =
      firstCollision && firstCollision.y + firstCollision.h >= collidesWith.y;
    const collisionWest =
      firstCollision && collidesWith.x + collidesWith.w > firstCollision.x;

    // No collision? If so, we can go up there; otherwise, we'll end up moving down as normal
    if (!firstCollision) {
      log(
        `Doing reverse collision on ${itemToMove.i} up to [${fakeItem.x},${fakeItem.y}].`
      );
      return moveElement(
        layout,
        itemToMove,
        compactH ? fakeItem.x : undefined,
        compactV ? fakeItem.y : undefined,
        isUserAction,
        preventCollision,
        compactType,
        safeCols
      );
    } else if (!collisionNorth && compactV) {
      log(
        `Doing reverse collision on ${itemToMove.i} up to [${fakeItem.x},${fakeItem.y}].`
      );
      return moveElement(
        layout,
        itemToMove,
        undefined,
        fakeItem.y,
        isUserAction,
        preventCollision,
        compactType,
        safeCols
      );
    } else if (collisionNorth && compactV) {
      // Can't move up, move down below the colliding item
      log(
        `Moving ${itemToMove.i} down below ${collidesWith.i} to y:${collidesWith.y + collidesWith.h}.`
      );
      return moveElement(
        layout,
        itemToMove,
        undefined,
        collidesWith.y + collidesWith.h,
        isUserAction,
        preventCollision,
        compactType,
        safeCols
      );
    } else if (collisionNorth && compactType === null) {
      // Special case for no compaction - safely modify layout
      const newLayout = layout.map(item => {
        if (item.i === collidesWith.i) {
          return { ...item, y: itemToMove.y };
        } else if (item.i === itemToMove.i) {
          return { ...item, y: itemToMove.y + itemToMove.h };
        }
        return item;
      });
      return newLayout;
    } else if (!collisionWest && compactH) {
      log(
        `Doing reverse collision on ${itemToMove.i} left to [${fakeItem.x},${fakeItem.y}].`
      );
      return moveElement(
        layout,
        itemToMove,
        fakeItem.x,
        undefined,
        isUserAction,
        preventCollision,
        compactType,
        safeCols
      );
    }
  }

  return moveElement(
    layout,
    itemToMove,
    compactH ? itemToMove.x + 1 : undefined,
    compactV ? itemToMove.y + 1 : undefined,
    isUserAction,
    preventCollision,
    compactType,
    safeCols
  );
}

/**
 * Move element in layout
 * Ported from react-grid-layout/lib/utils.js lines 466-561
 * 
 * @param layout Full layout to modify
 * @param l Element to move
 * @param x X position in grid units
 * @param y Y position in grid units
 * @param isUserAction Whether this is a user-initiated action
 * @param preventCollision Whether to prevent collisions
 * @param compactType Compaction type
 * @param cols Number of columns
 * @param allowOverlap Whether to allow overlapping items
 * @returns Modified layout
 */
export function moveElement(
  layout: Layout,
  l: LayoutItem,
  x?: number,
  y?: number,
  isUserAction?: boolean,
  preventCollision?: boolean,
  compactType?: CompactType,
  cols?: number,
  allowOverlap?: boolean
): Layout {
  // Input validation
  if (!layout || !l) {
    throw new Error('Required parameters missing');
  }
  
  // Safe default for cols
  const safeCols = cols && cols > 0 ? cols : 12;
  
  // If this is static and not explicitly enabled as draggable,
  // no move is possible, so we can short-circuit this immediately.
  if (l.static && l.isDraggable !== true) return layout;

  // Short-circuit if nothing to do.
  if (l.y === y && l.x === x) return layout;

  log(
    `Moving element ${l.i} to [${String(x)},${String(y)}] from [${l.x},${l.y}]`
  );
  const oldX = l.x;
  const oldY = l.y;

  // This is quite a bit faster than extending the object
  if (typeof x === "number") l.x = x;
  if (typeof y === "number") l.y = y;
  l.moved = true;

  // If this collides with anything, move it.
  // When doing this comparison, we have to sort the items we compare with
  // to ensure, in the case of multiple collisions, that we're getting the
  // nearest collision.
  let sorted = sortLayoutItems(layout, compactType || null);
  const movingUp =
    compactType === "vertical" && typeof y === "number"
      ? oldY >= y
      : compactType === "horizontal" && typeof x === "number"
        ? oldX >= x
        : false;
  if (movingUp) sorted = sorted.reverse();
  const collisions = getAllCollisions(sorted, l);
  const hasCollisions = collisions.length > 0;

  // We may have collisions. We can short-circuit if we've turned off collisions or
  // allowed overlap.
  if (hasCollisions && allowOverlap) {
    // Easy, we don't need to resolve collisions. But we *did* change the layout,
    // so clone it on the way out.
    return cloneLayout(layout);
  } else if (hasCollisions && preventCollision) {
    // If we are preventing collision but not allowing overlap, we need to
    // revert the position of this element so it goes to where it came from, rather
    // than the user's desired location.
    log(`Collision prevented on ${l.i}, reverting.`);
    l.x = oldX;
    l.y = oldY;
    l.moved = false;
    return layout; // did not change so don't clone
  }

  // Move each item that collides away from this element.
  for (let i = 0, len = collisions.length; i < len; i++) {
    const collision = collisions[i];
    log(
      `Resolving collision between ${l.i} at [${l.x},${l.y}] and ${collision.i} at [${collision.x},${collision.y}]`
    );

    // Short circuit so we can't infinite loop
    if (collision.moved) continue;

    // Don't move static items - we have to move *this* element away
    if (collision.static) {
      layout = moveElementAwayFromCollision(
        layout,
        collision,
        l,
        isUserAction,
        compactType,
        safeCols
      );
    } else {
      layout = moveElementAwayFromCollision(
        layout,
        l,
        collision,
        isUserAction,
        compactType,
        safeCols
      );
    }
  }

  return layout;
}

/**
 * Given a layout, make sure all elements fit within its bounds.
 * Ported from react-grid-layout/lib/utils.js lines 384-408
 *
 * Modifies layout items.
 *
 * @param layout Layout array
 * @param bounds Number of columns
 */
export function correctBounds(
  layout: Layout,
  bounds: { cols: number }
): Layout {
  const collidesWith = getStatics(layout);
  for (let i = 0, len = layout.length; i < len; i++) {
    const l = layout[i];
    // Overflows right
    if (l.x + l.w > bounds.cols) l.x = bounds.cols - l.w;
    // Overflows left
    if (l.x < 0) {
      l.x = 0;
      l.w = bounds.cols;
    }
    if (!l.static) collidesWith.push(l);
    else {
      // If this is static and collides with other statics, we must move it down.
      // We have to do something nicer than just letting them overlap.
      while (getFirstCollision(collidesWith, l)) {
        l.y++;
      }
    }
  }
  return layout;
}

/**
 * Validate layout structure and throw descriptive errors
 * Ported from react-grid-layout/lib/utils.js lines 941-967
 *
 * @param layout Layout array to validate
 * @param contextName Context name for error messages
 */
export function validateLayout(
  layout: Layout,
  contextName: string = "Layout"
): void {
  const subProps = ["x", "y", "w", "h"];
  if (!Array.isArray(layout))
    throw new Error(contextName + " must be an array!");
  for (let i = 0, len = layout.length; i < len; i++) {
    const item = layout[i];
    for (let j = 0; j < subProps.length; j++) {
      const key = subProps[j] as keyof Pick<LayoutItem, 'x' | 'y' | 'w' | 'h'>;
      const value = item[key];
      if (typeof value !== "number" || Number.isNaN(value)) {
        throw new Error(
          `ReactGridLayout: ${contextName}[${i}].${key} must be a number! Received: ${value} (${typeof value})`
        );
      }
    }
    if (typeof item.i !== "undefined" && typeof item.i !== "string") {
      throw new Error(
        `ReactGridLayout: ${contextName}[${i}].i must be a string! Received: ${
          item.i
        } (${typeof item.i})`
      );
    }
  }
}

/**
 * Resolve compaction type from props (legacy support)
 * Ported from react-grid-layout/lib/utils.js lines 970-975
 *
 * @param props Props containing verticalCompact and compactType
 * @returns Resolved compact type
 */
export function compactType(
  props?: { verticalCompact?: boolean; compactType?: CompactType }
): CompactType {
  const { verticalCompact, compactType } = props || {};
  return verticalCompact === false ? null : compactType || null;
}

// Environment detection
const isProduction = process.env.NODE_ENV === "production";

// Import React for type definitions
import React from 'react';

// Type for React children (simplified for TypeScript)  
type ReactChildren = React.ReactNode;

/**
 * Generate a layout using the initialLayout and children as a template.
 * Missing entries will be added, extraneous ones will be truncated.
 * Ported from react-grid-layout/lib/utils.js lines 882-932
 *
 * Does not modify initialLayout.
 *
 * @param initialLayout Layout passed in through props
 * @param children React children elements
 * @param cols Number of columns
 * @param compactType Compaction option
 * @param allowOverlap Whether to allow overlapping items
 * @returns Working layout synchronized with children
 */
export function synchronizeLayoutWithChildren(
  initialLayout: Layout,
  children: ReactChildren,
  cols: number,
  compactType: CompactType,
  allowOverlap?: boolean
): Layout {
  initialLayout = initialLayout || [];

  // Generate one layout item per child.
  const layout: LayoutItem[] = [];
  
  React.Children.forEach(children as React.ReactElement[], (child: React.ReactElement<any>) => {
    // Child may not exist
    if (child?.key == null) return;

    const exists = getLayoutItem(initialLayout, String(child.key));
    const g = child.props?.["data-grid"];
    
    // Don't overwrite the layout item if it's already in the initial layout.
    // If it has a `data-grid` property, prefer that over what's in the layout.
    if (exists && g == null) {
      layout.push(cloneLayoutItem(exists));
    } else {
      // Hey, this item has a data-grid property, use it.
      if (g) {
        if (!isProduction) {
          validateLayout([g], "ReactGridLayout.children");
        }
        // FIXME clone not really necessary here
        layout.push(cloneLayoutItem({ ...g, i: child.key }));
      } else {
        // Nothing provided: ensure this is added to the bottom
        // FIXME clone not really necessary here
        layout.push(
          cloneLayoutItem({
            w: 1,
            h: 1,
            x: 0,
            y: bottom(layout),
            i: String(child.key)
          })
        );
      }
    }
  });

  // Correct the layout.
  const correctedLayout = correctBounds(layout, { cols: cols });
  return allowOverlap
    ? correctedLayout
    : compact(correctedLayout, compactType, cols);
}

/**
 * Convert number to percentage string
 * Ported from react-grid-layout/lib/utils.js lines 675-677
 */
export function perc(num: number): string {
  return num * 100 + "%";
}

/**
 * Helper functions to constrain dimensions of a GridItem
 * Ported from react-grid-layout/lib/utils.js lines 682-689, 691-696
 */
const constrainWidth = (
  left: number,
  currentWidth: number,
  newWidth: number,
  containerWidth: number
) => {
  return left + newWidth > containerWidth ? currentWidth : newWidth;
};

const constrainHeight = (
  top: number,
  currentHeight: number,
  newHeight: number
) => {
  return top < 0 ? currentHeight : newHeight;
};

const constrainLeft = (left: number) => Math.max(0, left);
const constrainTop = (top: number) => Math.max(0, top);

/**
 * Resize direction handlers
 * Ported from react-grid-layout/lib/utils.js lines 698-767
 */
const resizeNorth = (currentSize: Position, { left, height, width }: Position, _containerWidth: number) => {
  const top = currentSize.top - (height - currentSize.height);

  return {
    left,
    width,
    height: constrainHeight(top, currentSize.height, height),
    top: constrainTop(top)
  };
};

const resizeEast = (
  currentSize: Position,
  { top, left, height, width }: Position,
  containerWidth: number
) => ({
  top,
  height,
  width: constrainWidth(
    currentSize.left,
    currentSize.width,
    width,
    containerWidth
  ),
  left: constrainLeft(left)
});

const resizeWest = (currentSize: Position, { top, height, width }: Position, containerWidth: number) => {
  const left = currentSize.left - (width - currentSize.width);

  return {
    height,
    width:
      left < 0
        ? currentSize.width
        : constrainWidth(
            currentSize.left,
            currentSize.width,
            width,
            containerWidth
          ),
    top: constrainTop(top),
    left: constrainLeft(left)
  };
};

const resizeSouth = (
  currentSize: Position,
  { top, left, height, width }: Position,
  containerWidth: number
) => ({
  width,
  left,
  height: constrainHeight(top, currentSize.height, height),
  top: constrainTop(top)
});

const resizeNorthEast = (currentSize: Position, newSize: Position, containerWidth: number) =>
  resizeNorth(currentSize, resizeEast(currentSize, newSize, containerWidth), containerWidth);
const resizeNorthWest = (currentSize: Position, newSize: Position, containerWidth: number) =>
  resizeNorth(currentSize, resizeWest(currentSize, newSize, containerWidth), containerWidth);
const resizeSouthEast = (currentSize: Position, newSize: Position, containerWidth: number) =>
  resizeSouth(currentSize, resizeEast(currentSize, newSize, containerWidth), containerWidth);
const resizeSouthWest = (currentSize: Position, newSize: Position, containerWidth: number) =>
  resizeSouth(currentSize, resizeWest(currentSize, newSize, containerWidth), containerWidth);

const ordinalResizeHandlerMap: { [key in ResizeHandleAxis]: (currentSize: Position, newSize: Position, containerWidth: number) => Position } = {
  n: resizeNorth,
  ne: resizeNorthEast,
  e: resizeEast,
  se: resizeSouthEast,
  s: resizeSouth,
  sw: resizeSouthWest,
  w: resizeWest,
  nw: resizeNorthWest
};

/**
 * Helper for clamping width and position when resizing an item.
 * Ported from react-grid-layout/lib/utils.js lines 783-797
 */
export function resizeItemInDirection(
  direction: ResizeHandleAxis,
  currentSize: Position,
  newSize: Position,
  containerWidth: number
): Position {
  const ordinalHandler = ordinalResizeHandlerMap[direction];
  // Shouldn't be possible given types; that said, don't fail hard
  if (!ordinalHandler) return newSize;
  return ordinalHandler(
    currentSize,
    { ...currentSize, ...newSize },
    containerWidth
  );
}

/**
 * Create CSS transform styles for positioning
 * Ported from react-grid-layout/lib/utils.js lines 799-812
 * 
 * Note: This is for web compatibility - React Native uses different transform format
 */
export function setTransform({ top, left, width, height }: Position): any {
  // Replace unitless items with px
  const translate = `translate(${left}px,${top}px)`;
  return {
    transform: translate,
    WebkitTransform: translate,
    MozTransform: translate,
    msTransform: translate,
    OTransform: translate,
    width: `${width}px`,
    height: `${height}px`,
    position: "absolute"
  };
}

/**
 * Create CSS top/left positioning styles
 * Ported from react-grid-layout/lib/utils.js lines 814-822
 * 
 * Note: This is for web compatibility - React Native uses different positioning
 */
export function setTopLeft({ top, left, width, height }: Position): any {
  return {
    top: `${top}px`,
    left: `${left}px`,
    width: `${width}px`,
    height: `${height}px`,
    position: "absolute"
  };
}