// Platform detection utility for conditional React Native vs Web behavior
// Based on implementation plan from react_grid_layout_add_react_native_backend.md

export type Platform = 'web' | 'native';

/**
 * Detect current platform (web vs React Native)
 * Uses environment detection to determine platform
 * 
 * @returns 'web' if running in browser, 'native' if running in React Native
 */
export const getPlatform = (): Platform => {
  // Check for window object (browser-specific)
  if (typeof window !== 'undefined' && (window as any).document) {
    return 'web';
  }
  
  // Check for React Native environment
  if (typeof global !== 'undefined' && (global as any).__react_native__) {
    return 'native';
  }
  
  // Fallback: assume React Native if no DOM
  return typeof window === 'undefined' ? 'native' : 'web';
};

/**
 * Check if running on web platform
 * @returns true if web, false if React Native
 */
export const isWeb = (): boolean => {
  return getPlatform() === 'web';
};

/**
 * Check if running on React Native platform
 * @returns true if React Native, false if web
 */
export const isNative = (): boolean => {
  return getPlatform() === 'native';
};

/**
 * Platform-specific configuration adapter
 * Adapts configuration objects between platforms
 */
export class PlatformConfigAdapter {
  
  /**
   * Adapt grid configuration for platform-specific requirements
   * @param config Base grid configuration
   * @param platform Target platform
   * @returns Platform-adapted configuration
   */
  static adaptGridConfig(config: any, platform: Platform): any {
    if (platform === 'native') {
      return {
        ...config,
        // React Native specific adaptations
        width: config.width || config.containerWidth, // Ensure width property exists
        // Add any React Native specific defaults
      };
    }
    
    return {
      ...config,
      // Web specific adaptations
      containerWidth: config.containerWidth || config.width // Ensure containerWidth for web
    };
  }

  /**
   * Normalize event objects between platforms
   * @param event Platform-specific event
   * @param platform Source platform
   * @returns Normalized event object
   */
  static normalizeEvent(event: any, platform: Platform): any {
    if (platform === 'web') {
      return {
        x: event.clientX || event.x || 0,
        y: event.clientY || event.y || 0,
        target: event.target,
        ...event
      };
    } else {
      // React Native gesture event
      return {
        x: event.x || 0,
        y: event.y || 0,
        clientX: event.x || 0,
        clientY: event.y || 0,
        target: null, // No DOM target in React Native
        ...event
      };
    }
  }
}