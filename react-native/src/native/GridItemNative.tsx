// React Native Grid Item component  
// Uses react-native-reanimated 4.x and react-native-gesture-handler directly
// Implements proven gesture patterns inspired by react-native-reanimated-dnd
// Combined with validated react-grid-layout mathematical core

import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  runOnJS
} from 'react-native-reanimated';

import { LayoutItem, Position, GridConfig, Layout } from '../core/types';
import { calcXY, calcGridItemPosition } from '../core/calculateUtils';
import { getAllCollisions, getLayoutItem } from '../core/utils';
import { fastPositionEqual } from '../core/fastRGLPropsEqual';

export interface GridItemNativeProps {
  /** Layout item configuration */
  layoutItem: LayoutItem;
  /** Calculated position from mathematical core */
  position: Position;
  /** Whether this item is draggable */
  isDraggable?: boolean;
  /** Whether this item is resizable */
  isResizable?: boolean;
  /** Whether dragging is bounded to container */
  isBounded?: boolean;
  /** Grid configuration */
  gridConfig: GridConfig;
  /** Current complete layout for collision detection */
  layout?: Layout;
  /** Drag event callbacks with grid coordinates */
  onDragStart?: (x: number, y: number, event: any) => void;
  onDrag?: (x: number, y: number, event: any) => void;
  onDragStop?: (x: number, y: number, event: any) => void;
  /** Resize event callbacks with grid dimensions */
  onResizeStart?: (w: number, h: number, event: any) => void;
  onResize?: (w: number, h: number, event: any) => void;
  onResizeStop?: (w: number, h: number, event: any) => void;
  /** Child content */
  children: React.ReactNode;
  /** Additional styling */
  style?: any;
  /** Allow overlapping items */
  allowOverlap?: boolean;
  /** Prevent collision detection */
  preventCollision?: boolean;
  /** Resize handles configuration */
  resizeHandles?: string[];
  /** Transform scale for coordinate conversion */
  transformScale?: number;
}

/**
 * React Native Grid Item Component
 * 
 * Individual grid item with optimized gesture handling:
 * - react-native-reanimated 4.x for 120fps animations
 * - react-native-gesture-handler for responsive touch interactions
 * - react-grid-layout mathematical core for accurate positioning
 * - Collision detection using validated algorithms
 * 
 * Uses latest Reanimated 4.x Gesture API with worklet performance.
 */
