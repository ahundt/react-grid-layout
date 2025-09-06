// React Native port of 17-responsive-bootstrap-style.jsx example
// Demonstrates Bootstrap-style responsive design patterns
// Tests responsive grid with Bootstrap-like breakpoints and column behaviors

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { 
  ResponsiveReactGridLayoutNative, 
  WidthProviderNative,
  Layout,
  ResponsiveLayout
} from "../src/index";

// Create responsive grid layout with width provider
const ResponsiveReactGridLayout = WidthProviderNative(ResponsiveReactGridLayoutNative);

interface ResponsiveBootstrapStyleProps {
  className?: string;
  rowHeight?: number;
  onLayoutChange?: () => void;
}

interface ResponsiveBootstrapStyleState {
  currentBreakpoint: string;
  layouts: ResponsiveLayout<string>;
}

/**
 * Responsive Bootstrap Style Example - React Native Version
 * 
 * Demonstrates:
 * - Bootstrap-style responsive design patterns
 * - Mobile-first responsive approach
 * - Column count changes across breakpoints
 * - Layout adaptation for different screen sizes
 * - Professional responsive design patterns
 * 
 * Bootstrap-style breakpoints:
 * - xs: 1-2 columns (phones)
 * - sm: 3-4 columns (large phones)  
 * - md: 6-8 columns (tablets)
 * - lg: 10-12 columns (desktops)
 * 
 * Features validated:
 * - Mobile-first responsive design
 * - Progressive enhancement across screen sizes
 * - Column count scaling with viewport
 * - Content reflow for different devices
 * - Professional responsive grid patterns
 */
export default class ResponsiveBootstrapStyleNative extends PureComponent<ResponsiveBootstrapStyleProps, ResponsiveBootstrapStyleState> {
  static defaultProps: ResponsiveBootstrapStyleProps = {
    className: "layout",
    rowHeight: 30,
    onLayoutChange: function() {}
  };

  state: ResponsiveBootstrapStyleState = {
    currentBreakpoint: "lg",
    layouts: this.generateBootstrapLayouts()
  };

  /**
   * Generate Bootstrap-style responsive layouts
   * Different layouts optimized for each screen size
   */
  generateBootstrapLayouts(): ResponsiveLayout<string> {
    return {
      // Desktop: 3 columns of content
      lg: [
        { i: 'header', x: 0, y: 0, w: 12, h: 1 }, // Full width header
        { i: 'sidebar', x: 0, y: 1, w: 3, h: 4 }, // Left sidebar
        { i: 'main', x: 3, y: 1, w: 6, h: 4 },    // Main content
        { i: 'aside', x: 9, y: 1, w: 3, h: 4 },   // Right sidebar
        { i: 'footer', x: 0, y: 5, w: 12, h: 1 }  // Full width footer
      ],
      // Tablet: 2 columns
      md: [
        { i: 'header', x: 0, y: 0, w: 10, h: 1 },
        { i: 'main', x: 0, y: 1, w: 7, h: 4 },
        { i: 'sidebar', x: 7, y: 1, w: 3, h: 2 },
        { i: 'aside', x: 7, y: 3, w: 3, h: 2 },
        { i: 'footer', x: 0, y: 5, w: 10, h: 1 }
      ],
      // Mobile: Single column
      sm: [
        { i: 'header', x: 0, y: 0, w: 6, h: 1 },
        { i: 'main', x: 0, y: 1, w: 6, h: 3 },
        { i: 'sidebar', x: 0, y: 4, w: 6, h: 2 },
        { i: 'aside', x: 0, y: 6, w: 6, h: 2 },
        { i: 'footer', x: 0, y: 8, w: 6, h: 1 }
      ],
      // Small phones: Stacked
      xs: [
        { i: 'header', x: 0, y: 0, w: 4, h: 1 },
        { i: 'main', x: 0, y: 1, w: 4, h: 3 },
        { i: 'sidebar', x: 0, y: 4, w: 4, h: 2 },
        { i: 'aside', x: 0, y: 6, w: 4, h: 2 },
        { i: 'footer', x: 0, y: 8, w: 4, h: 1 }
      ]
    };
  }

  generateDOM() {
    const componentData = {
      'header': { name: 'Header', color: '#FF9800', description: 'Site navigation' },
      'sidebar': { name: 'Sidebar', color: '#2196F3', description: 'Side menu' },
      'main': { name: 'Main Content', color: '#4CAF50', description: 'Primary content' },
      'aside': { name: 'Aside', color: '#9C27B0', description: 'Secondary info' },
      'footer': { name: 'Footer', color: '#607D8B', description: 'Site footer' }
    };

    return Object.keys(componentData).map(key => {
      const data = componentData[key];
      return (
        <View 
          key={key}
          style={[
            styles.bootstrapItem,
            { backgroundColor: data.color + '20', borderColor: data.color }
          ]}
        >
          <Text style={[styles.componentName, { color: data.color }]}>
            {data.name}
          </Text>
          <Text style={styles.componentDescription}>
            {data.description}
          </Text>
          <Text style={styles.breakpointInfo}>
            Breakpoint: {this.state.currentBreakpoint}
          </Text>
        </View>
      );
    });
  }

  onBreakpointChange = (breakpoint: string) => {
    this.setState({ currentBreakpoint: breakpoint });
    console.log(`Bootstrap-style breakpoint: ${breakpoint}`);
  };

  onLayoutChange = (layout: Layout, layouts: ResponsiveLayout<string>) => {
    this.setState({ layouts });
  };

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Bootstrap Style Responsive - React Native</Text>
        <Text style={styles.subtitle}>
          Professional responsive design patterns
        </Text>
        
        <View style={styles.breakpointIndicator}>
          <Text style={styles.breakpointText}>
            Current: {this.state.currentBreakpoint} | 
            Cols: {{ lg: 12, md: 10, sm: 6, xs: 4 }[this.state.currentBreakpoint] || 2}
          </Text>
        </View>
        
        <ResponsiveReactGridLayout
          {...this.props}
          layouts={this.state.layouts}
          onBreakpointChange={this.onBreakpointChange}
          onLayoutChange={this.onLayoutChange}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          compactType={this.state.compactType}
        >
          {this.generateDOM()}
        </ResponsiveReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Bootstrap Pattern: Header → Sidebar + Main + Aside → Footer
          </Text>
          <Text style={styles.infoText}>
            Responsive: Desktop (3-col) → Tablet (2-col) → Mobile (1-col)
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
  breakpointIndicator: {
    backgroundColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    borderRadius: 4,
    marginBottom: 20
  },
  breakpointText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  bootstrapItem: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  componentName: {
    fontSize: 14,
    fontWeight: 'bold'
  },
  componentDescription: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    textAlign: 'center'
  },
  breakpointInfo: {
    fontSize: 9,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic'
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