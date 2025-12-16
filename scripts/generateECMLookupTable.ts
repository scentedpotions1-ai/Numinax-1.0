/**
 * ECM Lookup Table Generator v6
 * 
 * Generates TypeScript lookup table from Constitution_Profile_v6.csv
 * 
 * NEW in v6:
 * - Organ_Family column
 * - Element_Root column
 * - Fire_Subtype column (Water Fire / Earth Fire)
 * - ECM_Mode column (full mode descriptor)
 * 
 * Usage:
 * 1. Update Constitution_Profile_v6.csv with new data
 * 2. Run: npm run generate:ecm-table
 * 3. New lib/ecmLookupTable.ts will be generated automatically
 */

import * as fs from 'node:fs';
import * as path from 'node:path';

interface CSVRow {
  Stem_Polarity: string;
  Stem_Element: string;
  Stem_Char: string;
  Branch_Polarity: string;
  Branch_Element: string;
  Branch_Char: string;
  Main_Hidden_Stem: string;
  Main_Hidden_Element: string;
  Dominant_Element: string;
  Dominance_Mode: string;
  Base_Polarity: string;
  Final_Polarity: string;
  ECM_Type: string;
  Organ_Family: string;
  Element_Root: string;
  Fire_Subtype: string;
  ECM_Mode: string;
}

function parseCSV(filePath: string): CSVRow[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');
  
  const rows: CSVRow[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row: any = {};
    
    headers.forEach((header, index) => {
      row[header.trim()] = values[index]?.trim() || '';
    });
    
    rows.push(row as CSVRow);
  }
  
  return rows;
}

