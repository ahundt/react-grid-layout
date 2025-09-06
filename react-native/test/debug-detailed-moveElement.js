// Detailed debug of moveElement collision resolution
// Tests step-by-step collision handling to identify algorithm differences

const { moveElement, getAllCollisions, moveElementAwayFromCollision } = require('../lib/core/utils.js');

console.log('=== DETAILED moveElement Debug ===\n');

// Test case: Move A down causing collision cascade  
const layout = [
  { x: 0, y: 0, w: 1, h: 10, i: "A" },
  { x: 0, y: 10, w: 1, h: 1, i: "B" },  
  { x: 0, y: 11, w: 1, h: 1, i: "C" }
];

console.log('Initial layout:');
layout.forEach(item => console.log(`  ${item.i}: (${item.x},${item.y}) ${item.w}×${item.h}`));

const itemA = { ...layout[0] };
console.log(`\nMoving A to (0,2)...`);

// Step 1: Move A to new position
itemA.x = 0;
itemA.y = 2;
itemA.moved = true;
console.log(`A after move: (${itemA.x},${itemA.y}) ${itemA.w}×${itemA.h} - occupies y:2 to y:${itemA.y + itemA.h - 1}`);

// Step 2: Find collisions  
const collisions = getAllCollisions(layout, itemA);
console.log(`\nCollisions with A at (0,2):`);
collisions.forEach(c => console.log(`  ${c.i}: (${c.x},${c.y}) ${c.w}×${c.h}`));

// Step 3: Analyze collision resolution
console.log(`\nExpected collision resolution:`);
console.log(`  B at (0,10): Can move UP to (0,1) - above A's range y:2-11`);
console.log(`  C at (0,11): Should move DOWN to (0,12) - below A's range y:2-11`);

// Step 4: Test moveElementAwayFromCollision for each item
console.log(`\n=== Testing collision resolution ===`);

// Test B collision resolution
console.log(`\nResolving B collision:`);
const layoutAfterB = moveElementAwayFromCollision(
  layout,
  itemA, // collidesWith
  layout[1], // itemToMove (B)
  true, // isUserAction
  'vertical',
  10
);
const bAfter = layoutAfterB.find(item => item.i === 'B');
console.log(`B resolved to: (${bAfter.x},${bAfter.y})`);

// Test C collision resolution  
console.log(`\nResolving C collision:`);
const layoutAfterC = moveElementAwayFromCollision(
  layout,
  itemA, // collidesWith
  layout[2], // itemToMove (C)
  true, // isUserAction
  'vertical',
  10
);
const cAfter = layoutAfterC.find(item => item.i === 'C');
console.log(`C resolved to: (${cAfter.x},${cAfter.y})`);

console.log(`\nDifference Analysis:`);
console.log(`Expected C at y:12, got y:${cAfter.y}`);
console.log(`Issue: C collision resolution not accounting for A's full height (h:10)`);

// Manual calculation of where C should go
const aBottom = itemA.y + itemA.h; // 2 + 10 = 12
console.log(`\nManual calculation:`);
console.log(`A bottom: ${itemA.y} + ${itemA.h} = ${aBottom}`);
console.log(`C should be placed at y:${aBottom} or higher`);

console.log('\n' + '='.repeat(60));