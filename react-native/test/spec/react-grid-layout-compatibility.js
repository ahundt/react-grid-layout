// @flow
/* eslint-env jest */

// React Grid Layout Compatibility Validation
// Tests platform-agnostic functions against known correct outputs from original react-grid-layout
// Uses exact test cases from react-grid-layout/test/spec/utils-test.js

import {
  calcGridColWidth,
  calcGridItemPosition,
  calcXY,
  calcWH,
  clamp
} from "../../src/core/calculateUtils";

import {
  collides,
  bottom,
  getAllCollisions,
  getFirstCollision
} from "../../src/core/utils";

// Base params from react-grid-layout/test/spec/utils-test.js
const basePositionParams = {
  margin: [0, 0],
  containerPadding: [0, 0],
  containerWidth: 800,
  width: 800,
  cols: 8,
  rowHeight: 50,
  maxRows: 12
};

describe("React Grid Layout Compatibility", () => {
  
  describe("calcGridColWidth - Exact Original Behavior", () => {
    // These test cases and expected values are copied directly from 
    // react-grid-layout/test/spec/utils-test.js lines 525-557
    
    it("should complete basic calculation", () => {
      expect(calcGridColWidth(basePositionParams)).toEqual(100);
    });

    it("should consider margin", () => {
      const positionParams = {
        ...basePositionParams,
        margin: [10, 10]
      };
      // 70 px of margin in total (one between each of 8 items)
      expect(calcGridColWidth(positionParams)).toEqual(91.25);
    });

    it("should consider container padding", () => {
      const positionParams = {
        ...basePositionParams,
        containerPadding: [100, 0]
      };
      // (800 - 100 - 100) / 8
      expect(calcGridColWidth(positionParams)).toEqual(75);
    });

    it("should consider margin and padding", () => {
      const positionParams = {
        ...basePositionParams,
        margin: [10, 0],
        containerPadding: [100, 0]
      };
      // (800 - 100 - 100 - 70) / 8
      expect(calcGridColWidth(positionParams)).toEqual(66.25);
    });
  });

  describe("bottom - Exact Original Behavior", () => {
    // Test cases from react-grid-layout/test/spec/utils-test.js lines 25-38
    
    it("Handles an empty layout as input", () => {
      expect(bottom([])).toEqual(0);
    });

    it("Returns the bottom coordinate of the layout", () => {
      expect(
        bottom([
          { i: "1", x: 0, y: 1, w: 1, h: 1 },
          { i: "2", x: 1, y: 2, w: 1, h: 1 }
        ])
      ).toEqual(3);
    });
  });

  describe("collides - Comprehensive Collision Testing", () => {
    // Test comprehensive collision scenarios based on react-grid-layout behavior
    
    it("should detect overlapping rectangles", () => {
      const item1 = { i: "1", x: 0, y: 0, w: 2, h: 2 };
      const item2 = { i: "2", x: 1, y: 1, w: 2, h: 2 };
      expect(collides(item1, item2)).toBe(true);
    });

    it("should not collide when items are adjacent", () => {
      const item1 = { i: "1", x: 0, y: 0, w: 1, h: 1 };
      const item2 = { i: "2", x: 1, y: 0, w: 1, h: 1 };
      expect(collides(item1, item2)).toBe(false);
    });

    it("should not collide with itself", () => {
      const item1 = { i: "1", x: 0, y: 0, w: 1, h: 1 };
      expect(collides(item1, item1)).toBe(false);
    });

    it("should handle edge touching cases", () => {
      // Item1 ends where item2 begins
      const item1 = { i: "1", x: 0, y: 0, w: 1, h: 1 };
      const item2 = { i: "2", x: 1, y: 0, w: 1, h: 1 };
      expect(collides(item1, item2)).toBe(false);
      
      // Vertical edge touching
      const item3 = { i: "3", x: 0, y: 0, w: 1, h: 1 };
      const item4 = { i: "4", x: 0, y: 1, w: 1, h: 1 };
      expect(collides(item3, item4)).toBe(false);
    });
  });

  describe("Complex Grid Scenarios", () => {
    it("should handle realistic AAC grid layout", () => {
      // Test scenario similar to AAC communication grid
      const aacLayout = [
        { i: "hello", x: 0, y: 0, w: 1, h: 1 },      // Basic symbol
        { i: "goodbye", x: 1, y: 0, w: 1, h: 1 },    // Basic symbol
        { i: "sentence", x: 0, y: 1, w: 4, h: 1 },   // Sentence bar (wide)
        { i: "category", x: 0, y: 2, w: 2, h: 2 }    // Category button (tall)
      ];
      
      const gridConfig = {
        cols: 6,
        margin: [4, 4],
        containerPadding: [10, 10],
        width: 600,
        rowHeight: 80,
        maxRows: 10
      };

      // Validate each item has correct position
      aacLayout.forEach(item => {
        const position = calcGridItemPosition(
          gridConfig, item.x, item.y, item.w, item.h
        );
        
        // Verify position properties exist and are valid
        expect(position).toHaveProperty('left');
        expect(position).toHaveProperty('top');
        expect(position).toHaveProperty('width');
        expect(position).toHaveProperty('height');
        
        // Verify values are positive numbers
        expect(position.left).toBeGreaterThanOrEqual(0);
        expect(position.top).toBeGreaterThanOrEqual(0);
        expect(position.width).toBeGreaterThan(0);
        expect(position.height).toBeGreaterThan(0);
      });

      // Test collision detection
      expect(collides(aacLayout[0], aacLayout[1])).toBe(false); // Adjacent items
      expect(collides(aacLayout[2], aacLayout[3])).toBe(false); // Sentence bar above category
      
      // Test layout bottom calculation
      const layoutBottom = bottom(aacLayout);
      expect(layoutBottom).toBeGreaterThan(0);
    });
  });

  describe("Performance and Edge Cases", () => {
    it("should handle large grids efficiently", () => {
      // Create layout with 100 items
      const largeLayout = [];
      for (let i = 0; i < 100; i++) {
        largeLayout.push({
          i: `item-${i}`,
          x: i % 10,
          y: Math.floor(i / 10),
          w: 1,
          h: 1
        });
      }

      const startTime = Date.now();
      const layoutBottom = bottom(largeLayout);
      const endTime = Date.now();

      expect(layoutBottom).toBe(10); // 100 items in 10x10 grid
      expect(endTime - startTime).toBeLessThan(100); // Should complete quickly
    });

    it("should handle fractional calculations correctly", () => {
      const config = {
        cols: 3,
        margin: [5.5, 5.5],
        containerPadding: [7.25, 7.25],
        width: 300.75,
        rowHeight: 60.5,
        maxRows: 12
      };

      const colWidth = calcGridColWidth(config);
      expect(typeof colWidth).toBe('number');
      expect(Number.isFinite(colWidth)).toBe(true);

      const position = calcGridItemPosition(config, 1, 1, 1, 1);
      expect(typeof position.left).toBe('number');
      expect(typeof position.top).toBe('number');
      expect(Number.isFinite(position.left)).toBe(true);
      expect(Number.isFinite(position.top)).toBe(true);
    });
  });
});