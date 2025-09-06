// React Native port of 12-prevent-collision.jsx example
// Demonstrates collision prevention with preventCollision prop
// Tests layout behavior without automatic rearrangement

import React, { PureComponent } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ReactGridLayoutNative, WidthProviderNative, Layout } from "../src/index";

// Create responsive grid layout with width provider
const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface NoCollisionLayoutProps {
  className?: string;
  items?: number;
  cols?: number;
  rowHeight?: number;
  onLayoutChange?: (layout: Layout) => void;
  verticalCompact?: boolean;
  preventCollision?: boolean;
  y?: number;
}

interface NoCollisionLayoutState {
  layout: Layout;
}

/**
 * No Collision Layout Example - React Native Version
 * 
 * Demonstrates:
 * - Collision prevention with preventCollision=true
 * - Vertical compaction disabled (verticalCompact=false)
 * - Items placement without automatic rearrangement
 * - Manual positioning control for precise layouts
 * - Testing with larger item count (50 items)
 * 
 * Features validated:
 * - preventCollision prop prevents automatic item movement
 * - verticalCompact=false disables automatic gap removal
 * - Items can be placed manually without interference
 * - moveElement respects preventCollision setting
 * - Layout algorithm handles non-compacted layouts
 */
export default class NoCollisionLayoutNative extends PureComponent<NoCollisionLayoutProps, NoCollisionLayoutState> {
  static defaultProps: NoCollisionLayoutProps = {
    className: "layout",
    items: 50,
    cols: 12,
    rowHeight: 30,
    onLayoutChange: function() {},
    // This turns off compaction so you can place items wherever
    verticalCompact: false,
    // This turns off rearrangement so items will not be pushed around
    preventCollision: true
  };

  constructor(props: NoCollisionLayoutProps) {
    super(props);

    const layout = this.generateLayout();
    this.state = { layout };
  }

  /**
   * Generate React Native Views with collision prevention indicators
   */
  generateDOM() {
    const items = [];
    for (let i = 0; i < (this.props.items || 50); i++) {
      items.push(
        <View key={i} style={styles.gridItem}>
          <Text style={styles.itemText}>{i}</Text>
          <Text style={styles.modeText}>NO COLLISION</Text>
        </View>
      );
    }
    return items;
  }

  /**
   * Generate layout with potential overlaps for collision testing
   */
  generateLayout(): Layout {
    const p = this.props;
    const layout: Layout = [];
    
    for (let i = 0; i < (p.items || 50); i++) {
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
    this.props.onLayoutChange?.(layout);
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Prevent Collision Layout - React Native</Text>
        <Text style={styles.subtitle}>
          Items cannot push each other around (preventCollision: true)
        </Text>
        
        <ReactGridLayout
          layout={this.state.layout}
          onLayoutChange={this.onLayoutChange}
          className={this.props.className}
          cols={this.props.cols}
          rowHeight={this.props.rowHeight}
          verticalCompact={this.props.verticalCompact}
          preventCollision={this.props.preventCollision}
        >
          {this.generateDOM()}
        </ReactGridLayout>
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Collision Prevention: Items stay where placed, no automatic rearrangement
          </Text>
          <Text style={styles.infoText}>
            Vertical Compaction: Disabled - items keep their exact positions
          </Text>
          <Text style={styles.infoText}>
            Try dragging items - they cannot push others out of the way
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
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FFB74D',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#E65100'
  },
  modeText: {
    fontSize: 8,
    color: '#BF360C',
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