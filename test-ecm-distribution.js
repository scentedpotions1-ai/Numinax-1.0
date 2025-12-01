const fs = require('fs');

// Read the lookup table
const tableContent = fs.readFileSync('lib/ecmLookupTable.ts', 'utf-8');

// Extract just the LOOKUP_TABLE entries
const match = tableContent.match(/const LOOKUP_TABLE: ECMLookupEntry\[\] = \[([\s\S]*?)\];/);
if (!match) {
  console.log('Could not parse LOOKUP_TABLE');
  process.exit(1);
}

// Count ECM types
const entries = match[1];
const ecmTypes = {};
const lines = entries.split('\n').filter(line => line.includes('ecmType:'));

lines.forEach(line => {
  const ecmMatch = line.match(/ecmType: '(\w+)'/);
  if (ecmMatch) {
    const type = ecmMatch[1];
    ecmTypes[type] = (ecmTypes[type] || 0) + 1;
  }
});

console.log('ECM Type Distribution in Lookup Table:');
console.log('=========================================');
Object.entries(ecmTypes).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  console.log(`${type}: ${count} entries`);
});
console.log(`\nTotal: ${lines.length} entries`);

// Also show first few entries
console.log('\n\nFirst 5 Day Pillars:');
console.log('=====================');
const stemBranchRegex = /stemChar: '(.)', branchChar: '(.)', mainHiddenStem.*?ecmType: '(\w+)'/g;
let matchCount = 0;
let m;
while ((m = stemBranchRegex.exec(entries)) !== null && matchCount < 5) {
  console.log(`${m[1]}${m[2]} → ${m[3]}`);
  matchCount++;
}
