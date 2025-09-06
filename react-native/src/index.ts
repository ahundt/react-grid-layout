// Main entry point for react-grid-layout with React Native backend support
// Provides automatic platform detection and routing
// Maintains 100% backwards compatibility for web users
// Complete implementation with all components and utilities

import { getPlatform } from './platform/platformDetection';

// Conditional platform imports to enable tree shaking
let ReactGridLayout: any;
let ResponsiveGridLayout: any;
let WidthProvider: any;

if (getPlatform() === 'web') {
  // Web implementation - preserves original react-grid-layout behavior
  const webModule = require('./web/ReactGridLayoutWeb');
  ReactGridLayout = webModule.default || webModule.ReactGridLayoutWeb;
  ResponsiveGridLayout = webModule.ResponsiveReactGridLayoutWeb;
  WidthProvider = webModule.WidthProviderWeb;
} else {
  // React Native implementation - complete feature parity
  const { ReactGridLayoutNative } = require('./native/ReactGridLayoutNative');
  const { ResponsiveReactGridLayoutNative } = require('./native/ResponsiveReactGridLayoutNative');  
  const WidthProviderNative = require('./native/WidthProviderNative').default;
  
  ReactGridLayout = ReactGridLayoutNative;
  ResponsiveGridLayout = ResponsiveReactGridLayoutNative;
  WidthProvider = WidthProviderNative;
}

// Export with same API as original react-grid-layout
export default ReactGridLayout;
export { ReactGridLayout, ResponsiveGridLayout, WidthProvider };

// Platform-specific exports for advanced users
export { ReactGridLayoutWeb } from './web/ReactGridLayoutWeb';
export { ReactGridLayoutNative } from './native/ReactGridLayoutNative';
export { ResponsiveReactGridLayoutNative } from './native/ResponsiveReactGridLayoutNative';
export { default as WidthProviderNative } from './native/WidthProviderNative';

// Mathematical core exports for library developers
export {
  calcGridColWidth,
  calcGridItemPosition,
  calcXY,
  calcWH,
  clamp,
  calcGridItemWHPx
} from './core/calculateUtils';

export {
  collides,
  getAllCollisions,
  getFirstCollision,
  bottom,
  cloneLayout,
  cloneLayoutItem,
  getLayoutItem,
  getStatics,
  sortLayoutItems,
  sortLayoutItemsByRowCol,
  sortLayoutItemsByColRow,
  compact,
  compactItem,
  correctBounds,
  validateLayout,
  compactType,
  synchronizeLayoutWithChildren,
  moveElement,
  moveElementAwayFromCollision
} from './core/utils';

export {
  getBreakpointFromWidth,
  getColsFromBreakpoint,
  findOrGenerateResponsiveLayout,
  sortBreakpoints
} from './core/responsiveUtils';

// Type exports
export type {
  LayoutItem,
  Layout,
  Position,
  GridConfig,
  CompactType,
  ResizeHandleAxis,
  Dimensions
} from './core/types';

export type {
  Breakpoint,
  DefaultBreakpoints,
  ResponsiveLayout,
  Breakpoints,
  OnLayoutChangeCallback
} from './core/responsiveUtils';