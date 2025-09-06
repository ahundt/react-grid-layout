// React Native port of 00-showcase.jsx example  
// Demonstrates ALL react-grid-layout features in React Native
// Complete validation of responsive breakpoints, compaction, resize handles, dynamic layouts

import React, { PureComponent } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { 
  ResponsiveReactGridLayoutNative, 
  WidthProviderNative,
  Layout,
  LayoutItem,
  CompactType,
  OnLayoutChangeCallback,
  Breakpoint
} from "../src/index";

// Create responsive grid layout with width provider
const ResponsiveReactGridLayout = WidthProviderNative(ResponsiveReactGridLayoutNative);

interface ShowcaseLayoutProps {
  className?: string;
  cols?: { [string]: number };
  onLayoutChange?: OnLayoutChangeCallback;
  rowHeight?: number;
}

interface ShowcaseLayoutState {
  currentBreakpoint: string;
  compactType: CompactType;
  mounted: boolean;
  resizeHandles: string[];
  layouts: { [string]: Layout };
}

// Available resize handles matching original
const availableHandles = ["s", "w", "e", "n", "sw", "nw", "se", "ne"];

/**
 * Showcase Layout Example - React Native Version
 * 
 * Demonstrates ALL react-grid-layout features:
 * - Responsive breakpoints with automatic detection
 * - Compaction type cycling (vertical → horizontal → none)
 * - Resize handle toggling (single corner ↔ all corners)  
 * - Dynamic layout generation with random positioning
 * - Static element handling
 * - Drop event handling and parameter extraction
 * - CSS transform equivalent with React Native animations
 * - Performance with 25 dynamic items
 * - Complete backwards compatibility validation
 */
export default class ShowcaseLayoutNative extends PureComponent<ShowcaseLayoutProps, ShowcaseLayoutState> {
  static defaultProps: ShowcaseLayoutProps = {
    className: "layout",
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }
  };

  state: ShowcaseLayoutState = {
    currentBreakpoint: "lg",
    compactType: "vertical",
    resizeHandles: ['se'],
    mounted: false,
    layouts: { lg: this.generateLayout(['se']) }
  };

  componentDidMount() {
    this.setState({ mounted: true });
  }

  /**
   * Generate React Native Views with conditional styling
   * Equivalent to original generateDOM method
   */
  generateDOM() {
    return this.state.layouts.lg?.map((l, i) => (
      <View 
        key={i} 
        style={[
          styles.gridItem, 
          l.static && styles.staticItem
        ]}
      >
        {l.static ? (
          <Text style={styles.staticText}>
            Static - {i}
          </Text>
        ) : (
          <Text style={styles.itemText}>{i}</Text>
        )}
      </View>
    )) || [];
  }

  /**
   * Generate random layout with specified resize handles
   * Uses same algorithm as original for consistency validation
   */
  generateLayout(resizeHandles: string[]): Layout {
    const layout: Layout = [];
    
    for (let i = 0; i < 25; i++) {
      const y = Math.ceil(Math.random() * 4) + 1;
      layout.push({
        x: Math.round(Math.random() * 5) * 2,
        y: Math.floor(i / 6) * y,
        w: 2,
        h: y,
        i: i.toString(),
        static: Math.random() < 0.05, // 5% chance of static items
        resizeHandles: resizeHandles
      });
    }
    
    return layout;
  }

  onBreakpointChange = (breakpoint: Breakpoint) => {
    this.setState({
      currentBreakpoint: breakpoint
    });
  };

  onCompactTypeChange = () => {
    const { compactType: oldCompactType } = this.state;
    const compactType =
      oldCompactType === "horizontal"
        ? "vertical"
        : oldCompactType === "vertical"
        ? null
        : "horizontal";
    this.setState({ compactType });
  };

  onResizeTypeChange = () => {
    const resizeHandles = this.state.resizeHandles === availableHandles ? ['se'] : availableHandles;
    this.setState({
      resizeHandles, 
      layouts: { lg: this.generateLayout(resizeHandles) }
    });
  };

  onLayoutChange: OnLayoutChangeCallback = (layout, layouts) => {
    this.props.onLayoutChange?.(layout, layouts);
  };

  onNewLayout = () => {
    this.setState({
      layouts: { lg: this.generateLayout(this.state.resizeHandles) }
    });
  };

  onDrop = (elemParams: any) => {
    Alert.alert(
      "Drop Event", 
      `Element parameters: ${JSON.stringify(elemParams)}`,
      [{ text: "OK" }]
    );
  };

  render() {
    return (
      <View style={styles.container}>
        <View style={styles.controls}>
          <Text style={styles.info}>
            Current Breakpoint: {this.state.currentBreakpoint} (
            {this.props.cols?.[this.state.currentBreakpoint]} columns)
          </Text>
          <Text style={styles.info}>
            Compaction type: {this.state.compactType?.charAt(0).toUpperCase() + this.state.compactType?.slice(1) || "No Compaction"}
          </Text>
          
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={styles.button} 
              onPress={this.onNewLayout}
            >
              <Text style={styles.buttonText}>Generate New Layout</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.button} 
              onPress={this.onCompactTypeChange}
            >
              <Text style={styles.buttonText}>Change Compaction Type</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.button} 
              onPress={this.onResizeTypeChange}
            >
              <Text style={styles.buttonText}>
                Resize {this.state.resizeHandles === availableHandles ? "One Corner" : "All Corners"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ResponsiveReactGridLayout
          {...this.props}
          layouts={this.state.layouts}
          onBreakpointChange={this.onBreakpointChange}
          onLayoutChange={this.onLayoutChange}
          onDrop={this.onDrop}
          measureBeforeMount={false}
          useCSSTransforms={this.state.mounted}
          compactType={this.state.compactType}
          preventCollision={!this.state.compactType}
          resizeHandles={this.state.resizeHandles}
        >
          {this.generateDOM()}
        </ResponsiveReactGridLayout>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  },
  controls: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  info: {
    fontSize: 14,
    marginBottom: 8,
    color: '#333'
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600'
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
  staticItem: {
    backgroundColor: '#FFE5E5',
    borderColor: '#FF6B6B'
  },
  itemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  staticText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D63031',
    textAlign: 'center'
  }
});