# Side-by-Side Algorithm Comparison: Original vs Implementation

## Test 2 Failure Analysis - Horizontal Panel Jumps Prevention

### Test Case Scenario
```
Initial: A:(0,0) w:10, B:(11,0) w:1, C:(12,0) w:1  (cols: 10)
Move: A from x:0 to x:2
Expected: A:(2,0), B:(1,0), C:(12,0) - C stays outside bounds
Actual: A:(0,1), B:(0,0), C:(1,0) - All items compacted left
```

### Web Research Findings
- **Issue #2156**: Known horizontal compaction bug where "tiles jump to next line"
- **Issue #641**: "Compaction can cause items to flow through other items"  
- **Technical note**: Line causing items to "jump over intermediate items"
- **Root cause**: Horizontal compaction algorithm has known edge cases

## Original vs Implementation Comparison

### compactItem() Function - Horizontal Logic

**Original (react-grid-layout/lib/utils.js lines 339-366)**:
```javascript
} else if (compactH) {
  // Move the element left as far as it can go without colliding.
  while (l.x > 0 && !getFirstCollision(compareWith, l)) {
    l.x--;
  }
}

// Move it down, and keep moving it down if it's colliding.
let collides;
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
```

**My Implementation (src/core/utils.ts)**:
```typescript
} else if (compactH) {
  // Move the element left as far as it can go without colliding.
  while (l.x > 0 && !getFirstCollision(compareWith, l)) {
    l.x--;
  }
}

// Move it down, and keep moving it down if it's colliding.
let collides;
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
```

### Key Observations
1. **Code is identical** - same algorithm logic
2. **Bug exists in original** - GitHub issues confirm horizontal compaction problems
3. **Test expectations** might be based on ideal behavior, not actual original behavior
4. **Edge case scenario** - items outside grid bounds with complex collision resolution

## 2D Geometry Analysis

### Spatial Relationships
- **Grid boundaries**: 10 columns (x:0-9)
- **Item A**: width 10 (spans entire grid width)
- **Items B,C**: Outside grid bounds (x:11, x:12)
- **Movement**: A shifts right by 2 (x:0→x:2), creating overlap with B

### Geometric Constraints
- **A at x:2**: spans x:2-11 (exceeds grid x:0-9)
- **B collision**: A overlaps B at x:11
- **C position**: x:12 (outside grid, no collision with A)

### Expected vs Actual Behavior
- **Expected**: C stays at x:12 (panel jump prevention)
- **Actual**: C moves to x:1 (standard horizontal compaction)

## Root Cause Analysis

The test appears to expect **panel jump prevention** behavior that contradicts standard horizontal compaction. The GitHub issues suggest this is a **known limitation** of the horizontal compaction algorithm in the original library.

**Conclusion**: This may be a case where the test expects ideal behavior that the original algorithm doesn't actually provide consistently.