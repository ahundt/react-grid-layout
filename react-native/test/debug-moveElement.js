// Debug script for moveElement and moveElementAwayFromCollision algorithms
// Tests the most complex algorithms in react-grid-layout against expected behavior
// Validates mutual recursion and collision resolution logic

const { moveElement, getAllCollisions, compact } = require('../lib/core/utils.js');

console.log('=== Debugging moveElement Algorithm ===\n');

// Test case from original utils-test.js lines 194-218
console.log('Test 1: Move large object causing collision resolution');
const layout1 = [
  { x: 0, y: 0, w: 1, h: 10, i: "A" },
  { x: 0, y: 10, w: 1, h: 1, i: "B" },
  { x: 0, y: 11, w: 1, h: 1, i: "C" }
];

console.log('Original layout:');
layout1.forEach(item => console.log(`  ${item.i}: (${item.x}, ${item.y}) ${item.w}×${item.h}`));

const itemA = layout1[0];
try {
  const result = moveElement(
    layout1,
    itemA,
    0, 2, // Move A down by 2
    true, // isUserAction
    false, // preventCollision
    "vertical",
    10 // cols
  );
  
  console.log('\nAfter moveElement:');
  result.forEach(item => console.log(`  ${item.i}: (${item.x}, ${item.y}) ${item.w}×${item.h} moved=${item.moved || false}`));
  
  console.log('\nExpected from original test:');
  console.log('  A: (0, 2) 1×10');
  console.log('  B: (0, 1) 1×1  // moved up');
  console.log('  C: (0, 12) 1×1 // moved down');
  
  // Validate result matches expected behavior
  const resultA = result.find(item => item.i === 'A');
  const resultB = result.find(item => item.i === 'B');  
  const resultC = result.find(item => item.i === 'C');
  
  console.log('\nValidation:');
  console.log(`✓ A position: Expected (0,2), Got (${resultA?.x}, ${resultA?.y}) - ${resultA?.y === 2 ? 'PASS' : 'FAIL'}`);
  console.log(`✓ B position: Expected (0,1), Got (${resultB?.x}, ${resultB?.y}) - ${resultB?.y === 1 ? 'PASS' : 'FAIL'}`);
  console.log(`✓ C position: Expected (0,12), Got (${resultC?.x}, ${resultC?.y}) - ${resultC?.y === 12 ? 'PASS' : 'FAIL'}`);
  
} catch (error) {
  console.error('❌ moveElement failed:', error.message);
  console.error('Stack:', error.stack);
}

console.log('\n' + '='.repeat(60));

// Test case 2: Panel jump prevention (example case 13)
console.log('\nTest 2: Panel jump prevention (critical algorithm test)');
const layout2 = [
  { x: 0, y: 0, w: 1, h: 1, i: "A" },
  { x: 1, y: 0, w: 1, h: 1, i: "B" },
  { x: 0, y: 1, w: 2, h: 2, i: "C" }
];

console.log('Original layout:');
layout2.forEach(item => console.log(`  ${item.i}: (${item.x}, ${item.y}) ${item.w}×${item.h}`));

const itemA2 = layout2[0];
try {
  // Move A over slightly so it collides with B
  const movedLayout = moveElement(
    layout2,
    itemA2,
    1, 0, // Move to B's position
    true, // isUserAction
    false, // preventCollision
    "vertical",
    2 // cols
  );
  
  // Apply compaction to see final result
  const finalLayout = compact(movedLayout, "vertical", 2);
  
  console.log('\nAfter moveElement + compact:');
  finalLayout.forEach(item => console.log(`  ${item.i}: (${item.x}, ${item.y}) ${item.w}×${item.h}`));
  
  console.log('\nExpected from original test:');
  console.log('  A: (1, 0) 1×1');
  console.log('  B: (1, 1) 1×1 // moved down');
  console.log('  C: (0, 2) 2×2 // should not jump above B');
  
  const finalA = finalLayout.find(item => item.i === 'A');
  const finalB = finalLayout.find(item => item.i === 'B');  
  const finalC = finalLayout.find(item => item.i === 'C');
  
  console.log('\nValidation:');
  console.log(`✓ A final: Expected (1,0), Got (${finalA?.x}, ${finalA?.y}) - ${finalA?.x === 1 && finalA?.y === 0 ? 'PASS' : 'FAIL'}`);
  console.log(`✓ B final: Expected (1,1), Got (${finalB?.x}, ${finalB?.y}) - ${finalB?.x === 1 && finalB?.y === 1 ? 'PASS' : 'FAIL'}`);
  console.log(`✓ C final: Expected (0,2), Got (${finalC?.x}, ${finalC?.y}) - ${finalC?.x === 0 && finalC?.y === 2 ? 'PASS' : 'FAIL'}`);
  
} catch (error) {
  console.error('❌ moveElement panel jump test failed:', error.message);
}

console.log('\n' + '='.repeat(60));
console.log('moveElement Algorithm Debug Complete');