// Test ECM calculation flow
const { lookupECMType } = require('./lib/ecmLookupTable.ts');

// Test with some known Day Pillars
const testCases = [
  { stem: '甲', branch: '子', expected: 'Renotonia' },
  { stem: '甲', branch: '丑', expected: 'Hepatonia' },
  { stem: '甲', branch: '寅', expected: 'Cholecystonia' },
  { stem: '丙', branch: '子', expected: '?' },
  { stem: '戊', branch: '寅', expected: '?' },
];

console.log('Testing ECM Lookup Function:');
console.log('============================\n');

testCases.forEach(({ stem, branch, expected }) => {
  console.log(`Test: ${stem}${branch} (expected: ${expected})`);
  const result = lookupECMType(stem, branch);
  if (result) {
    console.log(`  Result: ${result.ecmType}`);
    console.log(`  Match: ${result.ecmType === expected ? '✅' : '⚠️'}\n`);
  } else {
    console.log(`  Result: NULL ❌\n`);
  }
});
