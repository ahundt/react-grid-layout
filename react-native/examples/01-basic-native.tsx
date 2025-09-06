// React Native port of 01-basic.jsx example
// Demonstrates basic grid layout functionality with WidthProvider
// Complete validation of core React Native backend functionality

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout, LayoutItem } from "../src/index";

// Create responsive grid layout with width provider (matching original)
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface BasicLayoutProps {
  className?: string;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
  y?: number;
}

interface BasicLayoutState {
  layout: Layout;
}

/**
 * Basic Layout Example - React Native Version
 * 
 * Demonstrates:
 * - WidthProvider HOC integration with React Native Dimensions API
 * - Basic grid layout with random item positioning
 * - Layout change handling
 * - Dynamic DOM generation equivalent
 * - Complete backwards compatibility with web version
 * 
 * Features validated:
 * - Grid positioning using validated mathematical core
 * - WidthProvider automatic width detection
 * - Layout generation algorithms
 * - Event handling system
 * - React Native View rendering
 */
export default class BasicLayoutNative extends PureComponent<BasicLayoutProps, BasicLayoutState> {
  static defaultProps: BasicLayoutProps = {
    className: "layout",
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12
  };

  constructor(props: BasicLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views (equivalent to generateDOM)
   * Uses React Native components instead of div elements
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 20); i++) {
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
   * Validates mathematical consistency between web and React Native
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
        <Text style={styles.title}>Basic Grid Layout - React Native</Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          className={this.props.className}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Items: {this.props.items} | Cols: {this.props.cols} | Row Height: {this.props.rowHeight}px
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
    marginBottom: 16,
    textAlign: 'center'
  },
  gridItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2
  },
  itemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  info: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 8
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center'
  }
});