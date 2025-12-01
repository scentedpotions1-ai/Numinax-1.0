/**
 * ECM Lookup Adapter
 * Bridges BaZi result to ECM Lookup Table
 * Pure lookup - extracts Day Pillar only, no calculations
 */

import { BaziResult } from './core/bazi';
import { lookupECMType, ECMLookupResult, ECMType } from './ecmLookupTable';

export interface ECMAnalysisResult {
  ecmType: ECMType;
  dominantElement: string;
  dominanceMode: string;
  basePolarity: string;
  finalPolarity: string;
  mainHiddenStem: string;
  mainHiddenElement: string;
  dayStemChar: string;
  dayBranchChar: string;
  dayStemElement: string;
  dayBranchElement: string;
}

/**
 * Analyze BaZi chart using pure lookup table
 * NO calculations - only Day Pillar extraction + table lookup
 * 
 * @param baziResult - Complete BaZi calculation result
 * @returns ECM analysis from lookup table
 */
export function analyzeWithECMLookup(baziResult: BaziResult): ECMAnalysisResult | null {
  console.log('🔍 === ECM LOOKUP TABLE ANALYSIS START ===');
  
  // Extract Day Pillar ONLY
  const dayStemChar = baziResult.chart.day.stem.chinese;
  const dayBranchChar = baziResult.chart.day.branch.chinese;
  const dayStemElement = baziResult.chart.day.stem.element;
  const dayBranchElement = baziResult.chart.day.branch.element;

  console.log(`📅 Day Pillar: ${dayStemChar}${dayBranchChar}`);
  console.log(`   Day Stem: ${dayStemChar} (${dayStemElement})`);
  console.log(`   Day Branch: ${dayBranchChar} (${dayBranchElement})`);
  console.log(`   🔬 DEBUG - Stem char code: ${dayStemChar.charCodeAt(0)} (length: ${dayStemChar.length})`);
  console.log(`   🔬 DEBUG - Branch char code: ${dayBranchChar.charCodeAt(0)} (length: ${dayBranchChar.length})`);
  console.log('');

  // Lookup in table - ZERO calculations
  const lookupResult = lookupECMType(dayStemChar, dayBranchChar);

  if (!lookupResult) {
    console.error('❌ ECM Lookup failed');
    console.log('=== ECM LOOKUP TABLE ANALYSIS FAILED ===\n');
    return null;
  }

  console.log('');
  console.log('🎯 === FINAL ECM TYPE ===');
  console.log(`   Constitution: ${lookupResult.ecmType}`);
  console.log(`   Dominant Element: ${lookupResult.dominantElement}`);
  console.log(`   Dominance Mode: ${lookupResult.dominanceMode}`);
  console.log(`   Base Polarity: ${lookupResult.basePolarity}`);
  console.log(`   Final Polarity: ${lookupResult.finalPolarity}`);
  console.log(`   Main Hidden Stem: ${lookupResult.mainHiddenStem} (${lookupResult.mainHiddenElement})`);
  console.log('=== ECM LOOKUP TABLE ANALYSIS COMPLETE ===\n');

  return {
    ecmType: lookupResult.ecmType,
    dominantElement: lookupResult.dominantElement,
    dominanceMode: lookupResult.dominanceMode,
    basePolarity: lookupResult.basePolarity,
    finalPolarity: lookupResult.finalPolarity,
    mainHiddenStem: lookupResult.mainHiddenStem,
    mainHiddenElement: lookupResult.mainHiddenElement,
    dayStemChar,
    dayBranchChar,
    dayStemElement,
    dayBranchElement
  };
}
