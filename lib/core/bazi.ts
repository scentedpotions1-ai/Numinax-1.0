

/**
 * BaZi Calculator Module for TypeScript/React
 * Calculates Four Pillars of Destiny (八字) using Jaguang Sunim's verified method
 * With Luxon for DST + Geocoding + tz-lookup for accurate timezone detection
 *
 * ACCURATE VERSION - Uses @photostructure/tz-lookup (browser-compatible)
 *
 * Updated: canonical naming (pinyin + Chinese), structured element/polarity, hidden stems (藏干),
 * and zodiac animal (English + Chinese + pinyin) on each branch.
 *
 * Source baseline: your original bazi module.  [oai_citation:0‡bazi 2.txt](sediment://file_00000000ba9c71fda0c975c67c6cb964)
 */

import { DateTime } from 'luxon'
import tzlookup from '@photostructure/tz-lookup'

// ───────────────────────────────────────────────────────────────────────────────
// Canonical enums / types
// ───────────────────────────────────────────────────────────────────────────────

export type Polarity = 'Yin' | 'Yang'
export type FiveElement = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'
export type PillarKey = 'hour' | 'day' | 'month' | 'year'

export interface GeocodeResult {
  latitude: number
  longitude: number
  displayName: string
  timezone: string
}

export interface PersonalInfo {
  name: string
  dateOfBirth: string
  timeOfBirth: string
  placeOfBirth: string
  locationDisplayName: string
  coordinates: {
    latitude: number
    longitude: number
  }
  isDST: boolean
  timezone: string
  solarTime: string
  solarCorrection: number
}

export interface Stem {
  chinese: string
  pinyin: string
  polarity: Polarity
  element: FiveElement
  label: `${Polarity} ${FiveElement}` // e.g., "Yang Metal"
}

export interface Animal {
  english: string
  chinese: string
  pinyin: string
}

export interface Branch {
  chinese: string
  pinyin: string
  polarity: Polarity
  element: FiveElement
  label: `${Polarity} ${FiveElement}`
  animal: Animal
  hiddenStems: Stem[] // 藏干
}

export interface Pillar {
  stem: Stem
  branch: Branch
}

export interface Chart {
  year: Pillar
  month: Pillar
  day: Pillar
  hour: Pillar
}

export type OccurrenceType = 'stem' | 'branch' | 'hiddenStem'

export interface ElementDetail {
  character: string
  pinyin?: string
  type: OccurrenceType
  pillar: PillarKey
  label: string // full label, e.g. "Yang Wood"
}

export interface ElementCounts {
  Wood: number
  Fire: number
  Earth: number
  Metal: number
  Water: number
}

export interface Analysis {
  dayMaster: Stem
  elementCountsVisible: ElementCounts
  elementCountsTotal: ElementCounts
  elementDetailsVisible: Record<FiveElement, ElementDetail[]>
  elementDetailsTotal: Record<FiveElement, ElementDetail[]>
}

export interface BaziResult {
  personalInfo: PersonalInfo
  chart: Chart
  analysis: Analysis
}

// ───────────────────────────────────────────────────────────────────────────────
// Canonical tables (Stems / Branches)
// ───────────────────────────────────────────────────────────────────────────────

// Heavenly Stems (天干)
export const STEMS_CHINESE = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
export const STEMS_PINYIN = ['Jiǎ', 'Yǐ', 'Bǐng', 'Dīng', 'Wù', 'Jǐ', 'Gēng', 'Xīn', 'Rén', 'Guǐ'] as const
export const STEMS_LABEL = [
  'Yang Wood',
  'Yin Wood',
  'Yang Fire',
  'Yin Fire',
  'Yang Earth',
  'Yin Earth',
  'Yang Metal',
  'Yin Metal',
  'Yang Water',
  'Yin Water',
] as const

// Earthly Branches (地支)
export const BRANCHES_CHINESE = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const
export const BRANCHES_PINYIN = ['Zǐ', 'Chǒu', 'Yín', 'Mǎo', 'Chén', 'Sì', 'Wǔ', 'Wèi', 'Shēn', 'Yǒu', 'Xū', 'Hài'] as const
export const BRANCHES_LABEL = [
  'Yang Water',
  'Yin Earth',
  'Yang Wood',
  'Yin Wood',
  'Yang Earth',
  'Yin Fire',
  'Yang Fire',
  'Yin Earth',
  'Yang Metal',
  'Yin Metal',
  'Yang Earth',
  'Yin Water',
] as const

