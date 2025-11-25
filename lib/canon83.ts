/**
 * CANON 8.3 - UNIFIED DOMINANT + POLARITY ENGINE
 * 
 * This is the frozen Canon 8.3 implementation with:
 * 1. Dominant element logic (Cases A, B, C)
 * 2. Unified Polarity Chart integration
 * 3. NO modifications - exact specification
 */

// ============================================================================
// TYPES
// ============================================================================

export type Element = "wood" | "fire" | "earth" | "metal" | "water";

export type CanonCase = "A" | "B" | "C";  // A = no overdemanding child, B = overdemanding, C = all equal

export type Constitution =
  | "Gastrotonia"
  | "Pancreotonia"
  | "Pulmonotonia"
  | "Colonotonia"
  | "Hepatonia"
  | "Cholecystonia"
  | "Renotonia"
  | "Vesicotonia";

export interface ElementCounts {
  wood: number;
  fire: number;
  earth: number;
  metal: number;
  water: number;
}

export interface Canon83DominantResult {
  dominantElement: Element;
  calculationCase: CanonCase;
  startChild: Element | null; // first overdemanding child in case B, else null
  excess: number | null;      // child - parent in case B, else null
}

export interface BaZiPillars {
  // visible stems and branches only (no hidden stems)
  timeStem: string;
  timeBranch: string;
  dayStem: string;
  dayBranch: string;
  monthStem: string;
  monthBranch: string;
  yearStem: string;
  yearBranch: string;
}

export type Polarity = "yin" | "yang";

export interface PolarityResult {
  polarity: Polarity;          // yin or yang
  constitution: Constitution;  // Gastrotonia, Pancreotonia, etc.
  breath: "inhalation" | "exhalation";
}

interface PolarityContext {
  dominantElement: Element;
  pillars: BaZiPillars;
  counts: ElementCounts; // to detect Wood/Water/Metal presence, etc.
}

// ============================================================================
// CANON 8.3 DOMINANT ELEMENT ENGINE (FROZEN)
// ============================================================================

const cycle: Element[] = ["wood", "fire", "earth", "metal", "water"];

function nextElement(e: Element): Element {
  return cycle[(cycle.indexOf(e) + 1) % cycle.length];
}

function prevElement(e: Element): Element {
  return cycle[(cycle.indexOf(e) + cycle.length - 1) % cycle.length];
}

/**
 * Canon 8.3 dominant element logic (frozen).
 * - Counts must already be computed from visible stems + branches only.
 * - Does NOT handle polarity or ECM type; only the dominant element.
 */
export function canon83Dominant(
  counts: ElementCounts,
  dayMaster: Element
): Canon83DominantResult {
  const { wood, fire, earth, metal, water } = counts;

  // ---- CASE C: All elements equal ----
  const allEqual =
    wood === fire &&
    fire === earth &&
    earth === metal &&
    metal === water;

  if (allEqual) {
    return {
      dominantElement: dayMaster,
      calculationCase: "C",
      startChild: null,
      excess: null,
    };
  }

  // Helper to check overdemanding child
  const isOverdemandingChild = (child: Element): boolean => {
    const parent = prevElement(child);
    return counts[child] > counts[parent];
  };

  // ---- CASE B: First overdemanding child exists ----
  let startChild: Element | null = null;

  for (const e of cycle) {
    if (isOverdemandingChild(e)) {
      startChild = e;
      break; // first one only
    }
  }

  if (startChild !== null) {
    const parent = prevElement(startChild);
    const excess = counts[startChild] - counts[parent];

    // 4 downstream elements after startChild
    const downstream: Element[] = [];
    let current = startChild;
    for (let i = 0; i < 4; i++) {
      current = nextElement(current);
      downstream.push(current);
    }

    // strongest downstream receptor = highest ORIGINAL count
    let maxVal = -Infinity;
    for (const e of downstream) {
      if (counts[e] > maxVal) {
        maxVal = counts[e];
      }
    }

    let candidates = downstream.filter(e => counts[e] === maxVal);

    // Fire exclusion in tie
    if (candidates.includes("fire") && candidates.length > 1) {
      candidates = candidates.filter(e => e !== "fire");
    }

    const dominantElement = candidates[0];

    return {
      dominantElement,
      calculationCase: "B",
      startChild,
      excess,
    };
  }

  // ---- CASE A: No overdemanding child anywhere ----
  // Overfeeding parent: parent_count > child_count
  const overfeedingParents: Element[] = [];

  for (const e of cycle) {
    const child = nextElement(e);
    if (counts[e] > counts[child]) {
      overfeedingParents.push(e);
    }
  }

  // Choose overfeeding parent with highest count
  let dominantElement: Element;

  if (overfeedingParents.length > 0) {
    let best = overfeedingParents[0];
    for (const e of overfeedingParents) {
      if (counts[e] > counts[best]) {
        best = e;
      }
    }
    dominantElement = best;
  } else {
    // Edge case: no overdemanding and no overfeeding parents:
    // pick the element with highest count overall.
    let best: Element = "wood";
    for (const e of cycle) {
      if (counts[e] > counts[best]) {
        best = e;
      }
    }
    dominantElement = best;
  }

  return {
    dominantElement,
    calculationCase: "A",
    startChild: null,
    excess: null,
  };
}

