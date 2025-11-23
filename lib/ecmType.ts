/**
 * ECM TYPE MODULE - Canon 8.2 (EXCESS-FLOW DOMINANT ELEMENT ALGORITHM)
 * Determines core organ constitution using excess-flow analysis
 * 
 * Key Algorithm:
 * 1. Calculate visible counts for each element (stems + branches only)
 * 2. Check if all elements are equal (Case C) → use dayMaster
 * 3. Check for overdemanding child (Case B) → use excess-flow method
 * 4. Otherwise use overfeeding parent with highest count (Case A)
 * 5. Apply Fire exclusion ONLY in Case B ties
 * 6. Map to constitution via element + polarity
 */

// ============================================================================
// TYPES
// ============================================================================

export interface ChartElement {
  element: string;  // Raw string from BaZi like "Yin Wood" or "Yang Fire"
  pillar: string;
  character?: string;
  english?: string;
  animal?: string;
}

export interface ECMChart {
  stems: ChartElement[];
  branches: ChartElement[];
}

export interface ECMTypeResult {
  success: boolean;
  type?: string;
  baseElement?: string;
  polarity?: string;
  analysis?: {
    visibleCounts: Record<string, number>;
    calculationCase: 'A' | 'B' | 'C';
    startChild: string | null;
    excess: number | null;
    boosted: Record<string, number>;
    dominantElement: string;
    dayMaster: string;
  };
  error?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

export const ELEMENTS = {
  WOOD: 'Wood',
  FIRE: 'Fire',
  EARTH: 'Earth',
  METAL: 'Metal',
  WATER: 'Water'
} as const;

export const POLARITY = {
  YIN: 'Yin',
  YANG: 'Yang'
} as const;

export const ECM_TYPES = {
  HEPATONIA: 'Hepatonia',
  CHOLECYSTONIA: 'Cholecystonia',
  PANCREOTONIA: 'Pancreotonia',
  GASTROTONIA: 'Gastrotonia',
  PULMONOTONIA: 'Pulmonotonia',
  COLONOTONIA: 'Colonotonia',
  RENOTONIA: 'Renotonia',
  VESICOTONIA: 'Vesicotonia'
} as const;

// Cycle order for Canon 8.2 (wood → fire → earth → metal → water → wood)
const CYCLE_ORDER: string[] = [
  ELEMENTS.WOOD,
  ELEMENTS.FIRE,
  ELEMENTS.EARTH,
  ELEMENTS.METAL,
  ELEMENTS.WATER
];

// Helper functions for cycle navigation
const next = (element: string): string => {
  const index = CYCLE_ORDER.indexOf(element);
  return CYCLE_ORDER[(index + 1) % 5];
};

const prev = (element: string): string => {
  const index = CYCLE_ORDER.indexOf(element);
  return CYCLE_ORDER[(index + 4) % 5];
};

// Canon 8.2: Simple visible count (stems + branches, no weights)
// Each occurrence counts as 1

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Extract element name from BaZi element string (e.g., "Yin Wood" -> "Wood")
 */
function extractElement(baziElement: string): string {
  if (baziElement.includes('Wood')) return ELEMENTS.WOOD;
  if (baziElement.includes('Fire')) return ELEMENTS.FIRE;
  if (baziElement.includes('Earth')) return ELEMENTS.EARTH;
  if (baziElement.includes('Metal')) return ELEMENTS.METAL;
  if (baziElement.includes('Water')) return ELEMENTS.WATER;
  return ELEMENTS.WATER;
}

/**
 * Extract polarity from BaZi element string (e.g., "Yin Wood" -> "Yin")
 */
function extractPolarity(baziElement: string): string {
  return baziElement.startsWith('Yang') ? POLARITY.YANG : POLARITY.YIN;
}

/**
 * Calculate visible count v(E) for an element
 * Canon 8.0 Rev 2: Count visible stems + visible branches (no weights)
 */
function calculateVisibleCount(element: string, chart: ECMChart): number {
  const branchCount = chart.branches.filter(b => extractElement(b.element) === element).length;
  const stemCount = chart.stems.filter(s => extractElement(s.element) === element).length;
  
  return branchCount + stemCount;
}

/**
 * Determine polarity of the base element
 */
function determinePolarity(baseElement: string, chart: ECMChart): string {
  let yinCount = 0;
  let yangCount = 0;
  
  chart.stems.forEach(stem => {
    if (extractElement(stem.element) === baseElement) {
      if (extractPolarity(stem.element) === POLARITY.YIN) yinCount++;
      if (extractPolarity(stem.element) === POLARITY.YANG) yangCount++;
    }
  });
  
  chart.branches.forEach(branch => {
    if (extractElement(branch.element) === baseElement) {
      if (extractPolarity(branch.element) === POLARITY.YIN) yinCount++;
      if (extractPolarity(branch.element) === POLARITY.YANG) yangCount++;
    }
  });
  
  if (yinCount === yangCount) {
    const dayMaster = chart.stems.find(s => s.pillar === 'day');
    return dayMaster ? extractPolarity(dayMaster.element) : POLARITY.YIN;
  }
  
  return yinCount > yangCount ? POLARITY.YIN : POLARITY.YANG;
}

/**
 * Map base element + polarity to ECM type
 */
function mapToECMType(baseElement: string, polarity: string): string | null {
  const typeMap: Record<string, Record<string, string>> = {
    [ELEMENTS.WOOD]: {
      [POLARITY.YIN]: ECM_TYPES.HEPATONIA,
      [POLARITY.YANG]: ECM_TYPES.CHOLECYSTONIA
    },
    [ELEMENTS.EARTH]: {
      [POLARITY.YIN]: ECM_TYPES.PANCREOTONIA,
      [POLARITY.YANG]: ECM_TYPES.GASTROTONIA
    },
    [ELEMENTS.METAL]: {
      [POLARITY.YIN]: ECM_TYPES.PULMONOTONIA,
      [POLARITY.YANG]: ECM_TYPES.COLONOTONIA
    },
    [ELEMENTS.WATER]: {
      [POLARITY.YIN]: ECM_TYPES.RENOTONIA,
      [POLARITY.YANG]: ECM_TYPES.VESICOTONIA
    }
  };
  
  return typeMap[baseElement]?.[polarity] || null;
}

// ============================================================================
// MAIN ECM TYPE FUNCTION
// ============================================================================

/**
 * Determine ECM constitution type from BaZi chart
 * Canon 8.2: Excess-Flow Dominant Element Algorithm
 */
export function determineECMType(chart: ECMChart): ECMTypeResult {
  console.log('🧬 === ECM TYPE DETERMINATION START (Canon 8.2) ===')
  console.log('Input chart:', chart)
  
  // Validate input
  if (!chart || !chart.stems || !chart.branches) {
    console.error('❌ Invalid chart: missing stems or branches')
    return {
      success: false,
      error: 'Invalid chart data: missing stems or branches'
    };
  }
  
  if (chart.stems.length !== 4 || chart.branches.length !== 4) {
    console.error(`❌ Invalid chart: ${chart.stems.length} stems, ${chart.branches.length} branches (expected 4 each)`)
    return {
      success: false,
      error: 'Invalid chart data: must have exactly 4 stems and 4 branches'
    };
  }
  
  console.log('✓ Chart structure valid')
  
  // Calculate visible counts for all five elements
  const count: Record<string, number> = {};
  for (const element of Object.values(ELEMENTS)) {
    count[element] = calculateVisibleCount(element, chart);
  }
  
  console.log('✓ Visible counts calculated:', count)
  
  // Extract Day Master element from Day Stem
  const dayMasterStem = chart.stems.find(s => s.pillar === 'day');
  if (!dayMasterStem) {
    console.error('❌ Unable to find Day Master. Available pillars:', chart.stems.map(s => s.pillar))
    return {
      success: false,
      error: 'Unable to find Day Master stem'
    };
  }
  const dayMaster = extractElement(dayMasterStem.element);
  console.log('✓ Day Master:', dayMaster)
  
  // CASE C — All elements equal
  const vals = Object.values(count);
  if (vals.every(v => v === vals[0])) {
    console.log('📊 CASE C: All elements equal → using Day Master')
    
    const polarity = determinePolarity(dayMaster, chart);
    const ecmType = mapToECMType(dayMaster, polarity);
    
    if (!ecmType) {
      return {
        success: false,
        error: `Unable to map ${dayMaster} + ${polarity} to ECM type`
      };
    }
    
    const result = {
      success: true,
      type: ecmType,
      baseElement: dayMaster,
      polarity: polarity,
      analysis: {
        visibleCounts: count,
        calculationCase: 'C' as const,
        startChild: null,
        excess: null,
        boosted: { ...count },
        dominantElement: dayMaster,
        dayMaster: dayMaster
      }
    };
    
    console.log('✅ ECM TYPE DETERMINATION COMPLETE (Case C)')
    console.log('Result:', result)
    console.log('=== END ECM DETERMINATION ===')
    
    return result;
  }
  
  // Helper: Check if element is overdemanding child
  const isOverdemandingChild = (child: string) => count[child] > count[prev(child)];
  
  // CASE B — Overdemanding child exists
  let startChild: string | null = null;
  for (const E of CYCLE_ORDER) {
    if (isOverdemandingChild(E)) {
      startChild = E;
      break;
    }
  }
  
  if (startChild) {
    console.log(`📊 CASE B: Overdemanding child found → ${startChild}`)
    
    const parent = prev(startChild);
    const excess = count[startChild] - count[parent];
    
    console.log(`   Parent: ${parent} (${count[parent]})`)
    console.log(`   Child: ${startChild} (${count[startChild]})`)
    console.log(`   Excess: ${excess}`)
    
    // Boost downstream elements with excess
    const boosted: Record<string, number> = { ...count };
    let current = startChild;
    
    for (let i = 0; i < 4; i++) {
      current = next(current);
      boosted[current] += excess;
    }
    
    console.log('   Boosted counts:', boosted)
    
    // Find dominant element (highest boosted count)
    const maxBoost = Math.max(...Object.values(boosted));
    let candidates = CYCLE_ORDER.filter(E => boosted[E] === maxBoost);
    
    console.log(`   Max boosted value: ${maxBoost}`)
    console.log(`   Candidates: ${candidates.join(', ')}`)
    
    // Fire exclusion ONLY for ties
    if (candidates.includes(ELEMENTS.FIRE) && candidates.length > 1) {
      console.log('   🔥 Fire exclusion applied (tie)')
      candidates = candidates.filter(E => E !== ELEMENTS.FIRE);
    }
    
    const dominantElement = candidates[0];
    console.log(`   ✓ Dominant element: ${dominantElement}`)
    
    const polarity = determinePolarity(dominantElement, chart);
    const ecmType = mapToECMType(dominantElement, polarity);
    
    if (!ecmType) {
      return {
        success: false,
        error: `Unable to map ${dominantElement} + ${polarity} to ECM type`
      };
    }
    
    const result = {
      success: true,
      type: ecmType,
      baseElement: dominantElement,
      polarity: polarity,
      analysis: {
        visibleCounts: count,
        calculationCase: 'B' as const,
        startChild,
        excess,
        boosted,
        dominantElement,
        dayMaster
      }
    };
    
    console.log('✅ ECM TYPE DETERMINATION COMPLETE (Case B)')
    console.log('Result:', result)
    console.log('=== END ECM DETERMINATION ===')
    
    return result;
  }
  
  // CASE A — No overdemanding child (overfeeding parent)
  console.log('📊 CASE A: No overdemanding child → overfeeding parent')
  
  const overfeedingParents = CYCLE_ORDER.filter(E => count[E] > count[next(E)]);
  
  console.log(`   Overfeeding parents: ${overfeedingParents.join(', ')}`)
  
  const candidates = overfeedingParents.length ? overfeedingParents : CYCLE_ORDER;
  
  const dominantElement = candidates.reduce(
    (best, E) => (count[E] > count[best] ? E : best),
    candidates[0]
  );
  
  console.log(`   ✓ Dominant element: ${dominantElement} (${count[dominantElement]})`)
  
  const polarity = determinePolarity(dominantElement, chart);
  const ecmType = mapToECMType(dominantElement, polarity);
  
  if (!ecmType) {
    return {
      success: false,
      error: `Unable to map ${dominantElement} + ${polarity} to ECM type`
    };
  }
  
  const result = {
    success: true,
    type: ecmType,
    baseElement: dominantElement,
    polarity: polarity,
    analysis: {
      visibleCounts: count,
      calculationCase: 'A' as const,
      startChild: null,
      excess: null,
      boosted: { ...count },
      dominantElement,
      dayMaster
    }
  };
  
  console.log('✅ ECM TYPE DETERMINATION COMPLETE (Case A)')
  console.log('Result:', result)
  console.log('=== END ECM DETERMINATION ===')
  
  return result;
}

export default determineECMType;
