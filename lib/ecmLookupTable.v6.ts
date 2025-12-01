/**
 * ECM Lookup Table Module v6
 * 
 * ⚠️ AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
 * Generated from: Constitution_Profile_v6.csv
 * To update: Run 'npm run generate:ecm-table'
 * 
 * Pure lookup - no calculations, no reasoning
 * All classical logic pre-baked into CSV + JSON profiles
 * 
 * ARCHITECTURE:
 * - 120 Day Pillar combinations (10 stems × 12 branches)
 * - Each combination maps to an ECM Type + Mode
 * - Each combination has a corresponding JSON file with full profile
 * - JSON files contain 6 modes: self_rooted, mother_rooted, wood_pressured, 
 *   fire_pressured, water_pressured, metal_pressured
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

export type ModeType =
  | 'self_rooted'
  | 'mother_rooted'
  | 'wood_pressured'
  | 'fire_pressured'
  | 'water_pressured'
  | 'metal_pressured';

export type OrganFamily = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type ElementRoot = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type FireSubtype = 'Water Fire' | 'Earth Fire' | '';

/**
 * Complete ECM Lookup Entry with v6 fields
 */
export interface ECMLookupEntry {
  // Basic Day Pillar Info
  stemPolarity: string;
  stemElement: string;
  stemChar: string;
  branchPolarity: string;
  branchElement: string;
  branchChar: string;
  
  // Hidden Stem Analysis
  mainHiddenStem: string;
  mainHiddenElement: string;
  
  // Dominant Element Logic
  dominantElement: string;
  dominanceMode: string;
  
  // Polarity Analysis
  basePolarity: string;
  finalPolarity: string;
  
  // ECM Constitution
  ecmType: ECMType;
  
  // NEW v6 Fields
  organFamily: OrganFamily;
  elementRoot: ElementRoot;
  fireSubtype: FireSubtype;
  ecmMode: string; // Full mode descriptor (e.g., "Self-rooted Gastrotonia")
}

/**
 * Result returned from lookup
 */
export interface ECMLookupResult {
  // Core ECM Data
  ecmType: ECMType;
  dominantElement: string;
  dominanceMode: string;
  basePolarity: string;
  finalPolarity: string;
  mainHiddenStem: string;
  mainHiddenElement: string;
  
  // NEW v6 Fields
  organFamily: OrganFamily;
  elementRoot: ElementRoot;
  fireSubtype: FireSubtype;
  ecmMode: string;
  
  // Day Pillar Context
  dayStemChar: string;
  dayBranchChar: string;
  dayStemElement: string;
  dayBranchElement: string;
  
  // Profile JSON Path (for loading full profile)
  profileJsonPath: string;
}

/**
 * Mode Profile Structure (from JSON files like gastrotonia.json)
 */
export interface ModeProfile {
  id: string;
  ecm_type_id: string;
  mode_type_id: ModeType;
  tag: string;
  one_liner: string;
  summary_short: string;
  traits: {
    core: string[];
    digestive: string[];
    emotion_spirit: string[];
    behavior: string[];
  };
  description_long: string;
}

/**
 * Complete ECM Type Profile (full JSON structure)
 */
export interface ECMTypeProfile {
  ecm_type_id: string;
  modes: {
    self_rooted?: ModeProfile;
    mother_rooted?: ModeProfile;
    wood_pressured?: ModeProfile;
    fire_pressured?: ModeProfile;
    water_pressured?: ModeProfile;
    metal_pressured?: ModeProfile;
  };
}

/**
 * Lookup ECM Constitution from Day Pillar
 * Pure lookup - no calculations
 * 
 * @param dayStemChar - Chinese character of Day Stem (e.g., '戊')
 * @param dayBranchChar - Chinese character of Day Branch (e.g., '寅')
 * @returns Complete ECM lookup result with v6 fields
 */
export function lookupECMType(
  dayStemChar: string,
  dayBranchChar: string
): ECMLookupResult | null {
  // This will be auto-generated from Constitution_Profile_v6.csv
  // For now, returning null as placeholder
  console.log(`🔍 ECM Lookup v6: ${dayStemChar}${dayBranchChar}`);
  return null;
}

/**
 * Get the profile JSON file path for a given Day Pillar
 * 
 * @param dayStemChar - Chinese character of Day Stem
 * @param dayBranchChar - Chinese character of Day Branch
 * @returns Path to the JSON profile file
 */
export function getProfilePath(dayStemChar: string, dayBranchChar: string): string {
  // Format: /profiles/{stem_char}_{branch_char}.json
  // Example: /profiles/戊_寅.json
  return `/profiles/${dayStemChar}_${dayBranchChar}.json`;
}

/**
 * Load the full ECM profile for a given Day Pillar
 * 
 * @param dayStemChar - Chinese character of Day Stem
 * @param dayBranchChar - Chinese character of Day Branch
 * @returns Promise with the complete ECM Type Profile
 */
export async function loadECMProfile(
  dayStemChar: string,
  dayBranchChar: string
): Promise<ECMTypeProfile | null> {
  try {
    const path = getProfilePath(dayStemChar, dayBranchChar);
    const response = await fetch(path);
    
    if (!response.ok) {
      console.error(`❌ Failed to load profile: ${path}`);
      return null;
    }
    
    const profile: ECMTypeProfile = await response.json();
    console.log(`✅ Loaded ECM profile: ${profile.ecm_type_id}`);
    
    return profile;
  } catch (error) {
    console.error(`❌ Error loading ECM profile for ${dayStemChar}${dayBranchChar}:`, error);
    return null;
  }
}

/**
 * Get a specific mode from the ECM profile
 * 
 * @param profile - The complete ECM Type Profile
 * @param modeType - The mode to extract (e.g., 'self_rooted')
 * @returns The specific mode profile or null if not found
 */
export function getMode(profile: ECMTypeProfile, modeType: ModeType): ModeProfile | null {
  return profile.modes[modeType] || null;
}

/**
 * Helper to determine which mode to use based on dominance pattern
 * 
 * @param dominanceMode - The dominance mode from lookup (e.g., "Self-rooted", "Mother-rooted")
 * @param dominantElement - The dominant element (for pressure detection)
 * @returns The corresponding ModeType
 */
export function determineModeType(dominanceMode: string, dominantElement: string): ModeType {
  const mode = dominanceMode.toLowerCase();
  
  if (mode.includes('self-rooted')) {
    return 'self_rooted';
  }
  
  if (mode.includes('mother-rooted')) {
    return 'mother_rooted';
  }
  
  if (mode.includes('self-expressive') || mode.includes('pressured')) {
    // Determine which element is applying pressure
    const element = dominantElement.toLowerCase();
    
    if (element.includes('wood')) return 'wood_pressured';
    if (element.includes('fire')) return 'fire_pressured';
    if (element.includes('water')) return 'water_pressured';
    if (element.includes('metal')) return 'metal_pressured';
    
    // Default to self-expressive if unclear
    return 'self_rooted';
  }
  
  // Fallback
  return 'self_rooted';
}
