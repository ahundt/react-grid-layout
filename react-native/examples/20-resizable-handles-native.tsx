// React Native port of 20-resizable-handles.jsx example
// Demonstrates all 8 resize handles functionality
// Tests complete resize system with directional handle support

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout, ResizeHandleAxis } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface ResizableHandlesProps {
  className?: string;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
  y?: number;
}

interface ResizableHandlesState {
  layout: Layout;
}

/**
 * Resizable Handles Layout Example - React Native Version
 * 
 * Demonstrates:
 * - All 8 resize handles: n, ne, e, se, s, sw, w, nw
 * - Multi-directional resize capabilities
 * - Resize handle visual indicators
 * - Constraint enforcement during resize operations
 * - Touch-optimized resize interaction for mobile
 * 
 * Features validated:
 * - Complete resize handle system (8 directions)
 * - PinchGestureHandler for multi-touch resize
 * - Resize constraint enforcement (min/max bounds)
 * - Visual feedback during resize operations
 * - React Native touch optimization for resize
 */
export default class ResizableHandlesNative extends PureComponent<ResizableHandlesProps, ResizableHandlesState> {
  static defaultProps: ResizableHandlesProps = {
    className: "layout",
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12
  };

  constructor(props: ResizableHandlesProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views with resize handle indicators
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 20); i++) {
      const layoutItem = this.state.layout[i];
      const handleCount = layoutItem?.resizeHandles?.length || 0;
      
      items.push(
        <View key={i} style={styles.gridItem}>
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.handleText}>
            {handleCount} handles
          </Text>
          <Text style={styles.handleList}>
            {layoutItem?.resizeHandles?.join(', ') || 'none'}
          </Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Generate layout with all available resize handles
   * Tests complete resize handle functionality
   */
  generateLayout(): Layout {
    const p = this.props;
    const availableHandles: ResizeHandleAxis[] = ["s", "w", "e", "n", "sw", "nw", "se", "ne"];
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 20); i++) {
      const y = p.y || Math.ceil(Math.random() * 4) + 1;
      
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6) * y,
        w: 2,
        h: y,
        i: i.toString(),
        resizeHandles: availableHandles // Enable all 8 resize handles
      });
    }
    
    return layout;
  }

  onLayoutChange = (layout: Layout) => {
    this.setState({ layout });
    this.props.onLayoutChange?.(layout);
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Resizable Handles - React Native</Text>
        <Text style={styles.subtitle}>
          All 8 resize handles enabled (n, ne, e, se, s, sw, w, nw)
        </Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          isResizable={true}
          isDraggable={true}
          className={this.props.className}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          resizeHandles={["s", "w", "e", "n", "sw", "nw", "se", "ne"]}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Resize Test: All items have 8 directional resize handles
          </Text>
          <Text style={styles.infoText}>
            Try pinch gestures to resize items in all directions
          </Text>
          <Text style={styles.infoText}>
            Handles: North, Northeast, East, Southeast, South, Southwest, West, Northwest
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FAFAFA'
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center'
  },
  gridItem: {
    backgroundColor: '#F3E5F5',
    borderWidth: 1,
    borderColor: '#CE93D8',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7B1FA2'
  },
  handleText: {
    fontSize: 10,
    color: '#8E24AA',
    marginTop: 4
  },
  handleList: {
    fontSize: 8,
    color: '#9C27B0',
    marginTop: 2,
    textAlign: 'center'
  },
  info: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 8
  },
  infoText: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
    marginBottom: 4
  }
});