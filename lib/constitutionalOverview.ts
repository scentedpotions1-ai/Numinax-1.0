/**
 * Constitutional Overview Generator
 * 
 * Generates user-friendly constitutional overview content from ECM profile data.
 * This transforms technical ECM data into the warm, grounded language
 * specified for the Subject Dashboard.
 */

import {
  ConstitutionalOverview,
  ConstitutionalSnapshot,
  SystemTendency,
  StrengthItem,
  SensitivityItem,
  DailyLifeImpact
} from '@/lib/types/constitutional'
import { ECMHealthProfile, getHealthProfile } from '@/lib/ecmHealthProfiles'
import { ModeProfile, ECMTypeProfile } from '@/lib/ecmLookupTable.v6'

/**
 * Element to organ family mapping
 */
const ELEMENT_ORGAN_MAP: Record<string, { yang: string; yin: string }> = {
  Wood: { yang: 'gallbladder', yin: 'liver' },
  Fire: { yang: 'small intestine', yin: 'heart' },
  Earth: { yang: 'stomach', yin: 'spleen' },
  Metal: { yang: 'large intestine', yin: 'lungs' },
  Water: { yang: 'bladder', yin: 'kidneys' }
}

/**
 * Generate the constitutional snapshot paragraph
 * This is the most important writing - warm, personal, integrative
 */
function generateSnapshot(
  ecmType: string,
  element: string,
  polarity: string,
  profile: ECMHealthProfile,
  modeProfile?: ModeProfile
): ConstitutionalSnapshot {
  // Core strength based on element
  const coreStrengthMap: Record<string, string> = {
    Wood: 'growth, renewal, and decisive action',
    Fire: 'warmth, connection, and vibrant expression',
    Earth: 'stability, nourishment, and grounded presence',
    Metal: 'precision, clarity, and refined discernment',
    Water: 'depth, wisdom, and adaptive resilience'
  }

  // Natural excellence based on element + polarity
  const excellenceMap: Record<string, Record<string, string>> = {
    Wood: {
      Yang: 'processing change and initiating movement',
      Yin: 'adapting gracefully and finding creative solutions'
    },
    Fire: {
      Yang: 'energizing spaces and inspiring others',
      Yin: 'warming hearts and creating intimate connection'
    },
    Earth: {
      Yang: 'digesting experience and providing stability',
      Yin: 'nurturing others and building foundations'
    },
    Metal: {
      Yang: 'discerning what matters and letting go of what doesn\'t',
      Yin: 'receiving deeply and holding precious things'
    },
    Water: {
      Yang: 'flowing through obstacles and maintaining reserves',
      Yin: 'listening deeply and conserving vital energy'
    }
  }

  // Sensitive systems description based on vulnerabilities
  const vulnerabilities = profile.wellness?.vulnerabilities || []
  const sensitiveDescription = vulnerabilities.length > 0
    ? `your ${vulnerabilities[0].toLowerCase().replace(/issues?|problems?/gi, 'system').replace(/and.*$/, '').trim()}`
    : 'certain areas that respond quickly to how you live'

  return {
    coreStrength: coreStrengthMap[element] || 'balance and adaptation',
    naturalExcellence: excellenceMap[element]?.[polarity] || 'maintaining internal harmony',
    sensitiveSystems: sensitiveDescription,
    balanceInsight: 'When you understand this balance, choices become clearer and less exhausting.'
  }
}

/**
 * Generate system tendencies - observations, not traits
 */
