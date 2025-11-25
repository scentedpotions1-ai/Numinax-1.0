/**
 * CANON 8.3 ADAPTER
 * 
 * Bridges BaZi result format to Canon 8.3 format
 */

import { BaziResult } from './core/bazi';
import { 
  canon83Dominant, 
  determineConstitution,
  ElementCounts,
  BaZiPillars,
  Element,
  Canon83DominantResult,
  PolarityResult
} from './canon83';

/**
 * Map BaZi element string to Canon 8.3 element type
 * e.g., "Yin Wood" → "wood", "Yang Fire" → "fire"
 */
function mapBaziElementToCanon83(baziElement: string): Element {
  const lower = baziElement.toLowerCase();
  if (lower.includes('wood')) return 'wood';
  if (lower.includes('fire')) return 'fire';
  if (lower.includes('earth')) return 'earth';
  if (lower.includes('metal')) return 'metal';
  if (lower.includes('water')) return 'water';
  
  // Default fallback
  return 'water';
}

/**
 * Extract element counts from BaZi chart
 * Only visible stems + branches (NO hidden stems)
 */
function extractElementCounts(baziResult: BaziResult): ElementCounts {
  const counts: ElementCounts = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };

  const { chart } = baziResult;

  // Count stems (4 total)
  const stems = [
    chart.hour.stem.element,
    chart.day.stem.element,
    chart.month.stem.element,
    chart.year.stem.element,
  ];

  // Count branches (4 total)
  const branches = [
    chart.hour.branch.element,
    chart.day.branch.element,
    chart.month.branch.element,
    chart.year.branch.element,
  ];

  // Aggregate counts
  [...stems, ...branches].forEach(baziElement => {
    const element = mapBaziElementToCanon83(baziElement);
    counts[element]++;
  });

  return counts;
}

/**
 * Extract BaZi pillars in Canon 8.3 format
 */
function extractBaziPillars(baziResult: BaziResult): BaZiPillars {
  const { chart } = baziResult;

  return {
    timeStem: chart.hour.stem.chinese,
    timeBranch: chart.hour.branch.chinese,
    dayStem: chart.day.stem.chinese,
    dayBranch: chart.day.branch.chinese,
    monthStem: chart.month.stem.chinese,
    monthBranch: chart.month.branch.chinese,
    yearStem: chart.year.stem.chinese,
    yearBranch: chart.year.branch.chinese,
  };
}

/**
 * Extract Day Master element
 */
function extractDayMaster(baziResult: BaziResult): Element {
  return mapBaziElementToCanon83(baziResult.chart.day.stem.element);
}

/**
 * Main Canon 8.3 analysis function
 * Takes BaziResult, returns Canon 8.3 constitution result
 */
export interface Canon83Result {
  dominant: Canon83DominantResult;
  polarity: PolarityResult;
  counts: ElementCounts;
  dayMaster: Element;
}

export function analyzeWithCanon83(baziResult: BaziResult): Canon83Result {
  // Step 1: Extract data from BaZi
  const counts = extractElementCounts(baziResult);
  const pillars = extractBaziPillars(baziResult);
  const dayMaster = extractDayMaster(baziResult);

  console.log('🔬 === CANON 8.3 ANALYSIS START ===');
  console.log('Element counts:', counts);
  console.log('Day Master:', dayMaster);
  console.log('Pillars:', pillars);

  // Step 2: Determine dominant element (Cases A, B, C)
  const dominant = canon83Dominant(counts, dayMaster);

  console.log('📊 Dominant Result:');
  console.log('  - Element:', dominant.dominantElement);
  console.log('  - Case:', dominant.calculationCase);
  console.log('  - Start Child:', dominant.startChild);
  console.log('  - Excess:', dominant.excess);

  // Step 3: Determine polarity and constitution
  const polarity = determineConstitution(dominant, pillars, counts);

  console.log('🧬 Constitution Result:');
  console.log('  - Constitution:', polarity.constitution);
  console.log('  - Polarity:', polarity.polarity);
  console.log('  - Breath:', polarity.breath);
  console.log('=== CANON 8.3 ANALYSIS COMPLETE ===');

  return {
    dominant,
    polarity,
    counts,
    dayMaster,
  };
}