function generateTypeScriptCode(rows: CSVRow[]): string {
  const timestamp = new Date().toISOString();
  
  const header = `/**
 * ECM Lookup Table Module v6
 * 
 * ⚠️ AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
 * Generated: ${timestamp}
 * Source: Constitution_Profile_v6.csv
 * To regenerate: Run 'npm run generate:ecm-table'
 * 
 * Pure lookup - no calculations, no reasoning
 * All classical logic pre-baked into CSV
 * 
 * ARCHITECTURE:
 * - 120 Day Pillar combinations (10 stems × 12 branches)
 * - Each combination maps to ECM Type + Mode + Profile JSON
 * - NEW v6: Organ Family, Element Root, Fire Subtype, ECM Mode
 */

export type ECMType = 
  | 'Gastrotonia'
  | 'Pancreotonia'
  | 'Cholecystonia'
  | 'Hepatonia'
  | 'Colonotonia'
  | 'Pulmonotonia'
  | 'Vesicotonia'
  | 'Renotonia';

export type OrganFamily = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type ElementRoot = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type FireSubtype = 'Water Fire' | 'Earth Fire' | '';

export interface ECMLookupEntry {
  // Day Pillar
  stemPolarity: string;
  stemElement: string;
  stemChar: string;
  branchPolarity: string;
  branchElement: string;
  branchChar: string;
  
  // Hidden Stem
  mainHiddenStem: string;
  mainHiddenElement: string;
  
  // Dominant Logic
  dominantElement: string;
  dominanceMode: string;
  
  // Polarity
  basePolarity: string;
  finalPolarity: string;
  
  // ECM Constitution
  ecmType: ECMType;
  
  // NEW v6
  organFamily: OrganFamily;
  elementRoot: ElementRoot;
  fireSubtype: FireSubtype;
  ecmMode: string;
}

export interface ECMLookupResult {
  ecmType: ECMType;
  dominantElement: string;
  dominanceMode: string;
  basePolarity: string;
  finalPolarity: string;
  mainHiddenStem: string;
  mainHiddenElement: string;
  organFamily: OrganFamily;
  elementRoot: ElementRoot;
  fireSubtype: FireSubtype;
  ecmMode: string;
}

// AUTO-GENERATED LOOKUP TABLE - ${rows.length} entries
const LOOKUP_TABLE: ECMLookupEntry[] = [
`;

  const entries = rows.map(row => {
    return `  { stemPolarity: '${row.Stem_Polarity}', stemElement: '${row.Stem_Element}', stemChar: '${row.Stem_Char}', branchPolarity: '${row.Branch_Polarity}', branchElement: '${row.Branch_Element}', branchChar: '${row.Branch_Char}', mainHiddenStem: '${row.Main_Hidden_Stem}', mainHiddenElement: '${row.Main_Hidden_Element}', dominantElement: '${row.Dominant_Element}', dominanceMode: '${row.Dominance_Mode}', basePolarity: '${row.Base_Polarity}', finalPolarity: '${row.Final_Polarity}', ecmType: '${row.ECM_Type}' as ECMType, organFamily: '${row.Organ_Family}' as OrganFamily, elementRoot: '${row.Element_Root}' as ElementRoot, fireSubtype: '${row.Fire_Subtype}' as FireSubtype, ecmMode: '${row.ECM_Mode}' }`;
  }).join(',\n');

  const footer = `
];

/**
 * Lookup ECM Type from Day Pillar
 * Pure lookup - no calculations
 * 
 * @param dayStemChar - Chinese character of Day Stem (e.g., '戊')
 * @param dayBranchChar - Chinese character of Day Branch (e.g., '寅')
 * @returns ECM lookup result with all v6 fields
 */
export function lookupECMType(
  dayStemChar: string,
  dayBranchChar: string
): ECMLookupResult | null {
  const entry = LOOKUP_TABLE.find(
    row => row.stemChar === dayStemChar && row.branchChar === dayBranchChar
  );

  if (!entry) {
    console.error(\`❌ No ECM lookup entry found for \${dayStemChar}\${dayBranchChar}\`);
    return null;
  }

  console.log(\`✅ ECM Lookup v6: \${dayStemChar}\${dayBranchChar} → \${entry.ecmType}\`);
  console.log(\`   Mode: \${entry.ecmMode}\`);
  console.log(\`   Organ Family: \${entry.organFamily}\`);
  console.log(\`   Dominant: \${entry.dominantElement} (\${entry.dominanceMode})\`);
  console.log(\`   Polarity: \${entry.basePolarity} → \${entry.finalPolarity}\`);
  console.log(\`   Hidden Stem: \${entry.mainHiddenStem} (\${entry.mainHiddenElement})\`);
  if (entry.fireSubtype) {
    console.log(\`   Fire Subtype: \${entry.fireSubtype}\`);
  }

  return {
    ecmType: entry.ecmType,
    dominantElement: entry.dominantElement,
    dominanceMode: entry.dominanceMode,
    basePolarity: entry.basePolarity,
    finalPolarity: entry.finalPolarity,
    mainHiddenStem: entry.mainHiddenStem,
    mainHiddenElement: entry.mainHiddenElement,
    organFamily: entry.organFamily,
    elementRoot: entry.elementRoot,
    fireSubtype: entry.fireSubtype,
    ecmMode: entry.ecmMode
  };
}

/**
 * Get the profile JSON file path for a Day Pillar
 * 
 * @param dayStemChar - Chinese character of Day Stem
 * @param dayBranchChar - Chinese character of Day Branch
 * @returns Path to the JSON profile file
 */
export function getProfilePath(dayStemChar: string, dayBranchChar: string): string {
  return \`/profiles/\${dayStemChar}_\${dayBranchChar}.json\`;
}

/**
 * Get all unique ECM Types from the lookup table
 */
export function getAllECMTypes(): ECMType[] {
  const types = new Set(LOOKUP_TABLE.map(entry => entry.ecmType));
  return Array.from(types);
}

/**
 * Get all Day Pillars for a specific ECM Type
 */
export function getDayPillarsForECMType(ecmType: ECMType): Array<{stem: string, branch: string}> {
  return LOOKUP_TABLE
    .filter(entry => entry.ecmType === ecmType)
    .map(entry => ({ stem: entry.stemChar, branch: entry.branchChar }));
}

/**
 * Statistics about the lookup table
 */
export function getTableStats() {
  const ecmTypeCounts: Record<string, number> = {};
  const modeCounts: Record<string, number> = {};
  const organFamilyCounts: Record<string, number> = {};
  
  LOOKUP_TABLE.forEach(entry => {
    ecmTypeCounts[entry.ecmType] = (ecmTypeCounts[entry.ecmType] || 0) + 1;
    modeCounts[entry.dominanceMode] = (modeCounts[entry.dominanceMode] || 0) + 1;
    organFamilyCounts[entry.organFamily] = (organFamilyCounts[entry.organFamily] || 0) + 1;
  });
  
  return {
    totalEntries: LOOKUP_TABLE.length,
    ecmTypeCounts,
    modeCounts,
    organFamilyCounts,
    fireSubtypeCount: LOOKUP_TABLE.filter(e => e.fireSubtype).length
  };
}
`;

  return header + entries + footer;
}

