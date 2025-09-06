// React Native implementation of ResponsiveReactGridLayout
// Complete port of ResponsiveReactGridLayout.jsx (349 lines, 8 methods) to React Native
// Handles breakpoint management and responsive layout generation
// Maintains complete backwards compatibility with original API

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

import { 
  cloneLayout,
  synchronizeLayoutWithChildren,
  validateLayout,
  noop
} from '../core/utils';
import {
  getBreakpointFromWidth,
  getColsFromBreakpoint,
  findOrGenerateResponsiveLayout,
  sortBreakpoints,
  ResponsiveLayout,
  OnLayoutChangeCallback,
  Breakpoints,
  Breakpoint
} from '../core/responsiveUtils';
import { Layout, CompactType } from '../core/types';
import { ReactGridLayoutNative, ReactGridLayoutNativeProps } from './ReactGridLayoutNative';

/**
 * Get a value of margin or containerPadding.
 * Ported from ResponsiveReactGridLayout.jsx lines 34-42
 *
 * @param param Margin | containerPadding, e.g. [10, 10] | {lg: [10, 10], ...}
 * @param breakpoint Breakpoint: lg, md, sm, xs and etc
 * @returns Resolved value for breakpoint
 */
function getIndentationValue<T extends [number, number] | null>(
  param: { [key: string]: T } | T,
  breakpoint: string
): T {
  if (param == null) return null as T;
  return Array.isArray(param) ? param : (param as { [key: string]: T })[breakpoint];
}

// State interface matching original ResponsiveReactGridLayout.jsx
interface ResponsiveState {
  layout: Layout;
  breakpoint: string;
  cols: number;
  layouts?: ResponsiveLayout<string>;
}

// Props interface extending ReactGridLayoutNative props  
export interface ResponsiveReactGridLayoutNativeProps extends Omit<ReactGridLayoutNativeProps, 'layout' | 'cols' | 'margin' | 'containerPadding' | 'onLayoutChange'> {
  // Responsive configuration
  breakpoint?: string;
  breakpoints?: Breakpoints<string>;
  cols?: { [key: string]: number };
  layouts?: ResponsiveLayout<string>;
  width?: number;
  margin?: { [key: string]: [number, number] } | [number, number];
  containerPadding?: { [key: string]: [number, number] | null } | [number, number] | null;

  // Callbacks (responsive version takes 2 parameters)
  onBreakpointChange?: (breakpoint: string, cols: number) => void;
  onLayoutChange?: OnLayoutChangeCallback;
  onWidthChange?: (
    containerWidth: number,
    margin: [number, number],
    cols: number,
    containerPadding: [number, number] | null
  ) => void;
}

// Default props matching original ResponsiveReactGridLayout.jsx lines 163-175
const defaultProps: Partial<ResponsiveReactGridLayoutNativeProps> = {
  breakpoints: { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 },
  cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
  containerPadding: { lg: null, md: null, sm: null, xs: null, xxs: null } as { [key: string]: [number, number] | null },
  layouts: {},
  margin: [10, 10],
  onBreakpointChange: noop,
  onLayoutChange: noop,
  onWidthChange: noop
};

/**
 * Responsive React Grid Layout Component for React Native
 * 
 * Complete React Native implementation of ResponsiveReactGridLayout:
 * - Automatic breakpoint detection based on screen dimensions
 * - Multi-layout management for different screen sizes  
 * - React Native Dimensions API integration
 * - Complete backwards compatibility with web version
 * - Mobile-first responsive design patterns
 * 
 * @example
 * Basic responsive grid:
 * ```tsx
 * const layouts = {
 *   lg: [{ i: 'a', x: 0, y: 0, w: 6, h: 1 }, { i: 'b', x: 6, y: 0, w: 6, h: 1 }],
 *   sm: [{ i: 'a', x: 0, y: 0, w: 4, h: 1 }, { i: 'b', x: 0, y: 1, w: 4, h: 1 }]
 * };
 * 
 * <ResponsiveReactGridLayoutNative
 *   layouts={layouts}
 *   breakpoints={{lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0}}
 *   cols={{lg: 12, md: 10, sm: 6, xs: 4, xxs: 2}}
 *   onLayoutChange={(layout, layouts) => setLayouts(layouts)}
 *   onBreakpointChange={(breakpoint) => console.log('Breakpoint:', breakpoint)}
 * >
 *   <View key="a">Item A</View>
 *   <View key="b">Item B</View>
 * </ResponsiveReactGridLayoutNative>
 * ```
 */