function generateTendencies(
  element: string,
  polarity: string,
  profile: ECMHealthProfile,
  modeProfile?: ModeProfile
): SystemTendency {
  // Stress processing patterns by element
  const stressMap: Record<string, Record<string, string>> = {
    Wood: {
      Yang: 'outward through action and sometimes tension',
      Yin: 'inward, often manifesting as indecision or worry'
    },
    Fire: {
      Yang: 'upward, showing in restlessness or scattered energy',
      Yin: 'deeply, affecting your heart and sleep'
    },
    Earth: {
      Yang: 'through your stomach and appetite',
      Yin: 'by affecting your digestion and creating heaviness'
    },
    Metal: {
      Yang: 'through your breathing and skin',
      Yin: 'inward, sometimes affecting your chest and mood'
    },
    Water: {
      Yang: 'by pushing through when you should rest',
      Yin: 'deeply, sometimes draining your core reserves'
    }
  }

  // Food response patterns
  const foodMap: Record<string, Record<string, string>> = {
    Wood: {
      Yang: 'energy and tension levels',
      Yin: 'mood and mental clarity'
    },
    Fire: {
      Yang: 'warmth and excitement',
      Yin: 'emotional state and sleep'
    },
    Earth: {
      Yang: 'energy and comfort immediately',
      Yin: 'mood and sense of groundedness'
    },
    Metal: {
      Yang: 'breathing and elimination',
      Yin: 'skin and respiratory comfort'
    },
    Water: {
      Yang: 'fluid balance and energy',
      Yin: 'warmth and vitality'
    }
  }

  // Recovery methods
  const recoveryMap: Record<string, Record<string, string>> = {
    Wood: {
      Yang: 'vigorous movement and time outdoors',
      Yin: 'gentle stretching and peaceful environments'
    },
    Fire: {
      Yang: 'social connection and creative expression',
      Yin: 'quiet warmth and emotional safety'
    },
    Earth: {
      Yang: 'regular meals and comfortable routine',
      Yin: 'nurturing care and gentle rhythm'
    },
    Metal: {
      Yang: 'breathing practices and decluttering',
      Yin: 'rest, moisturizing foods, and quiet'
    },
    Water: {
      Yang: 'adequate rest and warm environments',
      Yin: 'deep rest and gentle warmth'
    }
  }

  // What overdoing leads to
  const overdoingMap: Record<string, Record<string, string>> = {
    Wood: {
      Yang: 'tension or anger leads to headaches and tight muscles',
      Yin: 'mental work leads to eye strain and exhaustion'
    },
    Fire: {
      Yang: 'excitement leads to burnout and restless sleep',
      Yin: 'emotional intensity leads to palpitations and anxiety'
    },
    Earth: {
      Yang: 'eating or worry leads to bloating and heaviness',
      Yin: 'caring for others leads to depleted digestion'
    },
    Metal: {
      Yang: 'control leads to constipation and rigid thinking',
      Yin: 'holding on leads to congestion and sadness'
    },
    Water: {
      Yang: 'activity leads to depleted reserves',
      Yin: 'stillness leads to stagnation and fear'
    }
  }

  // Balance support
  const balanceMap: Record<string, Record<string, string>> = {
    Wood: {
      Yang: 'your liver and muscles are given space to release',
      Yin: 'your nervous system finds safety and stillness'
    },
    Fire: {
      Yang: 'your heart finds moments of calm between excitement',
      Yin: 'your emotional needs are gently met'
    },
    Earth: {
      Yang: 'your stomach receives food on a reliable rhythm',
      Yin: 'you receive care as much as you give it'
    },
    Metal: {
      Yang: 'your lungs and skin can breathe freely',
      Yin: 'you allow yourself to grieve and let go'
    },
    Water: {
      Yang: 'your kidneys are protected from depletion',
      Yin: 'you feel safe enough to rest deeply'
    }
  }

  return {
    stressProcessing: stressMap[element]?.[polarity] || 'in your own unique way',
    foodResponse: foodMap[element]?.[polarity] || 'overall wellbeing',
    recoveryMethod: recoveryMap[element]?.[polarity] || 'rest and gentle care',
    overdoingConsequence: overdoingMap[element]?.[polarity] || 'fatigue and imbalance',
    balanceSupport: balanceMap[element]?.[polarity] || 'your core systems feel supported'
  }
}

/**
 * Generate strengths written as capacities
 */
function generateStrengths(
  element: string,
  profile: ECMHealthProfile,
  modeProfile?: ModeProfile
): StrengthItem[] {
  const baseStrengths = profile.wellness?.strengths || []
  
  // Transform to capacity language
  return baseStrengths.slice(0, 4).map(strength => ({
    capacity: transformToCapacity(strength),
    description: undefined
  }))
}

/**
 * Transform a trait into capacity language
 */
function transformToCapacity(trait: string): string {
  // Remove words like "strong", "good", "natural"
  let capacity = trait
    .replace(/^(strong|good|natural|high)\s+/i, '')
    .replace(/\s+(strength|ability|capacity)$/i, '')
  
  // Capitalize first letter
  capacity = capacity.charAt(0).toUpperCase() + capacity.slice(1)
  
  // Add capacity framing if needed
  if (!capacity.toLowerCase().includes('ability') && 
      !capacity.toLowerCase().includes('capacity') &&
      !capacity.toLowerCase().includes('resilience')) {
    // Transform common patterns
    if (capacity.toLowerCase().includes('immune')) {
      return 'Strong immunological resilience'
    }
    if (capacity.toLowerCase().includes('recovery')) {
      return 'Efficient restoration capacity'
    }
    if (capacity.toLowerCase().includes('energy')) {
      return 'Sustained vitality reserves'
    }
    if (capacity.toLowerCase().includes('digestive')) {
      return 'Robust digestive transformation'
    }
    if (capacity.toLowerCase().includes('circulation')) {
      return 'Efficient circulatory flow'
    }
  }
  
  return capacity
}

