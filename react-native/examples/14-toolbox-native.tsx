// React Native port of 14-toolbox.jsx example  
// Demonstrates toolbox functionality with item transfer
// Tests complex UI interactions and multi-breakpoint state management

import React, { Component } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { 
  ResponsiveReactGridLayoutNative, 
  WidthProviderNative,
  Layout,
  LayoutItem,
  ResponsiveLayout 
} from "../src/index";

// Create responsive grid layout with width provider
const ResponsiveReactGridLayout = WidthProviderNative(ResponsiveReactGridLayoutNative);

interface ToolBoxItemProps {
  item: LayoutItem;
  onTakeItem: (item: LayoutItem) => void;
}

interface ToolBoxProps {
  items: LayoutItem[];
  onTakeItem: (item: LayoutItem) => void;
}

interface ToolboxLayoutProps {
  className?: string;
  rowHeight?: number;
  onLayoutChange?: () => void;
  cols?: { [key: string]: number };
  initialLayout?: Layout;
}

interface ToolboxLayoutState {
  currentBreakpoint: string;
  compactType: 'vertical' | 'horizontal' | null;
  mounted: boolean;
  layouts: ResponsiveLayout<string>;
  toolbox: ResponsiveLayout<string>;
}

/**
 * Toolbox Item Component
 * Individual item in the toolbox that can be taken and added to grid
 */
class ToolBoxItemNative extends Component<ToolBoxItemProps> {
  render() {
    return (
      <TouchableOpacity
        style={styles.toolboxItem}
        onPress={() => this.props.onTakeItem(this.props.item)}
      >
        <Text style={styles.toolboxItemText}>{this.props.item.i}</Text>
      </TouchableOpacity>
    );
  }
}

/**
 * Toolbox Component  
 * Container for items that can be added to the grid
 */
class ToolBoxNative extends Component<ToolBoxProps> {
  render() {
    return (
      <View style={styles.toolbox}>
        <Text style={styles.toolboxTitle}>Toolbox</Text>
        <ScrollView horizontal style={styles.toolboxItems}>
          {this.props.items.map(item => (
            <ToolBoxItemNative
              key={item.i}
              item={item}
              onTakeItem={this.props.onTakeItem}
            />
          ))}
        </ScrollView>
      </View>
    );
  }
}

// Generate initial layout
function generateLayout(): Layout {
  return [
    { i: 'grid-1', x: 0, y: 0, w: 2, h: 2 },
    { i: 'grid-2', x: 2, y: 0, w: 2, h: 2 },
    { i: 'grid-3', x: 4, y: 0, w: 2, h: 2 }
  ];
}

// Generate toolbox items
function generateToolboxItems(): LayoutItem[] {
  return [
    { i: 'toolbox-1', x: 0, y: 0, w: 1, h: 1 },
    { i: 'toolbox-2', x: 0, y: 0, w: 2, h: 1 },
    { i: 'toolbox-3', x: 0, y: 0, w: 1, h: 2 },
    { i: 'toolbox-4', x: 0, y: 0, w: 2, h: 2 }
  ];
}

/**
 * Toolbox Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Toolbox item show/hide functionality
 * - Multi-breakpoint toolbox state management
 * - Item transfer between grid and toolbox
 * - Breakpoint change handling for toolbox items
 * - Layout generation with toolbox integration
 * - Memory management for complex state
 * 
 * Features validated:
 * - ResponsiveReactGridLayoutNative with toolbox integration
 * - Dynamic layout modification with item addition/removal
 * - Breakpoint-specific item management
 * - Touch interaction for item transfer
 * - Complex state synchronization between grid and toolbox
 */
export default class ToolboxLayoutNative extends Component<ToolboxLayoutProps, ToolboxLayoutState> {
  static defaultProps: ToolboxLayoutProps = {
    className: "layout",
    rowHeight: 30,
    onLayoutChange: function() {},
    cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
    initialLayout: generateLayout()
  };

  state: ToolboxLayoutState = {
    currentBreakpoint: "lg",
    compactType: "vertical",
    mounted: false,
    layouts: { lg: this.props.initialLayout || generateLayout() },
    toolbox: { lg: generateToolboxItems() }
  };