// ============================================================================
// POLARITY HELPERS
// ============================================================================

function hasStem(pillars: BaZiPillars, targets: string[]): boolean {
  const stems = [pillars.timeStem, pillars.dayStem, pillars.monthStem, pillars.yearStem];
  return stems.some(s => targets.includes(s));
}

function hasBranch(pillars: BaZiPillars, targets: string[]): boolean {
  const branches = [pillars.timeBranch, pillars.dayBranch, pillars.monthBranch, pillars.yearBranch];
  return branches.some(b => targets.includes(b));
}

// ============================================================================
// EARTH POLARITY
// ============================================================================

/**
 * Earth needs Wood to express Yang.
 * If Wood is missing → Pancreotonia 100%.
 */
function determineEarthPolarity(ctx: PolarityContext): PolarityResult {
  const { pillars, counts } = ctx;
  const hasWood = counts.wood > 0;

  // Earth Rule: Wood must be present for Earth to be Yang (Gastrotonia).
  // Without Wood → Pancreotonia 100%.
  if (!hasWood) {
    return {
      polarity: "yin",
      constitution: "Pancreotonia",
      breath: "inhalation",
    };
  }

  // Key Yin signals: 己, 辰/丑/未
  const yinStem = hasStem(pillars, ["己"]);
  const yinBranches = hasBranch(pillars, ["辰", "丑", "未"]);

  // Key Yang signals: 戊, 辰/戌
  const yangStem = hasStem(pillars, ["戊"]);
  const yangBranches = hasBranch(pillars, ["辰", "戌"]);

  // Developer note:
  // - If Yin signals predominate → Pancreotonia (Yin Earth).
  // - If Yang signals predominate → Gastrotonia (Yang Earth).
  // - Fire strong + Wood present supports Gastrotonia.
  // Implementation should follow Canon 7.7 Kuon polarity model precisely.

  if (yangStem || yangBranches) {
    return {
      polarity: "yang",
      constitution: "Gastrotonia",
      breath: "exhalation",
    };
  }

  if (yinStem || yinBranches) {
    return {
      polarity: "yin",
      constitution: "Pancreotonia",
      breath: "inhalation",
    };
  }

  // Default with Wood present but ambiguous signals:
  // The Canon table would be consulted here; for now, default to Yin Earth.
  return {
    polarity: "yin",
    constitution: "Pancreotonia",
    breath: "inhalation",
  };
}

// ============================================================================
// METAL POLARITY
// ============================================================================

/**
 * Metal needs Earth to stabilize Yin.
 * Metal needs Water to activate Yang.
 */
function determineMetalPolarity(ctx: PolarityContext): PolarityResult {
  const { pillars, counts } = ctx;
  const hasWater = counts.water > 0;
  const hasEarth = counts.earth > 0;

  const yinStem = hasStem(pillars, ["辛"]);
  const yinBranch = hasBranch(pillars, ["酉"]);
  const yangStem = hasStem(pillars, ["庚"]);
  const yangBranch = hasBranch(pillars, ["申"]);

  // Pulmonotonia (Yin Metal): 辛, 酉, Water weak, Metal visible but not rooted.
  // Colonotonia (Yang Metal): 庚, 申, Water present, Fire weak.

  // If Yang signals present and Water present → Colonotonia.
  if ((yangStem || yangBranch) && hasWater) {
    return {
      polarity: "yang",
      constitution: "Colonotonia",
      breath: "exhalation",
    };
  }

  // If Yin signals dominate or Water is weak → Pulmonotonia.
  if (yinStem || yinBranch || !hasWater) {
    return {
      polarity: "yin",
      constitution: "Pulmonotonia",
      breath: "inhalation",
    };
  }

  // If Metal is not rooted (no Earth) → defaults to Yin (Pulmonotonia)
  if (!hasEarth) {
    return {
      polarity: "yin",
      constitution: "Pulmonotonia",
      breath: "inhalation",
    };
  }

  // Default: Yin Metal
  return {
    polarity: "yin",
    constitution: "Pulmonotonia",
    breath: "inhalation",
  };
}