/**
 * Generate sensitivities written as needs
 */
function generateSensitivities(
  element: string,
  profile: ECMHealthProfile,
  modeProfile?: ModeProfile
): SensitivityItem[] {
  const vulnerabilities = profile.wellness?.vulnerabilities || []
  
  // Transform to needs language
  return vulnerabilities.slice(0, 4).map(vuln => ({
    need: transformToNeed(vuln),
    description: undefined
  }))
}

/**
 * Transform a vulnerability into need language
 */
function transformToNeed(vulnerability: string): string {
  // Common transformations
  const transforms: Record<string, string> = {
    'liver': 'Requires gentle detoxification support',
    'gallbladder': 'Benefits from bile flow support',
    'heart': 'Needs consistent emotional restoration',
    'cardiovascular': 'Requires cardiovascular care',
    'stomach': 'Needs regular, gentle nourishment',
    'digestive': 'Requires digestive rhythm protection',
    'spleen': 'Benefits from warming, easy-to-digest foods',
    'lung': 'Needs respiratory protection and moisture',
    'breathing': 'Requires breathing space and fresh air',
    'kidney': 'Needs rest and warmth conservation',
    'bladder': 'Requires fluid balance attention',
    'stress': 'Benefits from nervous system regulation',
    'tension': 'Requires regular tension release',
    'anxiety': 'Needs calming practices and safety',
    'sleep': 'Requires sleep rhythm protection',
    'skin': 'Benefits from moisture and protection',
    'eye': 'Needs visual rest and protection',
    'headache': 'Requires tension prevention',
    'blood pressure': 'Needs cardiovascular balance',
    'burnout': 'Requires paced activity and rest'
  }

  const lowerVuln = vulnerability.toLowerCase()
  
  for (const [key, value] of Object.entries(transforms)) {
    if (lowerVuln.includes(key)) {
      return value
    }
  }
  
  // Default transformation
  return `Responds quickly to lifestyle choices`
}

/**
 * Generate daily life impact descriptions
 */
function generateDailyLifeImpacts(
  element: string,
  polarity: string,
  profile: ECMHealthProfile
): DailyLifeImpact[] {
  const impacts: Record<string, Record<string, DailyLifeImpact[]>> = {
    Wood: {
      Yang: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy tends to be strong but can spike and crash when stressed.' },
        { domain: 'food', label: 'Food response', description: 'Greasy foods and alcohol affect you more than most.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Stress tends to show as tension before it becomes emotion.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover best through movement and release.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You naturally lead but may need to soften your approach.' }
      ],
      Yin: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy is steady but can scatter under pressure.' },
        { domain: 'food', label: 'Food response', description: 'Light, fresh foods support your clarity best.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Stress tends to show as worry or indecision.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through gentle movement and peace.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You adapt well but may need firmer boundaries.' }
      ]
    },
    Fire: {
      Yang: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy is vibrant but can burn out quickly without pacing.' },
        { domain: 'food', label: 'Food response', description: 'Cooling foods help balance your natural warmth.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Stress shows up as restlessness or scattered attention.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through connection and creative expression.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You inspire others but may overextend socially.' }
      ],
      Yin: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy is warm and steady but needs protection.' },
        { domain: 'food', label: 'Food response', description: 'Nourishing, warming foods support your gentle fire.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Stress affects your heart and sleep patterns.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through emotional safety and rest.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You connect deeply and need emotional protection.' }
      ]
    },
    Earth: {
      Yang: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy is stable when your stomach is happy.' },
        { domain: 'food', label: 'Food response', description: 'Food affects your mood and comfort immediately.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Stress shows up in your digestion before you feel it emotionally.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through routine and comfortable environments.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You nurture naturally but may absorb others\' concerns.' }
      ],
      Yin: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy needs consistent nourishment to stay stable.' },
        { domain: 'food', label: 'Food response', description: 'Easy-to-digest, warming foods serve you best.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Worry can affect your appetite and digestion.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through being cared for as much as caring.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You give generously and need to receive in return.' }
      ]
    },
    Metal: {
      Yang: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy is refined and needs protection from depletion.' },
        { domain: 'food', label: 'Food response', description: 'Food quality matters more than quantity for you.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Stress affects your breathing and can cause tightness.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through clarity, order, and breathing space.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You value quality over quantity in connections.' }
      ],
      Yin: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy is precious and needs careful stewardship.' },
        { domain: 'food', label: 'Food response', description: 'Moistening, nourishing foods support your system.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Grief and loss affect you deeply and physically.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through rest, moisture, and release.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You hold things precious and may need help letting go.' }
      ]
    },
    Water: {
      Yang: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy runs deep but can be depleted by overwork.' },
        { domain: 'food', label: 'Food response', description: 'Warming, salty foods support your reserves.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Stress can drain your reserves without you noticing.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through rest and protecting your reserves.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You flow around obstacles but may neglect your own needs.' }
      ],
      Yin: [
        { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy is quiet and needs careful conservation.' },
        { domain: 'food', label: 'Food response', description: 'Warm, nourishing foods protect your core warmth.' },
        { domain: 'stress', label: 'Stress & emotions', description: 'Fear can arise when your reserves feel low.' },
        { domain: 'focus', label: 'Focus & recovery', description: 'You recover through deep rest and feeling safe.' },
        { domain: 'relationships', label: 'Relationships & boundaries', description: 'You listen deeply and need safety to open up.' }
      ]
    }
  }

  return impacts[element]?.[polarity] || [
    { domain: 'energy', label: 'Energy & fatigue', description: 'Your energy responds to how well you honor your constitution.' },
    { domain: 'food', label: 'Food response', description: 'Food affects your overall balance and wellbeing.' },
    { domain: 'stress', label: 'Stress & emotions', description: 'Stress manifests uniquely based on your constitution.' },
    { domain: 'focus', label: 'Focus & recovery', description: 'Recovery comes when you support your natural patterns.' },
    { domain: 'relationships', label: 'Relationships & boundaries', description: 'Your relational style reflects your elemental nature.' }
  ]
}

