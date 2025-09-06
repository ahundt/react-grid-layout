// React Native port of 06-dynamic-add-remove.jsx example
// Demonstrates dynamic item add/remove with responsive layouts  
// Tests layout management with changing item counts and breakpoint awareness

import React, { PureComponent } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { 
  ResponsiveReactGridLayoutNative, 
  WidthProviderNative, 
  Layout, 
  LayoutItem 
} from "../src/index";

// Create responsive grid layout with width provider
const ResponsiveReactGridLayout = WidthProviderNative(ResponsiveReactGridLayoutNative);

interface AddRemoveLayoutProps {
  className?: string;
  cols?: { [key: string]: number };
  rowHeight?: number;
}

interface GridItem extends LayoutItem {
  add?: boolean;
}

interface AddRemoveLayoutState {
  items: GridItem[];
  newCounter: number;
}

/**
 * Add/Remove Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Dynamic item addition and removal
 * - Breakpoint-aware item positioning  
 * - Add button functionality
 * - Remove button (×) click handling
 * - State consistency after multiple add/remove cycles
 * - Memory leak prevention during item lifecycle
 * - Layout synchronization with dynamic children
 * 
 * Features validated:
 * - synchronizeLayoutWithChildren with changing item count
 * - Responsive layout management across breakpoints
 * - Dynamic key generation and state management
 * - Grid compaction after item removal
 * - UI state consistency during layout changes
 */
export default class AddRemoveLayoutNative extends PureComponent<AddRemoveLayoutProps, AddRemoveLayoutState> {
  static defaultProps: AddRemoveLayoutProps = {
    className: "layout",
    cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
    rowHeight: 100
  };

  constructor(props: AddRemoveLayoutProps) {
    super(props);

    this.state = {
      items: [0, 1, 2, 3, 4].map((i, key, list) => ({
        i: i.toString(),
        x: i * 2,
        y: 0,
        w: 2,
        h: 2,
        add: i === (list.length - 1) // Last item is add button
      })),
      newCounter: 5 // Start counter after initial items
    };
  }

  /**
   * Create grid items with add/remove functionality
   * Handles dynamic item creation and removal actions
   */
  createElement(el: GridItem) {
    const isAddButton = el.add;
    const itemId = isAddButton ? "+" : el.i;
    
    return (
      <View key={itemId} style={styles.gridItem}>
        {isAddButton ? (
          <TouchableOpacity
            style={styles.addButton}
            onPress={this.onAddItem}
          >
            <Text style={styles.addText}>Add +</Text>
            <Text style={styles.addHint}>Tap to add item</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.itemContent}>
            <Text style={styles.itemText}>{el.i}</Text>
            
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => this.onRemoveItem(el.i)}
            >
              <Text style={styles.removeText}>×</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  onAddItem = () => {
    console.log("Adding new item");
    const newItem: GridItem = {
      i: this.state.newCounter.toString(),
      x: (this.state.items.length * 2) % 12,
      y: 0, // Will be compacted to correct position
      w: 2,
      h: 2,
      add: false
    };

    // Update add button to be at end
    const updatedItems = this.state.items.map(item => ({
      ...item,
      add: false
    }));
    
    // Add new item and new add button
    const newAddButton: GridItem = {
      i: (this.state.newCounter + 1).toString(),
      x: ((this.state.items.length + 1) * 2) % 12,
      y: 0,
      w: 2,
      h: 2,
      add: true
    };

    this.setState({
      items: [...updatedItems, newItem, newAddButton],
      newCounter: this.state.newCounter + 2
    });
  };

  onRemoveItem = (itemId: string) => {
    console.log("Removing item", itemId);
    this.setState({
      items: this.state.items.filter(item => item.i !== itemId)
    });
  };

  onBreakpointChange = (breakpoint: string) => {
    console.log("Breakpoint changed:", breakpoint);
  };

  onLayoutChange = (layout: Layout, layouts: any) => {
    console.log("Layout changed:", layout.length, "items");
  };

  render() {
    // Convert items to layouts for responsive grid
    const currentLayout = this.state.items;
    const layouts = {
      lg: currentLayout,
      md: currentLayout,
      sm: currentLayout,
      xs: currentLayout,
      xxs: currentLayout
    };

    return (
      <View style={styles.container}>
        <Text style={styles.title}>Dynamic Add/Remove - React Native</Text>
        <Text style={styles.subtitle}>
          Add and remove grid items dynamically ({this.state.items.length} items)
        </Text>
        
        <ResponsiveReactGridLayout
          {...this.props}
          layouts={layouts}
          onBreakpointChange={this.onBreakpointChange}
          onLayoutChange={this.onLayoutChange}
        >
          {this.state.items.map(item => this.createElement(item))}
        </ResponsiveReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Dynamic Test: Add items with + button, remove with × button
          </Text>
          <Text style={styles.infoText}>
            Layout automatically adjusts for responsive breakpoints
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
    borderRadius: 8,
    overflow: 'hidden'
  },
  itemContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16
  },
  itemText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333'
  },
  addButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16
  },
  addText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },
  addHint: {
    fontSize: 12,
    color: '#E8F5E8',
    marginTop: 4
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    backgroundColor: '#FF5722',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  removeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF'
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