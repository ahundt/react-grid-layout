// Debug Test 2 - Horizontal panel jumps prevention
// Focus on why horizontal compaction produces wrong positioning

const { moveElement, compact } = require('../lib/core/utils.js');

console.log('=== DEEP DIVE: Test 2 Horizontal Panel Jumps Debug ===\n');

// Test case from utils-movement-test.js - horizontal compaction
const layout = [
  { y: 0, x: 0, h: 1, w: 10, i: "A" },
  { y: 0, x: 11, h: 1, w: 1, i: "B" },
  { y: 0, x: 12, h: 1, w: 1, i: "C" }
];

console.log('=== INITIAL STATE ===');
console.log('Layout (horizontal test):');
layout.forEach(item => {
  console.log(`  ${item.i}: (${item.x},${item.y}) ${item.w}×${item.h} - occupies x:${item.x} to x:${item.x + item.w - 1}`);
});

console.log('\n=== EXPECTED BEHAVIOR ===');
console.log('1. A moves from x:0 to x:2 - will occupy x:2 to x:11');
console.log('2. A collides with B at x:11 and C at x:12');
console.log('3. After movement and compaction:');
console.log('   A should be at (2,0)');
console.log('   B should be at (1,0) - moved left');  
console.log('   C should be at (12,0) - moved right beyond A');

console.log('\n=== ACTUAL EXECUTION TRACE (HORIZONTAL) ===');
const itemA = layout[0];
console.log(`Moving A from (${itemA.x},${itemA.y}) to (2,0) horizontally...`);

// First just moveElement
const moveResult = moveElement(
  layout,
  itemA,
  2, 0, // x, y  
  true, // isUserAction
  false, // preventCollision
  "horizontal", // compactType
  10 // cols
);

console.log('\\n=== MOVE ELEMENT RESULT (before compaction) ===');
moveResult.forEach(item => {
  console.log(`  ${item.i}: (${item.x},${item.y}) moved:${item.moved || false}`);
});

// Then compact
console.log('\\n=== COMPACTION STEP ===');
console.log('Applying horizontal compaction...');
const finalResult = compact(moveResult, "horizontal", 10);

console.log('\\n=== FINAL RESULT (after compaction) ===');
finalResult.forEach(item => {
  console.log(`  ${item.i}: (${item.x},${item.y}) moved:${item.moved || false}`);
});

console.log('\\n=== COMPARISON ===');
const resultA = finalResult.find(item => item.i === 'A');
const resultB = finalResult.find(item => item.i === 'B');
const resultC = finalResult.find(item => item.i === 'C');

console.log(`A: Expected (2,0), Actual (${resultA.x},${resultA.y}) - ${resultA.x === 2 && resultA.y === 0 ? '✅' : '❌'}`);
console.log(`B: Expected (1,0), Actual (${resultB.x},${resultB.y}) - ${resultB.x === 1 && resultB.y === 0 ? '✅' : '❌'}`);
console.log(`C: Expected (12,0), Actual (${resultC.x},${resultC.y}) - ${resultC.x === 12 && resultC.y === 0 ? '✅' : '❌'}`);

console.log('\\n' + '='.repeat(80));