// Zodiac animals (English + Chinese + Pinyin)
export const BRANCH_ANIMALS: Animal[] = [
  { english: 'Rat', chinese: '鼠', pinyin: 'Shǔ' },
  { english: 'Ox', chinese: '牛', pinyin: 'Niú' },
  { english: 'Tiger', chinese: '虎', pinyin: 'Hǔ' },
  { english: 'Rabbit', chinese: '兔', pinyin: 'Tù' },
  { english: 'Dragon', chinese: '龙', pinyin: 'Lóng' },
  { english: 'Snake', chinese: '蛇', pinyin: 'Shé' },
  { english: 'Horse', chinese: '马', pinyin: 'Mǎ' },
  { english: 'Goat', chinese: '羊', pinyin: 'Yáng' },
  { english: 'Monkey', chinese: '猴', pinyin: 'Hóu' },
  { english: 'Rooster', chinese: '鸡', pinyin: 'Jī' },
  { english: 'Dog', chinese: '狗', pinyin: 'Gǒu' },
  { english: 'Pig', chinese: '猪', pinyin: 'Zhū' },
]

// Hidden stems (藏干) mapping by branch index → stem indices
// Zi: 癸
// Chou: 己癸辛
// Yin: 甲丙戊
// Mao: 乙
// Chen: 戊乙癸
// Si: 丙戊庚
// Wu: 丁己
// Wei: 己丁乙
// Shen: 庚壬戊
// You: 辛
// Xu: 戊辛丁
// Hai: 壬甲
export const BRANCH_HIDDEN_STEM_INDICES: number[][] = [
  [9],
  [5, 9, 7],
  [0, 2, 4],
  [1],
  [4, 1, 9],
  [2, 4, 6],
  [3, 5],
  [5, 3, 1],
  [6, 8, 4],
  [7],
  [4, 7, 3],
  [8, 0],
]

// ───────────────────────────────────────────────────────────────────────────────
// Reference point for day pillar calculation
// ───────────────────────────────────────────────────────────────────────────────

const REFERENCE_JDN = 2423821 // February 5, 1924 = 甲子
const BRANCH_OFFSET = 2

// Cache for geocoding results
const geocodeCache = new Map<string, GeocodeResult>()

// Built-in coordinates for common cities
const CITY_COORDINATES: Record<
  string,
  { lat: number; lon: number; timezone: string; displayName: string }
