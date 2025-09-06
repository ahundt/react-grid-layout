// @flow
/* eslint-env jest */

// Test for compact() function - Core layout compaction algorithm
// Based on react-grid-layout/test/spec/utils-test.js compact tests
// This is the most critical function - must match original exactly

import {
  compact,
  sortLayoutItems,
  compactItem,
  getStatics
} from "../../src/core/utils";

describe("compact() - Core Layout Compaction", () => {
  
  describe("vertical compaction", () => {
    it("Removes empty space", () => {
      // Test from original utils-test.js - vertical compaction with gaps
      const layout = [
        { x: 0, y: 1, w: 1, h: 1, i: "1" },
        { x: 1, y: 2, w: 1, h: 1, i: "2" }
      ];
      
      const compacted = compact(layout, "vertical", 10);
      
      // Should move items up to remove empty space
      expect(compacted).toEqual([
        { x: 0, y: 0, w: 1, h: 1, i: "1", moved: false },
        { x: 1, y: 0, w: 1, h: 1, i: "2", moved: false }
      ]);
    });

    it("Moves items down to avoid collisions", () => {
      // Test collision resolution during compaction
      const layout = [
        { x: 0, y: 0, w: 2, h: 1, i: "1" },
        { x: 0, y: 1, w: 1, h: 1, i: "2" },
        { x: 1, y: 0, w: 1, h: 1, i: "3" } // Will collide with item 1
      ];
      
      const compacted = compact(layout, "vertical", 10);
      
      // Item 3 should be moved down to avoid collision with item 1
      expect(compacted).toEqual([
        { x: 0, y: 0, w: 2, h: 1, i: "1", moved: false },
        { x: 0, y: 1, w: 1, h: 1, i: "2", moved: false },
        { x: 1, y: 1, w: 1, h: 1, i: "3", moved: false }
      ]);
    });

    it("Handles static elements correctly", () => {
      // Static elements should not move during compaction
      const layout = [
        { x: 0, y: 2, w: 1, h: 1, i: "1", static: true },  // Static at y=2
        { x: 1, y: 3, w: 1, h: 1, i: "2" }                // Movable at y=3
      ];
      
      const compacted = compact(layout, "vertical", 10);
      
      // Static item stays at y=2, movable item moves up to y=0 (doesn't conflict)
      expect(compacted).toEqual([
        { x: 0, y: 2, w: 1, h: 1, i: "1", static: true, moved: false },
        { x: 1, y: 0, w: 1, h: 1, i: "2", moved: false }
      ]);
    });

    it("Preserves layout immutability", () => {
      // Original layout should not be modified
      const originalLayout = [
        { x: 0, y: 1, w: 1, h: 1, i: "1" },
        { x: 1, y: 2, w: 1, h: 1, i: "2" }
      ];
      
      const layoutCopy = JSON.parse(JSON.stringify(originalLayout));
      const compacted = compact(originalLayout, "vertical", 10);
      
      // Original layout unchanged
      expect(originalLayout).toEqual(layoutCopy);
      // Compacted layout is different
      expect(compacted).not.toEqual(originalLayout);
    });
  });

  describe("horizontal compaction", () => {
    it("Removes empty space horizontally", () => {
      const layout = [
        { x: 2, y: 0, w: 1, h: 1, i: "1" },
        { x: 4, y: 0, w: 1, h: 1, i: "2" }
      ];
      
      const compacted = compact(layout, "horizontal", 10);
      
      // Should move items left to remove empty space
      expect(compacted).toEqual([
        { x: 0, y: 0, w: 1, h: 1, i: "1", moved: false },
        { x: 1, y: 0, w: 1, h: 1, i: "2", moved: false }
      ]);
    });

    it("Moves items right to avoid collisions", () => {
      const layout = [
        { x: 0, y: 0, w: 2, h: 1, i: "1" },
        { x: 1, y: 0, w: 1, h: 1, i: "2" } // Collides with item 1
      ];
      
      const compacted = compact(layout, "horizontal", 10);
      
      // Item 2 should move right to avoid collision
      expect(compacted).toEqual([
        { x: 0, y: 0, w: 2, h: 1, i: "1", moved: false },
        { x: 2, y: 0, w: 1, h: 1, i: "2", moved: false }
      ]);
    });
  });

  describe("no compaction", () => {
    it("Leaves layout unchanged when compactType is null", () => {
      const layout = [
        { x: 0, y: 2, w: 1, h: 1, i: "1" },
        { x: 2, y: 4, w: 1, h: 1, i: "2" }
      ];
      
      const compacted = compact(layout, null, 10);
      
      // Layout should remain unchanged (positions preserved)
      expect(compacted).toEqual([
        { x: 0, y: 2, w: 1, h: 1, i: "1", moved: false },
        { x: 2, y: 4, w: 1, h: 1, i: "2", moved: false }
      ]);
    });
  });

  describe("allowOverlap behavior", () => {
    it("Allows overlapping when compactType is null and allowOverlap is true", () => {
      const layout = [
        { x: 0, y: 0, w: 2, h: 2, i: "1" },
        { x: 1, y: 1, w: 2, h: 2, i: "2" } // Overlaps with item 1
      ];
      
      const compacted = compact(layout, null, 10, true);
      
      // Items should remain overlapping when compactType is null
      expect(compacted).toEqual([
        { x: 0, y: 0, w: 2, h: 2, i: "1", moved: false, resizeHandles: undefined },
        { x: 1, y: 1, w: 2, h: 2, i: "2", moved: false, resizeHandles: undefined }
      ]);
    });

    it("Still resolves collisions when compactType is not null even with allowOverlap", () => {
      const layout = [
        { x: 0, y: 0, w: 2, h: 2, i: "1" },
        { x: 1, y: 1, w: 2, h: 2, i: "2" } // Overlaps with item 1
      ];
      
      const compacted = compact(layout, "vertical", 10, true);
      
      // Items should still be moved to resolve collisions when compactType is not null
      expect(compacted).toEqual([
        { x: 0, y: 0, w: 2, h: 2, i: "1", moved: false, resizeHandles: undefined },
        { x: 1, y: 2, w: 2, h: 2, i: "2", moved: false, resizeHandles: undefined }
      ]);
    });
  });
  
  describe("complex layout scenarios", () => {
    it("Handles multi-item cascading movements", () => {
      // Complex test case with multiple items affecting each other
      const layout = [
        { x: 0, y: 3, w: 1, h: 1, i: "A" },
        { x: 0, y: 4, w: 1, h: 1, i: "B" },
        { x: 0, y: 5, w: 1, h: 1, i: "C" },
        { x: 0, y: 6, w: 1, h: 1, i: "D" }
      ];
      
      const compacted = compact(layout, "vertical", 10);
      
      // All items should compact upward
      expect(compacted).toEqual([
        { x: 0, y: 0, w: 1, h: 1, i: "A", moved: false },
        { x: 0, y: 1, w: 1, h: 1, i: "B", moved: false },
        { x: 0, y: 2, w: 1, h: 1, i: "C", moved: false },
        { x: 0, y: 3, w: 1, h: 1, i: "D", moved: false }
      ]);
    });
  });
});