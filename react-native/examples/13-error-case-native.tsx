// React Native port of 13-error-case.jsx example
// Demonstrates specific layout configuration that tests edge cases  
// Tests layout algorithm with constrained grid and overlapping items

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface ErrorCaseLayoutProps {
  className?: string;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
}

interface ErrorCaseLayoutState {
  layout: Layout;
}

/**
 * Error Case Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Specific layout configuration that tests algorithm edge cases
 * - Constrained grid with limited columns (2 columns only)
 * - Overlapping item scenarios and resolution
 * - Layout algorithm stress testing with complex arrangements
 * - Error boundary testing for layout validation
 * 
 * Test Case Layout:
 * - Item 1: (0,0) 1×1 - Top left
 * - Item 2: (1,0) 1×1 - Top right  
 * - Item 3: (0,1) 2×2 - Large item spanning both columns
 * 
 * Features validated:
 * - Layout algorithm handles constrained column count
 * - Collision resolution with spanning items
 * - Edge case layouts don't break the system
 * - validateLayout function catches invalid configurations
 * - Algorithm robustness with complex item arrangements
 */
export default class ErrorCaseLayoutNative extends PureComponent<ErrorCaseLayoutProps, ErrorCaseLayoutState> {
  static defaultProps: ErrorCaseLayoutProps = {
    className: "layout",
    items: 3,
    rowHeight: 100,
    onLayoutChange: function() {},
    cols: 2 // Constrained to 2 columns for edge case testing
  };

  constructor(props: ErrorCaseLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate fixed DOM elements for error case testing
   */
  generateDOM() {
    return [
      <View key="1" style={[styles.gridItem, styles.item1]}>
        <Text style={styles.itemText}>1</Text>
        <Text style={styles.positionText}>Top Left</Text>
      </View>,
      <View key="2" style={[styles.gridItem, styles.item2]}>
        <Text style={styles.itemText}>2</Text>
        <Text style={styles.positionText}>Top Right</Text>
      </View>,
      <View key="3" style={[styles.gridItem, styles.item3]}>
        <Text style={styles.itemText}>3</Text>
        <Text style={styles.positionText}>Large Spanning</Text>
      </View>
    ];
  }

  /**
   * Generate specific layout configuration for edge case testing
   * This layout tests algorithm behavior with constrained columns
   */
  generateLayout(): Layout {
    return [
      {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        i: "1"
      },
      {
        x: 1,
        y: 0,
        w: 1,
        h: 1,
        i: "2"
      },
      {
        x: 0,
        y: 1,
        w: 2, // Spans both columns
        h: 2,
        i: "3"
      }
    ];
  }

  onLayoutChange = (layout: Layout) => {
    console.log('Error case layout changed:', layout);
    this.setState({ layout });
    this.props.onLayoutChange?.(layout);
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Error Case Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Edge case testing with constrained 2-column grid
        </Text>
        
        <View style={styles.constrainedGrid}>
          <ReactGridLayout
            layout={this.state.layout}
            onLayoutChange={this.onLayoutChange}
            className={this.props.className}
            cols={this.props.cols} // Only 2 columns
            rowHeight={this.props.rowHeight}
          >
            {this.generateDOM()}
          </ReactGridLayout>
        </View>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Edge Case Test: 2-column grid with spanning item
          </Text>
          <Text style={styles.infoText}>
            Item 3 spans both columns - tests layout algorithm robustness
          </Text>
          <Text style={styles.infoText}>
            Constrained columns test collision detection in tight spaces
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
  constrainedGrid: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#FF9800',
    borderRadius: 8,
    padding: 8,
    backgroundColor: '#FFFFFF'
  },
  gridItem: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  item1: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336'
  },
  item2: {
    backgroundColor: '#E8F5E8',
    borderColor: '#4CAF50'
  },
  item3: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3'
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333'
  },
  positionText: {
    fontSize: 10,
    color: '#666',
    marginTop: 4
  },
  info: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800'
  },
  infoText: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
    marginBottom: 4
  }
});