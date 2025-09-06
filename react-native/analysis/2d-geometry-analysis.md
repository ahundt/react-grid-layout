# 2D Geometry Expert Analysis - Horizontal Panel Jumps Prevention

## Geometric Model of Test Scenario

### Initial Spatial Configuration
```
Grid Boundaries: x:0 to x:9 (10 columns)
┌─────────────────────────────┐ ← x:9 (grid boundary)
│ A: (0,0) width:10          │
│ ████████████████████████████│ ← A spans x:0-9 (full grid width)
│                            │
└─────────────────────────────┘
                               B:(11,0) w:1 → ■ (outside grid)
                                 C:(12,0) w:1 → ■ (outside grid)
```

### Movement and Collision Analysis  
```
A moves from x:0 to x:2:
┌─────────────────────────────┐
│   A: (2,0) width:10        │
│   ██████████████████████████│ ← A now spans x:2-11 (exceeds grid!)
│                            │  
└─────────────────────────────┘
     ^                         B:(11,0) ← COLLISION! A overlaps B
                                 C:(12,0) ← NO collision with A
```

### Geometric Collision Detection
- **A spans**: x:2 to x:11
- **B at**: x:11 (1×1) - **OVERLAPS** with A at x:11
- **C at**: x:12 (1×1) - **NO OVERLAP** with A (x:11 < x:12)

### Expected Geometric Resolution (Panel Jump Prevention)
```
After collision resolution:
┌─────────────────────────────┐
│ B A: (2,0) width:10        │
│ ■ ██████████████████████████│ ← B:(1,0), A:(2,0), both in grid
│                            │
└─────────────────────────────┘
                                 C:(12,0) ← UNCHANGED (no collision)
```

**Geometric Principle**: Only collision-affected items should move. C has no spatial relationship with the A-B collision, so it should remain unchanged.

## Current Implementation Analysis

### My Compaction Result (Incorrect)
```
After compact("horizontal"):
┌─────────────────────────────┐
│BC                          │ ← B:(0,0), C:(1,0) - compacted left  
│A                           │ ← A:(0,1) - moved down and left
│██████████                  │
└─────────────────────────────┘
```

### Geometric Error Analysis
1. **Over-compaction**: All items moved left regardless of necessity
2. **Spatial relationships lost**: Original item arrangement destroyed
3. **Unnecessary movement**: C moved when it had no spatial conflict
4. **Grid wrapping**: Items forced into grid bounds when they can exist outside

## 2D Geometry Expert Diagnosis

### Root Cause: Aggressive Horizontal Compaction
**Current algorithm**: Move ALL items as far left as possible
**Correct behavior**: Move only collision-affected items, preserve spatial relationships

### Interaction Design Principle Violated
**User Expectation**: "If I drag A and it hits B, only A and B should move"
**Current Behavior**: "If I drag A and it hits B, everything moves left"
**Panel Jump Prevention**: Unrelated items (C) should not be affected by unrelated collisions (A vs B)

## Proposed Geometric Solution

### Spatial Conflict Resolution Algorithm
1. **Identify collision participants**: Only A and B are involved
2. **Resolve collision geometrically**: A→(2,0), B→(1,0)  
3. **Preserve unrelated items**: C stays at (12,0)
4. **Respect geometric constraints**: Allow items outside grid bounds if no collision

### Implementation Strategy
Need to modify `compact()` to distinguish between:
- **Collision-driven compaction**: Move items involved in collisions
- **Standard compaction**: Move all items to remove gaps
- **Panel jump prevention**: Preserve unrelated item positions

The test expects **collision-driven compaction** behavior, not **standard compaction** behavior.