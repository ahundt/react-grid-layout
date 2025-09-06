// Platform-agnostic types for react-grid-layout backend
// Extracted and adapted from react-grid-layout/lib/utils.js

export interface LayoutItem {
  /** Unique identifier for the grid item */
  i: string;
  /** Grid X position (in grid units) */
  x: number;
  /** Grid Y position (in grid units) */
  y: number;
  /** Width in grid units */
  w: number;
  /** Height in grid units */
  h: number;
  /** Minimum width constraint (grid units) */
  minW?: number;
  /** Minimum height constraint (grid units) */
  minH?: number;
  /** Maximum width constraint (grid units) */
  maxW?: number;
  /** Maximum height constraint (grid units) */
  maxH?: number;
  /** Whether item has been moved (internal state) */
  moved?: boolean;
  /** Static items cannot be moved or resized */
  static?: boolean;
  /** Override draggable setting for this item */
  isDraggable?: boolean;
  /** Override resizable setting for this item */
  isResizable?: boolean;
  /** Which resize handles are enabled */
  resizeHandles?: ResizeHandleAxis[];
  /** Whether dragging is bounded to parent container */
  isBounded?: boolean;
}

export type Layout = LayoutItem[];

export interface Position {
  /** Left position in pixels */
  left: number;
  /** Top position in pixels */
  top: number;
  /** Width in pixels */
  width: number;
  /** Height in pixels */
  height: number;
}

export interface GridConfig {
  /** Number of columns in the grid */
  cols: number;
  /** Margin between items [horizontal, vertical] in pixels */
  margin: [number, number];
  /** Container padding [horizontal, vertical] in pixels */
  containerPadding: [number, number];
  /** Height of each row in pixels */
  rowHeight: number;
  /** Maximum number of rows (Infinity for unlimited) */
  maxRows: number;
  /** Total container width in pixels */
  width: number;
}

export type ResizeHandleAxis = 's' | 'w' | 'e' | 'n' | 'sw' | 'nw' | 'se' | 'ne';

export type CompactType = 'vertical' | 'horizontal' | null;

export interface Dimensions {
  width: number;
  height: number;
}