/**
 * ECM TYPE MODULE - Canon 8.0 Revision 2 (ABILITY BAND MODEL)
 * Determines core organ constitution using bilateral ability analysis
 * 
 * Key Algorithm:
 * 1. Calculate visible counts v(E) for each element (stems + branches only)
 * 2. Check bilateral presence: v(E) ≥ 1, vP(E) ≥ 1, vC(E) ≥ 1
 * 3. Compute AbilityBand(E) = vP(E) + v(E) + vC(E) for eligible elements
 * 4. Select element with maximum AbilityBand (tie-breaking if needed)
 * 5. Apply Fire exclusion rule
 * 6. Map to constitution via temperature & moisture logic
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
    candidates: string[];
    abilityBands: Record<string, {
      vE: number;           // v(E) - self count
      vP: number;           // vP(E) - parent count
      vC: number;           // vC(E) - child count
      abilityBand: number;  // vP + vE + vC
      deltaL: number;       // vP - vE (left gap, diagnostic)
      deltaR: number;       // vE - vC (right gap, diagnostic)
      isEligible: boolean;  // bilateral presence check
    }>;
    selectedElement: {
      element: string;
      abilityBand: number;
      visibleCount: number;
    };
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

// Generating cycle relationships (complete circle)
const GENERATING_CYCLE = {
  [ELEMENTS.WOOD]: { parent: ELEMENTS.WATER, child: ELEMENTS.FIRE },
  [ELEMENTS.FIRE]: { parent: ELEMENTS.WOOD, child: ELEMENTS.EARTH },
  [ELEMENTS.EARTH]: { parent: ELEMENTS.FIRE, child: ELEMENTS.METAL },
  [ELEMENTS.METAL]: { parent: ELEMENTS.EARTH, child: ELEMENTS.WATER },
  [ELEMENTS.WATER]: { parent: ELEMENTS.METAL, child: ELEMENTS.WOOD }
};

// Cycle order for flow tracing
const CYCLE_ORDER = [
  ELEMENTS.WOOD,
  ELEMENTS.FIRE,
  ELEMENTS.EARTH,
  ELEMENTS.METAL,
  ELEMENTS.WATER
];

// Canon 8.0 Rev 2: Simple visible count (stems + branches, no weights)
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
 * Get parent element in generating cycle
 */
function getParent(element: string): string {
  return GENERATING_CYCLE[element as keyof typeof GENERATING_CYCLE].parent;
}

/**
 * Get child element in generating cycle
 */
