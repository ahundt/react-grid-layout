// React Native port of 19-allow-overlap.jsx example
// Demonstrates allowOverlap functionality for overlapping grid items
// Tests layout behavior when items are allowed to overlap each other

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface AllowOverlapProps {
  className?: string;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
  y?: number;
}

interface AllowOverlapState {
  layout: Layout;
}

/**
 * Allow Overlap Layout Example - React Native Version
 * 
 * Demonstrates:
 * - allowOverlap=true enables item overlapping
 * - Items can be placed on top of each other
 * - No collision resolution when overlap is allowed
 * - Visual layering with React Native zIndex
 * - Testing overlap behavior with multiple items
 * 
 * Features validated:
 * - allowOverlap prop disables collision resolution
 * - Items can occupy the same grid positions
 * - moveElement respects allowOverlap setting
 * - Visual feedback for overlapped items
 * - React Native z-index layering for overlaps
 */
export default class AllowOverlapNative extends PureComponent<AllowOverlapProps, AllowOverlapState> {
  static defaultProps: AllowOverlapProps = {
    className: "layout",
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12
  };

  constructor(props: AllowOverlapProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views with overlap indicators
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 20); i++) {
      const opacity = 0.7 + (i % 3) * 0.1; // Varying opacity for overlap visibility
      
      items.push(
        <View 
          key={i} 
          style={[
            styles.gridItem,
            { 
              backgroundColor: this.getItemColor(i),
              opacity: opacity,
              zIndex: i // Layering for overlap visualization
            }
          ]}
        >
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.overlapText}>OVERLAP OK</Text>
          <Text style={styles.zIndexText}>z: {i}</Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Get item color with variation for overlap visibility
   */
  getItemColor(index: number): string {
    const colors = [
      '#FFEBEE', '#E8F5E8', '#E3F2FD', '#FFF3E0', '#F3E5F5',
      '#E0F2F1', '#FFF8E1', '#FCE4EC', '#E8EAF6', '#F1F8E9'
    ];
    return colors[index % colors.length];
  }

  /**
   * Generate layout that may create overlaps for testing
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 20); i++) {
      const y = p.y || Math.ceil(Math.random() * 4) + 1;
      
      // Some items intentionally placed close together to test overlap
      const x = i < 5 ? (i % 3) * 2 : (i * 2) % 12; // First 5 items closer together
      
      layout.push({
        x: x,
        y: i < 5 ? Math.floor(i / 3) : Math.floor(i / 6) * y,
        w: 2,
        h: y,
        i: i.toString()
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
        <Text style={styles.title}>Allow Overlap Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Items can overlap each other (allowOverlap: true)
        </Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          allowOverlap={true} // Enable overlapping
          useCSSTransforms={true} // Enable transforms for layering
          className={this.props.className}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Overlap Test: Items can be placed on top of each other
          </Text>
          <Text style={styles.infoText}>
            Visual layering shows overlapped items with different opacity and z-index
          </Text>
          <Text style={styles.infoText}>
            Try dragging items over each other - no collision resolution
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333'
  },
  overlapText: {
    fontSize: 8,
    color: '#666',
    marginTop: 2,
    fontWeight: 'bold'
  },
  zIndexText: {
    fontSize: 7,
    color: '#999',
    marginTop: 1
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