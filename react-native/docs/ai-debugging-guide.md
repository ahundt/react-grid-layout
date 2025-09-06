# AI Debugging Guide - React Grid Layout React Native API

## **Scripts and Tools for AI Debugging**

### **Automated Testing Scripts**

#### **Mathematical Algorithm Testing**
```bash
# Test core mathematical functions
npm run test:core

# Edge case validation (detects bugs)
node test/edge-case-validation.js

# Complete algorithm test suite
npm test
```

#### **Visual Functionality Testing**
```bash
# Interactive visual testing
./test/visual-functionality-test.sh

# Specific visual test
./test/visual-functionality-test.sh showcase

# All visual tests sequentially  
./test/visual-functionality-test.sh (choose 'a')
```

#### **Demo Execution for Debugging**
```bash
# Universal demo launcher
./quick-launch.sh [demo-name] [platform]

# Examples:
./quick-launch.sh showcase expo    # Best comprehensive demo
./quick-launch.sh collision ios    # Collision detection testing
./quick-launch.sh performance      # 50-item performance test
./quick-launch.sh web             # Immediate mathematical validation
```

### **Debugging Utilities**

#### **Algorithm Debugging Scripts**
- `test/debug-test1-collision-cascade.js` - Collision resolution tracing
- `test/debug-c-b-collision.js` - Specific collision scenario analysis
- `test/debug-test2-horizontal.js` - Horizontal compaction debugging
- `test/reproduce-panel-jump-bug.js` - Panel jump prevention testing

#### **Bug Detection Framework**
- `test/edge-case-validation.js` - Systematic edge case testing
- `analysis/calculateUtils-bug-analysis.md` - Mathematical function bug analysis
- `analysis/utils-bug-analysis.md` - Complex algorithm bug identification

## **AI Debugging Workflow**

### **Step 1: Algorithm Validation**
```bash
# Validate mathematical correctness
npm run test:core
node test/edge-case-validation.js
```

### **Step 2: Visual Functionality Testing**
```bash
# Test visual behavior on actual devices
./test/visual-functionality-test.sh
```

### **Step 3: Specific Issue Investigation**
```bash
# For collision issues
node test/debug-test1-collision-cascade.js

# For performance issues  
./quick-launch.sh performance

# For gesture issues
./quick-launch.sh resize ios
```

### **Step 4: Cross-Platform Validation**
```bash
# Test all platforms
./quick-launch.sh showcase expo   # Mobile
./quick-launch.sh showcase web    # Web
./quick-launch.sh showcase ios    # iOS Simulator
```

## **Key Implementation Files for AI Analysis**

### **Core Algorithms**
- `src/core/calculateUtils.ts` - Mathematical positioning functions
- `src/core/utils.ts` - Layout management and collision detection
- `src/core/responsiveUtils.ts` - Breakpoint and responsive logic

### **React Native Components**
- `src/native/ReactGridLayoutNative.tsx` - Main grid component
- `src/native/GridItemNative.tsx` - Gesture-enabled grid items
- `src/native/ResponsiveReactGridLayoutNative.tsx` - Responsive system
- `src/native/WidthProviderNative.tsx` - Width detection HOC

### **Test Suites**
- `test/spec/` - Comprehensive test coverage (111 tests)
- `test/fix-lifecycle-test-native.js` - Component interface validation
- `jest.isolated.config.js` - Test configuration

## **Visual Testing Checklist for AI**

### **Basic Functionality**
- ✓ Grid items render in correct mathematical positions
- ✓ Drag gestures move items smoothly (60fps target)
- ✓ Touch interactions feel responsive (< 16ms latency)
- ✓ Layout calculations update correctly

### **Advanced Features**  
- ✓ Responsive breakpoints change layout on device rotation
- ✓ Collision detection prevents item overlap
- ✓ Resize gestures work with pinch/zoom
- ✓ Static elements remain unmovable
- ✓ Boundary constraints prevent items leaving container

### **Performance Indicators**
- ✓ No frame drops during animations
- ✓ Memory usage remains stable during extended use
- ✓ Large grids (50+ items) perform adequately
- ✓ Hot reload works without layout corruption

### **Error Conditions**
- ✓ Invalid layouts handled gracefully
- ✓ Network connectivity issues don't crash app
- ✓ Device orientation changes work correctly
- ✓ Background/foreground transitions maintain state

## **Common Issues and Solutions**

### **Setup Issues**
```bash
# Expo CLI not installed
npm install -g @expo/cli

# Dependencies missing
cd ReactGrid[Demo] && npm install

# Reanimated 4.x configuration
# Ensure babel.config.js has: plugins: ['react-native-worklets/plugin']
```

### **Performance Issues**
```bash
# Test performance specifically
./quick-launch.sh performance

# Check memory usage
# Use React Native Flipper or Xcode Instruments
```

### **Gesture Issues**
```bash
# Test gesture functionality
./quick-launch.sh resize ios

# Check gesture handler setup
# Ensure react-native-gesture-handler is properly linked
```

## **AI Debugging Decision Tree**

### **If Mathematical Issues**
1. Run `npm run test:core`
2. Check `test/edge-case-validation.js` results
3. Review `src/core/calculateUtils.ts` for calculation bugs

### **If Visual/Interaction Issues**
1. Run `./test/visual-functionality-test.sh`
2. Test specific scenario with `./quick-launch.sh [demo]`
3. Check gesture handler and reanimated configuration

### **If Performance Issues**
1. Test with `./quick-launch.sh performance`
2. Profile with React Native performance tools
3. Check for memory leaks during extended use

### **If Platform-Specific Issues**
1. Test same demo on multiple platforms
2. Check platform detection in `src/platform/platformDetection.ts`
3. Validate Expo vs native CLI behavior differences

This framework provides systematic visual validation and debugging capabilities for AI analysis of the React Grid Layout React Native API implementation.