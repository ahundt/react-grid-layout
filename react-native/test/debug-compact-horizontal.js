// Debug horizontal compaction issue in compact() function
// Test 2 shows moveElement works correctly but compaction produces wrong results

const { compact } = require('../lib/core/utils.js');

console.log('=== DEBUGGING HORIZONTAL COMPACT() FUNCTION ===\n');

// State after moveElement (this looks correct)
const layoutAfterMove = [
  { y: 0, x: 2, h: 1, w: 10, i: "A", moved: true },   // A at x:2
  { y: 0, x: 1, h: 1, w: 1, i: "B", moved: true },    // B at x:1  
  { y: 0, x: 12, h: 1, w: 1, i: "C", moved: false }   // C at x:12
];

console.log('BEFORE horizontal compaction:');
layoutAfterMove.forEach(item => {
  console.log(`  ${item.i}: (${item.x},${item.y}) moved:${item.moved} - occupies x:${item.x} to x:${item.x + item.w - 1}`);
});

console.log('\\nExpected after horizontal compaction:');
console.log('  A: (2,0) - should stay at x:2');
console.log('  B: (1,0) - should stay at x:1 (already compact)');
console.log('  C: (12,0) - should stay at x:12 (no overlap)');

console.log('\\n=== RUNNING HORIZONTAL COMPACTION ===');
const compactResult = compact(layoutAfterMove, "horizontal", 10);

console.log('\\nAFTER horizontal compaction:');
compactResult.forEach(item => {
  console.log(`  ${item.i}: (${item.x},${item.y}) moved:${item.moved}`);
});

console.log('\\n=== ANALYSIS ===');
const resultA = compactResult.find(item => item.i === 'A');
const resultB = compactResult.find(item => item.i === 'B');
const resultC = compactResult.find(item => item.i === 'C');

console.log(`❌ MAJOR ISSUE: Horizontal compaction completely rearranged items!`);
console.log(`A: (2,0) → (${resultA.x},${resultA.y}) - ${resultA.x === 2 ? '✅' : '❌ MOVED WRONG'}`);
console.log(`B: (1,0) → (${resultB.x},${resultB.y}) - ${resultB.x === 1 ? '✅' : '❌ MOVED WRONG'}`);  
console.log(`C: (12,0) → (${resultC.x},${resultC.y}) - ${resultC.x === 12 ? '✅' : '❌ MOVED WRONG'}`);

console.log('\\n❓ QUESTION: Why does horizontal compaction change these positions?');
console.log('The layout after moveElement looks correct - no gaps to compact');
console.log('A:(2,0) w:10, B:(1,0) w:1, C:(12,0) w:1');
console.log('No horizontal gaps - B at x:1, A at x:2-11, C at x:12');

console.log('\\n💡 HYPOTHESIS:');
console.log('The horizontal compact() algorithm has a bug');
console.log('It should NOT move items that are already properly positioned');

console.log('\\n' + '='.repeat(80));