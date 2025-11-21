/**
 * ECM TYPE MODULE - Canon 7.9 (FINAL CORRECTED VERSION)
 * Determines core organ constitution using generating cycle flow analysis
 * 
 * Key Algorithm:
 * 1. Calculate root strengths: Branch(2) : Stem(1)
 * 2. Trace flow through complete generating cycle
 * 3. Track what each element receives and what it can provide
 * 4. Excess from parent continues forward through zeros to next viable element
 * 5. Select most stable: bilateral support + best balance (lowest imbalance)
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
    roots: Record<string, number>;
    candidates: string[];
    stabilityAnalysis: Record<string, {
      hasBilateralSupport: boolean;
      childIsOverDemanding: boolean;
      isStable: boolean;
      selfStrength: number;
      receivesFromParent: number;
      providesToChild: number;
      childStrength: number;
      imbalance: number;
    }>;
    selectedElement: {
      element: string;
      strength: number;
      isStable: boolean;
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

// Root strength weights
export const ROOT_WEIGHTS = {
  BRANCH_PRIMARY: 2,
  VISIBLE_STEM: 1
};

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
 * Calculate root strength for an element
 */
function calculateRootStrength(element: string, chart: ECMChart): number {
  let strength = 0;
  
  const branchCount = chart.branches.filter(b => extractElement(b.element) === element).length;
  strength += branchCount * ROOT_WEIGHTS.BRANCH_PRIMARY;
  
  const stemCount = chart.stems.filter(s => extractElement(s.element) === element).length;
  strength += stemCount * ROOT_WEIGHTS.VISIBLE_STEM;
  
  return strength;
}

/**
 * Check if element has ANY visible root
 */