> = {
  'new york': { lat: 40.7128, lon: -74.006, timezone: 'America/New_York', displayName: 'New York, NY, USA' },
  'los angeles': { lat: 34.0522, lon: -118.2437, timezone: 'America/Los_Angeles', displayName: 'Los Angeles, CA, USA' },
  chicago: { lat: 41.8781, lon: -87.6298, timezone: 'America/Chicago', displayName: 'Chicago, IL, USA' },
  'san francisco': { lat: 37.7749, lon: -122.4194, timezone: 'America/Los_Angeles', displayName: 'San Francisco, CA, USA' },
  london: { lat: 51.5074, lon: -0.1278, timezone: 'Europe/London', displayName: 'London, UK' },
  paris: { lat: 48.8566, lon: 2.3522, timezone: 'Europe/Paris', displayName: 'Paris, France' },
  berlin: { lat: 52.52, lon: 13.405, timezone: 'Europe/Berlin', displayName: 'Berlin, Germany' },
  moscow: { lat: 55.7558, lon: 37.6173, timezone: 'Europe/Moscow', displayName: 'Moscow, Russia' },
  tokyo: { lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo', displayName: 'Tokyo, Japan' },
  beijing: { lat: 39.9042, lon: 116.4074, timezone: 'Asia/Shanghai', displayName: 'Beijing, China' },
  shanghai: { lat: 31.2304, lon: 121.4737, timezone: 'Asia/Shanghai', displayName: 'Shanghai, China' },
  'hong kong': { lat: 22.3193, lon: 114.1694, timezone: 'Asia/Hong_Kong', displayName: 'Hong Kong' },
  singapore: { lat: 1.3521, lon: 103.8198, timezone: 'Asia/Singapore', displayName: 'Singapore' },
  seoul: { lat: 37.5665, lon: 126.978, timezone: 'Asia/Seoul', displayName: 'Seoul, South Korea' },
  mumbai: { lat: 19.076, lon: 72.8777, timezone: 'Asia/Kolkata', displayName: 'Mumbai, India' },
  delhi: { lat: 28.7041, lon: 77.1025, timezone: 'Asia/Kolkata', displayName: 'Delhi, India' },
  dubai: { lat: 25.2048, lon: 55.2708, timezone: 'Asia/Dubai', displayName: 'Dubai, UAE' },
  sydney: { lat: -33.8688, lon: 151.2093, timezone: 'Australia/Sydney', displayName: 'Sydney, Australia' },
  toronto: { lat: 43.6532, lon: -79.3832, timezone: 'America/Toronto', displayName: 'Toronto, Canada' },
  vancouver: { lat: 49.2827, lon: -123.1207, timezone: 'America/Vancouver', displayName: 'Vancouver, Canada' },
}

// ───────────────────────────────────────────────────────────────────────────────
// Helpers: parse label → polarity/element
// ───────────────────────────────────────────────────────────────────────────────

function parseLabel(label: string): { polarity: Polarity; element: FiveElement } {
  const [polarityRaw, elementRaw] = label.split(' ')
  const polarity = polarityRaw as Polarity
  const element = elementRaw as FiveElement
  return { polarity, element }
}

function makeStem(stemIndex: number): Stem {
  const label = STEMS_LABEL[stemIndex]
  const { polarity, element } = parseLabel(label)
  return {
    chinese: STEMS_CHINESE[stemIndex],
    pinyin: STEMS_PINYIN[stemIndex],
    polarity,
    element,
    label: label as `${Polarity} ${FiveElement}`,
  }
}

function makeBranch(branchIndex: number): Branch {
  const label = BRANCHES_LABEL[branchIndex]
  const { polarity, element } = parseLabel(label)
  const hiddenStemIndices = BRANCH_HIDDEN_STEM_INDICES[branchIndex] ?? []
  return {
    chinese: BRANCHES_CHINESE[branchIndex],
    pinyin: BRANCHES_PINYIN[branchIndex],
    polarity,
    element,
    label: label as `${Polarity} ${FiveElement}`,
    animal: BRANCH_ANIMALS[branchIndex],
    hiddenStems: hiddenStemIndices.map(makeStem),
  }
}

function blankCounts(): ElementCounts {
  return { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 }
}

function blankDetails(): Record<FiveElement, ElementDetail[]> {
  return { Wood: [], Fire: [], Earth: [], Metal: [], Water: [] }
}

// ───────────────────────────────────────────────────────────────────────────────
// Timezone / geocoding
// ───────────────────────────────────────────────────────────────────────────────

function getTimezoneFromCoordinates(lat: number, lon: number): string {
  try {
    const timezone = tzlookup(lat, lon)
    if (timezone) return timezone
    return 'UTC'
  } catch {
    return 'UTC'
  }
}

async function geocodeLocation(location: string): Promise<GeocodeResult | null> {
  const cacheKey = location.toLowerCase().trim()
  if (geocodeCache.has(cacheKey)) return geocodeCache.get(cacheKey)!

  const cityKey = cacheKey.split(',')[0].trim()
  if (CITY_COORDINATES[cityKey]) {
    const city = CITY_COORDINATES[cityKey]
    const result: GeocodeResult = {
      latitude: city.lat,
      longitude: city.lon,
      displayName: city.displayName,
      timezone: city.timezone,
    }
    geocodeCache.set(cacheKey, result)
    return result
  }

  try {
    const url =
      `https://nominatim.openstreetmap.org/search?` +
      `q=${encodeURIComponent(location)}&format=json&limit=1`

    const response = await fetch(url, {
      headers: { 'User-Agent': 'BaZi-Calculator/2.0 (Educational/Research)' },
    })
    if (!response.ok) return null

    const data = await response.json()
    if (!data || data.length === 0) return null

    const lat = Number.parseFloat(data[0].lat)
    const lon = Number.parseFloat(data[0].lon)
    const timezone = getTimezoneFromCoordinates(lat, lon)

    const result: GeocodeResult = {
      latitude: lat,
      longitude: lon,
      displayName: data[0].display_name,
      timezone,
    }

    geocodeCache.set(cacheKey, result)
    return result
  } catch {
    return null
  }
}

// ───────────────────────────────────────────────────────────────────────────────
// Solar / DST
// ───────────────────────────────────────────────────────────────────────────────

function calculateSolarCorrection(longitude: number, utcOffset: number): number {
  const standardMeridian = utcOffset * 15
  return (longitude - standardMeridian) * 4
}

function detectDST(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timezone: string
): { isDST: boolean; hoursToSubtract: number; effectiveUtcOffset: number; standardOffset: number } {
  try {
    const dt = DateTime.fromObject({ year, month, day, hour, minute }, { zone: timezone })
    if (!dt.isValid) {
      return { isDST: false, hoursToSubtract: 0, effectiveUtcOffset: 0, standardOffset: 0 }
    }

    const isDST = dt.isInDST
    const effectiveUtcOffset = dt.offset / 60

    const standardDt = DateTime.fromObject({ year, month: 1, day: 1, hour: 12 }, { zone: timezone })
    const standardOffset = standardDt.offset / 60

    const hoursToSubtract = isDST ? effectiveUtcOffset - standardOffset : 0
    return { isDST, hoursToSubtract, effectiveUtcOffset, standardOffset }
  } catch {
    return { isDST: false, hoursToSubtract: 0, effectiveUtcOffset: 0, standardOffset: 0 }
  }
}

// ───────────────────────────────────────────────────────────────────────────────
// Pillar calculations
// ───────────────────────────────────────────────────────────────────────────────

function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3

  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  )
}

