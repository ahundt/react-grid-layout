// Debug why C collision with B at y:1 doesn't get resolved
// Focus on the specific collision resolution between C and B

const { moveElement, getAllCollisions, moveElementAwayFromCollision } = require('../lib/core/utils.js');

console.log('=== DEBUGGING C vs B COLLISION RESOLUTION ===\n');

// Setup the exact state when C collides with B
const layout = [
  { x: 0, y: 2, w: 1, h: 10, i: "A", moved: true }, // A already moved
  { x: 0, y: 1, w: 1, h: 1, i: "B", moved: true },  // B already moved
  { x: 0, y: 1, w: 1, h: 1, i: "C", moved: true }   // C moved to same position as B
];

console.log('State when C collides with B:');
layout.forEach(item => console.log(`  ${item.i}: (${item.x},${item.y}) moved:${item.moved}`));

console.log('\n=== COLLISION DETECTION ===');
const itemC = layout[2];
const collisions = getAllCollisions(layout, itemC);
console.log(`C collides with:`, collisions.map(c => `${c.i}:(${c.x},${c.y})`));

console.log('\n=== COLLISION PROCESSING ===');
for (let i = 0; i < collisions.length; i++) {
  const collision = collisions[i];
  console.log(`Processing collision ${i + 1}: C vs ${collision.i}`);
  console.log(`  ${collision.i} moved flag:`, collision.moved);
  
  // This is the key check from moveElement algorithm
  if (collision.moved) {
    console.log(`  ❌ SKIPPING collision with ${collision.i} because moved=true`);
    console.log(`  This is why C doesn't get moved away from B!`);
    continue;
  } else {
    console.log(`  ✅ Processing collision with ${collision.i}`);
    
    if (collision.static) {
      console.log(`  Calling moveElementAwayFromCollision(layout, ${collision.i}, C, ...)`);
    } else {
      console.log(`  Calling moveElementAwayFromCollision(layout, C, ${collision.i}, ...)`);
    }
  }
}

console.log('\n=== ROOT CAUSE ANALYSIS ===');
console.log('❌ PROBLEM IDENTIFIED:');
console.log('1. When C moves to (0,1), it collides with B');
console.log('2. B has moved=true flag set');
console.log('3. moveElement algorithm: "if (collision.moved) continue;"');  
console.log('4. Collision with B is SKIPPED because B.moved=true');
console.log('5. C never gets moved away from B');

console.log('\n❓ QUESTION: Should moved items be skipped for collision resolution?');
console.log('Original algorithm uses same logic: "if (collision.moved) continue;"');

console.log('\n💡 HYPOTHESIS:');
console.log('The issue might be in collision resolution ORDER or layout state management');
console.log('B gets moved first, then C tries to move to same spot');
console.log('Original algorithm might process collisions differently');

console.log('\n' + '='.repeat(80));