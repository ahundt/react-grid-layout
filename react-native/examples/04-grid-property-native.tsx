// React Native port of 04-grid-property.jsx example  
// Demonstrates data-grid property usage for layout specification
// Tests layout generation from JSX properties and synchronizeLayoutWithChildren

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface GridPropertyLayoutProps {
  isDraggable?: boolean;
  isResizable?: boolean;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
  w?: number;
  y?: number;
}

/**
 * Grid Property Layout Example - React Native Version
 * 
 * Demonstrates:
 * - data-grid property equivalent using layout specification
 * - Layout generation from properties rather than layout prop
 * - synchronizeLayoutWithChildren functionality
 * - Random width and height generation for testing
 * - Properties embedded in layout items vs external layout prop
 * 
 * Features validated:
 * - React Native equivalent of data-grid property handling
 * - Layout synchronization with children elements
 * - Random layout generation algorithms
 * - Component key mapping to layout items
 * - Grid property precedence over external layout
 */
export default class GridPropertyLayoutNative extends PureComponent<GridPropertyLayoutProps> {
  static defaultProps: GridPropertyLayoutProps = {
    isDraggable: true,
    isResizable: true,
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12
  };

  /**
   * Generate React Native Views with embedded layout properties
   * Equivalent to data-grid property usage in web version
   */
  generateDOM() {
    const layout = this.generateLayout();
    const items = [];
    
    for (let i = 0; i < (this.props.items || 20); i++) {
      const layoutItem = layout[i];
      
      items.push(
        <View 
          key={i}
          style={[
            styles.gridItem,
            { backgroundColor: this.getItemColor(layoutItem.w) }
          ]}
          // React Native equivalent of data-grid property
          // The layout item is passed through layoutItem prop to parent
        >
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.propertyText}>
            {layoutItem.w}×{layoutItem.h} @ ({layoutItem.x},{layoutItem.y})
          </Text>
        </View>
      );
    }
    
    return items;
  }

  /**
   * Generate layout with random dimensions
   * Tests layout algorithm with variable item sizes
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 20); i++) {
      const w = p.w || Math.ceil(Math.random() * 4); // Random width 1-4
      const y = p.y || Math.ceil(Math.random() * 4) + 1; // Random height 2-5
      
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6) * y,
        w: w,
        h: y,
        i: i.toString()
      });
    }
    
    return layout;
  }

  /**
   * Get item color based on width for visual distinction
   */
  getItemColor(width: number): string {
    switch (width) {
      case 1: return '#E3F2FD'; // Light blue
      case 2: return '#E8F5E8'; // Light green  
      case 3: return '#FFF3E0'; // Light orange
      case 4: return '#FCE4EC'; // Light pink
      default: return '#F5F5F5'; // Light gray
    }
  }

  onLayoutChange = (layout: Layout) => {
    this.props.onLayoutChange?.(layout);
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Grid Property Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Layout specified in component properties (data-grid equivalent)
        </Text>
        
        {/* Pass layout as property to demonstrate synchronizeLayoutWithChildren */}
        <ReactGridLayout 
          layout={this.generateLayout()}
          onLayoutChange={this.onLayoutChange}
          isDraggable={this.props.isDraggable}
          isResizable={this.props.isResizable}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Property Test: Layout specified via component properties
          </Text>
          <Text style={styles.infoText}>
            Colors indicate width: Blue(1), Green(2), Orange(3), Pink(4)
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
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333'
  },
  propertyText: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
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