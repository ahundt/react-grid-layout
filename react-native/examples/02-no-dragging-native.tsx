// React Native port of 02-no-dragging.jsx example
// Demonstrates static grid layout with interaction disabled
// Tests performance with larger item count (50 items) and validates layout stability

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface NoDraggingLayoutProps {
  className?: string;
  isDraggable?: boolean;
  isResizable?: boolean;
  items?: number;
  cols?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  y?: number;
}

interface NoDraggingLayoutState {
  layout: Layout;
}

/**
 * No Dragging Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Static grid layout without interaction (isDraggable: false, isResizable: false)
 * - Large item count performance testing (50 items)
 * - Layout stability without user interaction
 * - React Native View rendering at scale
 * 
 * Performance validation:
 * - Renders 50 grid items without performance degradation
 * - Mathematical positioning remains accurate with large layouts
 * - No gesture handlers attached (static mode)
 * - Memory usage remains efficient
 */
export default class NoDraggingLayoutNative extends PureComponent<NoDraggingLayoutProps, NoDraggingLayoutState> {
  static defaultProps: NoDraggingLayoutProps = {
    className: "layout",
    isDraggable: false,
    isResizable: false,
    items: 50,
    cols: 12,
    rowHeight: 30,
    onLayoutChange: function() {}
  };

  constructor(props: NoDraggingLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views for large item count
   * Tests rendering performance with 50 items
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 50); i++) {
      items.push(
        <View key={i} style={styles.gridItem}>
          <Text style={styles.itemText}>{i}</Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Generate layout using same algorithm as original
   * Tests mathematical consistency with larger layouts
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 50); i++) {
      const y = p.y || Math.ceil(Math.random() * 4) + 1;
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6) * y,
        w: 2,
        h: y,
        i: i.toString()
      });
    }
    
    return layout;
  }

  onLayoutChange = (layout: Layout) => {
    this.props.onLayoutChange?.(layout);
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>No Dragging Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Static grid with {this.props.items} items (no interaction)
        </Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          isDraggable={this.props.isDraggable}
          isResizable={this.props.isResizable}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          className={this.props.className}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Performance Test: {this.props.items} static items rendered
          </Text>
          <Text style={styles.infoText}>
            Draggable: {this.props.isDraggable ? 'Yes' : 'No'} | Resizable: {this.props.isResizable ? 'Yes' : 'No'}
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
    backgroundColor: '#F8F8F8'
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
    backgroundColor: '#E8F4FF',
    borderWidth: 1,
    borderColor: '#B3D9FF',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0066CC'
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