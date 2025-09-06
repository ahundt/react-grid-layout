// React Native port of 18-scale.jsx example
// Demonstrates transform scale functionality and interaction accuracy
// Tests scaled grid layout with proper coordinate conversion

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface ScaledLayoutProps {
  className?: string;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
  transformScale?: number;
  y?: number;
}

interface ScaledLayoutState {
  layout: Layout;
}

/**
 * Scaled Layout Example - React Native Version
 * 
 * Demonstrates:
 * - transformScale property for zoomed grid layouts
 * - Coordinate conversion accuracy with scaled grids
 * - Touch interaction accuracy with scaled elements
 * - Visual scaling with maintained interaction precision
 * - Transform property inheritance in React Native
 * 
 * Features validated:
 * - transformScale prop affects visual rendering
 * - Touch coordinates properly converted for scaled grid
 * - Mathematical calculations account for scale factor
 * - React Native transform scaling integration
 * - Interaction accuracy with scaled grid items
 */
export default class ScaledLayoutNative extends PureComponent<ScaledLayoutProps, ScaledLayoutState> {
  static defaultProps: ScaledLayoutProps = {
    className: "layout",
    items: 20,
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: 12,
    transformScale: 0.5 // 50% scale
  };

  constructor(props: ScaledLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views with scale indicators
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 20); i++) {
      items.push(
        <View key={i} style={styles.gridItem}>
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.scaleText}>
            Scale: {this.props.transformScale}×
          </Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Generate layout for scale testing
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
    this.setState({ layout });
    this.props.onLayoutChange?.(layout);
  }

  render() {
    const scale = this.props.transformScale || 1;
    
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Scaled Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Grid scaled to {Math.round(scale * 100)}% with accurate touch interaction
        </Text>
        
        <View style={[styles.scaledContainer, { transform: [{ scale: scale }] }]}>
          <ReactGridLayout
            layout={this.state.layout}
            onLayoutChange={this.onLayoutChange}
            transformScale={this.props.transformScale}
            className={this.props.className}
            cols={this.props.cols}
            rowHeight={this.props.rowHeight}
          >
            {this.generateDOM()}
          </ReactGridLayout>
        </View>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Scale Test: Grid visually scaled to {Math.round(scale * 100)}%
          </Text>
          <Text style={styles.infoText}>
            Touch interactions automatically adjusted for scale factor
          </Text>
          <Text style={styles.infoText}>
            Mathematical calculations account for transform scaling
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
  scaledContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#9C27B0',
    borderRadius: 8,
    padding: 16,
    transformOrigin: 'top left'
  },
  gridItem: {
    backgroundColor: '#F3E5F5',
    borderWidth: 1,
    borderColor: '#BA68C8',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#7B1FA2'
  },
  scaleText: {
    fontSize: 9,
    color: '#8E24AA',
    marginTop: 2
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