  componentDidMount() {
    this.setState({ mounted: true });
  }

  /**
   * Generate grid items with remove functionality
   */
  generateDOM() {
    const currentLayout = this.state.layouts[this.state.currentBreakpoint] || [];
    
    return currentLayout.map(l => (
      <View key={l.i} style={styles.gridItem}>
        <Text style={styles.gridItemText}>{l.i}</Text>
        
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => this.onPutItem(l)}
        >
          <Text style={styles.removeText}>×</Text>
        </TouchableOpacity>
      </View>
    ));
  }

  /**
   * Take item from toolbox and add to grid
   */
  onTakeItem = (item: LayoutItem) => {
    const currentBreakpoint = this.state.currentBreakpoint;
    const currentLayout = this.state.layouts[currentBreakpoint] || [];
    const currentToolbox = this.state.toolbox[currentBreakpoint] || [];
    
    // Add item to grid layout
    const newLayoutItem = {
      ...item,
      x: 0,
      y: 0 // Will be positioned by layout algorithm
    };
    
    const newLayouts = {
      ...this.state.layouts,
      [currentBreakpoint]: [...currentLayout, newLayoutItem]
    };
    
    // Remove item from toolbox
    const newToolbox = {
      ...this.state.toolbox,
      [currentBreakpoint]: currentToolbox.filter(toolboxItem => toolboxItem.i !== item.i)
    };
    
    this.setState({
      layouts: newLayouts,
      toolbox: newToolbox
    });
  };

  /**
   * Put item back to toolbox from grid
   */
  onPutItem = (item: LayoutItem) => {
    const currentBreakpoint = this.state.currentBreakpoint;
    const currentLayout = this.state.layouts[currentBreakpoint] || [];
    const currentToolbox = this.state.toolbox[currentBreakpoint] || [];
    
    // Remove item from grid
    const newLayouts = {
      ...this.state.layouts,
      [currentBreakpoint]: currentLayout.filter(layoutItem => layoutItem.i !== item.i)
    };
    
    // Add item back to toolbox
    const newToolbox = {
      ...this.state.toolbox,
      [currentBreakpoint]: [...currentToolbox, item]
    };
    
    this.setState({
      layouts: newLayouts,
      toolbox: newToolbox
    });
  };

  onBreakpointChange = (breakpoint: string) => {
    this.setState({ currentBreakpoint: breakpoint });
  };

  onLayoutChange = (layout: Layout, layouts: ResponsiveLayout<string>) => {
    this.setState({ layouts });
  };

  render() {
    const currentToolboxItems = this.state.toolbox[this.state.currentBreakpoint] || [];
    
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Toolbox Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Transfer items between grid and toolbox
        </Text>
        
        {/* Toolbox */}
        <ToolBoxNative
          items={currentToolboxItems}
          onTakeItem={this.onTakeItem}
        />
        
        {/* Responsive Grid */}
        <View style={styles.gridArea}>
          <ResponsiveReactGridLayout
            {...this.props}
            layouts={this.state.layouts}
            onBreakpointChange={this.onBreakpointChange}
            onLayoutChange={this.onLayoutChange}
            compactType={this.state.compactType}
          >
            {this.generateDOM()}
          </ResponsiveReactGridLayout>
        </View>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Toolbox Test: Tap toolbox items to add to grid, tap × to remove
          </Text>
          <Text style={styles.infoText}>
            Breakpoint: {this.state.currentBreakpoint} | Items in grid: {this.state.layouts[this.state.currentBreakpoint]?.length || 0}
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
    paddingHorizontal: 20
  },
  toolbox: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    padding: 16
  },
  toolboxTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333'
  },
  toolboxItems: {
    flexDirection: 'row'
  },
  toolboxItem: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8
  },
  toolboxItemText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600'
  },
  gridArea: {
    flex: 1,
    padding: 20
  },
  gridItem: {
    backgroundColor: '#E8F4FF',
    borderWidth: 1,
    borderColor: '#81D4FA',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  gridItemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0277BD'
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    backgroundColor: '#FF5722',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  removeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold'
  },
  info: {
    padding: 16,
    backgroundColor: '#F0F0F0'
  },
  infoText: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
    marginBottom: 4
  }
});