function getChild(element: string): string {
  return GENERATING_CYCLE[element as keyof typeof GENERATING_CYCLE].child;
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
 * Canon 8.0 Revision 2: Ability Band Model
 */
export function determineECMType(chart: ECMChart): ECMTypeResult {
  // Validate input
  if (!chart || !chart.stems || !chart.branches) {
    return {
      success: false,
      error: 'Invalid chart data: missing stems or branches'
    };
  }
  
  if (chart.stems.length !== 4 || chart.branches.length !== 4) {
    return {
      success: false,
      error: 'Invalid chart data: must have exactly 4 stems and 4 branches'
    };
  }
  
  // STEP 1: Compute v(E) for all five elements
  // v(E) = visible count (stems + branches)
  const visibleCounts: Record<string, number> = {};
  
  for (const element of Object.values(ELEMENTS)) {
    visibleCounts[element] = calculateVisibleCount(element, chart);
  }
  
  // STEP 2: Determine eligibility & compute Ability Bands
  // Eligible if: v(E) ≥ 1, vP(E) ≥ 1, vC(E) ≥ 1
  const abilityBands: Record<string, {
    vE: number;
    vP: number;
    vC: number;
    abilityBand: number;
    deltaL: number;
    deltaR: number;
    isEligible: boolean;
  }> = {};
  
  const candidateSet: string[] = [];
  
  for (const element of Object.values(ELEMENTS)) {
    const vE = visibleCounts[element];
    const parentElement = getParent(element);
    const childElement = getChild(element);
    const vP = visibleCounts[parentElement];
    const vC = visibleCounts[childElement];
    
    // Bilateral presence check
    const isEligible = vE >= 1 && vP >= 1 && vC >= 1;
    
    // Ability Band = vP + vE + vC
    const abilityBand = vP + vE + vC;
    
    // Diagnostic gaps (not used as penalties)
    const deltaL = vP - vE;  // Left gap
    const deltaR = vE - vC;  // Right gap
    
    abilityBands[element] = {
      vE,
      vP,
      vC,
      abilityBand,
      deltaL,
      deltaR,
      isEligible
    };
    
    if (isEligible) {
      candidateSet.push(element);
    }
  }
  
  // Check if we have any eligible elements
  if (candidateSet.length === 0) {
    return {
      success: false,
      error: 'No eligible elements found with bilateral presence (v(E) ≥ 1, vP(E) ≥ 1, vC(E) ≥ 1)'
    };
  }
  
  // STEP 3: Select element with maximum AbilityBand
  // Sort by AbilityBand (descending), then by v(E) (descending), then by symmetry
  const sortedCandidates = [...candidateSet].sort((a, b) => {
    const bandA = abilityBands[a].abilityBand;
    const bandB = abilityBands[b].abilityBand;
    
    // Primary: Highest AbilityBand
    if (bandA !== bandB) {
      return bandB - bandA;
    }
    
    // Tie-break 1: Higher v(E)
    const vA = abilityBands[a].vE;
    const vB = abilityBands[b].vE;
    
    if (vA !== vB) {
      return vB - vA;
    }
    
    // Tie-break 2: Smaller |ΔL| + |ΔR| (more symmetric)
    const symmetryA = Math.abs(abilityBands[a].deltaL) + Math.abs(abilityBands[a].deltaR);
    const symmetryB = Math.abs(abilityBands[b].deltaL) + Math.abs(abilityBands[b].deltaR);
    
    if (symmetryA !== symmetryB) {
      return symmetryA - symmetryB;
    }
    
    // Tie-break 3: Deterministic order (Wood > Fire > Earth > Metal > Water)
    const orderMap: Record<string, number> = {
      [ELEMENTS.WOOD]: 0,
      [ELEMENTS.FIRE]: 1,
      [ELEMENTS.EARTH]: 2,
      [ELEMENTS.METAL]: 3,
      [ELEMENTS.WATER]: 4
    };
    
    return orderMap[a] - orderMap[b];
  });
  
  // STEP 4: Apply Fire Exclusion
  let dominantElement = sortedCandidates[0];
  
  if (dominantElement === ELEMENTS.FIRE) {
    // Remove Fire and select next highest
    const nonFireCandidates = sortedCandidates.filter(e => e !== ELEMENTS.FIRE);
    
    if (nonFireCandidates.length === 0) {
      return {
        success: false,
        error: 'No valid base element found: only Fire is eligible'
      };
    }
    
    dominantElement = nonFireCandidates[0];
  }
  
  if (!dominantElement) {
    return {
      success: false,
      error: 'Unable to determine dominant element from chart'
    };
  }
  
  // STEP 5: Determine polarity
  const polarity = determinePolarity(dominantElement, chart);
  
  // STEP 6: Map to ECM type
  const ecmType = mapToECMType(dominantElement, polarity);
  
  if (!ecmType) {
    return {
      success: false,
      error: `Unable to map ${dominantElement} + ${polarity} to ECM type`
    };
  }
  
  // STEP 7: Return complete analysis
  return {
    success: true,
    type: ecmType,
    baseElement: dominantElement,
    polarity: polarity,
    analysis: {
      visibleCounts: visibleCounts,
      candidates: candidateSet,
      abilityBands: abilityBands,
      selectedElement: {
        element: dominantElement,
        abilityBand: abilityBands[dominantElement].abilityBand,
        visibleCount: visibleCounts[dominantElement]
      }
    }
  };
}

export default determineECMType;
