/**
 * Constitutional Overview Types
 * 
 * Types for the Subject Dashboard Constitutional Overview
 * This data structure powers the "panoramic summary" view
 */

export interface ConstitutionalSnapshot {
  /** The core strength the user was born with */
  coreStrength: string
  /** What the system naturally excels at */
  naturalExcellence: string
  /** Areas that work differently and need protection */
  sensitiveSystems: string
  /** The key insight about balance */
  balanceInsight: string
}

export interface SystemTendency {
  /** How stress is processed */
  stressProcessing: string
  /** How food affects the system */
  foodResponse: string
  /** How the body recovers best */
  recoveryMethod: string
  /** What overdoing leads to */
  overdoingConsequence: string
  /** What supports balance */
  balanceSupport: string
}

export interface StrengthItem {
  /** The strength as a capacity */
  capacity: string
  /** Brief description */
  description?: string
}

export interface SensitivityItem {
  /** The sensitivity as a need */
  need: string
  /** Brief description */
  description?: string
}

export interface DailyLifeImpact {
  domain: 'energy' | 'food' | 'stress' | 'focus' | 'relationships'
  label: string
  description: string
}

export interface ConstitutionalOverview {
  /** User's ECM type */
  ecmType: string
  /** The dominant element */
  dominantElement: string
  /** The mode (self-rooted, mother-rooted, etc.) */
  mode: string
  /** The organ family */
  organFamily: string
  /** Snapshot summary */
  snapshot: ConstitutionalSnapshot
  /** System tendencies */
  tendencies: SystemTendency
  /** Primary strengths */
  strengths: StrengthItem[]
  /** Sensitive systems */
  sensitivities: SensitivityItem[]
  /** Daily life impacts */
  dailyLifeImpacts: DailyLifeImpact[]
}

export interface ExplorationSection {
  id: string
  label: string
  href: string
  description?: string
}

export const EXPLORATION_SECTIONS: ExplorationSection[] = [
  {
    id: 'food',
    label: 'Food & digestion',
    href: '/dashboard/diet',
    description: 'How your constitution processes nourishment'
  },
  {
    id: 'movement',
    label: 'Movement & posture',
    href: '/dashboard/exercise',
    description: 'What builds resilience vs. depletes'
  },
  {
    id: 'mental',
    label: 'Mental & emotional patterns',
    href: '/dashboard/emotional',
    description: 'Your inner landscape and tendencies'
  },
  {
    id: 'sensory',
    label: 'Sensory regulation',
    href: '/dashboard/aromatherapy',
    description: 'How your nervous system responds'
  },
  {
    id: 'monthly',
    label: 'Monthly insight',
    href: '/dashboard/chronobiology',
    description: 'Rhythms and seasonal guidance'
  }
]
