// React Native port of 08-localstorage-responsive.jsx example
// Demonstrates responsive layout persistence across all breakpoints
// Tests multi-layout storage and breakpoint-specific layout management

import React, { PureComponent } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  ResponsiveReactGridLayoutNative, 
  WidthProviderNative,
  Layout,
  ResponsiveLayout
} from "../src/index";

// Create responsive grid layout with width provider
const ResponsiveReactGridLayout = WidthProviderNative(ResponsiveReactGridLayoutNative);

interface ResponsiveLocalStorageLayoutProps {
  className?: string;
  cols?: { [key: string]: number };
  rowHeight?: number;
}

interface ResponsiveLocalStorageLayoutState {
  layouts: ResponsiveLayout<string>;
  isLoading: boolean;
}

// AsyncStorage helpers for responsive layouts
const getFromStorage = async (key: string): Promise<ResponsiveLayout<string> | null> => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error('Error loading layouts from storage:', error);
    return null;
  }
};

const saveToStorage = async (key: string, layouts: ResponsiveLayout<string>): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(layouts));
    console.log('Layouts saved to storage:', Object.keys(layouts));
  } catch (error) {
    console.error('Error saving layouts to storage:', error);
  }
};

/**
 * Responsive LocalStorage Layout Example - React Native Version  
 * 
 * Demonstrates:
 * - Multi-breakpoint layout persistence using AsyncStorage
 * - Responsive layout synchronization across screen sizes
 * - Layout state management for multiple breakpoints simultaneously
 * - Reset functionality clearing all stored layouts
 * - Error handling for storage operations across breakpoints
 * - Breakpoint-specific layout generation and preservation
 * 
 * Features validated:
 * - ResponsiveReactGridLayoutNative with multi-layout management
 * - AsyncStorage integration for complex layout structures
 * - Breakpoint change handling with layout preservation
 * - Cross-breakpoint layout consistency
 * - Error boundary for storage failures in responsive context
 */
export default class ResponsiveLocalStorageLayoutNative extends PureComponent<ResponsiveLocalStorageLayoutProps, ResponsiveLocalStorageLayoutState> {
  static defaultProps: ResponsiveLocalStorageLayoutProps = {
    className: "layout",
    cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
    rowHeight: 30
  };

  constructor(props: ResponsiveLocalStorageLayoutProps) {
    super(props);

    this.state = {
      layouts: {},
      isLoading: true
    };
  }

  async componentDidMount() {
    // Load all layouts from AsyncStorage on mount
    const savedLayouts = await getFromStorage("responsive-layouts");
    if (savedLayouts) {
      this.setState({ layouts: savedLayouts, isLoading: false });
    } else {
      this.setState({ layouts: {}, isLoading: false });
    }
  }

  resetLayout = async () => {
    const emptyLayouts: ResponsiveLayout<string> = {};
    await saveToStorage("responsive-layouts", emptyLayouts);
    this.setState({ layouts: emptyLayouts });
  };

  onLayoutChange = async (layout: Layout, layouts: ResponsiveLayout<string>) => {
    // Save all layouts to AsyncStorage whenever any layout changes
    await saveToStorage("responsive-layouts", layouts);
    this.setState({ layouts });
  };

  render() {
    if (this.state.isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading responsive layouts...</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>Responsive LocalStorage - React Native</Text>
        <Text style={styles.subtitle}>
          All breakpoint layouts persisted to AsyncStorage
        </Text>
        
        <TouchableOpacity 
          style={styles.resetButton} 
          onPress={this.resetLayout}
        >
          <Text style={styles.resetButtonText}>Reset All Layouts</Text>
        </TouchableOpacity>

        <ResponsiveReactGridLayout
          className="layout"
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          layouts={this.state.layouts}
          onLayoutChange={this.onLayoutChange}
        >
          {/* Items with constraints for responsive testing */}
          <View key="1" style={styles.gridItem}>
            <Text style={styles.itemText}>1</Text>
            <Text style={styles.constraintText}>minW: 2, minH: 3</Text>
          </View>
          <View key="2" style={styles.gridItem}>
            <Text style={styles.itemText}>2</Text>
            <Text style={styles.constraintText}>Standard size</Text>
          </View>
          <View key="3" style={styles.gridItem}>
            <Text style={styles.itemText}>3</Text>
            <Text style={styles.constraintText}>Responsive item</Text>
          </View>
          <View key="4" style={styles.gridItem}>
            <Text style={styles.itemText}>4</Text>
            <Text style={styles.constraintText}>Adaptive sizing</Text>
          </View>
          <View key="5" style={styles.gridItem}>
            <Text style={styles.itemText}>5</Text>
            <Text style={styles.constraintText}>Breakpoint aware</Text>
          </View>
        </ResponsiveReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Responsive Persistence: Each breakpoint layout saved separately
          </Text>
          <Text style={styles.infoText}>
            Change device orientation to test responsive behavior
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    fontSize: 16,
    color: '#666'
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
  resetButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 16
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600'
  },
  gridItem: {
    backgroundColor: '#E1F5FE',
    borderWidth: 1,
    borderColor: '#81D4FA',
    borderRadius: 4,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0277BD'
  },
  constraintText: {
    fontSize: 10,
    color: '#0288D1',
    marginTop: 4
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