export const ResponsiveReactGridLayoutNative: React.FC<ResponsiveReactGridLayoutNativeProps> = ({
  // Destructure responsive-specific props
  breakpoint: propsBreakpoint,
  breakpoints = defaultProps.breakpoints!,
  cols = defaultProps.cols!,
  layouts = defaultProps.layouts!,
  width: propsWidth,
  margin = defaultProps.margin!,
  containerPadding = defaultProps.containerPadding!,
  onBreakpointChange = defaultProps.onBreakpointChange!,
  onLayoutChange = defaultProps.onLayoutChange!,
  onWidthChange = defaultProps.onWidthChange!,
  children,
  compactType,
  allowOverlap,
  // All other props passed through to ReactGridLayoutNative
  ...otherProps
}) => {
  // Screen dimensions state for React Native width detection
  const [screenDimensions, setScreenDimensions] = useState<ScaledSize>(() => 
    Dimensions.get('window')
  );

  // Calculate current width (props override screen detection)
  const currentWidth = propsWidth || screenDimensions.width;

  // Responsive state management matching original ResponsiveReactGridLayout.jsx
  const [state, setState] = useState<ResponsiveState>(() => {
    // Generate initial state (matching original generateInitialState method)
    const breakpoint = propsBreakpoint || getBreakpointFromWidth(breakpoints, currentWidth);
    const colCount = getColsFromBreakpoint(breakpoint, cols);
    
    let initialLayout = layouts[breakpoint];
    if (!initialLayout) {
      initialLayout = findOrGenerateResponsiveLayout(
        layouts,
        breakpoints,
        breakpoint,
        breakpoint,
        colCount,
        compactType || 'vertical'
      );
    }

    return {
      layout: initialLayout,
      breakpoint,
      cols: colCount,
      layouts
    };
  });

  // Listen for screen dimension changes (React Native equivalent of ResizeObserver)
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenDimensions(window);
    });
    
    return () => subscription?.remove();
  }, []);

  // Handle width changes (matching original onWidthChange method)
  useEffect(() => {
    const newBreakpoint = propsBreakpoint || getBreakpointFromWidth(breakpoints, currentWidth);
    const lastBreakpoint = state.breakpoint;
    const newCols = getColsFromBreakpoint(newBreakpoint, cols);
    const newLayouts = { ...layouts };

    // Check if breakpoint actually changed
    if (lastBreakpoint !== newBreakpoint) {
      // Preserve current layout for last breakpoint if it doesn't exist
      if (!(lastBreakpoint in newLayouts)) {
        newLayouts[lastBreakpoint] = cloneLayout(state.layout);
      }

      // Find or generate new layout
      let newLayout = findOrGenerateResponsiveLayout(
        newLayouts,
        breakpoints,
        newBreakpoint,
        lastBreakpoint,
        newCols,
        compactType || 'vertical'
      );

      // Synchronize with children
      newLayout = synchronizeLayoutWithChildren(
        newLayout,
        children,
        newCols,
        compactType || 'vertical',
        allowOverlap
      );

      // Store and update state
      newLayouts[newBreakpoint] = newLayout;
      
      // Filter out undefined layouts for type safety
      const validLayouts: { [key: string]: Layout } = {};
      Object.entries(newLayouts).forEach(([key, layout]) => {
        if (layout) {
          validLayouts[key] = layout;
        }
      });
      
      setState({
        breakpoint: newBreakpoint,
        layout: newLayout,
        cols: newCols,
        layouts: validLayouts
      });

      // Call callbacks
      onBreakpointChange(newBreakpoint, newCols);
      onLayoutChange(newLayout, validLayouts);
    }

    // Always call onWidthChange (matching original behavior)
    const resolvedMargin = getIndentationValue(margin, newBreakpoint) || [10, 10];
    const resolvedPadding = getIndentationValue(containerPadding, newBreakpoint);
    onWidthChange(currentWidth, resolvedMargin, newCols, resolvedPadding);
    
  }, [currentWidth, propsBreakpoint, breakpoints, cols, layouts, children, compactType, allowOverlap, state.breakpoint, state.layout, onBreakpointChange, onLayoutChange, onWidthChange, margin, containerPadding]);

  // Layout change handler (matching original onLayoutChange method)
  const handleLayoutChange = useCallback((newLayout: Layout) => {
    const newLayouts = { ...state.layouts, [state.breakpoint]: newLayout };
    
    // Ensure all layouts are defined for type safety
    const validLayouts: { [key: string]: Layout } = {};
    Object.entries(newLayouts).forEach(([key, layout]) => {
      if (layout) {
        validLayouts[key] = layout;
      }
    });
    
    setState(prevState => ({ 
      ...prevState, 
      layout: newLayout, 
      layouts: validLayouts 
    }));
    
    onLayoutChange(newLayout, validLayouts);
  }, [state.layouts, state.breakpoint, onLayoutChange]);

  // Resolve current margin and containerPadding for breakpoint
  const currentMargin = getIndentationValue(margin, state.breakpoint) || [10, 10];
  const currentContainerPadding = getIndentationValue(containerPadding, state.breakpoint) || undefined;

  return (
    <ReactGridLayoutNative
      {...otherProps}
      layout={state.layout}
      cols={state.cols}
      width={currentWidth}
      margin={currentMargin}
      containerPadding={currentContainerPadding}
      compactType={compactType}
      allowOverlap={allowOverlap}
      onLayoutChange={handleLayoutChange}
      children={children}
    />
  );
};

// Set default props
ResponsiveReactGridLayoutNative.defaultProps = defaultProps;