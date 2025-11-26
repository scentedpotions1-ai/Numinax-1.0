/**
 * ECM Lookup Table Module
 * Pure lookup - no calculations, no reasoning
 * All classical logic pre-baked into DayPillar_DominantElement_v5.csv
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

export interface ECMLookupEntry {
  stemPolarity: string;
  stemElement: string;
  stemChar: string;
  branchPolarity: string;
  branchElement: string;
  branchChar: string;
  mainHiddenStem: string;
  mainHiddenElement: string;
  dominantElement: string;
  dominanceMode: string;
  basePolarity: string;
  finalPolarity: string;
  ecmType: ECMType;
}

export interface ECMLookupResult {
  ecmType: ECMType;
  dominantElement: string;
  dominanceMode: string;
  basePolarity: string;
  finalPolarity: string;
  mainHiddenStem: string;
  mainHiddenElement: string;
}

// Hardcoded lookup table - 120 Day Pillar combinations
// Source: DayPillar_DominantElement_v5.csv
const LOOKUP_TABLE: ECMLookupEntry[] = [
  // Yang Wood (甲)
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yang', stemElement: 'Wood', stemChar: '甲', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },
  
  // Yin Wood (乙) - 12 entries
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Wood', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Hepatonia' },
  { stemPolarity: 'Yin', stemElement: 'Wood', stemChar: '乙', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },

  // Yang Fire (丙) - 12 entries
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Water Fire', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Earth Fire', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Fire', stemChar: '丙', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },

  // Yin Fire (丁) - 12 entries  
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Wood', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Cholecystonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Water Fire', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Earth Fire', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Fire', stemChar: '丁', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Water Fire', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },

  // Yang Earth (戊) - 12 entries
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Water Fire', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Earth Fire', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Earth', stemChar: '戊', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },

  // Yin Earth (己) - 12 entries
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Water Fire', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Earth Fire', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Earth', stemChar: '己', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Earth', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },

  // Yang Metal (庚) - 12 entries
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Colonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Colonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yang', stemElement: 'Metal', stemChar: '庚', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },

  // Yin Metal (辛) - 12 entries
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Colonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Colonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Exhale/Hollow', ecmType: 'Gastrotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Earth', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pancreotonia' },
  { stemPolarity: 'Yin', stemElement: 'Metal', stemChar: '辛', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Metal', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },

  // Yang Water (壬) - 12 entries
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yang', stemElement: 'Water', stemChar: '壬', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },

  // Yin Water (癸) - 12 entries
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yang', branchElement: 'Water', branchChar: '子', mainHiddenStem: '癸', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '丑', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yang', branchElement: 'Wood', branchChar: '寅', mainHiddenStem: '甲', mainHiddenElement: 'Wood', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yin', branchElement: 'Wood', branchChar: '卯', mainHiddenStem: '乙', mainHiddenElement: 'Wood', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '辰', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yin', branchElement: 'Fire', branchChar: '巳', mainHiddenStem: '丙', mainHiddenElement: 'Fire', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yang', branchElement: 'Fire', branchChar: '午', mainHiddenStem: '丁', mainHiddenElement: 'Fire', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yin', branchElement: 'Earth', branchChar: '未', mainHiddenStem: '己', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Exhale/Hollow', ecmType: 'Vesicotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yang', branchElement: 'Metal', branchChar: '申', mainHiddenStem: '庚', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yin', branchElement: 'Metal', branchChar: '酉', mainHiddenStem: '辛', mainHiddenElement: 'Metal', dominantElement: 'Metal', dominanceMode: 'Mother-rooted', basePolarity: 'Exhale/Hollow', finalPolarity: 'Inhale/Dense', ecmType: 'Pulmonotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yang', branchElement: 'Earth', branchChar: '戌', mainHiddenStem: '戊', mainHiddenElement: 'Earth', dominantElement: 'Water', dominanceMode: 'Self-expressive/pressured', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
  { stemPolarity: 'Yin', stemElement: 'Water', stemChar: '癸', branchPolarity: 'Yin', branchElement: 'Water', branchChar: '亥', mainHiddenStem: '壬', mainHiddenElement: 'Water', dominantElement: 'Water', dominanceMode: 'Self-rooted', basePolarity: 'Inhale/Dense', finalPolarity: 'Inhale/Dense', ecmType: 'Renotonia' },
];

/**
 * Lookup ECM Type from Day Pillar
 * Pure lookup - no calculations
 * 
 * @param dayStemChar - Chinese character of Day Stem (e.g., '戊')
 * @param dayBranchChar - Chinese character of Day Branch (e.g., '寅')
 * @returns ECM lookup result with type and all classical analysis
 */
export function lookupECMType(
  dayStemChar: string,
  dayBranchChar: string
): ECMLookupResult | null {
  const entry = LOOKUP_TABLE.find(
    row => row.stemChar === dayStemChar && row.branchChar === dayBranchChar
  );

  if (!entry) {
    console.error(`❌ No ECM lookup entry found for ${dayStemChar}${dayBranchChar}`);
    return null;
  }

  console.log(`✅ ECM Lookup: ${dayStemChar}${dayBranchChar} → ${entry.ecmType}`);
  console.log(`   Dominant: ${entry.dominantElement} (${entry.dominanceMode})`);
  console.log(`   Polarity: ${entry.basePolarity} → ${entry.finalPolarity}`);
  console.log(`   Hidden Stem: ${entry.mainHiddenStem} (${entry.mainHiddenElement})`);

  return {
    ecmType: entry.ecmType,
    dominantElement: entry.dominantElement,
    dominanceMode: entry.dominanceMode,
    basePolarity: entry.basePolarity,
    finalPolarity: entry.finalPolarity,
    mainHiddenStem: entry.mainHiddenStem,
    mainHiddenElement: entry.mainHiddenElement
  };
}
