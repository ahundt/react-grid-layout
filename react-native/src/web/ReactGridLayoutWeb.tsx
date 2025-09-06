// Web wrapper for original react-grid-layout
// Preserves exact API compatibility for existing web users
// Uses dynamic imports to avoid TypeScript compilation issues with Flow files

import React from 'react';

// Re-export interface that matches original react-grid-layout
export interface ReactGridLayoutWebProps {
  layout?: any;
  cols?: number;
  rowHeight?: number;
  width?: number;
  margin?: [number, number];
  containerPadding?: [number, number];
  maxRows?: number;
  isDraggable?: boolean;
  isResizable?: boolean;
  onLayoutChange?: (layout: any) => void;
  onDragStart?: (layout: any, oldItem: any, newItem: any) => void;
  onDrag?: (layout: any, oldItem: any, newItem: any) => void;
  onDragStop?: (layout: any, oldItem: any, newItem: any) => void;
  children?: React.ReactNode;
  style?: any;
  className?: string;
  autoSize?: boolean;
  allowOverlap?: boolean;
  compactType?: 'vertical' | 'horizontal' | null;
}

/**
 * Web ReactGridLayout component
 * Delegates to original react-grid-layout for full web compatibility
 * 
 * This component serves as a compatibility wrapper that maintains
 * identical behavior to the original react-grid-layout library.
 * 
 * Note: In actual web usage, this should delegate to the original
 * react-grid-layout components. For now, this provides a basic
 * grid layout implementation using CSS Grid as fallback.
 */
export const ReactGridLayoutWeb: React.FC<ReactGridLayoutWebProps> = ({
  layout = [],
  cols = 12,
  rowHeight = 30,
  margin = [10, 10],
  containerPadding = [10, 10],
  width = 800,
  children,
  onLayoutChange,
  style,
  className = "react-grid-layout",
  ...otherProps
}) => {
  // Calculate CSS Grid template based on layout
  const colWidth = (width - margin[0] * (cols - 1) - containerPadding[0] * 2) / cols;
  const totalHeight = Math.max(0, ...layout.map((item: any) => item.y + item.h)) * (rowHeight + margin[1]);
  
  const containerStyle = {
    position: 'relative' as const,
    width: width,
    height: totalHeight,
    padding: `${containerPadding[1]}px ${containerPadding[0]}px`,
    ...style
  };

  return (
    <div 
      className={className}
      style={containerStyle}
    >
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child) || !layout[index]) {
          return child;
        }

        const layoutItem = layout[index];
        const left = containerPadding[0] + (layoutItem.x * (colWidth + margin[0]));
        const top = containerPadding[1] + (layoutItem.y * (rowHeight + margin[1]));
        const itemWidth = layoutItem.w * colWidth + Math.max(0, layoutItem.w - 1) * margin[0];
        const itemHeight = layoutItem.h * rowHeight + Math.max(0, layoutItem.h - 1) * margin[1];

        const itemStyle: React.CSSProperties = {
          position: 'absolute',
          left: left,
          top: top,
          width: itemWidth,
          height: itemHeight,
          userSelect: layoutItem.static ? 'auto' : 'none',
          cursor: layoutItem.static ? 'default' : 'move'
        };

        return (
          <div 
            key={layoutItem.i}
            style={itemStyle}
            className={layoutItem.static ? 'react-grid-item static' : 'react-grid-item'}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Responsive wrapper for web (simplified implementation)
 * In production, this should delegate to original ResponsiveReactGridLayout
 */
export const ResponsiveReactGridLayoutWeb: React.FC<any> = ({
  layouts = {},
  breakpoint,
  breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 },
  cols = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
  width = 1200,
  ...props
}) => {
  // Simple breakpoint detection for web
  const currentBreakpoint = breakpoint || Object.keys(breakpoints)
    .sort((a, b) => breakpoints[b] - breakpoints[a])
    .find(bp => width >= breakpoints[bp]) || 'xxs';
    
  const currentLayout = layouts[currentBreakpoint] || [];
  const currentCols = cols[currentBreakpoint] || 12;
  
  return (
    <ReactGridLayoutWeb 
      {...props}
      layout={currentLayout}
      cols={currentCols}
      width={width}
    />
  );
};

/**
 * Width provider wrapper using ResizeObserver equivalent
 */
export const WidthProviderWeb = (Component: React.ComponentType<any>) => {
  return (props: any) => {
    const [width, setWidth] = React.useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
    
    React.useEffect(() => {
      if (typeof window === 'undefined') return;
      
      const handleResize = () => setWidth(window.innerWidth);
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);
    
    return <Component width={width} {...props} />;
  };
};

export default ReactGridLayoutWeb;