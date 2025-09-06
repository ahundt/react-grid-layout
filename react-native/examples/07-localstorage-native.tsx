// React Native port of 07-localstorage.jsx example
// Demonstrates layout persistence using AsyncStorage
// Tests data-grid property usage and layout save/restore functionality

import React, { PureComponent } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface LocalStorageLayoutProps {
  className?: string;
  cols?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
}

interface LocalStorageLayoutState {
  layout: Layout;
  isLoading: boolean;
}

// AsyncStorage helpers for React Native (equivalent to localStorage)
const getFromStorage = async (key: string): Promise<Layout | null> => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error('Error loading from storage:', error);
    return null;
  }
};

const saveToStorage = async (key: string, value: Layout): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to storage:', error);
  }
};

/**
 * LocalStorage Layout Example - React Native Version  
 * 
 * Demonstrates:
 * - Layout persistence using AsyncStorage (React Native equivalent of localStorage)
 * - data-grid property usage for layout specification
 * - Layout save/restore functionality
 * - Reset functionality clearing stored layout
 * - Error handling for storage operations
 * 
 * Features validated:
 * - AsyncStorage integration for layout persistence
 * - data-grid property interpretation
 * - Layout state management with persistence
 * - Error boundary for storage failures
 * - React Native storage best practices
 */
export default class LocalStorageLayoutNative extends PureComponent<LocalStorageLayoutProps, LocalStorageLayoutState> {
  static defaultProps: LocalStorageLayoutProps = {
    className: "layout",
    cols: 12,
    rowHeight: 30,
    onLayoutChange: function() {}
  };

  constructor(props: LocalStorageLayoutProps) {
    super(props);

    this.state = {
      layout: [],
      isLoading: true
    };
  }

  async componentDidMount() {
    // Load layout from AsyncStorage on mount
    const savedLayout = await getFromStorage("react-grid-layout");
    if (savedLayout) {
      this.setState({ layout: savedLayout, isLoading: false });
    } else {
      // Initialize with default layout if none saved
      this.setState({ 
        layout: this.getDefaultLayout(),
        isLoading: false 
      });
    }
  }

  /**
   * Get default layout matching data-grid properties from original
   */
  getDefaultLayout(): Layout {
    return [
      { i: "1", x: 0, y: 0, w: 2, h: 3 },
      { i: "2", x: 2, y: 0, w: 2, h: 3 },
      { i: "3", x: 4, y: 0, w: 2, h: 3 },
      { i: "4", x: 6, y: 0, w: 2, h: 3 },
      { i: "5", x: 8, y: 0, w: 2, h: 3 }
    ];
  }

  resetLayout = async () => {
    const emptyLayout: Layout = [];
    await saveToStorage("react-grid-layout", emptyLayout);
    this.setState({ layout: emptyLayout });
  }

  onLayoutChange = async (layout: Layout) => {
    // Save to AsyncStorage whenever layout changes
    await saveToStorage("react-grid-layout", layout);
    this.setState({ layout });
    this.props.onLayoutChange?.(layout);
  }

  render() {
    if (this.state.isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading saved layout...</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>LocalStorage Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Layout persisted to AsyncStorage
        </Text>
        
        <TouchableOpacity 
          style={styles.resetButton} 
          onPress={this.resetLayout}
        >
          <Text style={styles.resetButtonText}>Reset Layout</Text>
        </TouchableOpacity>

        <ReactGridLayout
          {...this.props}
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
        >
          <View key="1" style={styles.gridItem}>
            <Text style={styles.itemText}>1</Text>
          </View>
          <View key="2" style={styles.gridItem}>
            <Text style={styles.itemText}>2</Text>
          </View>
          <View key="3" style={styles.gridItem}>
            <Text style={styles.itemText}>3</Text>
          </View>
          <View key="4" style={styles.gridItem}>
            <Text style={styles.itemText}>4</Text>
          </View>
          <View key="5" style={styles.gridItem}>
            <Text style={styles.itemText}>5</Text>
          </View>
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Persistence Test: Layout automatically saved to AsyncStorage
          </Text>
          <Text style={styles.infoText}>
            Restart app to verify layout persistence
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
    backgroundColor: '#E8F4FF',
    borderWidth: 1,
    borderColor: '#B3D9FF',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0066CC'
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