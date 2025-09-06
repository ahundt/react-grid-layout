# calculateUtils.ts Bug Analysis - Systematic Code Review

## Potential Bugs Identified

### BUG 1: Division by Zero Risk
**Location**: Lines 17, 29
**Code**: `/ cols`
**Issue**: No validation if `cols` is 0
**Impact**: Would return `Infinity` or `NaN`
**Test case**: `calcGridColWidth({ cols: 0, width: 800, margin: [0,0], containerPadding: [0,0] })`

### BUG 2: Missing Input Validation  
**Location**: All functions
**Issue**: No validation of gridConfig object or its properties
**Impact**: Runtime errors if gridConfig is null/undefined
**Test case**: `calcGridColWidth(null)` or `calcGridColWidth({})`

### BUG 3: Negative Value Handling
**Location**: Line 49 - `Math.max(0, gridUnits - 1)`
**Issue**: What happens if gridUnits is negative?
**Impact**: Unexpected calculations for negative grid positions
**Test case**: `calcGridItemWHPx(-1, 100, 10)`

### BUG 4: Integer Overflow Risk
**Location**: Line 48-50 - multiplication and addition
**Issue**: No bounds checking on large values
**Impact**: Potential integer overflow with very large grids
**Test case**: `calcGridItemWHPx(Number.MAX_SAFE_INTEGER, 1000, 1000)`

### BUG 5: Worklet Version Inconsistency
**Location**: Lines 25-31 vs 14-19
**Issue**: Worklet version has same logic but different context
**Impact**: Could behave differently in React Native worklet context
**Test case**: Verify both versions produce identical results

## Edge Case Analysis

### Mathematical Boundary Conditions
1. `cols = 0` → Division by zero
2. `width = 0` → Zero or negative column width
3. `margin = [Infinity, Infinity]` → Infinite calculations
4. `gridUnits = Infinity` → Already handled in line 47
5. `gridUnits = -Infinity` → Not explicitly handled
6. Very large values → Potential overflow

### Input Validation Missing
- No null checks
- No type validation
- No range validation
- No defensive programming

## Recommendations for Bug Fixes

### Add Input Validation
```typescript
export function calcGridColWidth(gridConfig: GridConfig): number {
  if (!gridConfig) throw new Error('gridConfig is required');
  const { margin, containerPadding, width, cols } = gridConfig;
  
  if (cols <= 0) throw new Error('cols must be positive');
  if (width < 0) throw new Error('width must be non-negative');
  
  return (width - margin[0] * (cols - 1) - containerPadding[0] * 2) / cols;
}
```

### Handle Edge Cases
```typescript
export function calcGridItemWHPx(gridUnits: number, colOrRowSize: number, marginPx: number): number {
  if (!Number.isFinite(gridUnits)) return gridUnits;
  if (gridUnits < 0) return 0; // Handle negative positions
  if (colOrRowSize < 0) return 0; // Handle negative sizes
  
  return Math.round(colOrRowSize * gridUnits + Math.max(0, gridUnits - 1) * marginPx);
}
```