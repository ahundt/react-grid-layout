// Deep dive debugging of Test 1 - Collision cascade issue
// Traces exact execution of moveElement when C should go to y:12 but ends up at y:1

const { moveElement, getAllCollisions } = require('../lib/core/utils.js');

console.log('=== DEEP DIVE: Test 1 Collision Cascade Debug ===\n');

// Test case from utils-movement-test.js that fails
const layout = [
  { x: 0, y: 0, w: 1, h: 10, i: "A" },
  { x: 0, y: 10, w: 1, h: 1, i: "B" },
  { x: 0, y: 11, w: 1, h: 1, i: "C" }
];

console.log('=== INITIAL STATE ===');
console.log('Layout:');
layout.forEach(item => {
  console.log(`  ${item.i}: (${item.x},${item.y}) ${item.w}×${item.h} - occupies y:${item.y} to y:${item.y + item.h - 1}`);
});

console.log('\n=== EXPECTED BEHAVIOR ===');
console.log('1. A moves from (0,0) to (0,2) - will occupy y:2 to y:11');
console.log('2. A collides with B at (0,10) and C at (0,11)');
console.log('3. B should move to (0,1) - above A');
console.log('4. C should move to (0,12) - below A');
console.log('Expected final: A:(0,2), B:(0,1), C:(0,12)');

console.log('\n=== ACTUAL EXECUTION TRACE ===');
const itemA = layout[0];
console.log(`Moving A from (${itemA.x},${itemA.y}) to (0,2)...`);

const result = moveElement(
  layout,
  itemA,
  0, 2, // x, y
  true, // isUserAction
  false, // preventCollision
  "vertical",
  10 // cols
);

console.log('\n=== ACTUAL RESULT ===');
result.forEach(item => {
  console.log(`  ${item.i}: (${item.x},${item.y}) ${item.w}×${item.h} moved:${item.moved || false}`);
});

console.log('\n=== ANALYSIS ===');
const resultA = result.find(item => item.i === 'A');
const resultB = result.find(item => item.i === 'B');
const resultC = result.find(item => item.i === 'C');

console.log(`A position: Expected (0,2), Actual (${resultA.x},${resultA.y}) - ${resultA.y === 2 ? '✅ CORRECT' : '❌ WRONG'}`);
console.log(`B position: Expected (0,1), Actual (${resultB.x},${resultB.y}) - ${resultB.y === 1 ? '✅ CORRECT' : '❌ WRONG'}`);
console.log(`C position: Expected (0,12), Actual (${resultC.x},${resultC.y}) - ${resultC.y === 12 ? '✅ CORRECT' : '❌ WRONG'}`);

console.log('\n=== ROOT CAUSE INVESTIGATION ===');
if (resultC.y !== 12) {
  console.log(`❌ CRITICAL ISSUE: C is at y:${resultC.y} instead of y:12`);
  console.log('Possible causes:');
  console.log('1. C collision resolution moves it to y:1 instead of y:12');
  console.log('2. C collision with B at y:1 is not resolved correctly');
  console.log('3. Collision resolution order affects final positioning');
  console.log('4. Layout state mutations during collision resolution are inconsistent');
  
  console.log('\nFrom debug log above, analyze:');
  console.log('- Which collision resolution path did C take?');
  console.log('- Why did C end up at same position as B?');
  console.log('- Was C pushed down after colliding with B at y:1?');
}

console.log('\n' + '='.repeat(80));