function hasVisibleRoot(element: string, chart: ECMChart): boolean {
  const hasBranch = chart.branches.some(b => extractElement(b.element) === element);
  const hasStem = chart.stems.some(s => extractElement(s.element) === element);
  return hasBranch || hasStem;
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
  
  // Step 1: Calculate root strength for ALL 5 elements
  const roots: Record<string, number> = {};
  const candidates: string[] = [];
  
  for (const element of Object.values(ELEMENTS)) {
    const strength = calculateRootStrength(element, chart);
    roots[element] = strength;
    
    if (hasVisibleRoot(element, chart)) {
      candidates.push(element);
    }
  }
  
  if (candidates.length === 0) {
    return {
      success: false,
      error: 'No eligible elements with visible roots found'
    };
  }
  
  // Step 2: Trace flow through the generating cycle (ONE PASS)
  // Key rules:
  // 1. Start with Wood's root strength
  // 2. Flow passes through zero elements unchanged
  // 3. If child demands more than parent provides: parent is UNSTABLE (not eligible)
  // 4. Excess (what child doesn't take) continues forward in cycle
  
  const flowAnalysis: Record<string, {
    receives: number;
    provides: number;
    isStable: boolean;
  }> = {};
  
  // Initialize all elements
  for (const element of Object.values(ELEMENTS)) {
    flowAnalysis[element] = {
      receives: 0,
      provides: 0,
      isStable: true  // Start as stable, mark unstable if child over-demands
    };
  }
  
  // Start: Wood begins the cycle with its own root strength
  let currentFlow = roots[ELEMENTS.WOOD];
  
  // Single pass through cycle: Wood → Fire → Earth → Metal → Water → (back to Wood)
  for (let i = 0; i < CYCLE_ORDER.length; i++) {
    const parentElement = CYCLE_ORDER[i];
    const childElement = getChild(parentElement);
    const childNeeds = roots[childElement];
    
    // What parent can provide (what's currently flowing)
    const parentProvides = currentFlow;
    
    // Store what parent receives and provides
    flowAnalysis[parentElement].receives = currentFlow;
    flowAnalysis[parentElement].provides = currentFlow;
    
    // If child is 0, flow passes through unchanged
    if (childNeeds === 0) {
      // Flow continues unchanged through zero element
      continue;
    }
    
    // Child takes minimum of what it needs and what parent provides
    const childTakes = Math.min(childNeeds, parentProvides);
    
    // Check if child is over-demanding (asks for more than parent can give)
    const childOverDemanding = childNeeds > parentProvides;
    
    // If child over-demands, parent is UNSTABLE and not eligible
    if (childOverDemanding) {
      flowAnalysis[parentElement].isStable = false;
    }
    
    // Excess continues forward: what parent provides minus what child takes
    const excess = parentProvides - childTakes;
    
    // Current flow = what child takes + excess that continues forward
    currentFlow = childTakes + excess;
  }
  
  // Step 3: Analyze stability and bilateral support for ALL elements
  const stabilityAnalysis: Record<string, {
    hasBilateralSupport: boolean;
    childIsOverDemanding: boolean;
    isStable: boolean;
    selfStrength: number;
    receivesFromParent: number;
    providesToChild: number;
    childStrength: number;
    imbalance: number;
  }> = {};
  
  for (const element of Object.values(ELEMENTS)) {
    const selfStrength = roots[element];
    const parentElement = getParent(element);
    const childElement = getChild(element);
    const childStrength = roots[childElement];
    
    // What element receives and provides from flow analysis
    const receivesFromParent = flowAnalysis[element]?.receives || 0;
    const providesToChild = flowAnalysis[element]?.provides || 0;
    
    // Bilateral support: receives > 0 AND child exists (> 0)
    const hasBilateralSupport = receivesFromParent > 0 && childStrength > 0;
    
    // Child is over-demanding if child needs more than element can provide
    const childIsOverDemanding = childStrength > providesToChild;
    
    // Imbalance: how far from perfect balance
    const imbalance = Math.abs(providesToChild - childStrength);
    
    // Stable: from flow analysis (set during cycle trace)
    const isStable = flowAnalysis[element]?.isStable || false;
    
    stabilityAnalysis[element] = {
      hasBilateralSupport,
      childIsOverDemanding,
      isStable,
      selfStrength,
      receivesFromParent,
      providesToChild,
      childStrength,
      imbalance
    };
  }
  
  // Step 4: Select base element (excluding Fire)
  // Criteria: 1) Truly stable (bilateral + not over-demanding)
  //          2) Lowest imbalance
  //          3) Highest root strength
  
  const nonFireElements = Object.values(ELEMENTS).filter(e => e !== ELEMENTS.FIRE);
  
  const trueStable = nonFireElements.filter(e => stabilityAnalysis[e]?.isStable);
  
  let baseElement: string;
  
  if (trueStable.length > 0) {
    // Sort by lowest imbalance, then highest root strength
    trueStable.sort((a, b) => {
      const imbalanceA = stabilityAnalysis[a].imbalance;
      const imbalanceB = stabilityAnalysis[b].imbalance;
      
      if (imbalanceA !== imbalanceB) {
        return imbalanceA - imbalanceB;
      }
      
      return roots[b] - roots[a];
    });
    
    baseElement = trueStable[0];
  } else {
    // Fallback: Choose element with bilateral support and lowest imbalance
    const withBilateral = nonFireElements.filter(e => 
      stabilityAnalysis[e]?.hasBilateralSupport
    );
    
    if (withBilateral.length > 0) {
      withBilateral.sort((a, b) => {
        const imbalanceA = stabilityAnalysis[a].imbalance;
        const imbalanceB = stabilityAnalysis[b].imbalance;
        
        if (imbalanceA !== imbalanceB) {
          return imbalanceA - imbalanceB;
        }
        
        return roots[b] - roots[a];
      });
      
      baseElement = withBilateral[0];
    } else {
      // Last resort: highest root strength
      const nonFireCandidates = candidates.filter(e => e !== ELEMENTS.FIRE);
      
      if (nonFireCandidates.length === 0) {
        return {
          success: false,
          error: 'No valid base element found: only Fire has visible roots'
        };
      }
      
      nonFireCandidates.sort((a, b) => roots[b] - roots[a]);
      baseElement = nonFireCandidates[0];
    }
  }
  
  if (!baseElement) {
    return {
      success: false,
      error: 'Unable to determine base element from chart'
    };
  }
  
  // Step 5: Determine polarity
  const polarity = determinePolarity(baseElement, chart);
  
  // Step 6: Map to ECM type
  const ecmType = mapToECMType(baseElement, polarity);
  
  if (!ecmType) {
    return {
      success: false,
      error: `Unable to map ${baseElement} + ${polarity} to ECM type`
    };
  }
  
  // Step 7: Return complete analysis
  return {
    success: true,
    type: ecmType,
    baseElement: baseElement,
    polarity: polarity,
    analysis: {
      roots: roots,
      candidates: candidates,
      stabilityAnalysis: stabilityAnalysis,
      selectedElement: {
        element: baseElement,
        strength: roots[baseElement],
        isStable: stabilityAnalysis[baseElement]?.isStable || false
      }
    }
  };
}

export default determineECMType;