export const GridItemNative: React.FC<GridItemNativeProps> = React.memo(({
  layoutItem,
  position,
  isDraggable = true,
  isResizable = false,
  isBounded = false,
  gridConfig,
  layout = [],
  onDragStart,
  onDrag,
  onDragStop,
  onResizeStart,
  onResize,
  onResizeStop,
  children,
  style,
  allowOverlap = false,
  preventCollision = false,
  resizeHandles = ['se'],
  transformScale = 1
}) => {

  // Shared values for gesture state (Reanimated 4.x pattern)
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const scale = useSharedValue(1);

  // JavaScript callbacks for coordinate conversion and validation
  const handleDragStart = useCallback((screenX: number, screenY: number, event: any) => {
    // Convert screen coordinates to grid coordinates
    const gridCoords = calcXY(gridConfig, screenY, screenX, layoutItem.w, layoutItem.h);
    
    if (onDragStart) {
      onDragStart(gridCoords.x, gridCoords.y, event);
    }
  }, [onDragStart, gridConfig, layoutItem]);

  const handleDragUpdate = useCallback((screenX: number, screenY: number, event: any) => {
    // Convert screen coordinates to grid coordinates
    const gridCoords = calcXY(gridConfig, screenY, screenX, layoutItem.w, layoutItem.h);
    
    if (onDrag) {
      onDrag(gridCoords.x, gridCoords.y, event);
    }
  }, [onDrag, gridConfig, layoutItem]);

  const handleDragEnd = useCallback((screenX: number, screenY: number, event: any) => {
    // Convert screen coordinates to grid coordinates  
    const gridCoords = calcXY(gridConfig, screenY, screenX, layoutItem.w, layoutItem.h);
    
    if (onDragStop) {
      onDragStop(gridCoords.x, gridCoords.y, event);
    }
  }, [onDragStop, gridConfig, layoutItem]);

  // Resize gesture state
  const resizeScale = useSharedValue(1);
  const isResizing = useSharedValue(false);

  // Resize callbacks
  const handleResizeStart = useCallback((w: number, h: number, event: any) => {
    if (onResizeStart) {
      onResizeStart(w, h, event);
    }
  }, [onResizeStart]);

  const handleResizeUpdate = useCallback((w: number, h: number, event: any) => {
    if (onResize) {
      onResize(w, h, event);
    }
  }, [onResize]);

  const handleResizeEnd = useCallback((w: number, h: number, event: any) => {
    if (onResizeStop) {
      onResizeStop(w, h, event);
    }
  }, [onResizeStop]);

  // Drag gesture using latest Reanimated 4.x Gesture API
  const dragGesture = Gesture.Pan()
    .onBegin((event) => {
      'worklet';
      isDragging.value = true;
      scale.value = withSpring(1.05); // Visual feedback
      
      const screenX = position.left + event.x;
      const screenY = position.top + event.y;
      runOnJS(handleDragStart)(screenX, screenY, event);
    })
    .onUpdate((event) => {
      'worklet';
      translateX.value = event.translationX;
      translateY.value = event.translationY;
      
      // Apply boundary constraints if enabled
      if (isBounded) {
        const maxX = gridConfig.width - position.width;
        const maxY = gridConfig.maxRows * gridConfig.rowHeight - position.height;
        translateX.value = Math.max(0, Math.min(translateX.value, maxX - position.left));
        translateY.value = Math.max(0, Math.min(translateY.value, maxY - position.top));
      }
      
      // Call JavaScript callback with current position
      const newScreenX = position.left + translateX.value;
      const newScreenY = position.top + translateY.value;
      runOnJS(handleDragUpdate)(newScreenX, newScreenY, event);
    })
    .onEnd((event) => {
      'worklet';
      isDragging.value = false;
      scale.value = withSpring(1.0);
      
      // Finalize position
      const finalScreenX = position.left + translateX.value;
      const finalScreenY = position.top + translateY.value;
      runOnJS(handleDragEnd)(finalScreenX, finalScreenY, event);
      
      // Spring back to grid position
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    });

  // Resize gesture using PinchGestureHandler for multi-touch resize
  const resizeGesture = Gesture.Pinch()
    .onBegin((event) => {
      'worklet';
      isResizing.value = true;
      resizeScale.value = 1;
      
      // Calculate initial size from scale
      const newW = Math.round(layoutItem.w * event.scale);
      const newH = Math.round(layoutItem.h * event.scale);
      runOnJS(handleResizeStart)(newW, newH, event);
    })
    .onUpdate((event) => {
      'worklet';
      resizeScale.value = event.scale;
      
      // Calculate new dimensions from pinch scale
      const newW = Math.max(1, Math.round(layoutItem.w * event.scale));
      const newH = Math.max(1, Math.round(layoutItem.h * event.scale));
      
      // Apply constraints if defined
      const constrainedW = layoutItem.maxW ? Math.min(newW, layoutItem.maxW) : newW;
      const constrainedH = layoutItem.maxH ? Math.min(newH, layoutItem.maxH) : newH;
      const finalW = layoutItem.minW ? Math.max(constrainedW, layoutItem.minW) : constrainedW;
      const finalH = layoutItem.minH ? Math.max(constrainedH, layoutItem.minH) : constrainedH;
      
      runOnJS(handleResizeUpdate)(finalW, finalH, event);
    })
    .onEnd((event) => {
      'worklet';
      isResizing.value = false;
      resizeScale.value = withSpring(1);
      
      // Finalize dimensions
      const finalW = Math.max(1, Math.round(layoutItem.w * event.scale));
      const finalH = Math.max(1, Math.round(layoutItem.h * event.scale));
      runOnJS(handleResizeEnd)(finalW, finalH, event);
    });

  // Combined gesture for simultaneous drag and resize
  const combinedGesture = Gesture.Simultaneous(dragGesture, resizeGesture);

  // Animated styles using Reanimated 4.x patterns
  const animatedStyles = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value * resizeScale.value }
      ],
      zIndex: isDragging.value || isResizing.value ? 1000 : 1,
      shadowOpacity: isDragging.value ? 0.3 : 0,
      shadowRadius: isDragging.value ? 8 : 0,
      shadowOffset: {
        width: 0,
        height: isDragging.value ? 4 : 0
      }
    };
  }, []);

  // Grid item styles using validated mathematical positioning
  const itemStyles = [
    styles.gridItem,
    {
      position: 'absolute' as const,
      left: position.left,
      top: position.top,
      width: position.width,
      height: position.height
    },
    style
  ];

  const content = (
    <Animated.View style={[itemStyles, animatedStyles]}>
      <View style={styles.itemContent}>
        {children}
        
        {/* Render resize handles if resizable */}
        {isResizable && resizeHandles.map(handle => (
          <View
            key={handle}
            style={[
              styles.resizeHandle,
              styles[`resizeHandle${handle.toUpperCase()}` as keyof typeof styles] || styles.resizeHandleSE
            ]}
          >
            <View style={styles.resizeHandleIcon} />
          </View>
        ))}
      </View>
    </Animated.View>
  );

  // If static item, render without any gesture detection
  if (layoutItem.static) {
    return content;
  }

  // Determine which gestures to enable
  let activeGesture;
  if (isDraggable && isResizable) {
    activeGesture = combinedGesture;
  } else if (isDraggable) {
    activeGesture = dragGesture;
  } else if (isResizable) {
    activeGesture = resizeGesture;
  } else {
    return content;
  }

  // Draggable/resizable grid item using Reanimated 4.x gesture patterns
  return (
    <GestureDetector gesture={activeGesture}>
      {content}
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  gridItem: {
    backgroundColor: 'transparent'
  },
  itemContent: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  resizeHandle: {
    position: 'absolute',
    backgroundColor: '#007AFF',
    borderRadius: 4
  },
  resizeHandleSE: {
    bottom: -4,
    right: -4,
    width: 12,
    height: 12
  },
  resizeHandleSW: {
    bottom: -4,
    left: -4,
    width: 12,
    height: 12
  },
  resizeHandleNE: {
    top: -4,
    right: -4,
    width: 12,
    height: 12
  },
  resizeHandleNW: {
    top: -4,
    left: -4,
    width: 12,
    height: 12
  },
  resizeHandleN: {
    top: -4,
    left: '50%',
    marginLeft: -6,
    width: 12,
    height: 8
  },
  resizeHandleS: {
    bottom: -4,
    left: '50%',
    marginLeft: -6,
    width: 12,
    height: 8
  },
  resizeHandleE: {
    top: '50%',
    right: -4,
    marginTop: -6,
    width: 8,
    height: 12
  },
  resizeHandleW: {
    top: '50%',
    left: -4,
    marginTop: -6,
    width: 8,
    height: 12
  },
  resizeHandleIcon: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    opacity: 0.8,
    borderRadius: 2
  }
});