/**
 * Generate complete constitutional overview from ECM type
 */
export function generateConstitutionalOverview(
  ecmType: string,
  mode?: string,
  modeProfile?: ModeProfile
): ConstitutionalOverview {
  // Parse element and polarity from ecmType (e.g., "Yang Wood" or "Gastrotonia")
  let element = ''
  let polarity = ''
  let organFamily = ''

  // Handle ECM type names (e.g., "Gastrotonia")
  const ecmToElement: Record<string, { element: string; polarity: string; organFamily: string }> = {
    'Gastrotonia': { element: 'Earth', polarity: 'Yang', organFamily: 'Stomach' },
    'Pancreotonia': { element: 'Earth', polarity: 'Yin', organFamily: 'Spleen' },
    'Cholecystonia': { element: 'Wood', polarity: 'Yang', organFamily: 'Gallbladder' },
    'Hepatonia': { element: 'Wood', polarity: 'Yin', organFamily: 'Liver' },
    'Colonotonia': { element: 'Metal', polarity: 'Yang', organFamily: 'Large Intestine' },
    'Pulmonotonia': { element: 'Metal', polarity: 'Yin', organFamily: 'Lungs' },
    'Vesicotonia': { element: 'Water', polarity: 'Yang', organFamily: 'Bladder' },
    'Renotonia': { element: 'Water', polarity: 'Yin', organFamily: 'Kidneys' }
  }

  if (ecmToElement[ecmType]) {
    const mapping = ecmToElement[ecmType]
    element = mapping.element
    polarity = mapping.polarity
    organFamily = mapping.organFamily
  } else {
    // Parse "Yang Wood" style
    const parts = ecmType.split(' ')
    if (parts.length === 2) {
      polarity = parts[0]
      element = parts[1]
      organFamily = ELEMENT_ORGAN_MAP[element]?.[polarity.toLowerCase() as 'yang' | 'yin'] || element
    }
  }

  // Get health profile
  const profile = getHealthProfile(`${polarity} ${element}`)

  // Generate all sections
  const snapshot = generateSnapshot(ecmType, element, polarity, profile, modeProfile)
  const tendencies = generateTendencies(element, polarity, profile, modeProfile)
  const strengths = generateStrengths(element, profile, modeProfile)
  const sensitivities = generateSensitivities(element, profile, modeProfile)
  const dailyLifeImpacts = generateDailyLifeImpacts(element, polarity, profile)

  return {
    ecmType,
    dominantElement: element,
    mode: mode || 'self-rooted',
    organFamily: organFamily.charAt(0).toUpperCase() + organFamily.slice(1),
    snapshot,
    tendencies,
    strengths,
    sensitivities,
    dailyLifeImpacts
  }
}

/**
 * Get personalized snapshot text
 */
export function getSnapshotParagraph(overview: ConstitutionalOverview): string {
  const { snapshot } = overview
  
  return `You were born with a constitution designed for ${snapshot.coreStrength}. Your system naturally excels at ${snapshot.naturalExcellence}, especially when supported correctly. At the same time, ${snapshot.sensitiveSystems} requires protection—not because it is weak, but because it works differently. ${snapshot.balanceInsight}`
}
