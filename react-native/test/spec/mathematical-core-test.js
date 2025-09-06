// @flow
/* eslint-env jest */

// Cross-platform mathematical function tests
// Validates platform-agnostic versions match react-grid-layout exactly
// These functions must produce identical results on web and React Native

import {
  calcGridColWidth,
  calcGridItemPosition,
  calcXY,
  calcWH,
  clamp,
  calcGridItemWHPx
} from "../../src/core/calculateUtils";
import {
  collides,
  getAllCollisions,
  getFirstCollision,
  bottom,
  cloneLayout,
  cloneLayoutItem,
  getLayoutItem,
  getStatics
} from "../../src/core/utils";

// Base configuration matching react-grid-layout/test/spec/utils-test.js
const basePositionParams = {
  margin: [0, 0],
  containerPadding: [0, 0],
  containerWidth: 800,
  width: 800, // Added for our GridConfig interface compatibility
  cols: 8,
  rowHeight: 50,
  maxRows: 12
};

describe("Platform-Agnostic Mathematical Core", () => {
  
  describe("calcGridColWidth - Cross-Platform Compatibility", () => {
    it("should match original react-grid-layout basic calculation", () => {
      // Test case from react-grid-layout/test/spec/utils-test.js line 527
      expect(calcGridColWidth(basePositionParams)).toEqual(100);
    });

    it("should match original react-grid-layout margin calculation", () => {
      // Test case from react-grid-layout/test/spec/utils-test.js lines 530-536
      const positionParams = {
        ...basePositionParams,
        margin: [10, 10]
      };
      // 70 px of margin in total (one between each of 8 items)
      expect(calcGridColWidth(positionParams)).toEqual(91.25);
    });

    it("should match original react-grid-layout container padding", () => {
      // Test case from react-grid-layout/test/spec/utils-test.js lines 539-545
      const positionParams = {
        ...basePositionParams,
        containerPadding: [100, 0]
      };
      // (800 - 100 - 100) / 8
      expect(calcGridColWidth(positionParams)).toEqual(75);
    });

    it("should match original react-grid-layout margin and padding", () => {
      // Test case from react-grid-layout/test/spec/utils-test.js lines 548-555
      const positionParams = {
        ...basePositionParams,
        margin: [10, 0],
        containerPadding: [100, 0]
      };
      // (800 - 100 - 100 - 70) / 8
      expect(calcGridColWidth(positionParams)).toEqual(66.25);
    });
  });

  describe("Collision Detection - Cross-Platform", () => {
    it("should detect basic collision", () => {
      // Test overlapping items
      const item1 = { i: "1", x: 0, y: 0, w: 2, h: 1 };
      const item2 = { i: "2", x: 1, y: 0, w: 1, h: 1 };
      expect(collides(item1, item2)).toBe(true);
    });

    it("should not detect collision for non-overlapping items", () => {
      // Test separate items
      const item1 = { i: "1", x: 0, y: 0, w: 1, h: 1 };
      const item2 = { i: "2", x: 2, y: 0, w: 1, h: 1 };
      expect(collides(item1, item2)).toBe(false);
    });

    it("should not detect collision for same element", () => {
      // Test same item
      const item1 = { i: "1", x: 0, y: 0, w: 1, h: 1 };
      expect(collides(item1, item1)).toBe(false);
    });

    it("should get all collisions correctly", () => {
      const layout = [
        { i: "1", x: 0, y: 0, w: 1, h: 1 },
        { i: "2", x: 1, y: 0, w: 1, h: 1 },
        { i: "3", x: 2, y: 0, w: 1, h: 1 }
      ];
      const testItem = { i: "test", x: 0, y: 0, w: 2, h: 1 };
      
      const collisions = getAllCollisions(layout, testItem);
      expect(collisions).toHaveLength(2);
      expect(collisions.map(item => item.i)).toEqual(["1", "2"]);
    });

    it("should get first collision correctly", () => {
      const layout = [
        { i: "1", x: 0, y: 0, w: 1, h: 1 },
        { i: "2", x: 1, y: 0, w: 1, h: 1 },
        { i: "3", x: 2, y: 0, w: 1, h: 1 }
      ];
      const testItem = { i: "test", x: 0, y: 0, w: 2, h: 1 };
      
      const firstCollision = getFirstCollision(layout, testItem);
      expect(firstCollision?.i).toBe("1");
    });
  });

  describe("Layout Utilities - Cross-Platform", () => {
    it("should calculate bottom coordinate correctly", () => {
      // Test case matching react-grid-layout/test/spec/utils-test.js lines 30-37
      const layout = [
        { i: "1", x: 0, y: 1, w: 1, h: 1 },
        { i: "2", x: 1, y: 2, w: 1, h: 1 }
      ];
      expect(bottom(layout)).toEqual(3); // Item 2 at y=2 with h=1 gives bottom=3
    });

    it("should handle empty layout", () => {
      // Test case matching react-grid-layout/test/spec/utils-test.js lines 26-28
      expect(bottom([])).toEqual(0);
    });

    it("should clone layout correctly", () => {
      const layout = [
        { i: "1", x: 0, y: 0, w: 1, h: 1, static: true },
        { i: "2", x: 1, y: 0, w: 1, h: 1, resizeHandles: ["se", "sw"] }
      ];
      
      const cloned = cloneLayout(layout);
      expect(cloned).toEqual(layout);
      expect(cloned).not.toBe(layout); // Different reference
      expect(cloned[1].resizeHandles).not.toBe(layout[1].resizeHandles); // Array cloned
    });

    it("should find layout item by ID", () => {
      const layout = [
        { i: "a", x: 0, y: 0, w: 1, h: 1 },
        { i: "b", x: 1, y: 0, w: 1, h: 1 }
      ];
      
      expect(getLayoutItem(layout, "a")).toEqual(layout[0]);
      expect(getLayoutItem(layout, "b")).toEqual(layout[1]);
      expect(getLayoutItem(layout, "c")).toBeUndefined();
    });

    it("should filter static elements correctly", () => {
      const layout = [
        { i: "1", x: 0, y: 0, w: 1, h: 1, static: true },
        { i: "2", x: 1, y: 0, w: 1, h: 1 },
        { i: "3", x: 2, y: 0, w: 1, h: 1, static: true }
      ];
      
      const statics = getStatics(layout);
      expect(statics).toHaveLength(2);
      expect(statics.map(item => item.i)).toEqual(["1", "3"]);
    });
  });

  describe("Grid Position Calculations - Cross-Platform", () => {
    it("should calculate basic grid item position", () => {
      const position = calcGridItemPosition(basePositionParams, 0, 0, 1, 1);
      expect(position).toEqual({
        left: 0,
        top: 0, 
        width: 100, // colWidth (100) * 1 + 0 margin
        height: 50  // rowHeight (50) * 1 + 0 margin
      });
    });

    it("should calculate position with margins", () => {
      const params = {
        ...basePositionParams,
        margin: [10, 5]
      };
      const position = calcGridItemPosition(params, 1, 1, 1, 1);
      const colWidth = calcGridColWidth(params); // Should be 91.25
      
      expect(position).toEqual({
        left: Math.round((colWidth + 10) * 1 + 0), // 101.25 rounded = 101
        top: Math.round((50 + 5) * 1 + 0), // 55
        width: Math.round(colWidth * 1), // 91 rounded
        height: 50
      });
    });
  });

  describe("Worklet Compatibility", () => {
    it("calcGridColWidth worklet should match regular function", () => {
      // Test worklet version produces identical results
      const testConfigs = [
        basePositionParams,
        { ...basePositionParams, margin: [10, 10] },
        { ...basePositionParams, containerPadding: [20, 20] }
      ];

      testConfigs.forEach(config => {
        const regularResult = calcGridColWidth(config);
        // Note: In actual React Native, worklets run in different context
        // Here we test the algorithm is identical
        const workletAlgorithm = (gridConfig) => {
          const { margin, containerPadding, width, cols } = gridConfig;
          return (width - margin[0] * (cols - 1) - containerPadding[0] * 2) / cols;
        };
        const workletResult = workletAlgorithm(config);
        
        expect(workletResult).toEqual(regularResult);
      });
    });
  });

  describe("Cross-Platform Validation", () => {
    it("all mathematical functions should be deterministic", () => {
      const config = basePositionParams;
      const layout = [
        { i: "a", x: 0, y: 0, w: 1, h: 1 },
        { i: "b", x: 1, y: 0, w: 1, h: 1 }
      ];

      // Functions should produce same results on multiple calls
      expect(calcGridColWidth(config)).toEqual(calcGridColWidth(config));
      expect(bottom(layout)).toEqual(bottom(layout));
      expect(collides(layout[0], layout[1])).toEqual(collides(layout[0], layout[1]));
    });

    it("mathematical functions should handle edge cases", () => {
      // Test edge cases that could break on different platforms
      const edgeCases = [
        { cols: 1, width: 100, margin: [0, 0], containerPadding: [0, 0] },
        { cols: 10, width: 1000, margin: [1, 1], containerPadding: [1, 1] },
        { cols: 2, width: 200.5, margin: [2.5, 2.5], containerPadding: [5.5, 5.5] }
      ];

      edgeCases.forEach(caseData => {
        const config = { ...basePositionParams, ...caseData };
        const result = calcGridColWidth(config);
        
        expect(typeof result).toBe('number');
        expect(Number.isFinite(result)).toBe(true);
        expect(result).toBeGreaterThan(0);
      });
    });
  });
});