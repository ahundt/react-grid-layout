// React Native port of 09-min-max-wh.jsx example  
// Demonstrates resize constraints with min/max width/height
// Tests constraint enforcement during resize operations

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout, LayoutItem } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface MinMaxLayoutProps {
  isDraggable?: boolean;
  isResizable?: boolean;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
}

/**
 * Min/Max Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Resize constraints with minW, maxW, minH, maxH properties
 * - Random constraint generation within valid ranges
 * - UI display of current constraints
 * - Constraint enforcement during resize operations
 * - Edge case handling (preventing min > max scenarios)
 * 
 * Features validated:
 * - calcWH() function respects min/max constraints
 * - Resize gesture system enforces boundaries
 * - Random constraint generation produces valid ranges
 * - Visual feedback for constraint values
 * - React Native resize handle constraint integration
 */
export default class MinMaxLayoutNative extends PureComponent<MinMaxLayoutProps> {
  static defaultProps: MinMaxLayoutProps = {
    isDraggable: true,
    isResizable: true,
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12
  };

  /**
   * Generate React Native Views with constraint display
   * Shows min/max values for each item
   */
  generateDOM() {
    const layout = this.generateLayout();
    
    return layout.map((l) => {
      const mins = [l.minW || 1, l.minH || 1];
      const maxes = [l.maxW || 6, l.maxH || 6];
      
      return (
        <View key={l.i} style={styles.gridItem}>
          <Text style={styles.itemText}>{l.i}</Text>
          <Text style={styles.constraintText}>
            min: {mins.join('×')} - max: {maxes.join('×')}
          </Text>
          <Text style={styles.currentText}>
            current: {l.w}×{l.h}
          </Text>
        </View>
      );
    });
  }

  /**
   * Generate layout with random min/max constraints
   * Ensures min ≤ current ≤ max for all dimensions
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 20); i++) {
      // Generate constraints ensuring minW ≤ maxW and minH ≤ maxH
      const minW = Math.floor(Math.random() * 6) + 1; // 1-6
      const minH = Math.floor(Math.random() * 6) + 1; // 1-6
      const maxW = minW + Math.floor(Math.random() * (7 - minW)); // minW to 6
      const maxH = minH + Math.floor(Math.random() * (7 - minH)); // minH to 6
      
      // Current dimensions within constraints
      const w = minW + Math.floor(Math.random() * (maxW - minW + 1));
      const h = minH + Math.floor(Math.random() * (maxH - minH + 1));
      
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6) * h,
        w,
        h,
        i: i.toString(),
        minW,
        maxW,
        minH,
        maxH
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
        <Text style={styles.title}>Min/Max Constraints - React Native</Text>
        <Text style={styles.subtitle}>
          Items with random resize constraints (try resizing)
        </Text>
        
        <ReactGridLayout
          layout={this.generateLayout()}
          onLayoutChange={this.onLayoutChange}
          isDraggable={this.props.isDraggable}
          isResizable={this.props.isResizable}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          className="layout"
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Constraint Test: Each item has random min/max width and height limits
          </Text>
          <Text style={styles.infoText}>
            Try resizing items - they should respect the displayed constraints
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
    backgroundColor: '#FFF8E5',
    borderWidth: 1,
    borderColor: '#FFD700',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#B8860B',
    marginBottom: 4
  },
  constraintText: {
    fontSize: 10,
    color: '#8B4513',
    textAlign: 'center'
  },
  currentText: {
    fontSize: 9,
    color: '#A0522D',
    marginTop: 2,
    fontStyle: 'italic'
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