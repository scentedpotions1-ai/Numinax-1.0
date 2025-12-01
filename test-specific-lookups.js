// Test specific Day Pillars to see what ECM type they should return
// We'll manually check a few entries from the lookup table

// From the lookup table, we know:
// 甲子 (Wood Rat) → Renotonia
// 甲丑 (Wood Ox) → Hepatonia
// 甲寅 (Wood Tiger) → Cholecystonia

// Let's check what's in the generated file
const fs = require('fs');
const content = fs.readFileSync('lib/ecmLookupTable.ts', 'utf-8');

// Extract some specific entries
const entries = [
  { stem: '甲', branch: '子', name: 'Wood Rat' },
  { stem: '甲', branch: '丑', name: 'Wood Ox' },
  { stem: '甲', branch: '寅', name: 'Wood Tiger' },
  { stem: '丙', branch: '子', name: 'Fire Rat' },
  { stem: '戊', branch: '寅', name: 'Earth Tiger' },
  { stem: '庚', branch: '午', name: 'Metal Horse' },
  { stem: '壬', branch: '子', name: 'Water Rat' },
];

console.log('Checking specific Day Pillar entries in lookup table:');
console.log('='.repeat(60));

entries.forEach(({ stem, branch, name }) => {
  const regex = new RegExp(`stemChar: '${stem}'.*?branchChar: '${branch}'.*?ecmType: '(\\w+)'`, 's');
  const match = content.match(regex);
  
  if (match) {
    console.log(`${stem}${branch} (${name}): ${match[1]}`);
  } else {
    console.log(`${stem}${branch} (${name}): NOT FOUND ❌`);
  }
});

console.log('\n' + '='.repeat(60));
console.log('If all entries show the same ECM type, there\'s a problem with the lookup.');
console.log('If they show different types, the problem is in how the lookup is called.');
