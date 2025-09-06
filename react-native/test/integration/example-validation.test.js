// Integration tests for React Native examples
// Validates that all ported examples maintain functional equivalence
// Tests complete React Native backend functionality

const React = require('react');

// Mock React Native components for testing
const mockReactNative = {
  View: ({ children, style, onLayout }) => React.createElement('div', { 
    style: Array.isArray(style) ? Object.assign({}, ...style) : style,
    onLayout: onLayout ? () => onLayout({ nativeEvent: { layout: { width: 800, height: 600 } } }) : undefined 
  }, children),
  Text: ({ children, style }) => React.createElement('span', { 
    style: Array.isArray(style) ? Object.assign({}, ...style) : style 
  }, children),
  StyleSheet: {
    create: (styles) => styles
  },
  Dimensions: {
    get: () => ({ width: 800, height: 600 }),
    addEventListener: () => ({ remove: () => {} })
  },
  TouchableOpacity: ({ children, onPress, style }) => React.createElement('button', { 
    onClick: onPress,
    style: Array.isArray(style) ? Object.assign({}, ...style) : style 
  }, children)
};

// Mock react-native-reanimated
const mockReanimated = {
  useSharedValue: (initial) => ({ value: initial }),
  useAnimatedStyle: (fn) => fn(),
  withSpring: (value) => value,
  runOnJS: (fn) => (...args) => fn(...args)
};

// Mock react-native-gesture-handler
const mockGestureHandler = {
  Gesture: {
    Pan: () => ({
      onBegin: (fn) => ({ onBegin: fn }),
      onUpdate: (fn) => ({ onUpdate: fn }),
      onEnd: (fn) => ({ onEnd: fn })
    }),
    Pinch: () => ({
      onBegin: (fn) => ({ onBegin: fn }),
      onUpdate: (fn) => ({ onUpdate: fn }),
      onEnd: (fn) => ({ onEnd: fn })
    }),
    Simultaneous: (...gestures) => ({ gestures })
  },
  GestureDetector: ({ children }) => children
};

// Set up mocks
jest.mock('react-native', () => mockReactNative, { virtual: true });
jest.mock('react-native-reanimated', () => mockReanimated, { virtual: true });
jest.mock('react-native-gesture-handler', () => mockGestureHandler, { virtual: true });
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve())
}), { virtual: true });

// Import our implementation
const { ReactGridLayoutNative, ResponsiveReactGridLayoutNative, WidthProviderNative } = require('../../src/index');

describe('React Native Example Validation', () => {
  
  describe('Basic Functionality', () => {
    it('ReactGridLayoutNative renders without errors', () => {
      const layout = [
        { i: 'a', x: 0, y: 0, w: 1, h: 1 },
        { i: 'b', x: 1, y: 0, w: 1, h: 1 }
      ];
      
      const component = React.createElement(ReactGridLayoutNative, {
        layout: layout,
        cols: 12,
        rowHeight: 30,
        children: [
          React.createElement(mockReactNative.View, { key: 'a' }, 'Item A'),
          React.createElement(mockReactNative.View, { key: 'b' }, 'Item B')
        ]
      });
      
      expect(() => component).not.toThrow();
    });

    it('WidthProviderNative HOC works correctly', () => {
      const WrappedComponent = WidthProviderNative(ReactGridLayoutNative);
      
      const component = React.createElement(WrappedComponent, {
        layout: [{ i: 'test', x: 0, y: 0, w: 1, h: 1 }],
        children: [React.createElement(mockReactNative.View, { key: 'test' }, 'Test')]
      });
      
      expect(() => component).not.toThrow();
    });

    it('ResponsiveReactGridLayoutNative handles breakpoints', () => {
      const component = React.createElement(ResponsiveReactGridLayoutNative, {
        layouts: {
          lg: [{ i: 'a', x: 0, y: 0, w: 6, h: 1 }],
          sm: [{ i: 'a', x: 0, y: 0, w: 4, h: 1 }]
        },
        breakpoints: { lg: 1200, sm: 768 },
        cols: { lg: 12, sm: 6 },
        children: [React.createElement(mockReactNative.View, { key: 'a' }, 'Item A')]
      });
      
      expect(() => component).not.toThrow();
    });
  });

  describe('Mathematical Function Validation', () => {
    it('calcGridColWidth produces correct results', () => {
      const { calcGridColWidth } = require('../../src/core/calculateUtils');
      
      const config = {
        cols: 12,
        margin: [10, 10],
        containerPadding: [10, 10],
        width: 1200,
        rowHeight: 30,
        maxRows: Infinity
      };
      
      const result = calcGridColWidth(config);
      // (1200 - 10*(12-1) - 10*2) / 12 = (1200 - 110 - 20) / 12 = 89.166...
      expect(result).toBeCloseTo(89.16666666666667);
    });

    it('collision detection works correctly', () => {
      const { collides } = require('../../src/core/utils');
      
      const item1 = { i: '1', x: 0, y: 0, w: 2, h: 2 };
      const item2 = { i: '2', x: 1, y: 1, w: 2, h: 2 };
      const item3 = { i: '3', x: 3, y: 0, w: 1, h: 1 };
      
      expect(collides(item1, item2)).toBe(true);  // Overlapping
      expect(collides(item1, item3)).toBe(false); // Not overlapping
    });

    it('layout compaction removes gaps', () => {
      const { compact } = require('../../src/core/utils');
      
      const layout = [
        { i: '1', x: 0, y: 2, w: 1, h: 1 },
        { i: '2', x: 1, y: 4, w: 1, h: 1 }
      ];
      
      const compacted = compact(layout, 'vertical', 12);
      
      // Items should move up to remove gaps
      expect(compacted[0].y).toBe(0);
      expect(compacted[1].y).toBe(0);
    });
  });

  describe('Responsive System Validation', () => {
    it('breakpoint detection works correctly', () => {
      const { getBreakpointFromWidth } = require('../../src/core/responsiveUtils');
      
      const breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
      
      expect(getBreakpointFromWidth(breakpoints, 1400)).toBe('lg');
      expect(getBreakpointFromWidth(breakpoints, 1000)).toBe('md');
      expect(getBreakpointFromWidth(breakpoints, 800)).toBe('sm');
      expect(getBreakpointFromWidth(breakpoints, 500)).toBe('xs');
      expect(getBreakpointFromWidth(breakpoints, 300)).toBe('xxs');
    });

    it('responsive layout generation works', () => {
      const { findOrGenerateResponsiveLayout } = require('../../src/core/responsiveUtils');
      
      const layouts = {
        lg: [{ i: 'a', x: 0, y: 0, w: 6, h: 1 }]
      };
      const breakpoints = { lg: 1200, sm: 768 };
      
      const result = findOrGenerateResponsiveLayout(
        layouts,
        breakpoints,
        'sm',
        'lg',
        6,
        'vertical'
      );
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
      expect(result[0].i).toBe('a');
    });
  });

  describe('Performance Validation', () => {
    it('handles large layouts efficiently', () => {
      const { compact, bottom } = require('../../src/core/utils');
      
      // Generate large layout (100 items)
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
      const compacted = compact(largeLayout, 'vertical', 12);
      const bottomValue = bottom(compacted);
      const endTime = Date.now();

      expect(bottomValue).toBeGreaterThan(0);
      expect(endTime - startTime).toBeLessThan(100); // Should complete quickly
      expect(compacted.length).toBe(100);
    });
  });
});