function getYearPillar(year: number, month: number, day: number): [number, number] {
  let chineseYear = year
  if (month < 2 || (month === 2 && day < 4)) chineseYear -= 1

  const yearsSince1924 = chineseYear - 1924
  const stem = ((yearsSince1924 % 10) + 10) % 10
  const branch = ((yearsSince1924 % 12) + 12) % 12
  return [stem, branch]
}

function getMonthPillar(_year: number, month: number, day: number, yearStem: number): [number, number] {
  const solarTerms: [number, number, number][] = [
    [2, 4, 2],
    [3, 6, 3],
    [4, 5, 4],
    [5, 6, 5],
    [6, 6, 6],
    [7, 7, 7],
    [8, 8, 8],
    [9, 8, 9],
    [10, 8, 10],
    [11, 7, 11],
    [12, 7, 0],
    [1, 6, 1],
  ]

  let monthBranch = 2
  for (const [m, d, b] of solarTerms) {
    if (month < m || (month === m && day < d)) break
    monthBranch = b
  }

  const baseStemForYin = (yearStem * 2 + 2) % 10
  const monthStem = (baseStemForYin + (monthBranch - 2)) % 10
  return [monthStem, monthBranch]
}

function getDayPillar(solarDate: { year: number; month: number; day: number; hour: number }): [number, number] {
  let jdn = julianDayNumber(solarDate.year, solarDate.month, solarDate.day)
  if (solarDate.hour >= 23) jdn += 1

  const daysSinceRef = jdn - REFERENCE_JDN
  const stem = ((daysSinceRef % 10) + 10) % 10
  const branch = (((daysSinceRef + BRANCH_OFFSET) % 12) + 12) % 12
  return [stem, branch]
}

function getHourPillar(dayStem: number, solarHour: number): [number, number] {
  const hourBranch = Math.floor((solarHour + 1) / 2) % 12
  const stemBases = [0, 2, 4, 6, 8]
  const hourStem = (stemBases[dayStem % 5] + hourBranch) % 10
  return [hourStem, hourBranch]
}

// ───────────────────────────────────────────────────────────────────────────────
// Element counting (visible vs total including hidden stems)
// ───────────────────────────────────────────────────────────────────────────────

function countElementsWithHidden(chart: Record<PillarKey, [number, number]>): {
  countsVisible: ElementCounts
  countsTotal: ElementCounts
  detailsVisible: Record<FiveElement, ElementDetail[]>
  detailsTotal: Record<FiveElement, ElementDetail[]>
} {
  const countsVisible = blankCounts()
  const countsTotal = blankCounts()
  const detailsVisible = blankDetails()
  const detailsTotal = blankDetails()

  const pillars: PillarKey[] = ['hour', 'day', 'month', 'year']

  for (const pillar of pillars) {
    const [stemIndex, branchIndex] = chart[pillar]

    const stem = makeStem(stemIndex)
    countsVisible[stem.element] += 1
    countsTotal[stem.element] += 1
    detailsVisible[stem.element].push({
      character: stem.chinese,
      pinyin: stem.pinyin,
      type: 'stem',
      pillar,
      label: stem.label,
    })
    detailsTotal[stem.element].push({
      character: stem.chinese,
      pinyin: stem.pinyin,
      type: 'stem',
      pillar,
      label: stem.label,
    })

    const branch = makeBranch(branchIndex)
    countsVisible[branch.element] += 1
    countsTotal[branch.element] += 1
    detailsVisible[branch.element].push({
      character: branch.chinese,
      pinyin: branch.pinyin,
      type: 'branch',
      pillar,
      label: branch.label,
    })
    detailsTotal[branch.element].push({
      character: branch.chinese,
      pinyin: branch.pinyin,
      type: 'branch',
      pillar,
      label: branch.label,
    })

    for (const hs of branch.hiddenStems) {
      countsTotal[hs.element] += 1
      detailsTotal[hs.element].push({
        character: hs.chinese,
        pinyin: hs.pinyin,
        type: 'hiddenStem',
        pillar,
        label: hs.label,
      })
    }
  }

  return { countsVisible, countsTotal, detailsVisible, detailsTotal }
}

