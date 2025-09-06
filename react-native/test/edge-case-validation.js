// Systematic edge case validation for mathematical functions
// Test boundary conditions and error scenarios to detect bugs

const { 
  calcGridColWidth, 
  calcGridItemPosition, 
  calcXY,
  calcWH,
  clamp,
  calcGridItemWHPx
} = require('../lib/core/calculateUtils.js');

const {
  collides,
  bottom,
  getAllCollisions 
} = require('../lib/core/utils.js');

console.log('=== SYSTEMATIC EDGE CASE BUG DETECTION ===\n');

let testCount = 0;
let bugCount = 0;

function testEdgeCase(name, testFn) {
  testCount++;
  try {
    const result = testFn();
    if (result.hasBug) {
      bugCount++;
      console.log(`❌ BUG: ${name} - ${result.description}`);
    } else {
      console.log(`✅ OK: ${name}`);
    }
  } catch (error) {
    bugCount++;
    console.log(`❌ CRASH: ${name} - ${error.message}`);
  }
}

console.log('=== TESTING calcGridColWidth EDGE CASES ===');

testEdgeCase('Division by zero (cols=0)', () => {
  try {
    const result = calcGridColWidth({ cols: 0, width: 800, margin: [0,0], containerPadding: [0,0], rowHeight: 30, maxRows: 10 });
    return { hasBug: !Number.isFinite(result), description: `Returns ${result} (should handle gracefully)` };
  } catch (e) {
    return { hasBug: false, description: 'Throws error (acceptable)' };
  }
});

testEdgeCase('Negative columns', () => {
  try {
    const result = calcGridColWidth({ cols: -1, width: 800, margin: [0,0], containerPadding: [0,0], rowHeight: 30, maxRows: 10 });
    return { hasBug: !Number.isFinite(result) || result < 0, description: `Returns ${result}` };
  } catch (e) {
    return { hasBug: false, description: 'Throws error (acceptable)' };
  }
});

testEdgeCase('Zero width', () => {
  const result = calcGridColWidth({ cols: 12, width: 0, margin: [0,0], containerPadding: [0,0], rowHeight: 30, maxRows: 10 });
  return { hasBug: result !== 0, description: `Returns ${result}, expected 0` };
});

testEdgeCase('Null input', () => {
  try {
    calcGridColWidth(null);
    return { hasBug: true, description: 'Should throw error for null input' };
  } catch (e) {
    return { hasBug: false, description: 'Correctly throws error' };
  }
});

console.log('\n=== TESTING collides EDGE CASES ===');

testEdgeCase('Null items', () => {
  const result = collides(null, null);
  return { hasBug: result !== false, description: `Returns ${result}, expected false` };
});

testEdgeCase('Zero dimensions', () => {
  const item1 = { i: '1', x: 0, y: 0, w: 0, h: 0 };
  const item2 = { i: '2', x: 0, y: 0, w: 1, h: 1 };
  const result = collides(item1, item2);
  return { hasBug: result !== false, description: `Zero-size item collision: ${result}` };
});

testEdgeCase('Negative positions', () => {
  const item1 = { i: '1', x: -1, y: -1, w: 2, h: 2 };
  const item2 = { i: '2', x: 0, y: 0, w: 1, h: 1 };
  const result = collides(item1, item2);
  return { hasBug: result !== true, description: `Negative position collision: ${result}, expected true` };
});

testEdgeCase('Very large coordinates', () => {
  const item1 = { i: '1', x: Number.MAX_SAFE_INTEGER, y: 0, w: 1, h: 1 };
  const item2 = { i: '2', x: Number.MAX_SAFE_INTEGER, y: 0, w: 1, h: 1 };
  const result = collides(item1, item2);
  return { hasBug: result !== true, description: `Large coordinate collision: ${result}` };
});

console.log('\n=== TESTING calcGridItemWHPx EDGE CASES ===');

testEdgeCase('Negative grid units', () => {
  const result = calcGridItemWHPx(-1, 100, 10);
  return { hasBug: result < 0, description: `Negative input: ${result}` };
});

testEdgeCase('Zero grid units', () => {
  const result = calcGridItemWHPx(0, 100, 10);
  return { hasBug: result !== 0, description: `Zero input: ${result}, expected 0` };
});

testEdgeCase('Infinity grid units', () => {
  const result = calcGridItemWHPx(Infinity, 100, 10);
  return { hasBug: result !== Infinity, description: `Infinity input: ${result}` };
});

testEdgeCase('NaN grid units', () => {
  const result = calcGridItemWHPx(NaN, 100, 10);
  return { hasBug: !Number.isNaN(result), description: `NaN input: ${result}` };
});

console.log('\n' + '='.repeat(60));
console.log(`EDGE CASE VALIDATION COMPLETE`);
console.log(`Tests run: ${testCount}`);
console.log(`Bugs found: ${bugCount}`);
console.log(`Bug rate: ${Math.round(bugCount/testCount*100)}%`);

if (bugCount > 0) {
  console.log('\n❌ BUGS DETECTED - Implementation needs defensive programming');
  console.log('Recommendations:');
  console.log('1. Add input validation');
  console.log('2. Handle edge cases gracefully');
  console.log('3. Add error boundaries');
} else {
  console.log('\n✅ NO EDGE CASE BUGS DETECTED');
}

console.log('\n' + '='.repeat(60));