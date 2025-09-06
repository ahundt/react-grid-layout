// Reproduce the exact panel jump prevention bug
// Test geometric expectations vs actual behavior

const { moveElement, compact } = require('../lib/core/utils.js');

console.log('=== REPRODUCING PANEL JUMP BUG ===\n');

// Test scenario: A moves slightly, collides with B, should NOT affect C
const layout = [
  { y: 0, x: 0, h: 1, w: 10, i: "A" },  // A spans full grid width
  { y: 0, x: 11, h: 1, w: 1, i: "B" },  // B outside grid
  { y: 0, x: 12, h: 1, w: 1, i: "C" }   // C outside grid, unrelated to A-B collision
];

console.log('=== GEOMETRIC SETUP ===');
console.log('Grid: x:0-9 (10 columns)');
layout.forEach(item => {
  const end = item.x + item.w - 1;
  const bounds = end >= 10 ? '(OUTSIDE GRID)' : '(inside grid)';
  console.log(`${item.i}: x:${item.x}-${end} ${bounds}`);
});

console.log('\n=== MOVEMENT SCENARIO ===');
console.log('A moves from x:0 to x:2');
console.log('A will span x:2-11 (overlaps B at x:11)');
console.log('A will NOT overlap C at x:12');

const itemA = layout[0];

console.log('\n=== STEP 1: moveElement (collision resolution) ===');
const moveResult = moveElement(layout, itemA, 2, 0, true, false, "horizontal", 10);
console.log('After moveElement:');
moveResult.forEach(item => console.log(`  ${item.i}: (${item.x},${item.y})`));

console.log('\n=== STEP 2: compact (layout optimization) ===');  
const compactResult = compact(moveResult, "horizontal", 10);
console.log('After compact:');
compactResult.forEach(item => console.log(`  ${item.i}: (${item.x},${item.y})`));

console.log('\n=== GEOMETRIC ANALYSIS ===');
const moveA = moveResult.find(item => item.i === 'A');
const moveB = moveResult.find(item => item.i === 'B');
const moveC = moveResult.find(item => item.i === 'C');

const compactA = compactResult.find(item => item.i === 'A');
const compactB = compactResult.find(item => item.i === 'B');
const compactC = compactResult.find(item => item.i === 'C');

console.log('\nSpatial Changes Analysis:');
console.log(`A: (${moveA.x},${moveA.y}) → (${compactA.x},${compactA.y}) - ${moveA.x === compactA.x && moveA.y === compactA.y ? 'No change' : 'MOVED by compaction'}`);
console.log(`B: (${moveB.x},${moveB.y}) → (${compactB.x},${compactB.y}) - ${moveB.x === compactB.x && moveB.y === compactB.y ? 'No change' : 'MOVED by compaction'}`);
console.log(`C: (${moveC.x},${moveC.y}) → (${compactC.x},${compactC.y}) - ${moveC.x === compactC.x && moveC.y === compactC.y ? 'No change' : 'MOVED by compaction'}`);

console.log('\n=== INTERACTION DESIGN ANALYSIS ===');
console.log('User drags A and it hits B - what should happen?');
console.log('✅ A should move to avoid B (collision resolution)');
console.log('✅ B should move to accommodate A');
console.log('❌ C should NOT move (no spatial relationship to A-B collision)');

console.log('\n=== PANEL JUMP PREVENTION PRINCIPLE ===');
console.log('Definition: Unrelated items should not move when other items collide');
console.log(`C movement: (${moveC.x},${moveC.y}) → (${compactC.x},${compactC.y})`);
console.log(`C should stay at: (${moveC.x},${moveC.y}) - unchanged`);
console.log(`Panel jump occurred: ${moveC.x !== compactC.x || moveC.y !== compactC.y ? 'YES ❌' : 'NO ✅'}`);

if (moveC.x !== compactC.x || moveC.y !== compactC.y) {
  console.log('\n❌ PANEL JUMP BUG REPRODUCED');
  console.log('C moved unnecessarily during compaction');
  console.log('This violates interaction design principles');
}

console.log('\n' + '='.repeat(80));