// Validation
function validateRows(rows: CSVRow[]): boolean {
  console.log('🔍 Validating CSV data...');
  
  // Check row count
  if (rows.length !== 120) {
    console.error(`❌ Expected 120 entries, got ${rows.length}`);
    return false;
  }
  
  // Check for duplicates
  const seen = new Set<string>();
  for (const row of rows) {
    const key = `${row.Stem_Char}${row.Branch_Char}`;
    if (seen.has(key)) {
      console.error(`❌ Duplicate Day Pillar found: ${key}`);
      return false;
    }
    seen.add(key);
  }
  
  // Check required fields
  const validECMTypes = new Set(['Gastrotonia', 'Pancreotonia', 'Cholecystonia', 'Hepatonia', 
                         'Colonotonia', 'Pulmonotonia', 'Vesicotonia', 'Renotonia']);
  
  for (const row of rows) {
    if (!validECMTypes.has(row.ECM_Type)) {
      console.error(`❌ Invalid ECM_Type: ${row.ECM_Type} for ${row.Stem_Char}${row.Branch_Char}`);
      return false;
    }
    
    if (!row.Organ_Family) {
      console.error(`❌ Missing Organ_Family for ${row.Stem_Char}${row.Branch_Char}`);
      return false;
    }
    
    if (!row.Element_Root) {
      console.error(`❌ Missing Element_Root for ${row.Stem_Char}${row.Branch_Char}`);
      return false;
    }
    
    if (!row.ECM_Mode) {
      console.error(`❌ Missing ECM_Mode for ${row.Stem_Char}${row.Branch_Char}`);
      return false;
    }
  }
  
  console.log('✅ Validation passed');
  return true;
}

// Main execution
const csvPath = path.join(__dirname, '../supabase/Constitution_Profile_v6.csv');
const outputPath = path.join(__dirname, '../lib/ecmLookupTable.ts');

try {
  console.log('📖 Reading CSV file...');
  console.log(`   Path: ${csvPath}`);
  
  if (!fs.existsSync(csvPath)) {
    console.error(`❌ CSV file not found: ${csvPath}`);
    process.exit(1);
  }
  
  const rows = parseCSV(csvPath);
  console.log(`✅ Parsed ${rows.length} entries`);
  
  // Validate
  if (!validateRows(rows)) {
    console.error('❌ Validation failed');
    process.exit(1);
  }
  
  // Generate stats
  const ecmTypes = new Set(rows.map(r => r.ECM_Type));
  const modes = new Set(rows.map(r => r.Dominance_Mode));
  const fireSubtypes = rows.filter(r => r.Fire_Subtype).length;
  
  console.log('\n📊 Statistics:');
  console.log(`   Total entries: ${rows.length}`);
  console.log(`   ECM Types: ${ecmTypes.size} (${Array.from(ecmTypes).join(', ')})`);
  console.log(`   Dominance Modes: ${modes.size}`);
  console.log(`   Fire Subtypes: ${fireSubtypes} entries`);
  
  console.log('\n🔨 Generating TypeScript code...');
  const tsCode = generateTypeScriptCode(rows);
  
  console.log('💾 Writing to file...');
  fs.writeFileSync(outputPath, tsCode, 'utf-8');
  
  console.log(`\n✅ Successfully generated ${outputPath}`);
  console.log(`📊 Total entries: ${rows.length}`);
  console.log('\n🚀 Next steps:');
  console.log('   1. Review the generated file');
  console.log('   2. Run: npm run build');
  console.log('   3. Test with: npm run dev');
  
} catch (error) {
  console.error('❌ Error generating lookup table:', error);
  process.exit(1);
}
