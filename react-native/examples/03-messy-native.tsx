// React Native port of 03-messy.jsx example
// Demonstrates variable-width grid items with random sizing
// Tests layout algorithm with irregular item dimensions and collision handling

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface MessyLayoutProps {
  className?: string;
  cols?: number;
  items?: number;
  onLayoutChange?: (layout: Layout) => void;
  rowHeight?: number;
}

interface MessyLayoutState {
  layout: Layout;
}

/**
 * Messy Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Variable width grid items (w: 1-4, randomized)
 * - Random height generation for irregular layouts
 * - Collision detection with non-uniform item sizes
 * - Layout algorithm performance with irregular grids
 * - Mathematical positioning accuracy with variable dimensions
 * 
 * Features validated:
 * - calcGridItemPosition() with variable w/h values
 * - Collision detection with irregular item shapes
 * - Layout compaction with non-uniform items
 * - React Native rendering with dynamic dimensions
 */
export default class MessyLayoutNative extends PureComponent<MessyLayoutProps, MessyLayoutState> {
  static defaultProps: MessyLayoutProps = {
    className: "layout",
    cols: 12,
    items: 20,
    onLayoutChange: function() {},
    rowHeight: 30
  };

  constructor(props: MessyLayoutProps) {
    super(props);
    
    this.state = {
      layout: this.generateLayout()
    };
  }

  /**
   * Generate React Native Views with dynamic styling
   * Visual indication of variable item sizes
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 20); i++) {
      const layoutItem = this.state.layout.find(item => item.i === i.toString());
      const width = layoutItem?.w || 1;
      
      items.push(
        <View 
          key={i} 
          style={[
            styles.gridItem,
            { backgroundColor: this.getItemColor(width) }
          ]}
        >
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.dimensionText}>
            {width}×{layoutItem?.h || 1}
          </Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Get item color based on width for visual distinction
   */
  getItemColor(width: number): string {
    switch (width) {
      case 1: return '#FFE5E5'; // Light red
      case 2: return '#E5F3FF'; // Light blue  
      case 3: return '#E5FFE5'; // Light green
      case 4: return '#FFF5E5'; // Light orange
      default: return '#F0F0F0'; // Light gray
    }
  }

  /**
   * Generate messy layout with random widths
   * Tests collision detection and positioning with irregular shapes
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 20); i++) {
      const w = Math.ceil(Math.random() * 4); // Random width 1-4
      const y = Math.ceil(Math.random() * 4) + 1; // Random height 2-5
      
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

  onLayoutChange = (layout: Layout) => {
    this.props.onLayoutChange?.(layout);
  }

  render() {
    const { items, ...props } = this.props;
    
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Messy Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Variable width grid items ({this.props.items} items with random dimensions)
        </Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          {...props}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Layout Algorithm Test: Random widths (1-4 units), Random heights (2-5 units)
          </Text>
          <Text style={styles.infoText}>
            Colors indicate width: Red(1), Blue(2), Green(3), Orange(4)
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
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1
  },
  itemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  dimensionText: {
    fontSize: 10,
    color: '#666',
    marginTop: 4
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