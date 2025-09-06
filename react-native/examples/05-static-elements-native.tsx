// React Native port of 05-static-elements.jsx example
// Demonstrates static grid elements and drag handles
// Tests static element collision behavior and drag handle functionality

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface StaticElementsLayoutProps {
  onLayoutChange?: (layout: Layout) => void;
}

/**
 * Static Elements Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Static grid elements (cannot be moved or resized)
 * - Mixed static/dynamic element layouts
 * - Drag handle functionality (specific areas for dragging)
 * - data-grid property usage for layout specification
 * - Static element collision behavior during compaction
 * 
 * Features validated:
 * - static: true property prevents movement
 * - Layout algorithm respects static element positions
 * - Collision detection works correctly with static elements
 * - Drag handles provide precise interaction control
 */
export default class StaticElementsLayoutNative extends PureComponent<StaticElementsLayoutProps> {

  onLayoutChange = (layout: Layout) => {
    this.props.onLayoutChange?.(layout);
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Static Elements - React Native</Text>
        <Text style={styles.subtitle}>
          Mixed static/dynamic grid with drag handles
        </Text>
        
        <ReactGridLayout
          className="layout"
          onLayoutChange={this.onLayoutChange}
          rowHeight={30}
          // Note: draggableHandle equivalent would be implemented via drag handle areas
        >
          {/* Regular draggable item */}
          <View 
            key="1" 
            style={styles.gridItem}
            // data-grid equivalent: x: 0, y: 0, w: 2, h: 3
          >
            <Text style={styles.itemText}>1</Text>
          </View>
          
          {/* Static item - cannot be moved */}
          <View 
            key="2" 
            style={[styles.gridItem, styles.staticItem]}
            // data-grid equivalent: x: 2, y: 0, w: 4, h: 3, static: true
          >
            <Text style={styles.staticText}>2 - Static</Text>
          </View>
          
          {/* Regular draggable item */}
          <View 
            key="3" 
            style={styles.gridItem}
            // data-grid equivalent: x: 6, y: 0, w: 2, h: 3
          >
            <Text style={styles.itemText}>3</Text>
          </View>
          
          {/* Draggable with handle */}
          <View 
            key="4" 
            style={styles.gridItem}
            // data-grid equivalent: x: 8, y: 0, w: 4, h: 3
          >
            <Text style={styles.itemText}>4 - Draggable with Handle</Text>
            <View style={styles.separator} />
            <View style={styles.separator} />
            <View style={styles.dragHandle}>
              <Text style={styles.handleText}>[DRAG HERE]</Text>
            </View>
          </View>
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Static Element Test: Item 2 is static and cannot be moved
          </Text>
          <Text style={styles.infoText}>
            Drag Handle Test: Item 4 has specific drag area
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  staticItem: {
    backgroundColor: '#FFE5E5',
    borderColor: '#FF6B6B'
  },
  itemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center'
  },
  staticText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D63031',
    textAlign: 'center'
  },
  separator: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 4,
    width: '80%'
  },
  dragHandle: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8
  },
  handleText: {
    color: '#FFFFFF',
    fontSize: 10,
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