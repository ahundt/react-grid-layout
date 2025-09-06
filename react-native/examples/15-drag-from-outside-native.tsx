// React Native port of 15-drag-from-outside.jsx example  
// Demonstrates external drag and drop functionality
// Tests drag from external source into grid layout

import React, { Component } from "react";
import { View, Text, StyleSheet, TouchableOpacity, PanResponder } from "react-native";
import { 
  ResponsiveReactGridLayoutNative, 
  WidthProviderNative,
  Layout,
  LayoutItem,
  ResponsiveLayout
} from "../src/index";

// Create responsive grid layout with width provider
const ResponsiveReactGridLayout = WidthProviderNative(ResponsiveReactGridLayoutNative);

interface DragFromOutsideLayoutProps {
  className?: string;
  rowHeight?: number;
  onLayoutChange?: () => void;
  cols?: { [key: string]: number };
}

interface DragFromOutsideLayoutState {
  currentBreakpoint: string;
  compactType: 'vertical' | 'horizontal' | null;
  mounted: boolean;
  layouts: ResponsiveLayout<string>;
  isDragging: boolean;
  draggedItem?: LayoutItem;
}

// Generate initial layout
function generateLayout(): Layout {
  return [
    { i: '0', x: 0, y: 0, w: 1, h: 1 },
    { i: '1', x: 1, y: 0, w: 1, h: 1 },
    { i: '2', x: 0, y: 1, w: 2, h: 1 }
  ];
}

/**
 * Drag From Outside Layout Example - React Native Version
 * 
 * Demonstrates:
 * - External element drag into grid layout
 * - React Native PanResponder for external drag initiation
 * - Drop zone activation and deactivation  
 * - Integration between external drag and grid layout
 * - Custom drag visual feedback
 * 
 * Features validated:
 * - External drag source implementation
 * - Grid drop zone integration
 * - PanResponder for custom drag behavior
 * - Visual feedback during external drag
 * - Layout update after external drop
 */
export default class DragFromOutsideLayoutNative extends Component<DragFromOutsideLayoutProps, DragFromOutsideLayoutState> {
  static defaultProps: DragFromOutsideLayoutProps = {
    className: "layout",
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }
  };

  state: DragFromOutsideLayoutState = {
    currentBreakpoint: "lg",
    compactType: "vertical",
    mounted: false,
    layouts: { lg: generateLayout() },
    isDragging: false,
    draggedItem: undefined
  };

  // PanResponder for external drag
  panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      // Start external drag
      const newItem: LayoutItem = {
        i: `external-${Date.now()}`,
        x: 0,
        y: 0,
        w: 1,
        h: 1
      };
      this.setState({ 
        isDragging: true,
        draggedItem: newItem
      });
    },
    onPanResponderMove: (evt, gestureState) => {
      // Track drag position for visual feedback
      console.log(`External drag: ${gestureState.dx}, ${gestureState.dy}`);
    },
    onPanResponderRelease: (evt, gestureState) => {
      // Complete external drop
      if (this.state.draggedItem) {
        this.onDrop(this.state.draggedItem, evt);
      }
      this.setState({ 
        isDragging: false,
        draggedItem: undefined
      });
    }
  });

  componentDidMount() {
    this.setState({ mounted: true });
  }

  generateDOM() {
    const currentLayout = this.state.layouts[this.state.currentBreakpoint] || [];
    
    return currentLayout.map((l, i) => (
      <View key={i} style={[styles.gridItem, l.static && styles.staticItem]}>
        {l.static ? (
          <View>
            <Text style={styles.staticText}>Static - {i}</Text>
            <Text style={styles.staticHint}>Cannot be moved</Text>
          </View>
        ) : (
          <Text style={styles.itemText}>{i}</Text>
        )}
      </View>
    ));
  }

  onBreakpointChange = (breakpoint: string) => {
    this.setState({ currentBreakpoint: breakpoint });
  };

  onLayoutChange = (layout: Layout, layouts: ResponsiveLayout<string>) => {
    this.setState({ layouts });
  };

  /**
   * Handle drop from external source
   */
  onDrop = (item: LayoutItem, event: any) => {
    console.log("External drop:", item.i);
    
    // Add dropped item to current layout
    const currentBreakpoint = this.state.currentBreakpoint;
    const currentLayout = this.state.layouts[currentBreakpoint] || [];
    
    const newLayout = [...currentLayout, {
      ...item,
      x: 0, // Will be positioned by layout algorithm
      y: 0
    }];
    
    const newLayouts = {
      ...this.state.layouts,
      [currentBreakpoint]: newLayout
    };
    
    this.setState({ layouts: newLayouts });
  };

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Drag From Outside - React Native</Text>
        <Text style={styles.subtitle}>
          Drag external items into the grid layout
        </Text>
        
        {/* External drag source */}
        <View style={styles.externalArea}>
          <Text style={styles.externalTitle}>External Items</Text>
          <View {...this.panResponder.panHandlers} style={styles.externalItem}>
            <Text style={styles.externalItemText}>Drag Me!</Text>
            <Text style={styles.dragHint}>Touch and drag into grid</Text>
          </View>
        </View>
        
        {/* Grid layout with drop support */}
        <View style={styles.gridArea}>
          <ResponsiveReactGridLayout
            {...this.props}
            layouts={this.state.layouts}
            onBreakpointChange={this.onBreakpointChange}
            onLayoutChange={this.onLayoutChange}
            compactType={this.state.compactType}
            isDroppable={true}
          >
            {this.generateDOM()}
          </ResponsiveReactGridLayout>
        </View>
        
        {/* Drag feedback */}
        {this.state.isDragging && (
          <View style={styles.dragFeedback}>
            <Text style={styles.feedbackText}>
              Dragging: {this.state.draggedItem?.i}
            </Text>
          </View>
        )}
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            External Drag Test: Touch and drag external item into grid
          </Text>
          <Text style={styles.infoText}>
            Items automatically positioned when dropped
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
    paddingHorizontal: 20
  },
  externalArea: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: '#E0E0E0',
    padding: 16
  },
  externalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333'
  },
  externalItem: {
    backgroundColor: '#FF9800',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  externalItemText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold'
  },
  dragHint: {
    color: '#FFE0B2',
    fontSize: 11,
    marginTop: 4
  },
  gridArea: {
    flex: 1,
    padding: 20
  },
  gridItem: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#90CAF9',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  staticItem: {
    backgroundColor: '#FFEBEE',
    borderColor: '#EF5350'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1565C0'
  },
  staticText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#C62828',
    textAlign: 'center'
  },
  staticHint: {
    fontSize: 9,
    color: '#D32F2F',
    marginTop: 2,
    textAlign: 'center'
  },
  dragFeedback: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 152, 0, 0.9)',
    padding: 8,
    borderRadius: 4
  },
  feedbackText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  info: {
    padding: 16,
    backgroundColor: '#F0F0F0'
  },
  infoText: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
    marginBottom: 4
  }
});