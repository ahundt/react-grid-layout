// React Native port of 11-no-vertical-compact.jsx example
// Demonstrates disabled vertical compaction (verticalCompact: false)  
// Tests manual item positioning without automatic gap removal

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface NoCompactingLayoutProps {
  className?: string;
  items?: number;
  cols?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  verticalCompact?: boolean;
  y?: number;
}

interface NoCompactingLayoutState {
  layout: Layout;
}

/**
 * No Compacting Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Disabled vertical compaction (verticalCompact: false)
 * - Manual item positioning without automatic gap removal
 * - Items stay exactly where placed by user
 * - Large item count (50 items) with no compaction
 * - Precise layout control for specialized arrangements
 * 
 * Features validated:
 * - verticalCompact: false disables automatic compaction
 * - Items maintain their exact Y positions
 * - No automatic gap removal between items
 * - compactType resolves to null when verticalCompact is false
 * - Layout algorithm respects user positioning choices
 */
export default class NoCompactingLayoutNative extends PureComponent<NoCompactingLayoutProps, NoCompactingLayoutState> {
  static defaultProps: NoCompactingLayoutProps = {
    className: "layout",
    items: 50,
    cols: 12,
    rowHeight: 30,
    onLayoutChange: function() {},
    // This turns off compaction so you can place items wherever
    verticalCompact: false
  };

  constructor(props: NoCompactingLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views with positioning indicators
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 50); i++) {
      const layoutItem = this.state.layout[i];
      
      items.push(
        <View key={i} style={styles.gridItem}>
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.positionText}>
            @({layoutItem?.x || 0},{layoutItem?.y || 0})
          </Text>
          <Text style={styles.modeText}>NO COMPACT</Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Generate layout with deliberate gaps for no-compaction testing
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 50); i++) {
      const y = p.y || Math.ceil(Math.random() * 4) + 1;
      
      layout.push({
        x: (i * 2) % 12,
        y: Math.floor(i / 6) * y, // Creates gaps between rows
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
    return (
      <View style={styles.container}>
        <Text style={styles.title}>No Vertical Compact - React Native</Text>
        <Text style={styles.subtitle}>
          Items stay exactly where placed (verticalCompact: false)
        </Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          className={this.props.className}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          verticalCompact={this.props.verticalCompact}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            No Compaction: Items maintain exact positions with gaps preserved
          </Text>
          <Text style={styles.infoText}>
            Vertical Compact: Disabled - no automatic gap removal
          </Text>
          <Text style={styles.infoText}>
            Try moving items - gaps will remain where you place them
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
    backgroundColor: '#FFF8E1',
    borderWidth: 1,
    borderColor: '#FFD54F',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F57F17'
  },
  positionText: {
    fontSize: 10,
    color: '#FF8F00',
    marginTop: 2
  },
  modeText: {
    fontSize: 8,
    color: '#E65100',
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