// ───────────────────────────────────────────────────────────────────────────────
// Main API
// ───────────────────────────────────────────────────────────────────────────────

export async function calculateBazi(
  name: string,
  dateOfBirth: string,
  timeOfBirth: string,
  placeOfBirth: string,
  isDST: boolean | null = null
): Promise<BaziResult> {
  const [year, month, day] = dateOfBirth.split('-').map(Number)
  let [hour, minute] = timeOfBirth.split(':').map(Number)

  const locationData = await geocodeLocation(placeOfBirth)
  if (!locationData) {
    throw new Error(
      `Could not find location: "${placeOfBirth}". Please check spelling or try adding country (e.g., "Mumbai, India")`
    )
  }

  let dstApplied = false
  let effectiveUtcOffset = 0
  let standardOffset = 0

  if (isDST === null) {
    const dstInfo = detectDST(year, month, day, hour, minute, locationData.timezone)
    dstApplied = dstInfo.isDST
    effectiveUtcOffset = dstInfo.effectiveUtcOffset
    standardOffset = dstInfo.standardOffset || effectiveUtcOffset

    if (dstInfo.isDST && dstInfo.hoursToSubtract) {
      hour -= dstInfo.hoursToSubtract
      if (hour < 0) hour += 24
    }
  } else if (isDST) {
    dstApplied = true
    hour -= 1
    if (hour < 0) hour += 24
  }

  const utcOffsetForCalculation = standardOffset || effectiveUtcOffset
  const solarCorrection = calculateSolarCorrection(locationData.longitude, utcOffsetForCalculation)

  let solarMinute = minute + solarCorrection
  let solarHour = hour

  if (solarMinute >= 60) {
    solarHour += Math.floor(solarMinute / 60)
    solarMinute = solarMinute % 60
  } else if (solarMinute < 0) {
    solarHour -= Math.ceil(Math.abs(solarMinute) / 60)
    solarMinute = 60 + (solarMinute % 60)
  }

  if (solarHour >= 24) solarHour = solarHour % 24
  else if (solarHour < 0) solarHour = 24 + (solarHour % 24)

  const solarDate = {
    year,
    month,
    day,
    hour: solarHour,
    minute: Math.round(solarMinute),
  }

  const yearPillar = getYearPillar(year, month, day)
  const monthPillar = getMonthPillar(year, month, day, yearPillar[0])
  const dayPillar = getDayPillar(solarDate)
  const hourPillar = getHourPillar(dayPillar[0], solarDate.hour)

  const rawChart: Record<PillarKey, [number, number]> = {
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
  }

  const { countsVisible, countsTotal, detailsVisible, detailsTotal } = countElementsWithHidden(rawChart)

  const chart: Chart = {
    year: { stem: makeStem(yearPillar[0]), branch: makeBranch(yearPillar[1]) },
    month: { stem: makeStem(monthPillar[0]), branch: makeBranch(monthPillar[1]) },
    day: { stem: makeStem(dayPillar[0]), branch: makeBranch(dayPillar[1]) },
    hour: { stem: makeStem(hourPillar[0]), branch: makeBranch(hourPillar[1]) },
  }

  return {
    personalInfo: {
      name,
      dateOfBirth,
      timeOfBirth,
      placeOfBirth,
      locationDisplayName: locationData.displayName,
      coordinates: {
        latitude: locationData.latitude,
        longitude: locationData.longitude,
      },
      isDST: dstApplied,
      timezone: locationData.timezone,
      solarTime: `${String(solarDate.hour).padStart(2, '0')}:${String(solarDate.minute).padStart(2, '0')}`,
      solarCorrection: Math.round(solarCorrection * 10) / 10,
    },
    chart,
    analysis: {
      dayMaster: makeStem(dayPillar[0]),
      elementCountsVisible: countsVisible,
      elementCountsTotal: countsTotal,
      elementDetailsVisible: detailsVisible,
      elementDetailsTotal: detailsTotal,
    },
  }
}