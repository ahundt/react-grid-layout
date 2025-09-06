// React Native port of 10-dynamic-min-max-wh.jsx example
// Demonstrates dynamic constraint enforcement during resize operations
// Tests onResize callback with constraint modification and placeholder updates

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout, LayoutItem } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface DynamicMinMaxLayoutProps {
  isDraggable?: boolean;
  isResizable?: boolean;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
}

/**
 * Dynamic Min/Max Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Dynamic constraint enforcement during resize operations
 * - onResize callback with constraint modification
 * - Placeholder update during constraint enforcement
 * - Conditional constraints based on item dimensions
 * - Real-time constraint validation during resize
 * 
 * Constraint Rules:
 * - If height < 3: max width = 2
 * - If height >= 3: min width = 2
 * 
 * Features validated:
 * - onResize callback receives correct parameters
 * - layoutItem modification affects final layout
 * - placeholder updates provide visual feedback
 * - Constraint enforcement works in real-time
 * - React Native resize gesture integration
 */
export default class DynamicMinMaxLayoutNative extends PureComponent<DynamicMinMaxLayoutProps> {
  static defaultProps: DynamicMinMaxLayoutProps = {
    isDraggable: true,
    isResizable: true,
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12
  };

  /**
   * Generate React Native Views with constraint indicators
   */
  generateDOM() {
    const layout = this.generateLayout();
    
    return layout.map((l) => (
      <View key={l.i} style={styles.gridItem}>
        <Text style={styles.itemText}>{l.i}</Text>
        <Text style={styles.dimensionText}>
          {l.w}×{l.h}
        </Text>
        <Text style={styles.constraintText}>
          {l.h < 3 ? 'Max W: 2' : 'Min W: 2'}
        </Text>
      </View>
    ));
  }

  /**
   * Generate layout with random initial dimensions
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 20); i++) {
      const w = Math.floor(Math.random() * 2) + 1; // Random width 1-2
      const h = Math.floor(Math.random() * 3) + 1; // Random height 1-3
      
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6),
        w: w,
        h: h,
        i: i.toString()
      });
    }
    
    return layout;
  }

  onLayoutChange = (layout: Layout) => {
    this.props.onLayoutChange?.(layout);
  }

  /**
   * Dynamic constraint enforcement during resize
   * Implements conditional min/max constraints based on item height
   */
  onResize = (
    layout: Layout, 
    oldLayoutItem?: LayoutItem, 
    layoutItem?: LayoutItem, 
    placeholder?: LayoutItem
  ) => {
    // Apply dynamic constraints based on height
    if (layoutItem) {
      // Rule 1: If height < 3, max width = 2
      if (layoutItem.h < 3 && layoutItem.w > 2) {
        layoutItem.w = 2;
        if (placeholder) {
          placeholder.w = 2;
        }
      }

      // Rule 2: If height >= 3, min width = 2
      if (layoutItem.h >= 3 && layoutItem.w < 2) {
        layoutItem.w = 2;
        if (placeholder) {
          placeholder.w = 2;
        }
      }
      
      console.log(`Dynamic constraint applied to ${layoutItem.i}: ${layoutItem.w}×${layoutItem.h}`);
    }
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Dynamic Min/Max Constraints - React Native</Text>
        <Text style={styles.subtitle}>
          Constraints change based on item dimensions during resize
        </Text>
        
        <ReactGridLayout
          layout={this.generateLayout()}
          onLayoutChange={this.onLayoutChange}
          onResize={this.onResize}
          isDraggable={this.props.isDraggable}
          isResizable={this.props.isResizable}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.rules}>
          <Text style={styles.rulesTitle}>Constraint Rules:</Text>
          <Text style={styles.ruleText}>• If height {'<'} 3: Maximum width = 2</Text>
          <Text style={styles.ruleText}>• If height ≥ 3: Minimum width = 2</Text>
        </View>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Dynamic Constraint Test: Resize items to see constraints applied in real-time
          </Text>
          <Text style={styles.infoText}>
            Constraints automatically update based on current item height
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
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#81C784',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  dimensionText: {
    fontSize: 12,
    color: '#388E3C',
    marginTop: 2
  },
  constraintText: {
    fontSize: 9,
    color: '#4CAF50',
    marginTop: 2,
    fontWeight: 'bold'
  },
  rules: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginVertical: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50'
  },
  rulesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8
  },
  ruleText: {
    fontSize: 12,
    color: '#555',
    marginBottom: 4
  },
  info: {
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