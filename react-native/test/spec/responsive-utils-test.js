// @flow
/* eslint-env jest */

// Test responsive utility functions
// Based on patterns from react-grid-layout usage and responsiveUtils.js

import {
  getBreakpointFromWidth,
  getColsFromBreakpoint,
  findOrGenerateResponsiveLayout,
  sortBreakpoints
} from "../../src/core/responsiveUtils";

describe("ResponsiveUtils - Breakpoint Management", () => {
  
  const standardBreakpoints = {
    lg: 1200,
    md: 996, 
    sm: 768,
    xs: 480,
    xxs: 0
  };

  const standardCols = {
    lg: 12,
    md: 10,
    sm: 6,
    xs: 4,
    xxs: 2
  };

  describe("getBreakpointFromWidth", () => {
    it("Returns correct breakpoint for various widths", () => {
      expect(getBreakpointFromWidth(standardBreakpoints, 1400)).toBe("lg");
      expect(getBreakpointFromWidth(standardBreakpoints, 1000)).toBe("md");
      expect(getBreakpointFromWidth(standardBreakpoints, 800)).toBe("sm");
      expect(getBreakpointFromWidth(standardBreakpoints, 500)).toBe("xs");
      expect(getBreakpointFromWidth(standardBreakpoints, 300)).toBe("xxs");
    });

    it("Returns smallest breakpoint for very small widths", () => {
      expect(getBreakpointFromWidth(standardBreakpoints, 0)).toBe("xxs");
      expect(getBreakpointFromWidth(standardBreakpoints, 50)).toBe("xxs");
    });

    it("Handles edge case widths exactly at breakpoint", () => {
      expect(getBreakpointFromWidth(standardBreakpoints, 1200)).toBe("lg");
      expect(getBreakpointFromWidth(standardBreakpoints, 768)).toBe("sm");
      expect(getBreakpointFromWidth(standardBreakpoints, 480)).toBe("xs");
    });
  });

  describe("getColsFromBreakpoint", () => {
    it("Returns correct column count for each breakpoint", () => {
      expect(getColsFromBreakpoint("lg", standardCols)).toBe(12);
      expect(getColsFromBreakpoint("md", standardCols)).toBe(10);
      expect(getColsFromBreakpoint("sm", standardCols)).toBe(6);
      expect(getColsFromBreakpoint("xs", standardCols)).toBe(4);
      expect(getColsFromBreakpoint("xxs", standardCols)).toBe(2);
    });

    it("Throws error for missing breakpoint", () => {
      expect(() => {
        getColsFromBreakpoint("invalid", standardCols);
      }).toThrow("ResponsiveReactGridLayout: `cols` entry for breakpoint invalid is missing!");
    });
  });

  describe("sortBreakpoints", () => {
    it("Sorts breakpoints from smallest to largest", () => {
      const unsorted = { md: 996, lg: 1200, xs: 480, sm: 768, xxs: 0 };
      const sorted = sortBreakpoints(unsorted);
      
      expect(sorted).toEqual(["xxs", "xs", "sm", "md", "lg"]);
    });

    it("Handles custom breakpoint names", () => {
      const custom = { mobile: 0, tablet: 768, desktop: 1024 };
      const sorted = sortBreakpoints(custom);
      
      expect(sorted).toEqual(["mobile", "tablet", "desktop"]);
    });
  });

  describe("findOrGenerateResponsiveLayout", () => {
    const baseLayout = [
      { i: "a", x: 0, y: 0, w: 6, h: 1 }, // Wide item for large screens
      { i: "b", x: 6, y: 0, w: 6, h: 1 }  // Wide item for large screens
    ];

    it("Returns existing layout when available", () => {
      const layouts = {
        lg: baseLayout,
        md: [{ i: "a", x: 0, y: 0, w: 4, h: 1 }]
      };
      
      const result = findOrGenerateResponsiveLayout(
        layouts,
        standardBreakpoints,
        "md",
        "lg", 
        10,
        "vertical"
      );
      
      // Should return the existing md layout (cloned)
      expect(result).toEqual([{ i: "a", x: 0, y: 0, w: 4, h: 1 }]);
      expect(result).not.toBe(layouts.md); // Should be cloned
    });

    it("Generates layout from larger breakpoint when missing", () => {
      const layouts = {
        lg: baseLayout
        // md layout missing
      };
      
      const result = findOrGenerateResponsiveLayout(
        layouts,
        standardBreakpoints,
        "md",
        "lg",
        10,
        "vertical"
      );
      
      // Should generate from lg layout with correct bounds
      expect(result).toHaveLength(2);
      expect(result.every(item => item.x + item.w <= 10)).toBe(true); // Within column bounds
    });

    it("Handles empty layouts gracefully", () => {
      const layouts = {};
      
      const result = findOrGenerateResponsiveLayout(
        layouts,
        standardBreakpoints,
        "sm",
        "lg",
        6,
        "vertical"
      );
      
      // Should return empty layout
      expect(result).toEqual([]);
    });
  });

  describe("responsive behavior integration", () => {
    it("Correctly handles breakpoint transitions", () => {
      const layouts = {
        lg: [
          { i: "a", x: 0, y: 0, w: 4, h: 1 },
          { i: "b", x: 4, y: 0, w: 4, h: 1 },
          { i: "c", x: 8, y: 0, w: 4, h: 1 }
        ]
      };
      
      // Transition from lg (12 cols) to sm (6 cols)
      const result = findOrGenerateResponsiveLayout(
        layouts,
        standardBreakpoints,
        "sm",
        "lg",
        6,
        "vertical"
      );
      
      // Items should be constrained to 6 columns and possibly stacked
      expect(result).toHaveLength(3);
      result.forEach(item => {
        expect(item.x + item.w).toBeLessThanOrEqual(6);
      });
    });
  });
});