// React Native port of 21-horizontal.jsx example
// Demonstrates horizontal compaction mode
// Tests horizontal layout management and single-row arrangement

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface HorizontalLayoutProps {
  className?: string;
  items?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  cols?: number;
  compactType?: 'horizontal' | 'vertical' | null;
  maxRows?: number;
  allowOverlap?: boolean;
}

interface HorizontalLayoutState {
  layout: Layout;
}

/**
 * Horizontal Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Horizontal compaction mode (compactType: "horizontal")  
 * - Single row layout arrangement (maxRows: 1)
 * - Items arranged left to right instead of top to bottom
 * - Horizontal collision resolution algorithm
 * - Compact horizontal spacing optimization
 * 
 * Features validated:
 * - compactType="horizontal" compaction algorithm
 * - maxRows constraint enforcement
 * - Horizontal collision detection and resolution
 * - Left-to-right item arrangement
 * - Horizontal space optimization
 */
export default class HorizontalLayoutNative extends PureComponent<HorizontalLayoutProps, HorizontalLayoutState> {
  static defaultProps: HorizontalLayoutProps = {
    className: "layout",
    items: 5,
    rowHeight: 5,
    onLayoutChange: function() {},
    cols: 12,
    compactType: "horizontal",
    maxRows: 1,
    allowOverlap: false
  };

  constructor(props: HorizontalLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views arranged horizontally
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 5); i++) {
      items.push(
        <View key={i} style={styles.gridItem}>
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.modeText}>HORIZONTAL</Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Generate horizontal layout
   * Tests horizontal compaction algorithm
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 5); i++) {
      const height = 5; // Fixed height for horizontal layout
      
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6) * height,
        w: 2,
        h: height,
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
        <Text style={styles.title}>Horizontal Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Horizontal compaction mode (items arrange left to right)
        </Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          className={this.props.className}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          compactType={this.props.compactType}
          maxRows={this.props.maxRows}
          allowOverlap={this.props.allowOverlap}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Compaction Mode: Horizontal (items move left to fill gaps)
          </Text>
          <Text style={styles.infoText}>
            Max Rows: {this.props.maxRows} (single row layout)
          </Text>
          <Text style={styles.infoText}>
            Try moving items - they will compact horizontally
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
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#81C784',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  modeText: {
    fontSize: 8,
    color: '#388E3C',
    marginTop: 2,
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