// ============================================================================
// WOOD POLARITY
// ============================================================================

/**
 * Water → Yin Wood
 * Fire → Yang Wood
 */
function determineWoodPolarity(ctx: PolarityContext): PolarityResult {
  const { pillars, counts } = ctx;
  const hasWater = counts.water > 0;
  const hasFire = counts.fire > 0;

  const yinStem = hasStem(pillars, ["乙"]);
  const yinBranch = hasBranch(pillars, ["卯"]);
  const yangStem = hasStem(pillars, ["甲"]);
  const yangBranch = hasBranch(pillars, ["寅"]);

  // Hepatonia (Yin Wood): 乙, 卯, Water strong.
  // Cholecystonia (Yang Wood): 甲, 寅, Fire present.

  if ((yangStem || yangBranch) && hasFire) {
    return {
      polarity: "yang",
      constitution: "Cholecystonia",
      breath: "exhalation",
    };
  }

  if ((yinStem || yinBranch) && hasWater) {
    return {
      polarity: "yin",
      constitution: "Hepatonia",
      breath: "inhalation",
    };
  }

  // If Water overwhelms or Fire missing → stays Yin (Hepatonia).
  if (hasWater && !hasFire) {
    return {
      polarity: "yin",
      constitution: "Hepatonia",
      breath: "inhalation",
    };
  }

  // Default: Yin Wood
  return {
    polarity: "yin",
    constitution: "Hepatonia",
    breath: "inhalation",
  };
}

// ============================================================================
// WATER POLARITY
// ============================================================================

/**
 * Metal → Yin Water (Renotonia)
 * Wood → Yang Water (Vesicotonia)
 */
function determineWaterPolarity(ctx: PolarityContext): PolarityResult {
  const { pillars, counts } = ctx;
  const hasMetal = counts.metal > 0;
  const hasWood = counts.wood > 0;

  const yinStem = hasStem(pillars, ["癸"]);
  const yinBranch = hasBranch(pillars, ["亥"]);
  const yangStem = hasStem(pillars, ["壬"]);
  const yangBranch = hasBranch(pillars, ["子"]);

  // Renotonia (Yin Water): 癸, 亥, Metal support.
  // Vesicotonia (Yang Water): 壬, 子, Wood present.

  if ((yangStem || yangBranch) && hasWood) {
    return {
      polarity: "yang",
      constitution: "Vesicotonia",
      breath: "exhalation",
    };
  }

  if ((yinStem || yinBranch) && hasMetal) {
    return {
      polarity: "yin",
      constitution: "Renotonia",
      breath: "inhalation",
    };
  }

  // If Metal missing → often collapses into Yin (Renotonia).
  if (!hasMetal) {
    return {
      polarity: "yin",
      constitution: "Renotonia",
      breath: "inhalation",
    };
  }

  // Default: Yin Water
  return {
    polarity: "yin",
    constitution: "Renotonia",
    breath: "inhalation",
  };
}

// ============================================================================
// TOP-LEVEL CONSTITUTION DETERMINER
// ============================================================================

/**
 * Determines constitution by combining:
 * 1. Dominant element from Canon 8.3
 * 2. Polarity from Unified Polarity Chart
 */
export function determineConstitution(
  dominant: Canon83DominantResult,
  pillars: BaZiPillars,
  counts: ElementCounts
): PolarityResult {
  const ctx: PolarityContext = {
    dominantElement: dominant.dominantElement,
    pillars,
    counts,
  };

  switch (dominant.dominantElement) {
    case "earth":
      return determineEarthPolarity(ctx);
    case "metal":
      return determineMetalPolarity(ctx);
    case "wood":
      return determineWoodPolarity(ctx);
    case "water":
      return determineWaterPolarity(ctx);
    case "fire":
      throw new Error("Fire never forms its own constitution in Canon 8.3 r3.");
  }
}
