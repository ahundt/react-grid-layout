// React Native port of 16-bounded.jsx example
// Demonstrates boundary constraints with isBounded property
// Tests drag/resize operations within container boundaries

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface BoundedLayoutProps {
  className?: string;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
  y?: number;
}

interface BoundedLayoutState {
  layout: Layout;
}

/**
 * Bounded Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Boundary constraints with isBounded property  
 * - Drag operations constrained to container boundaries
 * - Resize operations respecting container limits
 * - Grid boundary enforcement algorithms
 * - React Native boundary detection with gesture handling
 * 
 * Features validated:
 * - isBounded property prevents items from leaving container
 * - Gesture system respects boundary constraints
 * - Mathematical boundary calculations work correctly
 * - Container measurement integration with constraints
 * - Touch interaction boundary feedback
 */
export default class BoundedLayoutNative extends PureComponent<BoundedLayoutProps, BoundedLayoutState> {
  static defaultProps: BoundedLayoutProps = {
    className: "layout",
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12
  };

  constructor(props: BoundedLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views with boundary indicators
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 20); i++) {
      items.push(
        <View key={i} style={styles.gridItem}>
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.boundaryText}>BOUNDED</Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Generate layout using same algorithm as original
   * All items will be bounded to container
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 20); i++) {
      const y = p.y || Math.ceil(Math.random() * 4) + 1;
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6) * y,
        w: 2,
        h: y,
        i: i.toString(),
        isBounded: true // Enable boundary constraints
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
        <Text style={styles.title}>Bounded Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Grid items constrained to container boundaries
        </Text>
        
        <View style={styles.gridContainer}>
          <ReactGridLayout
            layout={this.state.layout}
            onLayoutChange={this.onLayoutChange}
            isBounded={true} // Enable boundary constraints for all items
            cols={this.props.cols}
            rowHeight={this.props.rowHeight}
            className={this.props.className}
          >
            {this.generateDOM()}
          </ReactGridLayout>
        </View>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Boundary Test: All items are constrained to container boundaries
          </Text>
          <Text style={styles.infoText}>
            Try dragging items to edges - they cannot exceed container bounds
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
  gridContainer: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#FF3B30',
    borderRadius: 8,
    padding: 8,
    backgroundColor: '#FFFFFF'
  },
  gridItem: {
    backgroundColor: '#FFE5E5',
    borderWidth: 1,
    borderColor: '#FF6B6B',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D63031'
  },
  boundaryText: {
    fontSize: 8,
    color: '#A0522D',
    marginTop: 2,
    fontWeight: 'bold'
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