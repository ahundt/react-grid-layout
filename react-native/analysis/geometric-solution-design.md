# Geometric Solution Design - Panel Jump Prevention

## Expert Analysis Summary

### From 2D Geometry Expert Perspective
- **Spatial relationships**: C at x:12 has no geometric relationship to A-B collision at x:2-11
- **Principle violated**: Compaction affects items outside collision zone
- **Geometric integrity**: Unrelated items should preserve their spatial positions

### From Computer Layering Expert Perspective  
- **Layer independence**: C exists in separate spatial layer from A-B interaction
- **Rendering logic**: Only collision-affected layers should be modified
- **Visual consistency**: User sees unnecessary movement of unrelated elements

### From Interaction Design Expert Perspective
- **User expectation**: "I moved A, it hit B, only A and B should change"
- **Interaction principle**: Actions should have localized effects
- **Design goal**: Minimize unexpected side effects from user actions

## Proposed Solution: Collision-Aware Compaction

### Current Algorithm Issue
```javascript
// Current compact() - affects ALL items
for (let i = 0, len = sorted.length; i < len; i++) {
  let l = cloneLayoutItem(sorted[i]);
  if (!l.static) {
    l = compactItem(compareWith, l, compactType, cols, sorted, allowOverlap, b);
    // This compacts EVERY item, regardless of collision involvement
  }
}
```

### Proposed Solution 1: Collision Participant Tracking
```javascript
// Track which items were involved in original collision
function compact(layout, compactType, cols, allowOverlap, collisionParticipants = null) {
  for (let i = 0, len = sorted.length; i < len; i++) {
    let l = cloneLayoutItem(sorted[i]);
    if (!l.static) {
      // Only compact if item was involved in collision OR no participants specified
      if (!collisionParticipants || collisionParticipants.includes(l.i)) {
        l = compactItem(compareWith, l, compactType, cols, sorted, allowOverlap, b);
      }
    }
  }
}
```

### Proposed Solution 2: Spatial Proximity Analysis
```javascript
// Only compact items within spatial proximity of moved item
function compact(layout, compactType, cols, allowOverlap, movedItem = null) {
  for (let i = 0, len = sorted.length; i < len; i++) {
    let l = cloneLayoutItem(sorted[i]);
    if (!l.static && shouldCompactItem(l, movedItem, compactType)) {
      l = compactItem(compareWith, l, compactType, cols, sorted, allowOverlap, b);
    }
  }
}

function shouldCompactItem(item, movedItem, compactType) {
  if (!movedItem) return true; // Standard compaction
  
  if (compactType === "horizontal") {
    // Only compact if items are in same row or adjacent rows
    return Math.abs(item.y - movedItem.y) <= 1;
  } else {
    // Only compact if items are in same column or adjacent columns  
    return Math.abs(item.x - movedItem.x) <= 1;
  }
}
```

### Proposed Solution 3: Geometric Bounds Awareness
```javascript
// Don't compact items that are already optimally positioned
function compactItem(compareWith, l, compactType, cols, fullLayout, allowOverlap, b) {
  const compactH = compactType === "horizontal";
  
  if (compactH) {
    // Check if item is already in optimal position
    const hasSpaceToLeft = l.x > 0;
    const hasCollisionToLeft = getFirstCollision(compareWith, {...l, x: l.x - 1});
    
    // Only move left if there's actual space AND no collision
    if (hasSpaceToLeft && !hasCollisionToLeft) {
      while (l.x > 0 && !getFirstCollision(compareWith, l)) {
        l.x--;
      }
    }
  }
  
  // Rest of algorithm unchanged...
}
```

## Geometric Validation Criteria

### Test Success Metrics
1. **Spatial preservation**: Unrelated items maintain positions
2. **Collision resolution**: Related items resolve conflicts correctly
3. **Geometric integrity**: Spatial relationships preserved
4. **Interaction consistency**: User actions have predictable effects

### Implementation Priority
**Solution 2 (Spatial Proximity)** appears most promising:
- Preserves geometric relationships
- Maintains interaction design principles  
- Minimal changes to existing algorithm
- Addresses root cause of panel jumping