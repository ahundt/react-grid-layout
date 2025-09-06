// React Native implementation of WidthProvider HOC
// Complete port of WidthProvider.jsx (110 lines, 6 methods) to React Native
// Uses React Native Dimensions API instead of ResizeObserver
// Maintains complete backwards compatibility and parameterization

import React, { useState, useEffect, useRef, useCallback, ComponentType } from 'react';
import { View, Dimensions, ScaledSize } from 'react-native';

// Type definitions matching original WidthProvider.jsx
interface WidthProviderDefaultProps {
  measureBeforeMount: boolean;
}

interface WidthProviderProps extends WidthProviderDefaultProps {
  className?: string;
  style?: any;
  onWidthChange?: (width: number) => void;
}

interface WidthProviderState {
  width: number;
}

type ComposedProps<Config> = Config & {
  measureBeforeMount?: boolean;
  className?: string;
  style?: any;
  width?: number;
  onWidthChange?: (width: number) => void;
};

/**
 * React Native Width Provider HOC
 * 
 * A Higher-Order Component that provides automatic width detection using React Native Dimensions API.
 * Replaces web ResizeObserver with React Native screen/window dimension monitoring.
 * Maintains same interface as original WidthProvider for complete compatibility.
 * 
 * Features:
 * - Automatic screen dimension detection
 * - Orientation change handling
 * - measureBeforeMount support for preventing layout flicker
 * - Same prop interface as web version
 * - Generic type support for any wrapped component
 * 
 * @example
 * Basic usage:
 * ```tsx
 * const ResponsiveGrid = WidthProviderNative(ResponsiveReactGridLayoutNative);
 * 
 * <ResponsiveGrid
 *   breakpoints={{lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0}}
 *   cols={{lg: 12, md: 10, sm: 6, xs: 4, xxs: 2}}
 *   measureBeforeMount={true}
 * >
 *   <View key="a">Item A</View>
 *   <View key="b">Item B</View>  
 * </ResponsiveGrid>
 * ```
 * 
 * @example
 * With width change callback:
 * ```tsx
 * const GridWithWidth = WidthProviderNative(ReactGridLayoutNative);
 * 
 * <GridWithWidth
 *   cols={6}
 *   rowHeight={80}
 *   onWidthChange={(width) => console.log('Width changed:', width)}
 *   measureBeforeMount={false}
 * >
 *   {gridItems}
 * </GridWithWidth>
 * ```
 */
export default function WidthProviderNative<Config extends Record<string, any>>(
  ComposedComponent: ComponentType<Config>
): ComponentType<ComposedProps<Config>> {
  
  const WidthProvider: React.FC<ComposedProps<Config>> = ({
    measureBeforeMount = false,
    className,
    style,
    onWidthChange,
    ...rest
  }) => {
    // State for width tracking (matching original WidthProvider.jsx)
    const [state, setState] = useState<WidthProviderState>(() => ({
      width: Dimensions.get('window').width
    }));
    
    // Track mount state for measureBeforeMount functionality
    const [mounted, setMounted] = useState(false);
    
    // Container ref for layout measurement (React Native equivalent of elementRef)
    const containerRef = useRef<View>(null);

    // Component did mount equivalent
    useEffect(() => {
      setMounted(true);

      // Set up dimension change listener (React Native equivalent of ResizeObserver)
      const subscription = Dimensions.addEventListener('change', ({ window, screen }: { window: ScaledSize, screen: ScaledSize }) => {
        // Use window dimensions (equivalent to container width in web)
        const newWidth = window.width;
        
        setState(prevState => {
          // Only update if width actually changed (performance optimization)
          if (prevState.width !== newWidth) {
            // Call width change callback if provided
            if (onWidthChange) {
              onWidthChange(newWidth);
            }
            return { width: newWidth };
          }
          return prevState;
        });
      });

      // Cleanup subscription on unmount
      return () => {
        subscription?.remove();
        setMounted(false);
      };
    }, [onWidthChange]);

    // Handle container layout measurement for more precise width detection
    const handleContainerLayout = useCallback((event: any) => {
      const { width: measuredWidth } = event.nativeEvent.layout;
      
      setState(prevState => {
        if (prevState.width !== measuredWidth) {
          if (onWidthChange) {
            onWidthChange(measuredWidth);
          }
          return { width: measuredWidth };
        }
        return prevState;
      });
    }, [onWidthChange]);

    // Render logic matching original WidthProvider.jsx behavior
    if (measureBeforeMount && !mounted) {
      // Return placeholder container while measuring (prevents layout flicker)
      return (
        <View
          style={[styles.measurementContainer, style]}
          onLayout={handleContainerLayout}
          ref={containerRef}
        />
      );
    }

    // Render composed component with width injected
    return (
      <View
        style={[styles.widthContainer, style]}
        onLayout={handleContainerLayout}
        ref={containerRef}
      >
        <ComposedComponent
          {...(rest as Config)}
          width={state.width}
          innerRef={containerRef}
        />
      </View>
    );
  };

  // Add display name for debugging (matching original pattern)
  WidthProvider.displayName = `WidthProvider(${ComposedComponent.displayName || ComposedComponent.name || 'Component'})`;

  return WidthProvider;
}

// Default props for consistency with original
WidthProviderNative.defaultProps = {
  measureBeforeMount: false
};

const styles = {
  widthContainer: {
    width: '100%',
    height: '100%'
  },
  measurementContainer: {
    width: '100%',
    height: 1, // Minimal height for measurement
    opacity: 0 // Hidden during measurement
  }
};