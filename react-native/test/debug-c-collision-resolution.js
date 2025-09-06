// Debug why C chooses to move to y:1 instead of y:12 when colliding with A
// Focus on moveElementAwayFromCollision decision for C vs A

const { moveElementAwayFromCollision, getFirstCollision } = require('../lib/core/utils.js');

console.log('=== DEBUGGING C COLLISION RESOLUTION WITH A ===\n');

// State when C collides with A (after A moved to y:2)
const layout = [
  { x: 0, y: 2, w: 1, h: 10, i: "A", moved: true }, // A at y:2, occupies y:2 to y:11
  { x: 0, y: 10, w: 1, h: 1, i: "B" },              // B at original position  
  { x: 0, y: 11, w: 1, h: 1, i: "C" }               // C at original position
];

console.log('Layout state when resolving C collision with A:');
layout.forEach(item => console.log(`  ${item.i}: (${item.x},${item.y}) moved:${item.moved || false}`));

const collidesWith = layout[0]; // A
const itemToMove = layout[2];   // C

console.log(`\nCollision: ${itemToMove.i} vs ${collidesWith.i}`);
console.log(`A occupies: y:${collidesWith.y} to y:${collidesWith.y + collidesWith.h - 1}`);
console.log(`C current position: (${itemToMove.x},${itemToMove.y})`);

console.log('\n=== COLLISION RESOLUTION DECISION ANALYSIS ===');

// Simulate moveElementAwayFromCollision logic step by step
const compactV = true; // vertical compaction
const compactH = false;
const isUserAction = true;

console.log('Algorithm parameters:');
console.log(`  compactV: ${compactV}`);
console.log(`  isUserAction: ${isUserAction}`);

if (isUserAction) {
  console.log('\n1. Calculate fakeItem position (where C could go above A):');
  const fakeItem = {
    x: itemToMove.x,
    y: Math.max(collidesWith.y - itemToMove.h, 0), // Math.max(2 - 1, 0) = 1
    w: itemToMove.w,
    h: itemToMove.h,
    i: "-1"
  };
  console.log(`  fakeItem: (${fakeItem.x},${fakeItem.y}) - C trying to go above A`);
  
  console.log('\n2. Check if fakeItem has collision:');
  const firstCollision = getFirstCollision(layout, fakeItem);
  console.log(`  firstCollision result:`, firstCollision ? `${firstCollision.i}:(${firstCollision.x},${firstCollision.y})` : 'null');
  
  if (firstCollision) {
    console.log('\n3. Calculate collision direction:');
    const collisionNorth = firstCollision.y + firstCollision.h > collidesWith.y;
    console.log(`  collisionNorth: ${firstCollision.y} + ${firstCollision.h} > ${collidesWith.y} = ${collisionNorth}`);
    
    if (collisionNorth && compactV) {
      console.log('\n❌ ALGORITHM CHOOSES: Move C down by +1');
      console.log(`  Target position: y:${collidesWith.y + 1} = ${collidesWith.y + 1}`);
      console.log(`  ❌ This is WRONG - should be y:${collidesWith.y + collidesWith.h} = ${collidesWith.y + collidesWith.h}`);
    }
  } else {
    console.log('\n✅ No collision detected, C would move to fakeItem position y:1');
    console.log('❌ But this puts C at same position as B');
  }
}

console.log('\n=== CORRECT ALGORITHM SHOULD BE ===');
console.log('When C collides with A at y:2-11:');
console.log('Option 1: Move C above A to y:1 - BUT this collides with where B will be');
console.log('Option 2: Move C below A to y:12 - This is the correct choice');
console.log('');
console.log('❌ ALGORITHM BUG: C tries Option 1 instead of Option 2');
console.log('💡 FIX NEEDED: Collision resolution should consider A\'s full height, not just y+1');

console.log('\n' + '='.repeat(80));