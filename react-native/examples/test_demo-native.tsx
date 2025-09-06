// React Native port of test_demo.jsx
// Simple bounded layout test for validation
// Tests isBounded property with basic drag functionality

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ReactGridLayoutNative, WidthProviderNative, Layout } from '../src/index';

const ReactGridLayout = WidthProviderNative(ReactGridLayoutNative);

interface IsBoundedProps {
  onDragStop?: (layout: Layout) => void;
}

export const IsBoundedNative: React.FC<IsBoundedProps> = ({ onDragStop }) => {
  const layout = [
    { i: '0', x: 0, y: 0, w: 1, h: 1 },
    { i: '1', x: 1, y: 0, w: 1, h: 1 },
  ];

  return (
    <ReactGridLayout
      layout={layout}
      isBounded={true}
      onDragStop={(newLayout) => onDragStop?.(newLayout)}
      cols={12}
      rowHeight={30}
    >
      {layout.map(ele => (
        <View key={ele.i} style={styles.testItem}>
          <Text style={styles.testText}>{ele.i}</Text>
        </View>
      ))}
    </ReactGridLayout>
  );
};

const styles = StyleSheet.create({
  testItem: {
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  testText: {
    fontSize: 14,
    color: '#333'
  }
});